# Children and Youth Ministry: completion checklist (v247, review branch)

"Tested" means automated tests in a browser or in the database. It does not mean a person has reviewed the words.
Every lesson and every piece of activity content is **draft**.

## Modules
| Module | What it holds | Built and tested | Still to do |
|---|---|---|---|
| Level 1: Foundations | 15 lessons × 3 ages, in EN, TL, CEB | Yes | Doctrinal and language review |
| Level 2: Old Testament Story | 41 × 3 ages × 3 languages | Yes | Doctrinal and language review |
| Level 3: Jesus and His Church | 36 × 3 ages × 3 languages | Yes | Doctrinal and language review |
| Level 4: Living and Hope | 13 × 3 ages × 3 languages | Yes | Doctrinal and language review |
| Real Life (youth) | 20 × 3 languages | Yes | Doctrinal, safeguarding and language review |
| Activities | 46 of 46 (32 for ages 3–6, which leaves out those that need reading) | Yes | Review of the new content |
| Teacher resources | 6 written guides | Yes | Review |
| Printables | Student, teacher, lesson plan, activity sheet, bingo, crossword, teaching cards, class record | Made and read by the tests | Try on a real printer |
| Classroom view | One idea on each screen | Yes | Try on a real projector |
| Presentation Control Center | A lesson is added to the service schedule as text slides | Yes: item added and slides built | Try live with a second screen |
| Progress | Taught marks, best scores, memory review, erase; this device only | Yes | No separate classes or pupils (no names are kept) |
| Offline pack | EN 6.0 MB, TL 7.0 MB, CEB 7.2 MB; pictures 0.3 MB | Yes | Try on a real phone with no signal |
| Pictures | F08, F10, F12 (approved) | Yes | Paused; nothing new made or switched on |

335 lesson versions (125 lessons; 105 for ages 3–6, 105 for 7–12, 125 for youth), 1,005 files. Every lesson page links
to its activities. Nothing needs a picture to work.

## Known limits
- One-card activities (bingo, crossword, word search, quiz show) show "Question 1 / 1".
- Team play is for two teams.
- Activities that need several words together (bingo, crossword, say it another way, doctrine matching) are offered for
  the age group, not for one lesson.
- The crossword, word search and bingo words are the 20 doctrine words.
- The lesson plan's minutes are shares of the lesson's time, not a tested timetable.
- Offline saving is offered on the web address only, not for a folder opened from disk.

## Reviews that remain
1. Owner: doctrine of all lessons, and of the new activity content in `content-review/children-youth/bank.json`
   (riddles, mysteries, who said it, places, family, kings, prophets, promise and fulfilment, journeys, facts,
   rightly dividing, giving an answer, doctrine words, teacher-led cards).
2. A native Tagalog speaker and a native Cebuano speaker: all lessons, activity content, button words and picture
   descriptions. Only automated checks were made: the same shape as English, exact Bible quotations, references that
   exist, no English sentences left, no article written twice.
3. Someone responsible for child protection: Real Life lessons on abuse, self-harm and suicide.
   A first check and corrections in 14 youth lessons: `content-review/children-youth-safeguarding.md` (2026-12-29).
   The wider review that followed, with what was and was not read: `content-review/children-youth-review.md`.

## Offline and performance
- First page: 339 KB of the 340 KB limit. No ministry file is loaded until the ministry is opened.
- Whole-app offline download: 16.9 MB compressed, about the same as v245.
- Low-end test, now with 6 ministry pages and 6 activities: processor 4× and 6× slower and 128 MB of memory; slowest page
  0.8 s, no crash or reload. Slow and lost internet and the stress test pass, but visit no ministry page.
- Review branch: 145 Python and 286 JavaScript tests pass. Full regression 64 of 65; the one failure (an old Study menu
  test, also failing on v245) is fixed and passes on its own.
- Production version (`tools/release_tree.py`): full regression 63 of 63, low-end 2 of 2, stress 1 of 1, including the
  updates from earlier releases.
- All 335 lesson activity pages open, each with 11 to 29 activities (one-time check, not a permanent test).
- Not measured: a real old phone, a real projector or printer, Windows.

## Before production
1. The reviews above, or the owner's decision to publish the drafts marked as drafts.
2. The owner tries it on their own devices.
3. A copy of the owner's SQLite master migrated to v52 and verified (not done; only rebuilt test masters were used).
4. The production commit from `tools/release_tree.py` (INTEGRATION.md), approved by the owner.
5. After publishing: a device with v245 must update by itself.
