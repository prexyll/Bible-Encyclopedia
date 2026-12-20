# Desktop teaching mode — implementation and verification

Version: v100. Approved baseline: v99, `9a12a3e99fdaada99312a2bae87cc6dbe14b96f6`.
Branch: `codex/fullscreen-teaching-mode`. Separate worktree: `C:\Projects\Bible-Encyclopedia-Worktrees\fullscreen-teaching-mode`.

## Implemented scope

Only Phases 2 and 3 are implemented, including the subsequent owner requirements. Teaching and future presentation features are desktop/laptop only; mobile retains the approved responsive site and does not initialize teaching controls, toolbar or reading UI.

- Native full-screen with expanded fallback, Escape and native browser exit handling; current reading content/position is retained.
- Independent teaching body font: 32 pt default (42.6667 CSS px), adjustable 24–64 pt, preserved across teaching navigation. Normal site typography is restored on exit.
- Five reading modes: continuous chapter, single verse, fitting verse groups, one lesson section/point and selected text. Actual font/viewport measurements determine consecutive screens. Verses and paragraphs stay whole when possible; oversized text has readable continuations. No automatic text shrinking, Scripture summarization or omitted Scripture.
- Previous/Next screens, arrow/Page Up/Page Down/standard keyboard-remote support, chapter/verse context and screen counters. Font/viewport/language/theme changes retain a stable text anchor. Selected text is captured immediately so opening settings cannot destroy the selection during reflow.
- Compact movable/collapsible/auto-hiding toolbar with complete Back, Forward, Bible, Timeline, Prophecy, Maps, Theology, Lessons, existing Dictionary, Illustrations, Calendar and Return to Lesson navigation. Secondary navigation/display controls are grouped in menus. EN/TL/CEB and existing five-theme controls work within teaching.
- Return to Lesson reuses one original static lesson DOM tree and restores expanded state, section/scroll, reading mode/screen and graphical zoom. Dynamic pages use route snapshots/adapters. History is bounded to 30 entries and exists only in memory. No notes, bookmarks, accounts or personal progress are introduced.
- Native timeline/map zoom remains independent. Other graphics can be magnified without changing the selected teaching font. Existing interactive links and Scripture actions remain available.
- Static index/file:// and GitHub Pages operation remain supported. The v100 cache includes new assets and preserves previously opened unchanged Bible/dictionary data during upgrade.

All `db/` and `data/` files, 285 theology lessons, translations, Strong's data, original illustration/scenes, normal typography/palette files, and original prophecy/timeline renderers remain unchanged from v99. PLAN.md retains the complete 14-phase roadmap, historical records and the latest desktop-only scope. Automatic lesson/slideshow generation and later roadmap content remain pending.

## Complete changed-file list

- `.github/workflows/teaching-mode.yml`
- `.gitignore`
- `PLAN.md`
- `README.md`
- `TEACHING_MODE.md`
- `TEACHING_RESULTS.md`
- `THEME_PROPHECY_DEVELOPMENT.md`
- `css/teaching.css`
- `index.html`
- `js/bible.js`
- `js/main.js`
- `js/map.js`
- `js/teaching-reader.js`
- `js/teaching.js`
- `sw.js`
- `tests/baseline-restoration.test.mjs`
- `tests/mobile-compat.mjs`
- `tests/performance.mjs`
- `tests/reading-browser.mjs`
- `tests/teaching-browser.mjs`
- `tests/teaching-performance.mjs`
- `tests/teaching.test.mjs`

## Automated verification

- **41 Node regression/preservation/scope checks passed**. These retain all original v99 test coverage and verify unchanged data, 285 lessons, original prophecy/artwork/styles/themes, absence of personal features, complete roadmap and desktop-only eligibility.
- Approved v99 tests run in an untouched comparison worktree; their results are included separately.
- Original prophecy browser regression: full-view/zoom/pan/scale/layer and selected-connection SVG comparisons with the approved original renderer, plus existing navigation, themes, language and offline checks.
- Teaching lifecycle: desktop 1440×1000 and laptop 1366×768; native entry/exit, Escape, denied/missing API fallback, desktop touch/keyboard/mouse toolbar movement, collapse/reveal/idle, history, native graphic zoom/camera restore, exact lesson DOM/scroll/state return, language/theme switching and warmed offline operation. Cache-upgrade testing confirms a v99-opened Bible book remains available offline after activating v100.
- Screen reading: desktop, laptop and 1920×1080 projector-sized viewports, at 24, 32, 48 and 64 pt. Tests compare concatenated **actual rendered page text** against the original Scripture, check every generated page for vertical fit and selected font size, and verify all modes, continuations, keyboard paging, selected text, position retention, exact reading-screen return and font preservation during navigation. A 44 pt lesson-return case is also checked.
- Mobile compatibility only: portrait phone 390×844, landscape 844×390 and tablet 768×1024. Normal header coordinates, fonts, Bible text and original timeline SVG match v99; normal touch navigation, themes/languages and zoom work. Teaching controls are hidden, their UI is not initialized and direct teaching entry is blocked.

## Normal browsing performance against v99

Three alternating local trials per version/profile in Chrome **159.0.8154.108**. Medians below are milliseconds. The slower-laptop profile is 1366×768 with sixfold CPU throttling; it is simulation, not a physical-device certification. Tests run separately from screenshot verification, using local files and reduced motion. OS/file caching and background activity affect these samples.

| Measurement | v99 desktop | v100 desktop | v99 slower laptop | v100 slower laptop |
|---|---:|---:|---:|---:|
| Initial timeline load | 531.2 | 316.9 | 1770.3 | 1693.3 |
| Lesson navigation | 65.0 | 62.4 | 411.2 | 380.9 |
| Bible navigation | 13.0 | 12.6 | 93.7 | 80.7 |
| Timeline navigation | 47.6 | 55.2 | 364.9 | 315.3 |
| Pan | 41.4 | 35.7 | 148.5 | 146.6 |
| Zoom | 27.8 | 35.0 | 152.9 | 152.8 |
| Open connection | 71.9 | 56.7 | 288.9 | 263.3 |
| Complete workload main-thread work | 1665.4 | 1819.7 | 10620.5 | 10033.5 |

The implementation does not claim every operation is faster. Normal navigation retains the existing renderers; teaching observers, history and text pagination are inactive outside teaching. Full raw trials are in the verification JSON.

## Repeated teaching-session cleanup

Eight warmed teaching/reference/return/exit cycles per profile, with reading pagination and garbage collection before/after measurements:

| Profile | Sessions | Heap before/after (MiB) | DOM nodes before/after | Listeners before/after | Enter + paginate median | Turn screen median |
|---|---:|---:|---:|---:|---:|---:|
| desktop | 8 | 7.26 / 7.62 | 811 / 811 | 60 / 60 | 118.1 ms | 13.9 ms |
| laptop-6x | 8 | 7.26 / 7.62 | 811 / 811 | 60 / 60 | 1193.4 ms | 28.3 ms |

These timings include browser automation and rendering frames. Cleanup checks require empty copied-reading content on exit and bounded retained heap, DOM and listener counts; all passed. This is a repeated-workload check, not a mathematical proof of zero leaks.

## Known limits and intended behavior

- Native full-screen availability/permissions depend on the desktop browser; the expanded fallback keeps teaching usable. Chrome was tested locally and Chromium in CI; physical projector/TV, proprietary remotes and other browser families need owner testing. Standard keyboard remote keys are supported.
- Font or viewport changes can change screen boundaries/numbers. The same text anchor remains the reading/restoration target. Text and paragraphs too long for one screen continue without shrinking.
- Selected text is verbatim. Changing menu language does not translate a selected excerpt; select again from the desired existing Bible edition. Existing English-authored explanations are not machine-translated.
- Unvisited/unavailable Bible data still needs its local files or an initial online opening, as in v99. Already opened unchanged data survives the v100 cache upgrade.
- Teaching state ends on exit/reload. No personal lesson history, progress, notes or bookmarks are stored. The existing dictionary is reused; the Phase 7 expansion is not part of this branch.
- Mobile intentionally has no teaching/presentation UI. Normal mobile design, typography and navigation remain the approved v99 experience.

## Windows PowerShell local testing

```powershell
Set-Location C:\Projects\Bible-Encyclopedia-Worktrees\fullscreen-teaching-mode
node --test tests/*.test.mjs
Start-Process .\index.html
```

On desktop, use ⛶ or Alt+Enter, then the toolbar's Display settings to choose the font and reading mode. Open a lesson/reference and test Return to Lesson before approving. Normal GitHub Pages use needs no install, BAT launcher or backend.

For the complete browser/performance test setup and architecture, see TEACHING_MODE.md. All remaining phases and the owner specifications are in PLAN.md. Push only the development branch; no main merge or production deployment is authorized.

## CI browser compatibility

The reading resize check uses Chromium display-metrics emulation to verify viewport repagination and retained reading position. Newer Chromium rejects direct window resizing during native full-screen. This changes only the test harness; native full-screen entry/exit remains covered by the teaching lifecycle suite. The corrected reading suite also passes locally for desktop, laptop and projector profiles.
