# Theme and prophecy development

Branch: `codex/theme-and-prophecy-upgrade`. Base: Claude v87,
`a167aecc82943155b3c226380569873f5ce9cb19`.

## Colours

The original Classic Dark palette is the default. Use the palette button
beside EN / TL / CEB to select Olive & Parchment, Navy & Antique Gold,
Burgundy & Ivory or Clean White. The browser remembers the choice using
`be-theme`. If storage is blocked, changing colours still works for the
current page. The original CSS variables and additional theme tokens are
centralized in `js/themes.js` and `css/themes.css`.

The supplied accent swatches are separate from darker link colours so text
has at least 4.5:1 contrast against each theme's main surfaces. Existing
illustrations and semantic timeline bar colours remain intact. No lesson,
font family, font size or existing page layout was rewritten.

## Connections

Prophecy arcs now accept keyboard focus and Enter / Space, as well as tap.
Hover or focus highlights the connection and its endpoints while dimming
unrelated arcs. Each arc has an accessible name and native tooltip with its
origin and destination references.

Horizontal labels are recomputed at each zoom. Labels that cannot fit
without colliding are omitted; zoom in or select an arc to see its name.
The selected label takes priority. The existing timeline details panel
shows the original prophecy, fulfilment or expected-event reference, KJV
passages, connected events, step explanations, sources, and teaching view.

All descriptions, event links, dates, uncertainty and shadow/fulfilment
distinctions come from existing validated records. No new biblical
relationships or future dates are introduced. New detail headings and
theme names currently use English; existing translated prophecy titles,
language navigation and other pages continue using the existing system.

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

At authoring time, syntax and token contrast checks have run in the tool
JavaScript runtime. Node suites, browser checks and screenshots require
the GitHub Actions runner; consult its actual result before treating the
change as validated. Visual fixes must be inspected before approval.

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
