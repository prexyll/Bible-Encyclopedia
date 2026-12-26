# Biblical and Theological Glossary, People and Places — authoring files

These files are the writing source. `tools/fot_encyclopedia.py` turns them into the SQLite step `tools/fot_encyclopedia_v45.sql`. The app files `data/encyclopedia*.js` are exported from the SQLite master. Do not edit the exported files by hand.

## Files
- `batches/` — most entries, many to a file.
- `terms/`, `people/`, `places/` — the first sample entries, one to a file.
- `categories.txt` — filter categories (`kind|name|codes`).
- `drawing-links.txt` — which drawing belongs to which term, person, place, prophecy, timeline event and map.
- `read-refs.txt` — passages that were read and confirmed to support the entry (`name|reference`).
- `TERMS_PROPOSED.md` — the glossary term list.
- `AUDIT.md` — the audit made before writing.
- `REVIEW.md` — notes for the owner.

## Check and build
Run `python3 tools/fot_encyclopedia.py check` after every change. It confirms each quoted phrase against the KJV, each Strong's number, each link target, and that no person and place share a name.

## Batch format
```
@@ person|place|term | Name | category codes or - | Ref "words in the verse"; Ref "words"
N: name shown      K: other names      O: KJV spelling for the Strong's lookup
P: map place ids   S: short definition
F: Label | value | s/i/h/t/u
(section letters)  B Y E G R H A T U W
V: references
L: person:A|B; place:A|B; term:A, B; theology:n; lesson:n; event:id; prophecy:id; map:id
```
A heading ending in `†` marks a word that is not in the KJV text.

## One-file entry format
- `:: kind`, `:: slug`, `:: title`, `:: name`, `:: categories`, `:: main`
- `:: fact Label | value | basis`
- `:: link type:target`
- `## field | basis | Heading`
- `@ reference; reference` — KJV passages of that section.
- `- item` or `1. item` — lists. `| a | b |` — table rows.
- `= Strong's number | reference | KJV word | meaning in this verse` — original words.

## Basis labels shown to the reader
- **Bible** (`s`) — what the verses plainly say.
- **Interpretation** (`i`) — our understanding of the verses (Biblical Truth — Rightly Divided).
- **History** (`h`) — from historical sources.
- **Tradition** (`t`) — handed down, not proved.
- **Not certain** (`u`) — disputed or unknown.
