# v267: Administrator panel, one lesson editor, My Songs, and the Cebuano hymnal with one password for each installation

For the owner's review; not merged, not published. Asked for by the owner on 2027-01-01. Branch `claude/v267-admin-hymnal`, from v266
(`24b84f78`). How to use it: [ADMINISTRATOR.md](ADMINISTRATOR.md) and [ACTIVATION.md](ACTIVATION.md). Pictures: [screens/](screens/).
Security: [SECURITY.md](SECURITY.md). Tests: [TEST-REPORT.md](TEST-REPORT.md). **Try it yourself: [REVIEW-LOCALLY.md](REVIEW-LOCALLY.md).**

## What a person sees
- **About → Administrator** says how the administrator opens the panel. Nothing else of it is in the public app.
- **Hymnal:** All Hymns, English, Bisaya (Cebuano), My Songs. **+ Add Song** in Hymnal and in Presentation: paste a whole song, see
  it divided into verse, chorus, bridge, refrain, ending or a section with its own name, then Save to My Songs, Save and Add to
  Presentation Schedule, or Present Now. Any language; the number is not needed; free and offline. TXT, CSV, Excel and JSON can
  still be imported. A double is never overwritten silently: skip, replace or keep both.
- **Cebuano:** the locked hymnal comes with the app. The user copies the Machine ID, pastes one password once, and it stays open.
- **Lessons** can hold bold, italic, underline and lists, in every view, on slides and in print. Translated lessons appear when there are some.

## One master lesson
The SQLite master stays the only source. `tools/fot_lesson_editor.py` reads one lesson, checks it, and writes it in one transaction
with its earlier text (`lesson_revision`, which can never be changed or deleted). Reading, Teaching, Presentation, Mobile and Print are
made by the app's own code from that lesson; the preview is the app itself in a window. A save writes only the files of that lesson.

- **Schema v60** (`tools/fot_lessons_v60.sql`): two new tables, `lesson_revision` and `lesson_translation`. No existing table changes.
- A full export of an edited master gives the same data as the single saves: 481 files, 0 differences.
- `admin/lesson-kinds.json` describes the 16 kinds of lesson. A new kind needs its fields there and its reader in the editor.
- `db/admin-edits.json` appears with the first published correction. The tests that hold approved texts undo exactly those corrections
  (`tests/approved-v267.mjs`, `tests/admin_edits.py`), so a correction never breaks or loosens them. Tried with 21 practice
  corrections in every kind of lesson, published twice: all unit and database tests pass on the result.

## Where things are
| Part | Files |
|---|---|
| Panel (own computer only) | `FOT-Administrator.bat`, `tools/fot_admin.py`, `admin/` |
| Lesson editor | `tools/fot_lesson_editor.py`, `admin/lesson-kinds.json`, `admin/fields.js`, `words.js`, `preview.js`, `lessons.js` |
| Keys and passwords | `admin/hymnal-keys.js` (makes), `js/fot-activation.js` (checks), `data/fot-cebuano-locked.js` (locked hymns) |
| Hymnal of the app | `js/fot-hymnal-app.js`, `js/fot-hymn-vault.js`, `js/fot-hymn-sheet.js`, `js/fot-my-songs.js`, `js/fot-hymn-editor.js` |
| Projector page | `fot-live.html`, and its script, now in `js/fot-live.js`, so that no page holds a script |
| Tests | `node tests/run.mjs targeted admin`, `node tests/run.mjs targeted security`, `node tests/run.mjs targeted hymnal`, `tests/test_fot_admin.py`, `tests/test_fot_lesson_editor.py` |

## Still to be done by the owner, once
`data/fot-cebuano-locked.js` is empty in this branch. The keys must be made on the owner's computer, never here. Until the owner has
done the setup in the panel and published, the Cebuano tab says that the hymnal is not in this version yet.
**Do that before v267 is merged**, or nobody can open the Cebuano hymnal in the new version.

## Limits
- One activation password is 208 letters and numbers: it is pasted, not typed.
- A revoked device that never comes online again keeps what it has. An authorized person can always copy what is on the screen.
- Cleared browser data, another browser or another computer needs a new password.
- The panel needs Python, Git and Node.js on the administrator's computer.
- Not in the editor: comparative studies, Children and Youth lessons, glossary, Timeline. In English only: Daniel, Gospel outlines,
  history studies, study notes.
- Not tried: a real iPhone, a real Windows computer, the owner's own SQLite master.
