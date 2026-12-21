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

## Every change: 3 last steps

1. Raise the version number in `index.html` (every `?v=`) and `sw.js` (`be-v`). Same number in both.
   **If you forget this, phones keep the old version.**
2. Run the tests:

       node --test tests/*.test.mjs

3. Open `index.html`, look at the timeline, and open the new part once.

## The speed limit

`tests/speed.test.mjs` adds up what the first page downloads. The limit is 340 KB.
If it fails, it names the biggest files. Move something to "later". Do not raise the limit.

## Do not

- Do not put big content in the normal script list in `index.html`.
- Do not put pictures inside `js` or `data` files as long base64 text. Draw with SVG, or use a separate image file that loads when it is shown.
- Do not use `fetch()` for content. The app must also open by double-click.
- Do not load fonts or scripts from other websites.
- Do not do heavy work when a file loads. Do it when its page opens.

## How updates reach a phone or computer

1. The app opens from its saved copy, so it does not wait for the internet.
2. It checks for a new version when it opens, when you come back to it, and every 30 minutes.
3. It downloads the new version in the background, then refreshes itself on the same page.
4. It does not refresh while you teach, show slides, type, or read. It waits until you open another page or leave the app.

After a push to main, GitHub needs a minute or two, sometimes up to 10, before phones can see the update.
The Bible text, Strong's and dictionary files have no version number. The saved copy shows first and refreshes for the next time.
