# Hands: how they are drawn and checked

For every artist and every session (owner, 2026-12-29). A picture with a wrong hand is rejected, however good the rest is.

## How a hand is drawn
Never draw a hand freely and never copy or mirror one. `engine/hand.py` builds each hand from its joints, for one named
arm and one named side:

`hand(c, x, y, angle, pose, skin, arm, side)`, where `arm` is the person's own `left` or `right` and `side` is the
`palm` or `back` that the viewer sees. The thumb's place follows from those two, so it cannot be on the wrong side.

| Rule | What it means |
| --- | --- |
| Five digits | Four fingers and a thumb. Middle finger longest, then ring, index, little. |
| Fingers | Straight or gently curved, all from one shallow arch of knuckles; they do not cross. They bend only toward the palm. |
| Palm | Thumb pad, palm lines, finger creases; no nails seen, except where fingers close over an object. |
| Back | Knuckles and nails; no palm lines. **No ink line between the thumb and the back of the hand**: one skin surface. |
| Wrist | As wide as the forearm. Bent 60 degrees at most. |

## Which side shows
A person turned to picture-left has the LEFT arm nearer the viewer, at picture-right.

| Pose | Near hand | Far hand |
| --- | --- | --- |
| Hanging | back, thumb toward the body's front | back |
| Reaching or teaching | back, thumb on top | palm, thumb on top |
| Pointing | back | palm, thumb and three fingers closed |
| Holding a pole, rope or jar | back, knuckles seen | palm, fingers and thumb over the object |
| Seen from behind | back, thumb on top | back, thumb on top |

A pole lies **across** the palm, never along it.

## Praying
**Hands down and head bowed**, standing or kneeling (`people.PRAY`), or one hand holding the other, low before the body
(`people.PRAY_HELD`). Never palms pressed together: Scripture does not give that gesture (owner, 2026-12-29). The engine
refuses any other pose for a person who prays.

## Head and neck
The neck grows out of the head. Its top follows the skull and jaw however the head bows, lifts or turns, so no cut end
shows, and a child's neck is a little wider for the larger head. Look at every bowed or lifted head at full size.

**Relaxed, not stiff** (owner, 2026-12-29). The neck is short, leans a little forward and curves out into the shoulders; it is
never a straight column. Shoulders are round and slope down. An arm at the side is never a straight tube: the elbow is
softly bent, the forearm swells a little and swings forward, and both hands stay in sight. `people.relaxed` does this
for every empty arm at the side, a few degrees different for each person.

**Shoulders and collar** (owner, 2026-12-29). A grown person's shoulders are nearly twice as wide as the head, and slope from
the foot of the neck. The neck is narrower than the jaw. The collar lies close round the foot of the neck; its ends run
out behind it and never stand up as points.

## Faces and hair
Every person has a face and hair of their own, the same in every picture: `engine/looks.py` (shape of the face, eyes, brows,
nose, mouth, marks) and `engine/hair.py` (over 20 styles). A new person gets a new line in `looks.py`. The Lord Jesus always has
short hair. These are imagined likenesses: the Bible does not describe these faces.

## Babies
A newborn lies in one cloth, folded round the head and laid over at the chin; the folds run **along** the body. Bands
across a long body look like a caterpillar.

## Check before anyone sees the picture
1. The engine notes every hand and `produce.py` stops on: thumb underneath, thumb on the outside, wrist bent too far,
   hand closed along a pole. `tests/test_fot_hands.py` checks every hand of every scene.
2. Look at the close-up sheet (`sheets/*-hands-*.jpg`) of **both** hands of each person, at full size. Count the digits.
   Name the arm, then the side, then find the thumb. The automatic check does not see a hidden finger or an odd grip.
3. Compare with the approved F08, F10 and F12 paintings.
4. Show the owner the close-ups, not only the whole picture. Good at thumbnail size is not a pass.

`python3 engine/handtest.py out.png` draws every pose, side and arm large; `engine/sample_sheets.py` makes the approval sheets.
