# Ministry artwork: final inventory

2026-12-29, branch `claude/ministry-final-integration`, v251. Nothing is merged or published. The public site is v245.

## 1. Artwork
| Group | Number | Lesson page size | Projector size | Status |
| --- | ---: | ---: | ---: | --- |
| Lesson and activity pictures | 110 | 5.89 MB | 12.45 MB | Approved; T26, J13 and T28 are the corrected ones; F11 and R12 are new |
| "Who Am I?" portraits | 19 | 0.50 MB | 1.01 MB | Approved |
| Picture cards for games | 43 | 0.69 MB | 1.84 MB | Approved |
| Coloring sheets | 33 | 1.81 MB | - | Approved; T26 and J13 are the corrected ones |
| **Pictures together** | **205** | | | |
| Backgrounds | 47 | 1.52 MB | - | Approved, kept for later pictures; not in a download |
| Light layers (morning, sunset, night, rain, lamplight in 11 rooms) | 15 | 0.01 MB | same file | Approved, ready for later pictures; no lesson uses them yet, so they are not in a download |
| F08, F10, F12 | 3 | | | Approved earlier, unchanged |

**The owner approved the final gallery (14 images) on 2026-12-29, as they are.** The small imperfections seen there are accepted. No artwork
waits any more. The files before the correction are in the git history only; their hashes are no longer accepted.

The projector files are kept in the project and are not in a
download. Older library parts (poses, props, plans) that are still drafts are also in the registry; the app uses none of them.

## 2. Approval records
- `approvals.csv`: 439 rows (267 pictures, backgrounds and light layers), one for each approved file, with the date, the file's SHA-256 and the owner's note.
- An approved file cannot be changed by accident: `engine/approval.py` stops, and a test compares every file with its record.
- `tools/fot_art_production_approval.sql` puts the same approvals into the registry.
- Tagalog and Cebuano picture descriptions wait for the native-language review. Until then the app uses the English ones.

## 3. Lamplight and light layers
- Windows and doorways are dark; the room is warm, brightest near the lamp. The stable has its own night picture. The palace hall has no window.
- Every light layer lies **behind** the people. A test keeps it so.
- 15 small files, 14,623 bytes together. No background picture was changed or added.

## 4. Sizes (`node tools/measure-ministry.mjs`)
| Package, all optional | Pictures branch before: download / on the device | Now, v251 |
| --- | ---: | ---: |
| English lessons | 2.04 / 6.03 MB | 2.05 / 6.05 MB |
| Tagalog lessons | 2.15 / 7.02 MB | 2.16 / 7.05 MB |
| Cebuano lessons | 2.20 / 7.18 MB | 2.21 / 7.20 MB |
| Artwork, one for all languages | 7.20 / 7.29 MB | 7.33 / 7.44 MB |
| Coloring sheets, one for all languages | 1.79 / 1.87 MB | 1.84 / 1.93 MB |
| Everything, English | 10.97 / 15.00 MB | 11.17 / 15.21 MB |
| Everything, three languages | 15.21 / 28.84 MB | 15.42 / 29.08 MB |

Start of the app: **339 KB of 340 KB**. Text is measured with gzip; the real server was not measured.

## 5. Tests
The tests of v251 are in [COMBINED-REPORT.md](../COMBINED-REPORT.md). The table below is the earlier pictures branch.

Chromium in Claude's cloud computer.

| Check | Result |
| --- | --- |
| Full regression (units, database, 61 browser tests, speed, automatic updates, update history) | 66 of 67; the one failure is explained below |
| Old devices and slow internet / Stress | Pass, 2 of 2 / 1 of 1 |
| Trial combination with curriculum `d8b3a6b`: unit, Python and database tests, 11 browser tests | All pass |

**The failure:** `home-browser` (front page, "Continue where you stopped"). It was a fault of the test, not of the app. On a busy computer the
app's letters came late and moved the text by 3 pixels; the test had measured before that. The reader still saw the same verses. The test
now waits for the letters; its limit is the same. With a pause at that moment the old test failed 3 of 3 times and the new one passed 3 of 3.
The full regression was not repeated after this change to one test; that test was run again and passes.

**Not tested:** a real old phone, a real projector, a printer, Safari and Firefox.

Joining with the curriculum: [INTEGRATION-HANDOVER.md](INTEGRATION-HANDOVER.md). Earlier step: [FINAL-IMPROVEMENTS.md](FINAL-IMPROVEMENTS.md).
