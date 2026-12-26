# How to add something without making the app slow

The first page (the timeline) must open fast on weak phone internet.
Everything else can load after it, or when it is opened.

## Where does the new thing go?

| You want to add | Edit | Then run | Speed |
|---|---|---|---|
| A theology lesson | `db/theology.txt`, `db/theology-list.txt` | `tools/build-data.py` | Safe. Loads later. |
| A Bible lesson | `db/lessons.txt` | `tools/build-data.py` | Watch the limit. Loads on the first page. |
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

`tests/speed.test.mjs` adds up what the first page downloads. The limit is 340 KB.
If it fails, it names the biggest files. Move something to "later". Do not raise the limit.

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

1. The app opens from its saved copy, so it does not wait for the internet.
2. It checks for a new version when it opens, when you come back to it, and every 30 minutes.
3. It downloads the new version in the background. The old one stays complete and in use. A reader with the offline library also gets the changed library files first.
4. It then switches and refreshes itself on the same page. It never switches while you teach, show slides, hold imported hymns or have a projector window open, and it waits while you type or read. Closing the app completely also opens the new version next time.

After a push to main, GitHub needs a minute or two, sometimes up to 10, before phones can see the update.
The Bible text, Strong's and dictionary files have no version number: `offline-manifest.json` finds the changed ones by their hash.

## Testing offline use

    node --test tests/offline.test.mjs
    node tests/offline-browser.mjs

The browser test needs Playwright and the `openssl` command, and opens real windows (on Linux without a screen, put `xvfb-run -a` before it).
It cannot test a real iPhone, Android phone, Mac or Windows PC: check those by hand before release.
