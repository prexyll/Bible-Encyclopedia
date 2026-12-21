# FOT shared teaching navigation — increment 3 review

This increment follows the SQLite master export parity check. Both unchanged
v127 and its generated app failed the same exact-position Back browser check:
expected 1234, actual 1341 (same lesson and scale). The full browser suite
remains a release gate; no content changes, identity redesign, presentation
features, migration or main merge are included here.

- Shared Teaching route state is captured at navigation intent / first route
  request, not only after deferred resources finish loading.
- The Teaching engine owns scroll restoration while active. Browser automatic
  scroll anchoring is disabled for the teaching viewport, and layout-triggered
  scroll events no longer cancel the bounded restore. Teacher pointer, wheel
  and keyboard input still interrupt restoration; normal browsing is unaffected.
- Existing parked lesson DOM, extensions, zoom, reading modes and origin
  handling are retained.
- The browser test retains exact position assertions and logs route/scroll
  transitions if the first Back assertion fails. It now exercises the approved
  full-screen information-panel navigation via the toolbar (the old Open in
  Bible button is intentionally hidden in this mode) and derives the current
  service-worker cache name rather than hard-coding v100.
- Cache and asset version v128 are coordinated. The separate generated app and
  existing source must both pass the full regression gate. Browser verification
  subsequently passed for both apps (desktop/laptop, exact restoration, file://,
  offline and cache upgrade) at 29a7dc3818052c95eeba820bf42fe9dbf89f244c:
  https://github.com/prexyll/Bible-Encyclopedia/actions/runs/50733712356.
  12/12 Python, 57/57 source and 52/52 generated Node tests; 441 assets matched.
  Do not merge or deploy before owner approval.

Owner local testing and explicit approval are still required. No Windows EXE,
hymnal, dual-screen service planner, or authored/edited content shipped.
