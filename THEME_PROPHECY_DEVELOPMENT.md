# Theme and prophecy development

Current behavior: the v93 compact grouping update supersedes the historical stacked-origin layout described below. See [COMPACT_PROPHECY_PERFORMANCE.md](COMPACT_PROPHECY_PERFORMANCE.md) for the fixed 200px section, floating list and benchmark methodology.

Branch: `codex/theme-and-prophecy-upgrade`. Base: Claude v87,
`a167aecc82943155b3c226380569873f5ce9cb19`.

## Colours

Olive & Parchment is the default. Classic Dark preserves the original palette. Use the palette button
beside EN / TL / CEB to select Olive & Parchment, Navy & Antique Gold,
Burgundy & Ivory or Clean White. The browser remembers the choice using
`be-theme`. If storage is blocked, changing colours still works for the
current page. The original CSS variables and additional theme tokens are
centralized in `js/themes.js` and `css/themes.css`.

The supplied accent swatches are separate from darker link colours so text
has at least 4.5:1 contrast against each theme's main surfaces. Existing
illustrations and semantic timeline bar colours remain intact. No lesson, font family or font size was rewritten. The existing Back button moves to the right of the shared application header.

## Connections

Prophecy arcs now accept keyboard focus and Enter / Space, as well as tap.
Hover or focus highlights the connection and its endpoints while dimming
unrelated arcs. Each arc has an accessible name and native tooltip with its
origin and destination references.

Horizontal names sit beside each connection's starting dot in separate rows below the curves. Origins that share a year receive separate rows, so names do not overlap. Names and dots share world coordinates and move together during zoom and horizontal or vertical scrolling. Long names are shortened to fit a phone; the accessible name, tooltip and details retain the full title. The existing timeline details panel
shows the original prophecy, fulfilment or expected-event reference, KJV
passages, connected events, step explanations, sources, and teaching view.

All descriptions, event links, dates, uncertainty and shadow/fulfilment
distinctions come from existing validated records. No new biblical
relationships or future dates are introduced. Connection controls, categories and detail headings support English, Tagalog and Cebuano. Authored explanations retain the existing English wording; no lesson text has been machine-rewritten. Theme names are English palette names. Owner review of new Tagalog and Cebuano interface wording remains advisable.

## Verification

Run from the repository root with Node 22:

```powershell
node --test tests/*.test.mjs
```

The branch workflow also runs the original v87 suite in a separate
checkout, verifies that `db/`, `data/` and illustration sources are
unchanged, and runs Playwright at desktop, portrait-phone and
landscape-phone sizes. Screenshots are saved as an Actions artifact.
The browser checks exercise all five themes, persistence and keyboard
opening of a connection.

The first cloud run passed the original v87 tests, the expanded Node tests and the curriculum/artwork preservation check. Its browser test found a hover-handler error; this update corrects it and expands browser coverage for filters, Back placement and offline Bible reading. Consult the latest Actions result for final validation. Screenshots require visual owner review before approval.

## Windows: separate worktree

Git and Node are prerequisites. These commands leave the original checkout
on its current branch. The target worktree directory must not already exist.

```powershell
Set-Location C:\Projects\Bible-Encyclopedia
git fetch origin
git worktree add C:\Projects\Bible-Encyclopedia-Worktrees\theme-and-prophecy-upgrade --track origin/codex/theme-and-prophecy-upgrade
Set-Location C:\Projects\Bible-Encyclopedia-Worktrees\theme-and-prophecy-upgrade
node --test tests/*.test.mjs
.\START-BIBLE-ENCYCLOPEDIA.bat
```

The batch file opens `index.html` directly. No server or application build
is needed. Optional HTTP testing (requires Python):

```powershell
py -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/ while that command runs. Choose another free port
if 8765 is occupied. This is a local address, not a deployment.

If the development worktree already exists, use it rather than creating
another. Commit or stash any work before pulling:

```powershell
Set-Location C:\Projects\Bible-Encyclopedia-Worktrees\theme-and-prophecy-upgrade
git pull --ff-only
```

## Curriculum maintenance

All 285 lessons and generated data remain unchanged. Future lesson work
belongs in `db/theology.txt`; its header defines each required section.
The existing `tools/build-data.py` process validates references and Strong's
numbers against the Bible and KJV+ data. It requires the external Bible
SQLite source documented in PLAN.md. Do not regenerate lessons to change
presentation colours.

No merge to main or live deployment is part of this branch.

## Category checkboxes and Back positioning

The six existing categories appear as colored checkboxes above the timeline, all checked by default. Unchecking hides the category's entire connections, including arcs, names and dots; checking restores them. Search, dropdown filters, isolation, reset and the connection count have been removed. Scripture references and related prophecy links remain available in the details panel.

The same global Back control is at the right of the shared application header on study and theology pages (and other routes). Its icon, design and navigation handler remain unchanged. The header remains responsive.

On localhost as well as HTTPS, the service worker caches app files. Bible books remain available offline after their first online opening. Books not yet opened still require a connection. Direct file opening also remains supported.

The screenshot artifact includes a contact sheet (preview.jpg) and full-size images for each theme and device size. Existing prophecy artwork remains in connection details. Non-illustration SVG card and label surfaces use theme tokens; illustration scenes and semantic event colours are preserved.

## Personal feature removal — v91

My Notes and bookmarks are removed from navigation, More, verse details, the Bible reader, cross-reference pages and application routes. Legacy saved note records are left untouched in browser storage but are no longer read or displayed. Theme, language and Bible reader preferences remain. There are no login or registration features. All 285 lessons and illustration sources remain unchanged.

Regression coverage checks category defaults and toggling, duplicate-origin stacking, label anchoring during zoom and pan, and absence of personal-feature controls. Browser screenshots cover all themes and desktop, portrait and landscape layouts. Consult this branch's latest Actions run for the final results.
