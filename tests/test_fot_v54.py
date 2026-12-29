"""The v54 steps (Seven Feasts, Timeline people) must match their reviewed texts, and must only add."""
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_feasts as feasts  # noqa: E402
import fot_prayer as prayer  # noqa: E402
import fot_timeline_people as people  # noqa: E402
import fot_updates  # noqa: E402


class Step54(unittest.TestCase):
    def test_steps_are_current(self):
        self.assertEqual(feasts.SQL.read_text(encoding='utf-8'), feasts.lesson_sql())
        self.assertEqual(people.SQL.read_text(encoding='utf-8'), people.people_sql())
        self.assertEqual(fot_updates.STEPS[54], (feasts.SQL.name, people.SQL.name))

    def test_steps_only_add(self):
        for line in feasts.SQL.read_text(encoding='utf-8').splitlines():
            self.assertRegex(line, r'^(--|INSERT INTO topic_lesson)')
        for line in people.SQL.read_text(encoding='utf-8').splitlines():
            self.assertRegex(line, r'^(--|CREATE TABLE timeline_person|INSERT INTO timeline_person|  )')

    def test_the_two_steps_run_on_the_real_tables(self):
        import sqlite3
        with sqlite3.connect(':memory:') as db:
            db.executescript(re.sub(r"(?m)^INSERT INTO topic_lesson_reference.*$", '', prayer.SQL_38.read_text(encoding='utf-8')))
            db.executescript(feasts.SQL.read_text(encoding='utf-8'))
            db.executescript(people.SQL.read_text(encoding='utf-8'))
            self.assertEqual(db.execute('SELECT slug FROM topic_lesson ORDER BY ordinal').fetchall(), [('biblical-prayer',), ('seven-feasts',)])
            self.assertEqual(people.render(db), (ROOT / 'data/timeline-people.js').read_bytes().replace(b'\r\n', b'\n'))

    def test_records_say_how_the_years_are_known(self):
        for x in people.parse():
            self.assertTrue(x['b'] and x['r'], x['name'])
            self.assertEqual(bool(x['start']), x['placing'] != 'none', x['name'])


if __name__ == '__main__':
    unittest.main()
