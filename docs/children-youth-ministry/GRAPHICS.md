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
| Lesson subject, age version | `F08`, `LE-F08` (later levels as in PROPOSAL.md: `T`, `J`, `L`, `R`) | `content-review/children-youth/course.json` |
| Quiz and discussion question | `Q01`, `D01` in the lesson; in full `LE-F08-Q01` | the lesson files |
| Character | `CHR-PHILIP` | `art.json` |
| Scene | `SCN-F10-RT-01` | `art.json` |
| Activity format | `ACT-001` | `activities.json` |

Lesson subjects without files yet get their ID when written; the proposal's numbers are fixed once the owner approves.

## 2. What is kept apart

| Part | Place | Holds |
| --- | --- | --- |
| Lesson content | `content-review/children-youth/*.txt`, then SQLite, then `ministry/data/` | Words and references only; no file names of pictures |
| Game logic | to come, `ministry/` | Rules; asks the bank for items by ID |
| Visuals | `art.json` (which picture goes where); files in `ministry/art/` | No lesson words |

One scene entry serves all three languages. `illustration` and `animation` are optional and `null` until made. A lesson
or game with no picture must look complete.

## 3. Asset structure

```
ministry/art/characters/CHR-PHILIP.svg
ministry/art/scenes/SCN-F10-RT-01.svg
ministry/art/scenes/SCN-F10-RT-01.anim.js   (only if animated)
ministry/art/backgrounds/BG-<name>.svg
ministry/art/shared/<name>.svg              (reusable objects)
```

`illustration` and `animation` in `art.json` are paths below `ministry/art/`.

## 4. Integration points (not built yet)

1. `tools/fot_children.py` exports `art.json` to `ministry/data/art.js`, without the planning text.
2. `ministry/view.js` loads it only when a lesson with a picture opens, and places the picture above the matching part.
3. Games and printables look a picture up by scene or character ID.
4. Schema steps and tests as for any exported content.

Adding a picture then means: add the file, name it in `art.json`, regenerate. No lesson or engine is rewritten. This is
the design; steps 1–3 are part of Claude's stage, and have not been written.

## 5. Visual requirements (fixed)

- **Startup:** nothing visual in the start-up or the standard offline download; the 340 KB limit is not raised.
- **Format:** SVG, no external fonts, images or scripts; must work from `file://`.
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

Owner decisions still needed: that God the Father is not drawn as a man; the age styles (one style, or simpler for ages
3–6).

## 7. Production checklist for Codex

Before starting
- [ ] Stage 1 is approved; read `AGENTS.md`, `PLAN.md`, this file, `art.json`.
- [ ] Own branch; no file Claude is editing.

Set once
- [ ] Owner decisions in section 6.
- [ ] Style guide.
- [ ] Character sheets.
- [ ] Shared objects and backgrounds.
- [ ] Animation rules.

For every picture
- [ ] Scene or character ID exists in `art.json`; file named after it.
- [ ] Matches the passage and FOT doctrine; no words inside.
- [ ] Size within budget; works offline and from `file://`.
- [ ] Alternative text in three languages.
- [ ] Screenshots: phone, computer, projector, black-and-white print; themes checked.
- [ ] Still picture and "reduce motion" for animation.
- [ ] `node tests/run.mjs targeted children`; owner approval before merge.

Scenes planned so far: the six in `art.json` (the three samples). New lessons add their scenes as they are written.
