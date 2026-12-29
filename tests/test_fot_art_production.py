"""The production artwork (docs/children-youth-ministry/graphics-production/): a draft patch that changes nothing the
owner approved. It is applied here to a copy in memory, never to the master.
"""
from pathlib import Path
import csv
import hashlib
import json
import sys
import unittest

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / 'docs/children-youth-ministry/graphics-production'
ART = ROOT / 'ministry/art'
sys.path.insert(0, str(ROOT / 'tools'))
import fot_art
import fot_children as children

PATCHES = (ROOT / 'content-review/j09-woman-test/v5/j09/fot_art_j09_woman_v5.sql', ROOT / 'tools/fot_art_production.sql')
LESSON_LIMIT = 100_000  # GRAPHICS.md, "Visual requirements"


def art_of(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']


class Production(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with children.memory_database() as db:
            cls.before = art_of(db)
            for patch in PATCHES:
                db.executescript(patch.read_text(encoding='utf-8'))
            cls.after = art_of(db)
            for patch in PATCHES:
                db.executescript(patch.read_text(encoding='utf-8'))
            cls.again = art_of(db)
        cls.new = {k: a for k, a in cls.after['assets'].items() if a != cls.before['assets'].get(k)}

    def test_the_patch_is_valid_and_a_second_run_changes_nothing(self):
        fot_art.check(self.after)
        self.assertEqual(self.after, self.again)

    def test_nothing_approved_changes_and_nothing_new_is_shown(self):
        for group in ('assets', 'scenes'):
            for key, record in self.before[group].items():
                self.assertIn(key, self.after[group])
                if record['status'] == 'approved':
                    self.assertEqual(self.after[group][key], record, key)
        self.assertEqual(fot_art.pictures(self.after), fot_art.pictures(self.before))
        self.assertEqual({a['status'] for a in self.new.values()}, {'draft'})
        self.assertNotIn(b'production/', (ROOT / 'ministry/data/art.js').read_bytes())

    def test_every_file_is_the_registered_one_and_within_its_budget(self):
        for key, asset in self.new.items():
            if key == 'POS-SAMARITAN-WOMAN-TALK':  # waits in content-review until the patch is applied
                continue
            for name, p in asset['profiles'].items():
                data = (ART / p['src']).read_bytes()
                self.assertEqual((len(data), hashlib.sha256(data).hexdigest()), (p['bytes'], p['sha256']), key)
                with Image.open(ART / p['src']) as image:
                    self.assertEqual(image.size, (p['width'], p['height']), key)
                if name == 'lesson' and asset.get('use') != 'coloring':  # a colouring sheet is printed, not part of a lesson
                    self.assertLessEqual(p['bytes'], LESSON_LIMIT, key)

    def test_the_background_library_keeps_its_size_limits_and_stays_out_of_the_start(self):
        places = {k: a for k, a in self.new.items() if a['kind'] == 'background'}
        lights = {k: a for k, a in self.new.items() if a.get('use') == 'light'}
        self.assertGreaterEqual(len(places), 40)
        sizes = [a['profiles']['lesson']['bytes'] for a in places.values()]
        light_sizes = [(ART / a['file']).stat().st_size for a in lights.values()]
        self.assertLessEqual(max(sizes), 65_000)
        self.assertLessEqual(max(light_sizes), 2_000)
        self.assertLessEqual(sum(sizes) + sum(light_sizes), 2_000_000)
        self.assertEqual(len({a['profiles']['lesson']['sha256'] for a in places.values()}), len(places))  # no place twice
        for key, asset in places.items():
            self.assertLessEqual(set(asset['lights']), set(lights), key)
        for name in ('index.html', 'sw.js', 'js/core.js', 'js/main.js', 'ministry/pack.json', 'ministry/data/art.js'):
            self.assertNotIn(b'backgrounds/library', (ROOT / name).read_bytes(), name)
        for asset in lights.values():  # gradients only: a filter is slow on an old device
            self.assertNotIn('<filter', (ART / asset['file']).read_text(encoding='utf-8'))

    def test_every_lesson_has_a_picture_or_a_reason(self):
        course = json.loads((ROOT / 'content-review/children-youth/course.json').read_text(encoding='utf-8'))
        with_picture = {s['lesson'] for s in self.after['scenes'].values() if s.get('layers')}
        self.assertEqual({lesson['id'] for lesson in course['lessons']} - with_picture, {'R02'})

    def test_who_am_i_has_all_its_portraits(self):
        bank = json.loads((ROOT / 'content-review/children-youth/bank.json').read_text(encoding='utf-8'))
        for person in bank['who']:
            portrait = self.after['assets'][person['id'].replace('WHO-', 'CHR-')]
            self.assertTrue((ART / portrait['file']).is_file(), person['id'])
            self.assertTrue(all(portrait['alt'][lang] for lang in fot_art.LANGUAGES), person['id'])

    def test_the_checklist_names_every_new_picture(self):
        with (WORK / 'checklist.csv').open(encoding='utf-8') as f:
            listed = {row['Artwork ID'] for row in csv.DictReader(f)}
        self.assertEqual(set(self.new) - {'POS-SAMARITAN-WOMAN-TALK'} - listed, set())


if __name__ == '__main__':
    unittest.main()
