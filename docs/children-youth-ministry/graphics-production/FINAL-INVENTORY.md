# Ministry artwork: final inventory

2026-12-29, branch `claude/ministry-artwork-integration`. Nothing is merged or published. The public site is v245.

## 1. Artwork
| Group | Number | Lesson page size | Projector size | Status |
| --- | ---: | ---: | ---: | --- |
| Lesson and activity pictures | 108 | 5.75 MB | 12.20 MB | Approved |
| "Who Am I?" portraits | 19 | 0.50 MB | 1.01 MB | Approved |
| Picture cards for games | 43 | 0.69 MB | 1.84 MB | Approved |
| Coloring sheets | 33 | 1.76 MB | - | Approved |
| **Pictures together** | **203** | | | |
| Backgrounds | 47 | 1.52 MB | - | Approved, kept for later pictures; not in a download |
| F08, F10, F12 | 3 | | | Approved earlier, unchanged |

**Waiting for the owner's final approval. The app does not use them:**
| Artwork | Look at |
| --- | --- |
| Corrected T26, J13, T28, and the coloring sheets of T26 and J13 | `corrections/before-after.jpg` |
| New F11 and R12 | `sheets/f11-r12-for-approval.jpg` |
| Morning, sunset, night, rain and lamplight | `sheets/lights-for-approval.jpg` |
| Lamplight in all 11 rooms | `sheets/lamplight-for-approval.jpg` |

The app shows the approved T26, J13 and T28 until the corrected ones are approved. The projector files are kept in the project and are not in a
download. Older library parts (poses, props, plans) that are still drafts are also in the registry; the app uses none of them.

## 2. Approval records
- `approvals.csv`: 420 rows, one for each approved file, with the date, the file's SHA-256 and the owner's note.
- An approved file cannot be changed by accident: `engine/approval.py` stops, and a test compares every file with its record.
- `tools/fot_art_production_approval.sql` puts the same approvals into the registry.
- Tagalog and Cebuano picture descriptions wait for the native-language review. Until then the app uses the English ones.

## 3. Lamplight and light layers
- Windows and doorways are dark; the room is warm, brightest near the lamp. The stable has its own night picture. The palace hall has no window.
- Every light layer lies **behind** the people. A test keeps it so.
- 15 small files, 14,623 bytes together. No background picture was changed or added.

## 4. Sizes (`node tools/measure-ministry.mjs`)
| Package, all optional | Pictures branch: download / on the device | With the curriculum branch (trial) |
| --- | ---: | ---: |
| English lessons | 2.04 / 6.03 MB | 2.05 / 6.05 MB |
| Tagalog lessons | 2.15 / 7.02 MB | 2.16 / 7.05 MB |
| Cebuano lessons | 2.20 / 7.18 MB | 2.21 / 7.20 MB |
| Artwork, one for all languages | 7.20 / 7.29 MB | 7.20 / 7.30 MB |
| Coloring sheets, one for all languages | 1.79 / 1.87 MB | 1.79 / 1.88 MB |
| Everything, English | 10.97 / 15.00 MB | 10.98 / 15.02 MB |
| Everything, three languages | 15.21 / 28.84 MB | 15.23 / 28.89 MB |

Start of the app: **339 KB of 340 KB**. Text is measured with gzip; the real server was not measured.

## 5. Tests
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
