"""Schema v55: the ministry artwork expansion (docs/children-youth-ministry/artwork-expansion/), on a copy in memory."""
import csv
import hashlib
import json
from pathlib import Path
import sys
import unittest

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'ministry/art'
sys.path.insert(0, str(ROOT / 'tools'))
import fot_art  # noqa: E402
import fot_children as children  # noqa: E402
import fot_updates  # noqa: E402
import public_release  # noqa: E402

BEFORE = fot_updates.STEPS[50] + fot_updates.STEPS[51] + fot_updates.STEPS[53]
AGES = ('LE', 'BA', 'RT')


def art_of(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']


class Expansion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        rows = lambda db: db.execute('SELECT * FROM children_lesson ORDER BY 1,2,3').fetchall()
        step = [(ROOT / 'tools' / s).read_text(encoding='utf-8') for s in fot_updates.STEPS[55]]
        with children.memory_database(BEFORE) as db:
            cls.before, lessons = art_of(db), rows(db)
            for script in step:
                db.executescript(script)
                cls.made = getattr(cls, 'made', None) or {k for g in ('assets', 'scenes') for k, r in art_of(db)[g].items() if r['status'] == 'review'}
            cls.after = art_of(db)
            for script in step:
                db.executescript(script)
            cls.again, cls.lessons_same = art_of(db), rows(db) == lessons
            cls.lessons = {(x[0], x[1]) for x in db.execute('SELECT lesson,age FROM children_lesson')}
        cls.new = {k: a for k, a in cls.after['assets'].items() if k not in cls.before['assets']}
        cls.lists, cls.course = fot_art.exports(cls.after)

    def test_a_second_run_changes_nothing_and_no_lesson_changes(self):
        fot_art.check(self.after)
        self.assertEqual(self.after, self.again)
        self.assertTrue(self.lessons_same)

    def test_approved_files_and_pictures_stay(self):
        for key, asset in self.before['assets'].items():
            now = self.after['assets'][key]
            self.assertEqual({k: v for k, v in now.items() if k not in ('replaced_by', 'lessons')}, {k: v for k, v in asset.items() if k != 'lessons'}, key)
        changed = {k for k, s in self.before['scenes'].items() if s['status'] == 'approved' and s != self.after['scenes'][k]}
        self.assertEqual({k[:7] + k[10:] for k in changed}, {'SCN-T09-02', 'SCN-T11-01', 'SCN-T21-01', 'SCN-J02-01', 'SCN-F05-01'}, 'only the five corrections')
        for path in public_release.APPROVALS:
            with path.open(newline='', encoding='utf-8') as f:
                rows = list(csv.DictReader(f))
            self.assertTrue(rows, path)
            for row in rows:
                self.assertEqual(hashlib.sha256((ART / row['File']).read_bytes()).hexdigest(), row['SHA-256'], row['File'])

    def test_every_lesson_has_a_picture_and_a_coloring_sheet_but_purity(self):
        shown = {(p['lesson'], age) for p in self.lists['art.en'].values() if 'lesson' in p for age in p['ages']}
        self.assertEqual(self.lessons - shown, {('R02', 'RT')})
        sheets = {(lesson, age) for lesson, many in self.lists['coloring.en'].items() for x in many for age in x.get('ages', AGES)}
        self.assertEqual(self.lessons - sheets, {('R02', 'RT')})

    def test_every_new_file_is_shown_somewhere(self):
        # J32 had two scenes with one number: the second took the place of the first, and its picture was never shown.
        text = json.dumps(self.lists)
        for key, asset in self.new.items():
            self.assertIn(asset['file'], text, key)

    def test_the_youngest_get_the_simple_sheet_in_place_of_the_full_one(self):
        simple = 0
        for lesson, many in self.lists['coloring.en'].items():
            files = [x['file'] for x in many]
            for x in many:
                if x['file'].endswith('-EASY.webp'):
                    simple += 1
                    self.assertEqual(x['ages'], ['LE'])
                    full = [y for y in many if y['file'] == x['file'].replace('-EASY', '')]
                    self.assertEqual([y['ages'] for y in full], [['BA', 'RT']], lesson)
            self.assertEqual(len(files), len(set(files)), lesson)
            for age in {a for l, a in self.lessons if l == lesson}:
                mine = [x['file'] for x in many if age in x.get('ages', AGES)]
                self.assertTrue(1 <= len(mine) <= 2, (lesson, age, mine))
        self.assertEqual(simple, 11)
        self.assertEqual([x['file'] for x in self.lists['coloring.en']['R20']], ['coloring/OBJ-COLORING-F13.webp'])

    def test_the_main_picture_comes_first(self):
        files = lambda lesson: [p['layers'][0][0].split('/')[-1] for p in self.lists['art.en'].values() if p.get('lesson') == lesson]
        self.assertEqual(files('J09'), ['SCN-J09-ART.webp', 'SCN-J09X-ART.webp'])  # the well, then the city
        self.assertEqual(files('J32'), ['SCN-J32-ART.webp', 'SCN-J32X-ART.webp'])  # the chariot, then the water
        self.assertEqual(files('F12'), ['SCN-F12-BA-01.webp', 'SCN-F12X-ART.webp'])

    def test_replaced_sheets_are_kept_but_not_shown(self):
        text = json.dumps(self.lists)
        for name in ('T11', 'J02'):
            self.assertEqual(self.after['assets'][f'OBJ-COLORING-{name}']['status'], 'approved')
            self.assertNotIn(f'OBJ-COLORING-{name}.webp', text)
            self.assertIn(f'OBJ-COLORING-{name}-V2.webp', text)

    def test_new_files_are_the_registered_ones_and_small(self):
        self.assertGreater(len(self.new), 180)
        for key, asset in self.new.items():
            self.assertEqual(asset['status'], 'approved', key)
            for name, p in asset['profiles'].items():
                data = (ART / p['src']).read_bytes()
                self.assertEqual((len(data), hashlib.sha256(data).hexdigest()), (p['bytes'], p['sha256']), key)
                with Image.open(ART / p['src']) as image:
                    self.assertEqual(image.size, (p['width'], p['height']), key)
                    if asset.get('use') == 'coloring':
                        self.assertEqual({c for _, c in image.convert('RGB').getcolors(10)}, {(0, 0, 0), (255, 255, 255)}, key + ': black lines on white only')
                if name == 'lesson':
                    self.assertLessEqual(p['bytes'], 100_000, key)

    def test_descriptions_and_notes(self):
        self.assertEqual(len(self.made), 337)
        for group in ('assets', 'scenes'):
            for key, record in self.after[group].items():
                if key not in self.made or key.endswith(('-ART', '-V2')) and 'use' not in record:
                    continue
                for lang in fot_art.LANGUAGES:
                    self.assertTrue(record['alt'][lang] and record['note'][lang], key)
                self.assertEqual((record['review']['tl'], record['review']['ceb']), ('native review pending',) * 2)
                self.assertRegex(record['note']['en'], r'\[[1-3]? ?[A-Z][a-z]+ \d+', key)

    def test_the_owner_approved_every_new_file_and_only_these_files(self):
        self.assertFalse([k for g in ('assets', 'scenes') for k, r in self.after[g].items() if r['status'] == 'review'])
        approved = public_release.approved_art(self.after)
        for key, asset in self.new.items():
            self.assertEqual(approved.get(asset['file']), asset['profiles']['lesson']['sha256'], key)

    def test_another_file_would_wait_for_the_owner_again(self):
        first, approval = [(ROOT / 'tools' / s).read_text(encoding='utf-8') for s in fot_updates.STEPS[55]]
        with children.memory_database(BEFORE) as db:
            db.executescript(first)
            waiting = art_of(db)
            db.execute("""UPDATE children_course SET payload=json_set(payload,'$.art.assets."SCN-T12-ART".profiles.lesson.sha256','other')""")
            db.executescript(approval)
            art = art_of(db)
        self.assertEqual((art['assets']['SCN-T12-ART']['status'], art['scenes']['SCN-T12-LE-02']['status'], art['assets']['SCN-F01-ART']['status']), ('review', 'review', 'approved'))
        public = public_release.approved_art(waiting)
        self.assertFalse([k for k, a in self.new.items() if a['file'] in public], 'nothing is public before the approval')


if __name__ == '__main__':
    unittest.main()
