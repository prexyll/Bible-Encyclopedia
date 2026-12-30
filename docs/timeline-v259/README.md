# v259 Timeline corrections: for the owner's review

**Not published.** Branch `claude/timeline-v259`. Nothing was merged. Base: the published v258 (`63e5151`).

- [BOOKS.md](BOOKS.md): all 66 books, where each stands, how sure the years are, and how they are known.
- [EVENTS.md](EVENTS.md): 199 events of the chart, and Isaiah (14) and Jeremiah (27) event by event.
- [PEOPLE.md](PEOPLE.md): 127 people.
- [PROPHECIES.md](PROPHECIES.md): all 50 prophecies, step by step, with where every line ends.
- [pictures/](pictures): 34 pictures, v258 above (or left) and v259 below (or right): all 18 parts of the picture strip, the whole chart, True Years, the
  AD 30 setting, tablets and phones, in several themes and languages.

## What changed

**Chronology.** The chart shows when things happened. The ✎ writing dates left the chart and stand only in a book's popup. "c." means
approximate; "c." with a broken frame means disputed; where Scripture gives no date, the app says so. When there is room, Isaiah and Jeremiah
show their events one by one; each says whether the prophet told what happened or foretold it.

**Prophecy.**

| Subject | v258 | v259 |
| --- | --- | --- |
| Daniel 12:2 | one end | two ends: everlasting life when Christ returns (Revelation 20:4-6); everlasting contempt at the Great White Throne (Revelation 20:11-15) |
| Israel 1948 | could be read as a fulfilment | a restoration in history, "a beginning only"; Israel's turning to Christ and the one King are still to come |
| Daniel 3 and 6 | partly fulfilled | pictures (types), dotted line, "not a prophecy" in the legend |
| Daniel 2 and 7 | history ended too early | Babylon, Medo-Persia (539 BC), Greece (332 BC) and Rome (about 146 BC) are history; the ten kings, the little horn and the Kingdom are still to come |
| Revelation 12 | all future | the birth and ascension of Christ look back to history; the war and the flight of the woman are in the Tribulation |
| Daniel's Seventy Weeks | approved | unchanged |

**Lines.** Each line has its own height, also where it leaves the screen. The whole line can be clicked, also its dashed second part. Where lines
run together, a list opens and its lines light up.

**Year and languages.** "Today" follows the calendar. The book and event popups are in English, Tagalog and Cebuano; the Tagalog and Cebuano
texts are **drafts** and need a native reader.

## Measured

Every figure is from the same tool (`tools/audit-timeline.mjs`). The older version was measured in 1,820 views, v259 in 5,650 (three languages,
both scales, both Cross settings, desktop, tablets and phones).

| | v257 Timeline (same in v258) | v259 |
| --- | --- | --- |
| Items at a wrong year | 0 | 0 |
| Bars on top of each other | 795 | **0** |
| Names cut off | 20 | **0** |
| Names touching | 0 | 0 |
| Pairs of lines closer than a finger can part, per view | 120 | **1.4** |
| Tallest chart, desktop / phone | 3,019 / 5,122 px | 3,123 / 5,169 px |
| First page | 338 KB | 339 KB of 340 |

The Prophecy row itself is taller (about 230 px instead of 130 on a desktop), because every line has its own height. The removed writing
dates give most of that room back, so the whole chart grew by 3% on a desktop and 1% on a phone, and is shorter on tablets.

**AD 33 and AD 30.** Every prophecy, book and event popup was read with both settings in three languages. The other year appears only where both
dates are named on purpose, and in Daniel's Seventy Weeks, whose approved count ends in AD 33.

## Database

Schema v56, two steps, rehearsed on a backup copy of a master built from the published v258: READY. 128 of 130 tables unchanged, 20 records
corrected, 5 new tables, 0 Bible verses changed, 477 of 477 app files equal. **Your own master file is not here and has not been tested.**

## The seven failures of the first report

They were three parts (`unit`, `browser`, `mobile-compat`) and four locks that compare the app with older approved versions. The locks still compare
every character: `tests/approved-v259.json` lists exactly what changed since v258, and any other change fails. The chart has its own
record (`tests/chart-v259/`): 83 states with every line end. The rest of the page is still compared live with the approved release.

## Tests

| Level | Result |
| --- | --- |
| Unit tests (JavaScript) | 318 of 318 |
| Database tests (Python) | 218 of 218 |
| Full regression, 83 parts, 32 min 48 s | 82 of 83 in the run; the one left was a fault in the test, corrected, then passed (see below) |
| Complete Timeline tests (part of the full run) | all passed |
| Automatic updates, from v258 and from every older release (part of the full run) | all passed |
| Low-end devices and slow network | 2 of 2 |
| Stress | 2 of 2 |

What the full runs found, and what was done:

- **First run, 79 of 83.** Three Timeline tests found real faults: a mouse click on empty space took a line beside it, the dashed second part of a line
  could not be clicked, and the lines of a list did not light up. All three are corrected. `ministry-leave-browser` compared a page before its Tagalog
  verses had loaded; it now waits for them.
- **Second run, on the corrected app, 82 of 83.** `ministry-design-browser` picks a random quiz question and wanted a verse link under it, but 7 of the
  526 questions have none. It failed about once in 75 runs, on v258 too. It now goes on to a question with a link. Only this test file changed after
  the run, no app file.

One older test was changed for the new behaviour: `prophecy-lines-browser` also accepts the list that opens where lines run together, and checks that exactly
its lines light up. No test was removed or skipped. New: `timeline-v259-browser`, `timeline-books-browser`, `timeline-chronology.test`, `test_fot_v56`.

## Still open

1. A native reader for the Tagalog and Cebuano texts (66 book notes and 41 events in each language).
2. Two dates could not be confirmed outside Scripture and say so: Assyria takes Damascus (approximate) and the messengers from Babylon (disputed).
3. Not tested on real phones; the sizes were made in a browser.
