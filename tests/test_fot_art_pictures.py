"""The ministry's pictures reach the app only through the one art map and the one compositor (tools/fot_art.py).

The owner approved Codex's F08, F10 and F12 pictures on 2026-12-28, F10 as one painted picture. Only approved scenes
whose every part is approved leave the master; the projector copies wait for their own budget.
"""
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import fot_art
import fot_children as children
import fot_updates

APPROVED = {'SCN-F08-LE-01': ('F08', 'LE'), 'SCN-F10-RT-01': ('F10', 'RT'), 'SCN-F12-BA-01': ('F12', 'BA')}
LESSON_TARGET = 100_000  # bytes for one lesson's picture (GRAPHICS.md, "Visual requirements")


def art_of(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']


def shown(files):
    text = files.get('ministry/data/art.js', b'').decode()
    return json.loads(text[text.index('{', text.index('"art",')):text.rindex(')')]) if text else {}


class Pictures(unittest.TestCase):
    def test_the_build_applies_the_whole_v50_and_v51_steps(self):
        self.assertEqual(children.LATER_ART, fot_updates.STEPS[50] + fot_updates.STEPS[51])

    def test_the_approved_pictures_are_in_the_app_files(self):
        pictures = shown(children.build())
        self.assertEqual(pictures, shown({'ministry/data/art.js': (ROOT / 'ministry/data/art.js').read_bytes()}))
        self.assertEqual({key: (p['lesson'], p['age']) for key, p in pictures.items()}, APPROVED)
        for key, picture in pictures.items():
            self.assertTrue(all(picture['alt'][lang] for lang in fot_art.LANGUAGES), key)
            files = [ROOT / 'ministry/art' / file for file, *_ in picture['layers']]
            self.assertTrue(all(f.is_file() and '.projection.' not in f.name for f in files), key)
            self.assertLessEqual(sum(f.stat().st_size for f in files), LESSON_TARGET, key)

    def test_f10_is_the_single_painted_picture(self):
        self.assertEqual(shown(children.build())['SCN-F10-RT-01']['layers'],
                         [['storybook/scenes/SCN-F10-RT-01.webp', 0, 0, 960, 640, 0]])

    def test_the_layered_f10_stays_a_draft_and_its_parts_are_kept(self):
        with children.memory_database() as db:
            art = art_of(db)
        layered = art['scenes']['SCN-F10-RT-03']
        self.assertEqual((layered['lesson'], layered['age'], layered['status']), ('F10', 'RT', 'draft'))
        self.assertEqual([layer['asset'] for layer in layered['layers']],
                         ['BG-DESERT-WATER', 'POS-PHILIP-EXPLAIN-OPENHAND', 'POS-ETHIOPIAN-READ-SCROLL', 'FG-REEDS-01'])
        for layer in layered['layers']:
            self.assertEqual(art['assets'][layer['asset']]['status'], 'draft', layer['asset'])

    def test_a_draft_part_keeps_a_scene_out(self):
        with children.memory_database() as db:
            art = art_of(db)
            art['assets']['SCN-F12-BA-01']['status'] = 'draft'
            db.execute("UPDATE children_course SET payload=json_set(payload,'$.art',json(?))", (json.dumps(art),))
            with self.assertRaisesRegex(ValueError, 'not approved'):
                children.render(db)

    def test_characters_are_not_shown_on_their_own_yet(self):
        self.assertFalse([key for key in shown(children.build()) if key.startswith('CHR-')])


if __name__ == '__main__':
    unittest.main()
