# Children and Youth Ministry: what remains after v262

Brought up to date on 2026-12-31 for v261 (Daily Bible Reading, language names, booklet page, Bible Drawings; approved by the owner). Remove a line only when it is done
and checked. "Owner" means that nobody else may mark it as done.

## Reviews that are outstanding
| # | What remains | Who |
| --- | --- | --- |
| 1 | **Child protection:** a responsible person reads the Real Life lessons and both reports (`content-review/children-youth-safeguarding.md`, `children-youth-review.md`). Not approved | Owner |
| 2 | **Local emergency guidance:** which numbers and reporting rules apply where the church is. The lessons give none. Not approved | Owner |
| 3 | **Doctrine and lessons:** the lessons and the activity content are drafts. They are public with the note "Draft — awaiting the owner's approval. Not for class use yet." | Owner |
| 4 | **Tagalog and Cebuano:** native-language review of all lessons and words, in the owner's batches of 12. New in v256: the instructions of the 46 activities and of the printed sheets ([GAME-INSTRUCTIONS.md](GAME-INSTRUCTIONS.md)) and "Choose a lesson". New in v258: the picture and coloring sheet descriptions (the app shows the English until a native reader has checked them), also in the small note under a printed coloring sheet; and the words of the coloring button and download (in the app from v259, approved by the owner, not yet read by a native reader: "pahinang kukulayan", "panid nga koloran") | Owner, native readers |
| 4b | **Tagalog and Cebuano from v257:** the Seven Feasts lesson and the 127 people and rulers of the Timeline are draft translations and say so (docs/study-navigation/REVIEW.md) | Owner, native readers |
| 4c | **Tagalog and Cebuano from v259:** the Timeline's 66 book notes and 41 events of Isaiah and Jeremiah are draft translations (docs/timeline-v259/README.md) | Owner, native readers |
| 5 | **Small things and movement in lessons for ages 3–6:** F09 bead, F10 small stone, J11 seeds and stones, J19 coins, T01 stone, J09 running and water | Owner |

## Printed sheets
| # | What remains |
| --- | --- |
| 6 | **Worksheet samples** LE-F09, BA-F09 and RT-F09 wait for the owner's decision: branch `claude/ministry-worksheet-samples` (`db6dd8a5`). Not merged |
| 7 | **Activity sheet, ages 3–6:** some gospel cards are too advanced ("A new believer asks how to be sure"): F04, F05, F07, F08, F09, F15 |
| 8 | **Activity sheet:** the leader's answers are printed on the same cards that learners may see; the secret message is the whole verse, and ages 3–6 have little room to write |
| 9 | **Bingo and crossword:** the leader's page with the answers comes in the same print job as the learners' pages |
| 10 | Two forms of one word can stand on one card, for example "Obeys" and "Obeyed" in BA-T05 |

## Lessons and activities
| # | What remains |
| --- | --- |
| 11 | **Four quiz questions name no Scripture** (question, answers and explanation): LE-F04 question 1 "What is sin?"; BA-F01 question 3 "How many books are in the Bible?"; BA-F10 question 3 "Baptize means"; RT-F13 question 5 "A safe response to abuse is to". The same in the three languages. The lesson texts stay as approved: a verse is added only with the owner's separate approval. `tests/ministry-quiz-links.test.mjs` holds the list |
| 11b | **Lessons on the life of Jesus: wording on the year of the Cross.** They place the Cross in AD 33 and call AD 30 "the other main view" (`data/jesus-lessons.js`, two places in the lesson on the Cross, from schema step v32). The rest of the app says that AD 30 is only for comparison. Not changed: the owner decides, with separate approval, whether the lesson gets the same words |
| 12 | Crossword on Easy has one puzzle, so teams solve it together. The instructions say so; a second puzzle would let two teams play |
| 13 | The ministry home and the lists of lessons carry no draft note. Every lesson, the activities and the teacher resources do. The same in v255 |
| 14 | Codex's 83 corrections are missing. Nothing here replaces them |
| 15 | Coloring sheets: done in v258 for every lesson except R02 Purity (no artwork, by the owner's decision). The full J01 and J13 sheets have many tiny parts for ages 3–6; the owner leaves them unchanged for now, because each lesson also prints a simpler sheet |

## Technical
| # | What remains |
| --- | --- |
| 16 | **First page:** 337 KB of 340 KB since v262, with every request counted. Never raise the limit: move something to "later" before adding anything there |
| 17 | Not tried on real devices: an old phone, iPhone and Safari, Firefox, a printer (also the new coloring sheets), a projector with a second screen, Windows |
| 18 | The owner's SQLite master has not been moved to v57 (v260); only rebuilt test copies were used. The steps: [DATABASE-UPDATE.md](DATABASE-UPDATE.md) |
| 19 | At the release after v262 add v262's commit (`8173738`) to `RELEASED` in `tests/update-browser.mjs` (v261 is in) |
| 26 | The Tagalog and Bisaya words of the reading plan and of the booklet descriptions (v261) are drafts for a native reader (docs/v261/README.md) |

## v260: Print Studio, Bible Drawings and presenting from a phone
| # | What remains | Who |
| --- | --- | --- |
| 20 | **Tagalog and Cebuano:** the new printed labels, booklet titles and phone buttons are drafts (`content-review/print-sets/sets.txt`, `js/phone-show.js`) | Owner, native readers |
| 21 | **Not translated yet, and marked English in the app:** six of the ten booklets, the explanations of most lesson handouts, the words inside the 78 drawings, and the Print Studio's own buttons | Owner decides what is translated |
| 22 | **New words to read:** booklet titles, the choice of lessons and verses, the question "What does it teach about …?", and the starting pages of Custom Layouts (`js/print-custom.js`) | Owner |
| 23 | **Real equipment:** two-sided printing, large posters, an iPhone and an Android phone mirrored to a TV or projector | Owner |
| 24 | Lessons open about 50 ms later the first time on a slow computer (SPEED.md). Accepted for the lighter start; look at it again if more is added to that page | Claude |
| 25 | Gospel studies with their own page (Gospel roads, Three standards) have no phone button yet; they can be presented from the Control Center | Claude |
| 27 | **Language list on real phones:** one choice on Android Chrome and one on iPhone Safari. Only Chromium with the size and touch of phones was used here | Owner |

## v262 as published: what was checked on the public site
- `main` was set to `81737383`; the site served v262 57 seconds after the push. All 2,461 app files are the same, byte for byte, as in that commit.
- Two browsers with the public v261, a computer and one with the size and touch of a phone, updated by themselves in 5.6 and 4.4 seconds with one reload. Reading plan with its starting date and marks, language,
  theme, church details, print presets, schedules, a media file and the computer's complete offline library were kept.
- With and without internet: banner above the Daily Bible Reading; English, Bisaya and Tagalog each with one choice, on the same page, with the same list and no focus from the app; missed readings, drawing 61, booklets.
- Before publishing: full regression 89 of 89, low-end and slow internet 2 of 2, stress 2 of 2.

## v261 as published: what was checked on the public site
- `main` was set to `896f3d9c`; the site served v261 58 seconds after the push. All 2,461 app files are the same, byte for byte, as in that commit.
- Two browsers with the public v260, a computer and a phone, updated by themselves in 5.6 and 4.6 seconds with one reload. Language, theme, church details, print presets, schedules,
  a media file and the computer's complete offline library were kept.
- Daily Bible Reading: a personal starting date and a chapter marked as read stayed after a reload, after closing the browser and without internet.
- Network cut off completely, both browsers: front page with the reading, day and month, drawings 10, 60, 61 and 78, the booklet page, John 3; on the computer also Revelation 21, a booklet, the
  hymnal and the Timeline. No page errors.
- Download until the first page is loaded, as Chrome counted it on the public site: front page 272 → 286 KB, Timeline 233 → 234, Print Studio 231 → 232.
- Before publishing: full regression 89 of 89, low-end and slow internet 2 of 2, stress 2 of 2. Not tried on real devices or paper.

## v260 as published: what was checked on the public site
- `main` was set to the approved commit `40fd5a27`; the site served v260 57 seconds after the push. All 2,459 app files are the same, byte for byte, as in that commit.
- Two browsers with the public v259, a computer and a phone, updated by themselves in 5.7 and 5.5 seconds with one reload. Language, theme, church details,
  print presets, schedules, a media file and the computer's complete offline library were kept.
- Network cut off completely: the Bible, drawings 49 and 71, all six Print Studio sections, the hymnal, the Timeline and the reading calendar on the computer;
  on the phone the chapter opened before, and its full-screen presentation. A Bible book never opened, on a device without the offline download, still needs internet once.
- Download until the first page is loaded, as Chrome counted it on the public site: front page 395 → 272 KB, Timeline 377 → 233, Print Studio 545 → 231.
- Before publishing: full regression 88 of 88, low-end and slow internet 2 of 2, stress 2 of 2.

## v259 as published: what was checked on the public site
- `main` was set to the approved commit `7fb22bf8`; the site served v259 52 seconds after the push. All 2,445 app files, with the 797 artwork files, are the
  same, byte for byte, as in that commit.
- Two browsers with the public v258, a computer and a phone, updated by themselves in 5 seconds. Language, theme, taught lesson, schedules, church details,
  print settings, a media file, the saved coloring sheets and a chosen AD 30 were kept.
- Coloring sheets saved once and printed without internet in English, Tagalog and Cebuano. The details: docs/timeline-v259/README.md, "Live check".
- Before publishing: full regression 83 of 83, low-end and slow internet 2 of 2, stress 2 of 2.

## v258 as published: what was checked on the public site
- App files: `63e51518`. The site served v258 57 seconds after the push. All 2,444 app files are the same, byte for byte, as in that commit.
- A browser with the public v257 updated by itself in 5.2 seconds. Language, theme, taught lessons, a typed note, the schedule, church details, a media
  file and the saved downloads were kept. The pictures and coloring sheets updated by themselves, also after the browser was closed halfway.
- Without internet after a restart: new pictures, and coloring sheets on A4 (one page each).
- Before publishing: full regression 82 of 82, low-end and slow internet 2 of 2, stress 2 of 2. Artwork, sizes and the two older faults that were fixed:
  [artwork-expansion/README.md](artwork-expansion/README.md).

## v256 as published: what was checked on the public site
- `main` is `865d6137`; the site served v256 57 seconds after the push. All 2,200 app files are the same, byte for byte, as in that commit.
- A browser with the public v255 updated by itself in 4.7 seconds. Language, theme, ministry progress, the last lesson and a saved note were kept.
- Without internet after a restart: the main pages, a lesson, activities with How to Play, and the printed sheets. After "Save lessons" in a new browser also
  lessons that had never been opened.
- Before publishing: full regression 78 of 78, low-end 2 of 2, stress 2 of 2.
