"""Schema v34: the three requirements. Builds the gospel lessons in memory and compares them with the app files."""
from pathlib import Path
import json
import re
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
import fot_lessons_v14 as lessons  # noqa: E402

SQL = (ROOT / 'tools' / 'fot_gospel_requirements_v34.sql').read_text(encoding='utf-8')


def master():
    db = sqlite3.connect(':memory:')
    db.executescript('CREATE TABLE book(id INTEGER PRIMARY KEY,name_kjv TEXT);'
                     'CREATE TABLE canonical_verse(book_id INTEGER,chapter INTEGER,verse INTEGER);'
                     'CREATE TABLE visual(id INTEGER PRIMARY KEY,title TEXT,payload TEXT);'
                     'CREATE TABLE visual_link(visual_id INTEGER,kind TEXT,target TEXT);')
    text = (ROOT / 'data' / 'books.js').read_text(encoding='utf-8')
    for book in json.loads(re.search(r'BIBLE_BOOKS\s*=\s*(\[.*?\]);', text, re.S)[1]):
        db.execute('INSERT INTO book VALUES(?,?)', (book['id'], book['KJV']))
        db.executemany('INSERT INTO canonical_verse VALUES(?,?,?)',
                       ((book['id'], c, v) for c, n in enumerate(book['counts'], 1) for v in range(1, n + 1)))
    lessons.apply(db)
    db.execute('PRAGMA user_version=14')
    return db


class Requirements(unittest.TestCase):
    def setUp(self):
        self.db = master()
        self.addCleanup(self.db.close)

    def upgrade(self):
        self.db.executescript(SQL)
        self.db.execute('PRAGMA user_version=34')

    def test_app_files_are_the_export(self):
        self.upgrade()
        for path, raw in lessons.render(self.db).items():
            if path in ('data/fot-gospel-five-things.js', 'data/fot-gospel-three-standards.js'):
                self.assertEqual(published(path), raw, path)

    def test_earlier_wording_stays_in_the_master(self):
        tables = [t for t, in self.db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'fot_%' OR name LIKE 'daniel_%'")]
        before = {t: self.db.execute(f'SELECT * FROM {t}').fetchall() for t in tables}
        self.upgrade()
        self.assertEqual(before, {t: self.db.execute(f'SELECT * FROM {t}').fetchall() for t in tables})

    def test_a_changed_requirement_is_refused(self):
        self.upgrade()
        self.db.execute("UPDATE gospel_requirement SET kjv_references='John 3:16' WHERE ordinal=1")
        with self.assertRaises(ValueError):
            lessons.validate(self.db)


if __name__ == '__main__':
    unittest.main()
