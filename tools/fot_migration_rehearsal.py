"""Rehearse the update of the real SQLite master from beginning to end, without changing it.

    python tools/fot_migration_rehearsal.py --master path/to/master.sqlite --folder path/to/new-folder

It works only on copies, all in the new folder. In this order it
1. checks that the master is whole, that no other program has it open, and that there is room on the disk;
2. makes a verified backup and applies each missing schema step to a copy (tools/fot_sync_master.py);
3. proves that the backup can be used: it is restored to a new file and compared row by row with the master;
4. compares the new master with the old one, table by table: nothing the app does not expect may change or go missing;
5. compares what the new master exports with the app;
6. checks that the master itself has the same bytes as at the start.
It writes everything in <folder>/REPORT.txt and ends with READY or NOT READY. READY does not put anything in place: the
owner does that, after reading the report (docs/children-youth-ministry/DATABASE-UPDATE.md).
"""
from __future__ import annotations

import argparse
from contextlib import closing
import difflib
from pathlib import Path
import shutil
import sys

import fot_backup_master
import fot_db as audit
import fot_sync_master
import fot_updates


def still_open(master):
    """The files SQLite keeps beside a database while another program uses it, or after it stopped in the middle."""
    return [str(p) for suffix in ('-wal', '-shm', '-journal') if (p := master.with_name(master.name + suffix)).exists()]


def whole(path):
    with closing(audit.connect_readonly(path)) as db:
        audit.require(db.execute('PRAGMA integrity_check').fetchall() == [('ok',)], f'{path.name}: SQLite says the file is damaged')
        audit.require(not db.execute('PRAGMA foreign_key_check').fetchall(), f'{path.name}: a link between tables is broken')


def tables(path):
    with closing(audit.connect_readonly(path)) as db:
        return fot_backup_master.contents(db)


def may_change(first, last):
    return tuple(t for version in range(first + 1, last + 1) for t in fot_updates.MAY_CHANGE[version]) + ('schema_migration',)


def compare(before, after, allowed):
    """(lines for the report, faults). before and after are {table: (rows, hash)}."""
    lines, faults = [], []
    for name in sorted(before.keys() | after.keys()):
        old, new = before.get(name), after.get(name)
        if new is None:
            faults.append(f'{name}: the table is gone')
        elif old is None:
            lines.append(f'new      {name}: {new[0]:,} rows')
        elif old != new:
            lines.append(f'changed  {name}: {old[0]:,} rows, now {new[0]:,}')
            if not name.startswith(allowed):
                faults.append(f'{name}: changed, but no step may change it')
            if new[0] < old[0]:
                faults.append(f'{name}: {old[0] - new[0]:,} rows fewer than before')
    lines.append(f'unchanged tables: {sum(after.get(name) == value for name, value in before.items())} of {len(before)}')
    return lines, faults


def changed_verses(before, after):
    """Every changed verse of the Bible, with only the words that differ."""
    query = 'SELECT edition_id,book_id,chapter,verse,text FROM verse_text'
    with closing(audit.connect_readonly(before)) as a, closing(audit.connect_readonly(after)) as b:
        old, new = ({row[:4]: row[4] for row in db.execute(query)} for db in (a, b))
    out, faults = [], [f'verses gone or added: {len(old.keys() ^ new.keys())}'] if old.keys() != new.keys() else []
    for key in sorted(old.keys() & new.keys()):
        if old[key] == new[key]:
            continue
        a, b = old[key].split(), new[key].split()
        parts = [(' '.join(a[i:j]), ' '.join(b[k:m])) for tag, i, j, k, m in difflib.SequenceMatcher(None, a, b, False).get_opcodes() if tag != 'equal']
        out.append('{} book {} {}:{}: '.format(*key) + ', '.join(f'“{x}” became “{y}”' for x, y in parts))
        if old[key].replace(' ', '').lower() != new[key].replace(' ', '').lower():
            faults.append('{} book {} {}:{}: more than spaces changed'.format(*key))
    return out, faults


def rehearse(master, folder, root=None):
    master, folder = Path(master).resolve(), Path(folder).resolve()
    audit.require(master.is_file(), f'Missing master: {master}')
    audit.require(not folder.exists() or not any(folder.iterdir()), f'Use a new, empty folder: {folder}')
    audit.require(master.parent != folder and folder not in master.parents, 'The folder must not be the one that holds the master')
    busy = still_open(master)
    audit.require(not busy, 'Another program is using the master, or stopped while it wrote. Close it, open and close the master '
                  'once in that program, and try again: ' + ', '.join(busy))
    folder.mkdir(parents=True, exist_ok=True)
    size, first = master.stat().st_size, fot_sync_master.schema(master)
    audit.require(first <= fot_updates.LATEST, f'The master is v{first}, newer than this copy of the app (v{fot_updates.LATEST}). Use the newest app files.')
    copies = max(fot_updates.LATEST - first, 0) * 2 + 3  # each step keeps the file it started from
    audit.require(shutil.disk_usage(folder).free > size * copies, f'About {size * copies / 1e9:.1f} GB of free space is needed in {folder}')
    before = fot_backup_master.file_hash(master)
    whole(master)
    report = [f'Master: {master.name}, schema v{first}, {size:,} bytes', f'SHA-256: {before}', '']
    try:
        same = fot_sync_master.sync(master, folder / 'work', *([root] if root else []))
        faults = [] if same else ['what the new master exports differs from the app']
        newest = folder / 'work' / f'master-v{fot_updates.LATEST}.sqlite' if first < fot_updates.LATEST else master
        old = tables(master)
        backup, = (folder / 'work/backups').glob('*.sqlite')
        restored = folder / 'restored-from-backup.sqlite'
        shutil.copyfile(backup, restored)
        whole(restored)
        good = tables(restored) == old
        report.append(f'Backup: {backup.name}, SHA-256 {fot_backup_master.file_hash(backup)}')
        report.append(f'Restored from the backup and compared: {"the same, row by row" if good else "DIFFERENT"}')
        faults += [] if good else ['the restored backup differs from the master']
        restored.unlink()
        whole(newest)
        last = fot_sync_master.schema(newest)
        lines, wrong = compare(old, tables(newest), may_change(first, last))
        verses, more = changed_verses(master, newest)
        faults += wrong + more
        report += ['', f'New master: {newest.name}, schema v{last}, SHA-256 {fot_backup_master.file_hash(newest)}', *lines, '', f'Changed Bible verses: {len(verses)}', *verses]
        if fot_backup_master.file_hash(master) != before or still_open(master):
            faults.append('the master itself changed during the rehearsal')
        else:
            report += ['', 'The master itself has the same bytes as at the start.']
    except Exception as error:
        faults = [f'stopped: {error}']
        raise
    finally:
        report += ['', *(f'FAULT: {x}' for x in faults), 'NOT READY. Keep using the master you have.' if faults else 'READY. Nothing was put in place. Read this report first.']
        (folder / 'REPORT.txt').write_text('\n'.join(report) + '\n', encoding='utf-8')
    print('\n'.join(report))
    return not faults


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--master', type=Path, required=True)
    parser.add_argument('--folder', type=Path, required=True)
    args = parser.parse_args()
    sys.exit(0 if rehearse(args.master, args.folder) else 1)
