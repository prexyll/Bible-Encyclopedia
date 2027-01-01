"""The v40 step changes two teaching drawings and three text records, and the app files hold what the database would export."""
import json
import re
import sqlite3
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_visuals as visuals  # noqa: E402

# app file, dataset, how to find the record, the one record that changes
RECORDS = (('data/lessons.js', 'LESSONS', '$[0]', 44), ('data/theology.js', 'THEOLOGY', '$.n', 212),
           ('data/history.js', 'PROPHECIES', '$.id', 'gog'))


def step(name):
    return (ROOT / 'tools' / name).read_text(encoding='utf-8')


def shipped(path, name):
    text, start = (ROOT / path).read_text(encoding='utf-8'), f'const {name}='
    return json.JSONDecoder().raw_decode(text, text.index(start) + len(start))[0]


class RevelationOrder(unittest.TestCase):
    def test_database_steps_export_the_app_content(self):
        db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.executescript(step('fot_visuals_v27.sql') + step('fot_visuals_v28.sql'))
        db.execute('CREATE TABLE dataset_record(asset_path TEXT, dataset_name TEXT, ordinal INTEGER, record_key TEXT, payload TEXT)')
        key = lambda record, field: record[0] if field == '$[0]' else record[field[2:]]
        for path, name, field, ident in RECORDS:
            for i, record in enumerate(shipped(path, name)):
                old = [ident] if field == '$[0]' else {field[2:]: ident}
                payload = json.dumps(old if key(record, field) == ident else record, ensure_ascii=False)
                db.execute('INSERT INTO dataset_record VALUES(?,?,?,?,?)', (path, name, i, str(i), payload))
        drawings = dict(db.execute('SELECT id,payload FROM visual'))
        texts = db.execute('SELECT payload FROM dataset_record').fetchall()
        db.executescript(step('fot_revelation_order_v40.sql'))

        after = dict(db.execute('SELECT id,payload FROM visual'))
        self.assertEqual([i for i in after if after[i] != drawings[i]], [37, 77])
        # v57 corrects the drawings; before it runs, each one it names must still hold the words it expects.
        script = step('fot_visuals_v57.sql')
        db.executescript(step('fot_gospel_requirements_v34.sql') if '"id":22,' in script else '')
        db.executescript(script)
        # v59 corrects drawing 71 once more, and again only where it still holds the words it expects.
        drawing = [line for line in step('fot_tribulation_v59.sql').splitlines() if line.startswith('UPDATE visual ')]
        db.executescript('\n'.join(drawing))
        latest = dict(db.execute('SELECT id,payload FROM visual'))
        named = {int(n) for n in re.findall(r'WHERE id=(\d+) AND', script + '\n'.join(drawing))}
        self.assertEqual({i for i in latest if latest[i] != after[i]}, named)
        shown = (ROOT / visuals.ASSET).read_text(encoding='utf-8')
        for ident in named | {37, 77}:
            self.assertIn(latest[ident], shown)

        self.assertEqual(sum(a != b for a, b in zip(texts, db.execute('SELECT payload FROM dataset_record'))), 3)
        for path, name, _, _ in RECORDS:
            rows = db.execute('SELECT payload FROM dataset_record WHERE asset_path=? ORDER BY ordinal', (path,))
            self.assertEqual([json.loads(p) for p, in rows], shipped(path, name), path)

    def test_the_rebellion_comes_after_the_kingdom_and_before_the_throne(self):
        items = visuals.parse()[76]['items']
        words = [' '.join(item) for item in items]
        at = lambda text: next(i for i, line in enumerate(words) if text in line)
        self.assertLess(at('Kingdom'), at('Satan released'))
        self.assertLess(at('Satan released'), at('Gog and Magog'))
        self.assertLess(at('Gog and Magog'), at('great white throne'))

    def test_ezekiel_and_revelation_are_not_called_the_same_battle(self):
        gog = next(p for p in shipped('data/history.js', 'PROPHECIES') if p['id'] == 'gog')
        self.assertTrue(all(ref.startswith('Revelation') for ref in gog['key']))
        for s in gog['steps']:
            ezekiel = s['r'].startswith('Ezekiel')
            self.assertEqual('Revelation' in s['r'], not ezekiel, s['t'])
            self.assertEqual([a.get('f') for a in s['at']], [None] if ezekiel else [3], s['t'])
        for text in (json.dumps(shipped('data/lessons.js', 'LESSONS')[43]), json.dumps(shipped('data/theology.js', 'THEOLOGY'))):
            self.assertNotIn("owner's view", text)


if __name__ == '__main__':
    unittest.main()
