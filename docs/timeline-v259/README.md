# v259 Timeline corrections

**Approved by the owner and published on 2026-12-30** as `7fb22bf8`. Base: v258 (`63e5151`).

- [BOOKS.md](BOOKS.md): all 66 books, where each stands, how sure the years are, and how they are known.
- [EVENTS.md](EVENTS.md): 199 events of the chart, and Isaiah (14) and Jeremiah (27) event by event.
- [PEOPLE.md](PEOPLE.md): 127 people.
- [PROPHECIES.md](PROPHECIES.md): all 50 prophecies, step by step, with where every line ends.
- [pictures/](pictures): 34 Timeline pictures, v258 above (or left) and v259 below (or right): all 18 parts of the picture strip, the whole chart, True Years, the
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

**The Cross: AD 33.** AD 33 is the default and authoritative year. Every fulfilment tied to the Cross stands at AD 33: Genesis 3:15, Abraham, the
Passover lamb, the brazen serpent, the colt and the thirty pieces of silver, Psalm 22, Isaiah 53 (His ministry from AD 29), the Resurrection,
the spring feasts, Daniel's 69 weeks and Pentecost. His birth is about 4 BC. A test holds each of them. AD 30 stays as a button on the Timeline "only for
comparison"; the words "the other main date" are gone from the Cross event, the popup of Matthew, the Timeline popups and the About page, and
the maps say "AD 30 (main date AD 33)" when it is chosen. A reader who chooses AD 30 keeps it until AD 33 or Reset is pressed.

**Coloring sheets (ed23b416, approved by the owner).** Printing and the offline download work in English, Tagalog and Cebuano, from one set of
drawings. All 797 artwork files are those of v258, byte for byte. The small note under a drawing stays in English until a native reader has
checked it. The Tagalog and Cebuano button words also wait for a native reader (docs/children-youth-ministry/ROADMAP.md, item 4).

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

On the combined v259: Timeline, coloring sheets and the AD 33 wording.

| Level | Result |
| --- | --- |
| Unit tests (JavaScript) | 322 of 322 |
| Database tests (Python) | 218 of 218 |
| Full regression | 83 of 83 in 34 min 31 s |
| Timeline, ministry and offline tests (part of the full run) | all passed |
| Automatic updates, from v258 and from the older releases (part of the full run) | all passed |
| Low-end devices and slow network | 2 of 2 |
| Stress | 2 of 2 |

What earlier full runs found, and what was done:

- **First run, 79 of 83.** Three Timeline tests found real faults: a mouse click on empty space took a line beside it, the dashed second part of a line
  could not be clicked, and the lines of a list did not light up. All three are corrected. `ministry-leave-browser` compared a page before its Tagalog
  verses had loaded; it now waits for them.
- **Second run, 82 of 83.** `ministry-design-browser` took a random quiz question and wanted a verse link under it. See the next part.

One older test was changed for the new behaviour: `prophecy-lines-browser` also accepts the list that opens where lines run together, and checks that exactly
its lines light up. No test was removed or skipped. New: `timeline-v259-browser`, `ministry-quiz-links.test`, `test_fot_v56`.

## The random quiz failure

24 of the 1,468 quiz questions name no verse under the answer; the same 24 in all three languages. The test met one by chance about once in 75 runs,
on v258 too. No lesson text was changed.

- **The question itself names the verse (19):** ages 7-12 (BA): F02-Q01, F02-Q02, F04-Q02, F08-Q01, F13-Q04. Teens (RT): F01-Q01, F02-Q04, F03-Q01, F04-Q01, F04-Q04,
  F05-Q03, F05-Q04, F05-Q05, F06-Q03, F09-Q01, F12-Q04, F13-Q01, F13-Q02, F13-Q03.
- **The answers are the verses (1):** RT F10-Q03, "Which verse shows Paul separating baptism from the gospel he preached?"
- **No verse anywhere in the question (4):** ages 3-6 (LE) F04-Q01 "What is sin?"; BA F01-Q03 "How many books are in the Bible?"; BA F10-Q03 "Baptize means"; RT F13-Q05 "A safe
  response to abuse is to". The owner may want a verse for some of them.

The test now plays the same questions in every run, and the whole round of a lesson that has both kinds. Each card must show exactly the verses its
question names. `ministry-quiz-links.test` holds the list of 24: a new question without a verse fails.

## Live check after publishing (2026-12-30)

| Checked on the public site | Result |
| --- | --- |
| Version | `main` and the site are v259, 52 seconds after the push |
| Published files against `7fb22bf8` | 2,445 of 2,445 the same, with all 797 artwork files |
| Update from the public v258, computer and phone | by itself in 5 seconds; every saved value, the media file, the taught mark and the saved downloads kept; no page error |
| The Cross | AD 33 for a new reader and after Reset, also on the phone that had chosen AD 30. The label "Date disputed" and the AD 30 button are there |
| Daniel's Seventy Weeks | the same record as in v258; its line ends in AD 33, then the Tribulation |
| Bible books | 66 bars with the years of their story; the writing date only in the popup. The three ✎ on the chart are church writers (Clement, Origen, Augustine) |
| Prophecies | the app's Timeline tests run on the public address: lines one by one, corrected ends, 66 popups in three languages, five themes on three screens |
| Coloring sheets | saved once, printed without internet in three languages |
| Without internet, after a restart | Timeline, Bible, prophecy, map, ministry and About open |
| First page | 339 KB of 340 by the project's test. GitHub compresses less: the 42 files, with the page itself, are 343.7 KB on the wire |

On a small sideways phone the live line test first missed: it aimed 0.3 pixel above the chart's lower edge, and the browser rounded the tap onto the strip
below. With a spot inside the chart it passes; the app is not at fault.

## Still open

1. A native reader for the Tagalog and Cebuano texts (66 book notes and 41 events in each language, and the coloring-sheet words).
2. Two dates could not be confirmed outside Scripture and say so: Assyria takes Damascus (approximate) and the messengers from Babylon (disputed).
3. Not tested on real phones or a real printer; the sizes and the printed pages were made in a browser.
4. The owner's own master database: run `fot_migration_rehearsal.py` on it first.
5. Four quiz questions name no verse at all (above).
6. The approved lessons on the life of Jesus still call AD 30 "the other main view". They are left as approved.
