# Next integration stage: for the owner's approval

2026-12-29. The artwork is approved. **This stage is not started**: nothing here is in the app. The trial below ran on a copy
outside the project. It does not need Codex's branch `codex/ministry-v247`, which is not on GitHub (checked 2026-12-29).

See `integration-preview/preview.jpg`: real screens and a real A4 print from the trial. The trial code is kept as
`integration-preview/trial-code.patch`; no tool applies it.

## What the owner would get
| Part | What happens | New code |
| --- | --- | --- |
| A. Lesson pictures | The approved picture shows in its lesson, with a short note: Bible reference, and what is imagined | small |
| B. Who Am I? | The portrait shows after the answer | none: already built |
| C. Matching, ages 3-6 | Picture cards instead of names: tap a picture, then its name (the leader reads aloud) | small |
| D. Bingo, ages 3-6 | Nine picture cards: the leader reads a name, the child taps the picture | small |
| E. Print coloring sheet | A new button beside the other print buttons, on the 33 lessons that have a sheet. One A4 page, sideways, with the lesson name, reference and note | small |

Ages 7-18 keep Matching and Bingo as they are. No game is removed. Quiz questions, lessons and the Presentation Control
Center are not touched. The 47 backgrounds are kept for new scenes; no lesson uses one yet, so none is downloaded.

## Measured in the trial
| | Now | With this stage |
| --- | --- | --- |
| Start of the app | 339 KB of 340 KB | the same: no start file changes |
| Code of the ministry (4 files) | 114 KB | about 2 to 3 KB more, not compressed |
| Picture list for one language, compressed | below 1 KB (3 pictures) | 8 KB (130 pictures), read when a lesson opens |
| Words of lesson J01 ready, slow phone and connection* | 2.5 s | 2.5 s |
| Its picture ready* | none | 5.0 s |
| Picture bingo ready to play / all nine pictures* | none | 0.9 s / 4.5 s |
| "Save pictures" (optional) | 0.3 MB | 7.2 MB: lesson pictures, portraits and cards |
| "Save coloring sheets" (optional, a button of its own) | none | 1.8 MB |

*Processor 6 times slower, 400 kbit/s, 400 ms delay, one run in Chromium. Not measured on a real phone.

The picture list is one file for each language, and a picture that serves three ages is listed once. With today's format the
list with notes would be 25 KB compressed; this way it is 8 KB.

## Tagalog and Cebuano
Descriptions and notes stay **pending** until a native reader has checked them. Until then:
- Lesson pictures show in all three languages, with the English description and note.
- Picture Matching, picture Bingo and the coloring button work in English only; Tagalog and Cebuano keep the word games.
- After the review, one change of status turns them on. No new pictures are needed.

## Steps after approval
1. A new branch from the newest ministry work. If Codex has pushed work on the same files, stop and ask the owner.
2. Work on a copy of the SQLite master, with record counts before and after. Copy the two J09 v5 files to `ministry/art/`. Add
   `fot_art_j09_woman_v5.sql`, `fot_art_production.sql` and `fot_art_production_approval.sql` as one new last step.
3. The exporter (`tools/fot_children.py`, `fot_art.py`) writes the picture, card and coloring lists; `tools/build-offline.mjs` adds the
   coloring download. F08, F10 and F12 must stay byte for byte the same.
4. Build A to E in `view.js`, `games.js`, `games-more.js` and `classroom.js`. New words go in the language lists.
5. New tests: each picture game played to the end; a picture that does not load leaves its name; the coloring sheet is one A4
   page and prints only after its picture has come; a lesson without a sheet has no button; pending languages show no
   unreviewed text; offline after saving; start size.
6. New version number, then `quick`, `targeted`, `full`, `lowend`, `stress` and `targeted updates`.
7. **The owner tests a review copy.** Merging and publishing are asked for separately, after that.

## Decisions for the owner
1. **Parts A to E:** build them on a review branch?
2. **Nine lessons that share an approved picture.** They stay without one until the owner agrees:

   | Lesson | Picture | Lesson | Picture |
   | --- | --- | --- | --- |
   | F02 | J05, baptism of Jesus | R12 | R11, the two roads |
   | F05 | F07, crosses and empty tomb | R16 | F15, sharing at the gate |
   | F11 | L07, serving at church | R17 | R11, the two roads |
   | L08 | F15, sharing at the gate | R20 | F13, church family |
   | L10 | J28, Jesus taken up | | |

3. **Three pictures that differ from the Bible text** (REVIEW.md): T26 grey armour (brass), J13 dry ground (much grass), T28
   Solomon awake (a dream). Correct them, or keep them with the note?
4. **Older pictures that were not among the 203** and are still drafts: F01 and R15 (study with Mara), T12 (Moses and the bush), J09
   (whole scene), and F08 and F10 used again in L01 and J32. They can be shown to the owner with the review copy.

R02 (Purity) has no picture on purpose.

## Not tested yet
A real phone, projector or printer; the "Save" buttons with the new files; the other four colour themes with picture cards.

## If something goes wrong
Go back to the earlier copy of the master and the earlier version. The step only adds records, so lessons work without pictures.
