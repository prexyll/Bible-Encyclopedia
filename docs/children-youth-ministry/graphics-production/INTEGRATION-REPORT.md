# Integration report: ministry pictures in the app

2026-12-29, branch `claude/ministry-artwork-integration`, version 248 of the app, schema v53. **For review only. Not merged, not
published.** Later work: [FINAL-IMPROVEMENTS.md](FINAL-IMPROVEMENTS.md) (version 249). Screens: `integration-review/screens.jpg`.

## What the app does now
| Part | Result |
| --- | --- |
| A. Lesson pictures | Approved pictures stand above their lessons, with a note: the Bible reference, and what is imagined |
| B. Who Am I? | All 19 portraits; the portrait comes only after the answer |
| C. Matching, ages 3-6 | Three picture cards and three names |
| D. Bingo, ages 3-6 | Nine picture cards; the leader reads the name |
| E. Print coloring sheet | On exactly the 33 lessons that have a sheet. One A4 page, sideways. It prints only after the drawing has come |

Ages 7-18 keep the word versions of Matching and Bingo. Lessons, quizzes, translations and the Presentation Control Center are
not changed.

**Lessons without a picture (9):** F11 and R12 (no approved picture fits), T12, J09, F01, R15 (older drafts, not among the 203
approved), L01, J32 (F08 and F10 used again, not approved for that), R02 (none, on purpose).

**Nine lessons without a picture of their own:** seven use an approved one (F02, F05, L08, L10, R16, R17, R20); F11 and R12 do not. The
reasons are in REVIEW.md.

## Waiting for the owner
1. **The three corrections** (`corrections/before-after.jpg`): T26, J13, T28, with the coloring sheets of T26 and J13. The app still
   shows the earlier approved files. No picture card changes: none shows the armour, the ground or Solomon.
   After approval: `python3 engine/corrections.py accept`, then the data export and `node tools/build-offline.mjs`. This was tried
   in a copy, and the art tests passed there.
2. **Tagalog and Cebuano descriptions**: a native reader must check them. Until then the note is shown in English and marked as
   English; picture Matching, picture Bingo and the coloring button work in English only. No unchecked description is in the app.
3. **Five light layers** stay drafts.

## Sizes
| | Before | Now |
| --- | --- | --- |
| Start of the app | 339 KB of 340 KB | 339 KB |
| Picture list, compressed (read when a lesson opens) | below 1 KB | 8 KB |
| "Save pictures" (optional) | 0.3 MB | 7.3 MB |
| "Save coloring sheets" (optional, new) | none | 1.9 MB |

## Tests
Chromium in Claude's cloud computer (Linux, Node 22, Python 3.13).

| Check | Result |
| --- | --- |
| `node tests/run.mjs full` | **Pass**, 65 of 66 parts in the run. The 66th (database tests) had 1 failure: the master's checks stopped at v52. Fixed; all 172 database tests then passed |
| Unit tests (JavaScript) | **Pass**, 286 of 286, none skipped |
| `node tests/run.mjs lowend` and `stress` | **Pass**, 2 of 2 and 1 of 1 |
| Updating from every released version, v236 to v245 | **Pass** (part of `full`) |
| A real phone, printer or projector | **Not run** |
| Schema v53 on the owner's real SQLite master | **Not run**: the master is not here. Tested on a copy in memory: only the art map changes, and a repeat changes nothing |

`tests/ministry-pictures-browser.mjs` is new: all 206 picture files open; every lesson at every age shows the right pictures and
notes; Matching and Bingo played to the end; portraits; missing files; unchecked languages; all 33 coloring sheets as A4 PDF; phone,
sideways phone, computer and 1920 x 1080; the five colour themes. `tests/children-pack-browser.mjs` now also saves the
pictures and coloring sheets, cuts the internet, restarts the browser, plays and prints.

**Found and fixed by the checks:** empty bars beside the picture on a phone held sideways; a print window that could open after the
reader had left the lesson; six older checks of the master that stopped at schema v52.

**Tests that changed because the owner's approval changed the rule:** those that said "nothing is approved yet" or "only three
pictures are approved" now check the approved list. One release test asked for approved pictures that no page uses; it now asks for
every picture the app names. On the review branch every file is still required.

## Known limits
- "Show to the class" slides have words only. The Presentation Control Center was not to be changed.
- The page keeps its reading width on a projector, so pictures there take about a third of the screen's width.
- The app uses the 960 x 640 pictures; nothing uses the larger projector copies.

## Going back
Use the earlier version and the earlier copy of the master. The step changes only the art map.
