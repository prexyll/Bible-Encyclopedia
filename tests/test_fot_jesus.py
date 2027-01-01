"""The v31 and v32 steps must match the app files and the lesson drafts they were generated from."""
from pathlib import Path
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_jesus as jesus  # noqa: E402
import fot_master  # noqa: E402


class JesusSteps(unittest.TestCase):
    def test_steps_are_current(self):
        self.assertEqual(jesus.SQL_31.read_text(encoding='utf-8'), jesus.chronology_sql())
        self.assertEqual(jesus.SQL_32.read_text(encoding='utf-8'), jesus.lessons_sql())

    def test_every_event_is_in_one_lesson(self):
        files = sorted(jesus.DRAFTS.glob('[0-9][0-9]-*.md'))
        self.assertEqual(len(files), 52)
        records = [event for path in files for event in jesus.parse_lesson(path)[2]]
        self.assertEqual(sorted(records), list(range(1, 321)))

    def test_an_older_master_cannot_export_over_newer_content(self):
        for version, lost in ((29, 'data/discipleship.js'), (30, 'data/gospel-chronology.js'), (31, 'data/jesus-lessons.js'), (32, 'data/related-studies.js'), (33, 'data/fot-gospel-three-standards.js'), (34, 'data/survey.js'), (37, 'data/topic-lessons.js'), (38, 'data/visuals.js')):
            with self.assertRaisesRegex(ValueError, lost):
                fot_master.require_current(version, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/jesus-lessons.js'):
            fot_master.require_current(36, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/jesus-lessons.js'):
            fot_master.require_current(38, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/visuals.js'):
            fot_master.require_current(39, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/comparative-studies.js'):
            fot_master.require_current(40, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/comparative-studies.js'):
            fot_master.require_current(41, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/comparative-studies.js'):
            fot_master.require_current(42, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/comparative-studies.js'):
            fot_master.require_current(43, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/encyclopedia-index.js'):
            fot_master.require_current(44, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/print-tracts.js'):
            fot_master.require_current(45, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/print-tracts.js'):
            fot_master.require_current(46, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/bible/KJV/51.js'):
            fot_master.require_current(47, ROOT)
        with self.assertRaisesRegex(ValueError, 'ministry/data/course.js'):
            fot_master.require_current(48, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/bible/BUGNA/43.js'):
            fot_master.require_current(50, ROOT)
        with self.assertRaisesRegex(ValueError, 'ministry/data/art.en.js'):
            fot_master.require_current(52, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/topic-lessons.js.*data/timeline-people.js'):
            fot_master.require_current(53, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/history.js.*data/timeline-books.js'):
            fot_master.require_current(55, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/visuals.js'):
            fot_master.require_current(56, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/tribes.js'):
            fot_master.require_current(57, ROOT)
        with self.assertRaisesRegex(ValueError, 'data/tribulation.js'):
            fot_master.require_current(58, ROOT)
        fot_master.require_current(59, ROOT)

    def test_v37_marks_every_parallel_heading_and_exports_the_app_file(self):
        db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.executescript(jesus.SQL_32.read_text(encoding='utf-8'))
        before = db.execute('SELECT * FROM jesus_lesson_block ORDER BY lesson_id,ordinal').fetchall()
        db.executescript(jesus.SQL_37.read_text(encoding='utf-8'))
        jesus.validate_events(db)
        self.assertEqual(db.execute('SELECT * FROM jesus_lesson_block ORDER BY lesson_id,ordinal').fetchall(), before)
        # The app file is checked against v39 in test_fot_wise_men.py.
        self.assertIn(b'schema v37', jesus.render(db))
        db.execute("DELETE FROM jesus_lesson_event WHERE lesson_id=27")
        with self.assertRaisesRegex(ValueError, 'without a marker'):
            jesus.validate_events(db)

    def test_every_guarded_file_is_in_the_app(self):
        for path in fot_master.APP_NEEDS:
            self.assertTrue((ROOT / path).is_file(), path)


if __name__ == '__main__':
    unittest.main()
