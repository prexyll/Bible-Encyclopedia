"""Verification only: replay schema steps v14 and later on a master that was rebuilt from today's app.

Such a rebuilt master already holds some rows that steps v22 to v31 add, so fot_sync_master.py stops on them. This
tool skips only those duplicate inserts, so that the whole chain can be exported and compared with the app. It is NOT
a way to update a real master: use fot_sync_master.py for that. Commands are in FOT_MASTER_EXPORT.md.

    python tools/fot_replay_check.py --master v13.sqlite --output replay.sqlite [--to 47]
"""
from __future__ import annotations

import argparse
import collections
from pathlib import Path
import shutil
import sqlite3

import fot_updates

HERE = Path(__file__).resolve().parent


def statements(script):
    buffer = ''
    for line in script.splitlines(True):
        buffer += line
        if sqlite3.complete_statement(buffer):
            if any(part.strip() and not part.lstrip().startswith('--') for part in buffer.split('\n')):
                yield buffer.strip()
            buffer = ''


def replay(master, output, to=fot_updates.LATEST):
    if Path(output).exists():
        raise ValueError(f'Use a new file: {output}')
    shutil.copy(master, output)
    skipped = collections.Counter()
    db = sqlite3.connect(output, isolation_level=None)
    try:
        for version in range(db.execute('PRAGMA user_version').fetchone()[0] + 1, to + 1):
            for script in fot_updates.STEPS[version]:
                for statement in statements((HERE / script).read_text(encoding='utf-8')):
                    try:
                        db.execute(statement)
                    except sqlite3.IntegrityError as error:
                        if not str(error).startswith('UNIQUE constraint failed'):
                            raise
                        skipped[version] += 1
                    except sqlite3.OperationalError as error:
                        if 'within a transaction' not in str(error):
                            raise
            if db.in_transaction:
                db.execute('COMMIT')
            db.execute(f'PRAGMA user_version={version}')
        # A skipped insert leaves the step's "record_count + n" counting a row twice.
        db.execute('UPDATE dataset SET record_count=(SELECT count(*) FROM dataset_record r '
                   'WHERE r.asset_path=dataset.asset_path AND r.dataset_name=dataset.name)')
    finally:
        db.close()
    print(f'Replayed to schema v{to}. Rows already present, by step: {dict(skipped) or "none"}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--master', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--to', type=int, default=fot_updates.LATEST)
    args = parser.parse_args()
    replay(args.master, args.output, args.to)
