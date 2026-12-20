# v99 restoration verification and performance

Approved baseline: `a167aecc82943155b3c226380569873f5ce9cb19` (v87).
Branch: `codex/theme-and-prophecy-upgrade`. Local verification: 2026-12-20.

## Functional and preservation results

- Untouched approved v87 suite: **32 passed, 0 failed**.
- Restored application suite: **37 passed, 0 failed**, including all unchanged v87 tests, theme/default/persistence/contrast checks, personal-feature removal checks, Back integration and exact baseline preservation.
- `db/`, `data/`, all illustrations/scenes and all original application modules except the three personal-feature removals plus navigation match v87. Specifically, `js/timeline.js` and `js/prophecy.js` are unchanged from the approved commit.
- All 285 theology lessons, 50 prophecy drawings, all Scripture data and Hebrew/Greek word studies remain unchanged.
- Rendered chart SVG matches v87 at 1440×1000 desktop, 390×844 portrait phone and 844×390 landscape phone: curves, endpoint dots/arrows, names and text paths, row positions/heights, original checkboxes and typography. Tests compare full-view, pan, zoom, true-year/even-era modes, layer toggle and selected connection states. All 50 desktop connections and three representative selections on each phone orientation are checked.
- Five themes, saved choice, language switching, drawing navigation and Back navigation pass. My Notes/Bookmarks navigation, controls and functionality are absent.
- Relative asset requests have no failures. Direct `index.html`/`file://` opening works. Theme switching works when storage is blocked.
- A warmed service-worker cache supports offline timeline, themes and the opened Bible chapter with KJV+ Strong's. KJV, Tagalog and Cebuano chapter files are warmed before the offline check. As in v87, unvisited Bible books are not promised offline availability.

## Performance measurements

Three alternating local trials per version/profile, using Chrome **159.0.8154.108** with reduced motion and direct local file loading. Phone results use a 390×844 viewport and sixfold CPU throttling; this simulates a slower CPU and is not a physical phone test. Browser screenshot checks run separately. Medians below are milliseconds; navigation measurements include rendering frames. Individual trial results are in `performance-results.json` in the verification deliverables.

| Measurement | v87 desktop | Restored desktop | v87 phone 6× CPU | Restored phone 6× CPU |
|---|---:|---:|---:|---:|
| Initial timeline load | 267.0 | 237.8 | 1307.0 | 1581.2 |
| Lesson navigation | 54.0 | 58.9 | 260.4 | 253.7 |
| Bible navigation | 11.9 | 10.8 | 87.7 | 67.3 |
| Timeline navigation | 39.5 | 46.6 | 285.8 | 304.3 |
| Pan | 22.5 | 22.2 | 140.9 | 124.0 |
| Zoom | 20.9 | 24.6 | 156.9 | 120.4 |
| Open a connection | 47.9 | 44.0 | 238.4 | 220.2 |
| Main-thread work for complete workload | 1422.5 | 1416.6 | 9090.6 | 7997.3 |

The restored browsing workload is comparable to v87. The desktop task total is essentially unchanged; the simulated phone task total is lower in these samples. Initial simulated-phone loading is higher (about 1.58s versus 1.31s), so these measurements do not claim every operation is faster. OS caching, local checkout paths and background activity can affect load measurements. Owner testing on the home PC remains the final hardware check.

Theme switching, measured separately with forced style resolution, averages approximately 8.2ms per switch on desktop and 74.3ms under sixfold CPU throttling (median of trial averages). There is no theme-triggered prophecy redraw in the theme code.

Retained JavaScript heap is approximately 7.40/7.41 MiB for v87/restored on desktop and 7.42/7.43 MiB under the phone profile. The restored page has 30 additional DOM nodes and five additional event listeners for the theme picker. Listener counts are 43→53 for v87 and 48→58 for restored during the same initial-to-selected-panel workload; final counts repeat across all three trials. This comparison is not a general proof of zero memory leaks. Experimental connection renderers/listeners are removed, and the prophecy runtime is exactly v87. No browser exceptions occurred during the benchmark.

## Reproduction and review

See THEME_PROPHECY_DEVELOPMENT.md for commands and prerequisites. `tests/browser.mjs` writes screenshots and `browser-results.json`; `tests/performance.mjs` writes raw trials and summary JSON. CI repeats the checks and uploads the results. Development test tooling is isolated from the static application. No backend, mandatory launcher or application dependency is introduced.

Desktop and phone screenshots include all five themes, original v87 comparisons, selected connections, drawings, lesson headers and offline examples. Owner approval is still required before merging this review branch into main.
