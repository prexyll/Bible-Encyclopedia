# Owner-approved SQLite-first content architecture (2026-12-21)

All Foundation of Truth lessons, theology, history, calendar teaching, prophecy narratives and structured references must use the versioned SQLite master as their single authoritative content source. Browser JavaScript files are deterministic exports, not parallel editable datasets. New phases require schema migrations, lossless validation, source-rights/provenance checks, and full offline browser regression coverage. Existing text/JS sources migrate incrementally without destructive replacement. The Phase 8 standalone candidate migration is transitional; full integration into the central master exporter remains required before release. Preserve file:// portability and defer interactive calendar calculators.

# Phase 7 implementation — local owner review

The current owner task authorizes dictionary implementation and supersedes older
Phase 7 pending statements below. Separate branch `codex/fot-phase7-dictionary`,
approved v134 base `4e14fd9`, review v135. The SQLite inventory correction and full
master/export parity completed before dictionary implementation. Complete canonical
records, source language metadata, lazy derived search, 50-entry pages and existing
detail/navigation are covered in FOT_PHASE7_DICTIONARY.md. Hymnal, Presentation and
Bible content remain frozen. No push, merge, deployment or GitHub Actions.

# Current shared presentation engine review (2026-12-21)

Version v130 review: centralize the existing lesson, theology and Gospel presentation paths into one slide model and session controller. Preserve v129 content, layout, shared teaching engine, static browser export and database. See [FOT_PRESENTATION_ENGINE.md](FOT_PRESENTATION_ENGINE.md). Original and generated app regression gates and owner local testing are required before promotion. Future dual-screen, hymnal, service planning, multimedia and Windows packaging remain separate. No production merge or deployment.

# Current shared lesson renderer review (2026-12-21)

Increment 4 extracts common Scripture, lesson point, heading, navigation and study shell rendering without redesign. See FOT_LESSON_RENDERER.md. Increment 3 v128 passed both full teaching browser gates at 29a7dc3. SQLite remains a review candidate; future authoring and presentation/identity work remains separate. No production merge.

# Current teaching navigation review (2026-12-21)

Increment 3 addresses the existing Back/Return position regression in the shared teaching engine, without changing SQLite content or the approved design. See FOT_TEACHING_NAVIGATION.md. The structured master is still under review and unmerged; test both the original-source and generated apps. Future service/presentation features remain separate.

# Current SQLite master export review (2026-12-21)

Increment 1 passed full audit parity (441 data assets, 57 app tests). Increment 2 builds a compact schema-v2 export candidate with generated classic-script assets, while retaining the v1 audit separately. See FOT_MASTER_EXPORT.md. Not yet approved for production; field-level authoring, identity rendering and shared engine integration remain future increments. No published content or user interface changes.

# Current implementation status (2026-12-21)

Phase 6 is merged on main at v127. Owner approved starting the SQLite migration. Increment 1 is the separately reviewed lossless candidate import and parity tooling documented in FOT_SQLITE_MIGRATION.md; it does not promote SQLite to sole authority, rename the repository, modify the public runtime, or implement future features. The permanent roadmap and historical study below are retained.

# Foundation of Truth — Permanent Identity and Roadmap

This owner-approved identity and latest task scope supersede conflicting older product-name/default-theme/status wording. Historical development records remain preserved. Architecture proposals in FOT_ARCHITECTURE_STUDY.md await approval and are not implementation authorization.

- Name: **Foundation of Truth (FOT)**.
- Reference: **1 Timothy 3:15 — KJV**.
- Motto: **The pillar and ground of the truth.**
- Purpose: **Study · Teach · Present · Worship**.
- Foundation: Fundamental Baptist; primary Bible: King James Version.
- Bible Encyclopedia is a component of the larger application.
- Do not rename the GitHub repository or published URL yet.

## Permanent development rules

1. Read AGENTS, PLAN, SPEED, this roadmap and relevant development records before changes. Verify historical claims against the actual commit/data; label unverified or superseded findings.
2. Preserve direct index.html/file:// use, no server/BAT/install for browser users, offline portable use, Pages relative paths and desktop/tablet/mobile browsing. Use classic scripts and local generated assets; do not introduce required ES modules/fetch/CDNs.
3. Preserve all five themes and Classic Dark default. Preserve approved visual/teaching interface; provide screenshots and owner testing for visual changes. Teaching/presentation controls remain desktop-only; mobile compatibility remains mandatory.
4. Reuse shared Data, Scripture, Search, Teaching, Presentation, Information Panel, Navigation and Theme engines. Add adapters rather than independent toolbars, panels, pagination or slide systems.
5. Target one authoritative SQLite content database with schema versions, enforced relationships, reviewed migrations, source rights and deterministic lazy JS exports. This is a target: the current database is incomplete/stale and must be reconciled before promotion. Never overwrite existing DBs during a study.
6. Preserve 66 books/all translations, Scripture wording, full dictionaries, Treasury references, prophecy art/timelines, 304 Gospel entries, theology/lessons/notes/history/maps, original 364 reading assignments and January 1 reset. No silent doctrinal/chronological/source changes. Do not claim original Gospel-topic reconciliation is complete.
7. Preserve complete Scripture and stable source anchors across teaching/presentation, translation/font/viewport changes and reference detours. Default teaching font 32 pt, quick selection 24–64 pt, separate graphical zoom. Preserve right information panel in browsing, whole-screen information in teaching, Back/Close, hover and scroll/slide restoration. Map actions require a corresponding located event.
8. Keep the existing 340 KiB initial compressed-asset test budget; retain per-book/chunk loading. Measure SQLite plus generated assets and update/download costs. Do not raise limits or weaken tests to obtain a pass.
9. Keep public app static, no accounts/personal progress/notes/bookmarks. Keep private source PDFs out of Git. Preserve publication permissions and required attribution; permissions remain content-specific.
10. Work in separate review branches/worktrees. Record baseline, changes, test results and limits. No main merge/deployment without explicit owner approval. This study authorizes documentation only.

## Ordered roadmap

Children and Youth Ministry (published in v256, 2026-12-30): the remaining issues are in docs/children-youth-ministry/ROADMAP.md.

1. Review architecture, reconcile the existing DB/main/export divergence and source permissions, approve schema and engine contracts.
2. Preserve and separately integrate approved Phase 6 after merge review; study tip `08ebd2f` is not merged into main `8b11cce`. Allocate a new coordinated cache version. Preserve original assignments and weekday/year-boundary rules.
3. In separately authorized changes, introduce candidate DB migrations/validation/export parity and progressively consolidate existing engines/design components without redesign.
4. Continue original Phases 7–14 only when authorized: verified Hebrew/Greek/Aramaic dictionary access; calendars/timekeeping; BC/AD; Bible history; church history; Jesuit/missionary history; Philippine Christianity/Baptist history; ongoing lessons/illustrations. Existing PLAN retains detailed requirements.
5. Maintain three future distributions: GitHub Pages, complete portable index.html package, installable offline Windows EXE. Study Python/PyWebView/SQLite/PyInstaller/Inno Setup/GitHub Releases; no separate Python install, no manual server/BAT, installer/uninstaller and shortcuts. Share engines/content/design, with a narrow native DB provider if validated.
6. Future unified approved releases and native automatic app/content updates: online version checks, normal offline operation, practical changed-file downloads, authenticity/integrity, settings preservation, safe migrations, backup/rollback, interrupted-download recovery and safe restart. Pages publication is not an installed-app updater.
7. Future dual-screen: operator/current-next/private notes and public projector; shared slides, Scripture/hymns/maps/art, themes/fonts/translation/black screen, manual placement and optional monitor detection; offline/Pages/EXE compatibility.
8. Future Hymnal: numbers/titles, multilingual verses/choruses, categories/references, search, projection, previous/next and automatic pagination, rights and permissions; reuse existing engines.
9. Future separate administrative editor: validate/edit staging content, update master SQLite, export browser assets and prepare approved releases while public app stays static.

Windows, updater, dual-screen, Hymnal, editor and Phase 7 are **not implemented by this study**. Stop for owner architecture review before development.
## Future church service planning and visual presentation — owner requirements

These are permanent future requirements only; no implementation is authorized by this documentation update.

- Service Planner: save church service schedules, reopen and edit them, reorder service items and reuse schedules. Saved schedules are distinct from personal Bible-study tracking. Define separate user-owned storage and backup so application/content updates preserve schedules.
- Dual-screen presentation: private operator controls and congregation/projector output, sharing the centralized Presentation, Scripture, Theme and Navigation engines.
- Service items: Bible verses, hymns, manual text, graphics, images and videos. Plan offline media packaging, supported formats, playback controls and publication permissions; preserve existing browser/file:// compatibility.
- Pastor's PowerPoint integration: study importing or presenting the pastor's PowerPoint material, preserving slide order and appearance where supported. Assess offline conversion, fonts, media, animations, licensing and Windows-specific integration; do not promise complete PowerPoint fidelity in a static browser. Keep presentation content behind a shared adapter.
- Visual Slide Editor: fonts, colors, symbols, shapes, graphics, layers and reusable templates. Store editable source separately from generated slides and reuse the centralized design/presentation model.
- Live preview and Go Live: distinguish the operator's preview/edited slide from the congregation's active slide; publish only on explicit Go Live. Keep private notes and unfinished edits out of public output.
- Installable offline Windows EXE: shared content and engines, bundled runtime, installer/uninstaller and shortcuts; no separately installed Python or manually started server/BAT.
- Automatic application and content updates: preserve saved schedules, editable slides, templates and settings; authenticate packages, migrate safely, support backup/rollback and interrupted-download recovery, and defer disruptive activation during live services.

Service Planner, PowerPoint integration, Visual Slide Editor, media presentation, Live preview/Go Live, dual-screen, Windows EXE and updates remain planned work. Implementation requires a separately approved scope and regression/rollback design.

## Media Library and Multimedia Presentation Engine — future requirements

Owner-requested permanent roadmap extension. Future development only: do not implement during this architecture study.

- Support local video and audio files, YouTube links through the official embedded player, and compatible online video sources. Use approved provider integrations and respect each platform's playback and embedding restrictions.
- Support images, animated graphics and motion backgrounds.
- Allow multimedia items to be added to saved, editable church service schedules.
- Support playback controls, volume, mute, seeking and looping, subject to source/provider capabilities; show unavailable controls honestly.
- Support operator preview before sending media to the congregation's screen, integrated with Live preview and explicit Go Live controls.
- Support dual-screen video and audio presentation with private operator controls and congregation output. Plan audio routing so operator preview does not accidentally reach the congregation or play twice.
- Support video backgrounds behind Scripture, hymnal lyrics and custom text, preserving readable text, layering and shared theme/font controls.
- Preserve offline playback for local media. Online links remain online-dependent unless the platform explicitly permits another delivery method; do not bypass platform restrictions or promise offline YouTube playback.
- Store media metadata and references in SQLite; keep large media files in separate organized folders. Track stable media IDs, relative paths or provider URLs/IDs, type, duration/dimensions where available, provenance, licensing, and missing-file status. Keep user-owned library data separate from published content updates.
- Include referenced local media files when exporting portable church service packages, with a manifest and portable relative paths. Validate missing assets and package integrity; include online links as references and clearly identify internet requirements. Respect export/redistribution permissions.
- Respect copyright, licensing and online platform restrictions for playback, embedding, projection and redistribution.
- Integrate the Media Library and Multimedia Presentation Engine with the shared Presentation Engine, Visual Slide Editor, Service Planner, Navigation and dual-screen state. Reuse common slide/layer models, transport controls and preview/live transitions rather than creating independent presentation systems.

Future acceptance planning must cover supported local formats/codecs, browser autoplay/fullscreen rules, provider limitations, seek/loop synchronization, audio ownership, background/text layering, offline playback, missing media, portable package round-trips and projector reconnect/resync. Verify current provider requirements during implementation. No new media runtime, library, schema or player is implemented by this documentation change.
