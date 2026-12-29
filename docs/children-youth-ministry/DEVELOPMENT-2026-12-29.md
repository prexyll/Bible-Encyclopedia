# Continued development, 2026-12-29 (review branch only)

Nothing was merged, published or deployed. The public site stays on v245.

## 1. Quizzes and activities
- All 1,468 English questions were read. In 918 lesson files, **more than 2,900 wrong choices** that were silly or too easy were replaced, in
  English, Tagalog and Cebuano. Right answers, questions, IDs and references did not change. Ten activity-bank questions, one
  "Who am I?" clue and one word meaning were improved too. No question has two equal choices.
- **The new Tagalog and Cebuano words are drafts.** They belong to the owner's review in batches of 12.
- "Faraon" is now spelled as in the Bugna Bible in the Cebuano lessons (three files had "Paraon").

| Fault found in the activities | Now |
| --- | --- |
| "Easy to hard" and "Challenge" could ask the same question twice | Every question once |
| "Where is it written?" could offer a second reference that holds the same verse | Only one right answer |
| Quiz board with two teams: the page named the wrong team | One turn, shown once |
| Bingo and word search with two teams: every point went to team 1 | The turn passes after each find |
| Quiz board with a timer: the time of one question ended the whole game | The time is for one question |
| Names could be written small ("jesus") beside a missing word | Names keep their capital |
| Ages 3–6 were asked for Bible references in the quiz board and the challenge | They fill in a missing word |
| "Before and after" could ask about the same book twice | Every book once |
| "Find the Wrong Word" for one lesson had nothing to play | It uses the lesson's Bible reading |

`tests/children-games-browser.mjs` plays every activity in the three ages and languages, with one and two teams: a point only for a
right answer, turns, starting again from nothing, time running out, no question twice, never a single choice.

## 2. Offline downloads: small, chosen, resumable
Nothing of the ministry comes by itself. The first page is 339 KB (limit 340).

| Saved | Download (compressed) | On the device |
| --- | --- | --- |
| English, ages 3–6 / 7–12 / 13–18 | 1.4 / 1.5 / 1.7 MB | 4.5 / 4.8 / 5.1 MB |
| English, all ages | 2.0 MB | 6.0 MB |
| Tagalog, one age / all | 1.4–1.7 / 2.2 MB | 5.2–6.0 / 7.0 MB |
| Cebuano, one age / all | 1.5–1.8 / 2.2 MB | 5.3–6.1 / 7.2 MB |
| Pictures (now approved: 3) | 0.25 MB | 0.31 MB |

Between 1.2 and 1.4 MB of each download is Bible books. Someone who has the app's own offline library has them already.
Sizes are the sum of the files, each compressed as a web server sends it; request headers are not counted.

- The page has a tick box for each age group, with its size. Program files, pictures and Bible books are kept once for all packs.
- An interrupted download goes on where it stopped, also after the app was closed. Until it is whole, the earlier version stays.
- An update downloads only the files that changed. The test changes one lesson and counts one lesson file downloaded.
- Files are checked and stored one by one (before: all held in memory first). The test runs with 128 MB of JavaScript memory.
- A saved lesson is read from the device also with internet, and no longer stored a second time.
- Removing works without internet.

## 3. Bible text
| Verse | Compared with | Result |
| --- | --- | --- |
| Colossians 3:17 and 3:23, KJV | Three separate digital copies of the King James text | All read "whatsoever". "what soever" was a spacing error. Confirmed |
| John 6:9, Cebuano Bugna | The CCEL edition, which our text was made from | **The published source itself has the words run together**: "Mayusadinhikabatangalalakenga adunay". Our correction puts in spaces only; every letter is the same |

For John 6:9 no printed 1917 page was seen. The words are certain from the text itself: each one is found elsewhere in the same
Bible, and "bata nga lalake" 22 times. The correction still waits for the owner's yes.

The whole KJV was compared with two of those copies. **Not changed, for the owner to decide:** the same kind of space in
Acts 4:16, 4:20, 5:39; 1 Timothy 2:7, 5:25, 6:12; 2 Timothy 1:11, 2:9, 2:13; Hebrews 6:17, 9:5 ("can not", "where unto",
"where in"). **Checked and corrected later: [FINAL-PREPARATION.md](FINAL-PREPARATION.md).** The other differences are hyphens in names and two old spellings.

## 4. Release protection
See [PUBLIC-RELEASE.md](PUBLIC-RELEASE.md). A package made today has 583 files, 60 MB, and nothing of the ministry.

## 5. Artwork branch
Later and complete: [INTEGRATION-PROCEDURE.md](INTEGRATION-PROCEDURE.md). Not touched. On a trial join (nothing kept) with `b3c44aa`, seven files need a hand: `games.js`, `games-more.js`, `pack.js` (a comment),
`tests/test-areas.mjs`, `tools/fot_children.py`, and two generated lists that are only made again.

## Tests
All on commit `e9bb1c3`; after it only this report changed.

| Test | Result |
| --- | --- |
| Full regression | **68 of 68 passed**, 26 min 29 s |
| Slow devices and slow internet (`lowend`) | 2 of 2 passed. 42 pages (6 of the ministry) and 6 activities, on a processor 4 and 6 times slower and with 128 MB of memory; the slowest page took 0.8 s |
| Stress test (`stress`), seed 175829 | 1 of 1 passed. It visits no ministry page |
| Slides of all 335 lessons with the new choices, 1024 × 640, three languages | None too tall; smallest letters 25 pixels |
| Compared with `be292a6` | 1,005 lesson files and 4,404 questions, as before; every question, right answer and explanation is the same |

The first regression run found one fault made by this work: "Where is it written?" for one lesson had a single choice. It was corrected,
a test was added, and the whole regression was run again.

## Still open
- Someone responsible for child protection reads the Real Life lessons and the safeguarding reports.
- Emergency numbers and reporting rules for the church's country. The lessons give none.
- Tagalog and Cebuano: the owner's review in batches of 12, now also the new quiz choices and button words.
- The owner's approval of the lessons, the activities and the Bible corrections.
- Real phones, a projector, a printer and Windows. All tests ran in a cloud computer.
- How the public package is published.
