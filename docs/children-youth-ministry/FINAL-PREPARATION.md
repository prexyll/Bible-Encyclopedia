# Final preparation of the ministry (2026-12-29)

Branch `claude/ministry-safeguarding-review`. Nothing was merged or published; the public site is v245.

## 1. The eleven KJV verses
Each was read in five separate digital copies of the King James text (scrollmapper, thiagobodruk, farskipper 1769, eBible OSIS, CCEL).
**All five have one word in every one of them**, with the same letters. Only the space was taken out.

| Verse | Was | Is |
| --- | --- | --- |
| Acts 4:16, 4:20, 5:39; 1 Timothy 5:25; 2 Timothy 2:13; Hebrews 9:5 | can not | cannot |
| 1 Timothy 2:7, 6:12; 2 Timothy 1:11 | where unto | whereunto |
| 2 Timothy 2:9; Hebrews 6:17 | where in | wherein |

Isaiah 38:18, "death can not celebrate thee", **stays**: all copies have two words there. Lesson BA-J26 quotes Acts 4:20 and was corrected
with it. No printed book was seen.

## 2. Size
Start of the app: 339 KB of 340 KB. The ministry is still not in it, and nothing downloads by itself. Lessons are saved for each age group.

## 3–4. Joining the pictures
[INTEGRATION-PROCEDURE.md](INTEGRATION-PROCEDURE.md). Eight shared files, not seven.

## 5–6. Public package
[PUBLIC-RELEASE.md](PUBLIC-RELEASE.md). The tool now reads the artwork approval records. With nothing approved the package has no ministry.
Tried on the joined files as if all English lessons were approved: exactly the 206 approved pictures went in (203 and F08, F10, F12),
and no draft, translation, review picture or development file.

## 7. Stress test
`tests/ministry-stress.mjs` (see TESTING.md). It found two faults, both repaired:
- Tapping an age group before the download sizes were shown was a page error.
- An empty storage could stay behind after an unfinished download.

## 8. SQLite master
[DATABASE-UPDATE.md](DATABASE-UPDATE.md). Tried on a stand-in made from the app, **not on the owner's master**.

## 9. The owner's own test
[LOCAL-TESTING.md](LOCAL-TESTING.md).

## Tests
On commit `d8b3a6b1`; after it only these guides changed. The joined files were tried in a separate folder and not pushed.

| Test | This branch | Joined with the pictures |
| --- | --- | --- |
| Full regression | **68 of 68 passed**, 27 min 41 s | 69 of 70; the one was repaired and passed again ([details](INTEGRATION-PROCEDURE.md)) |
| Slow devices and slow internet | 2 of 2 passed | 2 of 2 passed |
| Stress tests, the new ministry one included | 2 of 2 passed | 2 of 2 passed |
| Start of the app | 339 KB of 340 KB | 339 KB of 340 KB |

## Still open
- A person responsible for child protection reads the Real Life lessons and the safeguarding reports.
- The owner decides about emergency numbers and reporting rules for the church's country.
- Tagalog and Cebuano: the owner's review in batches of 12. No translation is approved.
- Pictures: nothing waits. The owner approved T26, J13, T28, F11, R12 and the light layers on 2026-12-29 (v251; with them 208 pictures go in).
- Real devices, a real projector and a printer were not tried. Safari and Firefox were not tried.
- The GitHub repository is public, so the drafts can be read there.
