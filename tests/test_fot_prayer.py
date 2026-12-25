"""The v38 step must match the approved lesson text, and must only add its own tables."""
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_prayer as prayer  # noqa: E402


class PrayerStep(unittest.TestCase):
    def test_step_is_current(self):
        self.assertEqual(prayer.SQL_38.read_text(encoding='utf-8'), prayer.lesson_sql())

    def test_step_only_adds_its_own_tables(self):
        for line in prayer.SQL_38.read_text(encoding='utf-8').splitlines():
            self.assertRegex(line, r'^(--|CREATE TABLE topic_lesson|INSERT INTO topic_lesson|  )')

    def test_lesson_is_whole(self):
        meta, summary, blocks = prayer.parse(prayer.LESSONS[0][1])
        self.assertEqual(meta['title'], "The DON'Ts and DO's of Biblical Prayer")
        self.assertEqual((meta['step'], meta['main'], meta['group']), ('5', 'Matthew 6:5-15', 'Prayer and Christian Living'))
        parts = [body for kind, level, body in blocks if kind == 'heading' and level == 1]
        self.assertEqual([p.split(' — ')[0] for p in parts], [f'Part {n}' for n in range(1, 9)])
        self.assertTrue(summary)


if __name__ == '__main__':
    unittest.main()
