# Teaching Library (Presentation Control Center)

v207, review branch `claude/presentation-teaching-library`. Waiting for owner approval. Not merged, not deployed.

Presentation → Content Library → **Teaching Library** replaces the old Lessons selector.
Select → Preview → Add to Schedule or Go Live. Selecting never changes Live Output.

## What is in it

| Category | Items | What a slide shows |
|---|---|---|
| Lessons | 129 | Text, Scripture, tables, drawings |
| Theology | 285 | Text and Scripture |
| Discipleship | 14 | The New Believers course |
| Gospel Sharing | 9 | Outlines and Gospel roads |
| Bible Study Notes | 70 | The approved notes (those with sources) |
| Life of Christ | 384 | Gospel Chronology periods, groups, events and threads |
| Prophecy | 56 | Daniel, the prophecy steps with their drawings, the end-times chart |
| Bible Story | 96 | The story in parts, dispensations, timeline events |
| Church & World History | 247 | Stories and timeline charts |
| Comparative Religion | 14 | Existing comparative studies |
| Bible Maps | 164 | Still maps drawn from the app's own map data, with the places |
| Books & Words | 123 | Book surveys, Bible words, Hebrew and Greek words |
| Calendar & Reading | 23 | Calendar lessons, charts, reading plan |
| Drawings & Charts | 78 | The teaching drawings |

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

## Offline

Opening `index.html` as a file works with everything. The installed web app keeps a Bible book after it has been
opened once (unchanged behaviour), so open a lesson once while online before teaching offline.
