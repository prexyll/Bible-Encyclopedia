"""The v30 course, with the v36 Baptism teaching, applies to an empty set of new tables, checks its references and matches the published file."""
import json, re, sqlite3, sys, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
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
        cls.v30 = db.execute('SELECT step, payload FROM discipleship_step ORDER BY step').fetchall()
        db.executescript((ROOT / 'tools/fot_baptism_v36.sql').read_text(encoding='utf-8'))
        db.commit()

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def test_export_is_the_published_file(self):
        app_file = published(course.ASSET)
        self.assertEqual(course.render(self.db), app_file)
        self.assertEqual(course.render(self.db), app_file)

    def test_v36_only_adds_to_step_2_and_runs_once(self):
        now = dict(self.db.execute('SELECT step, payload FROM discipleship_step'))
        for step, payload in self.v30:
            before, after = json.loads(payload), json.loads(now[step])
            if step != 2:
                self.assertEqual(before, after)
                continue
            self.assertEqual(sorted(set(after) - set(before)), ['intro', 'review', 'rights', 'teaching'])
            self.assertEqual(after['more'], before['more'] + [['theo', 64]])
            self.assertEqual({k: after[k] for k in before if k != 'more'}, {k: before[k] for k in before if k != 'more'})
        self.db.executescript((ROOT / 'tools/fot_baptism_v36.sql').read_text(encoding='utf-8'))
        self.assertEqual(dict(self.db.execute('SELECT step, payload FROM discipleship_step')), now)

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
        # References in the new teaching are checked too: a passage, a table cell and a later one in brackets.
        for old, new in (('"Matthew 28:19-20"', '"Matthew 29:19"'), ('"Acts 16:14-15"', '"Acts 16:94"'), ('1 Corinthians 12:13)', '1 Corinthians 99:13)')):
            self.rejects(f"UPDATE discipleship_step SET payload=replace(payload,'{old}','{new}') WHERE step=2", 'not in the KJV')


if __name__ == '__main__':
    unittest.main()
