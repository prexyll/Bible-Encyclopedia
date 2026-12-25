"""The v31 and v32 steps must match the app files and the lesson drafts they were generated from."""
from pathlib import Path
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
        for version, lost in ((29, 'data/discipleship.js'), (30, 'data/gospel-chronology.js'), (31, 'data/jesus-lessons.js'), (32, 'data/related-studies.js'), (33, 'data/fot-gospel-three-standards.js'), (34, 'data/survey.js')):
            with self.assertRaisesRegex(ValueError, lost):
                fot_master.require_current(version, ROOT)
        fot_master.require_current(35, ROOT)

    def test_every_guarded_file_is_in_the_app(self):
        for path in fot_master.APP_NEEDS:
            self.assertTrue((ROOT / path).is_file(), path)


if __name__ == '__main__':
    unittest.main()
