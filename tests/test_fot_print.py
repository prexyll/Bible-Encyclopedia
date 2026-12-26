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
            self.assertEqual(db.execute("SELECT count(*) FROM print_tract WHERE status='ready'").fetchone()[0], 20)

    def test_review_copy_is_current(self):
        self.assertEqual((printing.SOURCES / 'REVIEW.md').read_text(encoding='utf-8'), printing.review())

    def test_the_teaching_is_there(self):
        # Every ready tract speaks of the blood, the resurrection, faith and eternal security, in English.
        for slug in [e["slug"] for e in printing.library()]:
            _, blocks = printing.tract(slug)
            for edition, ideas in (('tract', ('blood', 'rose', 'faith', 'grace', 'sin', 'holy')), ('card', ('blood', 'rose', 'faith', 'grace', 'sin'))):
                words = ' '.join(body for block in blocks if block['edition'] == edition for (field, lang), body in block['text'].items() if lang == 'en').lower()
                for idea in ideas:
                    self.assertIn(idea, words, f'{slug} {edition}: {idea}')
        # Baptism is taught in its own tract, as obedience after salvation.
        _, blocks = printing.tract('baptism')
        words = ' '.join(body for block in blocks for (field, lang), body in block['text'].items() if lang == 'en').lower()
        self.assertIn('a believer who has not yet been baptized is still saved, but he should obey', words)

    def test_the_closing_words(self):
        # Owner request 2026-12-26: every tract closes the same way, leading with a sound local church, in all
        # three languages, in the tract and on the card. The verses are named, not written out.
        first = None
        for slug in [e["slug"] for e in printing.library()]:
            _, blocks = printing.tract(slug)
            closing_blocks = [b for b in blocks if b['kind'] == 'next']
            self.assertEqual([b['edition'] for b in closing_blocks], ['tract', 'card'], slug)
            for block in closing_blocks:
                self.assertEqual(block['refs'], [('more', 'Acts 2:42'), ('more', '2 Timothy 3:16-17'), ('more', 'Hebrews 10:25')], slug)
                words = {(f, lang): t for (f, lang), t in block['text'].items() if f != 'text'}
                first = first or words
                self.assertEqual(words, first, slug)
                if block['edition'] == 'tract':
                    self.assertEqual({lang: block['text']['text', lang] for lang in printing.LANGS}, {lang: first['brief', lang] for lang in printing.LANGS}, slug)
        self.assertEqual([first['head', lang] for lang in printing.LANGS], ['After You Are Saved', 'Pagkatapos Mong Maligtas', 'Human Ikaw Maluwas'])
        for lang, church in (('en', 'local church'), ('tl', 'lokal na simbahan'), ('ceb', 'pundok sa mga magtutuo')):
            self.assertIn(church, first['brief', lang])
            self.assertNotRegex(first['brief', lang].lower(), 'bapti|bauti|iglesia')

if __name__ == '__main__':
    unittest.main()
