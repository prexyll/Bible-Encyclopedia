# Full-screen teaching and screen reading — development guide

Approved base: v99, `9a12a3e99fdaada99312a2bae87cc6dbe14b96f6`.
Development branch: `codex/fullscreen-teaching-mode`. Separate worktree:
`C:\Projects\Bible-Encyclopedia-Worktrees\fullscreen-teaching-mode`.

**Latest scope: desktop/laptop teaching only.** These features are intended for computers connected to projectors or large TV screens. Mobile keeps the v99 responsive design, fonts, navigation, normal Bible reading and lesson browsing. Teaching entry is hidden and blocked on mobile; the teaching toolbar and reading UI are not initialized. There are no separate mobile presentation layouts. The future automatic presentation feature is also desktop only.

Only roadmap Phases 2 and 3 are implemented here, including the owner's additional teaching-font, screen-reading and complete-toolbar requirements. Automatic lesson-to-slide generation, timed slideshow, Gospel chronology, public reading calendar, dictionary expansion and later content phases remain pending. PLAN.md contains the complete permanent specification and preserved historical records.

## Using teaching mode

On a desktop/laptop, open `index.html` directly or use the normal GitHub Pages URL. Choose the ⛶ button or press Alt+Enter. The browser uses native full-screen when allowed and an expanded application view when it is unavailable or denied. Escape or × exits. Browser-native full-screen exit is also handled. No launcher, server, install, account or new application dependency is needed.

The toolbar has two expandable menus to keep it compact:

- Navigate: Back, Forward, Bible, Timeline, Prophecy, Maps, Theology, Lessons, the existing Hebrew/Greek/Aramaic Dictionary entry, Illustrations and Calendar. Return to Lesson remains readily available. Dictionary navigation reuses existing word-study data and search; the Phase 7 completeness/language-filter expansion is not implemented.
- Display settings: teaching text size in points, reading mode, EN/TL/CEB and the five existing themes. Theme and language changes stay in full-screen and preserve the current text anchor. Bible language changes use the existing KJV/ADB/BUGNA editions. Existing authored explanations remain in their original language; no automatic translation or rewritten lesson content is added.

Drag the grip by mouse or touch, or focus it and use arrow keys (Shift moves farther). Collapse with ▴; expand with ▾. After four seconds of inactivity the toolbar reduces to its handle. Hover, focus or tap the handle to reveal it. Focused controls remain available for keyboard use. The toolbar is clamped to the viewport and its menus can scroll on small screens.

## Teaching font and reading modes

Teaching body text defaults to **32 pt (42.6667 CSS px)**. Select **24–64 pt** independently of graphical zoom. The selected size stays in memory throughout the current teaching session and its navigation. Body text is never automatically reduced to fit. Verse-number superscripts, context labels and application controls retain their separate compact UI typography. Leaving teaching mode restores the normal website typography.

Reading modes:

1. Whole chapter / continuous: the original page remains scrollable and interactive, with enlarged teaching text. Previous/Next screen scroll with a little overlap so lines are not skipped.
2. Single verse: one verse per screen when it fits. A verse longer than the screen continues on consecutive screens.
3. Verses that fit: pack complete verses into the available viewport; use readable continuations for oversized verses.
4. One lesson section / teaching point: paginate the existing sections and paragraphs, without generating slides or inventing points. Long points continue across screens.
5. Selected text only: select text in the current content, then choose this mode. The selected text is copied verbatim into the reading view. No text is summarized or automatically translated.

Use ◀ / ▶, arrow keys or Page Up/Page Down. Standard presentation remotes that send those keyboard keys work through the same handlers; no proprietary remote integration is claimed. Controls and text inputs keep their normal keyboard behavior. Space advances when reading content has focus.

New sections open in continuous view; Back, Forward and Return to Lesson restore that page’s saved reading mode. The selected font stays unchanged throughout teaching navigation.

Screen reading shows the chapter/lesson context, verse range where applicable, continuation indicator and current screen/total. It measures the actual reading width, height and selected font, reserves room for compact controls, keeps verses and paragraphs whole when they fit, and splits long blocks at word boundaries. Oversized words use Unicode grapheme boundaries. Font and viewport changes recalculate pages around a stable text anchor; they do not shrink the font. If a single glyph cannot fit an exceptionally short viewport, its screen remains scrollable.

Graphical routes stay in their original renderers. Teaching zoom delegates to original timeline and map controls. On illustration/chart pages it magnifies graphics independently of the teaching text. Reset Zoom restores the graphical scale/camera; it does not change the chosen font size. Original prophecy arcs, names, layout and rendering are unchanged.

## Return to Lesson and navigation state

Teaching navigation uses a bounded, in-memory history of up to 30 route states. Back/Forward cannot leave that teaching history. No history, lesson position, selected text or teaching progress is saved to browser storage. Existing theme, language and Bible-reader preferences retain their existing behavior. Mobile does not create teaching history or reading state.

The originating lesson is the first detailed theology lesson, Bible lesson, history story, term or people/place lesson in the session. When starting from another section, that teaching page is the temporary return destination; an unopened teaching journey can adopt a detailed lesson. Dynamic graphical/Bible pages use their route/state adapters rather than parking active renderers. Before a reference panel or route changes the view, its current teaching position is captured. When navigating away, one original lesson DOM tree is parked in a DocumentFragment. Return reattaches that same tree, preserving expanded DOM state and per-node interactions, then restores scroll, graphical zoom, reading mode and text anchor/screen. Returning and then moving farther through the lesson updates its next return position. Merely browsing references does not replace the original teaching destination.

The screen number can change when the font or viewport changes because the page boundaries are recalculated; the original text position remains the restoration target. Selected text remains verbatim even if the menu language changes; choose a translated Bible and select again to obtain a different-language excerpt.

`Teaching.registerStateAdapter(id, {capture, restore})` provides temporary route-specific state. Adapters return independent snapshot values and release their registration on route cleanup. The map camera uses this boundary. A future presentation implementation can attach an exact slide identifier through this same interface; it is not implemented as a slideshow in this branch.

All session history, the parked lesson, selections and copied reading pages are released on exit. The current content position is mapped back to the normal typography rather than returning to the top of the document. Reloading ends the teaching session.

## Implementation boundaries

- `js/teaching.js`: full-screen lifecycle, fallback, toolbar, bounded navigation, original lesson tree and temporary state adapters.
- `js/teaching-reader.js`: independent font selection, measured text pagination, continuation ranges and stable reading anchors. Only the current screen is rendered; page records contain text ranges, not a second rendered chapter.
- `css/teaching.css`: theme-token-based controls and teaching-only typography/layout.
- `js/main.js`: before/after route hooks and reuse of the parked original lesson.
- `js/map.js`: temporary camera adapter with original map rendering retained.
- `js/bible.js`: canvas hit coordinates account for magnification. Original Bible content and reader behavior are preserved.
- `index.html` / `sw.js`: relative assets and matching v100 cache versions. Cache activation retains already-opened unchanged Bible/dictionary data before deleting the previous application cache.

Observers and activity listeners exist only for the active teaching/restoration lifecycle where needed, and are disconnected/cancelled on navigation and exit. Normal navigation performs constant-time teaching hooks. Data, Scripture, the 285 theology lessons, artwork, original fonts/styles and themes are not regenerated or rewritten.

## Windows PowerShell testing

Normal use requires only opening `index.html`. For local development checks:

```powershell
Set-Location C:\Projects\Bible-Encyclopedia-Worktrees\fullscreen-teaching-mode
node --test tests/*.test.mjs
Start-Process .\index.html
```

Browser verification uses isolated development tooling. With Node and Git available, install Playwright under a separate tools folder, then set its module URL and comparison checkout paths:

```powershell
npm.cmd install --prefix .\work\browser-tools --no-save playwright
$env:PLAYWRIGHT_MODULE = ([Uri](Join-Path (Get-Location) 'work\browser-tools\node_modules\playwright\index.mjs')).AbsoluteUri
$env:BROWSER_CHANNEL = 'chrome' # Installed Chrome; omit to use Playwright Chromium
# If using bundled Chromium instead:
# node .\work\browser-tools\node_modules\playwright\cli.js install chromium

git worktree add --detach ..\v87-verify a167aecc82943155b3c226380569873f5ce9cb19
git worktree add --detach ..\v99-verify 9a12a3e99fdaada99312a2bae87cc6dbe14b96f6
$env:V87_ROOT = (Resolve-Path ..\v87-verify).Path
$env:V99_ROOT = (Resolve-Path ..\v99-verify).Path
$env:VERIFY_OUTPUT = Join-Path (Get-Location) 'screenshots'
node tests/browser.mjs
node tests/teaching-browser.mjs
node tests/reading-browser.mjs
node tests/mobile-compat.mjs
# Run performance separately from UI verification:
node tests/performance.mjs
node tests/teaching-performance.mjs
```

Desktop/laptop/projector-sized viewports exercise the new features. Mobile/landscape/tablet cases only verify compatibility with v99 and absence of teaching controls.

Use fresh comparison directory names if they already exist. Test tools start their own temporary static server where needed; the application itself remains a static GitHub Pages/file:// site. Offline HTTPS support caches the application and locally opened Bible data. Untouched books still need their data, as in v99.

See TEACHING_RESULTS.md for measured results, screenshots and known verification limits. Push only `codex/fullscreen-teaching-mode`. Do not merge into main or deploy this branch. Owner local testing and explicit approval are required after delivery.
