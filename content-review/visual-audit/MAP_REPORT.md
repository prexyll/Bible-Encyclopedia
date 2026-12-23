# Bible map atlas: report (23 December 2026)

Branch `claude/fot-visual-audit`, app version v192. Not merged or deployed. Corrections and evidence: `MAP_CORRECTIONS.md`.

## What changed

- Real coastlines, lakes and the Nile, Jordan, Tigris and Euphrates, with height shading (finer in the Holy Land and Sinai).
- Bible names first, with optional modern names. Modern countries say "(today)" and are hidden on phones.
- Region names, solid or dashed route lines, a key, a full-screen button, and larger labels in Teaching Mode.
- "Also suggested" sites for the Red Sea crossing and Mount Sinai.
- Each event links to up to three lessons that quote its verses, where any do.
- All 57 events are kept. Every place is labelled at phone width on all 57 Bible maps and 199 history maps.

## File sizes

The development source data is about 41 MB, in the ignored folder `work/geo/`. It is not committed or deployed.

| Shipped file | Raw | Compressed | Loads |
| --- | --- | --- | --- |
| `data/atlas.js` (coast, rivers, lakes) | 63 KB | 30 KB | when a map opens |
| `data/atlas-hills.js` (wide-view heights) | 27 KB | 12 KB | when a wide view shows |
| `data/atlas-holy.js` (Holy Land heights) | 18 KB | 8 KB | when a close view shows |
| `js/atlas.js` (styling and names) | 9 KB | 4 KB | when a map opens |

First page: 316 KB of 340 KB, the same as before this map work.

## Speed, compared with v190

Headless Chrome on this PC. Phone rows use a 390 or 844 pixel screen with the processor slowed four times; this is a simulation, not a real phone. Frame times are averages over six maps, three runs, median.

| Screen | Version | Open a map | Pan | Zoom | Slowest 5% of frames (pan / zoom) | Memory |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop | v190 | 47 ms | 71 fps | 143 fps | 7 / 7 ms | 9.5 MB |
| Desktop | new | 74 ms | 142 fps | 144 fps | 7 / 7 ms | 12.1 MB |
| Phone portrait | v190 | 262 ms | 130 fps | 122 fps | 14 / 14 ms | 9.5 MB |
| Phone portrait | new | 330 ms | 110 fps | 100 fps | 14 / 14 ms | 12.1 MB |
| Phone sideways | v190 | 274 ms | 127 fps | 115 fps | 14 / 14 ms | 10.7 MB |
| Phone sideways | new | 344 ms | 107 fps | 98 fps | 14 / 21 ms | 11.3 MB |

- Both targets (about 60 fps desktop, at least 30 fps on a modest phone) are met in this simulation.
- Opening a map is slower: about 25 ms on desktop and about 70 ms on the slowed phone.
- Zoom on the slowed phone is about 20% lower in frame rate.
- The desktop v190 pan average is pulled down by a few stalls; its usual frames are as fast as the new ones.
- Desktop opening time varied between runs (v190 47 to 95 ms).
- Memory is the JavaScript heap only; it does not count drawing memory.

## Tests

| Check | Result |
| --- | --- |
| JavaScript tests | 185 pass, 0 fail |
| Python tests | 60 of 61; one file cannot load because `pypdf` is not installed |
| Chrome browser tests from `file://` | 5 of 5 pass |
| SQLite export against app files | 457 files, 0 differences |
| Offline with the service worker, server stopped | map, heights and labels load |
| Five themes, full screen, Teaching Mode | checked |
| Playwright browser suites | not run (not installed) |

Presentation Mode does not show the interactive map, as before. No real phone or projector was used.

## Data and credits

- Natural Earth 1:10m (public domain).
- Terrain Tiles on AWS (from SRTM, GMTED2010 and ETOPO1).
- OpenBible.info Bible Geocoding Data (CC-BY), for place checks and the other suggested sites.

To rebuild the drawing: put the source files in `work/geo/` and run `python -I tools/fot_map_geo.py work/geo data/atlas.js`.

The v26 SQLite master used here is the recovered copy, `C:\Projects\Bible-Encyclopedia-Backups\v26-recovered-2026-12-23.sqlite`, because the `rightly-divided` worktree that held the original no longer exists. It passed the integrity check.

Screenshots: `atlas/before-*.jpg` (v190) and `atlas/after-*.jpg`.

## For owner review

1. The certainty changes (baptism place, Cana, Moab) and the Assyria route.
2. Whether the slower opening on phones is acceptable.
3. A test on a real phone.

---

# Completion report: whole-Bible map audit (v194)

Branch `claude/fot-visual-audit`. Not merged or deployed. The part above is the earlier v192 report.

| # | Item | Result |
| --- | --- | --- |
| 1 | Books and chapters reviewed | 66 books, 1,189 chapters. 277 are cited by a map; 588 name a place but are not cited; 324 name no place. See `AUDIT_LEDGER.md` and `CHAPTER_LEDGER.csv` |
| 2 | Existing events verified | All 57 kept with the same numbers. 7 corrected (below) |
| 3, 4 | Missing events found and added | 100 events added; 157 in all, plus the 40-year journey in 7 parts |
| 5 | Locations corrected | Red Sea shore points, the start of the Sinai leg, Jericho starting from Gilgal |
| 6 | Routes corrected | 7 events: Exodus, Sinai, the wilderness, Jericho, Jonah, Saul meets Christ, the voyage to Rome |
| 7 | Uncertain places | Marked on the map as likely or disputed. 22 of the 42 camps of Numbers 33 have no accepted site and are listed without a position |
| 8 | Scripture references | 203 references on the 98 study events checked to be real book, chapter and verse |
| 9 | Speed | Below |
| 10 | Open questions | `AUDIT_LEDGER.md`, "Left off the maps, or unresolved" |
| 11 | Commit | Given in the hand-over message |

**Limit of the review.** The chapter review used a place-name index for every chapter plus editorial judgement. It was not a verse-by-verse reading.

## Speed: v190, v192 and v194

Headless Chrome on this PC; phone rows slow the processor four times. No real phone was used.

| Screen | Version | Open a map | Pan | Zoom |
| --- | --- | --- | --- | --- |
| Desktop | v190 | 82 ms | 71 fps | 78 fps |
| Desktop | v192 | 76 ms | 144 fps | 143 fps |
| Desktop | v194 | 85 ms | 144 fps | 143 fps |
| Phone upright | v190 | 269 ms | 123 fps | 121 fps |
| Phone upright | v192 | 313 ms | 106 fps | 96 fps |
| Phone upright | v194 | 265 ms | 121 fps | 113 fps |
| Phone sideways | v190 | 284 ms | 125 fps | 83 fps |
| Phone sideways | v192 | 361 ms | 103 fps | 94 fps |
| Phone sideways | v194 | 398 ms | 117 fps | 109 fps |

Opening on a sideways phone varied a lot between runs (v194 398 and 539 ms), so it may be slower than v190 there.

## Tests

| Check | Result |
| --- | --- |
| JavaScript tests | 192 pass, 0 fail |
| Python tests | 60 of 61; one file cannot load because `pypdf` is not installed |
| Chrome browser tests from `file://` | 5 of 5 pass |
| SQLite export against app files | 459 files, 0 differences |
| SQLite master | `C:\Projects\Bible-Encyclopedia-Backups\v28-angels-2026-12-23.sqlite` |
| Playwright browser suites | not run (not installed) |

## For owner review

1. The Cebuano titles of the new events were written by Claude and need a Cebuano reader.
2. The angel and beast drawings (`ANGEL_CORRECTIONS.md`).
3. A test on a real phone and a projector.
