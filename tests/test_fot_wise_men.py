"""Schema v39: the wise men study only adds to lesson 3, and the app files are what the master exports."""
from pathlib import Path
import json
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
import fot_jesus as jesus  # noqa: E402
import fot_wise_men as wise  # noqa: E402
from fot_map_study import render as render_map, rows as map_rows  # noqa: E402

TABLES = ('jesus_lesson', 'jesus_lesson_record', 'jesus_lesson_block', 'jesus_lesson_reference', 'jesus_lesson_event')


class WiseMenStep(unittest.TestCase):
    def setUp(self):
        self.db = db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.execute('PRAGMA foreign_keys=ON')
        db.executescript('CREATE TABLE canonical_verse(book_id INTEGER, chapter INTEGER, verse INTEGER, PRIMARY KEY(book_id,chapter,verse));'
                         'CREATE TABLE dataset_record(asset_path TEXT, dataset_name TEXT, ordinal INTEGER, record_key TEXT, payload TEXT);')
        books = json.loads((ROOT / 'data/books.js').read_text(encoding='utf-8').split('=', 1)[1].rstrip().rstrip(';'))
        db.executemany('INSERT INTO canonical_verse VALUES(?,?,?)',
                       [(b['id'], c, v) for b in books for c, n in enumerate(b['counts'], 1) for v in range(1, n + 1)])
        db.execute("INSERT INTO dataset_record VALUES('data/history.js','PROPHECIES',0,'0',?)", (json.dumps({'id': 'virgin'}),))
        db.executescript(jesus.SQL_32.read_text(encoding='utf-8'))
        db.executescript(jesus.SQL_37.read_text(encoding='utf-8'))
        db.executescript((ROOT / 'tools/fot_map_v28.sql').read_text(encoding='utf-8'))
        self.before = {t: db.execute(f'SELECT * FROM {t}').fetchall() for t in TABLES}
        db.executescript(wise.SQL_39.read_text(encoding='utf-8'))

    def test_step_is_current(self):
        self.assertEqual(wise.SQL_39.read_text(encoding='utf-8'), wise.sql())

    def test_every_earlier_block_stays_word_for_word(self):
        db, added = self.db, len(jesus.parse_lesson(wise.DRAFT)[3])
        moved = lambda lesson, at: at + added if lesson == 3 and at >= wise.AT else at
        for table in ('jesus_lesson', 'jesus_lesson_record'):
            self.assertEqual(db.execute(f'SELECT * FROM {table}').fetchall(), self.before[table])
        for table in ('jesus_lesson_block', 'jesus_lesson_reference', 'jesus_lesson_event'):
            after = set(db.execute(f'SELECT * FROM {table}').fetchall())
            expected = {(r[0], moved(r[0], r[1]), *r[2:]) for r in self.before[table]}
            self.assertTrue(expected <= after, table)
            self.assertTrue(all(r[0] == 3 and wise.AT <= r[1] < wise.AT + added for r in after - expected), table)
        self.assertEqual(db.execute('PRAGMA foreign_key_check').fetchall(), [])
        jesus.validate_events(db)

    def test_app_files_match_the_master(self):
        read = lambda path: published(path)
        self.assertEqual(jesus.render(self.db), read(jesus.ASSET))
        stored = self.db.execute('SELECT kind,id,ordinal,payload FROM map_study').fetchall()
        self.assertEqual(render_map(stored)['data/map-study.js'], read('data/map-study.js'))
        self.assertEqual(len(stored), len(map_rows()))
        prophecy = json.loads(self.db.execute('SELECT payload FROM dataset_record').fetchone()[0])
        self.assertEqual(prophecy, wise.virgin_prophecy())


if __name__ == '__main__':
    unittest.main()
