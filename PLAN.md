# v267 Administrator panel, lesson editor, My Songs, Cebuano activation - for the owner's review (2027-01-02)

Branch `claude/v267-admin-hymnal`, from v266. Not merged, not published: docs/v267/README.md. Before a merge the owner sets up the
Cebuano hymnal once in the panel (docs/v267/ACTIVATION.md) and publishes it to the same branch.

# v266 Tribulation chart readable from a distance - for the owner's review (2027-01-01)

Branch `claude/v266-chart-readability`, from v265. Not merged, not published: docs/v266/README.md.

# v264 Daily Bible Reading hotfix - approved for release (owner, 2027-01-01)

Branch `claude/hotfix-reading-sequence`, from v263. Every reading plan begins with Genesis 1–3, whatever weekday its first day is: docs/v264/README.md.
This replaces the older rule in this file that ties each kind of reading to a weekday. The Revelation correction follows as v265.

# v263 Search, Timeline, usability and the Twelve Tribes map - approved and published (2027-01-01)

Published as `c5c26ba5`; the live check is in docs/v263/README.md. Next, on a separate branch and only for the owner's review: the Revelation judgment chart after the owner's reference drawing (unified Tribulation chronology, with the combined Seals, Trumpets and Vials drawing).

Branch `claude/nifty-shannon-b6sl4j`, from v262. What changed, what is not checked and the figures: docs/v263/README.md and SPEED.md.
- Front page start download 337 → 297 KB: history events load after the first page.
- Search: true totals, Show more and Show fewer.
- Timeline: fuller labels, legend for +N, new-reader hint, Tagalog and Cebuano wording
  (native review needed: docs/v263/TRANSLATIONS-FOR-REVIEW.md).
- Home: the three hero buttons line up.
- Twelve tribes territorial map (Joshua 13–21), `#/map/tribes`, schema v58: docs/twelve-tribes/README.md. Borders are
  reconstructions and wait for the owner's biblical and visual review.

# v262 Front page order and language list on phones - approved and published (owner, 2026-12-31, `81737383`)

Branch `review/v262-home-order`, from v261. A small correction (owner, 2026-12-31): on phones the Daily Bible Reading stood above the banner. The order is now the same on every
screen: header with search and language, banner, Daily Bible Reading, the rest. One style rule was taken out. Second correction: one choice in the language list is enough; phones opened
the list a second time (docs/v261/README.md).

# v261 Daily Bible Reading and full language names - approved and published (owner, 2026-12-31, `896f3d9c`)

Branch `review/v261-daily-reading`, from v260. What it does and the rules: docs/v261/README.md. Figures: SPEED.md.
- Daily Bible Reading comes first on the front page: today's chapters, a mark for each, progress, missed readings.
- The Bible reader has Mark as Read / Unread, Next Scheduled Reading and Return to Reading Plan for a chapter opened from the plan.
- Day, month, year, missed readings and settings (own starting date, January 1 calendar, backup, restore, restart).
- English | Tagalog | Bisaya (Cebuano) in the language selector, with a globe and the word Language.
- New Believers Booklets: a page of small covers to choose from.
- Bible Drawings 10, 33, 58, 60, 61, 62 and 78 corrected: armour lines and sword, cherubims, veil, heavenly beings. No other drawing changed.

# v260 Print Studio and performance - approved and published (owner, 2026-12-31, `40fd5a27`)

Branch `review/v260-print-studio`, from v259. The owner approved the plan, the drawing standard and the corrections (subject to a final
Scripture and doctrine check). Audit and plan: docs/v260/AUDIT-AND-PLAN.md. All 78 Bible Drawings: docs/v260/DRAWINGS.md.

Phase 1 (figures in SPEED.md):
- Start download with every request counted, 340 KB enforced by `startup-browser`: front page 484 → 323 KB, Timeline 418 → 285, Print
  Studio 578 → 279. Nothing removed: lessons, Bible reader, maps, Timeline and tracts load when a page needs them, or quietly afterwards.
- Automatic updates: in the background with a true percentage, resumed after a break, every file checked before the switch, no covering screen.
- An older fault found and fixed: an update whose first question was lost waited 30 minutes. Two faults of the new loading found by tests
  and fixed: a search, and the Timeline's glide, went on while the next page was still loading.
- Full Regression: 80 of 84; the 4 others then passed after the fixes above and in the tests' own waiting. Low-end 2 of 2, stress 2 of 2.

Bible Drawings: all 78 done. Tables stay tables, flowcharts stay flowcharts, drawing 68 is unchanged (docs/v260/DRAWINGS.md).
In drawing 49 the pastor's oversight and the deacons' serving stand side by side under Christ, the Head of the church. Drawing 71 says
that the place of the trumpets in the first half is our interpretation.

Print Studio: all six sections work (FOT_PRINT_STUDIO.md). The Gospel Tracts are unchanged.

Bible chapters: the words show first (figures in SPEED.md).

Presenting from a phone: FOT_PRESENTATION_ENGINE.md, "On a phone".

Final checks (2026-12-31): Full Regression 88 of 88, low-end 2 of 2, stress 2 of 2, database update rehearsal READY on a rebuilt master.

What remains after the release (a native reader, the owner's master, real devices): docs/children-youth-ministry/ROADMAP.md, "v260".

# v259 Timeline corrections - approved and published (owner, 2026-12-30, `7fb22bf8`)

The chart shows when Bible events happened; the writing date stands only in a book's popup. Isaiah and Jeremiah event by event, book popups
in three languages, corrected prophecy ends (Daniel 2, 3, 6, 7 and 12, Revelation 12, Israel 1948), lines that can be chosen one by one, and a
"today" that follows the calendar. Schema v56. The permanent rules are in AGENTS.md. Report: docs/timeline-v259/README.md.
Also in v259, approved by the owner: coloring sheets printed and saved in Tagalog and Cebuano (`ed23b416`). AD 33 is the authoritative year
of the Cross and AD 30 is only for comparison. Full regression 83 of 83, low-end 2 of 2, stress 2 of 2.

# v258 Ministry artwork expansion - approved for publishing (owner, 2026-12-30)

51 new pictures and 136 new coloring sheets, approved by the owner: every ministry lesson except R02 Purity has a picture and a coloring sheet
that prints on A4. Schema v55. Two older faults fixed: letters too small in Doctrine Matching (Tagalog, small phones), and the Bible map
that could take the reader back. The lessons are still drafts and say so. Report: docs/children-youth-ministry/artwork-expansion/README.md.

# v257 Navigation, Study page, Seven Feasts and Timeline - approved for publishing (owner, 2026-12-30)

Six improvements the owner asked for: one Back on each page, a balanced Study page, popups of about 80% on phones, the lesson
“The Seven Feasts of Israel — Jesus Christ Revealed”, prophets and kings on the Timeline, and an icon for each kind of entry.
**Joined with the published v256 (2026-12-30).** Added since: four Timeline switches, one Back in the ministry, the Seven Feasts and the Timeline people in
Tagalog and Cebuano (drafts, waiting for a native reader), and how sure each date is. Then corrected after the owner's last
review: Hezekiah, Elijah, Titus 2:13, John 7:37-39 and the five truths kept apart (Christ's sacrifice, the Rapture, the coming in glory, Israel's
repentance, the Kingdom). Report and pictures: docs/study-navigation/REVIEW.md. Dates: docs/study-navigation/DATES.md.

# Combined review branch `claude/ministry-final-integration` (v251, 2026-12-29)

The curriculum (`31f42e59`) and the pictures (`968e1c51`), joined for the owner's test. **Not merged into `main`, not published.** Report, sizes,
open approvals: docs/children-youth-ministry/COMBINED-REPORT.md. Test: LOCAL-TESTING.md. New work for the ministry starts from this branch.
v251: the owner approved the final gallery: T26, J13 and T28 corrected, F11, R12 and 15 light layers. No artwork waits. The light layers are
used by no lesson picture yet.
v252: printing corrected: docs/children-youth-ministry/PRINT-FIX.md.

# Integration review branch `claude/ministry-integration` (owner approved, 2026-12-28)

Lessons, approved pictures and Codex's draft artwork are joined here for review. **Not merged into `main`, not published.** **Never merge this branch into `main` with git:** it holds drafts and review files. Production is built from it with `tools/release_tree.py` (docs/children-youth-ministry/INTEGRATION.md). The notes below are the history of each branch.

**Merge check, 2026-12-29: not ready for `main`**, because `main` is published by itself and the drafts would be open to everyone.
Results, plan and remaining requirements: docs/children-youth-ministry/MERGE-READINESS.md. What may go to the public is made by
`tools/public_release.py` (docs/children-youth-ministry/PUBLIC-RELEASE.md).
Final preparation: docs/children-youth-ministry/FINAL-PREPARATION.md (report), INTEGRATION-PROCEDURE.md (joining the pictures),
DATABASE-UPDATE.md (the SQLite master), LOCAL-TESTING.md (the owner's own test).

## Modules finished without artwork (v247, 2026-12-28)
All 46 activities, printed sheets, lesson plans, progress and the service-schedule button. Graphics are the last phase.
Status, known limits, remaining reviews and requirements before production:
docs/children-youth-ministry/COMPLETION.md.

# Children's pictures — continued by Claude (owner, 2026-12-28)

Codex stopped at the owner's request; Claude continues on `claude/ministry-graphics` (Codex's branch joined with
`claude/cool-curie-kzy8jy`), **not merged or published**. This task holds: `tools/fot_art_v50.sql`,
`tools/fot_static_art*`, `tests/test_fot_art_pictures.py`, `tests/test_fot_static_art.py`, `tests/static-art-browser.mjs`,
`ministry/art/`, the art parts of `docs/children-youth-ministry/GRAPHICS.md`, and `memory_database()`/`render()` in
`tools/fot_children.py`. Lessons and activities stay with the lessons task.

- One art map (SQLite) and one compositor for the app (`tools/fot_art.py` → `ministry/data/art.js`). The merge had left
  approved pictures out of `art.js`; fixed, with a test. The build now applies the whole v50 step.
- Approved by the owner (2026-12-28): the F08, F10 and F12 pictures, F10 as the single painted picture. The app shows
  them above their lessons; "Save pictures" downloads them (about 0.2 MB). Codex's layered F10 stays a draft
  (`SCN-F10-RT-03`). Still open: native-speaker check of the Tagalog and Cebuano descriptions; a size limit for the
  projector copies; the next pictures (Codex's plan: `graphics-review/FOUNDATIONS-COVERAGE.md`).
- Browser tests did not run in Claude's cloud computer (no browser there); run them on Windows.

# New illustrations paused for storybook quality review

The owner paused new illustration production. Preserve all existing drafts and the three approved F08, F10 and F12 paintings. Review the same-size side-by-side sheet in `docs/children-youth-ministry/graphics-review/quality-comparison/README.md`. Original painted character and background masters must match the approved storybook treatment before mass production resumes. Local scripts are for composing, optimizing, validating and exporting the artwork. Keep new bindings in draft on the review branch. No merge or publication.

# Batch 03 stopped — local Codex handoff

Owner stopped cloud artwork creation and requested commit/push of all work. Resume locally from `docs/children-youth-ministry/graphics-review/batch-03/HANDOVER.md`. Three original high-resolution character masters preserved (Moses, Mara, Jo); teacher generation was aborted with no output file. No Batch03 WebP/SVG exports, SQL registry updates, scenes or tests completed. No merge/publication. Earlier production plans below are superseded by this stop instruction.

# Graphics resumed — batch 02

Owner resumed production in reusable static batches. Work remains on `codex/ministry-graphics-style-review`; no merge/publication. Read Claude graphics `404182f` and curriculum `25ce8e4`, latest GRAPHICS/SQLite contract and standards. Current task owns only new `ministry/art` components, `tools/fot_art_batch02.sql`, batch-02 review/export documents and related tests. No Claude lesson/game/loader changes. Preserve approved F08/F10/F12 paintings and bindings; no duplicate optional pack engine.

Batch 02: seven reusable components, two draft F12 compositions, SQLite-only records, q80 exports, preserved masters and a separate optional offline review ZIP. Details: `docs/children-youth-ministry/graphics-review/batch-02/README.md`. Proposed additive v51 integration is coordinated in issue #19, not independently registered. Teaching scene 151,921 B exceeds the existing 100 KB target and remains draft; daily-bread scene 81,149 B fits. Next: Foundations gaps, then OT identities/settings, then Jesus/His Church. Earlier pause/scope notes below are historical.

# Graphics paused — owner request

# Current graphics review — reusable static SQLite architecture

Owner now explicitly authorizes extending the existing SQLite export pipeline. The current proof uses Claude's `art.assets` / `art.scenes` registry (review commit a5a1d82), separate painted WebP poses/background/foreground, and a small opt-in static compositor. No maintained scene JSON database, new tables, lesson/game/navigation edits or startup imports. Proposed v50 only; owner master untouched. Details and production quantities: `docs/children-youth-ministry/graphics-review/reusable-static/ARCHITECTURE.md`. Final visual/budget approval precedes pilot completion and mass production. No merge/publication. Earlier scope notes below are historical and superseded only for this explicit registry/export work.

# Foundations artwork batch 01 — Codex review only

The owner approved the revised character specifications and portrait WebP q80, and authorized one small lesson-art batch. `codex/ministry-graphics-style-review` holds only graphics assets/review documents plus the null `SCN-F12-BA-01` reservation in `content-review/children-youth/art.json`. No lesson text, game logic, renderer, loader, migration or pack code is edited. Three candidates: F08 gift, F10 Scripture before baptism, F12 Jesus teaching prayer. Detailed-scene compression is measured independently of the approved portrait setting. Claude handoff is limited to the registry and optional offline-art integration; nothing is integrated before owner visual approval. No merge, publication or mass production.

# Graphics style review — Codex (owner requested, 2026-12-28)

Branch `codex/ministry-graphics-style-review`, based on Claude review commit `96acf8575533d489060b4bbba180338ea7b84c46`.
The owner now authorizes graphics samples while Claude continues text and systems. This supersedes the earlier sequential staging for this task only. Curriculum approval is not inferred from this authorization.

Codex holds only `ministry/art/`, `docs/children-youth-ministry/graphics-review/`, and this graphics status note. No lesson, course/art source registry, engine, migration, navigation, startup, service-worker or offline-manifest edits. `GRAPHICS.md` stays unchanged; the proposed supplementary standards are in `graphics-review/VISUAL-STANDARDS.md` for later adoption. The owner selected hybrid storybook/SVG graphics and authorized pushing this review branch and samples to GitHub. Hybrid direction and palette are now provisionally approved. Revision-2 individual character pairs and optimized WebP exports are in graphics-review/characters-r2/; identities, Jesus’ appearance and matching treatments require final visual approval. Mass production, merge and site publication await owner approval.

# v256 Printed sheets and How to Play - approved and published (owner, 2026-12-30)
`main` is `865d6137`. **What remains: docs/children-youth-ministry/ROADMAP.md.**
- Bingo, crossword, teaching cards and class record follow the chosen lesson; Teacher resources has an age and lesson selector.
- Every one of the 46 activities has its own instructions in three languages (`ministry/guide.<lang>.js`), before the start and behind
  a How to Play button; printed activities carry theirs on the paper. Tagalog and Cebuano are drafts for the native review.
- Tests: `ministry-lesson-sheets-browser`, `ministry-guide-browser`.

# v255 Children and Youth Ministry - approved and published (owner, 2026-12-29)
`main` is `7945584e`. All published app files were compared with that commit, and an installed v245 updated by itself on the live site.
The lessons and translations are still drafts and say so; safeguarding and local emergency guidance are still outstanding.

# v245 Teach icon spacing - approved for publishing (owner, 2026-12-28)

Styling only: the Teach words sit 14px after a 32px icon column, all from one line; Study group headings use the same.
`tests/menu-layout-browser.mjs` checks it.

**Next (owner, 2026-12-28):** resume Children and Youth Ministry, text first; drawings and animations are added later.
It goes under Teach as the fourth entry.

# v244 navigation correction - approved for publishing (owner, 2026-12-28)

No "Pages" button, so the header is the same on all six menus; Prophecy beside "Bible story" on the Timeline; Bible map
Prophecy, Bible Survey, Cross references,
Gospel Chronology, the reading calendar, Dispensations and End times under their Study groups; small pictures beside the three Teach entries and the five Study groups.

**Children and Youth Ministry (owner, 2026-12-28):** when it is resumed, it goes under **Teach** as the fourth entry,
not under Study. Do not activate or merge the prototype yet.

# v243 six menus - approved for publishing (owner, 2026-12-28)

Menu: Home, Bible, Timeline, Study, Teach, About. Study is in five groups; Teach holds Presentation, Print Studio and
Hymnal; the other Bible and Timeline pages are under a "Pages" button. An arrangement, not a redesign. Lesson content,
search and offline downloads are unchanged. Merged without squashing: the header test reads commit `e12cb49`
(`APPROVED_HEADER` in tests/browser-support.mjs); `4a9c53b`, the header as first approved, is kept too.

## Known issues to look into (cause not yet known)

- `gospel-chronology-browser` failed once in a full run: after its last map page the address did not change to the
  Gospel page for 30 s; no page error. 12 of 12 runs passed on v243 and 12 of 12 on v242. The test already noted one
  earlier hang. Accepted by the owner for this release.
- `home-browser` failed once on 2026-12-28, run beside three other tests: after closing and reopening the app, "Continue
  where you stopped" did not reach the same scroll position within 30 s. It passed run alone. The restore code in
  js/main.js is the same as in v242.
- Updates: in repeated runs a waiting version sometimes never answered the request to switch when the menu files were
  asked for at that moment (4 of 40; v242 0 of 40). They are now loaded just after startup (0 of 36). The numbers support
  that cause but do not prove it. Anything else fetched during a switch might do the same; not tested.
- Still to do by the owner: see the update arrive on a real phone and PC.

# v242 front page - released (2026-12-27)

Live at https://prexyll.github.io/Bible-Encyclopedia/ from commit `9d827f3`, the exact tested candidate. **Front-page
development is stopped.** The owner approved the Discovery Dashboard design, then asked for a welcome picture with no
cross and the open Bible as its centre, with the oil lamp and lighted path (Psalm 119:105).

- Home is the first menu button and the page shown when the app is opened without a page. Welcome picture, three
  questions, Timeline card, four groups, "Continue where you stopped", in English, Tagalog and Cebuano.
- Children and Youth Ministry is not shown. The Timeline is unchanged. The v241 welcome screen is removed.
- `js/home.js` loads apart from the first page; pictures are drawn on the device. The first page is 340 KB of 340 KB,
  with only a few bytes to spare: anything more must load later.
- The smaller cross icons (top bar, some cards) stay as they are. The owner will have the general artwork reviewed and
  upgraded as a separate task after Children and Youth Ministry is completed.

## Release decision and the Windows time-out

- Windows run 52103146714 on `9d827f3`: Quick 5/5, Targeted `updates` 4/4, Low-End 2/2, Stress 1/1, Full 56/57.
- The one failure was a **time-out, not a failed check**: the runner stops a test at 900 s, and `update-browser` was
  stopped there while running beside other tests. It had passed alone, in the same job, in 799 s.
- The same nearness to the limit was in released v241 (871 s of 900 s in its Windows Full Regression). v242 adds v241 to
  the old releases the test updates from, which made it longer.
- Run again alone: passed on Windows in 737.5 s (run 52108874149) and on Linux in 392 s. Updates themselves were not
  slower than in a run of the v240 code on the same computer (about 5 s each against 6 s).
- Decision (owner's condition, 2026-12-27): no application defect, so v242 was released without repeating Full Regression.
- Afterwards (approved by the owner and merged): the update tests run alone, and the older releases have a test of their
  own, `update-history-browser`. All 37 assertions and 19 steps of the former single test are still there, every one of
  its 24 measured results comes from one of the two, and an installed v241 app was added. Both passed on Linux (344 s,
  115 s) and Windows (630 s, 208 s; run 52111886643). The time limit is unchanged. `targeted updates` no longer includes
  the older releases: they run in Full Regression or `targeted history`.
- **Front-page and testing-system development are stopped** (owner, 2026-12-27).

## Live check after publishing

A device that had the live v241 with saved settings, schedules, church details and media: the installed app and a browser
tab each updated by themselves in 5 s, showing only the two update messages. 15 saved settings (tab: 9) and the media
file unchanged; 292 hymns, 20 tracts and the Timeline the same; Home first; "Continue where you stopped" opens the chapter
read, also after closing the app. With no network: 27 pages open, front page and Continue work, data unchanged. A first
visit on a phone-sized screen shows the front page. No page errors.

Measured start-up with no page named, v241 against v242 (seconds until title, text and buttons can be used; new /
returning reader; medians of 7 on one Linux computer, slowing imitated, not a real phone):

| | v241 | v242 |
|---|---|---|
| Normal | 0.10 / 0.13 | 0.10 / 0.09 |
| Processor 6x slower | 0.43 / 0.76 | 0.47 / 0.45 |
| Slow internet | 3.7 / 3.5 | 3.6 / 3.6 |
| Very slow internet | 11.4 / 10.5 | 11.1 / 11.1 |

The owner accepted differences of up to 0.6 s. Still not checked: a real phone, an old computer, and the owner's reading
of the Tagalog and Cebuano words on the new page.

# Children and Youth Ministry - Claude's phase (owner, 2026-12-28)

Resumed from v245; it replaces the earlier note that Codex was preparing it. Text first; drawings and animations later.
On the review branch `claude/cool-curie-kzy8jy`, **not merged or published**:

- Level 2 (Old Testament): all of T01–T41 written in English for three ages (123 lessons, draft; T06–T10 direction
  approved with corrections, applied; T11–T41 not reviewed). Tagalog and Cebuano drafts written.
- **Owner, 2026-12-28:** write the whole curriculum in English first; translate only reviewed content. Lengths
  (flexible): ages 3–6 300–450 words, 7–12 600–900, 13–18 900–1,400, with no filler. Youth lessons carry context,
  doctrine, right division, cross-references, application and hard questions. Young children get short whole verses.
- Lesson lengths (owner, flexible): ages 3–6 300–450 words, 7–12 600–900, 13–18 900–1,400; meaningful teaching, not filler.
- **All 335 English lessons are written** (2026-12-28; all draft, not yet approved). Level 3 (108), Level 4 (39) and the
  20 youth Real Life lessons. Owner's doctrinal decisions applied: tongues were actual languages and the apostolic sign
  gifts served their purpose (1 Corinthians 1:22; 2 Timothy 4:20); the Great Commission is the local church's work;
  Israel and the Church are distinct; Acts 8:37 stays; infants as in the FOT lesson (2 Samuel 12:23); suicide with
  eternal security plus safeguarding and professional help; Christ died for all, received through faith.
- Enrichment and doctrinal pass done: T01–T41 lengthened (averages about 320 / 600 / 810 words for ages 3–6 / 7–12 /
  13–18; the youth versions are still under the suggested 900) and the infants answer aligned with the FOT lesson.
- **All 335 lessons now exist in English, Tagalog and Cebuano** (2026-12-28; 1,005 files, all draft). Tagalog and
  Cebuano are machine drafts that need a native speaker of each. Claude's graphics production stays paused.
- Built since: each lesson links to its own activities (quiz index made from the SQLite master), a classroom view,
  printed student and teacher sheets, teacher resources, and three more games (Flashcards, Where is it written?,
  Book Groups). The classroom view is not yet part of the Presentation Control Center.
- Codex has new commits on `codex/ministry-graphics-style-review` (head 05668fc: artwork, schema v50). They touch
  `tools/fot_children.py`, `tools/fot_art.py`, `tools/fot_master.py`, `art.json` and `PLAN.md`, which this branch also
  changed, so a merge needs a planned step. Nothing was merged.
- Curriculum: `docs/children-youth-ministry/PROPOSAL.md`. The owner approved the three English samples (2026-12-28).
- Level 1: Foundations is written: F01–F15 for three ages, English with Tagalog and Cebuano drafts (135 files in
  `content-review/children-youth/`, schema v49). **All are marked `draft`**; do not publish unapproved drafts.
- Built: Teach's fourth entry; the optional offline ministry pack (per language, all ages, updates by itself);
  11 activities (`ministry/games.js`): Trivia, True or False, Who Am I?, Detective, Complete the Verse, Scramble,
  Disappearing Verse, Matching, 66 Books, Timeline, Sword Drill (not for ages 3–6). Three levels, optional timers, one
  player or two teams. New writing in `content-review/children-youth/bank.json` (draft).
- Pictures (owner, 2026-12-28): assets and layered scene compositions live only in the SQLite master; a static
  compositor (`tools/fot_art.py`) and a separate optional picture download are built (GRAPHICS.md). None yet. Codex's samples are
  on `codex/ministry-graphics-style-review`, not merged.
- Before release (owner, 2026-12-28): Scripture and doctrine review; native-speaker Tagalog and Cebuano review; SQLite
  export and verification including the latest lessons, on the owner's master; final offline and update tests;
  `node tests/run.mjs lowend` and `stress`.
- Schema v48: Colossians 3:17 and 3:23 (KJV) read "whatsoever", not "what soever".
- SQLite: replaying v13 to v49 matches the checkout (469 files, no difference; `tools/fot_replay_check.py`). The owner's
  own master database is **not tested**; see `FOT_MASTER_EXPORT.md`.
- Not done: the owner's review of the lessons; native-speaker review of Tagalog and Cebuano; places and journeys,
  spaced memory review, Quiz Show and the later activity stages.

## Bible Activities and Games roadmap (owner, 2026-12-28; 14 activities built, awaiting review)

For individual, family, Sunday school, youth fellowship and church competition use. 46 formats in six groups; full list in
PROPOSAL.md section 9:

1. Bible Knowledge: trivia, true or false, characters, quotations, riddles, detective challenges, mysteries.
2. Scripture Memory: missing words, scramble, disappearing verses, flashcards, references, correction, spaced review.
3. Navigation and History: Sword Drill, 66 books, categories, chronology, geography, journeys, family trees, kings,
   prophets, prophecy matching.
4. Word Games and Puzzles: crosswords, word searches, bingo, matching cards, secret messages, Bible Taboo, escape.
5. Doctrine and Christian Living: fact or tradition, rightly dividing, salvation, doctrine matching, situations, Gospel
   sharing, apologetics.
6. Classroom and Group: Quiz Show, team play, progressive difficulty, charades, drawing challenges, treasure hunts, peer
   teaching, guided discussion.

Written teacher instructions: object lessons, recitation, storytelling, Gospel sharing practice, family activities,
short Bible messages.

Rules: one reusable question bank in the SQLite master, linked to FOT lessons, references, ages, categories and
difficulty; every answer checked against Scripture and FOT doctrine; KJV, Ang Dating Biblia and Bugna; individual, team
and later projector use; optional timers, adjustable difficulty, encouraging feedback, progress on the device only; no
accounts, online leaderboards or children's personal information; offline; later A4 worksheets through Print Studio;
loaded separately, 340 KB start-up limit kept; no new drawings or animations.

Order: curriculum and text samples approved, then a small engine with the simplest games, then progressively. Never all
formats at once.

## Division of work (owner, 2026-12-28; temporary)

1. **Claude** completes curriculum, lessons, translations, question bank, text games, activity engines, classroom
   functions, printables and offline architecture. No new artwork.
2. After that is approved, **Codex** does graphics, illustrations, animations and visual standards.
3. Then **both** may make artwork under the shared style guide.

Never the same branch or files at the same time; read the documentation first. IDs, asset structure, integration points,
style guide and Codex's checklist: `docs/children-youth-ministry/GRAPHICS.md`.

Earlier work, made from v241, is kept on `codex/children-youth-ministry-planning` and `preserve/children-youth-2026-12-27`.

# v241 usability and consistency - released (2026-12-27)

**Released as v241.** The owner approved it in principle (up to about 40 ms slower accepted, with no noticeable
slowdown, freezing or growth in memory) and asked for the merge once the remaining checks passed. `main` was
fast-forwarded to `2c7a7f1` (branch `claude/v241-usability`, built from `aedbde3`), so the published app is exactly the
tested commit.

Release record:
- Tests on `2c7a7f1`, Linux: Full 56/56, Low-End 2/2, Stress 1/1, Targeted updates 4/4. Windows (one run, branch
  `claude/windows-v241`): Quick 5/5, Targeted updates 4/4, Full 56/56, Low-End 2/2, Stress 1/1.
- GitHub Pages deployment succeeded; all 575 files compared on the live site are byte-identical to `2c7a7f1`.
- A real v240 installed app and browser tab, set up from the live site before publishing, updated by themselves (6 s
  each, the two approved messages, nothing clicked). Saved settings and the media file were unchanged; 292 hymns and 20
  Gospel Tracts before and after.
- With no network at all the updated app opened 27 pages with no error.
- A new visitor to the live site on a phone-sized screen got the welcome, the four starting rows and the legend.
- Not checked: a real phone or old computer.

Task (owner, from using v240): a first-open welcome, a Timeline legend and fewer rows for new readers; one AD 33 /
AD 30 chronology everywhere; a true Timeline Reset; no endless "Loading"; Tagalog and Cebuano interface words.

Done:
- Welcome (new readers only, not when a link is opened): title, motto, short explanation, Bible, Study, Timeline and
  Presentation. New readers start with four Timeline rows (Bible, Prophecy, Israel, Church); saved choices stay.
  "Legend" button on the Timeline ("?" on phones).
- One rule in `js/core.js` moves every date that hangs on the year of the Cross. Daniel's Seventy Weeks stays
  AD 33 and says so. Under the default AD 33 some map dates that were written for AD 30 now read AD 33 too.
- Reset: AD 33, even eras, the four rows, all of time, from the top. It touches no other setting.
- Loading: a file with no answer after 60 seconds is told as failed and can be tried again, never downloaded twice;
  the Bible reader has "Try again"; the "Loading" note goes as soon as the page is ready.
- Tagalog and Cebuano: controls, buttons, headings and menus (`js/ui-words.js`, loaded only for those languages).

Found while testing and fixed before release, each with a test:
- "How the whole Bible connects" could redraw after it was left and raise a page error (also in v240).
- The moving Timeline glided on during the first change of language.
- The Legend button pushed Reset off a phone held sideways and squeezed "All time" away; longer Tagalog words added a
  third toolbar row on upright phones. Seen in the screenshots, not caught by any test then.

Changed protected checks: the exact edits to `js/bible.js`, `js/timeline.js`, `js/prophecy.js` and
`js/biblestory.js` are listed in `tests/approved-v241.mjs`. Two older tests changed only their setup
(`tests/browser.mjs` opens as a returning reader; `tests/timeline-leave-browser.mjs` zooms in before an arrow key).

Measured (v240 against v241, same Linux computer, processor slowed by Chrome, medians; not a real phone):

| | v240 | v241 |
|---|---|---|
| Start to Timeline, 6x slower, new reader (20 runs each) | 990 ms | 958 ms |
| Start to Timeline, 6x slower, returning reader (20 runs each) | 933 ms | 936 ms |
| Open Prophecy, 6x slower (5 runs each) | 353 ms | 387 ms |
| Open a Bible chapter, 6x slower (5 runs each) | 191 ms | 193 ms |
| First visit, slow / very slow connection (5 runs each) | 3.6 s / 10.2 s | 3.6 s / 10.7 s |
| First page | 337 KB | 339 KB (limit 340) |
| Memory after a tour and a search | 18 MB | 18 MB |

A 94 ms difference in start time in the five-run sample did not appear in the 20-run one. The update from v240 is about
300 KB compressed (worked out from the changed files, not measured); 136 KB of it is the regenerated teaching library.

Not done, and limits:
- Article titles, story part names, the drawings' own text and many Study and About sentences are still English in
  Tagalog and Cebuano. Scripture and hymn lyrics are not translated by design. The new wording needs a native check.
- Someone who opens the downloaded folder by double-click and never saved anything is treated as new.
- Not tried on a real phone or old computer.
- Open issues #10 (chronology test hang), #12 (hymn JSON import) and #18 (Windows offline test) are not part of this
  release.

# v240 stabilization: hidden faults, slow devices and slow internet - released (2026-12-27)

**Released as v240.** The owner approved commit `f589232` (branch `claude/stabilize-v240`, built from `128e97a`);
`main` was fast-forwarded to it, so the published app is exactly the tested commit.

Release record:
- Tests on `f589232`: Linux Full 52/52, Low-End 2/2, Stress 1/1, Quick 5/5, Targeted updates 3/4 (issue #17, a test
  step). Windows, two runs in a row: Full 52/52, Targeted 4/4, Quick 5/5, Low-End 2/2, Stress 1/1.
- GitHub Pages deployment succeeded; all 572 app files on the live site are byte-identical to `f589232`.
- A real v239 installed app and browser tab, set up from the live site before publishing, updated by themselves (4 s and
  5 s, the two approved messages, nothing clicked). Saved settings, church details, schedules, the presentation
  background and a media file were unchanged; 292 hymns and 20 Gospel Tracts before and after.
- With no network at all the updated app opened 26 pages with no error.
- The Search, Timeline and Bible reader regression tests pass against the live site. The update-screen fix cannot be
  forced on the live site; it is in the served code and its test passed on this commit.
- Not checked: a real phone or old computer.

Known issues left: #17 (correction on `claude/fix-takeover-test`, not included), #10 (chronology), #12 (hymn JSON),
and the limits below.

Task: fix the Search and Timeline page errors and join them with the v240 update fix; test slow computers, slow
internet and quick navigation; make those permanent rules. Accept when: each fault has a test that fails without its
fix; results and appearance are unchanged; Full Regression passes on Linux and twice in a row on Windows.

Fixed (each on its own review branch):
- #15 Search (`claude/fix-search-leave`): leaving after choosing Old or New Testament raised a page error, and an older
  search could overwrite a newer one.
- #11 Timeline (`claude/fix-timeline-leave`): leaving while it moved raised a page error and threw the remembered view
  back to the start (also when changing language).
- #16 Bible reader (`claude/fix-reader-leave`, found now, live in v239): after Compare, Plus or a translation button,
  moving on could write the earlier chapter's verses under the new chapter's heading.
- #14 Updating screen (`claude/fix-update-screen-race`): see the entry below.
- Slow internet (`claude/low-end-loading`): a search that was left went on downloading all 66 books. It now asks for 8
  at a time and stops when left.
- Testing and rules (`claude/testing-requirements`): see [TESTING.md](TESTING.md).

Why the tests missed these: they waited for each page to finish before moving on, ran on a fast computer where files
arrive in milliseconds, had no case for a failure between two update steps, and six did not listen for page errors.
The faults showed only now and then on a slow Windows machine. No test clicked a reader button and then left.

The new error guard also found the tests' own injected scripts failing silently on the browser's blank and "no
connection" pages (three tests); those scripts now run only where the app is. No app error was behind them.

Changed protected checks: `js/bible.js` and `js/timeline.js` are frozen except for listed changes. The exact edits are
listed in `tests/approved-v240.mjs` and `tests/approved-v240-timeline.mjs`; nothing else is let through.

Measured (`tools/measure-lowend.mjs`, v239 against v240, same Linux computer; slowed Chrome and an imitated network
over HTTP/1.1, not a real phone):

| | v239 | v240 |
|---|---|---|
| Leave a search at once, open John 3 (slow connection) | 9.3 s | 3.3 s |
| Book files asked for after leaving that search | 62 | 5 |
| Downloaded after leaving it | 1,484 KB | 545 KB |
| Full Bible search on the slow connection | 11.4 s | 12.2 s (slower) |
| First visit, slow / very slow | 3.6 s / 10.7 s | 3.6 s / 10.7 s |
| Start on a processor 6× slower | 0.8 s | 0.8 s |
| Memory after a tour and a search | 18 MB | 18 MB |

Page changes at 6× slower, old and new alternated 14 times: Prophecy 337 / 342 ms, Bible chapter 176 / 190 ms (ranges
overlap). Update download: v238 to v239 was 58 KB; v239 to v240 is 68 KB (7 changed files of 2.3 MB of app files).
Search results in three languages (27 lists) and 16 screens are identical to v239.

Not done, and limits:
- A file that never arrives leaves "Loading" on that page until the browser gives up; the rest of the app keeps
  working. A "Try again" note would be new words on screen: proposed, not added.
- Animations were not changed: the figures did not show a need. Frame rate during animation was not measured.
- Not tried on a real phone or old computer, or over HTTP/2 as GitHub Pages serves (a full search may cost more there).
- The error guard does not see errors inside the service worker.
- #10 and #12 are not part of this release.

Readability for elderly users, measured on a 360 px phone (nothing changed; proposals for the owner): body text is 16
px; the prophecy drawing's labels come out under 13 px high (214 of 215); most text on the Timeline and More pages is
under 16 px; many buttons are smaller than 44 px (About 35 of 40, lesson page 39 of 45).

# Updating screen after a failed install - v240 review (2026-12-26)

Branch `claude/fix-update-screen-race` (issue #14). Released in v240.
- When an install failed while the app was asking whether another window was busy, "Updating Foundation of Truth" was
  still put up and stayed until the 20-second safety timer. The app now looks at the new version after that question,
  and shows nothing if the install has failed (`openUpdated` in `js/main.js`). Nothing else in updating changed.
- `tests/update-browser.mjs` makes the install fail at that exact moment (fails on v239, passes now) and checks that a
  failure with the screen already up takes it down within 3 seconds. v239 is added to the released versions.

# Faster browser tests (2026-12-26)

Approved by the owner and merged into main on 2026-12-26 (`4b062d5`, same content as the tested `6854e57`). Tests,
documents, one workflow and `.gitattributes` only: no app file, no version change.
- Checks on `6854e57`: Linux Full Regression 47 of 48, then 48 of 48 (the first failure: issue #14, the Updating
  screen). Windows Full Regression 47 of 48, then 48 of 48 (the failure: issue #15, the search page); Windows Quick
  5 of 5 and Targeted `updates` 4 of 4 both times. Both faults are older app faults, so those two tests can still fail
  now and then until they are fixed.
- Three levels in [TESTING.md](TESTING.md): `node tests/run.mjs quick`, `targeted`, `full`. Four browser tests at a
  time; the two speed tests alone. Before: 34 min 53 s for the browser tests one at a time.
- The long Timeline ending test is now four tests. Every check the old one made is still made (1,780 recorded in both);
  only the "no page errors" check now runs once in each file.
- The prophecy lines test never zoomed: it looked for a button that does not exist and ignored the 30-second wait.
  It now zooms with `#zi` and fails when zoom or drag is broken. It takes 58 s instead of 506 s.
- A failed browser test keeps its log and screenshots in `work/test-results/failures/`.
- Windows (GitHub's Windows machine, "Tests on Windows"): the first run passed 46 of 48. Fixed: Git there changed line
  endings, so two database tests failed (`.gitattributes`); one test needs the Python package `pypdf`; and
  `fot-display-verify` assumed animations are on. Not tried on the owner's own computer.
- Kept as separate issues, app not changed: Gospel Chronology test hang (#10), Timeline page error when leaving while it
  moves (#11), hymn JSON exported but never imported (#12), Updating screen after a failed install (#14), search page
  error after choosing a Testament (#15).

# Quality and anti-AI-slop acceptance gate — documentation review (2026-12-26)

The owner requested a permanent quality standard for Foundation of Truth. See [QUALITY-STANDARDS.md](QUALITY-STANDARDS.md); AGENTS.md requires it before development or content work. Its purpose is to verify the real outcome, Biblical accuracy, integration, regression and visual evidence, not to add new features. No runtime, data, version or existing lesson change; documentation-only review. Do not merge or deploy without explicit owner approval.

# Automatic updates for every reader - v239 (2026-12-26)

Branch `claude/fot-instant-update`. Approved by the owner and merged to main on 2026-12-26.
- Cause of "it no longer updates when opened": since v221 a new version waited until the page was not being read. Any
  tap, key or wheel in the last 5 seconds, or any scrolling down, put it off, F5 did not help, and nothing but a thin
  "Update Available" bar said so. Before v221 it switched at once.
- Now: checked at every opening and fetched before use, with "Updating Foundation of Truth. Please wait…"; no button and
  no confirmation; while in use it waits for a page change, the window being put away, or two quiet minutes.
- Only changed files are downloaded. Saved settings, schedules, church details and media are not touched.
- Permanent requirement recorded in AGENTS.md; behavior in SPEED.md, "How updates reach a phone or computer".
- Published: main `d2b9ba4`, GitHub Pages deployment succeeded on 2026-12-26. All 572 published app files are the same
  as in main; the site shows v239.
- Checked on the live site with browsers that had v238 and saved data: a tab, a phone-sized screen and the installed app
  with its offline library updated by themselves in about 8 seconds, kept the saved data and media, reloaded once and
  worked with no internet. A LIVE presentation and a Teaching Mode session stayed untouched through the release, then
  updated 3-4 seconds after they ended.
- Tests: 267 JavaScript, 107 Python and all 43 browser test scripts passed before the merge; `tests/update-browser.mjs`
  passed again on the published code with a Teaching Mode case added. It runs several releases in a row (v240 to v245)
  on a local server; the live site itself has only had the one release, v238 to v239.
- Open: not tried on a real iPhone, Android phone, Safari or Firefox; phones were emulated in Chromium.
- Open: the old page can show for a moment while the check runs, before the "Updating" screen.
- One time only: devices on v238 or earlier take this update under the old rules (left idle at the top of a page, or
  closed completely and opened again). Those rules have no print guard, so on a phone a print preview open at that
  moment could be interrupted (not tested). From v239 printing is protected.

# Tract typography and closing words - v238 (2026-12-26)

Branch `claude/gospel-tract-typography`, on top of main `fe3ae4d` (v236). Owner approved the Scripture typography and
closing words in principle and asked for final changes. Approved and merged to main on 2026-12-26.
- Bible quotations are set in Source Serif 4 Medium Italic, larger than the explanations, beside a gold rule with a
  bold upright reference. Modern and Ink Saving verses are stronger still. Verse wording is unchanged.
- All 20 tracts and cards close with "After You Are Saved" in three languages (owner's words). No baptism sentence and
  no picture beside them; the paragraph is set larger where there is room. The Baptism tract keeps its baptism cover.
- The simple footer is unchanged.
- New: **Larger print** for the Pocket Card (folded, 2 per sheet, about 13-point verses).
- SQLite step v47 (`tools/fot_print_v47.sql`); v46 is frozen. Tried by upgrading a rebuilt v45 master (and the v46 made
  from it), not the owner's own file: no existing row is lost or changed; only print tables and `schema_migration` change.
- Fixed: the released code (main `fe3ae4d`) refuses step v46 on an existing master, because four older validators stopped
  at schema v45. Upgrade with v238 or later.
- Fixed: a master first built before the hymn file existed did not export `data/fot-english-hymns.js`, so
  `fot_sync_master.py` said NOT SAFE. It now writes the file from the hymn tables. Upgrades from v45 of both an old and a
  new rebuilt master report SAFE, with all 292 hymns and no row lost or changed.
- Offline: an installed v236 moves to v238 by itself and then works with no internet.
- Release checks on the merged code: 267 JavaScript, 107 Python and all 42 browser tests pass. Offline: after the update
  from v236, 240 tracts in three languages were made and three PDFs printed with no internet; saved church details,
  settings, schedules and media stayed.
- Published: main `b6e635a`, GitHub Pages deployment succeeded on 2026-12-26. Live check: every published file is the
  same as in main; the site shows v238; 180 tract versions were made and all three languages printed with the network cut.
- Test fixes merged with it (`claude/fix-stale-browser-tests`): old expectations only. The prophecy charts and the
  hymnal are not changed.
- Open: no screen imports a plain hymn JSON, so a file made by "Export hymn JSON" cannot be read back (import was
  removed from Presentation in v200). The two sample hymn titles in the old editor went with the v177 redesign; no
  note says whether that was meant.
- Open: the slowest browser tests (`prophecy-lines`, `timeline-end`) take about 8 minutes each.
- Owner to do: print a sheet on a real printer and let an older reader try it; have a native speaker read the Tagalog
  and Cebuano.

# All 20 Gospel tracts - v236 review (2026-12-26)

Same branch, `claude/gospel-tract-print-studio`. The owner approved the Full, Compact and Pocket Gospel Card formats
and asked for the other 17 tracts. For owner review; do not merge or deploy without approval.
- All 20 tracts in KJV, Ang Dating Biblia and Bugna, each in the three formats, with 16 new cover drawings.
- SQLite step v46 was regenerated again (it is not yet on the owner's master). If an earlier v46 was applied to a copy,
  start again from the v45 backup.
- Wording follows the printed verse in all three languages (Luke 23:42 has "Lord" only in the KJV, so the thief tract
  does not say he called Him Lord in Tagalog or Cebuano).
- Where Bible believers differ (rapture, eternal security, infant baptism, sprinkling, soul sleep), the tract says
  "we understand" and names the other view.
- Owner to do: read the Tagalog and Cebuano wording (`content-review/gospel-tracts/REVIEW.md`), check the teaching of
  the 17 new tracts, and print a test sheet on a real printer.
- Not started: the other five Print Studio sections.

# Print Studio content formats - v235 review (2026-12-26)

Same branch, `claude/gospel-tract-print-studio`. The owner approved the studio and the five designs for further work and
asked for this before the other 17 tracts. For owner review; do not merge or deploy without approval.
- **Full**, **Compact** and **Pocket Gospel Card** replace the automatic wording. The number per sheet no longer
  changes any words or verses; unreadable layouts are warned about and Print asks first.
- Card words and verses are in each `.tract` file. SQLite step v46 was regenerated (it is not yet on the owner's
  master). Three tract changes for grace through faith: Ephesians 2:8-9 and Romans 4:5 are now main verses, and the
  Romans Road short line at faith states it.
- New label "See also" in three languages. Sizes and the rules of each format: `FOT_PRINT_STUDIO.md`.

# Gospel Tract & Print Studio - v234 review (2026-12-26)

Branch `claude/gospel-tract-print-studio`, from main `6b4a63a` (v233). For owner review; do not merge or deploy without approval.
- New section **Print Studio**, loaded only when opened. First batch: the studio and 3 of 20 tracts in KJV, Ang Dating
  Biblia and Bugna, five designs, all paper and fold choices, church details and QR code. Details: `FOT_PRINT_STUDIO.md`.
- SQLite step v46 (`tools/fot_print_v46.sql`) adds only new `print_*` tables. Tried on a new master; the owner's v45
  master is not updated yet (`fot_sync_master.py`).
- The menu now folds into **More** below 1580 px (was 1460), so the new item does not cover the search box.
- Owner to do: read the Tagalog and Cebuano wording (`content-review/gospel-tracts/REVIEW.md`) and print a test sheet on
  a real printer.
- Not started: the other 17 tracts and the other five Print Studio sections.

# Publication v218: Baptism Step 2 and projector text (2026-12-25)

The owner approved both on 2026-12-25 and asked for them to be combined and merged into main. The two entries below
are their review notes; their "do not merge" lines are answered by this approval.

# Projector (second screen) text size - v217 review (2026-12-25)

Branch `claude/projector-text-size`, from main `284dae3` (v215). For owner review; do not merge or deploy without approval.
- The slide takes the projector window's shape (same area as 1280x720), so there are no bands and the letters are as
  large as the screen allows. The text is divided again when the window opens, moves, resizes or goes full screen.
- Teaching text 45-54 pt (was 34.5 pt, shrinking to 21); verses 45-72 pt; headings and references larger.
- Hymn lines are 34.5 pt or larger; 13 of 292 English hymns divide a verse (main: 4).
- Long text is measured and put on more slides. A- / A+ (70-140%) in Live Output and on the projector window.
- Code: `js/fot-slides.js`, `js/fot-show.js`, `js/fot-content.js`, `css/fot-stage.css`, `fot-live.html`.
- Test: `tests/projector-text-browser.mjs`. Not tried on a real projector or second monitor.
- `claude/baptism-audit` also changes the version lines (v216); whichever merges second keeps the higher number.
# Baptism, New Believers Step 2 - v216 review (2026-12-25)

Branch `claude/baptism-audit`, from main `284dae3` (v215). For owner review; do not merge or deploy without approval.
- Step 2 opens with the Four Rights (candidate, mode, authority, purpose), then examples, infant baptism, water and
  Spirit baptism, church fellowship, after baptism; then the earlier step, review questions and links.
- SQLite step v36 (`tools/fot_baptism_v36.sql`) changes only step 2 of the course. The owner's master is not updated yet.
- Lesson 26 and theology are unchanged. Theology 144 is flagged: `content-review/baptism/THEOLOGY_144.md`.
- Test: `tests/baptism-browser.mjs`.

# Study menu: one entry for Jesus' life - v215 review (2026-12-25)

Branch `claude/jesus-menu-only`, from main `f7d86d2` (v213). For owner review; do not merge or deploy without approval.
- Navigation only: the Gospel Chronology entry is hidden from the Study menu.
- Jesus' Life and Ministry opens the 52 lessons as before. No lesson, data, KJV, map or SQLite change.
- The 320 events still open at `#/study/gospel`, `#/gospel`, the link under each Bible chapter and the Teaching Library.
- Replaces `claude/jesus-life-unified` (not to be merged). Test: `tests/jesus-menu-browser.mjs`.

# Next phase, not started: group parallel Gospel passages (owner, 2026-12-25)

Do not implement until the navigation correction above is done, and do not merge or deploy without approval.
For the 52 Jesus Ministry lessons: group Matthew, Mark, Luke and John passages that tell the same event under one
event heading, in a consistent order, each in its full KJV wording, with a brief note on what each Gospel adds.
No combined or invented quotation. Keep different events separate. Lesson texts and order stay unchanged. Use the
320 chronology records to find the parallels. Keep references, maps and Presentation working.
Audit the proposed grouping with the owner before changing the lesson renderer.

# Writer for all 66 books, with the Three Requirements - v213 review (2026-12-25)

Branch `claude/survey-writer`, from main `a4791d5` (v210), with `claude/three-requirements` merged in. For owner review; do not merge or deploy without approval.
- Every Bible Survey book has a Writer line: 42 named from Scripture, 13 traditional, 11 not explicitly identified.
- The lecture notes' own writer line is unchanged and shows as "Writer in the lecture notes" where it says something more.
- God is named as the divine Author at the start of Bible Survey. Labels say "Writer" (Bisaya "Magsusulat").
- SQLite step v35 adds only the writer entry to the 66 survey records. The owner's master is not updated yet.
- Test: `tests/survey-writer-browser.mjs`.

# Three Requirements of God - v211 review (2026-12-25)

Branch `claude/three-requirements`, from main `a4791d5` (v210). For owner review; do not merge or deploy without approval.
- Five Things shows three headings with their verses; the explanation is in Three Standards of God.
- SQLite step v34. The owner's master is not updated yet. Details: `content-review/three-requirements/AUDIT.md`.

# Teaching Library in Presentation - v210 review (2026-12-24)

Branch `claude/presentation-teaching-library`, with main v209 (the Cana wine study) merged in. For owner review; do not merge or deploy without approval.
- Presentation > Teaching Library replaces the Lessons selector, with the 52 Jesus Ministry lessons under Life of Christ.
- After any teaching data change run `node tools/build-library.mjs`. Details and checks: `FOT_TEACHING_LIBRARY.md`.

# Jesus lesson list in one column - v208 review (2026-12-24)

## v209: wine study beside lesson 8 (branch `claude/cana-wine-study`; owner approved the merge)

- New page `#/study/lesson/wine`, linked from lesson 8 and back. Not one of the 52 lessons; no chronology change.
- Also in search, the Lessons list and the Content Library (Presentation Control).
- SQLite step v33 (new tables only); `data/related-studies.js` is generated. The owner's master is not updated yet.
- Text: `content-review/cana-wine-study/STUDY.md`; audit and choices: `AUDIT.md` in the same folder.

Branch `claude/jesus-lesson-list-layout`, from main `1219b2e`. For owner review; do not merge or deploy without approval.
- The list is one column: the eight periods of the Gospel Chronology, lessons 1-52 under them in order. Layout only.
- Each lesson page also takes its period name from the Gospel Chronology (this corrects lessons 20 and 48). The older
  `p` value stored with those two lessons is no longer shown; the data itself is unchanged.

# Jesus' Life and Earthly Ministry: 52 lessons - v207 (2026-12-24)

The owner approved publishing the 52 lessons for online review. Merged with main `320b7fd` (New Believers, v206 layout).
- Study > History and chronology > Jesus' Life and Ministry. They cover all 320 Gospel Chronology records; data loads only on use.
- Schemas v31 (Gospel chronology) and v32 (lessons) follow main's v30. The authoritative master still needs them:
  `python tools/fot_sync_master.py --master <file> --folder <new folder>` backs up, applies them and compares.
- `export` refuses a master older than the app. Lesson drafts: `content-review/jesus-ministry-teaching-audit/`.
- Open: map entries dated on the AD 30 scheme, and the wise men under Isaiah 60:3 in the prophecy chain.

# New Believers panel without a border - v206 review (2026-12-24)

Branch `claude/course-panel-border`, from main `dc7b10b` (v205). For owner review; do not merge or deploy without approval.
- The course on Study > Lessons has no box or border and is laid out like the other sections. CSS only; no lesson or Scripture change.

# New Believers discipleship course - v205 review (2026-12-24)

Branch `claude/new-believers-discipleship`, with main `6d17060` (v204 Gospel chronology, owner approved) merged in. For owner review; do not merge or deploy without approval.
- Study > Lessons starts with "New Believers — Growing in Christ": 14 steps that reuse existing lessons and theology studies. No lesson was changed and the count stays 129.
- Schema v30 (`tools/fot_discipleship_v30.sql`) adds two tables; `data/discipleship.js` is the export, loaded only on Lessons.
- Audit and open questions: `content-review/new-believers/AUDIT.md`.
- Gospel chronology is unchanged: 320 records, 52 groups. Tithing and baptism wording: `content-review/new-believers/WORDING_REVIEW.md`.
- Open: v204 is not in the SQLite master (see `FOT_MASTER_EXPORT.md`, Schema v30).

# Bible map atlas - v192 review (2026-12-23)

Branch `claude/fot-visual-audit`. For owner review; do not merge or deploy without approval.
- Atlas maps from Natural Earth and elevation data, corrected routes and certainty labels. Report and evidence: `content-review/visual-audit/MAP_REPORT.md` and `MAP_CORRECTIONS.md`.
- Source data stays outside the repository (`work/geo/`). `tools/fot_map_geo.py` builds the shipped map files.

# Visual teaching and Bible atlas audit - research only (2026-12-22)

Branch `claude/fot-visual-audit`, from v190 `25317de`. Report: `FOT_VISUAL_AUDIT.md` (section 11 is the map redesign proposal).
- Nothing is implemented or approved. Do not add graphics or restyle maps until the owner picks a phase.
- Order proposed: figures in Presentation and Teaching Mode, high-priority diagrams, map accuracy and labels, atlas style, new maps, the rest.
- Limits: no new first-page bytes (314 of 340 KB used), lazy loading, offline, no map tiles or libraries.

# Era names, Study group and Calendar converter - v190 review (2026-12-22)

Branch `claude/fot-rightly-divided`. For owner review; do not merge or deploy without approval.
- Timeline: every era picture is named inside its own width (more lines, smaller, short name or upright). Slivers under about 20 pixels keep a hover or tap name. Light themes show the date line clearly.
- Study: a fourth group, Calendars and Biblical Time, links to the existing calculators and calendar lessons.
- Calendar: the existing Jewish hours and watches converter also appears on the Calendar page.

# Testing fixes - v189 review (2026-12-22)

Branch `claude/fot-rightly-divided`. For owner review; do not merge or deploy without approval.
- Comparative Religion: search, category and sort sit directly under the introduction.
- Search: a Tagalog or Cebuano verse search with no result shows King James results and says so; the search bar stays in full-screen view on a search page and is wider on middle-size windows.
- Timeline: angel, Satan and demon bars show their whole names (the coloured strip still marks only their years); era pictures are no longer cut off at the top.

# Curriculum lessons 103-129 - v188 review (2026-12-22)

Branch `claude/fot-rightly-divided`, on top of the unmerged `claude/fot-smart-bible-search`. For owner review; do not merge or deploy without approval.
- Nine new Lessons groups. 103-118 are the 16 studies (rightly dividing, Satan, Cain, infants, soul sleep, Calvinism, sign gifts, sound doctrine); 119-129 are Why Baptist and Biblical Music.
- Schema v26: these lessons load after the first page (`data/curriculum-lessons.js`, `js/curriculum.js`). Lessons 1-102 are unchanged.
- The Satan lesson has a ten-step timeline that opens the existing main timeline. No new dates.
- The two Eden drawings show plain purple fruit, not an apple-red one.

# Combined release v176 (2026-12-22, owner approved)

Branch `claude/fot-release-v176` joins the three reviews below: Bible Study Notes inside the Bible and Lessons, clear prophecy lines in all five themes, and Comparative Studies as their own Study category.
- Fixed: on a sideways phone, a tap on a prophecy line at the right could open the drawing page. The panel opened under the finger and received the same tap. The timeline now ends a handled tap itself (`touchend` in `js/timeline.js`).
- Windows EXE and cloud backup stay deferred.

# Comparative Studies as their own Study category - v175 review (2026-12-22)

Branch `claude/fot-comparative-category`, on top of `claude/fot-bible-study-notes`. For owner review; do not merge or deploy without approval.
- Entry: Study > Comparative Religion and Doctrinal Studies. Routes: `#/study/comparative[/group or study]`. The Lessons page no longer lists them.
- Older `#/study/lesson/comparative/...` links, links from the short lessons, search, Teaching Mode and Presentation Mode still work. All 14 studies and 5 categories are unchanged.

# Bible Study Notes in the Bible and Lessons - v174 review (2026-12-22)

Branch `claude/fot-bible-study-notes`, from main `b27f945`. For owner review; do not merge or deploy without approval.
- The approved notes come only from `data/passage-notes.js`, exported from the SQLite master (schema v22). No import and no second copy.
- Schema v22 (`tools/fot_owner_notes_v22.sql`) adds four notes the owner approved: divorce and remarriage, capital punishment, three days and three nights (Wednesday view), and the two kingdom names. Each names the other view.
- Bible: the verse panel shows its notes, and links to notes on other passages that use the verse. A chapter with notes has a "Bible Study Notes" button that opens the same panel.
- Study > Lessons > Bible Study Notes: 70 notes (66 enriched, 4 new) by part of the Bible, with search, book and topic filters and four sort orders. Each note opens in the lesson renderer, so Teaching Mode and Presentation Mode work. Code: `js/bible-notes.js`.
- There is no separate Study > Bible Notes page. The list is part of Lessons at `#/study/lesson/bible-notes[/part or note]`; older `#/study/notes...` links forward there.

# Prophecy lines in light themes - v174 review (2026-12-22)

Branch `claude/fot-prophecy-light-themes`, from main `b27f945`. For owner review; do not merge or deploy without approval.
- The six category colours, step colours and line strength are theme variables (`--pr-*` in `js/themes.js`). Classic Dark keeps the original values; the four light themes use a deeper shade of the same hue. New chart lines must use these variables.
- The End Times chart uses them too. Its main river line was invisible in every theme because the Baptist trail style overrode it; it is drawn again.
- No change to chart shape, line width, dates, events, references or views. Tests: `prophecy-lines.test.mjs`, `prophecy-lines-browser.mjs`.


# Remaining browser-app work - v172 review (2026-12-22)

Branch `claude/fot-remaining-work`, from main `1b41517`. For owner review; do not merge or deploy without approval.
- Comparative studies were moved into Lessons here; v175 made them their own Study category again.
- Schema v14 adds Daniel 9 and Gospel Sharing to the master. v15 sets the approved comparative order, corrects INC, KOJC and MCGI and records how each source was checked. v16 to v20 record PDF pages 43-789 and v21 records pages 1-2.
- "God's Three Requirements for Heaven" follows Sins of Commission and Omission.
- The 11 older failing JavaScript tests are resolved. See `FOT_REMAINING_WORK_V167.md`.
- Phase 14 is complete: all 789 pages of the Bible Notes PDF have been read in full, and each page has a recorded decision. 66 study notes were enriched. The gap idea stays rejected; other owner decisions were settled in v174. See `PDF_CONTENT_PROGRESS.md`.
- The v171-v173 private import page was removed in v174 at the owner's request. `tools/fot_private_notes.py` stays as the owner's private backup tool; its files must never be committed.
- Deferred by the owner: Windows EXE, installer, cloud backup, native updates.

# Comparative Religion and Doctrinal Studies - v166 review (2026-12-22)

Fourteen studies with nine sections each were added through an additive schema-v13
migration on branch `claude/comparative-religion-studies`. Existing lessons, IDs and
theology are unchanged; six short lessons now link to the full studies. See
FOT_COMPARATIVE_RELIGION.md for structure, sources, limits and tests. No merge or
deployment. Earlier phase/status records below are historical.

# PDF full-review continuation - batch 2 (v155)

Completed Bible Notes PDF pages 23-42 in full; combined with committed batch 1,
40 pages (3-42) are fully reviewed. 65 earlier screened pages remain separate.
747 requested pages remain (43-789); do not claim the full task complete.
One existing meditation note enriched via backed-up schema-v12 master. Four
non-duplicate note enrichments across the two batches. 149 JS / 55 Python tests,
offline browser checks and 448-asset master/export parity passed. Individual page
decisions are recorded in SQLite and the output review report. Resume page 43.
No merge, push or deployment; existing content phases remain implemented.

# PDF full-review continuation - batch 1 (v154)

Completed full reading and page-level assessment of Bible Notes PDF pages 3-22.
Three existing notes enriched through new backed-up schema-v11 master; 149 JS,
55 Python and offline browser checks passed; 448-asset export parity verified.
Full review 20, prior screened 65, remaining requested pages 767 (23-789). Do not
count the prior screened pages as fully reviewed. See PDF_CONTENT_PROGRESS.md.
Continue sequentially; no duplicate lesson was warranted by this batch. No merge
or deployment. Earlier phase/status records below are historical.

# Phase 14 private PDF integration - v153 ongoing (2026-12-22)

Finite content Phases 11-13 are implemented in commits 34358e0, d61be0c and
5b9a985. Phase 14 remains ongoing. All four owner PDFs are available, inventoried
and fully text-extracted (852 pages). Actual editorial screening covers 65 pages;
787 pages remain pending in Bible Notes. Do not call extraction full editorial
review or imply every source claim was adopted. Ten existing notes were enriched
through schema-v10 with original explanations, KJV checks and exact source/page
provenance. No duplicate lessons were added. Source originals/extractions remain
private; the automatic inventory watcher discovers added or changed PDFs only.
See PDF_CONTENT_PROGRESS.md and FOT_PHASE14_PDF_INTEGRATION.md for the page ledger,
source decisions, author uncertainty, automation limitations and continuation.

# Phase 13 completion — v152 review (2026-12-22)

Twelve sourced lessons cover the precolonial setting, 1521 arrival, the recorded
Easter Sunday Mass and disputed claims, Mactan, Spanish colonization, missionary
orders and Jesuits, American colonial rule, Protestant arrivals, early Philippine
Baptists, independent Baptists and later Fundamental Baptist missionary work.
The NHCP Limasawa finding is attributed and distinguished from a claim that no
Mass occurred earlier. Magellan is not classified as a Jesuit. Local participation,
including Braulio Manikan, is retained. Schema-v9 adds these lessons and links to
Phases 11 and 12. All 46 history lessons and maps passed offline desktop and both
phone orientations; 149 JS and 52 Python regressions passed. The actual desktop
layout was inspected. Next: Phase 14 private-PDF review and enrichment; ongoing,
with full-page extraction distinct from completed editorial review.

# Phase 12 completion — v151 review (2026-12-22)

Twelve complete sourced missionary studies now cover Ignatius, the Society of
Jesus, Xavier, Asian Jesuit centres, Magellan, Augustinians, Franciscans,
Dominicans, Catholic missions, Moravian Protestant mission, Carey and Judson.
Magellan is explicitly distinguished from the Jesuits and from Elcano’s completion
of the circumnavigation. Catholic accounts are labelled institutional perspectives;
the application retains the owner’s Fundamental Baptist doctrine. Shared timeline,
filters, sorting, lessons, KJV passages, original labelled illustrations and the
existing map engine serve both modules; source PDFs and copied artwork are absent.
Schema-v8 adds these records and cross-phase study links without modifying existing
v6 content. Offline desktop/portrait/landscape tests visited all 34 lessons and maps.
Next: Phase 13, followed by the ongoing Phase 14 PDF integration task.

# Phase 11 content completion — v150 review (2026-12-22)

Completed the finite Phase 11 curriculum: 22 sourced three-section studies covering
apostolic churches, Roman persecution, councils, Constantine, medieval Christianity,
Islam, Schism, Crusades, Reformation, Baptists, revivals, missions and modern
Fundamental Baptist institutions. The existing 12 schema-v6 events remain unchanged.
Schema-v7 adds structured study sections, KJV references, attributed sources,
regional map locations and teaching illustrations. Shared Church History controls
now provide category, period, chronological/alphabetical sorting and pagination;
shared LessonView and the existing interactive map engine render details.
149 JS regressions and all Python regressions passed; every lesson and map was
checked offline via file:// in Chrome at desktop and both phone orientations.
The desktop screenshot was inspected. Symbolic illustrations are labelled, dates
are qualified and institutional histories are attributed. This is a bounded survey,
not a claim to exhaust two millennia of history. Next: authorized Phases 12 and 13.
No push, main merge or deployment. Latest owner continuation remains active.

# Content continuation — verified export repair (2026-12-22)

Current owner request authorizes sequential remaining content phases. Work is on
`codex/fot-content-continuation`, based on Phase 11 `c598c5c`, in a separate
worktree. This entry supersedes old pending-status claims only where verified.

The first completed increment repairs central schema-v6 export: retain Phase 8–10
assets and generate Phase 11 from SQL through the same pipeline. Adds strict
master-to-generated-app verification and citation/reference/Windows cleanup tests.
149 JavaScript tests, 49 Python tests, teaching and presentation browser suites,
and offline file:// checks at desktop and both phone orientations passed.
All 447 generated assets match the existing master. See FOT_CONTENT_CONTINUATION.md.
No runtime assets changed, so coordinated browser/cache version remains v149.
No source database migration, main merge, push or deployment occurred.

**Remaining:** Phase 11 is a 12-event partial implementation, not complete.
Required additional historical coverage, category filters, located maps,
illustrations and expanded connected lessons remain; then implement Phases 12
and 13 via validated new SQLite migrations. Phase 14 remains ongoing. Do not
claim the complete owner development request has been fulfilled.

# Phase 7 dictionary — current local review (2026-12-21)

Owner authorized Phase 7 on `codex/fot-phase7-dictionary`, based on approved v134
`4e14fd9`. First corrected SQLite validation to support exact 441/442 inventories,
including all twelve English Hymnal title records, and generated/verified the v2
master locally. v135 adds complete dictionary browsing/search, verified Chaldee
classification, 50-entry pagination and existing detail/panel integration. Frozen
Hymnal, Presentation and canonical Bible/dictionary content remain unchanged.
See FOT_PHASE7_DICTIONARY.md and FOT_CONTENT_ROADMAP.md for evidence, tests and
remaining Windows baseline SQLite errors. No push, merge or deployment.

# Presentation Control Center v133 — review update (2026-12-21)

The attached owner development task reopens manual structured Hymnal editing while retaining JSON import and existing encryption. This supersedes the historical manual-only/paused-editor scope below for this review increment. Implemented on separate `codex/fot-presentation-control-center` worktree: top Schedule/Preview/Live, bottom library/selection, explicit ordered hymn parts with repeats and import/export, Bible chapters/ranges/Select All, lesson section selection, and local/YouTube media Preview/Live. No content database changes, private collection publication, merge or deployment. See [FOT_CONTROL_CENTER_REVIEW.md](FOT_CONTROL_CENTER_REVIEW.md) for tests, Windows commands, session-only storage and physical-monitor limitations.

# Presentation display routing — owner requirement (2026-12-21)

The Presentation Control Center must support dual-monitor worship projection. On supported desktop browsers, detect secondary displays when permissions are granted, and offer an operator-initiated separate Live browser window with placement/fullscreen on the secondary display where supported. Browser window-management APIs, popup blocking and permissions vary: do not promise silent automatic positioning without permission. Keep operator controls and private preview on Monitor 1; only Live output on Monitor 2. Provide explicit Auto Detect / Second Monitor / Single Screen choices, plus a manual Move/Fullscreen fallback. Support single-monitor presentation without a second display. Preview and Live must be independent; editing Preview must not change Live until Go Live. Closing/disconnecting the secondary display must not expose private operator controls. Preserve performance and offline compatibility. No merge without owner review.

# Owner decision — Presentation first; Hymnal lyrics paused (2026-12-21)

ACTIVE SCOPE: Build the Foundation of Truth Presentation Control Center: Bible selection by reference and range, Lessons, Media, service schedule, separate Preview and Live, language fixed at insertion, and selectable standby screens (logo, God Bless, Happy Birthday, custom message). Hymnal is now **manual text entry or paste only when needed**. No further hymn lyric imports, English/Cebuano catalog expansion, SQLite hymn migration, automatic chorus parsing, or encrypted-hymnal development in the active phase. Existing experimental v132 Hymnal code is retained on the review branch only, not promoted as the new product requirement. Earlier Hymnal roadmap sections below are HISTORICAL/DEFERRED and superseded by this decision. Do not merge or deploy without owner approval.

# Owner-protected Cebuano Hymnal — 2026-12-21

Require password-unlocked, authenticated encryption of the owner's 254 private Cebuano hymn texts for online HTTPS and offline desktop operation. Never publish plaintext lyrics, passwords, or keys in GitHub Pages/repository, even behind a UI lock. Locking must clear active decrypted lyrics and projection; encrypted package may be cached for offline use. Implement only after review of `FOT_PROTECTED_HYMNAL_SECURITY.md`, browser compatibility, cryptographic test vectors and owner acceptance. English public-domain hymns remain independently accessible. Password recovery and device revocation are not promised without separate design.

# Permanent Hymnal SQLite authority — 2026-12-21

Both English and Cebuano/Bisaya hymn collections must be persisted in the FOT SQLite content master, with original hymn numbers, language, stanza/chorus ordering, provenance, and rights metadata. Public browser builds receive deterministic lazy exports only; do not use JS catalogs as independent authoring authorities. The owner's 254 Cebuano lyrics remain private pending redistribution rights. English starter titles are metadata only until verified original lyrics are imported. Shared Presentation Engine consumes approved hymn records through one adapter. No merge/deployment without owner review.

# FOT v132 media and hymnal review — 2026-12-21

The media player, isolated preview, catalog validation, and multilingual hymnal metadata/rights gate are on `chatgpt/fot-v132-media-player`. GitHub CI passed at `86e69812`. See `FOT_MEDIA_PLAYER_REVIEW.md` and `FOT_HYMNAL_ROADMAP.md`. The owner's existing Bisaya hymnal is awaiting source upload and copyright review; do not import lyrics yet. Next: separate SQLite v3 candidate migration and round-trip tests, then owner browser review. Preserve 340 KiB startup budget, file://, existing Bible content, and no merge/deployment before approval.

# FOT shared presentation engine review — increment 5 (2026-12-21)

Version v130 review: centralize the existing lesson, theology and Gospel presentation paths into one slide model and session controller. Preserve v129 content, layout, shared teaching engine, static browser export and database. See [FOT_PRESENTATION_ENGINE.md](FOT_PRESENTATION_ENGINE.md). Original and generated app regression gates and owner local testing are required before promotion. Future dual-screen, hymnal, service planning, multimedia and Windows packaging remain separate. No production merge or deployment.

# FOT shared lesson renderer review — increment 4 (2026-12-21)

Extract common lesson and Scripture rendering into LessonView; retain exact v128 output and all existing teaching/presentation behavior. See [FOT_LESSON_RENDERER.md](FOT_LESSON_RENDERER.md). Version v129 review only. Preserve all historical data/prophecy/artwork gates, add all-record HTML parity and direct-file browser regression. No content writing, no main merge/deployment.

# FOT shared teaching navigation review — increment 3 (2026-12-21)

Address the exact-position Back/Return defect reproduced on original v127 and the SQLite-generated app. See [FOT_TEACHING_NAVIGATION.md](FOT_TEACHING_NAVIGATION.md). Review version v128 on the existing SQLite review branch; preserve all content and existing layout. Both full browser gates and owner local testing must pass before any production promotion. No main merge or deployment.

# FOT SQLite master export review — increment 2 (2026-12-21)

Owner approved proceeding with structured SQLite export. Build the compact schema-v2 master from the verified v1 audit, generate all browser data from structured records, and compare decoded content/credits and browser behavior before promotion. See [FOT_MASTER_EXPORT.md](FOT_MASTER_EXPORT.md). Use separate review branch `chatgpt/fot-sqlite-master-export`; main v127 and both original databases stay unchanged. No deployment. Shared teaching/presentation engine extraction and identity rendering remain separate follow-up work.

# Foundation of Truth migration review — 2026-12-21

Owner approved Phase 6 v127 and its integration is merged on main. Begin the separately reviewed SQLite migration increment on `chatgpt/fot-sqlite-foundation`. Read [FOT_ROADMAP.md](FOT_ROADMAP.md), [FOT_ARCHITECTURE_STUDY.md](FOT_ARCHITECTURE_STUDY.md) (historical study), and [FOT_SQLITE_MIGRATION.md](FOT_SQLITE_MIGRATION.md). In this increment, build a new candidate from the approved published content and demonstrate exact export/record parity, without changing browser runtime or overwriting the legacy DB. Promotion to sole relational authority, shared engine changes, identity rendering and future features are separate review steps. No main merge before owner tests and explicitly approves.

# Phase 6 integration review — v127 (2026-12-21)

Phase 6 uses the owner-approved January 1 annual reset, original 364 assignments, actual weekday categories, selected week and full 52-week schedule, continuous KJV reading and existing desktop teaching mode. This review integrates the approved calendar with main's deferred loading, offline cache and auto-refresh improvements. Calendar scripts load on demand or after the first page; the small stylesheet stays in the shell. Keep the 340 KB first-page limit and the two matching version numbers. This integration is on `chatgpt/phase6-main-integration`; run all regressions and owner local testing before merging. The FOT identity, SQLite architecture migration, and future presentation/hymnal/multimedia work remain separate from this review.

# Current permanent development roadmap — owner approved 2026-12-20

This section supersedes older phase numbering and historical notes about personal features. Phase 1 is complete at approved v99 (`9a12a3e99fdaada99312a2bae87cc6dbe14b96f6`). Implement only Phases 2 and 3 on `codex/fullscreen-teaching-mode`, in a separate worktree from latest main. Phases 4–13 remain pending; Phase 14 remains ongoing. Do not merge or deploy this development branch. Stop for owner local testing and explicit approval after delivery.

## Current implementation record — v100 review branch

Phases 2 and 3, including desktop-only full-screen/toolbar, independent 24–64 pt teaching text (32 pt default), five reading modes, measured continuations, temporary Return to Lesson and complete navigation, are implemented for owner testing. Mobile remains the v99 responsive application with teaching entry hidden and blocked. Phase 4 automatic presentation remains pending and desktop-only; Phases 5–13 remain pending and Phase 14 remains ongoing. No new lesson/dictionary/history content was authored in this phase. See TEACHING_MODE.md and TEACHING_RESULTS.md for usage, all changed files, verification, screenshots, performance and limits. Do not merge or deploy this branch; stop and wait for owner testing and explicit approval after delivery.

## Latest owner scope — desktop teaching only (2026-12-20)

This scope update overrides earlier requirements for mobile teaching layouts. Full-screen teaching, teaching zoom, the floating toolbar, default 32 pt adjustable Scripture reading and the future automatic presentation feature are **desktop/laptop only**, for computers connected to projectors or large TV screens. Hide and disable these controls on mobile. Keep existing mobile responsive layout, fonts, navigation, Bible reading and lesson browsing unchanged. Do not build separate mobile presentation layouts. Mobile testing is compatibility/regression testing only. Focus current development on completing desktop Phases 2 and 3; automatic presentation remains pending. Push only the current development branch and do not merge into main without owner local testing and approval.

## Additional owner requirements — current Phases 2 and 3 (2026-12-20)

These requirements extend the current full-screen teaching work; screen-based reading is part of Phase 2, not the future automatic presentation/slideshow phase.

- Default teaching text is **32 pt = 42.6667 CSS px**. Provide an adjustable **24–64 pt** size, independent from graphical zoom. Never automatically shrink below the selected teaching size. Preserve the selected size while navigating. Normal website typography remains unchanged outside teaching mode.
- Reading modes: whole chapter with continuous scrolling; one verse at a time; a group of verses fitting the visible screen; one lesson section/teaching point at a time; selected text only. Calculate capacity from actual available width/height and selected size. Divide long content into consecutive screen-sized pages. Do not cut off text or omit Scripture. Keep verses/paragraphs together when they fit; oversized individual verses/paragraphs need readable continuations.
- Provide Previous/Next reading screen, arrow-key and Page Up/Page Down navigation, and standard keyboard-based presentation-remote support. Show chapter/context, current verse range and screen number. Recalculate for font or viewport changes, preserving the current text position. Support all five themes and EN/TL/CEB, offline use, native full-screen/fallback and mouse/keyboard/touch. Preserve independent graphical zoom for timelines, maps and illustrations.
- Complete floating navigation: Back, Forward, Bible, Timeline, Prophecy, Maps, Theology, Lessons, Hebrew/Greek/Aramaic Dictionary, Illustrations, Calendar, Return to Lesson. Link to the existing dictionary now; do not implement the Phase 7 dictionary expansion or claim new Aramaic data.
- Display controls: EN, TL, CEB; five-theme selector; teaching font size default 32 pt; graphical Zoom In/Out/Reset; Previous/Next reading screen; Exit Full-screen. Reuse existing language/theme systems. Neither language nor theme changes should exit teaching or unnecessarily lose reading position.
- Back/Forward restore temporary teaching history. Return to Lesson restores original lesson, section, scroll, reading screen, expanded state and graphical zoom. Keep the toolbar movable, collapsible and auto-hiding; group secondary settings in expandable menus to avoid obscuring teaching content.
- Update relevant guides and tests. Push only `codex/fullscreen-teaching-mode`; no main merge or production deployment before owner local testing and explicit approval.

The complete owner requirements below are retained verbatim as the permanent specification. The historical plan and completed records follow, unchanged.

TASK 1 — PERMANENT DEVELOPMENT ROADMAP
==================================================

Update PLAN.md with the complete development roadmap below. Preserve existing useful instructions and completed development records.

Phase 1: Five themes, original prophecy restoration, right-side Back button, removal of My Notes and Bookmarks — COMPLETED.

Phase 2: Universal Full-screen View and Zoom — IMPLEMENT NOW.

Phase 3: Floating Teaching Toolbar and Return to Lesson — IMPLEMENT NOW.

Phase 4: Automatic Presentation and Slideshow Mode — PENDING.

Phase 5: Complete Chronology of the Four Gospels — PENDING.

Phase 6: Public 52-week Bible Reading Calendar — PENDING.

Phase 7: Complete Hebrew, Greek and Aramaic Dictionary — PENDING.

Phase 8: Calendars and Biblical Timekeeping Lessons — PENDING.

Phase 9: History of BC and AD — PENDING.

Phase 10: Bible History, Chapters and Verses — PENDING.

Phase 11: Church History and Interactive Timeline — PENDING.

Phase 12: Jesuits and Christian Missionary History — PENDING.

Phase 13: Christianity and Baptist History in the Philippines — PENDING.

Phase 14: Continuous Expansion of Lessons and Illustrations — ONGOING.

Record all detailed requirements below in PLAN.md so future Codex and Claude development sessions will not forget them.

Implement only phases 2 and 3 during this development.

==================================================
TASK 2 — UNIVERSAL FULL-SCREEN VIEW
==================================================

Create a universal full-screen feature for church teaching, Bible studies, classrooms, projectors and televisions.

Support all applicable sections:

- Bible reading
- Biblical timeline
- Prophecy timeline
- Theology lessons
- Bible lessons
- Historical stories
- Hebrew and Greek dictionary
- People and places
- Maps
- Charts
- Illustrations
- Calendar

Full-screen mode must display the existing content. Do not redesign the content or automatically convert lessons into slides. Automatic slides will be implemented separately in Phase 4.

Requirements:

1. Add a consistent full-screen button.
2. Add Zoom In, Zoom Out and Reset Zoom.
3. Support Escape to exit.
4. Hide unnecessary navigation during teaching.
5. Preserve all interactive graphics, links and illustrations.
6. Preserve scrolling and navigation.
7. Preserve the current page and scroll position when entering or exiting full-screen.
8. Support mouse, keyboard and touchscreen.
9. Support all five existing themes.
10. Provide an expanded-view fallback if native browser full-screen is unavailable.
11. Support offline operation with available local content.
12. Ensure text and graphics remain readable on projectors and televisions.
13. Prevent unwanted horizontal scrolling, clipped content and overlapping controls.
14. Preserve existing timeline and prophecy zoom functionality without conflicting with universal zoom.
15. Maintain good performance.

==================================================
TASK 3 — FLOATING TEACHING TOOLBAR
==================================================

Create a compact floating toolbar for full-screen teaching.

Include controls for:

- Back
- Forward
- Bible
- Timeline
- Prophecy
- Maps
- Theology
- Lessons
- Illustrations
- Zoom In
- Zoom Out
- Reset Zoom
- Return to Lesson
- Exit Full-screen

Requirements:

1. Toolbar must be movable.
2. Toolbar must be collapsible.
3. Provide automatic hiding when not in use.
4. Allow the teacher to reveal it easily.
5. Prevent the toolbar from permanently covering Scripture or illustrations.
6. Allow navigation between sections without exiting full-screen.
7. Support desktop and mobile.
8. Support all five themes.
9. Use compact, consistent icons and accessible labels.
10. Preserve the approved v99 visual design.

RETURN TO LESSON — VERY IMPORTANT

Example:

A teacher is teaching a theology lesson.

The teacher opens a Bible reference, timeline, prophecy, map or illustration.

After explaining that reference, the teacher presses Return to Lesson.

The system must return to the exact original teaching position.

Restore:

- Original lesson
- Original section
- Scroll position
- Zoom level
- Expanded content state
- Relevant navigation state

Use temporary session navigation history.

Design the navigation architecture so future automatic presentation mode can also restore the exact slide.

Do not introduce login, accounts, My Notes, Bookmarks or personal tracking.

==================================================
FUTURE PHASES — RECORD IN PLAN.MD ONLY
==================================================

PHASE 4 — AUTOMATIC PRESENTATION MODE

Automatically convert structured lessons into presentation slides.

Requirements:

- Separate from normal full-screen mode.
- Automatically generate teaching slides.
- Full KJV Scripture immediately after each teaching point.
- Large readable text.
- Manual slide navigation.
- Optional automatic slideshow.
- Adjustable slide duration.
- Keyboard and presentation remote support.
- Illustrations and animated timelines.
- Maps and prophecy graphics.
- Return to the exact slide after opening a reference.
- English, Tagalog and Cebuano support.
- Offline compatibility.

PHASE 5 — CHRONOLOGY OF THE FOUR GOSPELS

Develop complete chronological lessons covering Jesus Christ's earthly ministry from birth to ascension.

Include:

- Matthew, Mark, Luke, John and Acts.
- Comprehensive cross-references.
- Parallel Gospel accounts.
- Differences and omissions between accounts.
- Complete relevant names and lists.
- All twelve apostles.
- Miracles.
- Parables.
- Teachings.
- Journeys.
- Jewish customs.
- Biblical geography.
- Maps and illustrations.
- Full KJV Scripture.
- Distinguish established chronology from uncertain chronology.

The owner already has an ongoing chronological Gospel study. Integrate the existing lessons when supplied.

PHASE 6 — PUBLIC BIBLE READING CALENDAR

Use the owner's supplied 52-week Bible Reading Plan exactly, subject to confirming republication permission.

Weekly categories:

Sunday — Epistles
Monday — Law
Tuesday — History
Wednesday — Psalms
Thursday — Poetry
Friday — Prophecy
Saturday — Gospels

Requirements:

- Public common reading schedule.
- Automatically show today's reading based on the actual date.
- Today button.
- Previous Day button.
- Next Day button.
- Calendar date selection.
- Full 52-week schedule.
- Home page access to today's reading.
- Read Scripture button.
- Open all assigned chapters continuously.
- Include complete Scripture and chapter headings.
- Full-screen reading support.

(Superseded by the owner on 2026-12-31, v261: personal starting dates and progress, docs/v261/README.md.)
~~No personal start date. No personal reading progress. No completion checkboxes.~~
No login or accounts.

The annual calendar boundary rule is January 1. Annual reset confirmed by owner on 2026-12-20: January 1 every year, regardless of weekday. Define and test the treatment of day 365 and leap day without shifting the original Sunday–Saturday reading categories. Original 52-week PDF has been located in the owner's Library. Owner confirmed permission to reproduce its schedule publicly on 2026-12-20. The source credits Michael Coley (1995–2009) and says Used With Permission; retain visible attribution and source URL. Preserve the exact 52-by-7 reading assignments.

PHASE 7 — COMPLETE HEBREW, GREEK AND ARAMAIC DICTIONARY

The existing Hebrew and Greek words section currently displays only 29 selected words.

First verify the completeness of the existing Strong's dictionary data.

Do not create another dictionary if the complete data already exists.

Requirements:

- Access all available dictionary entries.
- Search the entire dictionary.
- Search by original word.
- Search by transliteration.
- Search by English meaning.
- Search by Strong's number.
- Pagination with 50 entries per page.
- Normal scrolling within each page.
- Previous and Next page controls.
- Page numbers.
- Total matching results.
- All languages filter.
- Hebrew filter.
- Greek filter.
- Aramaic filter.
- Distinct colors and labels for each language.
- Use verified language metadata.
- Preserve original definitions.
- Preserve clickable Strong's references.
- Support all five themes.
- Offline search.
- Fast loading.

Do not render thousands of entries simultaneously.

## Owner-approved permanent content storage rule (2026-12-21)
All new lessons, theology and historical content must be authored in one versioned SQLite master and exported as deterministic JavaScript assets for the offline portable browser. No independently maintained JS lesson/history sources. Existing legacy sources migrate losslessly with stable IDs, references, provenance, backups and parity checks. Phase 8 must integrate into the normal SQLite exporter before merge; interactive calculators remain a later increment.

PHASE 8 — CALENDARS AND BIBLICAL TIMEKEEPING

Create comprehensive lessons covering:

1. Origin of calendars.
2. Solar calendars.
3. Lunar calendars.
4. Lunisolar calendars.
5. Hebrew calendar.
6. Egyptian calendar.
7. Babylonian calendar.
8. Ancient Roman calendar.
9. Julian calendar.
10. Gregorian calendar.
11. Islamic Hijri calendar.
12. Hebrew months.
13. Biblical feasts.
14. Jewish hours.
15. Jewish night watches.
16. Roman timekeeping.
17. Leap years.
18. Calendar calculations.
19. Biblical and prophetic chronology.

Explain the origin of each calendar, its inventor or reformer where historically known, historical background, calendar structure, months, calculations and biblical relevance.

Include Julius Caesar, Sosigenes, Pope Gregory XIII, Hillel II and Caliph Umar where relevant.

Distinguish historical evidence from traditional attribution.

PHASE 9 — HISTORY OF BC AND AD

Create lessons covering:

- Dionysius Exiguus.
- Introduction of AD dating in AD 525.
- Bede and the development of backward dating before Christ.
- BC and AD.
- BCE and CE.
- Why traditional BC/AD dating has no year zero.
- Historical date calculations.
- Relationship between calendar systems and year numbering.
- Historical dating of the birth of Jesus Christ.

Include illustrations and chronological charts.

PHASE 10 — HISTORY OF THE BIBLE

Create comprehensive lessons covering:

- How the Bible was originally written.
- Original Hebrew, Aramaic and Greek.
- Ancient manuscripts.
- Scrolls and codices.
- Biblical canon.
- Inspiration and preservation.
- Transmission of Scripture.
- Who divided the Bible into chapters.
- Who divided the Bible into verses.
- History of punctuation and numbering.
- Printing press.
- Bible translations.
- History of the English Bible.
- History of the 1611 King James Bible.

Include important historical figures:

- Stephen Langton.
- Isaac Nathan ben Kalonymus.
- Robert Estienne (Stephanus).
- Johannes Gutenberg.
- John Wycliffe.
- William Tyndale.
- Miles Coverdale.
- King James I.

Explain that modern chapter and verse numbering was added later as a reference aid and was not part of the original inspired manuscripts.

PHASE 11 — CHURCH HISTORY AND INTERACTIVE TIMELINE

Create a comprehensive interactive Church History Timeline from the apostolic period to modern Christianity.

Include:

- Apostolic churches.
- Early Christianity.
- Roman persecution.
- Constantine.
- Edict of Milan.
- Council of Nicaea.
- Early church councils.
- Medieval Christianity.
- Rise of Islam.
- East-West Schism.
- Crusades.
- Reformation.
- Baptist history.
- Religious revivals.
- Missionary movements.
- Modern Christianity.
- Fundamental Baptist movements.

Each event should be clickable and include:

- Date.
- Historical background.
- Important people.
- Geographical location.
- Illustrations.
- Related events.
- Related lessons.
- Doctrinal significance where relevant.
- Historical sources.

Keep this distinct from the original biblical prophecy timeline.

PHASE 12 — JESUITS AND CHRISTIAN MISSIONARY HISTORY

Include:

- Ignatius of Loyola.
- Formation of the Society of Jesus.
- Francis Xavier.
- Jesuit missionary journeys in Asia.
- Ferdinand Magellan.
- Catholic missionary orders.
- Augustinians.
- Franciscans.
- Dominicans.
- Protestant missionary movements.
- William Carey.
- Adoniram Judson.
- Baptist missionary movements.

Include dates, maps, missionary journeys, historical illustrations and connections to Church History.

Clearly distinguish explorers, missionaries and religious orders. Do not incorrectly classify Ferdinand Magellan as a Jesuit.

PHASE 13 — CHRISTIANITY IN THE PHILIPPINES

Include:

- Ferdinand Magellan's arrival in 1521.
- First recorded Mass in the Philippines.
- Lapu-Lapu.
- Battle of Mactan.
- Spanish colonization.
- Catholic missionary orders.
- Jesuit missions.
- History of Catholicism in the Philippines.
- Arrival of Protestant missionaries.
- History of Baptist churches in the Philippines.
- Fundamental Baptist churches and missions.

Include historical maps, timelines, important people and illustrations.

Distinguish documented historical facts from traditions and disputed claims.

PHASE 14 — CONTINUOUS ENCYCLOPEDIA EXPANSION

Continue adding:

- Bible lessons.
- Theology lessons.
- Historical stories.
- Biblical people.
- Biblical places.
- Biblical terms.
- Hebrew, Greek and Aramaic studies.
- Maps.
- Illustrations.
- Chronological charts.
- Cross-references.
- Christian history.
- Biblical archaeology.
- Jewish customs.
- Missionary history.

==================================================
PERMANENT DESIGN AND DOCTRINAL REQUIREMENTS
==================================================

Preserve the approved v99 design.

Do not unnecessarily change:

- Fonts.
- Font sizes.
- Typography.
- Writing style.
- Layout.
- Spacing.
- Navigation.
- Existing illustrations.
- Original prophecy system.
- Existing Bible content.
- All 285 theology lessons.

Preserve all five themes:

1. Olive and Parchment — default.
2. Classic Dark.
3. Navy and Antique Gold.
4. Burgundy and Ivory.
5. Clean White.

All new components must support all five themes.

Maintain:

- Fundamental Baptist doctrinal perspective.
- Non-Calvinist theology.
- KJV as authoritative English Scripture.
- English, Tagalog and Cebuano support.
- Comprehensive biblical cross-references.
- Historical accuracy.
- Existing writing style.
- Offline compatibility.
- GitHub Pages compatibility.

Clearly distinguish historical facts, traditions, disputed claims and doctrinal interpretations.

Do not invent historical dates, relationships or biblical references.

Do not reintroduce My Notes, Bookmarks, login or user accounts.

The application is a public Bible Encyclopedia.

Do not require a BAT file, backend server or installation for normal GitHub Pages use.

==================================================
TESTING AND PERFORMANCE
==================================================

Run all existing regression tests.

Add new tests for:

- Full-screen entry and exit.
- Escape key.
- Full-screen fallback.
- Zoom In and Zoom Out.
- Reset Zoom.
- Floating toolbar movement.
- Toolbar collapse and auto-hide.
- Back and Forward navigation.
- Return to Lesson.
- Exact scroll position restoration.
- Zoom restoration.
- Navigation between sections.
- All five themes.
- Desktop.
- Mobile.
- Keyboard.
- Touchscreen.
- Offline functionality.
- Existing timeline and prophecy functionality.
- Preservation of all 285 theology lessons.
- Performance regression.

Avoid unnecessary DOM rendering, repeated event listeners, excessive animations and memory leaks.

Compare performance against approved v99.

==================================================
FINAL DELIVERY
==================================================

Implement ONLY Phase 2 and Phase 3.

Record all remaining phases and detailed requirements in PLAN.md.

Update relevant Markdown development guides.

Provide:

1. Implementation summary.
2. Complete list of changed files.
3. Automated test results.
4. Desktop screenshots.
5. Mobile screenshots.
6. Performance comparison.
7. Known limitations.
8. Final commit SHA.
9. Windows PowerShell local testing instructions.

Push only to:

codex/fullscreen-teaching-mode

Do not merge into main.

Do not deploy the development branch to production.

Never merge main until the owner completes local testing and explicitly approves.

After completing these tasks, stop and wait for owner testing and approval.

---

# Historical plan and completed development records

# Bible Encyclopedia App — Plan v1
Date: 2026-12-17
Owner: Prexyll

## Main idea
One modern animated Bible encyclopedia.
Not only reading. User can SEE the connection:
Genesis -> Revelation history line, verse -> cross reference,
prophecy -> history, word -> Hebrew/Greek meaning,
term -> verses, event -> calendar date.

Tap any point. Animated lines show what connects to it.

## 7 main parts

### 1. History Line: Genesis to Revelation
- BC on the left, AD on the right. No year 0:
  2 BC -> 1 BC -> AD 1 -> AD 2.
- CENTER of the app timeline = death of Jesus on the cross.
  Everything is also labelled "years before the cross" /
  "years after the cross".
- App default chronology (Prexyll, 2026-12-17):
  Jesus born about 4 BC (range shown: 6-4 BC, before Herod
  died in 4 BC — NOT AD 4), died AD 33.
  Honest label: death year debated, AD 30 is the other main
  candidate; user can switch AD 30 / AD 33 view and all
  "before/after cross" counts update.
  Note: born 4 BC + died AD 33 = about 36 years old
  (4 + 33 - 1, because no year 0). Do not write age 33
  with those two dates together.
- Two scale modes: Era view (easy reading, eras spaced evenly)
  and True-years view (real distance between dates).
  Always label which mode is on screen.
- One long timeline, zoom in / zoom out, swipe left-right.
- Eras: Creation, Patriarchs, Exodus, Judges, Kings, Exile,
  Return, Silence years, Jesus, Early Church, Revelation / Future.
- Each event: date (exact / about / disputed), place, people,
  verses, short simple explanation, picture/map.
- Filter: Bible events only / Jewish history / World history / All.

### 2. Connection Map (cross references)
- Center = one verse, person, place, or topic.
- Animated lines go out to connected verses.
- Line color = type: quote, prophecy fulfilled, same topic,
  same person, same place, parallel story.
- Tap a connected verse -> it becomes the new center.
- Strength filter: strong connections first, hide weak ones.

### 3. Prophecy and History Match
- Special view for Daniel and Revelation, also Isaiah, Ezekiel,
  Zechariah, Matthew 24, etc.
- Card layout: Prophecy verse -> Symbol meaning -> Historical
  event -> Date -> Evidence / source.
- Example chains: Daniel 2 statue -> Babylon, Medo-Persia,
  Greece, Rome. Daniel 7 beasts. Daniel 8 ram/goat.
  Revelation churches, seals, trumpets, beasts.
- App teaching view (owner rule): Fundamental Baptist
  DISPENSATIONAL, from the owner's lessons
  (dispensations, rapture, tribulation, millennium,
  Daniel 70 weeks). Label it clearly in the app.

### 4. Hebrew and Greek Strong's Dictionary
- Search: English word, Hebrew/Greek word, or Strong number
  (example H7225, G3056).
- Entry: original word, how to say it, meaning, root word,
  how many times used, all verses, related words.
- In Bible reading: tap a word -> Strong's card opens.
- Start data: Strong's dictionaries (public domain),
  OpenScriptures / STEPBible data (CC BY, give credit).

### 5. Jewish and World Major Events
- Same timeline, extra layers beside Bible events:
  Egypt, Assyria, Babylon, Persia, Greece, Rome,
  Temple built / destroyed, Maccabees, Herod,
  AD 70 Jerusalem, Bar Kokhba, diaspora, 1948 Israel,
  major wars and world events that connect to prophecy/history.
- Every event shows: why it matters to the Bible story.

### 6. Common Terms Encyclopedia
- Simple pages for terms people always ask:
  Trinity, Messiah/Christ, Covenant, Grace, Faith, Salvation,
  Sabbath, Passover, Atonement, Resurrection, Rapture,
  Antichrist, Millennium, New Jerusalem, Holy Spirit,
  Angel, Demon, Heaven, Hell, Church, Baptism, Communion.
- Each term: simple meaning first, then deep study,
  key verses, Hebrew/Greek words, history of the term,
  different Christian views (labelled fairly), connection map.

### 7. Calendar and Date History
- Bible/Jewish calendar beside modern calendar.
- Jewish months (Nisan, Iyar, Sivan...), feasts
  (Passover, Pentecost/Shavuot, Tabernacles/Sukkot...),
  Sabbath, Jubilee, regnal years of kings.
- Date converter: BC/AD, Jewish year, Julian/Gregorian change,
  "about" dates with reason.
- Today view: today's Jewish date, next feast, countdown.

### 8. History After the Bible — Prophecy in All Eras
(Prexyll addition, 2026-12-17)
History that is NOT written in the Bible, but happened after,
and connects to prophecy. Same timeline, extra layers the
user can turn on/off: Bible / Prophecy-History / Church / World.
Every event card: what happened, date, source, prophecy verse
it connects to, interpretation view label, agreed/debated.

Era chain (sample spine, expand later):
- Apostles & first martyrs: Stephen (about AD 34), James,
  Peter & Paul under Nero (AD 64-68), John on Patmos,
  Jerusalem/Temple destroyed AD 70, Bar Kokhba AD 132-135.
- Persecution under Rome: Ignatius (about AD 110),
  Polycarp (AD 155), Lyons martyrs (AD 177),
  Perpetua (AD 203), Decius (AD 250), Valerian (AD 258),
  Diocletian Great Persecution (AD 303-311), Bibles burned.
- Bible compilation (canon): books written, copied by hand,
  Marcion's false list (about AD 140), Muratorian list
  (about AD 170-200, date debated), Eusebius sorts books,
  Athanasius AD 367 first exact 27-book New Testament list,
  Hippo AD 393 / Carthage AD 397 affirm, Jerome's Latin
  Vulgate, manuscripts: Dead Sea Scrolls, Codex Sinaiticus,
  Codex Vaticanus. Show 66 / 73 / Orthodox book counts fairly.
- Empire & church power: Edict of Milan AD 313,
  Constantine, Nicaea AD 325, Sunday law AD 321,
  Rome falls AD 476, rise of papal power (label views),
  East-West split AD 1054, Crusades, Inquisition.
- Witnesses in dark ages: Paulicians, Waldensians
  (from about AD 1173, condemned AD 1184, hunted/martyred),
  Albigensians, Wycliffe English Bible (about AD 1382),
  Lollards burned, Jan Hus burned AD 1415, Jerome AD 1416.
- Reformation: printing press (about AD 1450), Luther
  95 Theses AD 1517, Diet of Worms AD 1521, Luther German
  New Testament AD 1522, Zwingli, Calvin, Anabaptist martyrs,
  Tyndale strangled/burned AD 1536, Marian martyrs
  AD 1555-58, Foxe's Book of Martyrs AD 1563,
  St Bartholomew massacre AD 1572, King James Bible AD 1611.
- Modern era: French Revolution AD 1789, missions,
  Bible societies, Dead Sea Scrolls found AD 1947,
  Israel AD 1948, world wars, persecution today,
  Bible in phones / internet. Revelation future = no date set.
- Martyrs view: filter timeline to martyrs only — name, date,
  place, who killed them, why, source. Respectful design,
  no graphic pictures.

Prophecy connection examples (always label the view):
Daniel 2/7 kingdoms -> Babylon to Rome to divided Europe;
Daniel 7 little horn / Revelation 13 -> historicist view:
medieval church power and persecution; futurist view: future;
Revelation 2-3 seven churches -> church eras (historicist)
and/or first-century churches; Revelation 6 seals ->
persecution eras. App shows the chain, user sees evidence.

## One database under everything
Everything is a "node" with connections:
Book, Chapter, Verse, Person, Place, Event, Era, Prophecy,
Symbol, Hebrew/Greek Word, Term, Feast, Empire/King.
Connection types: quotes, fulfills, mentions, located-in,
family-of, ruled, happened-at, means, related-to.
This one design powers timeline + map + dictionary + terms.
No separate apps. One brain, many views.

## Design — Full View Web App (Prexyll, 2026-12-17)
- FULL VIEW: first screen fills the whole screen. No small
  boxes, no boring list. One big animated timeline scene:
  Genesis on the far left, Cross glowing at center,
  Revelation / New Jerusalem on the far right.
- Background changes by era: garden, desert/Exodus sea,
  Jerusalem temple, Babylon, Roman cross hill, early church,
  medieval Alps, printing press, modern city, new Jerusalem.
  Slow moving clouds, light rays, particles, flowing river
  of time. Beautiful but readable; text always clear.
- CLICK / TAP an era or event -> camera ZOOMS into that
  specific timeline (smooth animation, not a page jump).
  Inside that era: its own smaller timeline with events.
- Inside each era/event, three panels slide in:
  1. BIBLE — verses, books, people, cross references,
     Strong's words for that era.
  2. HISTORY — what happened in the world/Jewish/church
     history at that time, with dates and sources.
  3. PROPHECY — prophecy verse -> symbol -> historical
     match, animated connecting lines, view label.
- Click an event inside -> zoom one level deeper:
  event page with animated graphic scene (example: Daniel
  statue builds up kingdom by kingdom; Exodus sea opens;
  cross light; printing press prints pages; martyrs = candles).
- Breadcrumb always visible: All Eras > Reformation > Luther
  1517. Back button zooms out. Search jumps with zoom flight.
- Layers toggle on the full view: Bible / Prophecy /
  Church / World / Martyrs. Turning a layer on animates
  its points onto the same line.
- Phone: swipe timeline, tap era, panels become bottom sheet.
  Computer: mouse wheel zoom, drag timeline, hover preview.
- Motion rule: every animation teaches something
  (connection, time passing, kingdom rising/falling).
  No random decoration that hides the meaning.

### Reference image (Prexyll, 2026-12-17)
Similar to Adams' Synchronological Chart / Map of History
(Sebastian C. Adams, 1871): one huge chart, Bible genealogy/
events on top, Stream of Time with century pillars, nations
as colored parallel streams below, ruler = color change,
split = revolt/division, merge = conquest, red crosses =
persecution, red circles = councils. Read straight down a
year column = everything happening at the same time.
OUR VERSION: same idea, but modern interactive app —
cleaner (not crowded), animated flowing streams, zoom,
every stream/event/picture CLICKABLE, click opens a deep
LESSON inside: Bible verses + history + prophecy match +
Strong's words + terms + calendar + sources + quiz/next lesson.
Do not copy Adams artwork/text directly; build our own data
and art. Creation date 4004 BC in Adams = Ussher chronology;
label it as one chronology view, with other views available.

Adams & Century "Adams Time Chart 3.0" reference
(Prexyll link, 2026-12-17): drag to move, pinch/+/- zoom,
double-tap zoom, jump-to-moment buttons, "Pick a Bible
moment, see what everyone else was doing" cards
(Moses/Exodus, Solomon, Daniel, Jesus born, Cross AD 33
with Rome/Britain/China same-time), gold-marked moments
people never connect. Our app takes these interaction
ideas further: every moment is a full lesson, not only
a same-time card. Do not copy their product text/art.

Books on the timeline (Prexyll, 2026-12-17): all 66 books
shown as clickable book chips in a BOOKS row near the top,
placed by approx. WRITTEN date, with a second connected
line for the time the book's EVENTS cover (Genesis events
from Creation, written in Moses' era). Toggle Books on/off.
Click a book = book lesson: read, author, covers, people,
places, cross references, Strong's, prophecy, next book.
Written dates labelled approx./debated where scholars differ.

## Screens
1. Home: search + today's date/feast + continue studying
2. Timeline (animated, zoom)
3. Map (animated connection web)
4. Bible reader (tap word / tap cross reference)
5. Prophecy Match
6. Dictionary (Strong's)
7. Terms
8. Calendar
9. My notes / bookmarks / saved maps

## Build order (do not build all at once)
### Phase 1 — Prototype (first test for Prexyll)
- Animated timeline Genesis -> Revelation (main eras/events)
- Animated connection map (sample: Daniel 2, John 1:1, Trinity)
- Term page sample: Trinity
- Strong's sample: H7225 reshiyth, G3056 logos
- Calendar sample: feasts + today
- Post-Bible history sample chain (part 8, so the first build
  already shows it): AD 70 Temple destroyed -> Athanasius
  AD 367 Bible compilation -> Jan Hus AD 1415 -> Luther
  AD 1517 Reformation, each with its prophecy-connection card.
Goal: Prexyll sees and feels the design. Fix design early.

### Phase 2 — Real data core
- Import public-domain Bible text (WEB / KJV).
- Import Strong's Hebrew/Greek.
- Import cross references (OpenBible.info, CC BY, credit shown).
- Build event/person/place database for timeline.
- Search everything from one search box.

### Phase 3 — Prophecy + History
- Daniel and Revelation match cards with sources and views.
- Jewish/world event layers on timeline.
- Calendar converter + feast calculator.

### Phase 4 — Polish and release
- Offline mode (works without internet, like Bible Doodle).
- Cebuano / Tagalog / English simple explanations.
- Notes, bookmarks, share a map as picture.
- Phone + computer (web app first, installable).

## Lesson source rule (Prexyll, 2026-12-17)
- Lessons are based on the owner's own lesson folder
  (OneDrive link shared in chat; do NOT put the private
  link in the public repo or app).
- Biblical teaching and church-history teaching come
  ONLY from Fundamental Baptist sources. Do not mix in
  other denominations' doctrine as the app's teaching.
- App labels this clearly: "Fundamental Baptist view".
- Dates/facts still checked against evidence; if a lesson
  date and historical evidence differ, show both and ask
  the owner, do not silently change his lesson.
- Lesson files are the owner's material: summarize/structure
  for the app, keep his wording where he wants it, credit
  the lesson source inside each lesson.

## Data sources (legal, free)
- Bible text: World English Bible / KJV — public domain.
- Strong's: public domain dictionaries via OpenScriptures.
- Cross references: OpenBible.info — CC BY (show credit).
- People/places: Theographic / OpenBible geocoding — CC BY-SA/BY.
- Always keep a Credits page. Never copy paid translations
  (NIV, ESV, etc.) or paid dictionary text.

## Rules for honesty
- Date labels: exact / about / disputed.
- Prophecy labels: interpretation view + agreed/debated.
- Term pages: show main views fairly, verses for each.
- Every claim links to verse or source. No source = no claim.

## Open decisions for Prexyll
1. App name? Ideas: Bible Atlas Live, Scripture Map,
   Bible Connections, Genesis to Revelation.
2. First language: English only, or English + Cebuano/Tagalog?
3. Separate new app, or inside Bible Doodle Studio later?
4. Phone first or computer first?

## Interface phases & overlapping books (2026-12-17)
Zoom levels: 1) General zoom-out = see ALL timeline.
2) Phase click (Creation/Patriarchs, Exodus/Judges, Kings,
Exile/Return, Silence, Jesus, Church/Martyrs, Canon/Empire,
Dark Ages, Reformation/Modern, Future) = zoom to that phase.
3) Book click = zoom into that book's timeline.
Overlapping books (same written time, e.g. NT letters
AD 48-95): chips stack in lanes so none hide another;
selected book gold, same-time books red + listed as buttons
in the lesson panel.
Lessons extracted 2026-12-17: 126 PDFs, 115 text-extracted,
11 scanned/image PDFs need OCR (Feasts, Maps, Charts,
STOP tracts, Seven Dispensations, Second Coming Charts...).
Index: lessons_index.json (private, not in repo).
Real data v4 (2026-12-17): 126 lessons embedded (title/group/
words/verse refs/top books), book panel shows your lessons
for that book, prophecy sequence cards linked to lessons
#46-56, terms (Trinity, Rapture, Tribulation, Millennium,
Dispensation, Eternal Security, Feasts, Canon), Strong's
full data downloaded OpenScriptures CC-BY-SA: 5,523 Greek +
8,674 Hebrew entries in data/, key words in prototype.
Search covers books, lessons, terms, Strong's, eras.
Bible text + cross refs (2026-12-17): owner will add APK;
Bible used is already in Bible Doodle app - extract from APK
assets/DB, reuse same translation(s). Cross references:
owner MySword or e-Sword module preferred for right set;
importer import_bible.py inspects APK/MySword/e-Sword SQLite.
Interim real set downloaded: OpenBible.info CC-BY,
344,799 cross references, key verses in prototype v5.
Check module licence before publishing any extracted text.
MySword APK received 2026-12-17 (17.5): assets contain
default.xrefs.twm (19,671 cross-ref pairs, decoded vi packed
book/chapter/verse -> data/mysword_xrefs.json) and English
headings (5,289). Bible text modules NOT inside APK; they
download separately (KJV with Strong's, KJVLite, WEB...).
Site theme: Olive & Cream like Bible Doodle (v6).
Bible text copied from Bible Doodle GitHub (2026-12-17):
scripture/bible.sqlite 27MB too large for MCP download, so
rebuilt exact copy with Doodle's own build-scripture.mjs +
extract-bugna.py from manifest sources; all source sha256
and textSha256 matched Doodle manifest. 3 languages:
KJV English 1769, ADB Ang Dating Biblia Tagalog 1905,
BUGNA Ang Biblia Cebuano 1917; 31,102 verses each,
93,306 rows, all public domain. Local: bible_text/scripture/
MySword cross refs connected (2026-12-17): full default set
19,671 pairs / 8,471 verses embedded in prototype, verse
lookup + click-through chain. OpenBible 344,799 kept as
second bigger layer. TSK module (Treasury of Scriptural
Knowledge) not in APK; owner can send tsk module for the
largest MySword cross-reference set.
TSK obtained 2026-12-17 from mysword.info commentaries
(tsk.cmt.mybible.gz, 4.9MB, unzipped 23MB SQLite, 31,152
commentary rows, Torrey/Canne, public domain work).
Extracted data/tsk_xrefs.json: 381,243 ref pairs,
29,428 verses (includes some chapter-outline links).
Layers: MySword default 19,671 embedded; TSK full in data;
OpenBible 344,799 CC-BY second layer.
Mobile + auto language (2026-12-17): responsive layout
(phone: stacked header, full-width search, 44px tap buttons,
single-column lessons, touch-scroll chart). Auto language
only 3: English / Tagalog / Cebuano, detected from device
language, manual EN/Tagalog/Cebuano buttons, choice saved.
Bible text follows same 3: KJV / ADB / BUGNA.
Spirit timeline lines (2026-12-17): 3 full rows under nations:
Angels (gold, unbroken Creation->Future), Satan (dark red,
fall undated -> Eden -> Cross defeated -> bound -> lake of
fire), Demons (purple, idols -> cast out -> principalities
-> Rev 9/16 -> judgment). Source: Lesson #16 Angels +
Fundamental Baptist teaching, views labelled, no date set.
Base timeline reference (2026-12-17): owner link to Campbell
"A Biblical Timeline of End Time Events" (2001, AlwaysBeReady,
non-profit photocopy permission). Structure only, own wording,
do not copy image/text: Daniel 2 empires 1 Babylon, 2 Medo-
Persia, 3 Greece, 4a Rome, 4b Revived Rome iron+clay ten
kings, 5 God's Kingdom; Times of Gentiles; Cross AD 30-33;
AD 70; Church Age YOU ARE HERE; Israel 1948; Rapture; Bema;
Marriage of Lamb; 7yr agreement; 3.5+3.5 Tribulation;
Antichrist midpoint/mark; Satan thrown down; Ezek 38-39;
Armageddon; Second Coming; Judgment of Nations; Satan
bound; Millennium 1,000y; Satan released; Great White
Throne; New Heavens/Earth/Jerusalem. Added End Times panel
23 steps linked to owner lessons.

v8 rebuild (2026-12-19): index.html is now a small shell; code is in
js/, data in data/, source tables in db/. History and Bible database
(SQLite) built by tools/build-data.py. 50 prophecies drawn as our own
animated graphics. Timeline redrawn at real positions, no stretched
text, no overlaps. MySword cross references joined to the reader and
the connection map. Portrait and landscape phone layouts.
Daniel: page references to Larkin, The Book of Daniel (1929), selected
pages only; where his dates differ, both are shown.
TSK added 2026-12-19: about 376,000 links with the words they belong
to, from the public-domain Treasury of Scripture Knowledge module.
Only links and those words are kept, not the commentary notes.
Open: full Strong's,
explanations in Tagalog and Cebuano, MySword licence check,
owner check of Tagalog and Cebuano titles.

Licence check (2026-12-19): the Treasury is a public-domain work. The
MySword licence covers all its downloads and says not to host its
official files. The app holds only verse pairs from them. Owner to ask
MySword for a clear yes. The owner approved the merge to main.

## Plan: one Books row with event time + written time (owner, 2026-12-20)
Not built yet. Owner wants both dates, merged into one row.
- Each book = one bar from its EVENT start to EVENT end
  (BOOK_STORY). Genesis: Creation to Joseph. Short books = a dot.
- A pen mark on the same lane = WRITTEN date (BOOK_DATES).
  If written later than the events, a thin dotted line joins
  the bar end to the pen (Genesis: Joseph -> Moses 1446 BC).
  If written during the events (most prophets, letters), the
  pen sits on the bar.
- Chip text: "Genesis · events 4004-1805 BC · written ~1446 BC".
- Story bars (1-14) stay on top; each book sits under its
  story bar by event time, lanes stacked so none overlap.
- Books with no clear event span (Proverbs, Psalms, letters):
  bar = the writer's active years; label "about".
- Disputed dates keep the about/disputed label (Job, Exodus
  date, Daniel). App view first, other view in the book panel.
- Replaces the rule "books by written date" once the owner
  approves; then update AGENTS.md.
- UPDATE (owner, 2026-12-20): merge ALL Bible rows into ONE.
  Remove the separate Story, Books and Bible (events) rows.
  One "Bible" row, built top to bottom:
  1. Story bar (1-14) as the header of each block.
  2. Under it, that chapter's events (dots + labels, e.g. Flood,
     Tower of Babel, God calls Abraham).
  3. Then that chapter's books (event bar + pen at written date).
  Events and books share the same lanes so nothing overlaps;
  crowded places keep the "+N" bubble, which opens a list.
  Tap a story bar = light up its events and books together.
  World/Jewish/Church/Martyrs layers stay as their own rows.
- UPDATE (owner, 2026-12-20): connect PROPHECY to the one Bible row.
  Each prophecy = a "given" point in the book/event where it was
  spoken (Daniel 2 at Daniel's block) and an arc to each step's
  fulfilment event on the same row (Daniel 9 -> Cross AD 33).
  Arc types: gold solid = fulfilled; orange dashed = shadow/type
  (Antiochus 167 BC); blue dashed arrow into the Future section =
  not yet fulfilled, no date set. Tap a prophecy point = its arcs
  light up, others fade. Tap an event = which prophecies it fulfils.
  Accuracy: today steps only have a text "when". Add to each step
  in db/prophecies.txt a year (or "future"), certainty
  (exact/about/disputed), kind (fulfilment/shadow) and the
  history.csv event id it links to. build-data.py checks that every
  link points to a real event and a real verse. Owner checks the
  list of links before it goes live.

## Theology curriculum (branch claude/encyclopedia-theology-curriculum)
- 285 lessons from the owner's list in db/theology-list.txt; text in db/theology.txt (format at its top).
- Build: python3 tools/build-data.py ../bible-doodle-studio/scripture/bible.sqlite. It checks every verse, every
  Strong's word (number must appear in that verse's KJV+ text, data/plus), all required parts, minimum lengths,
  links (see: theology numbers, lessons: app lesson titles).
- Doctrine rules: AGENTS.md "Doctrine". Fundamental Baptist, KJV, our own words.
- All 285 written (2026-12-20). To edit: change db/theology.txt, run the build, fix what it reports, raise ?v= and be-v, run tests.

#…10848 tokens truncated…r') && !target?.matches(':hover')) hide();
       }, 250);
     }
   });
   document.addEventListener('click',hide,true);
   document.addEventListener('scroll',hide,true);
   document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
   if (typeof window !== 'undefined') {
     window.addEventListener('hashchange',hide);
     window.addEventListener('resize',hide);
   }
 })();
