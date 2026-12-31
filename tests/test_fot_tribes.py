"""Schema v58: the twelve tribes map comes from its authoring file through the SQL step to data/tribes.js."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_tribes as tribes


class Tribes(unittest.TestCase):
    def test_the_sql_step_and_the_app_file_match_the_source(self):
        self.assertEqual(tribes.SQL_58.read_text(encoding='utf-8'), tribes.step_sql())
        self.assertEqual((ROOT / tribes.ASSET).read_bytes().replace(b'\r\n', b'\n'), tribes.build())

    def test_the_levite_cities_are_the_48_of_joshua_21(self):
        total = 0
        for key, row in tribes.read()['tribes'].items():
            if key == 'simeon':  # its cities are counted with Judah's nine (Joshua 21:9-16)
                continue
            names = row[4].split('(')[0].replace('West:', '').replace('East:', '').replace('.', ',')
            total += len([x for x in names.split(',') if x.strip()])
        self.assertEqual(total, 48)


if __name__ == '__main__':
    unittest.main()
