# How to add something without making the app slow

The first page must open fast on weak phone internet.
Everything else loads after it, or when it is opened. Since v260 the Timeline, lessons, Bible reader, maps and Print
Studio sections are such parts too: each page waits only for its own (`LIGHT` and `NEEDS` in `js/main.js`).

## Where does the new thing go?

| You want to add | Edit | Then run | Speed |
|---|---|---|---|
| A theology lesson | `db/theology.txt`, `db/theology-list.txt` | `tools/build-data.py` | Safe. Loads later. |
| A Bible lesson | `db/lessons.txt` | `tools/build-data.py` | Safe. Loads later (group `lessons`). |
| A history event or prophecy | `db/history.csv`, `db/prophecies.txt` | `tools/build-data.py` | Watch the limit. Loads on the first page. |
| Text for each Bible book | One file per book, like `data/tsk/43.js` | | Safe. Loads when that book opens. |
| A new section with a lot of text | A new `data/` file, loaded later (steps below) | | Safe. |
| A small button or style | The nearest file in `js/` or `css/` | | Safe if small. |

Build command:

    python tools/build-data.py ../Bible-Doodle-Studio/scripture/bible.sqlite

## Add a big new section (more than about 20 KB)

Example: a section named `martyrs`.

1. Put the content in `data/martyrs.js`: `const MARTYRS = [...]`.
   Put its page code in `js/martyrs.js`: `function viewMartyrs(el) {...}`.
2. In `index.html`, add both lines inside `<template id="later">`, data first. Do not add them to the normal list.
3. In `js/core.js`, add a group to `LATER`:
   `martyrs: ['data/martyrs.js', 'js/martyrs.js']`
4. In `js/main.js`:
   - `ROUTES`: `martyrs: (el, p) => viewMartyrs(el, p)`. Keep the arrow, because the function is not loaded yet.
   - `NEEDS`: `martyrs: () => ['martyrs']`
   - `afterFirstPage`: load the group after theology, so it also works offline.
5. In `sw.js`, add `martyrs` to both name lists in `CORE`.
6. Code on the first page must not use `MARTYRS` directly. It does not exist until the group has loaded.

## Every change: 4 last steps

1. Raise the version number in `index.html` (every `?v=`) and `sw.js` (`be-v`). Same number in both.
   **If you forget this, phones keep the old version.**
2. Rebuild the offline file list:

       node tools/build-offline.mjs

3. Run the tests (see TESTING.md):

       node tests/run.mjs targeted

4. Open `index.html`, look at the timeline, and open the new part once.

## The speed limit

The limit is 340 KB, for everything a first visit downloads before the app can be used. Two tests hold it:

- `tests/startup-browser.mjs` opens the front page, Timeline, Prophecy, Teach and Print Studio in a real browser and counts
  every request, with fonts, style sheets and headers. This is the true figure.
- `tests/speed.test.mjs` only adds up the files named in `index.html`. It is quick, and it is not the whole download.

If one fails, it names the biggest files. Move something to "later". Do not raise the limit.

**The scripts of the start stand in the head, each with `defer`** (`index.html` and `fot-live.html`, v267). Do not move them back to the end
of the page. The page now has a security policy, and then Chrome asks for plain scripts one after another, each only when the one before
has arrived. On a weak signal the first visit took 6.7 s instead of 2.7 s, and on a very slow line 19 s instead of 8 s, with the same
number of KB, so the limit did not see it. `tests/network-lowend.mjs` now fails when they are not asked for together.

| To start, v259 → v260 (KB) | Front page | Timeline | Prophecy | Teach | Print Studio |
|---|---|---|---|---|---|
| Final v260 (2026-12-31), `node tests/startup-browser.mjs [folder] --report` | 484 → 324 | 418 → 286 | 418 → 286 | 421 → 261 | 578 → 282 |

| To start, v260 → v261 (KB) | Front page | Timeline | Prophecy | Teach | Print Studio |
|---|---|---|---|---|---|
| Final v261 (2026-12-31), the same command | 324 → 336 | 286 → 287 | 286 → 287 | 261 → 262 | 282 → 283 |

The 12 KB on the front page are the Daily Bible Reading card. v262 measures the same (336 to 337 KB). Only 3 to 4 KB are left under the limit: move something to "later" before anything is added there.

| To start, v262 → v263 (KB) | Front page | Timeline | Prophecy | Teach | Print Studio |
|---|---|---|---|---|---|
| v263 for review (2026-12-31), `node tests/startup-browser.mjs` | 337 → 298 | 287 → 288 | 287 → 288 | 262 → 223 | 283 → 244 |

The history data (`data/history.js`, 40 KB) is no longer in the first list: only the Timeline, Prophecy and the pages
that show their links load it. Those parts are asked for beside it (`rel=preload`), so no extra trip is added.

With the twelve tribes map (docs/twelve-tribes/) added to v263: the start is the same (front page 298 KB, Timeline and
Prophecy 288); a small release still downloads 54 and 48 KB, a major one 374 and 368 KB (2 / 14.3 s; broken halfway
387 KB, 36.3 s). Before release (2027-01-01) a finer measure of the prophecy lines made a tap on one take about
81 ms instead of 60 ms with the processor 6× slower. The map opens in 97, 198 and 315 ms with the processor at full speed, 4× and 6× slower, and uses about
10 MB of memory; its own two files are 14 KB compressed.

| v262 → v263 (2026-12-31), the middle one of three runs each, same computer | v262 | v263 |
|---|---|---|
| First visit until the Timeline is drawn, slow / very slow line | 2.7 s / 7.7 s | 2.7 s / 7.7 s |
| Leave a running Bible search on a slow line, open John 3 | 2.8 s | 2.8 s |
| Start, processor 4× / 6× slower | 575 / 896 ms | 659 / 954 ms |
| Bible chapter, 4× / 6× | 130 / 188 ms | 143 / 188 ms |
| Memory after opening / after a tour | 3 / 18 MB | 3 / 18 MB |
| Small release: KB, ready on a fast / very slow line | 53 and 48, 2 / 6.8 s | 53 and 48, 2 / 6.8 s |
| Major release: KB, ready on a fast / very slow line | 372 and 367, 2 / 14.4 s | 373 and 368, 2 / 14.3 s |
| Major release, very slow line broken halfway | 385 KB, 36.1 s | 386 KB, 36.1 s |

The processor figures swing by about 100 ms between runs of one version (v262 alone gave 538 to 642 ms at 4×), so no
difference is claimed. Without the preload the first Timeline visit took 3.2 s and 8.7 s; it was fixed before release.

| Old devices and weak lines, final v261, the middle one of three runs each (2026-12-31) | v260 | v261 |
|---|---|---|
| First visit until the Timeline is drawn, slow / very slow line | 2.7 s / 7.7 s | 2.7 s / 7.7 s |
| Leave a running Bible search on a slow line, open John 3 | 2.8 s | 2.8 s |
| Start, processor 4× / 6× slower | 689 / 1032 ms | 656 / 1051 ms |
| Bible chapter, 4× / 6× | 145 / 168 ms | 145 / 183 ms |
| Prophecy, 4× / 6× | 328 / 468 ms | 317 / 462 ms |
| Lessons, 4× / 6× | 162 / 278 ms | 156 / 270 ms |
| Memory after opening / after a tour | 3 / 18 MB | 3 / 18 MB |

Single runs of the same version differ by up to 200 ms on this computer, so these two versions are equally fast.

| Old devices and weak lines, final v260, `node tools/measure-lowend.mjs`, two runs each (2026-12-31) | v259 | v260 |
|---|---|---|
| First visit until the Timeline is drawn, slow / very slow line | 3.4 s / 10.5 s | 2.7 s / 7.7 s |
| Leave a running Bible search on a slow line, open John 3 | 3.3 s | 2.8 s |
| Start, processor 4× / 6× slower | 634 / 994 ms | 631 / 890 ms |
| Bible chapter, 4× / 6× | 154 / 210 ms | 130 / 154 ms |
| Prophecy, 4× / 6× | 283 / 418 ms | 289 / 428 ms |
| Lessons, 4× / 6× | 85 / 120 ms | 129 / 182 ms |
| Memory after opening / after a tour | 4 / 18 MB | 3 / 18 MB |

Lessons opens about 50 ms later the first time: its files are no longer read at the start of every visit. That is the price of the lighter
start. Compare only figures of the same day: the measuring computer was busier on 2026-12-30.

| Bible Drawings gallery, phone size, processor 4× slower (2026-12-30) | v259 | v260 |
|---|---|---|
| Open the gallery | 707 ms | 221 ms |
| Parts on the page | 6471 | 441 |
| Open one drawing (the Tabernacle) | 152 ms | 163 ms |
| Drawing files, compressed, loaded only when a drawing is opened | 32 KB | 61 KB |

| Bible chapter, from the tap to the words (2026-12-30) | v259 | v260 |
|---|---|---|
| Processor 4× slower: opened directly / from the Timeline | 577 / 389 ms | 403 / 296 ms |
| Slow line: opened directly / from the Timeline / after leaving a search | 5.9 / 4.0 / 4.3 s | 3.5 / 1.7 / 2.4 s |

The words come first now; notes, references and study links follow. `tests/bible-first-browser.mjs` guards this.

Print Studio: a handout takes 10 to 15 ms to make on a fast computer. Forty openings of all sections left about 3 MB and no
extra page parts (`tests/print-sections-browser.mjs`).

## Do not

- Do not put big content in the normal script list in `index.html`.
- Do not put pictures inside `js` or `data` files as long base64 text. Draw with SVG, or use a separate image file that loads when it is shown.
- Do not use `fetch()` for content. The app must also open by double-click.
- Do not load fonts or scripts from other websites.
- Do not do heavy work when a file loads. Do it when its page opens.

## Offline use

- `sw.js` saves the app itself (`CORE`) when a visitor first opens the site.
- The large library (the folders in `LIBRARY_DIRS` in `tools/build-offline.mjs`: Bibles, KJV+, Strong's, Webster, cross references, dictionary index) downloads by itself once the app is installed: when the browser confirms the installation, or when the installed app first opens (on iPhone, iPad and Safari on Mac only there, because the installed app has its own storage). A plain website visit downloads none of it; books are saved one by one as they are opened.
- One window downloads at a time and reports its progress; a window on screen takes over if the other is silent for 15 seconds (a frozen tab).
- **Check and repair offline content** under More → About reads every saved file again and fetches what is wrong.
- `offline-manifest.json` lists every file with its SHA-256. `js/offline.js` shows **Offline Ready** only after every file on it is saved and checked.
- A new library folder must be added to `LIBRARY_DIRS` and to `CONTENT` in `sw.js`. A test checks that every file under `css/`, `data/`, `icons/` and `js/` is on the list.
- `data/private/` is never listed and never saved.

## How updates reach a phone or computer

Nobody has to do anything. No refresh, no cache clearing, no reinstalling.

1. The app checks for a new version every time it opens, when you come back to it, when the internet returns, and every 30 minutes.
2. **The saved version opens at once and can be used.** The new one is downloaded beside it. A small bar says how far it is: “Updating Foundation of Truth — 45%. You can keep using it.” Nothing covers the page (since v260).
3. Only the files that changed are downloaded. `sw.js` copies the rest from the version already saved. Every file, copied or downloaded, is checked against `offline-manifest.json`; the new version can only open when all of them are right.
4. An interrupted update goes on where it stopped: each file that has arrived is kept.
5. If nobody has touched the page, the new version opens as soon as it is complete. **While the app is in use** it opens at the next page change, when the window is put away, or after two quiet minutes. The reader's place and the Back button are kept.
6. It never switches while you teach, show slides, print, play music or video, hold imported hymns or have a projector window open. It does not reload a page of Bible text or a lesson in front of the reader, or discard words typed on the Presentation desk.
7. A failed update leaves the last working version in place and is tried again (after 15 seconds, 1, 3 and 10 minutes, then at the next check).
8. The files of the earlier version are removed only when no window uses them.
9. After an update the app says “Foundation of Truth is up to date.”

The rules for “safe” are `reading()` and `presenting()` in `js/main.js`. A release always uses the rules of the version the device **already has**: devices on v238 or earlier take their first update under the old rules (it opens when the app is left idle at the top of a page, or is closed completely and opened again).

### How fast an update must be (permanent, owner 2026-12-30)

Measure every release before publishing, and compare with the last row here:

    node tools/measure-updates.mjs [folder of the version] --json file

It makes a small release (4 changed files) and a major one (17) and updates a real browser on a fast, slow (1.6 Mbit/s) and very
slow (0.4 Mbit/s) line, and on one that breaks halfway.

| Update (seconds until the new version is open / seconds the app could not be used) | v259 | v260 |
|---|---|---|
| Small, fast line | 6.5 / 6.1 | 2.1 / 1.1 |
| Small, slow line | 7.6 / 7.0 | 3.8 / 1.1 |
| Small, very slow line | 11.1 / 9.9 | 6.8 / 1.1 |
| Major, fast line | 6.2 / 5.9 | 2.0 / 1.1 |
| Major, slow line | 10.0 / 9.4 | 6.1 / 1.1 |
| Major, very slow line | 18.4 / 17.2 | 14.3 / 1.1 |
| Major, very slow line, connection lost halfway for 5 seconds | 85.9 / 12.9 | 36.2 / 1.1 |

| The same, measured again for v261 (2026-12-31) | v260 | v261 |
|---|---|---|
| Small, fast / slow / very slow line | 2.2 / 3.9 / 7.1, 1.1 not usable | 2.2 / 3.7 / 6.8, 1.1 to 1.2 not usable |
| Major, fast / slow / very slow line | 2.2 / 6.1 / 14.4, 1.1 not usable | 2.1 / 6.1 / 14.4, 1.1 to 1.2 not usable |
| Major, very slow line, connection lost halfway | 36.3 / 1.1 | 36.2 / 1.1 |

The download was already small and is the same: about 45 KB for the small release and 365 KB for the major one (the whole app
is 7.9 MB, or 60 MB with the library). What took the time was looking up each saved file (20 ms each, 160 times) and a screen that
covered the page. The 1.2 to 1.4 seconds are the app opening and the page being drawn again under the new version. The first update **from** v259 still shows that old screen, because the version on the device rules.

After a push to main, GitHub needs a minute or two, sometimes up to 10, before phones can see the update.
The Bible text, Strong's and dictionary files have no version number: `offline-manifest.json` finds the changed ones by their hash.

## Testing offline use

    node --test tests/offline.test.mjs
    node tests/offline-browser.mjs
    node tests/update-browser.mjs          # from the previous release on
    node tests/update-history-browser.mjs  # from every older release

The browser test needs Playwright and the `openssl` command, and opens real windows (on Linux without a screen, put `xvfb-run -a` before it).
It cannot test a real iPhone, Android phone, Mac or Windows PC: check those by hand before release.

## v265 (Revelation correction, on its review branch, not released; measured 2027-01-01)
- Start, every request counted: front page 298 KB of 340 (v264: 298), Timeline and Prophecy 289, Print Studio 245, Teach 224.
- `tools/measure-updates.mjs` (KB, then seconds until updated). Small release: fast 54 / 2.1, slow 48 / 3.9, very slow
  48 / 6.9. Major release: fast 375 / 2.1, slow 370 / 6.0, very slow 370 / 14.4, interrupted 388 / 36.3.
- The real v264 to v265 update is larger than these simulated releases: 24 files, about 692 KB compressed (worked out by
  compressing the changed files, not measured in a browser). Most of it is `data/theology.js` (265 KB) and
  `data/teaching-library.js` (137 KB): each is one file, so one changed topic sends all of it. Needs the owner's
  acceptance before release.
- Low-end and slow internet 2 of 2, stress 2 of 2. Memory and old-device page times were not measured separately.

## v267 (Administrator panel and hymnal, on its review branch, not released; measured 2027-01-02, v266 on the same computer and day)
- Start, every request counted: front page 300 KB of 340, Timeline and Prophecy 290, Print Studio 246, Teach 225. The panel and the locked
  hymnal are not part of it.
- First visit until the Timeline is drawn: weak signal 2,662 ms (v266: 2,662), very slow line 8,212 ms (v266: 7,741); 217 KB (v266: 215).
  Before the correction of the script places (“The speed limit”) it was 6,741 and 19,273 ms.
- Processor 4× slower, in ms, v267 (v266): start 850 (893), Prophecy 378 (434), Bible chapter 147 (178), Lessons 182 (215), search again 137 (129).
  6× slower: start 1,161 (1,171), Prophecy 558 (587), Bible chapter 165 (203), Lessons 356 (381), search again 289 (208). The last one
  was 218 in another run of v267 on the same day, so it varies. Memory: 3 MB after opening and 18 MB after a tour, both the same.
- `tools/measure-updates.mjs` (KB, then seconds until updated). Small release: fast 54 / 2.2, slow 48 / 3.8, very slow 48 / 6.8. Major
  release: fast 377 / 2.0, slow 371 / 6.1, very slow 371 / 14.4, interrupted 390 / 36.3. v266: 54 / 2.3, 48 / 3.8, 48 / 6.9; 375 / 2.1,
  370 / 6.3, 370 / 14.6, 388 / 36.3. The page is never unusable for longer than 1.2 s.
- These are simulated releases. The real v266 to v267 update also brings the files that v267 changed: see docs/v267/TEST-REPORT.md.
