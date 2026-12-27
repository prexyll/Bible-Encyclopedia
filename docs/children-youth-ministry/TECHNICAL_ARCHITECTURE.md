# Proposed technical architecture

## Existing application surfaces at v241

| Surface | Evidence | Reuse path |
| --- | --- | --- |
| Bible | `js/bible.js`, `js/core.js`, `data/books.js`, per-edition per-book JS | Shared reference parsing, edition choice, on-demand books and detour/return. |
| Theology and Bible lessons | `js/theology.js`, `js/lesson-view.js`, `js/study.js`, `FOT_LESSON_RENDERER.md` | Add a ministry content adapter for structured blocks and references. Use the core lesson shell and navigation. |
| Teaching Mode | `js/teaching.js`, `js/teaching-reader.js`, `TEACHING_MODE.md` | Shared reading, fullscreen and history state. |
| Presentation Control Center | `js/fot-control-center.js`, `js/fot-content.js`, `js/fot-slides.js`, `js/fot-show.js`, `fot-live.html` | Add a curated ministry input adapter. Keep output transport and operator controls. |
| Print Studio | `FOT_PRINT_STUDIO.md`, `js/print-layout.js`, `js/print-studio.js`, `tools/fot_print.py` | Build reusable paper recipe and use existing layout and printing state. |
| Maps and timeline | `js/map.js`, `js/atlas.js`, `js/timeline.js`, `data/atlas.js`, `PROPHECY_LINKS.md` | Link stable places and events. Adapt existing assets and retain chronology conventions. |
| Language and theme | `js/core.js`, `js/ui-words.js`, `js/themes.js`, translation workflow | Use app language and edition separately. Follow the five current theme token sets. |
| SQLite master | `FOT_MASTER_EXPORT.md`, `tools/fot_sync_master.py`, `FOT_SQLITE_MIGRATION.md`, `FOT_ROADMAP.md` | Add next reviewed migration and deterministic exports from candidate DB. v47 is the latest Print Studio schema recorded in the master export notes. |
| Offline and updates | `SPEED.md`, `js/offline.js`, `sw.js`, `js/main.js`, `tools/build-offline.mjs` | Preserve existing readiness, changed-file activation, and safe automatic reload. |
| Art | `js/art.js`, `js/visual-art.js`, `js/fot-library-art.js`, `js/print-art.js` | See asset catalog. |

Historical design documents describe earlier migration and presentation states. Use current source plus release notes for active behavior. The review examined tracked master tooling and schema notes. It did not open or migrate the owner’s master DB.

## Deferred route and data

Add ministry through an already deferred surface such as Study/library, with entry testing against FOT navigation. Route load imports classic script and scoped CSS only on entry, using the `LATER` resolver and relative assets for `file://`. Fetch APIs and service workers are not available on that path. Load track index on track selection and a week/locale bundle on lesson selection. Load games and print data on action, responsive artwork with dimensions and alternate sizes, classroom art around the active slide only. Propagate route generation/cleanup to ignore late loads and release handlers and timers. Keep the chosen week/filter when returning.

SQLite: track and unit, lesson, block/locale, canonical reference, asset/crop/rights, activity/response/feedback, print recipe and slide recipe. Use stable IDs, FKs, typed block/behavior enums and review checks. Approved migrations use the central master on a backup. Verify baseline parity, FK and integrity, all 156 planned IDs, even coverage, legal provenance, source quotes and deterministic output. Export small relative-path registration scripts keyed by track and week. The runtime reads generated content only.

## Pack lifecycle and version compatibility

Offer one optional track/locale pack with byte estimate and per-item failure retry. Use a separate pack index/cache scoped to a pack revision. Core Offline Ready and core installation stay independent of optional files. Validate the manifest against schema, expected path and size and normal FOT content integrity checks. Stage files, then atomically change the complete-pack marker once all are ready. Keep the previous complete compatible manifest through interruption. An interrupted download shows the old pack or a retry state. Cancellation, removal, low space and eviction must reconcile the marker and clean incomplete data. Avoid duplicating app Bible books in each pack. For file distribution, supply a preassembled optional relative folder with a classic registration script and an explicit missing-pack state. No background network requests on file.

Compatibility records contain schema version, minimum app release and pack revision. Safe update hooks in `js/main.js` cover ministry reading, print, active sessions and presentation, using current `reading()` and `presenting()` behavior. Update off the interaction path. Never block a core update on rebuilding optional packs. Keep compatible completed packs, flag stale/incompatible packs with size and replacement options, and restore local state after activation.

## Local privacy

Default session state stays in memory. Opt-in local progress can hold only lesson ID and completed flag, no names, ages, contact information, identifiers, account, personal answers or analytics. Add a clear-progress action scoped to ministry storage. Shared devices can keep progress off. Cache failures and disabled storage fall back to in-memory operation, labeled accurately. Never collect stories, free-form learner entries, or public spiritual assessments. Architectural web references [CacheStorage](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage), [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), [Printing CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing).
