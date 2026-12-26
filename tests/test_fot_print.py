"""The v46 step and data/print-tracts.js must match the tract sources, and the step must only add its own tables."""
from contextlib import closing
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_print as printing  # noqa: E402


class PrintStep(unittest.TestCase):
    def test_step_is_current(self):
        self.assertEqual(printing.SQL_46.read_text(encoding='utf-8'), printing.step_sql())

    def test_step_only_adds_its_own_tables(self):
        for line in printing.SQL_46.read_text(encoding='utf-8').splitlines():
            self.assertRegex(line, r'^(--|CREATE TABLE print_|INSERT INTO print_|  |\)|$)')

    def test_app_file_is_the_export_of_the_step(self):
        self.assertEqual((ROOT / printing.ASSET).read_bytes(), printing.build())

    def test_links_are_whole(self):
        with closing(printing.memory_database()) as db:
            printing.validate(db)
            self.assertEqual(db.execute('PRAGMA foreign_key_check').fetchall(), [])
            self.assertEqual(db.execute("SELECT count(*) FROM print_tract WHERE status='ready'").fetchone()[0], 3)

    def test_review_copy_is_current(self):
        self.assertEqual((printing.SOURCES / 'REVIEW.md').read_text(encoding='utf-8'), printing.review())

    def test_the_teaching_is_there(self):
        # Every ready tract speaks of the blood, the resurrection, faith and eternal security, in English.
        for slug in ('five-things', 'three-requirements', 'romans-road'):
            _, blocks = printing.tract(slug)
            for edition, ideas in (('tract', ('blood', 'rose', 'faith', 'grace', 'baptism', 'sin', 'holy')), ('card', ('blood', 'rose', 'faith', 'grace', 'baptism', 'sin'))):
                words = ' '.join(body for block in blocks if block['edition'] == edition for (field, lang), body in block['text'].items() if lang == 'en').lower()
                for idea in ideas:
                    self.assertIn(idea, words, f'{slug} {edition}: {idea}')


if __name__ == '__main__':
    unittest.main()
