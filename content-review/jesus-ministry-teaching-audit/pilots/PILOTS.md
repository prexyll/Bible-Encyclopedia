# Two pilot lessons: review report

**Status: review drafts.** They are not in the app, and no app data, event record, lesson or KJV text was changed for them. Nothing is merged or deployed. The other 50 lessons are not written.

## What to open

| Lesson | Read with full KJV (open in a browser) | Text and references |
|---|---|---|
| A. Jesus Calls and Appoints the Twelve | `lesson-a-the-twelve.html` | [lesson-a-the-twelve.md](lesson-a-the-twelve.md) |
| B. The Crucifixion of Jesus Christ | `lesson-b-crucifixion.html` | [lesson-b-crucifixion.md](lesson-b-crucifixion.md) |

The `.html` pages were made by `render.mjs`, which passes each reference to the app's own Bible renderer (`LessonView`, KJV). Keep them inside the downloaded project folder so that the verse and map links open the app.

## Teaching length

| | Lesson A | Lesson B |
|---|---|---|
| Teaching words, without Scripture | about 2,580 | about 3,070 |
| Scripture passages shown | 26 | 53 |
| Verses shown (none twice) | 170 | 322 |
| Teaching text read aloud at 130 words a minute | about 20 minutes | about 24 minutes |

The Scripture itself adds a good deal to the reading time. Each lesson can be taught in two or more sittings; lesson B already has three parts.

## Proposed map links

No map data was changed.

| Lesson | Entry | Change needed before linking |
|---|---|---|
| A | The first disciples and the first miracle | none |
| A | Fishers of men by the Sea of Galilee | link the call of Matthew here too |
| A | The risen Lord in Galilee | it says "about AD 30"; make it "AD 33 (others say AD 30)" |
| A | Jesus goes up to heaven (41) | none |
| B | The last supper, Gethsemane and the trial | same year wording; it does not show Herod |
| B | The Cross and the empty tomb (40) | none |

No map is proposed for the mountain where the twelve were chosen, or for the first sending: Scripture does not name the places.

## Unresolved or interpreted points

Each lesson lists its own at the end. The ones most worth your decision:

1. **Matthew 10:23** ("till the Son of man be come"): left open, with a dispensational reading mentioned.
2. **Signs in Mark 16:17-18:** the draft says our reading is that they have ceased, and that no single verse says so.
3. **John's "might eat the passover"** against the other Gospels' Passover supper: left open.
4. **Third hour (Mark 15:25) and sixth hour (John 19:14):** left open.
5. **Matthew 27:9 naming Jeremy:** left open.
6. **The day of the week:** Friday is what most hold; Thursday and Wednesday are mentioned.
7. **"His kingdom not of this world":** the draft reads it as not cancelling Israel's future kingdom, labelled as our reading.

## Choices I made that you may want to change

- Lesson A follows the story past the first sending to the later commission and Matthias, because you asked for the later commissioning. The other events between are only summarised with links.
- The arrest is summarised in lesson B's introduction. The burial is left for the next lesson.
- Barabbas is taught as a picture of substitution, and said not to be a stated type.
- The crowd's words "His blood be on us" carry a plain statement that they must never be turned against Jewish people.
- One source outside Scripture is used: Tacitus, Annals 15.44, which the app's timeline already cites.

## Your corrections

| Instruction | State |
|---|---|
| AD 33 primary, AD 30 as the other view | followed in both drafts; two map entries still say "about AD 30" (above) |
| Do not claim Isaiah 60:3 identifies the wise men | neither draft mentions it. **The app's Prophecy chain still shows it as fulfilled**; changing that needs a database step |
| Keep the chronology disclaimer removed | unchanged on this branch (v205) |
| Keep the 320 records and 129 lessons | unchanged |

## The SQLite database

**The build is fixed**, on its own branch, `claude/fot-db-build-fix` (from `main`, app v206). Two causes:

1. A double comma in `data/places.js` left an empty slot in the coastline list. The map skips empty slots, so only the database build noticed.
2. The build's list of data files was 18 files out of date. Seventeen are written by later database steps; `gospel-chronology.js` has no table yet and is now kept by the build.

On that branch `build`, `verify`, `migrate`, `export` and the export comparison all pass, with 64 database tests.

**Your real master was not reached.** It is not in the repository (the documents point to a `work` folder on your computer), and no computer is connected to this session. So it is not verified or backed up, and **nothing was migrated**. The database I rebuilt here is a new first-stage copy (schema v2), not your master.

To check and back it up on your computer, from the fix branch, with your newest master file in place of the example:

```powershell
python tools/fot_backup_master.py --master ..\work\v29.sqlite --folder ..\work\backups
```

It only reads the master, and reports the schema version and the backup's location.

**Important before any export from your master.** The repository has no database step for the v204 Gospel work: events 305-320 and `data/gospel-chronology.js` were written straight into the app files. An export from your current master would therefore bring back 304 events and leave out the chronology. That was my mistake in v204. The first migration should add this work to the master, and the two lessons after it.
