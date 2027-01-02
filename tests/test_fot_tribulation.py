"""Schema v59: the Tribulation chart comes from its authoring file through the SQL step to data/tribulation.js."""
from contextlib import closing
import json
from pathlib import Path
import re
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
import fot_tribulation as tribulation


def shipped(path, name):
    text = (ROOT / path).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(text, text.index(f'const {name}=') + len(name) + 7)[0]


class Tribulation(unittest.TestCase):
    def test_the_sql_step_and_the_app_file_match_their_sources(self):
        with tempfile.TemporaryDirectory() as folder:  # the app's files without later corrections from the Administrator panel
            app = Path(folder)
            for path in (*tribulation.FILES, 'js/reading-calendar.js'):
                (app / path).parent.mkdir(exist_ok=True)
                (app / path).write_bytes(published(path))
            self.assertEqual(tribulation.SQL.read_text(encoding='utf-8'), tribulation.step_sql(app))
        self.assertEqual(published(tribulation.ASSET), tribulation.build())

    def test_the_step_changes_only_named_records_that_still_hold_the_old_words(self):
        rows = [l for l in tribulation.SQL.read_text(encoding='utf-8').splitlines() if l.startswith('UPDATE ')]
        self.assertEqual(len(rows), 9)
        # data/terms.js is not JSON: its End Times words must not be left behind.
        self.assertEqual(sum("dataset_name='ENDTIMES'" in l for l in rows), 2)
        for line in rows:
            self.assertRegex(line, r"^UPDATE (dataset_record SET payload='.*' WHERE asset_path='data/(history|lessons|terms|theology)\.js' AND dataset_name='\w+' AND ordinal=\d+|visual SET payload='.*' WHERE id=71) AND payload='.*';$")

    def test_twenty_one_judgments_in_three_languages(self):
        data = tribulation.read()
        for series in tribulation.SERIES:
            self.assertEqual(len(data['judgments'][series]), 7)
            for names, bodies, ref in data['judgments'][series]:
                self.assertTrue(all(names) and all(bodies) and ref.startswith('Revelation '), ref)
        # The reference drawing's error: a third of men die at the sixth trumpet, and the fifth may not kill.
        trumpets = data['judgments']['trumpets']
        self.assertIn('third part of men is killed', trumpets[5][1][0])
        self.assertIn('may not kill', trumpets[4][1][0])

    def test_the_two_witnesses_stay_in_the_first_half_and_the_link_to_the_flight_is_called_interpretation(self):
        text = (ROOT / 'js/biblestory.js').read_text(encoding='utf-8')
        self.assertRegex(text, r"\[0, 'Two witnesses prophesy 1,260 days'")
        notes = tribulation.read()['notes']['flight']
        self.assertTrue(notes[0][0].startswith('Our prophetic interpretation'))
        self.assertIn('does not say', notes[2][0])
        witnesses = next(p for p in shipped('data/history.js', 'PROPHECIES') if p['id'] == 'witnesses')
        lessons = json.dumps(shipped('data/lessons.js', 'LESSONS'), ensure_ascii=False)
        for words in (witnesses['view'], lessons):
            self.assertIn('Scripture does not say that their ministry causes that flight', words)


if __name__ == '__main__':
    unittest.main()
