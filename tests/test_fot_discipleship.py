"""The v30 course applies to an empty set of new tables, checks its references and matches the published file."""
import json, re, sqlite3, sys, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_discipleship as course


def js_value(name, path):
    text = (ROOT / path).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(text, re.search(rf'const {name}\s*=\s*', text).end())[0]


class DiscipleshipCourseTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db = db = sqlite3.connect(':memory:')
        db.executescript('CREATE TABLE book(id INTEGER, name_kjv TEXT); CREATE TABLE canonical_verse(book_id INTEGER, chapter INTEGER, verse INTEGER);'
                         'CREATE TABLE dataset_record(asset_path TEXT, dataset_name TEXT, ordinal INTEGER, payload TEXT); CREATE TABLE curriculum_lesson(id INTEGER);')
        for book in js_value('BIBLE_BOOKS', 'data/books.js'):
            db.execute('INSERT INTO book VALUES(?,?)', (book['id'], book['KJV']))
            db.executemany('INSERT INTO canonical_verse VALUES(?,?,?)',
                           [(book['id'], c, v) for c, n in enumerate(book['counts'], 1) for v in range(1, n + 1)])
        for path, name in (('data/lessons.js', 'LESSONS'), ('data/theology.js', 'THEOLOGY')):
            db.executemany('INSERT INTO dataset_record VALUES(?,?,?,?)',
                           [(path, name, i, json.dumps(row)) for i, row in enumerate(js_value(name, path))])
        db.executemany('INSERT INTO curriculum_lesson VALUES(?)', [(row[0],) for row in js_value('CURRICULUM', 'data/curriculum-lessons.js')])
        db.executescript((ROOT / 'tools/fot_discipleship_v30.sql').read_text(encoding='utf-8'))
        db.commit()

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def test_export_is_the_published_file(self):
        published = (ROOT / course.ASSET).read_bytes().replace(b'\r\n', b'\n')
        self.assertEqual(course.render(self.db), published)
        self.assertEqual(course.render(self.db), published)

    def rejects(self, change, message):
        self.db.execute('BEGIN')
        try:
            self.db.execute(change)
            with self.assertRaisesRegex(ValueError, message):
                course.validate(self.db)
        finally:
            self.db.rollback()

    def test_bad_content_is_refused(self):
        self.rejects("UPDATE discipleship_step SET payload=replace(payload,'1 John 5:11-13','1 John 9:11') WHERE step=1", 'not in the KJV')
        self.rejects("""UPDATE discipleship_step SET payload=replace(payload,'["lesson",12]','["lesson",999]') WHERE step=1""", 'missing lesson')
        self.rejects('DELETE FROM discipleship_step WHERE step=14', 'steps 1 to 14')


if __name__ == '__main__':
    unittest.main()
