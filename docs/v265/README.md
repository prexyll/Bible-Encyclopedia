# v265: Revelation chronology correction (published 2027-01-01)

Approved by the owner on 2027-01-01. `main` was moved forward to the verified commit `ec023e54`, with nothing added.
Details: docs/revelation-chronology/AUDIT.md.

## Checks before release
Full Regression 93 of 94 (the one failure is below, accepted by the owner), low-end devices 2 of 2, stress 2 of 2,
updates and offline 4 of 4. Every start page within 340 KB (front page 298 KB).

## Live checks after release
Chromium in the build container, with a browser profile made on live v264 beforehand.
- It updated to v265 by itself on the first opening; nothing was pressed.
- Of everything stored, only the app's own `fot-offline-ready` changed (264 to 265): reading record, schedule and named
  schedules, church details, print settings, language, theme, background and the media store are unchanged.
- The offline library (61 MB) was complete afterwards. Offline: Bible chapters, Drawing 71 and the saved schedules open.
- The published files compared (manifest, index, service worker, Tribulation, Presentation, reading files) match `ec023e54`.
- Not checked: a real phone, Windows or iPhone.

## Known defect, for a separate fix: Crossword too tall on a small phone
- Children's Ministry, Crossword, 360x640: in some puzzles the game scrolls by 2 to 13 px and the Check button is cut.
- Also in v264 (there: 27 of 200 puzzles). Words are chosen at random, so it does not happen every time.
- Test: `tests/ministry-games-browser.mjs` ("small phone ... crossword, open: the game scrolls"). It is not disabled
  or weakened. It fails only sometimes, and stays so until the crossword is fixed.

## Left for later
- Native Tagalog and Bisaya review of the new wording.
- Some lesson, theology and prophecy text, and the title of Drawing 71, are English only.
- On a 720p projector the labels of the whole chart are small; the judgment slides are large.
