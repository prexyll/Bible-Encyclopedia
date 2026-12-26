# Testing

Three levels, one command each, run from the project folder.

| Level | When | Command |
|---|---|---|
| **Quick Check** | Routine development, after small edits | `node tests/run.mjs quick` |
| **Targeted Check** | A feature was changed and is ready for review | `node tests/run.mjs targeted` |
| **Full Regression** | Before a major release | `node tests/run.mjs full` |

Every level runs the JavaScript unit tests and the Python database tests first, then browser tests, four at a time.
The two speed tests (`performance`, `teaching-performance`) always run alone, so other tests cannot spoil their timings.

- **Quick** adds three broad browser tests: lessons, Bible reading and Print Studio. It does not check every feature.
- **Targeted** looks at what changed since `origin/main` and runs the tests of those features. A change to a shared file
  (`index.html`, `js/core.js`, `css/app.css` and the like), or to a file that belongs to no listed feature, runs
  everything. A change of version number alone is ignored.
- **Full** runs every test.

## When a test fails

The runner keeps a folder for each failure in `work/test-results/failures/`, named by date, time and test. A later run
does not write over it. In it:

- `output.log` - everything the test said;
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
    python -m pip install pypdf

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

- Node 22 or newer, Python 3 with the `pypdf` package, and Git with the full history (some tests take an older copy of the app from it).
- Playwright for Node (`npm.cmd install --no-save playwright` on Windows, `npm install --no-save playwright` elsewhere),
  or `PLAYWRIGHT_MODULE` set to its `index.mjs`. Google Chrome for the tests that drive it directly.
- On Linux without a screen, `xvfb-run`; the runner uses it by itself.

The runner has been run on Linux only. It is written to work on Windows too, but that has not been tried.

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
