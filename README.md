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
- **Links**: 19,671 MySword cross references and about 376,000 from the
  Treasury of Scripture Knowledge, as a moving map.
- **History stories**: Jewish revolts and Masada, church fathers, how we
  got our Bible, and how the Roman Catholic Church, Islam and the
  Pentecostals began. Also how the King James Bible was checked, and how
  the Adventists, Jehovah's Witnesses, Hinduism and Buddhism began.
- **Calendar, terms, Hebrew and Greek, lessons, people, search.**

## Data

`db/history.csv` (opens in Excel) and `db/prophecies.txt` are the files
to edit. Then rebuild the app data and the SQLite database:

    python tools/build-data.py ../Bible-Doodle-Studio/scripture/bible.sqlite

Then add the larger cross-reference set (tsk.cmt.mybible.gz from
mysword.info, unzipped):

    python tools/build-tsk.py path/to/tsk.sqlite

The build stops if a verse does not exist or an event has no source.
Check everything (needs Node):

    node --test tests/data.test.mjs tests/app.test.mjs

## Plan

See [PLAN.md](PLAN.md) for the full plan, data sources and honesty rules.

## Status

v63 (2026-12-20): Tribulation first 3½ years false peace, last 3½ years the wrath of God. v62: Gog after the 1,000 years; arcs fixed for Daniel 8 and 11; Tribulation events in order (first 3½ years, middle, last 3½ years) with the Marriage of the Lamb; Eternity era with the White Throne, lake of fire and new heaven and earth. v51: Bible reader has KJV, Tagalog, Cebuano, KJV+ Strong's and Compare buttons in a toolbar that stays at the top Approved and merged to main. v50: one Bible row (story, events, books with written date),
prophecy steps linked to the timeline (see PROPHECY_LINKS.md), tap an era
picture again to zoom back, Antiochus as a shadow only.

## Theme and prophecy development branch

See [THEME_PROPHECY_DEVELOPMENT.md](THEME_PROPHECY_DEVELOPMENT.md) for the five colour themes, interactive connection details, regression checks, limitations and Windows worktree commands. Olive & Parchment is the default; Classic Dark preserves the original colours. Colored category checkboxes, origin-side prophecy labels and the Back button at the right of the shared header are included. This branch is for owner review and has not been approved for deployment.

## Compact prophecy groups and performance

The prophecy lane stays 200px high. Click a numbered origin group to open its floating list, or hover a connection to read its name. Zoom reveals individual names where they fit. Six category checkboxes remain; notes, bookmarks and the old filter panel remain removed.

See [COMPACT_PROPHECY_PERFORMANCE.md](COMPACT_PROPHECY_PERFORMANCE.md) for verification and benchmark methodology. GitHub Actions runs all regression tests, responsive screenshots and a three-version performance comparison.
