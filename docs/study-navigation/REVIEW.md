# v257 for review: navigation, Study page, popups, Seven Feasts, Timeline

Branch `claude/study-navigation-improvements`, made from `main` at v255. **Not merged, not published.** The v256 session and
its files were not touched. The ministry design is unchanged and no automatic coloring converter was added.

## To decide

1. **Timeline rows.** A new reader now starts with six rows, not four: "Prophets and servants" and "Kings and rulers" are
   on from the start. Readers can switch each off under Layers.
2. **Dates.** The years of 122 people follow the dates already on the Timeline, or common dates, and each one says how it is known. Please
   read `content-review/timeline-people/PEOPLE.txt`.
3. **The lesson.** Please read `content-review/seven-feasts/LESSON.md`, above all Part 5 (plainly stated and typology).
4. **Tagalog and Cebuano.** The new labels need a native reader. The lesson and the texts about each person are in English only.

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
the Timeline's "All time" and Reset. One "Back" inside Children and Youth Ministry is also still there: ministry files are left to the v256 work.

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

![The lesson on a phone](pictures/feasts-phone.png)

## 5 and 6. Timeline: books, prophets, kings, icons

- Four icons: flag (event), person with staff (prophet or servant), open book (Bible book), crown (king or ruler). The legend ("?") explains them
  in three languages.
- 127 people: 59 prophets and servants, 68 kings and rulers. A coloured line under each name shows the years, so people of the same time are seen
  together.
- Tap a name: years, how they are known, kings and others of that time, books, events and verses. Tap an empty year to see who lived then.
- Dashed frame: the date is disputed. Five records have **no date** and say so: Job, Joel, Obadiah, "the other apostles", and the Pharaohs of
  Genesis and Exodus.
- The rows stand under the Bible row, so the reader scrolls down to them. The icons make names wider, so some books and events sit on another line than before.
- One thing to know: the book row shows Joel "✎ 830 BC" (approved earlier), while the prophet Joel has "No date given".

![Timeline, before and now](pictures/compare-timeline-top.png)
![Prophets and kings](pictures/timeline-people-computer.png)
![One person](pictures/person-white.png)
![On a phone](pictures/timeline-people-phone.png)
![The legend](pictures/legend-phone.png)

## Two faults found in the released version

**Books on the Timeline.** On v255, once the later lessons (103 to 129) had loaded, tapping a book on the Timeline opened nothing for **43 of the 66 books**. Fixed here, with
a test. If v256 is published first, readers keep this fault until v257.

**Automatic updates.** While presenting, the app holds a lock so that no update interrupts. If it looked twice at the moment the
presentation started, it took two locks and gave one back, and no new version could open until the app was closed or reloaded. Fixed here
(`js/offline.js`), with a test that fails on v255. The offline test had failed once in a full run at this step. The fault fits that failure,
but the failure itself did not come back in 12 tries, so I cannot say for certain that it was the cause.

## Checks

| Check | Result |
|---|---|
| Full Regression, unchanged v255 | 76 of 76 passed |
| Full Regression, v257 (`f07d9398`), with updates from older releases and offline use | **78 of 78 passed** |
| Slow devices and slow internet | 2 of 2 passed |
| Stress | 2 of 2 passed |
| First page | 337 KB of the 340 KB limit (v255: 339.3 KB) |
| Database built again from the start (schema v54) | 470 of 470 files the same as the app's |
| Pages with a second Back button | 1 of 143 (v255: 109 of 141). The one left is in the ministry |
| Pages where Back keeps words, choices and place | 22 of 22 (v255: 17 of 22) |
| The approved Timeline without the new rows and icons | same as v255, three screen sizes, five themes |

New tests, each failing on v255: the 43 books, Back keeping the reader's choices, and the presentation lock.

Speed on a computer slowed 6 times (middle of six runs, both versions side by side):

| | v255 | v257 |
|---|---|---|
| Open the Timeline again | 321 ms | 332 ms |
| Open a popup | 334 ms | 374 ms |
| Timeline to About | 431 ms | 465 ms |
| Timeline to a lesson | 333 ms | 407 ms |

**v257 is a little slower here**, by less than a tenth of a second. Part comes from the new icons; I have not found all of it. The prophets and
kings load just after the chart is seen, and are drawn only when the reader comes near them.

**Not checked:** real phones, tablets and old computers (only simulated), Safari and Firefox, a screen reader, and the
Tagalog and Cebuano by a native reader.

## After v256 is published

Join its changes here, keep the higher version number, build the offline lists again and test the combined version before any release.
