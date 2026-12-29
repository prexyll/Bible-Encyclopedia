"""The joined ministry: lessons, the three approved pictures, draft artwork, and schema v50 to v52."""
import json
from pathlib import Path
import sqlite3
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_art
import fot_children as children
import fot_static_art
import fot_updates

BEFORE_V53 = children.LATER_ART[:-len(fot_updates.STEPS[53])]

APPROVED = {'SCN-F08-LE-01', 'SCN-F10-RT-01', 'SCN-F12-BA-01'}
PROFILE_FIELDS = ('size', 'lighting', 'expression', 'profiles', 'attachments')
ASSETS, SCENES = 81, 60  # every record of the three branches; a lost or doubled ID changes a count


def run(db, *scripts):
    for script in scripts:
        db.executescript((ROOT / 'tools' / script).read_text(encoding='utf-8'))


def course(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])


def rows(db):
    return (db.execute('SELECT * FROM children_lesson ORDER BY lesson,age,lang').fetchall(),
            db.execute('SELECT * FROM children_bank ORDER BY id').fetchall())


class Migration(unittest.TestCase):
    def v49(self):
        db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.executescript(children.SQL_49.read_text(encoding='utf-8'))
        return db

    def v50(self):
        db = self.v49()
        run(db, *fot_updates.STEPS[50])
        return db

    def test_v51_adds_draft_records_and_changes_nothing_else(self):
        db = self.v50()
        before, lessons = course(db), rows(db)
        run(db, *fot_updates.STEPS[51])
        after = course(db)
        self.assertEqual(rows(db), lessons)
        self.assertEqual({k: v for k, v in before.items() if k != 'art'}, {k: v for k, v in after.items() if k != 'art'})
        for group in ('assets', 'scenes'):
            for key, value in before['art'][group].items():
                self.assertEqual(after['art'][group][key], value, key)
            for key in set(after['art'][group]) - set(before['art'][group]):
                self.assertNotEqual(after['art'][group][key]['status'], 'approved', key)
        self.assertEqual((len(after['art']['assets']), len(after['art']['scenes'])), (ASSETS, SCENES))
        fot_art.check(after['art'])
        run(db, *fot_updates.STEPS[51])
        self.assertEqual(course(db), after, 'a repeat changes nothing')

    def test_before_v53_only_the_three_paintings_are_approved(self):
        with children.memory_database(BEFORE_V53) as db:
            art = course(db)['art']
        for group in ('assets', 'scenes'):
            self.assertEqual({k for k, v in art[group].items() if v.get('status') == 'approved'}, APPROVED, group)
        self.assertEqual(set(fot_art.pictures(art)), APPROVED)

    def test_v53_changes_only_the_art_map_and_can_run_twice(self):
        with children.memory_database(BEFORE_V53) as db:
            before, lessons = course(db), rows(db)
            run(db, *fot_updates.STEPS[53])
            after = course(db)
            self.assertEqual(rows(db), lessons)
            self.assertEqual({k: v for k, v in before.items() if k != 'art'}, {k: v for k, v in after.items() if k != 'art'})
            for group in ('assets', 'scenes'):
                self.assertEqual(set(before['art'][group]) - set(after['art'][group]), set())
                for key in APPROVED & set(before['art'][group]):
                    self.assertEqual(after['art'][group][key], before['art'][group][key], key)
            run(db, *fot_updates.STEPS[53])
            self.assertEqual(course(db), after, 'a repeat changes nothing')

    def test_every_record_with_files_has_what_the_review_export_needs(self):
        with children.memory_database() as db:
            assets = course(db)['art']['assets']
            for key, asset in assets.items():
                if asset.get('profiles'):
                    self.assertEqual([f for f in PROFILE_FIELDS if f not in asset], [], key)
            fot_static_art.validate(db)
            # without the v51 fields the export stops with a message naming the record
            db.execute("""UPDATE children_course SET payload=json_remove(payload,
                '$.art.assets."BG-NILE-QUIET-BANK".lighting')""")
            with self.assertRaisesRegex(ValueError, 'BG-NILE-QUIET-BANK: incomplete art record, missing lighting'):
                fot_static_art.validate(db)

    def test_every_scene_belongs_to_a_lesson_in_three_languages(self):
        with children.memory_database() as db:
            art = course(db)['art']
            lessons = {(lesson, age, lang) for lesson, age, lang in
                       db.execute('SELECT lesson,age,lang FROM children_lesson')}
        self.assertEqual(len(lessons), 1005)
        self.assertEqual(len({(lesson, age) for lesson, age, _ in lessons}), 335)
        for key, scene in art['scenes'].items():
            self.assertTrue(key.startswith(f"SCN-{scene['lesson']}-{scene['age']}-"), key)
            for lang in fot_art.LANGUAGES:
                self.assertIn((scene['lesson'], scene['age'], lang), lessons, key)
                if scene.get('layers'):
                    self.assertTrue(scene['alt'][lang], key)

    def test_a_master_with_codex_v50_gets_the_approval_before_v51(self):
        db = self.v49()
        run(db, 'fot_static_art_v50.sql')
        scripts = fot_updates.steps_for(db, 51)
        self.assertEqual(scripts, ('fot_art_v50.sql',) + fot_updates.STEPS[51])
        run(db, *scripts)
        full = self.v50()
        run(full, *fot_updates.STEPS[51])
        self.assertEqual(course(db), course(full), 'both kinds of v50 end the same')

    def test_an_approved_v50_runs_only_v51_and_an_unknown_state_stops(self):
        db = self.v50()
        self.assertEqual(fot_updates.steps_for(db, 51), fot_updates.STEPS[51])
        db.execute("""UPDATE children_course SET payload=json_set(payload,'$.art.scenes."SCN-F08-LE-01".status','draft')""")
        with self.assertRaisesRegex(ValueError, 'not a known v50 state'):
            fot_updates.steps_for(db, 51)


class JohnSixNine(unittest.TestCase):
    RUN = 'Mayusadinhikabatangalalakenga'
    FIXED = 'May usa dinhi ka bata nga lalake nga'

    def test_v52_corrects_only_that_verse_and_can_run_twice(self):
        db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.execute('CREATE TABLE verse_text(edition_id,book_id,chapter,verse,text)')
        others = [('BUGNA', 43, 6, 10, self.RUN), ('ADB', 43, 6, 9, self.RUN), ('BUGNA', 42, 6, 9, self.RUN)]
        db.executemany('INSERT INTO verse_text VALUES(?,?,?,?,?)', others + [('BUGNA', 43, 6, 9, self.RUN + ' adunay')])
        for _ in range(2):
            run(db, *fot_updates.STEPS[52])
            self.assertEqual(db.execute('SELECT * FROM verse_text ORDER BY rowid').fetchall(),
                             others + [('BUGNA', 43, 6, 9, self.FIXED + ' adunay')])

    def test_the_app_file_has_the_corrected_words(self):
        text = (ROOT / 'data/bible/BUGNA/43.js').read_text(encoding='utf-8')
        self.assertIn(self.FIXED, text)
        self.assertNotIn(self.RUN, text)


if __name__ == '__main__':
    unittest.main()
