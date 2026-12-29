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
import fot_updates

BEFORE_V53 = children.LATER_ART[:-len(fot_updates.STEPS[53])]  # the art map as it was before this artwork
PATCHES = (ROOT / 'tools/fot_art_j09_woman_v5.sql', ROOT / 'tools/fot_art_production.sql')
APPROVAL = ROOT / 'tools/fot_art_production_approval.sql'
LESSON_LIMIT = 100_000  # GRAPHICS.md, "Visual requirements"


def art_of(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']


class Patched(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with children.memory_database(BEFORE_V53) as db:
            cls.before = art_of(db)
            for patch in PATCHES:
                db.executescript(patch.read_text(encoding='utf-8'))
            cls.after = art_of(db)
            for patch in PATCHES:
                db.executescript(patch.read_text(encoding='utf-8'))
            cls.again = art_of(db)
            db.executescript(APPROVAL.read_text(encoding='utf-8'))
            cls.approved = art_of(db)
            for patch in (*PATCHES, APPROVAL):
                db.executescript(patch.read_text(encoding='utf-8'))
            cls.approved_again = art_of(db)
        cls.new = {k: a for k, a in cls.after['assets'].items() if a != cls.before['assets'].get(k)}


class Production(Patched):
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

    def test_every_file_is_the_registered_one_and_within_its_budget(self):
        for key, asset in self.new.items():
            for name, p in asset['profiles'].items():
                data = (ART / p['src']).read_bytes()
                self.assertEqual((len(data), hashlib.sha256(data).hexdigest()), (p['bytes'], p['sha256']), key)
                if p['src'].endswith('.svg'):  # a light layer
                    self.assertIn(f"viewBox=\"0 0 {p['width']} {p['height']}\"", data.decode('utf-8')[:200], key)
                    continue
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
        for name in ('index.html', 'sw.js', 'js/core.js', 'js/main.js', 'ministry/pack.json', 'ministry/data/art.en.js', 'ministry/data/course.js'):
            self.assertNotIn(b'backgrounds/library', (ROOT / name).read_bytes(), name)
        for asset in lights.values():  # gradients only: a filter is slow on an old device
            self.assertNotIn('<filter', (ART / asset['file']).read_text(encoding='utf-8'))

    def test_light_lies_behind_people_and_lamplight_means_night_outside(self):
        lights = {k for k, a in self.new.items() if a.get('use') == 'light'}
        for key, scene in self.after['scenes'].items():  # the owner, 2026-12-29: faces stay clear
            people = False
            for layer in scene.get('layers', []):
                name = layer['asset'] if isinstance(layer, dict) else layer[0]
                self.assertFalse(people and name in lights, f'{key}: {name} lies over a person')
                people = people or name.startswith('CHR-')
        rooms = {k for k in lights if k.startswith('OBJ-LIGHT-LAMPLIGHT-')}
        self.assertEqual(len(rooms), 11)
        for key in rooms:  # each room has dark glass where its own windows are; the palace hall has no window
            text = (ART / self.new[key]['file']).read_text(encoding='utf-8')
            self.assertEqual('fill="url(#n)"' in text, not key.endswith('-PALACE'), key)
            self.assertEqual([k for k, a in self.new.items() if key in a.get('lights', ())], [key.replace('OBJ-LIGHT-LAMPLIGHT-', 'BG-')])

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


class OwnerApproval(Patched):
    """The owner approved 203 pictures and 47 backgrounds on 2026-12-29, then their use in the app on a review branch, and
    last the final gallery: T26, J13 and T28 corrected, F11, R12 and the 15 light layers."""
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        with (WORK / 'approvals.csv').open(newline='', encoding='utf-8') as f:
            cls.rows = list(csv.DictReader(f))
        cls.ids = {r['Artwork ID'] for r in cls.rows}

    def test_the_approved_files_are_the_ones_the_owner_saw(self):
        count = lambda start: sum(k.startswith(start) for k in self.ids)
        self.assertEqual((len(self.ids) - count('BG-') - count('OBJ-LIGHT-'), count('BG-'), count('OBJ-LIGHT-')), (205, 47, 15))
        for row in self.rows:
            self.assertEqual(hashlib.sha256((ART / row['File']).read_bytes()).hexdigest(), row['SHA-256'], row['File'])

    def test_only_what_the_owner_approved_becomes_approved(self):
        fot_art.check(self.approved)
        self.assertEqual(self.approved, self.approved_again)
        changed = {k for k, a in self.approved['assets'].items() if a != self.after['assets'][k]}
        self.assertEqual(changed, self.ids)
        for group in ('assets', 'scenes'):
            for key, record in self.approved[group].items():
                self.assertEqual({**record, 'status': ''}, {**self.after[group][key], 'status': ''}, key)  # the status only
        sys.path.insert(0, str(WORK / 'engine'))
        import produce
        for key, scene in self.approved['scenes'].items():
            if scene['lesson'] in produce.SHARED and key.endswith('-01'):  # reused only where it fits the lesson
                self.assertEqual(scene['status'], 'approved', key)
        self.assertEqual({a['status'] for a in self.approved['assets'].values() if a.get('use') == 'light'}, {'approved'})

    def test_a_changed_picture_is_not_approved(self):
        with children.memory_database(BEFORE_V53) as db:
            for patch in PATCHES:
                db.executescript(patch.read_text(encoding='utf-8'))
            db.execute("""UPDATE children_course SET payload=json_set(payload,'$.art.assets."SCN-T02-ART".profiles.lesson.sha256','other')""")
            db.executescript(APPROVAL.read_text(encoding='utf-8'))
            art = art_of(db)
        self.assertEqual((art['assets']['SCN-T02-ART']['status'], art['scenes']['SCN-T02-LE-01']['status']), ('draft', 'draft'))
        self.assertEqual(art['assets']['SCN-T01-ART']['status'], 'approved')
        sys.path.insert(0, str(WORK / 'engine'))
        import approval
        with self.assertRaises(SystemExit):
            approval.put(ART / self.rows[0]['File'], b'another picture')

    def test_the_app_has_the_corrected_pictures_the_owner_approved(self):
        sys.path.insert(0, str(WORK / 'engine'))
        import corrections
        self.assertEqual(corrections.accepted(), ['T26', 'J13', 'T28'])
        for name in corrections.REPLACES:
            for group in corrections.files(name).values():
                for file in group:
                    self.assertEqual((corrections.OUT / Path(file).name).read_bytes(), (ART / file).read_bytes(), file)
        say = lambda key: self.approved['scenes'][key]
        self.assertIn('1 Samuel 17:5-6', say('SCN-T26-LE-01')['note']['en'])
        self.assertIn('much grass', say('SCN-J13-LE-01')['note']['en'])
        self.assertIn('sleeps at Gibeon', say('SCN-T28-LE-01')['alt']['en'])

    def test_every_approved_light_can_be_used_with_its_places(self):
        assets, used = self.approved['assets'], set()
        for place, asset in assets.items():
            for light in asset.get('lights', ()):
                scene = dict(lesson='F01', age='LE', status='approved', size=[960, 640], alt=dict.fromkeys(fot_art.LANGUAGES, 'x'),
                             layers=[dict(asset=a, x=0, y=0) for a in (place, light)])
                shown = fot_art.pictures({'assets': assets, 'scenes': {'SCN-F01-LE-09': scene}})['SCN-F01-LE-09']
                self.assertEqual([x[1:] for x in shown['layers']], [[0, 0, 960, 640, 0]] * 2, (place, light))  # they cover each other exactly
                used.add(light)
        self.assertEqual(used, {k for k, a in assets.items() if a.get('use') == 'light'})

    def test_descriptions_keep_bible_facts_and_imagined_details_apart(self):
        pictures = {**{k: s for k, s in self.approved['scenes'].items() if s != self.before['scenes'].get(k) and 'review' in s},
                    **{k: a for k, a in self.approved['assets'].items() if k.startswith(('CHR-', 'OBJ-COLORING-')) and k in self.ids}}
        self.assertGreater(len(pictures), 300)
        for key, record in pictures.items():
            for lang in fot_art.LANGUAGES:
                self.assertTrue(record['note'][lang] and record['alt'][lang], (key, lang))
        for key in self.ids:
            if 'alt' in self.approved['assets'][key]:
                review = self.approved['assets'][key]['review']
                self.assertEqual((review['tl'], review['ceb']), ('native review pending',) * 2, key)
        say = lambda key: self.approved['scenes'][key]['note']['en']
        self.assertIn('does not mention a stable, an ox, sheep or a lamp', say('SCN-J01-BA-01'))
        self.assertIn('does not say how many wise men', say('SCN-J02-BA-01'))
        self.assertIn('not shown', say('SCN-T31-BA-01'))
        self.assertNotIn('hree', self.approved['scenes']['SCN-J02-BA-01']['alt']['en'])
        self.assertNotIn('J01', self.approved['assets']['OBJ-CARD-OX']['lessons'])  # the ox is not in the birth account


if __name__ == '__main__':
    unittest.main()
