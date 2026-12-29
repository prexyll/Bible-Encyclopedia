# J09 Samaritan woman: human character quality test

Status (2026-12-28): **no new character was made.** The local tools in this session cannot paint one to the approved
quality. No approved file, lesson, game or translation was changed.

## How the artwork was made

- Approved F08, F10, F12 paintings: an external image-generation tool in the Codex sessions
  (`graphics-review/batch-02/evidence/provenance.md`, `characters-r2/README.md` on `codex/ministry-graphics-style-review`).
- Current J09 woman: SVG paths written by hand in code (`batch-09/masters/POS-SAMARITAN-WOMAN-TALK.svg`, 4 KB), then
  turned into WebP by a browser.

## Why a new hand-coded drawing would not pass

This session has a browser (SVG to picture) and Pillow (resize, layer, encode). It has no image generator, no painting
model and no drawing program with a brush. Every face, finger and fold would again be a path typed as numbers. More
paths and gradients add detail, but they do not give reliable anatomy or a painted finish.

Faults seen in the current drawing: fingers are stubs on a mitten outline; the two arms are separate overlapping shapes
with no believable shoulder or elbow; the face is a flat profile on a turned body; folds are stripes; the feet are
blunt shapes; the headcloth reads as blond hair.

## Ways to get the painting (owner chooses)

1. Use an image generator you already have (the one used for the approved paintings), with the brief below. Then run
   `place.py`.
2. Approve a paid image service for Claude sessions.
3. Commission or draw it by hand.
4. Allow a session to download a free open model (needs a new network host and a licence check). No GPU here, so
   quality and speed are untested; hands often need many tries.

## Brief for the painter or generator

Attach the approved `SCN-F10-RT-01.webp` and `SCN-F12-BA-01.webp` as style references and `scene-current.png` for
position and palette.

> One full-body adult woman, head to sandals, transparent background, nothing else in the picture. Warm painted
> children's Bible storybook style matching the attached F10 and F12 paintings: fine warm-brown outline, soft painted
> shading, natural cloth folds. Samaritan woman of the first century, olive-brown skin, dark hair mostly under a
> simple linen head covering, modest ankle-length terracotta tunic, muted blue shawl, woven sash, plain leather
> sandals. Natural adult proportions, about 6.5 heads tall. Standing, three-quarter view facing the viewer's left,
> left-hand side of the picture toward a well: near hand reaching gently forward at waist height, other arm relaxed.
> Calm, attentive face. Five fingers on each hand, two complete feet. Light from upper left. No jar, no ground, no
> halo, no text.

Her exact appearance and clothing are imagined; John 4 does not describe them.

Check at full size before accepting: eyes, both hands finger by finger, elbows, neck, feet, clean transparent edges.

## Files

| File | What it is |
| --- | --- |
| `woman-current.png` | Current drawing, full body, transparent |
| `scene-current.png` | Current scene rebuilt from the branch's layers |
| `plate-background-and-well.png`, `jar-in-front.png` | The kept background, well and jar |
| `place.py` | `python3 content-review/j09-woman-test/place.py NEW.png` puts a new woman at the same ground point and height, and writes `new-scene.png` and `comparison.png` |

`place.py` was tried with the current drawing only. It adds no contact shadow. The background is flatter than the
approved paintings, so a painted woman may look pasted on; judge that in `comparison.png`.
