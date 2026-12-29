# Graphics: handover, style guide and production checklist

Owner's division of work (2026-12-28). **It is temporary.**

| Stage | Who | Work |
| --- | --- | --- |
| 1 (now) | Claude | Curriculum, lessons, translations, question bank, text games, activity engines, classroom functions, printables, offline architecture. **No new artwork.** |
| 2 (after stage 1 is approved) | Codex | First artwork, graphics library, animation system and visual standards |
| 3 (after stage 2) | Claude and Codex | Both may make drawings, illustrations, backgrounds, animations and visual activities under this guide |

Before starting work, both read `AGENTS.md`, `PLAN.md` and this folder. They never change the same branch or files at
the same time: one branch per task, say in `PLAN.md` which files a task holds, and merge only with the owner's approval.

## 1. Permanent IDs

Never renumber or reuse an ID, even when an item is removed.

| Thing | Form | Where it is kept |
| --- | --- | --- |
| Lesson subject, age version | `F08`, `LE-F08` (later levels: `T`, `J`, `L`, `R`) | `content-review/children-youth/course.json` |
| Quiz and discussion question | `Q01`, `D01` in the lesson; in full `LE-F08-Q01` | the lesson files |
| Character, pose, expression | `CHR-JESUS`, `POS-JESUS-SEATED`, `EXP-JESUS-CALM` | SQLite `art.assets` |
| Background, object, flat scene picture | `BG-DESERT-WATER`, `OBJ-GIFT-BOX`, `SCN-F10-RT-01` | SQLite `art.assets` |
| Scene composition | `SCN-F10-RT-01` (names its lesson and age) | SQLite `art.scenes` |
| Activity format | `ACT-001` | `activities.json` |

## 2. One record, in the SQLite master (owner, 2026-12-28)

Assets and scene compositions are one `art` map inside the master's course record (`children_course.payload`), with no
table of their own and no hand-kept JSON file. `tools/fot_art_v49.sql` writes its first rows (the planned characters
and scene IDs). After v49 is released, pictures are added by a data-only schema step that changes this map.

```
art.assets[ID] = {kind, status, name?, of?, file?, size: [w, h], anchor: [x, y], points: {name: [x, y]}, alt?}
    kind    character | pose | expression | background | object | foreground | scene-image
    status  planned (no file yet) | draft | approved
    of      the character a pose or expression belongs to
    file    path below ministry/art/, .svg or .webp
    anchor  the point of the picture that is placed (a standing pose: between the feet)
    points  attachment points, in the picture's own units (face, hand-right, ...)
    alt     {en, tl, ceb}; needed for a character shown by itself

art.scenes[ID] = {lesson, age, status, shows, size: [w, h], alt: {en, tl, ceb}, layers: [...]}
    layers  bottom first. Each: {asset, x, y, scale?, flip?, id?}
            or attached: {asset, attach: {to: <layer id>, point: <name>}, x?, y? (offset), scale?, flip?}
```

An attached layer puts its anchor on the parent's point. It takes the parent's scale times its own, and turns over with a
flipped parent. A flat picture (such as a finished WebP scene) is simply a scene with one `scene-image` layer.

## 3. Static compositor

`tools/fot_art.py` runs when the app files are built. It refuses unknown IDs, missing points, circles, other file types
and missing descriptions, and writes each scene as a flat list of `[file, x, y, width, height, flipped]`. The screen only
draws that list, as one SVG. No animation, no scripts in pictures, nothing composed on the phone.

Only scenes and characters whose status is `approved`, with every layer's asset approved, leave the master.

## 4. Downloads and display

- `ministry/data/art.en.js` holds the composed pictures, apart from all lesson text; `course.js` only says that there are some.
- The pictures are a separate optional pack ("Save pictures"), shared by the three languages. Language packs hold no
  artwork. Removing one pack keeps the other.
- `cards.en.js` holds the picture cards of Matching and Bingo (ages 3–6), `coloring.en.js` the sheets behind "Print coloring
  sheet", which are a download of their own. A `tl` or `ceb` file is written only when every record's `review` says "checked".
- A scene shows above its lesson (by `lesson` and `ages`); a character shows after the answer in Who Am I?
  (`CHR-NOAH` matches `WHO-NOAH`). A picture whose file did not arrive is left out whole.
- Folders under `ministry/art/` (as Codex made them; the `file` in the art map is what counts):
  `characters/` (a character's SVG; its painted poses in `characters/CHR-…/<pose>.webp`), `backgrounds/`,
  `foregrounds/` (reeds, plants and rocks drawn in front of people), `shared/` (objects such as the open scroll),
  `storybook/scenes/` (a finished painted picture, one `scene-image` layer) and `storybook/characters/` (portraits),
  `scenes/` (the light SVG version of a scene, for activities). `<name>.projection.webp` is a larger copy for a projector:
  no record names one yet. `ministry/art/static-compositor.js` and `ministry/art/data/` are Codex's review page only; the
  app draws pictures from `ministry/data/art.en.js` (this section) and loads neither.

**State (2026-12-28, branch `claude/ministry-graphics`):** the owner approved three Foundations pictures, each one
painted WebP, shown above its lesson and saved with "Save pictures": `SCN-F08-LE-01` (the gift, 53,920 bytes),
`SCN-F10-RT-01` (Philip and the officer, 81,640 bytes) and `SCN-F12-BA-01` (Jesus teaching prayer, 86,028 bytes). Their
rows and the approval are in `tools/fot_art_v50.sql`, part of the v50 step, which the build applies. For F10 the owner
chose the single picture over Codex's four-part version: that one is kept as the draft scene `SCN-F10-RT-03`, with its
background, two poses and reeds as draft parts for later scenes (Codex's review page shows it). The Tagalog and Cebuano
descriptions are drafts for a native speaker. The `.projection.webp` copies wait for the owner's projector size limit.
Coordination: issue #19.

## 5. Visual requirements (fixed)

- **Startup:** nothing visual in the start-up or the standard offline download; the 340 KB limit is not raised.
- **Format:** SVG or WebP (owner, 2026-12-28). No external fonts, images or scripts; must work from `file://`. The
  budgets below were set for SVG; WebP pictures need their own measured budget before approval.
- **No words inside artwork**, so one picture serves every language. Labels and alternative text (English, Tagalog,
  Cebuano) come from data.
- **Old devices:** proposed budget, to be measured: 30 KB a drawing, 100 KB for one lesson. Animation stops when its
  page is left, has a still picture, and obeys "reduce motion".
- **Readable** on a phone, a projector and black-and-white A4; in all five themes.
- **Truthful:** follow the passage; mark imagined detail; no apple-red fruit in Eden.
- **Rights:** own work, or public domain / CC-BY with credit. No copied chart or book art.
- **Children:** modest dress, no frightening or gory scenes. Also `QUALITY-STANDARDS.md`.

## 6. Style guide (Codex sets this in stage 2)

To be written by Codex and approved by the owner: line and shape style; palette; how people, faces and clothing are
drawn and kept consistent; backgrounds; animation speed and movement; examples and a reusable library.

**Decided by the owner (2026-12-28): pictures of the Lord Jesus** follow the Bible Doodle Studio visual standards:
short hair, simple biblical-period clothing, no halo, no Catholic-style imagery. They are teaching illustrations, not
claims about His actual appearance.

**Decided by the owner (2026-12-29): hands and prayer.** Follow [graphics-production/HANDS.md](graphics-production/HANDS.md):
correct left and right hands, five aligned digits, no ink line between the thumb and the back of the hand. People who
pray have their hands down (apart, or one holding the other) and their heads bowed; never palms pressed together. A picture with a wrong hand is rejected.

Owner decisions still needed: that God the Father is not drawn as a man; the age styles (one style, or simpler for ages
3–6).

## 7. Production checklist for Codex

Before starting
- [ ] Stage 1 is approved; read `AGENTS.md`, `PLAN.md`, this file, `tools/fot_art.py`.
- [ ] Own branch; no file Claude is editing.

Set once
- [ ] Owner decisions in section 6.
- [ ] Style guide.
- [ ] Character sheets.
- [ ] Shared objects and backgrounds.
- [ ] Animation rules.

For every picture
- [ ] Asset or scene ID exists in the master's `art` map; file named after it.
- [ ] Both hands of every person looked at in a close-up at full size (graphics-production/HANDS.md).
- [ ] Matches the passage and FOT doctrine; no words inside.
- [ ] Size within budget; works offline and from `file://`.
- [ ] Alternative text in three languages.
- [ ] Screenshots: phone, computer, projector, black-and-white print; themes checked.
- [ ] Still picture and "reduce motion" for animation.
- [ ] `node tests/run.mjs targeted children`; owner approval before merge.

Scene IDs reserved so far: `SCN-F08-LE-01`, `-02`, `SCN-F09-BA-01`, `-02`, `SCN-F10-RT-01`, `-02`, `-03`, `SCN-F12-BA-01`.
