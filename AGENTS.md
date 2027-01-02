# AGENTS.md — Bible Encyclopedia

Owner: Prexyll. Read PLAN.md and [QUALITY-STANDARDS.md](QUALITY-STANDARDS.md) before working. The quality and anti-AI-slop acceptance gate is mandatory for every development and content task; report evidence and unverified checks before requesting owner review.

## Rules
- Use clear, simple, direct English with the owner.
- Timeline: BC left, AD right, no year 0, Cross AD 33 center.
  Jesus born about 4 BC (show 6-4 BC range); AD 30 labelled
  as the other debated death-date candidate.
- Honesty labels everywhere: date exact/about/disputed;
  prophecy interpretation view (historicist/futurist/
  preterist/idealist) and agreed/debated. No date-setting
  for future Revelation events.
- ONE Bible row (owner, 2026-12-20): story parts on top, then Bible
  events and the 66 books together. All 66 books clickable. Each book =
  bar over the years its story tells about (see the chronology rules).
- Rows (owner, 2026-12-20): one Nations row (all empires packed),
  one Israel row (periods on top of Jewish events), one Church row
  (church events + ✎ writers + † martyrs; Baptist trail checkbox
  lights trail events gold; no event twice), one Unseen world row.
- Every prophecy step has a timeline link (last column of
  db/prophecies.txt): fulfil / part / shadow / age / given / lesson.
  Antiochus = shadow only; Antichrist = fulfilment. Owner checks
  PROPHECY_LINKS.md (built by tools/build-data.py).
- Timeline chronology, permanent (owner, 2026-12-30):
  - The chart shows when things HAPPENED, never when a book was written.
    The writing date stands only in the book's popup. A prophet's book
    stands at the prophet's ministry; the events it foretells stand at
    their own places. Revelation stands at John on Patmos.
  - Every date is checked against Scripture and says how it is known:
    a full frame = established; "c." = approximate; "c." and a broken
    frame = disputed. Where Scripture gives no date, say so. Never
    invent one, and never give a year to anything still to come.
  - Isaiah and Jeremiah: ministry and events are kept apart. Their
    texts live in content-review/timeline-books/ (tools/fot_timeline_books.py).
  - A prophecy line ends where its description and its verses end. A
    step that only looks back to history is "past", not a fulfilment.
  - Daniel 12:2 has two ends: everlasting life at the first resurrection
    (Revelation 20:4-6), everlasting contempt at the Great White Throne
    (Revelation 20:11-15). Never both at the White Throne.
  - Israel 1948 is a restoration in history and at most a beginning of
    Ezekiel 37. The turning of Israel to Christ is still to come.
  - Daniel 3 and 6 are types (pictures), status "type", dotted line.
    They are not prophecies and are never "partly fulfilled".
  - Daniel 2 and 7: Babylon, Medo-Persia, Greece and Rome are history;
    the ten kings, the little horn and the kingdom are still to come.
  - Revelation 12: Christ's birth and ascension are past; the flight of
    the woman (Israel) is in the Tribulation.
  - Daniel's Seventy Weeks stay as approved.
  - AD 33 is the default and authoritative year of the Cross (owner, 2026-12-30). By default every Messianic fulfilment tied to the
    Cross stands at AD 33. AD 30 is a choice for comparison only and is never called the main date (tests/timeline-chronology.test.mjs).
  - "Today" follows the calendar (NOW in js/core.js). Never write the
    current year into the chart. Everything tied to the Cross follows
    the AD 33 / AD 30 switch: use atCross, storyYear, prophecyYear.
  - Every line can be chosen by itself; where lines meet, a list opens.
    tests/chart-v259/ is the record of the approved chart: make it again
    (RECORD_CHART=1) only for a change the owner has seen.
- Data: public-domain / CC-BY sources only, with credits.
  Never copy paid translations or paid dictionary text.
  Do not copy Adams chart artwork/text; build our own.
- Visual proof before claiming a design fix works:
  render/screenshot and inspect, show the owner.
- Work on a review branch; never merge to main before the
  owner tests and explicitly approves.
- GitHub calls sequentially; stop and report on rate limit.

- Lessons live in db/lessons.txt (format at its top); tools/build-data.py makes data/lessons.js and checks every verse. Write lessons in our own words: never copy a book's text, titles or numbering.
- Never put private lesson-folder links in the repo.

## Testing (permanent, for every Claude and Codex session; owner approved, 2026-12-26; read TESTING.md)
- Routine development: `node tests/run.mjs quick`.
- Changing a feature: `node tests/run.mjs targeted` (it reads what changed), or name it: `node tests/run.mjs targeted print`.
- Before a major release: `node tests/run.mjs full`.
- Before any release: also `node tests/run.mjs lowend` (old devices, poor internet) and `node tests/run.mjs stress`.
- Every test follows "What every test must do" in TESTING.md: no uncaught page error, no ignored action, and every
  confirmed bug gets a test that fails without the fix.
- Before releasing any new version number: `node tests/run.mjs targeted updates` (automatic updates and offline use).
- Run tests through `tests/run.mjs`. It runs the two speed tests alone and keeps the log and screenshots of every
  failure in `work/test-results/failures/`.
- Never skip, loosen or delete a test or a check to finish. A test that fails only sometimes is a fault: keep its
  folder, look into it and tell the owner.
- A new browser test goes into a feature in `tests/test-areas.mjs`.
- The owner works on Windows: keep the three commands working there (TESTING.md, "On Windows").

## Development direction: maturity phase (permanent until the owner changes it; owner, 2026-12-27)
The app is feature-rich enough. Work, in this order, on: existing bugs and hidden errors; older computers and low-end
phones; slow internet and offline use; less processor and memory use; reliable automatic updates; faster start and page
changes; biblical accuracy and sound doctrine; readability and ease of use for elderly people; removing needless
complexity and "AI slop"; stronger automated tests.
- No new feature and no redesign of a working one without the owner's approval. Keep approved content, designs,
  functions and user data.
- Measure before and after. Never call something faster, lighter or easier without figures or screenshots, and say what
  was not measured.

## Corrections by the owner (v267, waiting for owner approval)
- The owner corrects lessons and hymns in the Administrator panel (docs/v267/ADMINISTRATOR.md): one master lesson, one editor, one
  Save, one Publish. Never make a second copy of a lesson for a display format. A lesson in the panel is saved by
  `tools/fot_lesson_editor.py` in the SQLite master (schema v60).
- `db/admin-edits.json` records published corrections. Never edit it by hand. A test that compares a file with approved text
  reads it through `beforeAdminEdits` (tests/approved-v267.mjs) or `published` (tests/admin_edits.py).
- Before you work on teaching data, bring the owner's published corrections into your master first; never overwrite them.
- Never put the hymnal's words, keys, passwords, the key vault or `fot-cebuano-encrypted.json` in the repository, a log or a message.

## Security (permanent, owner 2027-01-01; read docs/v267/SECURITY.md)
- Every page has a Content Security Policy: no script inside a page and none in an attribute (`onclick=`). When a browser test fails with
  "Content Security Policy", correct the page, never the policy.
- Words of a person, a file or a saved setting reach a page only through `esc()` or `textContent`. An address is opened only when it is checked.
- Every import has a size limit, checks each field, and changes nothing when the file is wrong. Add it to `tests/security-browser.mjs`.
- The panel: parameters in every SQL query, one transaction for each save, a fixed list of folders and files, a line in the private record.
- Security tests run only on local copies, never on the public website. Never claim OWASP compliance; say what was tested and what remains.
- After a change to an import, the panel, a page or the address: `node tests/run.mjs targeted security`.

## Where the work stands (owner, 2027-01-01)
v264 is the current release, published on 2027-01-01: every reading plan begins with Genesis 1–3, counted in days from its first day and never by weekday (docs/v264/README.md). The next number, v265, is for the Revelation correction. Before it: v263, `c5c26ba5`, published on 2027-01-01 (docs/v263/README.md). Before it: v262, `81737383`, published on 2026-12-31: two small corrections to v261 (order of the front page, language list on phones; docs/v261/README.md). v261 (personal Daily Bible Reading on the front page, full language names, compact booklet page, corrected heavenly beings in the Bible Drawings) was approved and published on 2026-12-31 as `896f3d9c` (docs/v261/README.md; what remains: docs/children-youth-ministry/ROADMAP.md). Before it: v260, `40fd5a27`. The assignments in `data/reading-plan.js` are never changed or copied. Front-page and testing-system development are stopped. The next and final major
content expansion is **Children and Youth Ministry**. The `codex/children-youth-ministry-planning` and
`preserve/children-youth-2026-12-27` branches (same commit) are kept unchanged as the record of the earlier work. No
other feature or redesign is started.

**Two stages (owner, 2026-12-28; a temporary division, not permanent).** Read docs/children-youth-ministry/GRAPHICS.md.
1. **Claude:** curriculum, lessons, translations, question bank, text games, activity engines, classroom functions,
   printables, offline architecture. No new artwork, drawings or animations.
   (This is about the ministry. The owner asked Claude to correct and redraw the 78 Bible Drawings for v260.)
2. **Codex**, after stage 1 is approved: first artwork, graphics library, animation system and visual standards.
3. After that, **both** may make artwork, following the shared style guide in GRAPHICS.md.

Both read the latest project documentation before starting, and never change the same branch or files at the same time.
The ministry goes under **Teach** as the fourth entry. Keep the optional offline ministry pack design (no ministry file
or byte in the standard FOT download or startup). Support English, Tagalog and Cebuano. The owner approves the
curriculum before lessons are written (docs/children-youth-ministry/PROPOSAL.md), and approves before any merge or
publication.

## Low-end devices and slow internet (permanent requirement, owner 2026-12-27)
- The app must stay usable with the processor 4× and 6× slower, in little memory, on a weak or broken connection and
  offline: no blank screen, freeze, endless waiting or repeated reload.
- Load large data only when it is needed. Background work never blocks page changes, and is cancelled when its page is
  left (every page returns a clean-up function that stops timers, animations, handlers and pending work).
- An update downloads only what changed; a failed update keeps the last working version. Never interrupt teaching, a
  presentation or printing.
- Run `node tests/run.mjs lowend` and `stress` before a release (TESTING.md).
- Every phase of a development is measured against the released version: start download, page changes, memory and updates (SPEED.md).
- Presenting on a phone covers the page with the slide alone, keeps the screen on, and returns to the same place. An update waits for it.

## Doctrine (permanent, for every lesson, theology entry and explanation)
- Teaching identity: "Biblical Truth — Rightly Divided" (2 Timothy 2:15). Bible-believing; the Bible is the final authority for faith, doctrine and practice.
- Use that label wherever the app presents its own view (owner, 2026-12-22). Do not use a denominational name as the label or as proof. Keep real Baptist history, churches, people, quotations and citations as they are.
- No external clickable links on lesson or study pages; keep source titles, authors and dates as plain text.
- King James Version only for English Scripture quotations.
- Salvation by grace through faith in Jesus Christ alone, not by works.
- Eternal security of the truly saved believer.
- Water baptism by immersion, as obedience after salvation, not needed for salvation.
- Israel and the Church are distinct.
- Prophecy: premillennial, pretribulational, dispensational. No date-setting.
- Do not present teachings contrary to this position as accepted Bible teaching; where other views exist, name them as other views.
- Mark the difference between what a verse plainly says and a theological interpretation of it.
- Never invent Scripture references, Hebrew or Greek meanings, Strong's numbers or historical facts. Check Strong's numbers against data/strongs and verses against the Bible database.
- Do not take verses out of context to support a chosen conclusion.

- Must open by double-click (file://): load data with script tags, never fetch().
- Edit db/history.csv and db/prophecies.txt, then run tools/build-data.py. Do not edit data/history.js by hand.
- Each prophecy step needs one drawing part in js/scenes.js. Run the tests in README.md.
- Check portrait phone, landscape phone and computer sizes after any layout change.

- After any change to js, css or data, raise the version in both `index.html` (`?v=`) and `sw.js` (`be-v`). A test checks they match.
- Then run `node tools/build-offline.mjs`, so the offline download has the new files (see SPEED.md). A test fails when the list is old.

## Automatic updates (permanent requirement, owner 2026-12-26)
Every time users open Foundation of Truth with an internet connection, the app checks for and installs available updates by itself, with no technical knowledge and no action from them. Never add a change that needs a manual refresh, cache clearing, reinstalling, a confirmation or an "Update" button.
- The only ordinary messages: “Updating Foundation of Truth — 45%. You can keep using it.” (a true figure), for the moment of the switch “Updating Foundation of Truth. Please wait…”, and “Foundation of Truth is up to date.”
- **Update performance (permanent, owner 2026-12-30), for every release:**
  - Download only new and changed files; reuse unchanged Bibles, lessons, drawings and other saved files. Change a file only when its content changes.
  - Download in the background. The saved version opens at once and stays usable; nothing may cover the page while an update downloads.
  - An interrupted download goes on where it stopped. A new version opens only when every file on its list is there and checked by hash.
  - No blank screen, endless loading, or mixture of two versions. The earlier version's files stay until no window uses them.
  - Before each release, run `node tools/measure-updates.mjs` (small and major release; fast, slow, very slow and interrupted line), record time and download size in SPEED.md, and do not release when it is slower or larger than the last release without a reason the owner has accepted.
- Saved settings, schedules, church details, hymns and media stay. Offline use keeps working; a failed update keeps the last working version and is tried again.
- Never interrupt teaching, a presentation, Bible reading or printing: the update then waits for a safe moment (SPEED.md, "How updates reach a phone or computer"). New pages or players with work a reload would lose must be added to `presenting()` or `reading()` in `js/main.js`.
- Each release: raise the version in `index.html`, `fot-live.html` (`?v=`), `sw.js` (`be-v`), `js/main.js` and `js/study.js`, run `node tools/build-offline.mjs`, then `node tests/run.mjs targeted updates` (it needs the full git history). Updates from older releases are in `update-history-browser`: Full Regression, or `node tests/run.mjs targeted history`.
- Both update tests start from released versions (`RELEASED`); the last one listed is the “previous release” that `update-browser` uses. When making the release after v242, add v242’s released commit (`9d827f3`) there.
- After publishing, open the live site on a device that had the previous version and see that it updates by itself.

## Speed (permanent; read SPEED.md before adding anything)
- **Every development includes performance (permanent, owner 2026-12-30):** measure before and after, and check for regressions after every phase and before every release: start download (`node tests/startup-browser.mjs`), updates (`node tools/measure-updates.mjs`), old devices (`node tools/measure-lowend.mjs`), memory. Write the figures in SPEED.md or the plan.
- The start of the app must stay within 340 KB, **every request counted** (`tests/startup-browser.mjs`; `tests/speed.test.mjs` is only the quick check). Do not raise the limit to make a change pass; load the new part later instead. Do not remove a feature just to make the download smaller.
- New big content (over about 20 KB) goes in the `<template id="later">` list in index.html and in `LATER` in js/core.js, never in the normal script list.
- Content per Bible book goes in one file per book, loaded only when that book opens.
- Raising the version number is what sends an update to phones. The app then refreshes itself. Before release, run `node tests/run.mjs targeted updates`.

## Foundation of Truth migration (owner-approved identity)
- Read FOT_ROADMAP.md, FOT_ARCHITECTURE_STUDY.md and FOT_SQLITE_MIGRATION.md before architecture work; historical claims may be superseded by newer records.
- The SQLite candidate is separate from the old encyclopedia.sqlite and from public runtime assets. Never overwrite either during migration; prove completeness and export parity before promotion.
- Current increment retains existing browser behavior. Do not run the old destructive builder to update the candidate; keep all future service/EXE features scoped separately.

- For structured master export, also read FOT_MASTER_EXPORT.md. Retain the v1 audit database separately. Never regenerate or deploy in-place before owner review; test the separate generated browser app directly.

## Permanent SQLite-first content authority (owner approved, 2026-12-21)
- SQLite is the single authoritative source for all Foundation of Truth lessons, theology, calendar lessons, history, church history, prophecy narratives and their structured references/source citations.
- JavaScript data assets for the offline browser are deterministic generated exports only; never manually maintain a parallel lesson or history dataset.
- New lesson/history content must enter the SQLite master through validated, versioned migrations and be exported through the normal build pipeline. Preserve source provenance, copyright/rights, original KJV references, stable IDs, links and ordering.
- Migrate legacy text/JS-authored content progressively with lossless parity tests. Do not delete or overwrite historical source assets until independently verified and owner approved.
- Keep the static portable file:// app, offline caching, startup budget and existing Hymnal/Presentation unchanged. SQLite is the build-time authority; a runtime SQLite dependency is not required for browser users.
- Make a backup and validate schema, foreign keys, record counts, deterministic exports, Scripture coordinates, historical sources and regressions before promoting a migration. Never overwrite the existing master in place.
- Phase 8's standalone SQLite candidate tooling is transitional, not proof that the central schema-v2 exporter is already integrated. Do not merge until end-to-end master-to-browser generation and testing are complete.
