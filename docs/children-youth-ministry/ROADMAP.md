# Children and Youth Ministry: what remains after v256

Written on 2026-12-30, after v256 (`865d6137`) was approved by the owner, merged into `main` and published. Remove a line only when it is done
and checked. "Owner" means that nobody else may mark it as done.

## Reviews that are outstanding
| # | What remains | Who |
| --- | --- | --- |
| 1 | **Child protection:** a responsible person reads the Real Life lessons and both reports (`content-review/children-youth-safeguarding.md`, `children-youth-review.md`). Not approved | Owner |
| 2 | **Local emergency guidance:** which numbers and reporting rules apply where the church is. The lessons give none. Not approved | Owner |
| 3 | **Doctrine and lessons:** the lessons and the activity content are drafts. They are public with the note "Draft — awaiting the owner's approval. Not for class use yet." | Owner |
| 4 | **Tagalog and Cebuano:** native-language review of all lessons and words, in the owner's batches of 12. New in v256: the instructions of the 46 activities and of the printed sheets ([GAME-INSTRUCTIONS.md](GAME-INSTRUCTIONS.md)) and "Choose a lesson" | Owner, native readers |
| 5 | **Small things and movement in lessons for ages 3–6:** F09 bead, F10 small stone, J11 seeds and stones, J19 coins, T01 stone, J09 running and water | Owner |

## Printed sheets
| # | What remains |
| --- | --- |
| 6 | **Worksheet samples** LE-F09, BA-F09 and RT-F09 wait for the owner's decision: branch `claude/ministry-worksheet-samples` (`db6dd8a5`). Not merged |
| 7 | **Activity sheet, ages 3–6:** some gospel cards are too advanced ("A new believer asks how to be sure"): F04, F05, F07, F08, F09, F15 |
| 8 | **Activity sheet:** the leader's answers are printed on the same cards that learners may see; the secret message is the whole verse, and ages 3–6 have little room to write |
| 9 | **Bingo and crossword:** the leader's page with the answers comes in the same print job as the learners' pages |
| 10 | Two forms of one word can stand on one card, for example "Obeys" and "Obeyed" in BA-T05 |

## Lessons and activities
| # | What remains |
| --- | --- |
| 11 | Four quiz explanations have no Bible reference: BA-F01 question 3, BA-F10 question 3, LE-F04 question 1, RT-F13 question 5 |
| 12 | Crossword on Easy has one puzzle, so teams solve it together. The instructions say so; a second puzzle would let two teams play |
| 13 | The ministry home and the lists of lessons carry no draft note. Every lesson, the activities and the teacher resources do. The same in v255 |
| 14 | Codex's 83 corrections are missing. Nothing here replaces them |
| 15 | More coloring drawings are made by hand later. The automatic converter is cancelled |

## Technical
| # | What remains |
| --- | --- |
| 16 | **First page: 339 KB of 340 KB.** Something must be moved out of it before anything is added |
| 17 | Not tried on real devices: an old phone, iPhone and Safari, Firefox, a printer, a projector with a second screen, Windows |
| 18 | The owner's SQLite master has not been moved to the ministry's version; only rebuilt test copies were used |
| 19 | At the next release add `v256: '865d613'` to `RELEASED` in `tests/update-browser.mjs` |
| 20 | Another session works on navigation, the Study arrangement, mobile popups, the Seven Feasts and the Bible timeline. That work must start from, or be brought up to, `865d6137` before it is released, with a new version number |

## v256 as published: what was checked on the public site
- `main` is `865d6137`; the site served v256 57 seconds after the push. All 2,200 app files are the same, byte for byte, as in that commit.
- A browser with the public v255 updated by itself in 4.7 seconds. Language, theme, ministry progress, the last lesson and a saved note were kept.
- Without internet after a restart: the main pages, a lesson, activities with How to Play, and the printed sheets. After "Save lessons" in a new browser also
  lessons that had never been opened.
- Before publishing: full regression 78 of 78, low-end 2 of 2, stress 2 of 2.
