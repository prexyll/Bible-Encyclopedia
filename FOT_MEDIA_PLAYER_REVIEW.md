# FOT v132 media player — review record

## Verified
GitHub Actions workflow `FOT v132 media review` completed successfully at commit `25cf4fc91e20b6b0396b3ff522c2dfa1c8effe04`. It runs the full Node regression suite, startup asset budget and isolated media tests.

## Architecture
The preview page `media-review.html` loads `js/fot-media.js` and `js/fot-media-player.js` only when opened. `index.html` does not load the media player or catalog. Local video/audio use native controls and preload=none; the YouTube embed uses the allowlisted privacy-enhanced host. Closing a viewer disposes its playback source. Media records are validated by `js/fot-media-catalog.js`.

## Important boundaries
The separate SQLite schema file `tools/fot_media_schema_proposal.sql` is a proposal, not a migration. There is no persisted catalog, no media file import/export, no media player in lessons, no live projection, and no church service schedule integration. Do not call these complete.

## Next implementation gate
1. Test the preview on Windows using `media-review.html` and a permitted local media file.
2. Test YouTube under the actual browser's file:// restrictions; YouTube embedding may be blocked by provider or browser policy.
3. Run browser screenshots and inspect layout at desktop and mobile widths.
4. Add a reviewed schema-v3 migration to a separate SQLite candidate with round-trip/export tests before exposing catalog records.
5. Integrate media with the shared presentation engine only after the above review, without increasing the 340 KiB initial startup budget.
6. Obtain explicit owner approval before any merge to main.
