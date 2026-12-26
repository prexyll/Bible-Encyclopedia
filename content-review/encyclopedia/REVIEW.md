# Owner review: glossary, People and Places, and drawing connections (v233)

This branch is for review. Nothing is merged or deployed.

## How to look at it
1. On GitHub, open this branch and choose **Code → Download ZIP**.
2. Unzip it and open `index.html` in a browser.

## What to look at
| Page | Where |
|---|---|
| Terms: search, A–Z, category filter, count | More → Study → Terms |
| People and places: search, Person/Place filter, category, sorting, pages | More → Study → People and places |
| Related entries under a lesson | Theology lesson 13 or 45 |
| Related entries on a Bible survey | Survey of Acts |
| Related entries under a Strong's word | H3389 (Jerusalem) |
| Related entries on a Gospel event | Timeline → Gospel chronology, open an event |
| Drawings beside a verse | Bible → John 3, tap verse 16 |
| Slides from an entry | Open any entry on a computer → Present Lesson |

## What is in it
- **426 terms**: the 378 approved (including the original 28) and 48 more.
- **385 people** and **304 places**. No person or place is left without a written profile.
- Leo and Leo I are one profile; both names still open it.
- People who share a name have longer labels.
- The Bible Map places are included.
- All 78 drawings have verse, term, people or place links. Each drawing is still one record.
- Theology lessons, lessons, Strong's words, Bible Survey, Bible maps, prophecy, timeline and Gospel chronology show the related entries. Global search, the Teaching Library, Teaching Mode, Presentation and offline use include them.
- Database: schema v45 adds new tables only. No existing table changes.

## Please check before approving
- **Dates, life histories and archaeology** were written from general knowledge. They were **not** checked against outside sources on the web. They carry the label History, Tradition or Not certain.
- **Bible quotes, references and Strong's numbers** were checked by computer against the app's KJV and dictionary, and the supporting verses were read.
- Entries differ in length. Major names have full profiles; minor names are short.
- Most place locations are shown from the Bible Map's own records.
- Church and world history entries with no Bible connection have no KJV passage.
- The new text is in **English only**.
- Some related lists on survey pages are long (40 shown first, the rest folded).

## Tool changes to check
- Some older update steps accepted a master only up to schema v39, so a fresh master could not be rebuilt past it. The range checks are widened.
- Some tests keep old files frozen. Each now removes only the exact new lines (`tests/approved-v233.mjs`) before comparing. One test skips the old-page comparison for Hell and Trinity, whose pages are new.
- `js/presentation.js` now also builds slides from term, person and place pages.
