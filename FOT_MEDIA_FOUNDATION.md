# FOT v131 — Media foundation review

Status: first implementation increment, review branch only. Not merged or deployed.

## Added
- `js/fot-media.js`: side-effect-free classic-script catalog adapter validating media IDs, titles, media types and local relative paths under `media/`.
- Validates YouTube URLs using exact allowlisted HTTPS hosts and 11-character video IDs; generates privacy-enhanced embed URLs.
- `tests/fot-media.test.mjs`: Node tests for valid records, unsafe paths, unsupported formats, YouTube host spoofing and malformed metadata.

## Not yet implemented
No SQLite schema migration, media library UI, file picker, actual video/audio player, service schedules, offline media packaging, or presentation integration. Do not imply that catalog records are persisted. The adapter is intentionally not loaded by index.html until integration is reviewed.

## Next review gates
Run `node --test tests/fot-media.test.mjs`, then `node --test tests/*.test.mjs`. Inspect compatibility with the SQLite schema and static export before wiring it into the presentation engine. Any JS/CSS/runtime integration must bump both index.html and sw.js cache versions. Preserve file:// support, offline reading, the 340 KiB startup budget and existing KJV/lesson behavior.

## Security and rights
Never auto-download YouTube media. Browser/provider restrictions apply. Local paths are relative references only; validation does not establish that a file exists or that publication rights are granted.
