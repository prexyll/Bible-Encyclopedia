# English Hymnal — verified source intake (2026-12-21)

The English Hymnal is a separate collection from the owner's 254 Cebuano hymns. Do not equate hymn numbers across languages. English hymns must feed the existing FOT Hymnal and shared Presentation Engine; do not create a second projector controller.

## Public-domain source candidates (US rights statements, not blanket worldwide permission)

1. Isaac Watts, *Hymns and Spiritual Songs*, Project Gutenberg #13341: https://www.gutenberg.org/ebooks/13341 — public domain in the United States; original hymn text source, not a modern arrangement.
2. Edmund S. Lorenz, *The Otterbein Hymnal*, Project Gutenberg #16455: https://www.gutenberg.org/ebooks/16455 — public domain in the United States; historical anthology, check individual attributions and doctrinal suitability.
3. Alexander Campbell (compiler), *The Christian Hymn Book*, Project Gutenberg #46041: https://www.gutenberg.org/ebooks/46041 — public domain in the United States; historical anthology, not a doctrinal endorsement.
4. Hymnary rights guidance: https://hymnary.org/copyright — each text, tune and arrangement may have different rights.
5. UMC 2026 guidance: https://www.umc.org/content/ask-the-umc-how-can-i-identify-public-domain-hymns — US works published in 1930 or earlier generally public domain, excluding later arrangements.

## Import requirements

- Extract the actual original text from each source and verify stanza boundaries, refrain placement, title, author, publication, and provenance. Do not fabricate lyrics from titles.
- Preserve each source's numbering in source metadata, and assign separate FOT English catalog IDs. Distinguish original numbering from provisional UI numbers.
- Mark rights as `unreviewed` until the particular text and publication jurisdiction have been checked. Do not automatically include a hymn simply because it appears in a historical anthology.
- Review doctrinal suitability under FOT Fundamental Baptist guidelines; anthology source denomination does not imply approval.
- Keep source and rights evidence per record. No music audio or arrangements are included without separate clearance.
- Import into a separate SQLite v3 candidate, verify round-trip and export parity, then test Hymnal search, stanza/chorus navigation, and shared presentation slides.
- Do not merge into main or publish unreviewed lyrics.

## Status (2026-12-22, v177)

292 public-domain English hymns are in the SQLite master (schema v23) and exported to `data/fot-english-hymns.js`.

- Sources used: Open Hymnal Project edition 2014.06 (openhymnal.org) and The Otterbein Hymnal (Project Gutenberg #16455). Watts #13341 and Campbell #46041 were not imported.
- Each record has its number, title, author, year, parts, singing order, category, KJV references, source, rights note and text check.
- Text check: only 7 openings are confirmed in both sources. All other texts rest on one source.
- Rights: texts are public domain, mostly on US rules (1930 or earlier). No music or arrangements are included. Other countries are not separately checked.
- Doctrine: screened by keyword and a manual look. The owner's review is still needed. Look first at E-hymns that call the church Zion, including "Marching to Zion".
- KJV references marked "FOT editor" were chosen for this app and need the owner's review.

Rebuild: `tools/fot_import_english_hymns.py` (parser), `tools/fot_updates.py` step 23, then `tools/fot_master.py export`.

## Presenting and testing (v177)

- Control Center: `#/control`. Selecting content changes Preview only. Go Live and the Live controls change the projector.
- Languages: Scripture switches between KJV, Ang Dating Biblia and Bugna. Other text uses the app's own dictionary, then your saved translation, then the browser's translator if it has one. Otherwise it says no translation is available. Hymns are never translated.
- Tests: `node --test tests/*.test.mjs`, `python -m unittest discover -s tests -p "test_*.py"`, `node tests/fot-presentation-browser.mjs` (needs Chrome).
- Outdated: `tests/fot-control-editor-browser.mjs`, `fot-control-live-browser.mjs`, `fot-hymnal-browser.mjs` and `fot-hymnal-hosted-browser.mjs` (and the workflows that run them) look for the old screens. `tests/fot-presentation-browser.mjs` covers the new ones.
