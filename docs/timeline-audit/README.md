# Bible Timeline audit: findings

Checked: the published app, v257. Date: 30 December 2026. **Nothing is merged or published. The published app is unchanged.**

The rule behind every finding: *the Timeline shows when biblical events happened, not when the Bible books were written.*

| Part | File |
| --- | --- |
| All 50 prophecy lines, each with its nine checks | [PROPHECY-ARCS.md](PROPHECY-ARCS.md) |
| All 66 books | [BOOKS.md](BOOKS.md) |
| All 199 events | [EVENTS.md](EVENTS.md) |
| All 127 people and kings | [PEOPLE.md](PEOPLE.md) |
| Before and after pictures, 18 parts of the chart, phones, tablets and themes | [pictures](pictures) |

Measured on 5 screens (computer, tablet and phone, upright and sideways), 3 languages, 5 themes, both scales, both years of the Cross and 6 zoom levels: 5,650 views before and 5,650 after. In that run each language was paired with one theme on each screen; English was then also run in all five themes on the computer and the phone.

The proposed corrections can be tried on the branch `claude/timeline-chronology-preview`. This branch, `claude/timeline-chronology-audit`, holds only the report and the tools.

## In short

- **The scale itself is sound.** Every bar and dot was drawn on the year in its data (130,868 positions measured, 0 wrong). There is no year 0. Changing between Even Eras and True Years moves nothing to a wrong year.
- **The confusion about Matthew, Mark, Luke and John is on all 66 books.** Each bar stood on its story, but printed its writing date.
- **20 books** needed new years or a new kind of bar. The clearest mistake: **Habakkuk and Zephaniah had each other’s years.**
- **1 of 199 events** was wrong. **None of the 127 people** has a wrong year.
- **16 of 50 prophecy lines** need a correction. One ran backwards. The lines also shared almost one height, so they covered each other.
- **AD 30 was only half done.** The Cross moved, but four other things stayed at AD 33.

## A. Wrong dates and places

| # | Item | Published | Proposed | Reason and source | Kind |
| --- | --- | --- | --- | --- | --- |
| 1 | All 66 book bars | Print the writing date (✎) and a dotted line to it | Print the years of the story; writing date only in the popup | Owner’s rule | Unclear presentation |
| 2 | Habakkuk | 625–620 BC | 612–605 BC | Habakkuk 1:6. The two books’ years were exchanged | Incorrect data |
| 3 | Zephaniah | 609–605 BC | 640–612 BC | Zephaniah 1:1 (Josiah); 2:13 (before Nineveh fell) | Incorrect data |
| 4 | Exodus | from 1526 BC | from 1805 BC | Exodus 1:6, the death of Joseph | Incorrect data |
| 5 | Amos; Jonah | 760–750; 780–760 BC | 767–753; 793–753 BC | Amos 1:1; 2 Kings 14:23-25. Jeroboam II died in 753 BC | Incorrect data |
| 6 | Micah; Nahum | from 735; from 650 BC | from 740; from 663 BC | Micah 1:1; Nahum 3:8 | Incorrect data |
| 7 | 1 Kings; 2 Kings | end 853; 560 BC | end 852; 561 BC | 1 Kings 22:51; 2 Kings 25:27 | Incorrect data |
| 8 | Psalms | 1010–450 BC | 1406–538 BC | Psalms 90 (Moses); 126:1 (the return) | Incorrect data |
| 9 | Isaiah; Jeremiah | end 681; 580 BC | end 700; 585 BC | The bar is the ministry. Later lines are told in the popup | Ministry and later events mixed |
| 10 | Ephesians, Philippians, Colossians, Philemon | AD 62 | AD 60–62 | Acts 28:30 | Year too exact |
| 11 | Job, Joel, Obadiah | Looked like known years | Dashed bar; Job says “No date given” | The books name no king and no year | Unclear presentation |
| 12 | Revelation | Bar from AD 95 to 2026 | AD 95 | Revelation 1:9. Future events stand in the future parts | Rendering |
| 13 | “Ezekiel writes his last dated vision” | 571 BC, but it told the Temple vision | “Ezekiel sees the future Temple”, 573 BC | Ezekiel 40:1 is the 25th year; 29:17 is the 27th | Incorrect data |
| 14 | Israel row: Abraham | bar from 2000 BC | from 2091 BC | It disagreed with the event and the prophecy, both 2091 BC | Incorrect data |
| 15 | Israel row: Return; Maccabees | from 539 BC; to AD 69 | from 538 BC; to AD 70 | Ezra 1:1; the fall of the Temple. Each was one year off | Calculation |
| 16 | Edge between Exile · Return and Silence Years | 333 BC | 430 BC | The chart itself puts Malachi, the last prophet, at 430 BC | Incorrect data |
| 17 | 16 prophecy lines | see the list | see the list | [PROPHECY-ARCS.md](PROPHECY-ARCS.md) | see the list |

## B. Calculation and drawing faults

| # | Fault | Published | Proposed |
| --- | --- | --- | --- |
| 18 | Cross AD 30: era edge, Church bar, guide lines of a chosen book, story highlight | Stayed at AD 33 | Move with the choice |
| 19 | Cross AD 30: Daniel’s seventy weeks | Line ended at AD 30, words said AD 33 | Line keeps AD 33, the year of its count |
| 20 | Lines share one height | 671,700 pairs lay on each other | 11,416 pairs; each group has its own level |
| 21 | Lines whose two ends are both off the screen | Always drawn, because a check was inside a comment | Counted in a small “‹ 12 ›” button, which lists them |
| 22 | Many lines with the same two ends | Drawn over each other; one name | One line, “Prophecy · 9”; tap it and it lights up and lists each prophecy |
| 23 | Tribulation lines | All ended at the middle | End in Bible order: seals, trumpets, bowls, Babylon. An order, not dates |
| 24 | Names on bars overlap | 2,493 places | 6 places (one phone view: “Egypt late” and “Roman Republic”; the published chart has it too) |
| 25 | Cut words | 40 places | 0 |
| 26 | Year marks that touch or are cut (“No date given” and “7 years”; “Hangtod sa kahangtoran”) | 41 places | 0 |
| 27 | A line whose early ends are off the screen | Drew an upright spike at the edge, and had no name | No spike; its part still to come has its name |
| 28 | Writing-date pens of BC books | One year off (1446 BC stood at 1445) | No pens on the chart |

Kept as they are: the four layers and their icons, the colours, solid for fulfilled and dashed for awaiting, the legend, five themes, three languages.

## C. What stays imperfect

- **The prophecy row is taller** (224 pixels on a computer; it was 130). On a computer at full view, fewer rows of books show below it without scrolling. This is the price of lines that do not cover each other. If you prefer, I can make it lower, and the lines will stand closer.
- 11,416 pairs of lines still lie close together for part of their length, out of 671,700 before.
- In 2 of 21,286 places two line names touch slightly (Tagalog).
- At full view many lines still cross. Tap one, and the others fade.
- Many lines meet at the Cross and at AD 95. They must touch there, because that is where they end.
- Some long line names are shortened. Tap the line to read the full name.
- The chart is about 3,000 pixels tall with all rows open. When you zoom in, some rows are nearly empty. Packing them again at each zoom would make bars jump, so I did not change it.
- “Today” on the chart is written as 2026. It needs a new number on 1 January 2027.
- The popup’s words about book years are in English only, as before.

## D. Your decisions

These are matters of judgment. The proposal shows my recommendation; you can refuse any of them.

1. **Exodus** begins in 1805 BC (Exodus 1:6), not at Moses’ birth.
2. **Psalms** runs from Moses to the return, 1406–538 BC.
3. **Isaiah and Jeremiah** show the ministry only.
4. **Silence Years** begin at 430 BC, after Malachi.
5. **Israel in 1948** (Ezekiel 37:7-8) reads “in part”, not “fulfilled”, because Scripture does not name the year.
6. **Daniel 12:2** now ends at the Great White Throne. “Some to everlasting life” may instead belong to the resurrection at His coming. This is a doctrinal choice for you.
7. **Daniel 3 and Daniel 6** say “Partly fulfilled”, but they are pictures, not prophecies. I did **not** change them.
8. **Daniel 2 and Daniel 7:** the solid line stops at Persia in 539 BC, though Rome (146 BC) is also marked fulfilled. I did **not** change them.
9. **Joel** at 830 BC is disputed. I kept it, with a dashed bar.
10. **Jehoram of Judah** ruled beside his father first (2 Kings 1:17; 8:16). I suggest one added sentence. I did **not** change it.
11. **Revelation 12:1-5** (the woman, the dragon, the Man child) now reads “A lesson for us, no date”. I chose this because John looks back at Christ’s birth and ascension. Better words would need a new label, such as “Looks back”.
12. **AGENTS.md** still tells later sessions to draw a pen at the writing date. It must be changed to your new rule.

## E. Tests

Run on the final preview:

| Check | Result |
| --- | --- |
| Timeline test level (19 parts) | 16 pass, 3 fail |
| Unit tests | 306 pass, 4 fail |
| First page size | 339 KB; the limit is 340 KB |
| Measurement of 5,650 views | see part B |
| New tests for the confirmed faults (`tests/timeline-chronology.test.mjs`) | 4 pass; all 4 fail on v257, as they should |

**Why the failures happen.** I did not loosen any of these tests.

- `browser` and `mobile-compat` compare the chart with the chart you approved before. Any change to a line makes them fail. They stop there, so I ran the rest of their checks with the preview as its own baseline: every prophecy line opens the right prophecy, and zoom, pan, layers, themes, languages, Back and offline use work.
- Three unit tests lock approved content (v87, v99, v137). They need your approval and then the new content recorded in them.
- One unit test says the offline list is old. The list is built at the release.

One test in the preview has a new number: 11 partly fulfilled prophecies with a future part, not 12, because the Woman and the Dragon is now wholly future.

**Not run yet:** the full, low-end, stress and update levels. They belong to the release.

## F. Joining with v258

The v258 artwork branch changes no Timeline file. This work should become **v259**, after v258 is in main. The version number was not raised here, and the offline list was not rebuilt, because both belong to the release. The first page has only 1 KB left, so v258 and v259 together must be measured again.

The corrections are written in `db/history.csv` and `db/prophecies.txt`. Before release they must also enter the SQLite master through a versioned migration, as AGENTS.md requires. That is not done.
