# Visual development: final report (22 December 2026)

Branch `claude/fot-visual-audit`, built on v190 (`25317de`). App version v191. Nothing is merged or deployed.

## What was done

- **77 teaching drawings**, with 543 Bible references checked. 55 lessons and 108 theology lessons link to them. All are listed under Bible drawings in the Study menu.
- **Diagrams and lesson tables** now show in Teaching Mode, Presentation Mode, Preview and Live Output.
- **SQLite schema v27** holds the drawings and the map corrections. The export matches the app files (454 files, 0 differences).
- **Maps:** every place is labelled, modern names can be switched off, colours follow the theme, and Paul's second and third journeys include their missing stops. Egypt (Memphis) and Mount Moriah are now marked "likely".

## Scripture and history checks

- Every reference was checked to exist, and each drawing's words were read against the KJV text. The verses were read in shortened form, so this is not a full theological review.
- Two errors were found and fixed: a wrong row in "The Temptation of Jesus", and an identification of James that 1 Corinthians 15:7 does not state.
- Disputed or interpretive drawings carry a label saying so.

## Test results

| Check | Result |
| --- | --- |
| JavaScript tests | 183 pass, 0 fail |
| Python tests | 60 of 61; one file cannot load because `pypdf` is not installed here |
| Chrome browser tests from `file://` | 5 of 5 pass |
| Playwright browser suites | **Not run** (Playwright is not installed) |
| Map labels at phone width | all 57 Bible and 199 history maps label every place |
| Slides, Teaching, Preview, themes, phone | checked on samples in the built-in browser; no clipping found |

The opening of a live window from the Control Center with a drawing on it was not tried by hand. The Live page itself was checked with a drawing.

## Speed and size

| Measure | v190 | Now |
| --- | --- | --- |
| First page (limit 340 KB) | 314 KB | 316 KB |
| First page ready (median of 5, this PC) | 125 ms | 123 ms |
| Open a map | 34 ms | 39 ms |
| Memory after first page | 10.7 MB | 10.7 MB |

Drawings load only when needed: about 30 KB compressed (data 20 KB, code 10 KB). Drawing all 77 takes about 30 ms.

## Screenshots

In this folder: `before-*.jpg` and `after-*.jpg`. Before this work, diagrams did not appear on slides at all, so the drawing screenshots are "after" only.

## Left out, and why

- No single combined Bible Atlas (your decision). The atlas styling is limited to theme colours and labels.
- Galatia and Phrygia (Acts 18:23) are regions with no single point, so no stop was added for them.
- Some drawings' tables are English only, as the lesson tables are.

## For you to review

1. The interpretive drawings (dispensations, Rapture timeline, Satan's fall, baptist distinctives).
2. The drawings of the Tabernacle, ark and armour: they are simple teaching pictures, not reconstructions.
3. Projector test on your own screens.
