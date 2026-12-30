# v257 for review: navigation, Study page, popups, Seven Feasts, Timeline — joined with v256

Branch `claude/study-navigation-improvements`. It holds the published v256 (`865d6137`) and the newest `main` (`c1ddd45b`).
**Approved by the owner on 2026-12-30** (technical, doctrinal and historical), to be published after the four corrections below and their tests.

## Corrections of the last review (2026-12-30), in three languages

1. **Hezekiah:** the note names 2 Kings 18:1, 18:10 and 18:13, gives both counts (about 728 BC and 715 BC) and stands under "writers differ".
2. **Elijah:** the note names the writing that came to Jehoram of Judah (2 Chronicles 21:12). The years are the same; his last year is called not certain.
3. **The Rapture** in the Trumpets part is supported by Titus 2:13, no longer by Mark 13:32.
4. **Part 5** has John 7:37-39 among the plain statements for Tabernacles.
5. **New at the end of Part 6, "Five truths to keep apart":** Christ's completed sacrifice, the Rapture, Christ's coming in glory, Israel's national
   repentance, and His earthly Millennial Kingdom. `tests/feasts-lesson.test.mjs` guards all five in each language.

## The ten points of 2026-12-30

| # | Asked for | Now |
|---|---|---|
| 1, 2 | v256 published, then joined without loss | Joined. Inside the ministry only one button word and the version number differ from v256. All 46 activity instructions and the printed sheets are the same files. No file was removed |
| 3 | Prophets, servants, kings and rulers on by default | On for new and returning readers |
| 4 | A switch each for Events, Bible Books, Prophets, Kings | Under **Layers**, first line. Tested in all 16 combinations. The app remembers the choice, and Reset turns all four on |
| 5 | The last second Back, in the ministry | It was the page button under the lesson list. It now says **Previous** (Nauna, Miagi) |
| 6 | Seven Feasts in three languages | Complete in English, Tagalog and Cebuano |
| 7 | New Timeline texts in Tagalog and Cebuano | All 127 people and rulers, the switches and the legend |
| 8 | Dates of the prophets checked | Four clear groups; every date in [DATES.md](DATES.md) |
| 9 | All 66 books open from the Timeline | Each book tapped on the chart in three languages, on the first visit and again after seven other pages, among them lessons 12, 90, 110, 129 and the feasts |
| 10 | Updates after Presentation Mode | Proved for the slides, Teaching Mode and the Live Window (see "Automatic updates") |

## To decide

1. **The translations are drafts.** I wrote the Tagalog and Cebuano; no native reader has checked them. Each page and popup says so ("Burador na salin", "Draft nga hubad").
   Texts to check: `content-review/seven-feasts/LESSON.tl.md`, `LESSON.ceb.md`, `content-review/timeline-people/PEOPLE.tl.txt`, `PEOPLE.ceb.txt`.

## 1. Navigation

One Back button, on the right of the header, now does the work on every page. I opened each kind of page in the app and listed
every Back, Return and X (numbers under Checks).

| Before | Now |
|---|---|
| Lessons, theology, terms, people, Jesus lessons, comparative studies, survey, Print Studio and map had a second "Back to …" | Removed when you came from that list. A page opened directly shows one "Go to …" link, because Back has nowhere to go |
| Verse connections had their own "← Back" | Removed |
| The end of the prayer lesson and of the wine study repeated Back | Removed |
| In the information popup, Back was a wide bar that ran under the X | Back is on the right, beside the X. The X always closes |
| Back lost the search words, page or place on Lessons, People and places, Theology, Gospel Chronology and the Map | All are kept |

Kept on purpose, because they do another job: Previous and Next, "Back to hymn list", "Return to Presentation", the way out of Teaching,
the Timeline's "All time" and Reset.

![The lesson list of the ministry now says Previous](pictures/ministry-pages.png)

## 2. Study page

Order: Start Here, Lessons and Doctrine, Calendar and Time, Look Up, **History (last)**. Groups side by side have the same number of
rows (8 and 8, 7 and 7), so no empty space is left. History has the whole width in two columns.

Start Here grew from three entries to eight. The five added ones were already in the app: Five Things to Know to Be Saved, How
to Know You Are Saved, Why We Can Trust the Bible, Biblical Prayer, and The Bible story in order. Lessons and Doctrine also leads to
the feasts lesson, and Calendar and Time to Daniel's Seventy Weeks.

![Study page, before and now](pictures/compare-study-computer.png)
![Study page on a phone, before and now](pictures/compare-study-phone.png)

## 3. Popups on phones

| Screen | Popup height | What stays visible |
|---|---|---|
| Phone upright, 390 × 844 | 76% | header and a strip of the page |
| Phone upright, 412 × 915 | 78% | header and a strip of the page |
| Very small phone, 360 × 640 | 69% | header and a strip of the page |
| Tablet upright, 768 × 1024 | 80% | header and a strip of the page |
| Phone sideways, 844 × 390 | 75% | the page beside it |

Small phones get a little less than 80% because the header is tall there. The popup scrolls inside and has one X (44 × 44).

![Popup, phone upright, before and now](pictures/compare-popup-upright.png)
![Popup, phone sideways, before and now](pictures/compare-popup-sideways.png)

## 4. The Seven Feasts of Israel — Jesus Christ Revealed

Already in the app: Lesson 90 (short), Calendar lesson 13 (dates), the feasts drawing under Prophecy, and the Jewish year in the Calendar.
None covered all seven feasts with Christ in full. I kept them, added one complete lesson and linked them to each other.

- All seven feasts of Leviticus 23: what Israel did, then Christ.
- Each point is marked **Plainly stated** (a verse says it) or **Typology** (a picture no verse states). Part 5 puts them side by side.
- Timeline: first coming, Cross, burial, resurrection, ascension, Pentecost, Church age, Rapture, Tribulation, Second Coming,
  Israel's repentance, Kingdom. No dates for the future, and Trumpets is never used to date the Rapture.
- KJV only; Israel and the Church kept distinct. Open it from Study, the Calendar, Lessons or Search.
- Tagalog and Cebuano: the same parts, numbers and references as the English. Quotations are copied from Ang Dating Biblia and Bugna; a test compares each one.
  If the English lesson changes later, the old translation is not shown until someone has checked it again.

![The lesson on a phone](pictures/feasts-phone.png)

## 5 and 6. Timeline: books, prophets, kings, icons

- Four icons: flag (event), person with staff (prophet or servant), open book (Bible book), crown (king or ruler). The legend ("?") explains them
  in three languages.
- 127 people: 59 prophets and servants, 68 kings and rulers. A coloured line under each name shows the years, so people of the same time are seen
  together.
- Tap a name: years, how sure they are and why, kings and others of that time, books, events and verses. Tap an empty year to see who lived then.
- How sure the dates are (the legend explains it in three languages):

| Group | On the Timeline | Prophets and servants | Kings and rulers |
|---|---|---|---|
| Established | years alone, "520 BC" | 3: Ezekiel, Haggai, Zechariah | 14 |
| Approximate | "c. 740–700 BC" | 35 | 50 |
| Approximate, writers differ | "c." and a broken frame | 17 | 3 |
| Unknown | no years, no line | 4 | 1 |

  Changed in this check: Ezekiel, Haggai and Zechariah became established, because they date their own messages. Abraham, Isaac, Jacob and
  Joseph became "writers differ", because they are counted back from the Exodus, whose date is debated.
- Five records have **no date** and say so: Job, Joel, Obadiah, "the other apostles", and the Pharaohs of
  Genesis and Exodus.
- The rows stand under the Bible row, so the reader scrolls down to them. The icons make names wider, so some books and events sit on another line than before.
- One thing to know: the book row shows Joel "✎ 830 BC" (approved earlier), while the prophet Joel has "No date given".

![Timeline, before and now](pictures/compare-timeline-top.png)
![The four switches](pictures/switches-computer.png)
![Prophets and kings](pictures/timeline-people-computer.png)
![Switches, one prophet, the legend, the ministry and Cebuano on a phone](pictures/v257-phones.png)
![Tagalog and Cebuano](pictures/v257-languages.png)

## Two faults that are still in the published v256

**Books on the Timeline.** On v255, once the later lessons (103 to 129) had loaded, tapping a book on the Timeline opened nothing for **43 of the 66 books**. Fixed here, with
a test. Readers have this fault until v257 is published.

**Automatic updates.** While presenting, the app holds a lock so that no update interrupts. If it looked twice at the moment the
presentation started, it took two locks and gave one back, and no new version could open until the app was closed or reloaded. Fixed here
(`js/offline.js`), with a test that fails on v255. The offline test had failed once in a full run at this step. The fault fits that failure,
but the failure itself did not come back in 12 tries, so I cannot say for certain that it was the cause.

## Automatic updates

The test publishes a newer version while the app is in use. In each case the app stayed on the same slide or lesson, showed no "Updating" screen, and
changed to the new version by itself afterwards:

- **Slides in the app's own window:** started, turned, closed with "Exit presentation". New test.
- **Teaching Mode** and **the Live Window** of the Presentation desk, live on a second window.
- After slides the presentation lock is given back, so the next version can open. A lesson that is open on the screen is still left alone until the reader changes page.

## Checks on the combined version

After the last corrections (`a2fb94f6`; only lesson and Timeline text changed): targeted tests 42 of 42 (unit, database, Timeline, lessons, presentation,
offline, automatic updates), 2 of 2 more for Back and Search, and the database built again: 474 of 474 files the same. First page 337 KB. Before them:

| Check | Result |
|---|---|
| Full Regression (`83242efe`), with offline use, automatic updates and updates from every older release | 81 of 82 passed. `first-use-browser` still expected the Layers list without the new switches. I corrected its list and it passes. No app file changed after this run |
| Slow devices and slow internet | 2 of 2 passed |
| Stress, with the ministry's own | 2 of 2 passed |
| Offline use, once more alone | passed |
| First page | 337 KB of the 340 KB limit (v256: 339 KB) |
| Loaded only when needed | The lesson, the Timeline people, and each language's file. English readers load no translation; a test checks it |
| Database built again from the start (schema v54) | 474 of 474 files the same as the app's |
| Pages with a second Back button | **0 of 143** (v255: 109 of 141) |
| Pages where Back keeps words, choices and place | 22 of 22 (v255: 17 of 22) |

New tests since the last report: the four switches, all 66 books before and after lessons, the translations, the date groups, the ministry's page button, and
the update after a slide presentation.

Speed on a computer slowed 6 times (middle of four runs, v256 and v257 side by side):

| | v256 | v257 |
|---|---|---|
| Open the Timeline again | 327 ms | 311 ms |
| Open a popup | 320 ms | 349 ms |
| Timeline to a lesson | 391 ms | 408 ms |
| Timeline to About | 434 ms | 617 ms (runs from 427 to 675 ms) |

**Leaving the Timeline and opening a popup are a little slower than in v256.** The figure for About moved a lot between runs; a single earlier run gave 406 and 471 ms.
The speed tests of the app, with their limits, pass.

**Not checked:** real phones, tablets and old computers (only simulated), Safari and Firefox, a screen reader, a real projector, and the
Tagalog and Cebuano by a native reader.

## After approval

Merge the branch, publish, and look at the live site on a device that had v256. Add `v257` to the list of released versions at the next release. v256 is already in that list.
