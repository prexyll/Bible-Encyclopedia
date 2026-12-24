"""The v33 step must match the approved study text, and must leave the lessons alone."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_study as study  # noqa: E402


class StudyStep(unittest.TestCase):
    def test_step_is_current(self):
        self.assertEqual(study.SQL_33.read_text(encoding='utf-8'), study.study_sql())

    def test_step_only_adds_its_own_tables(self):
        sql = study.SQL_33.read_text(encoding='utf-8')
        for line in sql.splitlines():
            self.assertRegex(line, r'^(--|CREATE TABLE related_study|INSERT INTO related_study)')

    def test_study_is_whole(self):
        title, blocks = study.parse(study.STUDIES[0][1])
        self.assertEqual(title, 'Wine in the Bible: Uses, Warnings and Christian Conduct')
        passages = [body for kind, _, body in blocks if kind == 'passage']
        for reference in ('John 2:1-11', 'Deuteronomy 14:22-26', 'Luke 7:31-35', 'Proverbs 23:29-35', 'Ephesians 5:18', '1 Timothy 5:23'):
            self.assertIn(reference, passages)
        self.assertEqual(sum(kind == 'link' for kind, _, _ in blocks), 7)


if __name__ == '__main__':
    unittest.main()
