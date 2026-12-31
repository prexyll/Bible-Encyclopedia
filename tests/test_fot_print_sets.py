"""data/print-sets.js must match its source: approved lessons by name, real verses, no doctrine written here."""
from contextlib import closing
import hashlib
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_print as printing  # noqa: E402
import fot_print_sets as sets  # noqa: E402

LANGS = ('en', 'tl', 'ceb')


class PrintSets(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads((ROOT / sets.ASSET).read_text(encoding='utf-8').split('PRINT_SETS=', 1)[1].rstrip().rstrip(';'))

    def test_released_step_is_frozen(self):
        # Released in v260: a change needs a new schema step.
        for name, code in {'fot_visuals_v57.sql': '02d3956d9378f41a2351222c6fffebfdeca266b27b1ea967f456ce1e5da2dc38',
                           'fot_print_sets_v57.sql': '49d765a757c5cfa02e31d6be163f12f3176ba2fca3bc8ea36a28ad64af994eca'}.items():
            self.assertEqual(hashlib.sha256((ROOT / 'tools' / name).read_bytes()).hexdigest(), code, name)

    def test_step_and_app_file_are_current(self):
        self.assertEqual(sets.SQL_57.read_text(encoding='utf-8'), sets.step_sql())
        self.assertEqual((ROOT / sets.ASSET).read_bytes(), sets.build())

    def test_step_only_adds_its_own_tables(self):
        sql = sets.SQL_57.read_text(encoding='utf-8')
        self.assertEqual(set(re.findall(r'(?:CREATE TABLE|INSERT INTO) (\w+)', sql)),
                         {'print_set', 'print_set_title', 'print_set_source', 'print_set_verse', 'print_page_label'})
        self.assertNotRegex(sql, r'(?m)^(UPDATE|DELETE|DROP|ALTER)')

    def test_the_ten_booklets_are_there(self):
        self.assertEqual([x['slug'] for x in self.data['booklets']],
                         ['salvation', 'assurance', 'security', 'baptism', 'bible', 'prayer', 'church', 'growth', 'temptation', 'witness'])
        with closing(printing.memory_database()) as db:
            ready = {r[0] for r in db.execute("SELECT slug FROM print_tract WHERE status='ready'")}
        for x in self.data['booklets']:
            for lang, sources in x['from'].items():
                for source in sources:
                    kind, key = source.split(':')
                    self.assertIn(kind, sets.SOURCES)
                    if lang != 'en':  # only words that are approved in that language
                        self.assertEqual(kind, 'tract', source)
                    if kind == 'tract':
                        self.assertIn(key, ready)

    def test_every_verse_is_in_all_three_bibles(self):
        books = sets.book_numbers()
        for x in self.data['booklets'] + self.data['cards']:
            for ref in x['refs']:
                b, c, v, c2, v2 = sets.coordinates(ref, books)
                for edition in ('KJV', 'ADB', 'BUGNA'):
                    raw = (ROOT / 'data' / 'bible' / edition / f'{b}.js').read_text(encoding='utf-8')
                    chapters = json.loads(raw[raw.index('['):raw.rindex(']') + 1])
                    for n in range(v, v2 + 1):
                        self.assertTrue(chapters[c - 1][n - 1].strip(), f'{edition} {ref}')

    def test_labels_are_in_all_three_languages(self):
        keys = set(self.data['labels']['en'])
        for lang in LANGS:
            self.assertEqual(set(self.data['labels'][lang]), keys)
            self.assertIn('{x}', self.data['labels'][lang]['ask'])
        for x in self.data['cards']:
            self.assertEqual(set(x['title']), set(LANGS))
            self.assertGreaterEqual(len(x['refs']), 10)


if __name__ == '__main__':
    unittest.main()
