# Foundation of Truth — visual teaching audit

Baseline: v190, commit `25317de`. Branch: `claude/fot-visual-audit`. Date: 2026-12-22.
**Research and planning only. No app code, data or styles were changed. Nothing below is approved for implementation.**

## Summary

1. The app already has much of what was asked for: a Bible map with 57 events and 165 places (Abraham, the Exodus, Paul's journeys, the seven churches), 46 history maps, 50 prophecy drawings, 15 story pictures, a Daniel 9 drawing, a tabernacle plan and a Satan timeline. Reuse comes first.
2. The biggest gap is not missing art. **Presentation Mode leaves out diagrams and lesson tables** (read from `js/presentation.js`; not run). New graphics would not show in class slides until this is fixed.
3. The map **silently drops place labels** in 5 of 57 events (measured). This is the first thing the atlas work should fix.
4. The 285 theology lessons have no diagrams or tables at all.
5. The first page is at **314 of 340 KB**. Every new graphic must load later.

## How this was checked

- Content counts and titles were read from the generated data files. Lesson and theology **titles** and structure were reviewed; the full text of all 414 lessons was not reread for doctrine or history.
- `node --test tests/*.test.mjs`: 183 passed, 0 failed.
- The map was measured in the built-in browser on this PC, 1024×768 window, no throttling. Phone layout was checked at 375×812. No physical phone, projector or screen reader was used.
- The browser suites that need Playwright were not run (Playwright is not installed here).
- "Estimate" marks a figure that was not measured.

## 1. Existing visuals to preserve

| Visual | Where | Notes |
|---|---|---|
| Timeline, layers, era pictures | `js/timeline.js` | Unchanged |
| Bible map, 57 events, zoom, pan, distances, certainty labels | `js/map.js`, `data/places.js` | Restyle only; see section 11 |
| History maps (46 studies, regional markers, no routes) | `viewHistoricalMap` in `js/church-history.js` | Same engine |
| 50 prophecy drawings, including Daniel's seventy weeks | `js/scenes.js` | Embed, do not redraw |
| Bible story, era and history-story pictures | `js/biblestory.js`, `js/stories.js` | |
| End Times chart, prophecy lines | `js/prophecy.js` | |
| Seven dispensations page with pictures | `js/dispensations.js` | |
| Baptist trail, Bible text lines, connection map | `js/trail.js`, `js/lines.js`, `js/bible.js` | |
| Tabernacle plan (lesson 129), Satan ten-step timeline (lesson 108) | `js/curriculum.js` | Both already meet the request |
| Lesson tables (lessons 38, 105, 111, 118, 120) | `js/lesson-view.js` | |
| Drawing kit (figures, sky, land, labels) | `js/art.js` | |

## 2. Audit by content area

| Area | Count | Visuals today | Finding |
|---|---:|---|---|
| Bible lessons | 129 | 5 tables, 1 plan, 1 timeline, links to prophecy drawings | Add diagrams to about 12 lessons, not all |
| Theology | 285 | None | Reuse existing charts in the covenant, dispensation, end-times and angel groups |
| Comparative Religion | 14 | Comparison tables | Enough. No pictures of other faiths' leaders or symbols |
| Bible Study Notes | 70 | None | Add "See on map" and lesson links only |
| Bible Reader and panels | — | Connection map | Verse panel has no "See on map" |
| Church, missionary, Philippine history | 46 studies | Map and symbol picture each | No overview map; symbol pictures repeat |
| Gospel chronology | 304 events | 11 events link to the map | Largest linking gap |
| Prophecy and End Times | 50 prophecies | Strong | Little needed |
| Calendar and Biblical Time | 19 lessons + tools | Calculators | Month/feast and day/watch diagrams would help |
| Bible history, BC/AD | 14 + 9 | None in these lessons | A year line and a manuscript/translation line |
| Dictionaries and Strong's | — | None | Add nothing; a picture would be decoration |
| Gospel Sharing | 7 roads + Five Things | Text steps | One flow component serves all roads |

## 3. Proposals: diagrams, charts and timelines

Sizes are estimates of added compressed download, loaded only with the lesson. For scale, `js/curriculum.js` (tabernacle, Satan timeline and links) is 4.3 KB compressed (measured).

### High priority (essential for understanding)

| Proposal | What the student learns | Support | Reuse | Est. size |
|---|---|---|---|---|
| Presentation and Teaching support for figures and tables | The class sees what the teacher sees | Prerequisite | `PresentationSlides`, teaching reader | 2 KB |
| Dispensations and covenants side by side (lessons 45, 104; theology 228–236) | Which promise or charge belongs to which time, and that salvation is always by grace | Genesis 1:28; 3:15; 9; 12; Exodus 19; Deuteronomy 30; 2 Samuel 7; Jeremiah 31:31–34; Ephesians 3:2 | `DISPS` data | 2 KB |
| Cain's wife: early family tree (lesson 109) | Adam had sons and daughters; early marriage was within the family before the Law forbade it | Genesis 4:1–2, 17, 25; 5:4; 20:12; Leviticus 18:9. The wife is **not named** — do not name her | New small tree | 1.5 KB |
| Death, intermediate state, resurrection (lessons 75, 111; theology 192–194) | "Sleep" describes the body; the soul is conscious | 2 Corinthians 5:8; Philippians 1:23; Luke 16:19–31; 23:43; Revelation 6:9–11; 1 Thessalonians 4:13–17 | Same diagram in all places | 1.5 KB |
| Gospel flow chart (Romans Road and other roads) | The order: sin, penalty, Christ, faith, assurance | Each road's own verses | `FOT_GOSPEL_ROADS` steps | 1.5 KB |
| Daniel 9 drawing inside lesson 41 and the full Daniel study | 7 + 62 + 1 weeks and the gap | Daniel 9:24–27; gap is labelled as the dispensational view | Existing `SCENES.weeks` and calculator | under 1 KB |

### Medium priority

| Proposal | What the student learns | Support | Est. size |
|---|---|---|---|
| TULIP comparison (lesson 113) | Each point, what is taught, what Scripture says | Verses already in the lesson; state Calvinist teaching fairly in its own words | 2 KB |
| Sign miracles in Acts, in order (lesson 116) | Where signs occur and what they confirm | Mark 16:17–20; Acts 2; 3; 5; 8; 9; 10; 19; 28; 2 Corinthians 12:12; Hebrews 2:3–4. "Signs ceased" is labelled interpretation | 1.5 KB |
| Infant salvation: verse connections (lesson 110) | Which verses bear on the question, and how directly | 2 Samuel 12:23; Deuteronomy 1:39; Matthew 19:14; Romans 5. **Must mark inference apart from plain statement** | 1.5 KB |
| BC/AD year line with no year 0 (BC/AD lessons) | Counting across the change of era | Existing lesson sources | 1 KB |
| Hebrew months and feasts; hours and watches | Where a feast or hour falls | Leviticus 23; Matthew 14:25; Mark 13:35 | 3 KB |
| Armour of God (theology 188); Christ as prophet, priest, king (45) | Parts and their verses | Ephesians 6:10–18; Deuteronomy 18:15; Hebrews 7; Luke 1:32–33 | 3 KB |
| Theology lessons linking to existing charts | Where this doctrine sits in history | Existing charts | under 1 KB |

### Low priority

| Proposal | Note | Est. size |
|---|---|---|
| BAPTISTS eight-part graphic (lesson 120) | The table already teaches it | 1.5 KB |
| Psalms, hymns, spiritual songs comparison | Ephesians 5:19; Colossians 3:16. Scripture does not define the difference sharply; say so | 1 KB |
| Manuscript and translation line (Bible history lessons) | Reuse `js/lines.js` | 1 KB |
| Trinity relation diagram | Simple text labels only; pictures and analogies mislead | 1 KB |
| Satan history, tabernacle | **Already built.** Reuse in theology lessons only | 0 |

## 4. Missing maps

| Priority | Map | Scripture | Honesty limits |
|---|---|---|---|
| High | Complete Paul's journeys (return legs) | Acts 14:21–26; 18:22; 18:23; 21:7–8 | Lines show order of places, not roads |
| High | Link Gospel events to places | Each event's passage | Only where the text names a place |
| High | "See on map" from verse panel and lessons | Map events already carry references | — |
| Medium | Acts 2 peoples and regions | Acts 2:9–11 | Regions, not borders. Do not assign language names the text does not give |
| Medium | Elijah and Elisha | 1 Kings 17 – 2 Kings 13 | Several sites uncertain; today only Mount Carmel is shown |
| Medium | Joshua's campaigns and tribal areas | Joshua 6–19 | Areas soft and "about"; no hard borders |
| Medium | Israel and Judah | 1 Kings 12 | Same |
| Low | Early Christian expansion overview | Acts; dated historical sources | Mark tradition as tradition |
| Low | Philippine Baptist and mission overview | Sources already in the 12 studies | Regional markers only |
| Low | Wilderness stations | Numbers 33 | Most sites unknown; list them rather than plot |

Abraham, the Exodus, the exile and return, and the seven churches are **already mapped**; they need the styling and checks, not new maps.

## 5. Duplicate or unnecessary visuals

- 46 history studies use only four symbol pictures (book 18, assembly 14, ship 12, press 2). They are honestly labelled but teach little. Consider showing the map first and shrinking the symbol. Removal is the owner's decision.
- Do not draw a second dispensation chart, Daniel weeks chart, tabernacle or Satan timeline.
- No decorative pictures for dictionaries, Strong's or comparative studies.

## 6. Content needing historical or textual verification

| Item | Observation |
|---|---|
| Marker "Egypt (Memphis, Noph)" is marked **Known place** | Genesis 12:10, 37:28 and Matthew 2:14 say Egypt, not Memphis. The flight-to-Egypt text admits this; the marker does not. Suggest a wide-area Egypt marker |
| Mount Moriah marked Known | 2 Chronicles 3:1 supports the Temple site; identity with Genesis 22 is traditional. Suggest "Likely" |
| Paul's second journey ends at Caesarea | Acts 18:22 continues to Antioch |
| Paul's third journey | Omits Galatia and Phrygia (Acts 18:23) and Ptolemais and Caesarea (21:7–8) |
| Baptist trail and Bible text lines | Contested historical positions. Keep attribution to the writers; do not turn them into maps or new charts without review |
| Any new tribal, kingdom or Acts 2 region shape | Needs a cited public-domain or openly licensed source before drawing |

## 7. Recommended phases

Each phase ends with owner review. No merge without approval.

| Phase | Contents | Est. added download |
|---|---|---:|
| 0 | Figures and tables in Presentation and Teaching Mode; a lazy `js/visuals.js` group loaded with lessons | 2–3 KB |
| 1 | High-priority diagrams | about 8 KB |
| 2 | Map accuracy fixes, label placement, map links | 3–4 KB |
| 3 | Atlas styling (section 11), themes, Teaching appearance | 3–5 KB |
| 4 | New maps (medium), each with sources | 6–12 KB |
| 5 | Medium and low diagrams | about 12 KB |

## 8. Performance and offline

Measured baseline:

| Measure | Value |
|---|---:|
| First page, compressed | 314 KB of 340 KB |
| `js/map.js` / `data/places.js` (both on the first page) | 5.4 / 14.7 KB |
| `data/places.js` parts: places / events / coast | about 5.7 / 5.4 / 4.8 KB |
| JS heap on the map | 9.6 MB |
| SVG elements on the map (Paul's second journey) | 104 |
| Frame time while panning, median / 95th percentile | 7.1 / 16.4 ms |

Rules for implementation:

- First page: **no increase**. New diagrams, places, events and styles-in-JS go in lazy groups and in `CORE` in `sw.js`.
- About 20 KB of headroom could be gained by loading the map later, but the timeline calls `mapPlace` to show its map button, so it needs a small change first. Not required.
- Diagrams are inline SVG built from text. No raster images, map tiles, fonts or libraries. All work from `file://` and offline.
- Acceptance: pan 95th percentile at most 20 ms on this PC; heap growth at most 2 MB; no new first-page bytes; test on a real phone before release.
- Measure the same figures before and after each phase.

## 9. Reuse

- One **flow** component (boxes and arrows) for gospel roads, sign timeline and verse connections.
- One **compare** component: extend `LessonView.table`.
- One **tree** component, only for Cain.
- `lessonExtra` in `js/curriculum.js` already attaches diagrams by lesson title; move it to lesson IDs and extend it.
- `viewMap` already accepts custom places and events, so new maps need data, not a new engine. It needs one addition for soft region shapes.
- Lesson text stays in the SQLite master. Any new table or region data goes through a schema step, not hand-edited exports.

## 10. Questions for the owner

1. Should the modern name stay on every map label, or move to the side list with a "Show today's names" switch? Labels would be about half the size.
2. Should the atlas follow the app theme, or always use a daylight style outside Teaching Mode?

## 11. Bible Atlas and Map Design

### Current engine

`js/map.js` draws one SVG: hand-drawn coast, rivers and lakes, Mercator projection, numbered stops, curved dashed connectors, distance badges, certainty rings, pinch and drag, and a camera that Teaching Mode saves and restores. It draws no modern borders, on purpose.

### What is wrong today

| Problem | Evidence |
|---|---|
| Labels dropped when space runs out | Garden of Eden 1/2; Paul's first 7/8, second 8/11, third 7/8; seven churches 5/7 (593×558 map). Seven churches 4/7 on a phone |
| Large two-line dark boxes cover the land and sit far from their dot | Screenshots |
| Map colours never change | `.mland`, `.mwater` and labels are fixed values in `css/app.css` |
| Flat land, no sense of region or height | Screenshots |
| A water name can sit on a river line | "Jordan" in the Exodus view |
| On a short desktop window the map runs below the fold | 1024×768 screenshot |

### Before

![Paul's second journey today](content-review/visual-audit/before-paul-second-journey-desktop.jpg)

![Seven churches on a phone: 4 of 7 labels](content-review/visual-audit/before-seven-churches-phone.jpg)

![Exodus in the Olive theme: map colours unchanged](content-review/visual-audit/before-exodus-olive-theme.jpg)

### After (design concept)

![Daylight and dark atlas concept](content-review/visual-audit/atlas-concept-after.svg)

This picture was generated from the app's real coast and coordinates by a throwaway script. It is not app code. It shows soft shore shading, halo text in place of boxes, all 11 stops named, solid routes with a pale edge and direction arrows, and a legend. It does not show terrain, region areas, distances or today's names.

### Design

| Element | Proposal |
|---|---|
| Palette | Map colours become theme variables: warm parchment land, muted blue water, one route colour with a contrasting edge |
| Labels | Bible name with halo; try nearby positions, then move out with a thin leader line; never drop one |
| Stops | Numbered circles; dashed ring for debated or wide-area places (kept) |
| Routes | Solid for order of places; dashed only for a disputed leg; arrows at mid-leg. Legend says it is not the road taken |
| Regions | Soft tinted areas with no hard edge, named in spaced capitals, marked "about". No modern borders (kept) |
| Terrain | Optional, off by default: a few hand-drawn highland shapes, labelled approximate. No elevation data exists in the project |
| Teaching Mode | Dark palette, larger labels and stops |
| Controls | Zoom, pan, tap a place, event list and saved camera all kept |

### Feasibility

- A label-placement test ran on the real data for all 57 events: **148 of 148 labels placed** at 351×390, 593×558 and 960×560, slowest event 0.8 ms in Node. The test used one-line Bible names and did not draw them, so browser cost and appearance still need a prototype.
- Everything else is SVG and CSS inside the current engine. No library or tile service.
- Terrain and region shapes are the only new data, and the only part that needs sources.

### Estimate

| Part | Added compressed size |
|---|---:|
| Label placement and leader lines | about 1 KB |
| Palette, route and marker styles | about 1–2 KB |
| Legend and appearance switch | about 1 KB |
| Terrain shapes (lazy, optional) | 4–10 KB |

`js/map.js` is on the first page, so these additions should load with the map route rather than at startup. Text halos and shore strokes add some drawing work; measure them in a prototype against the 7.1 / 16.4 ms baseline, and drop the shore shading if a phone slows.

**The atlas redesign waits for owner approval.**
