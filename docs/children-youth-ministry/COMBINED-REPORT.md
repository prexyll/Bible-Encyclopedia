# The combined ministry version, v251 (2026-12-29)

Branch `claude/ministry-final-integration`, **for testing only**. Not merged, not published; the public site is v245.

| Part | From |
| --- | --- |
| Curriculum | `claude/ministry-safeguarding-review`, `31f42e59` |
| Pictures | `claude/ministry-artwork-integration`, `968e1c51` |
| Joined | `f76fe2c8`, by the agreed procedure ([INTEGRATION-PROCEDURE.md](INTEGRATION-PROCEDURE.md)), without a conflict left |
| First version, v250 | `7f22f36e`, accepted by the owner on 2026-12-29 |
| This version, v251 | `7284d274`: **full regression 71 of 71 passed**, 30 min 38 s; database update v47 to v53 rehearsed again, READY, 0 of 469 files differ; public package 583 files, nothing of the ministry; 208 pictures, 318 places in lessons, 125 views of the light layers |

## New in v251: the last approved pictures
The owner approved the final gallery of 14 images on 2026-12-29, as they are. No artwork waits any more.

| What | In the app |
| --- | --- |
| Corrected T26, J13 and T28 | In the lessons and class slides of all ages |
| Corrected coloring sheets T26 and J13 | Printed on one A4 page each |
| New F11 and R12 | F11 for all ages, R12 for youth |
| Morning, sunset, night, rain, and lamplight in 11 rooms | Approved and ready for use. **No lesson picture uses them yet**, so nobody sees or downloads them |

- Approval list: 439 rows with the SHA-256 of each file. The old T26, J13 and T28 are refused now.
- 208 pictures in the downloads (205 and the earlier F08, F10, F12). A trial package with all English lessons took exactly these 208.
- Games use portraits and picture cards, not lesson pictures, so this change does not touch them.
- Lessons, quizzes and translations did not change. All are still drafts.

## Nothing was lost (v250)
- 125 subjects, 335 lessons, 1,005 lesson files, 4,404 quiz questions. Lessons, Bible text, safeguarding reports, offline packs and
  release tool are the same, byte for byte, as on the curriculum branch.
- Every picture, background and approval record is the same, byte for byte, as on the pictures branch. 420 approval rows.
- 206 pictures in the downloads then (203 and the earlier F08, F10, F12). Each has exactly the bytes that were approved.
- The eight shared files hold the work of both sessions.

## One fault found and repaired
**The word puzzle on the student sheet was cut in two** when it came at the end of a page: six rows on one page, six on the next. It is
now kept whole, and so are the crossword and the class record. New test: `tests/ministry-print-browser.mjs`.

## Tests of v250
All on `7f22f36e`, the corrected version.

| Test | Result |
| --- | --- |
| **Full regression**, every module | **71 of 71 passed**, 30 min 10 s |
| Bible, Study, Gospel, Hymnal, Teaching, Presentation, Print Studio, timeline | Passed (in the 71) |
| Lessons, quizzes and activities; games | Passed |
| Pictures: 206 files, 314 places in lessons, portraits, Matching, Bingo, 33 coloring sheets | Passed |
| Class slides: all 335 lessons in 3 languages, 85,300 slides looked at | None scrolls or loses a word; smallest letters 18 pixels |
| Five themes: 530 views of ministry pages | All readable, none scrolls sideways |
| A4: 69 sheets in 3 languages, and 33 coloring sheets | Nothing cut off |
| Offline: one age group, cut connection and going on, small updates, removing | Passed |
| Updating by itself from v245 and older versions | Passed |
| Public package | 583 files, nothing of the ministry; altered or unapproved files are refused |
| Slow devices and slow internet | 2 of 2 passed |
| Stress, general (seed 955282) and ministry (seed 745665) | 2 of 2 passed |
| Database: SQLite checks, and the update of a stand-in master from v47 to v53 | READY: 14 verses changed in spaces only, 0 of 469 files differ from the app, backup restored and the same |

## Sizes
**Start of the app: 339 KB of 340 KB.** Nothing of the ministry is in it. Nothing below downloads unless the teacher asks.

| Package | Download | On the device |
| --- | ---: | ---: |
| Lessons of one age group, one language | 1.38 to 1.79 MB | 4.46 to 6.11 MB |
| English lessons, all ages | 2.05 MB | 6.05 MB |
| Tagalog lessons, all ages | 2.16 MB | 7.05 MB |
| Cebuano lessons, all ages | 2.21 MB | 7.20 MB |
| Pictures, once for all languages | 7.33 MB | 7.44 MB |
| Coloring sheets, once for all languages | 1.84 MB | 1.93 MB |
| **Everything, English** | **11.17 MB** | **15.21 MB** |
| **Everything, three languages** | **15.42 MB** | **29.08 MB** |

Downloads are measured with gzip; the real server was not measured. No picture is stored twice. Someone who downloads the ZIP of the
branch gets the drafts and source drawings too (about 190 MB); that is not what users of the app receive.

## Waiting for the owner
- **All 335 lessons and all activities are drafts** in three languages. `APPROVED` is empty, so the public package holds nothing of the ministry.
- **Tagalog and Cebuano:** the owner's review in batches of 12, not started. Picture descriptions are in English until then.
- **Safeguarding:** a person responsible for child protection has not yet read the Real Life lessons and the safeguarding reports.
- **Emergency numbers and reporting rules** for the church's country: not decided. The lessons give none.

## Not tested
Real phones, a real projector, a printer, Safari and Firefox; saving for offline use on a real phone (it needs a private `https` address).
The owner's SQLite master was not seen or touched. The GitHub repository is public, so the drafts can be read there.

## What to do next
1. Test it: [LOCAL-TESTING.md](LOCAL-TESTING.md). It does not touch the app or website in use.
2. Database: back up and rehearse with [DATABASE-UPDATE.md](DATABASE-UPDATE.md). Only on copies.
3. What may become public, and how: [PUBLIC-RELEASE.md](PUBLIC-RELEASE.md) and [MERGE-READINESS.md](MERGE-READINESS.md).
