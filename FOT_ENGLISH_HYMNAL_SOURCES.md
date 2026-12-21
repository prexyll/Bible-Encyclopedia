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

## Status

Source discovery complete. The 12 previously mentioned English entries are provisional titles only; **no complete English lyrics have been imported or verified**. A future importer must not claim 100 English hymns until each entry is actually present and validated.
