# v263: Search, Timeline and usability

Asked for by the owner on 2026-12-31. Branch `claude/nifty-shannon-b6sl4j`, from v262 as published (`e6aa4be`).
**Not merged and not published.** It waits for the owner's testing and approval.

## What changed
1. **Lighter start.** The history events (`data/history.js`, 40 KB) load after the first page. Nothing was removed; the
   Timeline, lessons, Bible reader and search ask for them when they need them, and they also arrive quietly.
2. **Search results.** Every kind of result says its true total and how many are shown ("Showing 30 of 39 results").
   Show more adds the next page, Show fewer returns to the first, and Back keeps the list as it was. Lists start at 30;
   Bible verses still start at 150, as before.
3. **Timeline.**
   - A shortened event name now takes the free room up to the next label on its line. No new lines are made.
   - A name that is still shortened shows in full on hover, and on a tap as before.
   - The legend explains the `+3` groups and the `+4 ›` / `‹ 2 ›` arrows. The group popup works as before.
   - A new reader who follows a link to the Timeline sees "New here? Start at Home". It goes away for good when
     dismissed, or after Home has been opened.
4. **Tagalog and Cebuano on the Timeline.** Event names, part and box titles, Bible book names (Tagalog showed the
   English ones), controls, legend, popup headings and messages. The words are in `js/timeline-words.tl.js` and
   `.ceb.js`, loaded only with the Timeline in that language. Approved wording already in the app is reused.
   **The new wording is not yet checked by a native reader:** [TRANSLATIONS-FOR-REVIEW.md](TRANSLATIONS-FOR-REVIEW.md).
   Longer texts (event descriptions, essays, story popups) stay in English and say so.
5. **Home.** When "Continue where you stopped" is shown, it takes one line and the other two buttons share the next
   evenly. Phones already stacked the three and are unchanged. The banner is unchanged.

Not changed: biblical chronology, AD 33 (default) and AD 30, Daniel's Seventy Weeks, Scripture, doctrine, the Daily
Bible Reading and saved progress, the phone language list, artwork.

## A fault found and fixed on the way
`tools/public_release.py` did not accept a `js` file with a language in its name, so the public package would have been
built without the two new word files. `tests/test_fot_public_release.py` fails without the fix.

## Tests
- New: `tests/search-results-browser.mjs`, `tests/timeline-usability-browser.mjs`.
- `tests/approved-v263.json` records each changed piece of a locked file beside the v262 piece it replaced.
- Changed for the new loading order: `tests/app.test.mjs` calls `historyWords()` as the app does, and
  `tests/translations.test.mjs` lists the Timeline words.

Figures: SPEED.md.

### Found and fixed during checking
The first Timeline visit had become 0.5 to 1 s slower on a slow line: its files waited for the history data. They are now
requested together (test: `tests/timeline-usability-browser.mjs`).

### Intermittent test faults seen, all also found in v262
- `timeline-end-walk-browser`: it pressed Next before the book popups had arrived; the app says "Loading…" and then moves
  on. Proven the same in v262 by delaying that one file. The test now waits for it.
- `timeline-books-browser`: with four copies running at once it sometimes stops without an answer: once in eight runs on
  v262 and once in eight on v263. It also failed once in the v263 Full Regression (a popup did not open in 30 s) and
  passed when run alone. **Cause not found.**
- `ministry-stress` with `SEED=883108`: a picture did not appear within 60 s, on v263 and on v262. It passes with other
  seeds and passed when extra logging slowed it. **Cause not found.** v263 does not change the ministry.

- `fot-control-editor-browser`: timed out once in the second Full Regression (90 of 91 passed) while choosing the
  content language. It passed alone and 12 times four-to-six at once, on v263 and v262. **Not reproduced.**

The second Full Regression ran on the Search and Timeline work, before the twelve tribes map was added
(docs/twelve-tribes/).

### Final runs, with the twelve tribes map (commit da6b392d, 2026-12-31)
Full Regression 92 of 92, low-end 2 of 2, stress 2 of 2. The intermittent faults above did not appear in these runs;
their causes marked "not found" are still open.

### After the tribes map corrections (commit c0ae2382, 2026-12-31)
Full Regression **91 of 92**, low-end 2 of 2, stress 2 of 2, startup within the limit (front page 298 KB, Teach 223,
Print Studio 244, Timeline and Prophecy 288). The one failure: `timeline-books-browser` hung until the 15-minute limit,
the fault already listed above; it then passed 3 of 3 runs alone. **Its cause is still not found.** The map's own test
passed.

### The `timeline-books-browser` hang, investigated (2026-12-31 and 2027-01-01)
**Cause: Chromium stops drawing the page.** In Chromium's own trace of a stalled page a new picture of the Timeline was
waiting to be shown and never became ready (`has_pending_tree: true`, `pending_tree_is_ready_for_activation: false`),
so the page got no more animation frames. The test's wait for a still chart then never ended.

- The app's code kept working: timers ran, a tap opened the right popup. Blank pages in the same browser kept drawing.
  Bringing the page forward or resizing it did not restart it.
- It happened only under a heavy load (6 to 8 copies of the test at once; roughly 1 run in 20), in the headless shell,
  in new headless Chromium and once in 64 runs of a visible browser. It was already seen on the published v262.
- The two pictures of the first failure were of the two healthy languages: a stuck page cannot be photographed.
- A visible browser on a virtual screen first failed for another reason: the screen's own mouse pointer lay under the
  window. With the pointer outside the window those failures stopped.

**Judged a test reliability problem, not a fault in the app's code.** What is not proven: that the size of the Timeline
drawing plays no part, and that no real device under heavy load could meet it. It has not been seen outside these tests.

Changes, with no check removed and no limit raised: the test runs alone (`tests/test-areas.mjs`); a page that gets no
frame for 30 s fails with that message instead of hanging for 15 minutes; the failure helper lists any page it could not
photograph. With frames switched off on purpose the test failed in 32 s with the message. Alone it passed 30 of 30.

### Lines left out of the list where several meet (found 2027-01-01, also in published v262)
On a phone, a finger where four prophecy lines end together was given only two of them. The app measured each long curve
in at most 80 straight pieces, which cut a sharp bend short by up to 6 px. It showed on 1 January, when "Today" moved
to 2027 and shifted the chart. A close line is now measured again finely (`nearLine` in `js/timeline.js`). A tap on a
line takes about 81 ms instead of 60 ms with the processor slowed 6 times. Regression test:
`tests/timeline-v259-browser.mjs`, which keeps a 2027 clock and fails without the fix.

**Still open, not changed here:** with the year forced to 2028 or 2031 the same test fails on another tap (2028: a tap
beside the Millennium line gives a list without it; 2031: a tap beside the Babylon line opens the end panel). It does
the same without this fix.

### `language-browser` (2027-01-01)
Failed once in a Full Regression: the English verse seemed to change after trying other languages. The words had not
changed; the link number and ◆ mark had arrived between the two readings (the app adds them when their large file is
there). The test now waits for the marks before both readings. With the marks held back for 1.2 s, the old test fails
with the same message and the new one passes. The app is unchanged.

## Not checked
- No native-language review yet.
- No test on a real phone or an old computer: the low-end figures come from a slowed browser.
- A real phone, printer or projector on the live version.

## Published (2027-01-01)
The owner approved the map and the release. `main` was moved forward to `c5c26ba5` without squashing, and GitHub Pages
served `be-v263` about 75 s later. Final checks on that commit: Full Regression 92 of 92; low-end 2 of 2, stress 2 of 2
and updates 4 of 4 on the same app code; front page 298 KB of 340.

Live check, with a browser profile that had been set up on the live v262 before publishing: it was opened again and
moved to v263 by itself; the church details, print settings and presets, both schedules, theme, language, reading
progress and a media file were unchanged; 428 offline files; with the network off, the Timeline, a Bible chapter, Study,
Print Studio and the Twelve Tribes map opened, with no page error.

Accepted by the owner for this release: the tribal boundaries are approximate, and the new Tagalog and Cebuano wording
still needs a native reader.
