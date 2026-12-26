# Bible Encyclopedia

A modern interactive Bible encyclopedia web app.

One full-view animated timeline from Genesis to Revelation:
BC on the left, AD on the right, no year 0, and the death of
Jesus (AD 33) at the center. Nations flow as colored streams
(like the Adams Synchronological Chart, but interactive),
all 66 Bible books sit on the timeline by written date, and
every stream, event, and book is clickable into a deep lesson:
Bible verses, history, prophecy match, Hebrew/Greek Strong's
dictionary, common terms, and calendar/date history.

Includes history after the Bible in all eras: martyrs,
Bible compilation/canon, dark-ages witnesses, Reformation,
and modern events, connected to Daniel and Revelation prophecy
with interpretation views labelled honestly.

## Run it

Open `index.html` in a browser. No install needed. Works on a
computer and on a phone, upright (portrait) or sideways (landscape).

- **Timeline**: drag, pinch or use + and -. Tap an era picture to zoom
  into it. Tap an empty place to read what happened that year.
  Choose even eras or true years, AD 33 or AD 30, and the layers.
- **Prophecy**: 50 animated drawings, 237 steps, with verses, dates
  and the teaching view. Also one end-times chart.
- **Bible**: KJV, Ang Dating Biblia, Bugna. Compare all three.
  Tap a verse for cross references, prophecy and lessons.
- **Print Studio**: 20 Gospel tracts in English, Tagalog and Cebuano,
  as full tracts, compact tracts or pocket cards, in five designs.
  Choose the paper and how many go on a sheet, then print or save as
  PDF, also without internet. See `FOT_PRINT_STUDIO.md`.
- **Links**: 19,671 MySword cross references and about 376,000 from the
  Treasury of Scripture Knowledge, as a moving map.
- **History stories**: Jewish revolts and Masada, church fathers, how we
  got our Bible, and how the Roman Catholic Church, Islam and the
  Pentecostals began. Also how the King James Bible was checked, and how
  the Adventists, Jehovah's Witnesses, Hinduism and Buddhism began.
- **Calendar, terms, Hebrew and Greek, lessons, people, search.**

## Install and use offline

Open the website and tap **Install Offline App** (or go to More, About). Confirm in the browser, or follow the steps it shows. The download then starts by itself (about 17 MB to download, about 65 MB of space); on iPhone, iPad and Mac Safari it starts when you open the new icon with internet. Wait for **Offline Ready** before going without internet. See [SPEED.md](SPEED.md#offline-use).

## Data

`db/history.csv` (opens in Excel) and `db/prophecies.txt` are the files
to edit. Then rebuild the app data and the SQLite database:

    python tools/build-data.py ../Bible-Doodle-Studio/scripture/bible.sqlite

Then add the larger cross-reference set (tsk.cmt.mybible.gz from
mysword.info, unzipped):

    python tools/build-tsk.py path/to/tsk.sqlite

The build stops if a verse does not exist or an event has no source.
Check your change (needs Node and Python; see [TESTING.md](TESTING.md) for the three levels):

    node tests/run.mjs quick

## Adding something new without making it slow

See [SPEED.md](SPEED.md): where each kind of content goes, what to run, and the speed limit.

## Plan

See [PLAN.md](PLAN.md) for the full plan, data sources and honesty rules.

## Status

v63 (2026-12-20): Tribulation first 3½ years false peace, last 3½ years the wrath of God. v62: Gog after the 1,000 years; arcs fixed for Daniel 8 and 11; Tribulation events in order (first 3½ years, middle, last 3½ years) with the Marriage of the Lamb; Eternity era with the White Throne, lake of fire and new heaven and earth. v51: Bible reader has KJV, Tagalog, Cebuano, KJV+ Strong's and Compare buttons in a toolbar that stays at the top Approved and merged to main. v50: one Bible row (story, events, books with written date),
prophecy steps linked to the timeline (see PROPHECY_LINKS.md), tap an era
picture again to zoom back, Antiochus as a shadow only.

## v99 restoration branch

The original v87 prophecy system is restored exactly. Retained changes are the five global themes and saved preference, the Back button on the right of the shared lesson header, and removal of My Notes and Bookmarks. All original content, 285 theology lessons, illustrations, fonts, translations, word studies and language support remain unchanged.

Open `index.html` directly; no server, launcher or install is needed. See [THEME_PROPHECY_DEVELOPMENT.md](THEME_PROPHECY_DEVELOPMENT.md) for the exact scope and verification commands, and [PERFORMANCE_RESULTS.md](PERFORMANCE_RESULTS.md) for measured comparisons. This separate review branch must not be merged to main before owner approval.


## Current development: full-screen teaching (Phases 2 and 3)

The separate `codex/fullscreen-teaching-mode` branch adds desktop/laptop-only native/expanded full-screen, a movable teaching toolbar, temporary Return to Lesson state, independent 24–64 pt teaching text (32 pt default), graphical zoom and measured reading screens. Mobile teaching controls are hidden; existing mobile Bible/lesson browsing stays unchanged. Normal typography, the original prophecy system, all five themes and all existing content remain intact. Later roadmap phases are recorded in PLAN.md and are not implemented.

See [TEACHING_MODE.md](TEACHING_MODE.md) for usage, restoration architecture, known behavior and Windows PowerShell testing instructions. See [TEACHING_RESULTS.md](TEACHING_RESULTS.md) for verification evidence. Do not merge or deploy this branch before owner local testing and approval.
