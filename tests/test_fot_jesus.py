"""The v30 and v31 steps must match the app files and the lesson drafts they were generated from."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'tools'))
import fot_jesus as jesus  # noqa: E402


class JesusSteps(unittest.TestCase):
    def test_steps_are_current(self):
        self.assertEqual(jesus.SQL_30.read_text(encoding='utf-8'), jesus.chronology_sql())
        self.assertEqual(jesus.SQL_31.read_text(encoding='utf-8'), jesus.lessons_sql())

    def test_every_event_is_in_one_lesson(self):
        files = sorted(jesus.DRAFTS.glob('[0-9][0-9]-*.md'))
        self.assertEqual(len(files), 52)
        records = [event for path in files for event in jesus.parse_lesson(path)[2]]
        self.assertEqual(sorted(records), list(range(1, 321)))


if __name__ == '__main__':
    unittest.main()
