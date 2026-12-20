> Historical v99 restoration record. v99 is now the approved main baseline. Current owner-authorized Phases 2 and 3 are developed separately on `codex/fullscreen-teaching-mode`; see TEACHING_MODE.md and the current roadmap in PLAN.md. Statements below about features being unimplemented refer to v99.

# Theme and prophecy restoration — v99

Branch: `codex/theme-and-prophecy-upgrade`.
Approved baseline: `a167aecc82943155b3c226380569873f5ce9cb19` (v87).

## Approved scope

The application is v87 with only these retained improvements:

- Five global themes: Olive & Parchment (default), Classic Dark, Navy & Antique Gold, Burgundy & Ivory and Clean White. The palette selector sits beside the language selector; changes apply immediately and `be-theme` saves the preference when storage is available.
- The existing Back button sits at the right of the shared lesson/application header. Its appearance and history handler are unchanged.
- My Notes and Bookmarks are removed, including their navigation, More card, routes, controls, saved-record access and change listeners. Old browser records are left untouched, but are no longer used. No accounts or login are added.

`js/timeline.js` and `js/prophecy.js` exactly match v87. This restores original arc curves, dots, connections, names on text paths, label collision logic, row positions, 120px prophecy lane, layout spacing, Layers checkboxes, gallery controls, drawing navigation and rendering/event handling. The original v87 endpoint-summary chips remain. Experimental origin grouping, floating lists, relocated labels, additional highlighting and connection filters are removed, along with `js/connections.js` and their CSS/tests. Later experimental loading/rendering changes in other modules are also reverted.

All `db/` and `data/` files, artwork, scenes, illustrations, theology lessons, references, translations and word studies are unchanged from v87. All 285 theology lessons remain. Original fonts and sizes are preserved. English, Tagalog and Cebuano remain supported. Classic Dark uses the original palette; other themes change colours through a separate stylesheet. The only changes in `css/app.css` remove unused personal-note/bookmark styles.

## Static and offline operation

Open `index.html` directly, including from `file://`. No application install, build, backend, BAT launcher or mandatory dependency is required. All assets use relative paths, suitable for a GitHub Pages repository subdirectory. The optional launcher added during experimentation is removed.

Offline behavior is the original v87 behavior: when served over HTTPS, the service worker saves the application and Bible books after their first opening. Books not yet opened still require access to their files. Theme assets are included in the service-worker core cache. The cache and index asset versions both advance to v99 so existing installations discard experimental cached files. Direct local opening uses the adjacent data files without a server.

## Worktree and verification

Use the existing separate worktree at `C:\Projects\Bible-Encyclopedia-Worktrees\theme-and-prophecy-upgrade`. Keep the main checkout untouched. Push only the requested branch; owner approval is required before merging to main.

From this worktree:

```powershell
node --test tests/*.test.mjs
```

This runs the unchanged v87 tests and new scope/theme/removal checks. The preservation test compares runtime/content files with the approved commit.

Browser tooling is optional development tooling, never an application dependency. Install Playwright in an isolated tools folder or use CI. For local tests, set `PLAYWRIGHT_MODULE` to its `index.mjs` file URL if it is not installed in this worktree; set `BROWSER_CHANNEL=chrome` to use installed Chrome. Create an untouched detached v87 worktree and set `V87_ROOT` to that path. Set `VERIFY_OUTPUT` to a screenshots/results folder, then run:

```powershell
node tests/browser.mjs
node tests/performance.mjs
```

The browser test starts its own temporary local static server. It compares actual chart SVG geometry, names, endpoints, row heights, typography and controls with v87 at desktop, portrait-phone and landscape-phone sizes; checks selected connections, all five themes, saved preference, Back navigation, language switching, removal of personal controls, missing relative assets, direct local loading, blocked storage and warmed offline content. Offline testing registers the original worker explicitly on localhost; production automatic registration remains HTTPS-only as in v87.

The benchmark runs separately from screenshot verification, alternating three trials of v87 and the restored version at desktop and simulated slower-phone CPU settings. See [PERFORMANCE_RESULTS.md](PERFORMANCE_RESULTS.md) for actual results and limits.

CI repeats the original v87 tests in a detached worktree, current tests, browser comparison, screenshots and benchmark. It uploads a verification artifact. Full-screen View, Floating Teaching Toolbar, Automatic Presentation Mode, Gospel Chronology and Bible Reading Calendar remain unimplemented.
