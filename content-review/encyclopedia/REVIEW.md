# Owner review: glossary, People and Places, and drawing connections (v233)

This branch is for review. Nothing is merged or deployed.

## How to look at it
1. On GitHub, open this branch and choose **Code → Download ZIP**.
2. Unzip it and open `index.html` in a browser.

## What to look at
| Page | Where |
| Terms: search, A–Z, category filter, count | More → Study → Terms |
| Five sample terms | Inspiration, Trinity / Godhead, Justification, Soul, Hell |
| Five sample people | Abraham, Paul, Mary Magdalene, William Tyndale, Polycarp |
| Five sample places | Jerusalem, Bethlehem, Babylon, Sinai, Antioch |
| Drawings beside a verse | Bible → John 3, tap verse 16 |
| One drawing with its explanation and links | Study → Drawings, open any drawing |

The other files here: `TERMS_PROPOSED.md` (378 terms by category), `AUDIT.md` (what is missing now).

## Built
- Terms list with instant search, A–Z, category filter and count. All 28 earlier terms are kept.
- People and places: a category filter, previous and next, and full profiles for the ten samples. All 317 earlier names stay; Mary Magdalene and Antioch are new (319).
- All 78 drawings have verse, term, people or place links (some also prophecy, timeline and map links). Each drawing is still one record; no picture is copied.
- Global search, Presentation Teaching Library, Teaching Mode and offline use include the new entries.
- Database: schema v45 adds 10 new tables. No existing table changes.

## Not built yet
- The other new terms, people and places. They wait for your approval of the samples.
- Theology lessons, the Strong's dictionary and Gospel Chronology do not yet link back to the new entries.
- The new text is in English only.

## Decisions for you
1. Are the ten sample profiles and five sample terms the right style and length?
2. Is the list of 378 terms right?
3. Merge "Leo" and "Leo I" into one profile? (They are the same man.)
4. Give longer names to new people who share a name, for example "Titus (companion of Paul)"?
5. Add the 190 places that are on the Bible Map but not in the directory?

## Tool changes to check
- The update tools accepted a master only up to schema v39 for some older steps, so a fresh master could not be rebuilt past v39. The range checks are widened.
- Some tests keep old files frozen. Each now removes only the exact new lines (`tests/approved-v233.mjs`) before comparing. One test skips the old-page comparison for Hell and Trinity, whose pages are new.
