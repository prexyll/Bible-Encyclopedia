# Ministry artwork: audit, tools and 10 samples (2026-12-30)

Branch `claude/ministry-artwork-expansion`, from main (v256). **Nothing in the app was changed.** Waiting for the owner's approval.

| File | What it is |
|---|---|
| INVENTORY.csv / INVENTORY.md | All 335 lessons: ID, title, existing artwork, missing artwork, proposed improvements |
| samples/approval.pdf | The 10 samples, colour and coloring sheet side by side |
| samples/coloring-A4.pdf | The 10 coloring sheets at real A4 size, to print |
| samples/out/ | The picture files (lesson 960×640, projector 1536×1024, coloring 3072×2048) |
| converter-test.jpg | Three automatic methods beside the line art of our own drawing engine |

## 1. Counts (from the app's own files)

335 lessons = LE 105, BA 105, RT 125, from 125 subjects.

| | Lessons |
|---|---|
| With a picture | 312 |
| Without a picture | 23 |
| – can use a picture already in the app | 12 (F08 ×2, F10 ×2, F12 ×2, L01 ×3, J32 ×3) |
| – need a new picture | 10 (F01 ×3, T12 ×3, J09 ×3, RT-R15) |
| – no picture on purpose | 1 (RT-R02 Purity) |
| With a coloring sheet | 99 (33 subjects) |
| Without a coloring sheet | 236 (92 subjects, R02 included) |

The second use of the F08 and F10 pictures for L01 and J32 was never approved, so the owner must decide it.

- 113 lesson picture files serve all three languages; no copies per language. 6 of them serve more than one subject.
- Only T09 and T33 have two scenes. An extra scene is proposed for 41 subjects (INVENTORY).
- Library: 554 files, 208 used by the app, none missing. Not used by any lesson: 47 approved backgrounds and 15 light layers
  (reusable now), and 80 older files (earlier versions, single figures, objects, diagrams).

### Pictures to check (approved art; not changed)
| Lesson | What was seen |
|---|---|
| T09 | Genesis 28:11 says stones for his pillow. It looks like a cloth pillow, and the ladder seems to stand on Jacob |
| J02 | Matthew 2:11 says "young child". Jesus looks older |
| T21 | Joshua 6:4: seven priests and the ark. Only 3 priests, no ark |
| T11 | Exodus 2:3: "in the flags by the river’s brink". The basket is out in the water |
| F05 | Uses the crosses-and-tomb picture of F07: a weak match |

### Repeated compositions
Of the 99 engine pictures with people, 63 show everyone standing. There are no close views. New pictures should mix near and
far, sitting and kneeling, and different moods.

### Existing coloring sheets
Kept as they are. They have grey fold tones and thin lines at 1536×1024. A few are very empty (T33) or crowded (F13, J01).

## 2. Production tools

**Recommendation: keep our own drawing engine** (`graphics-production/engine`). A picture is made of layers, and the same layers
give the colour picture and the line art. One drawing, two results, the same characters every time, no fees, no licence question.

| Tool | Finding |
|---|---|
| Edge filters (OpenCV Canny, adaptive, XDoG) | Tested on S05 and S07, default-type settings: double lines, the rainbow lost or dotted, broken sheep, black areas |
| Anime2Sketch, informative-drawings, TEED, DexiNed | MIT code. Not tested: the model files are on sites blocked here; the licence of the Anime2Sketch model file is unclear |
| ControlNet line art | Apache 2.0. Not tested; needs a strong graphics card |
| vtracer, autotrace | Turn a finished image into vector lines; they do not clean it. vtracer MIT, autotrace GPL |
| Synfig, OpenToonz | Free drawing programs for hand work |
| ColorifyAI, Recraft, Kapwing, FlexClip, Canva | Online converters. From search results only, terms not verified: free plans often have watermarks or no commercial use |
| Sweet Publishing / FreeBibleImages | CC BY-SA 3.0 or terms per set; not layered; a different style |

An outside converter could help only with the three flat paintings (F08, F10, F12). Redrawing them in the engine gives a cleaner
result. No converter was built into FOT.

## 3. The 10 samples

| | Lesson | Scene | Why |
|---|---|---|---|
| S01 | T12 | Moses and the burning bush | no picture now |
| S02 | J09 | The woman at the well | no picture now |
| S03 | J32 | Philip in the chariot | no picture now |
| S04 | F10 | Baptism by immersion, today | LE and BA have none |
| S05 | F01 | Grandmother reads the Bible | no picture now |
| S06 | F12 | Bedtime prayer | LE has none |
| S07 | T05 | Noah's altar and the rainbow | extra scene |
| S08 | J16 | The son among the pigs | extra scene |
| S09 | R15 | Young people compare passages | no picture now |
| S10 | J01 | The angel and the shepherds | extra scene |

Checked: every picture looked at; hand check reports none to correct; coloring sheets hold only pure black and pure white; one
sheet per A4 page in the PDF. **Not checked:** printing on a real printer, use by real children, display inside the app.

Weak points still seen: some arms and standing poses are a little stiff (S04, S05), and the coloring sheets of S07 and S10 have
many small parts, which is hard for ages 3-6. For LE a simpler sheet of these two is advised.

## 4. Size

| | Measured |
|---|---|
| 10 lesson pictures | 534 KB (53 KB each) |
| 10 coloring sheets | 452 KB (45 KB each) |
| 10 projector copies | 1,081 KB (not in the ministry downloads) |

For comparison, the 33 existing coloring sheets are 1,806 KB (55 KB each). The new ones have four times the dots and are smaller,
because they are pure black and white.

Estimate for everything, using these averages: 91 new coloring sheets about 4.1 MB; 4 new lesson pictures about 0.2 MB; 41 extra
scenes about 2.2 MB. Art and coloring stay two separate optional downloads, loaded only when needed. The first page is not
touched, so the 340 KB start is unchanged.

## 5. Proposed order after approval
1. The 23 lessons without a picture (12 need only the approved picture shown; 10 need the new ones).
2. The five pictures to check, only those the owner wants corrected.
3. Coloring sheets for the 91 subjects, in groups of about 10 for approval.
4. Extra scenes, only the ones the owner chooses.

Make again: `python3 samples/make.py`, `python3 samples/sheets.py`, `node docs/children-youth-ministry/artwork-expansion/tools/inventory.mjs`.

Tests (`node tests/run.mjs quick`, 2026-12-30): unit, database and the three browser tests passed. The browser tests were run
separately, with `PLAYWRIGHT_MODULE` set. Full, low-end, stress and update tests were not run: no app file changed.
