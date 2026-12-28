"""The ministry's pictures reach the app only through the one art map and the one compositor (tools/fot_art.py).

Codex's three Foundations pictures are drafts: the app shows none of them until the owner approves each. Approving one
in the master is all it takes for the build to compose it and for the optional picture download to carry its files.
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

SCENES = ('SCN-F08-LE-01', 'SCN-F10-RT-01', 'SCN-F12-BA-01')


def art_of(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']


def approve(db, scenes):
    art = art_of(db)
    for key in scenes:
        art['scenes'][key]['status'] = 'approved'
        for layer in art['scenes'][key]['layers']:
            art['assets'][layer['asset']]['status'] = 'approved'
    db.execute("UPDATE children_course SET payload=json_set(payload,'$.art',json(?))", (json.dumps(art),))


def shown(files):
    text = files.get('ministry/data/art.js', b'').decode()
    return json.loads(text[text.index('{', text.index('"art",')):text.rindex(')')]) if text else {}


class Pictures(unittest.TestCase):
    def test_the_build_applies_the_whole_v50_step(self):
        self.assertEqual(children.LATER_ART, fot_updates.STEPS[50])

    def test_drafts_are_never_shown(self):
        with children.memory_database() as db:
            art = art_of(db)
            for key in SCENES:
                self.assertEqual(art['scenes'][key]['status'], 'draft', key)
            files = children.render(db)
        self.assertNotIn('ministry/data/art.js', files)
        self.assertNotIn(b'"pictures"', files['ministry/data/course.js'])

    def test_approved_pictures_are_composed_for_their_lessons(self):
        with children.memory_database() as db:
            approve(db, SCENES)
            pictures = shown(children.render(db))
        self.assertEqual(sorted(pictures), list(SCENES))
        self.assertEqual({key: (p['lesson'], p['age']) for key, p in pictures.items()},
                         {'SCN-F08-LE-01': ('F08', 'LE'), 'SCN-F10-RT-01': ('F10', 'RT'), 'SCN-F12-BA-01': ('F12', 'BA')})
        for key, picture in pictures.items():
            self.assertTrue(all(picture['alt'][lang] for lang in fot_art.LANGUAGES), key)
            for file, *_ in picture['layers']:
                self.assertTrue((ROOT / 'ministry/art' / file).is_file(), file)
                self.assertNotIn('.projection.', file, 'projection files wait for the owner\'s budget')
        # The layered F10: the background fills the frame, both men stand on the same ground line, reeds in front.
        layers = pictures['SCN-F10-RT-01']['layers']
        self.assertEqual([Path(f).parts[0] for f, *_ in layers], ['backgrounds', 'characters', 'characters', 'foregrounds'])
        self.assertEqual(layers[0][1:5], [0, 0, 1536, 1024])
        for file, x, y, width, height, flipped in layers:
            self.assertTrue(0 <= x and x + width <= 1536 and 0 <= y and y + height <= 1024, file)
            self.assertEqual(flipped, 0, 'an asymmetric mantle is never mirrored')

    def test_one_picture_can_be_approved_alone(self):
        with children.memory_database() as db:
            approve(db, ['SCN-F08-LE-01'])
            self.assertEqual(list(shown(children.render(db))), ['SCN-F08-LE-01'])


if __name__ == '__main__':
    unittest.main()
