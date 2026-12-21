# Historical architecture study — retained evidence

The study below was conducted before Phase 6 integration. Phase 6 is now merged as v127. Owner approved beginning migration; the first candidate increment is described in FOT_SQLITE_MIGRATION.md. Historical measurements and migration caveats below are retained, not current status claims.

# Foundation of Truth — Architecture Study

Status: architecture proposed for owner review; identity approved; implementation not authorized. Baseline: main `8b11cce22e986df440e672184d8f9076cd6dbaea` (v126), inspected 2026-12-21. Separate branch/worktree: `docs/fot-architecture-study`. Documentation only: no application rewrite, database migration, regeneration, merge or deployment.

## Approved identity

**Foundation of Truth (FOT)**. Reference: **1 Timothy 3:15 — KJV**. Motto: **The pillar and ground of the truth.** Purpose: **Study · Teach · Present · Worship**. Doctrinal foundation: Fundamental Baptist. Primary Bible: King James Version. Bible Encyclopedia becomes a component of FOT. Keep the repository name and published website URL unchanged.

Later branding work should inventory index title/description/header, translated application labels, About, manifest names, icons/accessibility text, installation prompts, package names and screenshots. Preserve storage keys and cache upgrade compatibility unless explicitly migrated. Never globally replace historical names, source credits or repository links. This study changes documentation only.

## Evidence and branch status

Reviewed repository AGENTS, PLAN, README, SPEED, teaching guides/results, theme development, performance, Gospel verification, PDF content progress and prophecy links. These records contain superseded statements: main already contains teaching, presentation and Gospel code despite older guides calling them pending. `js/themes.js` defaults to Classic Dark, superseding older Olive-default wording.

Phase 6 remote and owner-supplied local worktree both resolve to `08ebd2f073eab44f88d14efcadca26ff284ae0c0`. Its tip is **not an ancestor of main**, and its calendar-specific files are absent on main. The current approved branch tip is unmerged. Main and Phase 6 both use v126; integration needs a fresh coordinated cache/asset version. Review the eventual merge diff; do not replace main's index wholesale.

Claude's theology branch contains the curriculum handoff in PLAN. No dedicated previous architecture study was found in tracked Markdown on main or that branch, or architecture-named commit searches; private/untracked records remain outside that conclusion. Reuse the completed 285-lesson investigation. PDF_CONTENT_PROGRESS records unfinished source review, translations, validation and survey-generator durability. Its later v102 panel instructions supersede collapsed-default text. GOSPEL_CHRONOLOGY_REVIEW still requires recovery of the original 303-topic outline: **304 current entries are not a verified one-to-one reconstruction**.

## Current architecture

`index.html` is a classic-script shell with relative assets, hash routes, `#view` and shared `#panel`. `js/main.js` owns routes and deferred prerequisites. `js/core.js` combines language preferences, reference parsing/rendering, script loading, Bible cache, cross-reference resolution, panel history and hover previews. `js/teaching.js` already owns desktop eligibility, native/fallback fullscreen, toolbar, session history and state adapters. `js/teaching-reader.js` measures reading pages and fonts. `js/presentation.js` already supplies lesson/Gospel slides. Domain renderers include Bible/Connection Map, timeline, prophecy, study/theology, Gospel, maps, survey, calendars and dictionaries.

Data authority is mixed: CSV/text/JSON sources in db, authored JavaScript in data/js, generated assets, external source databases and ignored encyclopedia.sqlite. SQLite is currently a build product, **not yet the complete content authority**. `build-data.py` reads an external Bible database, writes browser assets, unlinks/recreates encyclopedia.sqlite and reads some JavaScript back into it. `build-tsk.py` adds TSK afterward. `build-words.py` generates KJV+, full Strong's and Webster without adding them to encyclopedia.sqlite. `build-survey.py` is separate; draft survey overlays still need safe round-tripping. Do not run these builders against the existing database during this study.

LATER postpones xrefs, notes and theology until prerequisites/background loading. Bible/TSK/KJV+ load per book; dictionaries load chunks. Background deferral differs from strict demand loading: after-first-page work can still download content the current module does not need. Preserve behavior initially and improve scheduling only with regression evidence.

## Actual database inventory

The clone has no database because Git ignores it. Both owner-supplied databases exist and were opened using URI `mode=ro` plus `query_only=ON`.

| Database | Bytes | Integrity |
|---|---:|---|
| C:/Projects/Bible-Encyclopedia/db/encyclopedia.sqlite | 34,750,464 | ok |
| C:/Projects/Bible-Doodle-Studio/scripture/bible.sqlite | 27,516,928 | ok |

Both have user_version 0 and no declared foreign keys. foreign_key_check returns no rows, but cannot certify relationships without constraints. Scripture source already has an FTS5 `words` table using unicode61 and external verse content; encyclopedia has no FTS.

Encyclopedia counts: bible_edition 3; book 66; verse 93,306; event 199; event_verse 224; person 220; place 97; event_person 268; event_place 204; prophecy 50; prophecy_step 237; prophecy_verse 395; prophecy_lesson 76; lesson 126; strongs 29; cross_ref 19,671; tsk_links 376,389. DATABASE_INVENTORY.md contains observed CREATE statements and indexes.

The local repository HEAD is `90fb481` (v103 integration), older than remote main. Actual DB has no prophecy_link, although main's builder defines it; DB contains 126 lesson summaries while main's browser assets contain 102 lessons. Reconcile stable IDs and fields before selecting authoritative records. Matching Scripture counts do not prove textual equality.

PKs exist for edition/book/event/person/place/prophecy/lesson/strongs; verse has composite edition/book/chapter/verse PK WITHOUT ROWID; prophecy_step has prophecy/step PK. Many association tables lack keys and all lack FKs. Explicit indexes: cross_from(from_ref), event_year(year), tsk_from(book,chapter,verse). No migration ledger or enforced schema version exists.

| Content | Existing encyclopedia SQLite | Missing/reconciliation work |
|---|---|---|
| Three Bibles/books | 93,306 verses, 66 books, 3 editions | Compare complete text/coordinates; model chapters explicitly |
| History/people/places | Event records and name associations | Narrative stories, coordinates, journeys, richer relationships |
| Prophecy | 50 prophecies, 237 steps and verse/lesson links | Current timeline links and graphic metadata; preserve views/certainty |
| Bible lessons | 126 metadata summaries | Reconcile 102 current browser lessons; import complete points/tables/text |
| Strong's | 29 selected entries | Import full 14,197 entries/definitions/usage; verify Aramaic metadata |
| KJV+ | Absent | Original-word occurrences/order/alignment; preserve distinct textual witnesses |
| Webster | Absent | 61,200 entries, senses and provenance |
| MySword/TSK | 19,671 pairs / 376,389 TSK rows | Preserve labels/ranges/reverse generation/source rights |
| Theology | Absent | 285 complete structured lessons and word studies |
| Passage notes | Absent | 228 English drafts, ranges, review states and sources |
| Gospel | Absent | 304 entries, parallel/disputed order, map links and reconciliation state |
| Surveys/terms/timeline/calendar/art | Not comprehensively represented | 66 surveys/chapter coverage, terms, eras, timekeeping and media metadata |
| Reading plan | Absent; Phase 6 only | Exact 364 assignments, January 1 rules and permission record |
| Hymnal | Not implemented | Future lyrics/sections/translations/permissions |
| Attribution | Some text fields | Normalized sources, licences and permission evidence |

## Measured size, duplication and performance

Main browser data: **439 JS files, 49,617,460 bytes (47.32 MiB)**, plus a 5,977-byte Strong's NOTICE. Database plus browser JS alone is **84,367,924 bytes (80.46 MiB)**, excluding code/artwork. Centralizing SQLite does not automatically shrink distribution size.

| Group | JS files | Bytes |
|---|---:|---:|
| Bible | 198 | 14,228,056 |
| KJV+ | 66 | 6,299,007 |
| Strong's | 31 | 6,135,584 |
| TSK | 66 | 7,783,089 |
| Webster | 66 | 13,475,821 |
| Root data | 12 | 1,695,903 |

Each edition has 66 books, 1,189 chapters, 31,102 verse slots, zero blanks. Other counts: 199 history events, 50 prophecies, 102 general lessons, 285 theology lessons, 228 notes, 66 surveys, 29 selected Strong's studies plus 14,197 full dictionary entries, 61,200 Webster entries, 304 Gospel entries. Root xrefs has 8,471 source keys, distinct from link count. Counts alone do not certify historical, doctrinal or linguistic accuracy.

Byte hashing found no identical duplicate JS data files. Semantic duplication includes DB/browser Scripture, plain/annotated KJV, selected/full Strong's, TSK forward/reverse indexes and overlapping lesson/note topics. Some duplication is intentional. Do not remove content without provenance-aware comparison. Code responsibility overlap: teaching-reader measures text pages, while presentation repeats approximately 420-character splitting for lessons and Gospel; modules repeat card/heading/quote and restoration patterns; core combines multiple engines. No clone-percentage claim was measured.

Three fresh headless Chrome desktop contexts, 1440×1000, file://, local disk, service workers blocked: startup 591/365/336 ms; first whole-Bible grace search 139/130/128 ms; subsequent faith search 35/32/31 ms. Median retained JS heap after searches and requested GC: ~11.51 MB decimal (10.97 MiB), excluding process/GPU memory. No page errors; local Bible route worked with network disabled in all trials. Startup had zero Bible books cached; whole-Bible search loaded all 66 books for the selected edition. Local resource timing returned no entries, so it cannot establish transferred bytes. OS cache may be warm; these are not physical mobile/slow-network measurements. Raw evidence is supplied with the study.

Existing speed test: **315 KiB gzip estimate against 340 KiB limit**. Preserve that limit. It measures summed compressed initial assets, not actual network transfer or full distribution. Earlier performance records are historical.

For growth, measure encoded bytes per lesson/dictionary entry and multiply by planned additions, separately accounting for media, translations, SQLite and indexes. Do not assume compression ratios. Establish repeatable per-module compressed/download/parse budgets, p95 navigation/search and peak/retained heap budgets before expansion. Whole-Bible search currently trades lazy startup for loading the selected translation in full.

## Proposed authoritative relational model

SQLite becomes the single published content authority, supplied through reviewed imports/editor transactions. JS is deterministic generated output. Keep imports and provenance versioned, and separate user settings from published content. Every proposed table has explicit PKs; listed relationships require enforced FKs.

| Family | Proposed tables and relationships |
|---|---|
| Scripture | language(code PK); edition(id PK,language/source FK); book(id PK CHECK 1..66); chapter(book,number PK,book FK); canonical_verse(book,chapter,verse PK,chapter FK); verse_text(edition + canonical coordinate PK,edition/canonical FKs,text NOT NULL). Add explicit future versification mappings rather than assume all translations share coordinates. |
| Structured content | content_item(stable text id PK,kind,review_state); content_text(item,language PK,title,introduction); content_block(id PK,item FK,position,type,UNIQUE(item,position)); block_text(block,language PK,text); block_table_cell(block,row,column PK,text). Note/theology/history/Gospel/survey subtypes reference item IDs. |
| References | scripture_range(id PK,start/end canonical coordinates with FKs,ordered-range validation); item_scripture(item,range,role,position PK); cross_reference(id PK,from_range/to_range/source FK,kind,word_label). Index both directions. |
| Original language | lexeme(id e.g. H7225 PK,language FK,original,transliteration,pronunciation); lexeme_definition(lexeme,source,language,sense PK); verse_token(id PK,edition/coordinate FK,position,surface); token_lexeme(token,lexeme,ordinal PK); lexical_relation(from,to,kind PK). Aramaic classification requires evidence, not an H-prefix guess. |
| Dictionaries | dictionary(id PK,source FK); dictionary_entry(id PK,dictionary FK,headword,normalized_headword); dictionary_sense(entry,position PK,definition); entry_reference(entry,range PK). Retain original spelling/text. |
| History/geography | event(id PK,item FK,date fields,certainty); person/place(id PK,item FK optional); event_person/event_place composite PK/FKs; place nullable latitude/longitude and certainty; journey(id PK); journey_stop(journey,position PK,place FK,event FK optional). Preserve BC/AD without year zero and explicit conversion rules. |
| Prophecy/Gospel | prophecy(id PK,item FK,view,status); prophecy_step(prophecy,ordinal PK,block FK); prophecy_link(id PK,step composite FK,kind,event FK optional,year/future-era optional); gospel_entry(id PK,item FK,sequence UNIQUE,certainty); gospel_parallel(entry,range,role PK); topic_reconciliation(original_topic,entry PK,review_state). Never fabricate missing mappings. |
| Surveys/calendars | book_survey(book PK/FK,item FK); chapter_survey(book,chapter PK/FK,item FK); calendar_system(id PK); calendar_lesson(system,item PK); feast(id PK,item FK); reading_plan(id PK,source FK,rule_version); reading_assignment(plan,week,weekday PK,CHECK week 1..52/day 0..6); assignment_passage(assignment composite FK,position PK,range FK). Derive annual dates. |
| Art/hymnal | media_asset(id PK,path UNIQUE,type,source/rights FK,dimensions,alt text); item_media(item,asset,position PK); hymn(id PK,collection FK,number optional); hymn_text(hymn,language PK,title); hymn_section(id PK,hymn FK,type,position); hymn_line(section,language,line_no PK,text); hymn_scripture(hymn,range PK). Explicit chorus/repeat ordering. |
| Provenance/version | source(id PK,title,edition,URL,accessed_at); publication_right(id PK,source FK,licence,permission evidence,scope,review state); content_source(item,source,rights PK); schema_migration(version PK,checksum,applied_at); content_release(id PK,schema/content/build versions). Rights apply to artwork and translations too. |

Index child FK columns and common kind/language/review, ordering, headword, lexeme, reference and reading-plan lookups. Require NOT NULL on essential fields, enum/range CHECKs and uniqueness on association rows. Use delete RESTRICT for published referenced content and controlled cascade for owned children. Validate cross-coordinate ranges transactionally; preserve unknown dates/locations and interpretation labels.

FTS5 suits native/editor search: separate verse/content/dictionary indexes, language-aware normalization in indexes only, explicit external-content synchronization and integrity checks. The Scripture source already demonstrates FTS5. Browser should use generated token lexicons and sorted/delta-coded posting shards by edition/type/book, loaded through classic script callbacks; no SQL/WASM requirement. Preserve current phrase/substring semantics with verification/fallback scans or n-gram candidate indexes; token search must not silently change results. Bound rendered hits, support cancellation and benchmark Unicode, common words, phrases and misses.

References: [SQLite FKs](https://sqlite.org/foreignkeys.html), [PRAGMA checks](https://sqlite.org/pragma.html), [FTS5](https://sqlite.org/fts5.html). integrity_check does not replace foreign_key_check.

## Shared engine contracts

Extract gradually behind existing entry points with classic-script namespaces, declared loading order and callback/Promise contracts. No ES modules, mandatory fetch, CDN or database downloads.

- **Data:** getBook/getContent/getDictionary/search adapters; request deduplication, retry, manifest validation, explicit failure state and bounded caches. Browser loads trusted generated scripts; future native provider returns the same shapes. Removing script elements does not free data retained in globals.
- **Scripture:** canonical parse/validate/format, reference links, complete passage retrieval and edition switching. Separate short previews from full teaching/projection. Preserve Scripture verbatim.
- **Teaching:** extend existing Teaching and registerStateAdapter. Own desktop guard, fullscreen/fallback, 32 pt default, 24–64 pt quick selection, movable toolbar, themes/translations and delegated graphic zoom. Preserve approved interface.
- **Presentation:** reuse existing engine; gradually replace DOM scraping/character estimates with structured content adapters and shared measured pagination. Modules supply titles, blocks, complete passages, media and stable IDs; engine supplies centered opening title, headings, chapter/verse context, manual/automatic playback, themes/fonts, translations and exact return anchors. Oversized verses continue without omission or shrinking selected font.
- **Information panel:** extract existing core panel/history/hover logic. Right-side normal browsing; whole-screen teaching panel; sticky titles, Back/Close, previous content/scroll/selection, notes/lessons/Strong's/TSK/prophecy links. Geographical action requires a verified corresponding event location. Connection Map retains shared history and Scripture hover. Clamp previews to viewport; excerpts/open actions handle oversized content without claiming all definitions fit.
- **Navigation:** snapshot route/item/section/text anchor, slide/continuation, scroll, selected verse, expanded state, graphic camera, reading mode and edition. Capture before detours; restore after layout/data readiness. Bound temporary history and release timers/listeners/observers. No persistent personal tracking.
- **Search/themes:** shared result/routing contracts; preserve five palettes, Classic Dark default and saved valid choice. UI language, content language and Scripture edition are distinct.

Modules consume engines and retain domain-specific renderers. Future native capability detection is not authorization: expose a narrow validated bridge and never arbitrary SQL/filesystem/shell access.

## Design system and repository organization

Inventory existing js/themes.js tokens and CSS before extracting base/components/themes/teaching/presentation styles. Consolidate repeated buttons/cards/tables/search/pagination/sticky headings/panels/navigation/selected/hover states one component at a time. Preserve exact approved typography, five palettes and teaching appearance. Use semantic variants instead of increasing selector specificity. Capture desktop/tablet/phone screenshots in every theme.

The proposed engine/modules/css tree is a destination, not an immediate move. Keep index at root and relative paths intact. Extract contracts in place first; move only when loaders, worker CORE, tests and package manifests are updated together. Add cohesive module directories when useful; keep tools/schema fixtures and migrations versioned. Desktop/admin directories remain future work. Product identity does not require renaming the repository.

## Offline, Pages and package compatibility

Portable distribution contains index and every local asset; script loading must work without server/BAT/install. Guard file:// storage access and provide memory fallback. Never require service workers for local operation. Test supported browser families explicitly.

Pages retains repository-subpath-relative URLs. Current worker registration is HTTPS-only; core shell is cached but unvisited book/dictionary chunks are not all automatically offline. Distinguish full portable archive from warmed website cache. A future explicit offline pack needs completeness/progress/quota handling. First-time offline website access cannot work without downloaded files.

Reviewed website/portable artifacts can omit SQLite and development tools if all generated browser assets are present. Native distribution can eventually omit duplicate large JS payloads after adapter parity; initially retain fallback for safety. Do not remove existing repository assets now. Measure compressed packages/real transfers separately from disk sizes. Use stable chunk identities and approved manifests to avoid re-downloading unchanged content.

## Windows feasibility — future only

Python + PyWebView + SQLite is feasible for the shared UI with a native data provider. PyInstaller bundles Python; Inno Setup is a candidate for installer/uninstaller and desktop/Start menu shortcuts. GitHub Releases can distribute approved installer/content artifacts. These are build/native dependencies, never browser requirements.

[PyWebView API](https://pywebview.flowrl.com/api/) exposes native methods: allowlist getBook/getContent/search, validate IDs, parameterize SQL, bound output. Block remote navigation in privileged views, sanitize imported markup and open approved external links outside the bridge. Published SQLite stays read-only; settings live separately in the user profile. Confirm WebView2 availability, offline runtime packaging and redistribution terms before choosing versions. [PyInstaller](https://pyinstaller.org/en/stable/operating-mode.html) is packaging, not an installer/updater. Compare onedir packaging size/startup on clean offline Windows VMs. No manually started server/BAT or separate Python installation; no EXE implemented now.

## Automatic release/update architecture — future only

One approved source/content release generates Pages, complete portable archive, Windows installer and app/content update packages. Manifest records app/schema/content versions, platform, sizes, digests and dependencies. Use established signing/verification libraries with protected release keys and trusted embedded public keys; hashes plus an untrusted manifest are insufficient authenticity. Define rotation/revocation and Windows signing procedures.

Updater checks online with timeout/backoff; failure preserves normal offline use. Stage/resume downloads, verify complete packages, reject unsafe archive paths and never patch a live DB. Start with full versioned database replacement; use file/chunk deltas only when measured savings justify complexity. Lock update, back up state, migrate a candidate copy transactionally, run integrity/FK/content checks, atomically activate, health-check and retain the prior executable/database pair for rollback. A helper can replace locked binaries after safe exit. Preserve settings, defer restart during teaching/presentation and recover interrupted staging on next launch. Pages publication does not update installed applications: each consumes its explicit release path. No updater implemented now.

## Dual-screen, Hymnal and editor — future only

Dual-screen uses one shared presentation state with session/item/slide IDs, sequence numbers and snapshot/resync. Operator gets current/next preview and private notes; congregation gets public Scripture/hymns/maps/art only. Include manual/timed navigation, black screen, fonts/themes/edition. Popup requires user action; manual placement is baseline. [BroadcastChannel](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API) requires compatible origins; file:// sharing cannot be assumed. Prototype opener/postMessage with source/window/session checks and native channels for Windows. Automatic monitor detection is optional and feature/permission gated. Test offline/Pages/native, projector disconnect and late resync; never send private notes to public slide payloads.

Hymnal models numbers/titles/collections, EN/TL/CEB lyrics, ordered verses/choruses, categories and Scripture. Reuse Teaching/Presentation/Theme/Search/Navigation for projection, pagination and previous/next verse. Track author/composer/translator and distribution/projection rights per edition; missing permission blocks publication. No hymnal implementation now.

Admin editor is a separate trusted authoring application for lessons/theology/notes/history/prophecy/hymns/references/maps/art/translations. Edit staging master DB, validate references/rights/duplicates/review states, preview, export deterministic assets and prepare owner-approved releases. Public app stays static/offline without editor endpoints. Keep original private PDFs outside Git.

## Migration sequence and rollback

1. Owner approves architecture; freeze commit/branch/database manifests and permissions. Preserve main and unmerged Phase 6 independently; recover original Gospel outline before claiming reconciliation.
2. Reconcile old local DB, current browser content and builders by stable IDs/fields. Preserve both until reviewed. Resolve survey overlays, draft note validation and source-rights gaps through authorized content work.
3. In a separately approved change, add schema/migration/validation tooling. Import to a new candidate DB; never overwrite existing. Verify 66 books/three editions, all original Scripture, 285 theology, 304 Gospel and exact 364 assignments.
4. Export deterministically to a temporary directory; manifest asset source version/records/dependencies/size/digest. Compare DB/source/browser parity; retain current callback/global shapes via adapters first.
5. Extract Data/Scripture/Navigation/Panel, then Teaching/Presentation/Search/design components, one module at a time. Preserve appearance and run complete regressions/owner visual testing.
6. Integrate Phase 6 separately after approved review. Preserve January 1 reset: first occurrence of each weekday starts its week 1; 53rd occurrences repeat week 52 with explicit extra-day label. Test leap years/year end; never reorder source assignments.
7. Optimize indexing/scheduling/packages against budgets, then separately prototype Windows/updates/dual-screen/Hymnal/editor. Phase 7 and remaining content phases still need implementation authorization.

Rollback keeps baseline DB read-only, original assets and previous complete release. Migrate copies with pre/post validation; each extraction is reversible. Activate coherent executable/schema/DB/assets versions, never blindly downgrade a live DB. Rehearse interrupted migration and complete restore before release.

## Regression strategy and observed results

Unchanged existing suites: **main 50 passed, Phase 6 53 passed, zero failures**. Both database integrity checks passed; neither has declared FKs. Browser checks measured file startup/search/offline Bible route with zero page errors. This does not recertify the complete UI/release matrix below.

| Gate | Required assertions |
|---|---|
| Database | integrity and FK checks with FK enforcement on every writer; orphan/duplicate/null checks; schema ledger, rights, chronology and lexeme metadata |
| Completeness | Exact keys/text for 66 books/3 editions; dictionaries; 285 theology, 304 Gospel, 228 notes; reviewed lesson differences; exact 364 readings; prophecy graphics/links/media |
| References | Every passage endpoint/range; intentional parallel overlaps; verified Strong's connections; no normalized text replacing Scripture; map links only for located matching events |
| Migration/export | Supported source versions; interrupted migration/rollback; deterministic byte outputs and source/DB/browser parity; stale/missing shards |
| Distribution | file:// fresh folder with network unavailable; HTTPS repository subpath; warmed Pages offline and missing-chunk errors; storage disabled/quota; complete portable archive without network |
| UI | Desktop/tablet/portrait/landscape; five themes and Classic Dark default; keyboard/focus/touch; mobile teaching hidden/blocked; approved screenshots |
| Teaching/slides | Native/fallback/Escape; 24/32/48/64 pt; toolbar/zoom; complete text continuations; title/headings; manual/timed play; translations; exact text/slide return after detour/resize/font change; cleanup |
| Panels/maps/hover | Right panel/fullscreen teaching; sticky titles, Back/Close and scroll history; selection; notes/lessons/TSK/Strong's; Connection Map Back/hover; viewport bounds and geographical-link suppression |
| Search/performance | Scope/edition/phrase/substring/Unicode parity; cancellation/missing shards; <=340 KiB initial estimate; cold/warm p95 download/parse/navigation/search; repeated retained heap/DOM/listeners |
| Future native/projector | Provider parity; clean offline Windows install/uninstall/shortcuts/runtime; authentic updates/interruptions/rollback; projector resync and private-note isolation |

Do not weaken tests to make a refactor pass. Any intentionally superseded preservation expectation needs exact owner-authorized scope and retained remaining coverage. Markdown-only study needs no runtime version bump.

## Risks and limitations

Highest risks: stale SQLite mistaken for authority; destructive builder erasing additions; survey edits overwritten; topic/ID collisions; unresolved MySword permissions recorded in PLAN; full-translation search loads; global-script retention; approximate presentation pagination; shared branch version numbers; file-origin variation; future privileged bridge. Counts/tests cannot prove doctrinal/source accuracy. Physical projectors, all browsers, network transfers, fresh Pages worker offline behavior and full UI matrix were not recertified. No database reconstruction was attempted; external module versions and permissions must be recorded before reconstructing on a copy. See FOT_ROADMAP.md for permanent rules. Wait for owner approval before implementation.

## Future service planning and visual production — roadmap extension

The owner added Service Planner with saved/editable church schedules, dual-screen operator/congregation output, Bible verses/hymns/manual text/graphics/images/videos, pastor's PowerPoint integration, a Visual Slide Editor (fonts, colors, symbols, shapes, graphics, layers, reusable templates), and Live preview/Go Live. Installable offline Windows EXE and automatic application/content updates remain permanent future requirements. See FOT_ROADMAP.md for the complete extension.

Proposed study boundaries: service schedules reference reusable typed presentation items; editable slide/template source has a versioned model; preview state is separate from live output and changes only through explicit Go Live. Preserve operator privacy. User-authored schedules/slides/templates need storage, backup and update migration separate from the published master content database. PowerPoint needs a feasibility/fidelity study and provider adapter; media needs offline codecs/packaging/rights assessment. All reuse shared engines and preserve static browser compatibility. These are proposals and future requirements only; no feature is implemented now.

## Media Library and Multimedia Presentation Engine — future architecture extension

The permanent requirements in FOT_ROADMAP.md now include local audio/video; official YouTube embedded playback and compatible online providers; images/animated graphics/motion backgrounds; service-schedule media; playback/volume/mute/seek/loop controls; private operator preview and explicit Go Live; dual-screen video/audio; and video backgrounds behind Scripture, hymnal lyrics and custom text. Integrate with the shared Presentation Engine and Visual Slide Editor. This is future planning only.

Proposed model: SQLite stores stable asset IDs, metadata, relative local references or provider IDs/URLs and rights/provenance. Large local files remain in organized external media folders, separate from the published database. User-owned media/schedule data must survive application/content updates. Typed media items and background layers use shared presentation/slide contracts; provider adapters report capabilities rather than falsely offering unsupported controls. Preview and congregation output need explicit playback/audio ownership, synchronization and safe reconnect behavior.

Portable church service export includes authorized referenced local media, schedule/slide/template references and a manifest with relative paths and integrity metadata. Validate import paths, missing assets and round-trip behavior. Preserve online links as references with clear internet dependency. Local media playback must work offline; online platform restrictions remain binding, including official YouTube embedding and no unauthorized download workaround. Assess codecs, autoplay, dual-screen audio routing, seeking/looping, background readability and provider rules in a separately approved implementation study. No multimedia functionality is implemented now.
