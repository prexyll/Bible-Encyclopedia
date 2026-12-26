# Biblical and Theological Glossary, People and Places — authoring files

These files are the writing source. `tools/fot_encyclopedia.py` turns them into the SQLite step `tools/fot_encyclopedia_v45.sql`. The app files `data/encyclopedia*.js` are exported from the SQLite master. Do not edit the exported files by hand.

## Files
- `categories.txt` — filter categories of the existing 28 terms and 317 names.
- `drawing-links.txt` — which drawing belongs to which term, person, place, prophecy, timeline event and map.
- `terms/`, `people/`, `places/` — one file for each detailed entry.
- `TERMS_PROPOSED.md` — the proposed glossary, for owner review.
- `AUDIT.md` — the audit of the existing content.

## Entry format
- `:: kind`, `:: slug`, `:: title`, `:: name` (the directory name), `:: categories`, `:: main` (main KJV passages)
- `:: fact Label | value | basis`
- `:: link type:target` (term, person, place, theology, lesson, prophecy, event, map, comparative)
- Text before the first heading is the short definition.
- `## field | basis | Heading` — basis is `scripture`, `interpretation`, `history`, `tradition` or `uncertain`.
- `@ reference; reference` — KJV passages of that section.
- `- item` or `1. item` — lists. `| a | b |` — table rows (the first row is the heading).
- `= Strong's number | reference | KJV word | meaning in this verse` — original words.

## Basis labels shown to the reader
- **Bible** — what the verses plainly say.
- **Interpretation** — our understanding of the verses (Biblical Truth — Rightly Divided).
- **History** — from historical sources.
- **Tradition** — handed down, not proved.
- **Not certain** — disputed or unknown.
