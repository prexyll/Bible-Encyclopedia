# v266: Tribulation chart readable from a distance (for the owner's review; not merged, not published)

Asked for by the owner on 2027-01-01. Branch `claude/v266-chart-readability`, from v265 as published (`ec023e54`), with the work of
`claude/revelation-v265-final` (`aa22c2a1`).

## What a person sees
- **The whole chart (Bible Drawing 71, slides, print):** no letter under 16 in a picture 960 wide (was 14). Seal names stay inside their
  arcs, the Bisaya heading stays in its box, a reference is never divided, and the words of the middle stand beside their line. Series
  names are white on a darker shade of their colour. The small arrow "← 7" beside Seven Seals is gone.
- **Printed pages of the seals, trumpets and vials:** larger words, headings and references in the text colour.
- **The slides with two judgments (v265):** the same size; only the colours of numbers and references are darker.

The chronology, the words and the references are those approved for v265: `data/tribulation.js` and all other data are unchanged, and so
are the Daily Bible Reading files.

## Tests corrected
- `timeline-leave-browser` pressed the right arrow before it was drawn. It now requires the arrow to appear, then presses it.
- **The freeze of `fot-library-browser`** was in the small web server of the tests, not in the app. Chrome opens connections ahead of
  time and may ask for nothing on them; Node then waits for ever when the server closes. Caught 5 times in 120 repeats of the offline part, each
  time at the closing of the server and with such a connection open. The server now ends connections on which nothing was asked; no check in a
  test was changed. `tests/test-server.test.mjs` fails with the old server. (An earlier note said the freeze came before the
  offline part. That was wrong: the runner takes its pictures when a page closes.)

## Seen and left alone
- Crossword on a small phone: docs/known-defects/crossword-small-phone.md.
- Presentation desk, slides in another language: the app waits for Chrome's own translator (`js/fot-translate.js`) without a time limit. In
  the test browser, which cannot download the translator's language files, a Bisaya lesson was then never ready. Not checked in an ordinary Chrome.

## Checks (on `5525d1a9`, 2027-01-01, 2-core Linux)
- Full Regression 94 of 94 (343 unit tests, the database tests, offline use, and updates from every older release on the list, v265 included).
- Low-end devices and slow internet 2 of 2, stress 2 of 2. Front page 298 KB of 340 (v265: 298).
- `tools/measure-updates.mjs`: small release 54 KB, ready after 2.3 s (fast line) and 7.3 s (very slow); major 375 KB, 2.2 and 14.6 s;
  interrupted 388 KB, 36.4 s. v265 measured the same day: 54 KB, 2.5 and 7.2 s; 375 KB, 2.1 and 14.6 s; 388 KB, 36.3 s.
- The real update v265 to v266, one device with 21 saved settings (reading progress with an earlier year, church details, print settings,
  schedules, translations, ministry progress, theme, language) and two media files: it updated by itself, every one was unchanged, and
  the only new entry was the app's own note of the update (`fot-switches`). Afterwards it opened offline, with Drawing 71.
- Not tried: a real projector, phone, iPhone or Windows computer.
