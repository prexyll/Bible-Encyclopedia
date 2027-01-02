# Testing

Five levels, one command each, run from the project folder.

| Level | When | Command |
|---|---|---|
| **Quick Check** | Routine development, after small edits | `node tests/run.mjs quick` |
| **Targeted Check** | A feature was changed and is ready for review | `node tests/run.mjs targeted` |
| **Full Regression** | Before a major release | `node tests/run.mjs full` |
| **Low-End Device and Slow Network** | Before any release, and after a change to loading, animation or updates | `node tests/run.mjs lowend` |
| **Stress Test** | Before any release, and after a change to page switching or background work | `node tests/run.mjs stress` |

Quick, Targeted and Full run the JavaScript unit tests and the Python database tests first, then browser tests, four at a
time. The low-end and stress tests slow the computer on purpose, so they run one at a time and are not part of Full.
The two speed tests (`performance`, `teaching-performance`) always run alone, so other tests cannot spoil their timings.
So do the two update tests, which are long: beside other tests on Windows, `update-browser` passed the 15-minute limit
(v242, 2026-12-27). Run alone there it had taken 799 s; in v241's Full Regression, 871 s.

- `update-browser`, part of `targeted updates`, before every release: from the previous release, then the releases after
  it, failed and slow updates, and everything that must not be interrupted.
- `update-history-browser`, part of Full Regression or `targeted history`: every older release, and the installed app
  from v238, update to this one; that app then goes on through the later releases. Run it too after a change to `sw.js`, `js/offline.js` or how the app updates.

- **Quick** adds three broad browser tests: lessons, Bible reading and Print Studio. It does not check every feature.
- **Targeted** looks at what changed since `origin/main` and runs the tests of those features. A change to a shared file
  (`index.html`, `js/core.js`, `css/app.css` and the like), or to a file that belongs to no listed feature, runs
  everything. A change of version number alone is ignored.
- **Full** runs every test.

## Low-end devices and slow internet

`node tests/run.mjs lowend` runs every `tests/*-lowend.mjs`:

- `devices-lowend`: every page with the processor 4× and 6× slower, and again with the JavaScript memory capped at
  128 MB while all three Bibles are searched. No crash, no reload, no blank page, no page over 30 seconds.
- `network-lowend`: a server that imitates a weak connection (`tests/slow-network-support.mjs`). Something shows at once;
  a search that is left stops asking for books; failed books and files are reported and can be retried; offline and back
  again works; a file that never arrives blocks nothing.

Updates over a bad connection, a failed update and offline use are in `update-browser` and `offline-browser`.
The start download with every request counted is `startup-browser`. Before a release also run `node tools/measure-updates.mjs`
(small and major update, on fast, slow, very slow and interrupted lines) and compare with the tables in SPEED.md.

To measure speed, downloads and memory, before and after a change:

    node tools/measure-lowend.mjs <app folder>

Compare two runs on the same computer. These are a slowed-down desktop computer and an imitated network, not a real
phone: before a release that claims to be faster or lighter, also try it on a real older phone.

## Stress test

`node tests/run.mjs stress` makes hundreds of quick, overlapping moves in two windows on a slowed processor. It prints a
seed; `SEED=<number>` repeats the same run and `STEPS=<number>` makes it longer (bash: `SEED=5 node tests/run.mjs stress`;
PowerShell: `$env:SEED=5; node tests/run.mjs stress`). On a failure it prints the last moves.

`ministry-stress` does this for the ministry alone, in one to two minutes: lessons, activities, class slides, quizzes, languages,
printing and saving for offline use, mixed at random in two windows with 128 MB for JavaScript, a slow processor, a weak connection
that is cut, and pictures that do not arrive. At the end every picture opened must be whole, the memory must not have grown, every
download is finished and compared with its list, and lessons, slides and an activity must open without internet. For it alone:
`node tests/run.mjs only ministry-stress`. It needs `openssl`.

## When a test fails

The runner keeps a folder for each failure in `work/test-results/failures/`, named by date, time and test. A later run
does not write over it. In it:

- `output.log` - everything the test said;
- `at-failure/page-log.txt` - uncaught errors and console errors and warnings from the pages;
- `at-failure/` - pictures of the pages that were open when it stopped (the last eight), with `pages.txt`;
- `test-screenshots/` - the pictures the test itself had taken.

This is what catches a failure that happens only now and then. A test stopped by the 15-minute limit has no
`at-failure` picture of the page it was stuck on. The two speed tests are photographed only if they crash, so that taking
pictures does not add to their times.

## On Windows

Install once: [Node.js](https://nodejs.org) 22 or newer, Python 3, Git for Windows and Google Chrome. Clone with full
history (the usual `git clone` does). Then, in the repository folder, once:

    npm install --no-save playwright
    npx playwright install chromium
    python -m pip install pypdf pillow numpy

If your copy of the repository was made before 2026-12-26, clone it again: an older copy may have Windows line endings,
and two database tests compare exact bytes. After that the commands are the same as above, for example `node tests/run.mjs quick`. If PowerShell refuses to run
`npm` or `npx`, use Command Prompt. The offline and update tests need `openssl`, which comes with Git for Windows; the
runner finds it. GitHub can also run all three levels on Windows: Actions, "Tests on Windows", "Run workflow".

## How long it takes

Measured on 2026-12-26 on a 4-core Linux computer. A slower computer takes longer.

| Run | Time |
|---|---|
| Before: 42 browser tests one at a time (unit and database tests not counted) | 34 min 53 s |
| Full Regression, first run (46 of 47 passed; see PLAN.md) | 9 min 17 s |
| Full Regression, second run (47 of 47 passed) | 8 min 45 s |
| Quick Check | 1 min 26 s |
| Targeted Check, Print Studio | 2 min 30 s |
| Targeted Check, Hymnal | 54 s |
| GitHub's Windows machine: Quick / Targeted `updates` / Full | 4 min 28 s / 13 min 35 s / 20 min 52 s |
| v241 (2026-12-27), Linux: Full Regression (56 of 56) / Targeted `updates` | 11 min 7 s / 6 min 57 s |
| v241, GitHub's Windows machine: Quick / Targeted `updates` / Full | 4 min 35 s / 14 min 37 s / 22 min 46 s |
| Update tests separated (2026-12-27), Linux: `update-browser` / `update-history-browser` | 344 s / 115 s |
| The same, GitHub's Windows machine | 630 s / 208 s |

## Other choices

    node tests/run.mjs targeted print            one feature by name (print, hymnal, presentation, timeline,
                                                 bible, lessons, map, calendar, updates, teaching)
    node tests/run.mjs only print-studio-browser one or more tests by name
    node tests/run.mjs targeted --list           say what would run, and run nothing
    node tests/run.mjs full --jobs 2             fewer at a time, for a slower computer (1 to 4)
    node tests/run.mjs targeted --since HEAD~3   compare with another point in the history

Results and one log per test are written to `work/test-results/` (not kept in git). The command ends with an error when
any test fails or takes more than 15 minutes, and prints how to run the failed ones again.

## What the computer needs

- Node 22 or newer, Python 3 with the `pypdf`, `pillow` and `numpy` packages, and Git with the full history (some tests take an older copy of the app from it).
- Playwright for Node (`npm.cmd install --no-save playwright` on Windows, `npm install --no-save playwright` elsewhere),
  or `PLAYWRIGHT_MODULE` set to its `index.mjs`. Google Chrome for the tests that drive it directly.
- On Linux without a screen, `xvfb-run`; the runner uses it by itself.

The runner has been run on Linux only. It is written to work on Windows too, but that has not been tried.

## What every test must do (owner requirements, 2026-12-27)

1. Try normal and slow conditions when timing can matter.
2. Move between pages quickly, without waiting for one to finish.
3. Leave pages while animations, searches, loading or other background work is still running.
4. Try things that happen at the same time: two searches, two windows, an update during use.
5. Fail on any uncaught JavaScript error or unhandled promise rejection. `tests/error-guard.mjs` does this for every
   browser test; an error a test causes on purpose is named with `expectPageError(/.../)`.
6. Never ignore a failed click, key press or wait. A unit test refuses `.click().catch(...)` and `?.click()`.
7. Prove the action happened: check its effect, not only that no error appeared.
8. Where the network matters, try slow internet, failed downloads and going offline and back.
9. Work on Windows and Linux.
10. Leave screenshots and logs when failing (the runner does this).
11. Every confirmed bug gets a test that fails on the old code and passes on the fix. Choose the timing in the test
    (hold the files back, or act when the chart is seen to move); do not hope that a slow computer finds it.
12. Keep the five levels above.

Why the faults of December 2026 slipped through: the tests waited for each page to finish before moving on, ran on a fast
computer where files arrive in milliseconds, had no case for a failure between two update steps, and six of them did not
listen for page errors at all. The faults showed only now and then on a slow Windows machine.

## Rules

- A new browser test is named `tests/<name>-browser.mjs` and listed under its feature in `tests/test-areas.mjs`.
  A unit test fails if it is not listed.
- A test that fails is not switched off, and its checks are not loosened, to get a release out. Find out whether the
  app or the test is wrong, and ask the owner before changing what the app does.
- A test that passes alone but fails beside others still has a fault; find it.
- Do not let a test ignore an error from a click or a wait (`.catch(() => {})`). One such line hid for a long time
  that the prophecy lines test never zoomed, and cost 7 minutes on every run.
- `APPROVED` in `tests/browser-support.mjs` names the release that the Timeline and phone layout are compared with.
  Move it only when the owner approves a changed chart or layout.
