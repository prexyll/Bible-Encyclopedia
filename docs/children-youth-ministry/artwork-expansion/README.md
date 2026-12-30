# Ministry artwork expansion (2026-12-30)

Branch `claude/ministry-artwork-expansion`, version 258, schema step v55. **Artwork approved by the owner on 2026-12-30. Not merged, not published: that waits for the owner's final approval.**
The audit that came before is in this file's history (commit `8d5d10a0`).

| File | What it is |
|---|---|
| gallery/1 to 5 | The 10 samples, the poses of S04 and S05, simple sheets, the five corrections, F08 beside L01, S03 for J32 |
| gallery/6 | The 41 extra scenes |
| gallery/7 | The 47 approved backgrounds, their lessons, and where they are used now |
| gallery/8 | Every subject: its pictures and coloring sheets |
| gallery/batch-1 to 6 | The six batches as they were drawn |
| INVENTORY.csv / INVENTORY.md | All 335 lessons with their files |
| engine/ | The drawings. plan.py says what is made for which lesson |

## What was made
- 51 new pictures: 5 corrections, 5 for subjects without a picture (F01, T12, J09, J32, R15), 41 extra scenes.
- 136 new coloring sheets from the same drawings, 11 of them simpler ones for ages 3–6. 31 approved sheets stay in use;
  the approved T11 and J02 sheets are kept in the folder but replaced by corrected ones.
- 12 lessons now show an approved picture (F08, F10, F12, L01) or the chariot (J32).
- R02 Purity has no picture and no sheet. The order also said "all 92 subjects"; R02 is the 92nd, so 91 subjects got sheets.
- 14 of the 47 approved backgrounds are used in 20 new pictures, drawn again so that they have a coloring version too.

## Approval
The owner approved the artwork and coloring sheets on 2026-12-30. `approvals.csv` holds the SHA-256 of all 238 files, and
`tools/fot_art_v55_approval.sql` approves a record only while its file is that one. A changed picture waits for the owner again.

## In the app
- A lesson with two scenes shows the main picture first. "Coloring sheet" prints each drawing on an A4 page of its own.
- `coloring.en.js` holds a list for each lesson. An entry with `ages` is only for those ages.
- Pictures and sheets stay two separate optional downloads, one file for all languages.

| | Before (v256) | Now |
|---|---|---|
| Pictures download | 7.44 MB | 10.15 MB |
| Coloring download | 1.95 MB | 5.67 MB |
| First page | 339 KB | 339 KB (limit 340) |

Two size limits in `tests/ministry-size.test.mjs` were raised for this order: pictures 8.0 to 10.5 MB, coloring 2.2 to 6.0 MB.

## Joined with v257 (2026-12-30)
The published v257 (`main` 1379be2) is in this branch. Schema v54 is its three files, unchanged; v55 is this artwork. The app is
v258. `ministry/pack.json` and `offline-manifest.json` were made again with the project's tools.

## Not checked
- Tagalog and Cebuano descriptions still need a native reader; the app shows the English ones, as before.
- Printing on a real printer, and use by real children.

Make again: `cd engine; python3 make_all.py 1` (to 6), `python3 records.py`, `python3 galleries.py FOLDER`.

## Tests (2026-12-30)
Full: 77 of 78 passed in one run. `ministry-slides-browser` expected two pictures for T33, which now has three; the number in
the test was corrected and the test then passed alone. Low-end 2 of 2. Stress 2 of 2.
