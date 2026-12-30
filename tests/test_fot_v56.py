"""The v56 steps (Timeline books; corrected events and prophecies): current, narrow, and equal to the app's files."""
from pathlib import Path
import json
import re
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_timeline_books as books  # noqa: E402
import fot_timeline_v56 as timeline  # noqa: E402
import fot_updates  # noqa: E402


class Step56(unittest.TestCase):
    def test_steps_are_current(self):
        self.assertEqual(fot_updates.STEPS[56], (books.SQL.name, timeline.SQL.name))
        self.assertEqual(books.SQL.read_text(encoding='utf-8'), books.books_sql())

    def test_the_first_step_only_adds(self):
        for line in books.SQL.read_text(encoding='utf-8').splitlines():
            self.assertRegex(line, r'^(--|CREATE TABLE timeline_book|INSERT INTO timeline_book|  )')

    def test_the_second_step_changes_only_the_reviewed_records(self):
        """Each change names one record and the words it must still hold, so that an owner's own change is never overwritten."""
        rows = [l for l in timeline.SQL.read_text(encoding='utf-8').splitlines() if not l.startswith('--')]
        self.assertEqual(len(rows), 20)
        for line in rows:
            self.assertRegex(line, r"^UPDATE dataset_record SET payload='.*' WHERE asset_path='data/(history|timeline)\.js' AND dataset_name='\w+' AND ordinal=\d+ AND payload='.*';$")
        self.assertEqual(fot_updates.MAY_CHANGE[56], ('dataset_record',))

    def test_the_new_tables_make_the_app_files(self):
        with sqlite3.connect(':memory:') as db:
            # The events of the chart that these events may point to.
            db.execute('CREATE TABLE dataset_record (dataset_name TEXT, payload TEXT)')
            history = (ROOT / 'data/history.js').read_text(encoding='utf-8')
            db.executemany("INSERT INTO dataset_record VALUES ('HISTORY',?)", [(json.dumps({'id': i}),) for i in re.findall(r'"id":"(\w+)","year"', history)])
            db.execute('CREATE TABLE canonical_verse (book_id INTEGER, chapter INTEGER, verse INTEGER)')
            for f in sorted((ROOT / 'data/bible/KJV').glob('*.js')):
                raw = f.read_text(encoding='utf-8')
                book, chapters = json.loads('[' + raw[raw.index(',') + 1:raw.rindex(')')] + ']')[:2]
                db.executemany('INSERT INTO canonical_verse VALUES (?,?,?)', [(book, c, v) for c, verses in enumerate(chapters, 1) for v in range(1, len(verses) + 1)])
            db.executescript(books.SQL.read_text(encoding='utf-8'))
            books.validate(db)
            made = books.render(db)
            self.assertEqual(set(made), {books.ASSET, 'data/timeline-books.tl.js', 'data/timeline-books.ceb.js'})
            for path, raw in made.items():
                self.assertEqual(raw, (ROOT / path).read_bytes().replace(b'\r\n', b'\n'), path)
            self.assertEqual(db.execute('SELECT count(*) FROM timeline_book').fetchone(), (66,))
            # When the English changes, its translation is out of date: it may not be exported as if it were still right.
            db.execute("UPDATE timeline_book SET date_basis=date_basis||' New.' WHERE name='Isaiah'")
            with self.assertRaises(ValueError):
                books.validate(db)

    def test_no_event_of_the_prophets_has_a_future_year(self):
        with sqlite3.connect(':memory:') as db:
            db.executescript(books.SQL.read_text(encoding='utf-8'))
            self.assertEqual(db.execute('SELECT count(*) FROM timeline_book_event WHERE year>70').fetchone(), (0,))
            self.assertEqual(dict(db.execute('SELECT book_id,count(*) FROM timeline_book_event GROUP BY 1')), {23: 14, 24: 27})
            self.assertEqual(db.execute("SELECT count(*) FROM timeline_book_event WHERE id NOT IN (SELECT event_id FROM timeline_book_event_reference)").fetchone(), (0,))


if __name__ == '__main__':
    unittest.main()
