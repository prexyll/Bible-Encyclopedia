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
