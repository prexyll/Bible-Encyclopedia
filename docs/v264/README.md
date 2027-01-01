# v264 hotfix: every reading plan begins with Genesis 1–3

Asked for and approved by the owner on 2027-01-01. Branch `claude/hotfix-reading-sequence`, from v263 as published (`293c233c`).
Nothing of the Revelation correction, and nothing of the iPhone offline work, is in this release. The branch
`claude/revelation-chronology` calls itself v264 too: **it must become v265 (owner, 2027-01-01) before it is released**, also its
`tests/approved-v264.*` and docs, and take over the changes of this release from `main`.

## The fault
The reading of a day followed the weekday. January 1, 2027 is a Friday, so the year began with Isaiah 1–6.

## The rule now (`js/reading-calendar.js`, `readingAt`)
- Only the days since the first day count. Day 1 is the Monday column of the plan, then the other columns in order:
  Law, History, Psalms, Poetry, Prophecy, Gospels, Epistles.
- The same for the January 1 calendar, Start today and any chosen starting date.
- 364 days hold the whole plan. Day 365, and 366 in a leap year, is a catch-up and review day: no new reading, nothing to mark.
  (Before, week 52 was repeated.)
- The real weekday is shown with the reading of that date. The 52-week list says Day 1 to Day 364 instead of weekdays.
- `data/reading-plan.js` is unchanged.

## Saved progress
- A mark was always saved by the reading's place in the plan, never by its date. That stays, so nothing is converted or rewritten.
- Who marked Isaiah 1–6 on January 1 keeps it: January 5 shows it as completed. Genesis 1–3 is not marked for anyone.
- Starting dates, earlier years and settings stay. A personal plan that did not begin on a Monday has the same readings on other
  days now. A reading that moved to an earlier day and is not marked is listed under Missed.

## Not changed, for the owner to know
- The app left open and in sight over midnight shows the new day when it is next opened or returned to, as before.
- The note about the old date rule in `tools/fot_db.py` (`reading_plan`) is text in the SQLite master; the app does not use it.
  Correct it with the next master migration.
- New Tagalog and Bisaya words for a native reader: the catch-up day (`extra`, `extraHint` in `js/reading-progress.js`) and the
  two hints under the starting date (`js/reading-schedule.js`).

## Tests (2027-01-01, 2-core Linux)
Run on the same files with the number 265, before the owner chose 264:
- Full Regression 91 of 92 (341 unit tests, 226 database tests, every older release updating to this one). Update from v263 1 of 1,
  low-end and slow internet 2 of 2, stress 2 of 2.
- The one failure, `timeline-leave-browser` ("quick visits"), is an old timing fault of the test, not of the app: it presses + and then
  the right arrow at once, but the arrow appears only when the chart has moved (454 ms on v263 and 672 ms here with the processor 6x
  slower, measured). The Timeline code and the test are the same bytes as in v263. Alone it passed 10 of 10 on both. The test should
  wait for the arrow; that is left for a separate change.

Run again on the final v264 files: 341 of 341 unit tests; `reading-progress`, `reading-calendar`, `home`, `offline` and
`timeline-leave` 5 of 5; `update-browser` (v263 to v264, interrupted and failed updates) 1 of 1. Start: front page 298 KB of 340
(v263: 298). Update, v263 and v264 measured on the same computer: small release 54 and 54 KB, major release 374 and 374 KB, ready on a
very slow line after 6.9 and 7.2 s (small), 14.3 and 14.3 s (major).
