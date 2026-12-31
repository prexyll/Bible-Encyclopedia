# v261: Daily Bible Reading with personal progress, and full language names

Asked for by the owner on 2026-12-31. Branch `review/v261-daily-reading`, from v260. Approved by the owner, drawings included, and published on 2026-12-31 as `896f3d9c`.

## The reading plan is the approved one
- `data/reading-plan.js` (52 weeks × 7 readings = 364) is unchanged and is the only copy of the assignments.
- **Which day is which reading.** Every weekday keeps its kind (Sunday Epistles, Monday Law, Tuesday History, Wednesday Psalms, Thursday Poetry,
  Friday Prophecy, Saturday Gospels), as in the original plan. Day 1 is the chosen date. If that is a Wednesday, Day 1 is the first *Psalms*
  reading, and each weekday then goes from week 1 to week 52. All 364 readings are given once, and the plan ends 363 days after Day 1, also over New Year and
  29 February.
- **January 1 calendar**: the same reading on every date as before v261 (checked for each day of five years). It begins again every January 1.
  The days after the 364th repeat week 52, and are not counted twice.

## The files
| File | What it does | When it loads |
|---|---|---|
| `js/reading-calendar.js` | dates and assignments (moved here from the page's file, one copy) | with the front page |
| `js/reading-progress.js` | the reader's plan, marks, counting, backup; the front-page card; the buttons in the Bible reader | with the front page; in the reader only for a chapter opened from the plan |
| `js/reading-calendar-view.js` | `#/reading` and `#/reading/2027-03-10`: one day and its week | when opened |
| `js/reading-schedule.js` | month, year, missed readings, settings | when opened |

The first three files are fetched side by side and may arrive in any order: they may use each other only later, never while they load.
(A fault of exactly this kind was found and has a test.)

**Order of the front page, on every screen (v262):** header with search and language, banner, Daily Bible Reading, the rest. v261 moved the reading above the banner on phones; the owner
corrected that. `tests/reading-progress-browser.mjs` checks the order at ten sizes in the five themes.

## What is saved, and where
`localStorage['fot-reading']`, on this device only: `{v, mode: 'year'|'own', year, start, from, done: {place: [chapters]}, past: {year: …}}`.
- A mark belongs to the *reading* (its place in the plan), not to the date. So another starting date keeps everything that was read.
- `from` is the day from which missed days are counted. A reader who has not started has no missed readings. Who joins the January 1 calendar
  in July is not half a year behind, unless they choose to count since January 1.
- At New Year the January 1 calendar begins empty and the old year is kept in `past`. A personal plan simply goes on.
- Opening a chapter never marks it. `sessionStorage['fot-reading-at']` only remembers from which day of the plan the reader came.
- Only *Restart Reading Plan* clears marks, and it asks first. A backup file is checked and compared before it replaces anything.

## Language names
**English | Tagalog | Bisaya (Cebuano)** in the header, and in every place where a language is chosen. The codes inside (`en`, `tl`, `ceb`) are the same. A globe and the word
**Language** stand beside the choice at every size. The word is the same in every language, so that a person who has the wrong one can still find it. Up to 1640 px wide, and on a
phone held sideways, a list with the same full names takes the place of the three buttons. The names of the *Bibles* (KJV,
Tagalog, Cebuano) are unchanged.

**One tap, one choice (v262).** After every choice v261 made the whole selector anew, while the phone was still closing its list, and gave the new list the focus. A phone opens a list that gets the
focus, so it came up a second time (Android Chrome and iPhone Safari, reported by the owner). There was no double touch, click or change event. Now the selector is made once and only marked, and the app
never gives it the focus: rule for later, do not rebuild or focus `#lang-list` in `js/main.js`. A tap on the globe or the word opens the list too (`showPicker`, where the browser has it). The test
counts everything that can open the list. It runs in Chromium with the sizes, touch and names of five phones and tablets; the real lists of Android and iPhone cannot be seen there.

## New Believers Booklets, the page to choose from
Small covers (112 px wide, the whole 4 to 3 drawing and the title on A5-shaped paper), a title, one line about the booklet and *Select*. Four in a row from 1600 px, three from
1025, two from 600, else one. A drawing is made only when its card comes near the screen. The covers were huge because the page used style names that did not exist.
The booklets, the drawings and the printed sizes are unchanged; the full-size cover is in the preview. The one-line descriptions (`ABOUT` in `js/print-booklets.js`) are new, only name what the lessons
are about, and were on the page that the owner approved.

## Bible Drawings 33 and 61
- **33, The Whole Armour of God:** each of the six lines ends in a rimmed dot on its own piece and crosses nothing (before, line 1 crossed the hand, line 2 ended on the shoulder guard, line 3 touched a box).
  The sword is broader, with the same width down to the handle (owner).
- **The cause of the "disconnected" line:** on a phone, in full screen, the steel had no colour: sword, helmet and breastplate were gone. Twelve drawings (`js/drawing-art.js`) used the same internal names in every
  copy, and the first copy on that page is hidden. Every copy now has its own names.
- **61, The Most Holy Place** (Exodus 25:10-22; 37:1-9): two feathered cherubims, one on each end and of one piece with the mercy seat, wings on high over it and not touching, faces one to another and down
  toward the mercy seat. The mercy seat is exactly as long as the ark. All three measures are written: 2½, 1½ and 1½ cubits. The look of the cherubims stays marked as the artist's picture.

## The heavenly beings: drawings 10, 58, 60, 61, 62 and 78
- **One feathered wing** (`wingDefs`, `foldedWing` in `js/drawing-art.js`) is used by all of them, so each figure has one wing colour and every wing can be counted. A picture holds each wing shape once.
- **78:** seraphim with six wings (two rise from behind the shoulders and fold down before the face, two fly, two fold in over the feet); Ezekiel's cherubim with four wings (two up, two down over the body),
  four faces, hands under the wings, calf-like feet, a wheel in a wheel with eyes; the four beasts of Revelation 4 with six wings and eyes each. On a phone the three pictures stand one under another.
- **60 and 61, the veil:** blue, purple, scarlet and fine linen; the cherubims are woven into the cloth, under its weave and folds and behind the pillars. They have four wings after Ezekiel 1:11
  and the face of a man: short hair, strong brows, a square jaw, calm (owner, 2026-12-31).
  The page and the drawings say that this is the artist's: Exodus gives no number. The words are in `FOTDrawingArt.artist`; the database text did not change.
- **58 and 62:** the small arks show the same cherubims as 61. Drawing 58 now also has the "Artist's picture" mark.
- **10, Eden:** the same four-winged cherub as on the veil (`cherub` in `js/drawing-art.js`), in place of two plain winged shapes. Genesis 3:24 does not describe them, and the drawing says so.

## Tests
`tests/reading-progress.test.mjs` (counting, missed days, leap day, New Year, starting dates, restart, backup), `tests/reading-progress-browser.mjs` (as a reader uses it; 3
languages, 5 themes with readable colours, phone and computer), `tests/update-browser.mjs` (progress is kept by an update).
Before publishing (2026-12-31): full regression 89 of 89 in 43 minutes, low-end and slow internet 2 of 2, stress 2 of 2.
`tests/approved-v261.json` holds each changed piece of the approved v260 files.

## For the owner
- The Tagalog and Bisaya words of the reading plan are drafts for a native reader (`js/reading-progress.js`, `js/reading-calendar-view.js`, `js/reading-schedule.js`).
