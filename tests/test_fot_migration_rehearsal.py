"""The rehearsal of the master's update refuses what is not safe, and finds what must not change."""
from contextlib import closing
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_backup_master  # noqa: E402
import fot_migration_rehearsal as rehearsal  # noqa: E402
import fot_updates  # noqa: E402


class Rehearsal(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.work = Path(folder.name)

    def master(self, name='master.sqlite', version=47, verse='For we can not but speak', rows=3):
        path = self.work / name
        with closing(sqlite3.connect(path)) as db:
            db.execute('CREATE TABLE verse_text (edition_id TEXT, book_id INTEGER, chapter INTEGER, verse INTEGER, text TEXT)')
            db.execute("INSERT INTO verse_text VALUES('KJV',44,4,20,?)", (verse,))
            db.execute('CREATE TABLE owner_note (id INTEGER PRIMARY KEY, words TEXT)')
            db.executemany('INSERT INTO owner_note(words) VALUES(?)', [(f'note {n}',) for n in range(rows)])
            db.execute(f'PRAGMA user_version={version}')
            db.commit()
        return path

    def refused(self, why, master, folder=None):
        before = fot_backup_master.file_hash(master)
        with self.assertRaisesRegex(Exception, why):
            rehearsal.rehearse(master, folder or self.work / 'new')
        self.assertEqual(fot_backup_master.file_hash(master), before)

    def test_it_does_not_start_when_it_is_not_safe(self):
        master = self.master()
        for suffix in ('-wal', '-journal'):
            beside = master.with_name(master.name + suffix)
            beside.write_bytes(b'x')
            self.refused('Another program', master)
            beside.unlink()
        self.refused('new, empty folder', master, self.work)
        self.refused('newer than this copy', self.master('newer.sqlite', fot_updates.LATEST + 1))
        damaged = self.master('damaged.sqlite', rows=4000)
        raw = bytearray(damaged.read_bytes())
        raw[len(raw) // 2:len(raw) // 2 + 6000] = b'\xff' * 6000
        damaged.write_bytes(raw)
        self.refused('damaged|malformed', damaged, self.work / 'other')

    def test_a_file_that_is_not_the_real_master_ends_not_ready(self):
        self.refused('.', self.master())
        report = (self.work / 'new/REPORT.txt').read_text(encoding='utf-8')
        self.assertIn('NOT READY', report)
        self.assertFalse((self.work / 'new/work').exists() and list((self.work / 'new/work').glob('master-*')))

    def test_a_change_no_step_may_make_is_a_fault(self):
        old, allowed = {'verse_text': (5, 'a'), 'owner_note': (3, 'b'), 'gone': (1, 'c')}, ('verse_text', 'children_')
        lines, faults = rehearsal.compare(old, {**old, 'verse_text': (5, 'z'), 'children_bank': (9, 'n')}, allowed)
        self.assertEqual(faults, [])
        self.assertEqual(lines, ['new      children_bank: 9 rows', 'changed  verse_text: 5 rows, now 5', 'unchanged tables: 2 of 3'])
        _, faults = rehearsal.compare(old, {'verse_text': (4, 'z'), 'owner_note': (3, 'q')}, allowed)
        self.assertEqual(faults, ['gone: the table is gone', 'owner_note: changed, but no step may change it', 'verse_text: 1 rows fewer than before'])

    def test_every_step_says_which_tables_it_may_change(self):
        for version in range(47, fot_updates.LATEST + 1):
            self.assertIn(version, fot_updates.STEPS)
            self.assertIn(version, fot_updates.MAY_CHANGE)

    def test_only_spaces_may_change_in_the_bible(self):
        old = self.master()
        self.assertEqual(rehearsal.changed_verses(old, self.master('b.sqlite', verse='For we cannot but speak')), (['KJV book 44 4:20: “can not” became “cannot”'], []))
        self.assertIn('more than spaces', rehearsal.changed_verses(old, self.master('c.sqlite', verse='For we can only speak'))[1][0])


if __name__ == '__main__':
    unittest.main()
