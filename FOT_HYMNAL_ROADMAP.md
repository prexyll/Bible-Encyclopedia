# FOT Hymnal — implementation roadmap and source intake

## Status
First isolated metadata/rights validation module and tests added on the v132 review branch. No hymnal lyrics imported, no source file provided, no SQLite migration applied, no production UI, and no main merge.

## Source intake
For the owner's existing Cebuano/Bisaya hymnal, request the original file (PDF, DOCX, spreadsheet, text or scanned book). Inspect its title page, publisher, translators, copyright notices and permission terms before importing any lyrics. Preserve the owner's exact hymn numbering and stanza/chorus order. Do not assume the source is public domain merely because the underlying English song is old.

For English, verify text, tune, arrangement and recording separately. Public-domain lyrics can be included when verified for the intended publication jurisdiction. Unverified titles and metadata may be staged without lyrics. Licensed lyrics must not be distributed in a public GitHub Pages build unless the license expressly permits it.

## Data model
Each hymn has stable language + number, title, author, composer, source, rights status, optional permission note, ordered verses and optional chorus. Later schema migrations should add edition/book identifiers, distinct text/tune/arrangement rights, Scripture references, categories, cross-language hymn associations and stable source anchors. The first module is only a contract, not authoritative storage.

## UI roadmap
1. Search by title, number, language, Scripture and category.
2. Show all verses and choruses with correct ordering and typography.
3. Project individual verses/choruses using the shared Presentation/Teaching engines, preserving 24–64 pt text control and navigation.
4. Support offline portable exports only for content cleared for redistribution.
5. Add saved service schedules and dual-screen preview/Go Live later, with user-owned data separate from public content.

## Performance and safety
Keep hymnal data deferred/lazy, preferably per book or chunk, to retain the 340 KiB initial page limit. Preserve file:// operation and the live site's v131 functionality. Run full Node, SQLite parity and browser regressions before owner review. No copyrighted music playback implementation without rights clearance.
