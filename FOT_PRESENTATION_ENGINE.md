# Foundation of Truth — shared presentation engine (increment 5, v130)

## Scope

The approved v129 lesson renderer and SQLite review candidate remain intact. Existing Bible lessons, theology lessons and Gospel Harmony events use a common slide model in js/presentation.js. The original source adapters preserve their order, captions and existing presentation UI. No database records, themes, CSS, artwork, routes or lesson content are changed.

- One presentation model creates heading, text, Scripture and notice slides.
- Scripture uses the existing Bible loader and complete passage limit (10,000 verses), batching complete verses at the existing 420-character target; a long individual verse is not truncated.
- Translation changes use stable source-occurrence identifiers and inclusive verse coordinates to retain the current verse after repagination, including repeated references. Retain the anchor across translation switches until navigation.
- A single controller owns slide navigation, autoplay, translation rebuild, Bible detours and session return. Obsolete asynchronous builds cannot replace a newer deck; navigation actions are disabled while preparing.
- Presentation remains desktop-only, in-memory and compatible with direct index.html opening. No runtime SQLite/Python/server requirement. Update both browser cache versions to v130.

## Review gates

Run node --test tests/*.test.mjs and the existing SQLite audit/master/export/parity workflow. The generated browser app also runs presentation-engine.test.mjs. Chromium tests cover lesson, theology and Gospel routes, all three translations, exact Bible detour/return, async translation ordering and phone compatibility, for source and generated app. New screenshots are captured for owner review.

## Boundaries

This is a refactor of the existing text-and-Scripture preview, not a general slide editor. Existing lesson tables, artwork and timeline presentation remain in their original views. Hymnal, service schedules, rich slide design, video/YouTube, PowerPoint handling, dual screens, database authoring and Windows installation/updating remain future increments. Review branch only; owner local approval is required before main merge or deployment.

## On a phone (v260)

A phone has no second window. It shows the slides itself, and its own screen mirroring puts them on the TV or projector. The app has no
casting server and no pairing.

- **Where:** the **⛶ Present full screen** button under the title of a Bible chapter, hymn, lesson, drawing, chart or map; and **Present on this device** in the
  Presentation Control Center, which goes on through the whole schedule. Computers keep Teaching Mode and the Live window there.
- **Use:** a Bible chapter begins at the verse you looked up. Swipe to move, tap to show or hide the buttons (exit, previous, next, smaller, larger, black). A clicker or keyboard works too.
  At the end of a chapter the next chapter follows.
- **Languages:** verses are shown in the reader's own Bible. Nobody reads the slides before they are shown, so a machine translation is never used
  here: words that are not translated stay English, the first message says so, and the slide number says "English".
- **Screen:** full screen and sideways where the browser allows it. An iPhone does not allow it for a page: there the slide covers the whole
  page, and the app opened from the Home Screen has no browser bars. The screen stays on where the phone supports it.
- **Leaving:** Exit or the phone's Back returns to the same place on the page. An update never reloads the page while slides are shown.
- **Code:** `js/phone-show.js` and `css/phone-show.css`, on the same slides and Live state as the Control Center (`js/fot-slides.js`,
  `js/fot-show.js`). Loaded only when asked for. Test: `tests/phone-show-browser.mjs`.
- **Not checked yet:** a real phone, TV or projector.
