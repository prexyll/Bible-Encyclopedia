"""Hands and necks in the ministry's pictures (owner, 2026-12-29; docs/children-youth-ministry/graphics-production/HANDS.md).

The faults the owner found: left hands like right hands, thumbs and palms on the wrong side, bent wrists, palms pressed
together in prayer. Older scripts may not write over the improved pictures.
"""
from pathlib import Path
import hashlib
import sys
import unittest
import zlib

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / 'docs/children-youth-ministry/graphics-production'
sys.path[:0] = [str(WORK), str(WORK / 'engine')]
import hand
import lock
import people
import portraits
import scenes_flr
import scenes_j
import scenes_t
from cast import CAST
from paint import Canvas

SCENES = {**scenes_t.SCENES, **scenes_j.SCENES, **scenes_flr.SCENES}
APPROVED = {  # the owner's paintings, byte for byte
    'SCN-F08-LE-01.webp': '523c83908adafb749cc09fe7bd08388a1cc250d093fe7f26bbcf20e763acb860', 'SCN-F10-RT-01.webp': 'da98bf4889b5da6b7677ebf8b23dbfb3adf8030f4dcf0f6b4b0cf6e04d3ad41d', 'SCN-F12-BA-01.webp': '45d24ececc10abac3c4e69bd41e6edd15a44cc7c627878f8eb4a906dad7a3af5'}


def thumb_on_left(arm, side):
    """Where the drawn thumb lies, as the viewer looks along the fingers. Fingers up; reads the real transform."""
    c = Canvas()
    seen = []
    keep, hand.spread = hand.spread, lambda c, pose, *a: seen.append(c.t(hand.thumb(pose)[-1]))
    try:
        hand.hand(c, 500, 500, 180, 'open', people.SKINS['olive'], arm, side, mix=people.mix)
    finally:
        hand.spread = keep
    return seen[0][0] < 500


class Hands(unittest.TestCase):
    def test_a_left_hand_is_never_a_right_hand(self):
        # Your own left hand, palm to you, fingers up: the thumb is on the left. The other three follow.
        self.assertTrue(thumb_on_left('left', 'palm'))
        self.assertFalse(thumb_on_left('left', 'back'))
        self.assertFalse(thumb_on_left('right', 'palm'))
        self.assertTrue(thumb_on_left('right', 'back'))

    def test_five_digits_in_human_proportion(self):
        hand.check_build()
        self.assertEqual(len(hand.DIGITS) + 1, 5)

    def test_every_hand_of_every_picture_is_possible(self):
        drawn = {}
        for name, scene in SCENES.items():
            c = drawn[name] = Canvas()
            c.rng.seed(zlib.crc32(name.encode()))
            scene['draw'](c)
        drawn |= {f'CHR-{name}': portraits.draw(name) for name in portraits.PORTRAITS}
        wrong = [(name, h['arm'], h['side'], h['kind'], h['wrong']) for name, c in drawn.items() for h in c.hands if h['wrong']]
        self.assertEqual(wrong, [])
        self.assertGreater(sum(len(c.hands) for c in drawn.values()), 700)

    def test_the_check_sees_the_faults(self):
        def faults(**far):
            c = Canvas()
            people.person(c, CAST['peter'], 700, 900, far=dict(hand='grip', under=lambda *a: None, **far))
            return [w for h in c.hands for w in h['wrong']]
        self.assertIn('thumb underneath', faults(up=40, fore=100, side='back'))
        self.assertIn('closed along the pole', faults(up=84, fore=156))
        self.assertTrue(any(w.startswith('wrist bent') for w in faults(up=20, fore=20, ha=120)))
        self.assertEqual(faults(up=30, fore=88), [])

    def test_people_pray_with_hands_down_and_head_bowed(self):
        for pose in (people.PRAY, people.PRAY_HELD):
            people.person(Canvas(), CAST['peter'], 700, 900, **pose)
        for near in (dict(hand='flat'), dict(to=(-92, -628)), dict(up=60, fore=120)):
            with self.assertRaises(ValueError):
                people.person(Canvas(), CAST['peter'], 700, 900, **(people.PRAY | dict(near=near)))
        with self.assertRaises(ValueError):
            people.person(Canvas(), CAST['peter'], 700, 900, **(people.PRAY | dict(tilt=6)))


    def test_the_neck_grows_out_of_the_head(self):
        """Owner, 2026-12-29: a bowed head left a cut neck behind it. The neck's top must follow the head."""
        for who in ('peter', 'tim', 'mary'):
            for more in (dict(), dict(tilt=-19), dict(tilt=14), dict(lean=25), dict(flip=True, tilt=-19), dict(pose='kneel', tilt=-19), dict(back=True)):
                c = Canvas()
                people.person(c, CAST[who], 700, 900, .8, **more)
                self.assertEqual(len(c.necks), 2)
                for neck, head in c.necks:
                    self.assertLess(max(abs(a - b) for a, b in zip(neck, head)), 1, (who, more))

    def test_an_arm_at_the_side_is_relaxed(self):
        """Owner, 2026-12-29: necks and arms at the side looked stiff. The arm was one straight tube, the same for everyone."""
        import math
        seen, keep = [], people.arm

        def watch(c, p, shoulder, spec, which, *more):
            elbow, wrist, fore = keep(c, p, shoulder, spec, which, *more)
            upper = math.degrees(math.atan2(-(elbow[0] - shoulder[0]), elbow[1] - shoulder[1]))
            seen.append((which, fore - upper, wrist[0]))
            return elbow, wrist, fore
        people.arm = watch
        try:
            for who in ('peter', 'tim', 'mary', 'adam', 'daniel'):
                for x in (300, 520, 900):
                    for pose in (dict(), dict(near=people.REST, far=people.REST), people.PRAY):
                        people.person(Canvas(), CAST[who], x, 900, **pose)
        finally:
            people.arm = keep
        for which, bend, wrist in seen:
            self.assertTrue(12 <= bend <= 40, (which, bend))
            if which == 'right':
                self.assertLess(wrist, -78, 'the far hand is seen beside the body')
        self.assertGreater(len({round(bend, 1) for _, bend, _ in seen}), 6, 'people do not stand in step')


class Locked(unittest.TestCase):
    def test_the_approved_paintings_are_unchanged(self):
        for name, digest in APPROVED.items():
            self.assertEqual(hashlib.sha256((ROOT / 'ministry/art/storybook/scenes' / name).read_bytes()).hexdigest(), digest, name)

    def test_older_scripts_may_not_write_over_improved_pictures(self):
        for name in ('storybook/scenes/SCN-F08-LE-01.webp', 'storybook/production/SCN-T01-ART.webp', 'characters/CHR-SAMARITAN-WOMAN/POS-SAMARITAN-WOMAN-TALK.webp'):
            with self.assertRaises(SystemExit):
                lock.guard(lock.ART / name)
        self.assertTrue(lock.guard(lock.ART / 'objects/OBJ-NEW.webp'))
        review = ROOT / 'docs/children-youth-ministry/graphics-review'
        for script in ('batch-02/export-webp.py', 'batch-03/prepare-scene-review.py', 'batch-06/paint-layers.py', 'batch-08/render-nile.py'):
            self.assertIn('guard(', (review / script).read_text(encoding='utf-8'), script)


if __name__ == '__main__':
    unittest.main()
