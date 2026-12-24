# Teaching Library (Presentation Control Center)

v210, review branch `claude/presentation-teaching-library`. Contains `main` v209 (`29c84c1`). Waiting for owner approval. Not merged, not deployed.

Presentation → Content Library → **Teaching Library** replaces the old Lessons selector.
Select → Preview → Add to Schedule or Go Live. Selecting never changes Live Output.

## What is in it

| Category | Items | What a slide shows |
|---|---|---|
| Lessons | 130 | Text, Scripture, tables, drawings; includes the Cana wine study under Related studies |
| Theology | 285 | Text and Scripture |
| Discipleship | 14 | The New Believers course |
| Gospel Sharing | 9 | Outlines and Gospel roads |
| Bible Study Notes | 70 | The approved notes (those with sources) |
| Life of Christ | 436 | The 52 Jesus Ministry lessons, then Gospel Chronology periods, groups, events and threads |
| Prophecy | 56 | Daniel, the prophecy steps with their drawings, the end-times chart |
| Bible Story | 96 | The story in parts, dispensations, timeline events |
| Church & World History | 247 | Stories and timeline charts |
| Comparative Religion | 14 | Existing comparative studies |
| Bible Maps | 164 | Still maps drawn from the app's own map data, with the places |
| Books & Words | 123 | Book surveys, Bible words, Hebrew and Greek words |
| Calendar & Reading | 23 | Calendar lessons, charts, reading plan |
| Drawings & Charts | 78 | The teaching drawings |

## The 52 Jesus Ministry lessons

They are under **Life of Christ**, one subcategory for each of the eight Gospel Chronology periods, and can be searched
by title, heading, verse and period. They are built from `data/jesus-lessons.js` when chosen: nothing is copied.

- Every text block, list, table and passage of each lesson is on the slides: 4,278 verses in KJV, Ang Dating Biblia and Bugna.
- 38 lessons show their own maps (55 maps). Lessons that say no map is needed get none.
- Nine Life of Christ drawings are added, each to the lesson that reads the most of its verses (lessons 1, 3, 6, 20,
  24, 25, 43, 48, 50, 51 and 52).
- Lessons 11, 19, 21, 29, 31, 34, 35, 36, 40, 41, 42 and 44 have no map or drawing. The app has none that fits them.

## Left out on purpose

- **162 draft Bible notes** without study sources. The Bible Notes page does not show them either.
- Bible and Hymns: they have their own tabs.
- The full Strong's and Webster dictionaries, the links map, calculator input forms, the people and places directory, and About.
- Interactive tools are shown as still slides (maps, timelines, tables). Their buttons and animation do not run on slides.

## Language

Scripture follows the language choice: KJV, Ang Dating Biblia, Bugna.
Teaching text is mostly written in English. When there is no translation the item says so.
Words inside drawings, maps and charts stay in English. Nothing is machine translated unless the browser's own
translator offers it, and then it is labelled. Hymn words are never translated.

## Files

- `tools/build-library.mjs` makes `data/teaching-library.js`: a list of titles, categories, search words and verse
  ranges. It holds no teaching text. **Run it again after any teaching data changes** (`tests/fot-library.test.mjs` fails if it is old).
- `js/fot-library.js` builds an item from the existing data when it is chosen.
- `js/fot-library-art.js` draws the maps, timelines and flow charts.
- `js/fot-library-view.js` is the search, filter and page list.
- `tools/fot_db.py` and `tools/fot_semantic_parity.mjs` list the index as a derived file, so the SQLite master build
  accepts it and the export comparison does not report it as missing. An exported app needs `build-library.mjs` run once.

## Offline

Opening `index.html` as a file works with everything. The installed web app keeps a Bible book after it has been
opened once (unchanged behaviour), so open a lesson once while online before teaching offline.

## Checks

- Node tests 226/226 and Python tests 70/70 pass.
- Every item built and measured on the 1280×720 slide in EN, TL and CEB when v207 was made: nothing clipped. The 52 Jesus
  lessons were measured the same way for v209 (about 3,000 to 3,600 slides a language): nothing clipped, text 46 px or more.
- `tests/fot-library-browser.mjs`: passes (list, search, Preview and Live, projector window, saved schedule, editions,
  five themes, phone sizes, Teaching Mode, offline, no errors). `tests/jesus-lessons-browser.mjs` passes.
- All browser tests: 19 of 28 files pass. The other 9 fail on untouched `main` v208 with the same output, so what they
  check after that point is **not verified**: browser, comparative, dictionary, fot-control-editor, fot-control-live,
  fot-hymnal, fot-hymnal-hosted, language-switch (they stop early), prophecy-lines (over the 7-minute limit).
- A full SQLite export could not be run: it needs the owner's v22 or later master.

## Performance against main v208

Medians of 9 runs, desktop browser in the build container, opened as files. Not measured on a phone or over a network.

| Measure | main v208 | Review branch |
|---|---|---|
| First page size (limit 340 KB) | 324 KB | 324 KB |
| Home page load | 114 ms | 115 ms |
| Open Control Center | 45 ms | 41 ms |
| Open the library tab | 1 ms | 15 ms |
| First lesson to Preview | 30 ms | 39 ms |
| Jesus lesson 21 study page | 24 ms | 25 ms |
| Memory after first lesson | 7.6 MB | 8.3 MB |
| Rows drawn in the list | 150 | 30 |
| Search (slowest of six) | no search | 6 ms |
| First-time Jesus lesson to Preview (104 slides) | not offered | 45 ms |

Only the index loads with the list. Lesson text, maps and drawings load when an item is chosen.
The index is 257 KB (97 KB compressed). The installed web app downloads it with each update.

## Before merging

- The owner's SQLite master still needs schema steps v31 and v32 (see `FOT_MASTER_EXPORT.md`); unchanged by this work.
- If `main` moves again, run `node tools/build-library.mjs` after bringing it in.
