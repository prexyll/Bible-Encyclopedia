# J09 Samaritan woman, version 2: improved hand-coded drawing

Status (2026-12-28): **review candidate, not approved.** One woman, one pose. No external image generator. No lesson,
game, translation, runtime file, approved painting, background or registry row was changed.

![Old and new](comparison-v2.jpg)

![Beside an approved painting](beside-approved.jpg)

| File | What it is |
| --- | --- |
| `woman-v2.png` | Full body, transparent, 1360 x 1960 (includes a soft ground shadow) |
| `woman-v2.svg` | Generated vector master |
| `scene-v2.png` | J09 well scene with the new woman |
| `comparison-v2.jpg`, `beside-approved.jpg` | Against the current drawing and the approved F10 painting |
| `draw.py`, `render.py` | The method; `python3 content-review/j09-woman-test/v2/render.py` rebuilds everything |

## Techniques

1. **Anatomy first.** About 6.5 heads tall; shoulder, elbow and wrist placed as points before any outline; elbow at
   waist height and hanging fingertips near mid thigh.
2. **Bezier outlines through anatomy points** (Catmull-Rom curves, with marked sharp corners). Lines and limbs that
   change width are one filled shape each.
3. **Built hands.** Palm, four fingers and thumb are separate tapered shapes drawn back to front.
4. **Three-quarter face.** The far contour follows brow, eye socket, cheek and chin; eyes have lid, iris, pupil and
   catchlight; nose and lips are shaded; ear and jaw are drawn.
5. **Volume.** Each shape gets a soft core shadow and a rim light, made by blurring a shifted copy of its own outline
   and clipping it inside the shape. Light comes from the upper left.
6. **Cloth.** Folds start where cloth hangs from (shoulder, sash) and have a shadow, a highlight and a fine line.
7. **Surface.** `render.py` adds mottling, slanted brush marks and grain with a fixed seed. A second run gave
   identical files.
8. **Placement.** The existing compositor (`tools/fot_art.py`, read from the graphics branch) places the layers with
   the same position and scale as the current woman.

## Where it still falls short of the approved paintings

- She looks younger and smoother than an adult painted in the F10 manner; the face has little character.
- The outline has an even weight and looks mechanical next to the painted line.
- Fingers are too alike and smooth: no knuckles or nails; the thumb joins are soft patches.
- Folds are fewer and straighter than in the paintings. Head covering and shawl read as flat bands in places.
- She is sharper and stronger in colour than the flat background, so she looks somewhat placed on top of it.
- Her reaching hand stops short of the well rim.
- Every coordinate is typed by hand. Another pose or view needs new drawing work, and **keeping her recognisably the
  same across poses has not been tested.**

## Before this could go into the app

- Lesson WebP at quality 80: 24.6 KB at 432 px wide (current woman: 19.0 KB), 43.4 KB at 680 px.
- The SVG is 298 KB and uses blur filters. It is a painting master only; it does not meet the 30 KB, no-filter rule
  for activity SVG.
- Not checked: phone, projector and black-and-white print views; the five themes.
- Clothing, hair, earring and features are imagined; John 4 does not describe them.

## References used

Loomis head-unit proportions ([Proko summary](https://www.proko.com/human-figure-proportions-average-richer)) and
clipped Gaussian-blur shading ([MDN, SVG filters](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_filters)).
Only search summaries were read; no artwork was copied or traced.
