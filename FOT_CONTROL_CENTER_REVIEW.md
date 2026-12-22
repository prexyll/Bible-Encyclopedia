# Presentation Control Center — v133 review; v134 route lifecycle fix

Baseline: `f2ff0c7` on `chatgpt/fot-v132-media-player`. Review worktree and branch: `codex/fot-presentation-control-center`. No merge or deployment authorized.

The owner's attached development task supersedes the older manual-only/paused hymn-editor scope. Existing encrypted Hymnal and JSON unlock remain intact. No private collection was imported or published. No Bible, lesson, prophecy, timeline, theme or SQLite content records were changed.

## Using the update

Open `#/control` (or Hymnal → Create Hymn Manually). Schedule, Preview controls and Live controls sit above the horizontal Content Library tabs and Selected Content panel. The approved screenshot was not supplied in this task; this follows its written arrangement and the existing approved-layout regression.

Hymnal: create a title, language, optional number/author/composer, then Add Verse or Add Chorus. Edit text directly, move/delete or repeat parts in the precise performance order. No chorus is inferred. Preview the complete hymn, then choose a part to preview/present individually. Insert the current selection into the schedule; selecting a scheduled hymn restores its editable source. Export hymn JSON to retain work outside this session.

Import accepts the existing array record shape (`verses` and optional `chorus`), a single record, a `hymns` wrapper, ordered `parts` (`kind`, `text`), or `raw_body`/`body`. Original JSON is retained visibly for manual correction. A legacy chorus is appended once; explicit repeats must be reviewed by the operator. Ambiguous raw text stays whole. Encrypted packages still use the existing Hymnal password unlock. JSON imports are session-only and never published.

Bible: load a named book (first chapter), chapter, verse, chapter range or cross-chapter verse range in KJV/ADB/BUGNA. Check individual verses or Select All. Inserted text and language are fixed snapshots. Lessons search the existing English source catalog and allow selecting sections; translations are not invented.

Media: select a local image/video/audio file or validated HTTPS YouTube URL, Preview, then Go Live. Existing FOTMedia URL/path validation and privacy-enhanced embed remain unchanged. Local files use session object URLs and are never uploaded. SVG file selection is excluded. Preview playback starts muted; Live uses native controls and never autoplays. YouTube needs internet and embedding permission from the provider.

## Verification

- 109/109 Node tests pass, including complete content/prophecy regressions and unchanged startup budget: 318 KB / 340 KB.
- Local Chrome: editor order/repeats, JSON import, individual hymn-part Live, cross-chapter ADB selection, language snapshots, lessons, local image Preview/Live, standby, responsive portrait/landscape and offline file Scripture all pass.
- Existing Chrome gates: separate Live/Preview, Clear/Reconnect/Fullscreen; shared lesson/theology/Gospel presentation and translation races; shared lesson renderer desktop/phone; protected Hymnal offline unlock/relock pass.
- Python suite: 22/28 pass locally; six pre-existing Windows SQLite cleanup/hard-link errors reproduce unchanged on baseline `f2ff0c7`. This patch does not change database tools. Linux CI runs the complete suite separately. Local sandbox TEMP paths containing `#` also break existing SQLite URI construction; use a normal workspace TEMP path for diagnosis.

- Additional pre-existing browser failures reproduce on unchanged `f2ff0c7`: `mobile-compat.mjs` tablet header geometry versus v99, and `reading-browser.mjs` reference-panel placement. Phone and landscape comparisons pass. These failures remain open; full regression acceptance is not claimed.

## Windows PowerShell

From a clean clone (substitute your repository folder):

```powershell
Set-Location C:\Projects\Bible-Encyclopedia
git fetch origin
git worktree add ..\fot-control-review origin/codex/fot-presentation-control-center
Set-Location ..\fot-control-review
node --test tests/*.test.mjs
npm.cmd install --no-save playwright
$env:BROWSER_CHANNEL = 'chrome'
$env:VERIFY_OUTPUT = "$PWD\screenshots"
New-Item -ItemType Directory -Force $env:VERIFY_OUTPUT
node tests/fot-control-editor-browser.mjs
node tests/fot-control-live-browser.mjs
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/#/control`. Static Pages HTTPS also works. Direct `index.html#/control` supports offline preparation; secure separate Live messaging still requires HTTPS or localhost (localhost works without internet).

## Limits requiring owner hardware testing

Real second-display placement and permissions, monitor disconnect, projector video codecs/audio routing, and YouTube provider availability cannot be proved with a single headless browser. Existing Auto Detect / Second Monitor / Single Screen and manual Live fullscreen remain. Service schedules and imported local media are session-only; export hymns before leaving. Saved service packages, a persisted media catalog, SQLite hymn authoring and whole-deck screen pagination are future work. Large text can scroll in Live; select individual parts/verses for congregation readability. Physical-monitor acceptance remains pending; this is a review branch, not a production release.

## v134 owner-reported navigation defect

The owner's localhost screenshot on e094311 showed two stale Hymnal pages above Presentation. Both route views appended to #view instead of replacing it; the Hymnal disposer also retained its outer shell. Use replaceChildren(page) on both mounts and remove the Hymnal shell after relock/disposal. Preserve the encryption and existing control layout. Bump both cache versions to 134. Extend the editor Chromium regression to exercise actual menu and Hymnal-link navigation twice on localhost and direct file, checking exactly one page and no stale Hymnal or control center. Review branch only; owner browser acceptance and full CI are pending for this fix.

## v178: Bible search, translation buttons, backgrounds, hymn lines (branch claude/fot-smart-bible-search)

- One search box for references, abbreviations, ranges and words in KJV, Ang Dating Biblia and Bugna (`js/fot-bible-search.js`). It works offline; the word index is built on the first word search.
- KJV / Tagalog / Cebuano buttons change the Preview edition and keep the reference. Live changes only on Go Live.
- A background choice (colors, gradients, original drawings, the operator's own photo) is saved with each schedule item.
- Hymn slides keep every stored lyric line, centred, one verse or chorus per slide.
- The regular Hymnal page is for reading and searching. Present hymns from Presentation → Content Library → Hymnal. This replaces the Present Hymn button described in older notes.
- Checks: `node tests/fot-presentation-browser.mjs` and `node tests/fot-hymn-verify-browser.mjs` (both need Chrome).

## v179: large Scripture text, Live picture and Live status

- Scripture takes the largest size that fits: 72 to 126 px on a 1080p screen. Long passages continue on more slides.
- Previous and Next are larger. Live Output is nearly as large as Preview.
- The status (Not Connected, Connected, LIVE, Black Screen) comes from what the projector window reports.
- Check: `node tests/fot-display-verify-browser.mjs` (needs Chrome).
