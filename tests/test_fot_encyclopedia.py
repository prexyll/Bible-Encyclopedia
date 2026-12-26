"""Schema v45: the glossary, profiles and drawing connections match their authoring files."""
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_encyclopedia as encyclopedia  # noqa: E402


def constant(path, name):
    text = (ROOT / path).read_text(encoding='utf-8')
    return json.loads(re.search(rf'const {name}=(.*);\n', text, re.S)[1])


class EncyclopediaStep(unittest.TestCase):
    def test_the_sql_step_is_the_generator_output(self):
        self.assertEqual((ROOT / 'tools' / 'fot_encyclopedia_v45.sql').read_text(encoding='utf-8'), encyclopedia.step_sql())

    def test_the_step_only_adds_new_tables(self):
        sql = (ROOT / 'tools' / 'fot_encyclopedia_v45.sql').read_text(encoding='utf-8')
        statements = [x for x in sql.splitlines() if x and not x.startswith(('--', '  '))]
        self.assertTrue(all(x.startswith(('CREATE TABLE encyclopedia_', 'INSERT INTO encyclopedia_')) for x in statements))

    def test_entries_reach_the_app_files(self):
        index = constant('data/encyclopedia-index.js', 'ENCYCLOPEDIA')
        for kind, _, entry in encyclopedia.entries():
            slug = entry['meta']['slug']
            listed = next(x for x in index['entries'][kind] if x['slug'] == slug)
            self.assertEqual(listed['t'], entry['meta']['title'])
            self.assertEqual(listed['d'], entry['summary'])
            detail = constant(encyclopedia.DETAIL[kind], encyclopedia.CONSTANTS[kind])[slug]
            self.assertEqual([s['h'] for s in detail['sections']], [s['heading'] for s in entry['sections']])
            self.assertTrue(all(s['basis'] in encyclopedia.BASES for s in detail['sections']))

    def test_every_drawing_has_one_record_with_connections(self):
        index = constant('data/encyclopedia-index.js', 'ENCYCLOPEDIA')
        visuals = constant_visuals()
        numbers = {v['id'] for v in visuals}
        linked = {int(n) for n in index['drawings']}
        self.assertEqual(linked - numbers, set())
        self.assertTrue(all(v.get('all') for v in visuals), 'every drawing names at least one passage')

    def test_link_targets_exist(self):
        history = (ROOT / 'data' / 'history.js').read_text(encoding='utf-8')
        events = set(re.findall(r'\bid:\s*[\'"]([\w-]+)[\'"]', history)) | set(re.findall(r'"id":\s*"([\w-]+)"', history))
        for _, _, entry in encyclopedia.entries():
            for kind, target in entry['links']:
                if kind == 'event':
                    self.assertIn(target, events, f"{entry['meta']['slug']}: {target}")


def constant_visuals():
    text = (ROOT / 'data' / 'visuals.js').read_text(encoding='utf-8')
    return json.loads(re.search(r'const FOT_VISUALS\s*=\s*(\[.*\]);', text, re.S)[1])


if __name__ == '__main__':
    unittest.main()
