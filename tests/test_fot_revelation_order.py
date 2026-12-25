"""The v40 step changes two teaching drawings, and the app's drawing file is what the database would export."""
import sqlite3
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_visuals as visuals  # noqa: E402


def step(name):
    return (ROOT / 'tools' / name).read_text(encoding='utf-8')


class RevelationOrder(unittest.TestCase):
    def test_database_steps_export_the_app_drawings(self):
        db = sqlite3.connect(':memory:')
        db.executescript(step('fot_visuals_v27.sql') + step('fot_visuals_v28.sql'))
        before = dict(db.execute('SELECT id,payload FROM visual'))
        db.executescript(step('fot_revelation_order_v40.sql'))
        after = dict(db.execute('SELECT id,payload FROM visual'))
        self.assertEqual([i for i in after if after[i] != before[i]], [37, 77])
        shipped = (ROOT / visuals.ASSET).read_text(encoding='utf-8')
        for ident in (37, 77):
            self.assertIn(after[ident], shipped)

    def test_the_rebellion_comes_after_the_kingdom_and_before_the_throne(self):
        items = visuals.parse()[76]['items']
        words = [' '.join(item) for item in items]
        at = lambda text: next(i for i, line in enumerate(words) if text in line)
        self.assertLess(at('Kingdom'), at('Satan released'))
        self.assertLess(at('Satan released'), at('Gog and Magog'))
        self.assertLess(at('Gog and Magog'), at('great white throne'))


if __name__ == '__main__':
    unittest.main()
