# Phase 7 dictionary — local owner review

Base: approved Presentation Control Center v134 `4e14fd9`.
Branch: `codex/fot-phase7-dictionary`, separate local worktree. Review version: v135.
No push, merge, deployment or GitHub Actions. Hymnal, Presentation and canonical
Bible/dictionary assets remain byte-for-byte unchanged from v134.

## SQLite inventory and master

`fot_db.validate_inventory` explicitly checks the 441 original paths or those
paths plus `data/fot-english-hymns.js`. The 442nd asset must contain exactly twelve
English title metadata records, E001–E012, with source and unreviewed rights. It
is imported, migrated, exported and compared in full, never omitted. Both schema
validators retain integrity, foreign-key, Scripture, dictionary, reference and
record-count checks. Original 441 support is tested alongside 442 in both schemas.

Generated locally before Phase 7: `work/fot-audit.sqlite` (192,327,680 bytes) and
`work/fot-master.sqlite` (106,127,360 bytes). The former is immutable audit evidence;
the latter is the one schema-v2 content master. Neither is shipped to browser users.
All 442 generated data assets passed decoded-content, Scripture, cross-reference,
reading-plan, source-credit and inventory parity. Export also copies the existing
`fot-live.html` and the existing review/setup shells unchanged so the generated
portable app preserves Live output and existing module verification pages.

## Dictionary data and language evidence

- 14,197 unique entries: 8,674 H-series and 5,523 G-series. No duplicate IDs.
- All H1–H8674 exist. Source assets omit G2717 and G3203–G3302. No placeholders
  or fabricated entries fill those 101 gaps; this is not a claim of independent
  historical verification of the numbering omissions.
- 673 H-series definitions explicitly marked `(Chaldee)` are labelled Aramaic;
  8,001 remaining H-series entries retain Hebrew classification; 5,523 Greek
  dictionary entries retain Greek classification. Generic mentions of origins,
  people, or mixed forms do not override entry-language metadata (H192, H3734,
  H6211 and G5 have regression coverage).
- Original word, transliteration and Strong's definition exist for every entry.
  Source fields absent: pronunciation 7; part of speech 558; extended BDB/Thayer
  definition 3,190; KJV translated words 282; Scripture connections 8.
- All 313,455 encoded Scripture connections resolve within valid canonical
  coordinates. This validates coordinates, not independent linguistic alignment.

## Browser architecture and use

Open the complete app's `index.html` and choose the dictionary (`#/words`). Search
original Hebrew/Greek/Aramaic text (with or without combining marks), transliteration,
English meanings, full Strong's/BDB/Thayer definitions, all KJV translated words,
or H/G numbers with leading zeros. Choose All languages, Hebrew, Greek or Aramaic.
Results show 50 entries per page, with a smaller final page; Previous, Next,
selectable page numbers and total counts. Changing search or language starts at
page 1. Entry links use the existing lazy shards and Scripture/Strong's panels.
Webster remains available for each search. Source definitions are never manually
maintained in another JavaScript dictionary.

`tools/fot_dictionary.py` derives `js/generated/dictionary-index.js` from SQLite
lexeme rows. It stores display metadata plus normalized search text, not another
editable definition authority. The master exporter regenerates it from its input
database and verifies exact derived bytes against the audit records. The original
`data/strongs/find.js` stays unchanged for baseline export parity. The new index is
generated application metadata, outside the historical 441/442 canonical data
inventory, and is absent from initial script tags and worker pre-cache. This keeps
the complete index demand-loaded and the startup budget intact.

The full portable folder works directly through file:// without network or a
server. Website offline use requires first loading the index and desired definition
shards online; unvisited shards are not promised offline. Versioned index requests
are cached by the existing worker when opened. Initial compressed startup is
320 KiB against the unchanged 340 KiB limit. The demand-loaded index is 4,778,820
uncompressed bytes. All five themes have distinct readable text language badges.

## Reproduce

Use Python with SQLite JSON support and Node. The development environment used
Python 3.13.14 / SQLite 3.50.4 and Node 26.2.0. The Windows Store Python aliases are
unavailable here; a working bundled interpreter was used. Its isolated import path
requires inserting `tools` when invoking imported modules; normal Python does not.

```text
python -m unittest discover -s tests -p "test_fot_*.py"
python tools/fot_db.py build --output work/fot-audit.sqlite
python tools/fot_db.py verify --database work/fot-audit.sqlite
python tools/fot_master.py migrate --candidate work/fot-audit.sqlite --output work/fot-master.sqlite
python tools/fot_dictionary.py --database work/fot-master.sqlite
python tools/fot_master.py export --database work/fot-master.sqlite --output work/generated-review
python tools/fot_master.py verify --candidate work/fot-audit.sqlite --generated work/generated-review
node --test tests/*.test.mjs
node tests/dictionary-browser.mjs
node tests/teaching-browser.mjs
```

Choose unused database/export paths. Browser tests need Playwright, with
PLAYWRIGHT_MODULE pointing to the installed package if not locally resolvable.
Set BROWSER_CHANNEL=chrome for installed Chrome. Never run the destructive legacy
builder to update these databases. Windows no-overwrite database publication uses
atomic rename because hard-link creation is restricted in this managed workspace.

## Results and limits

- All 116 Node regressions pass. Older tests' fixed v133 assertions now verify
  matching shell/cache versions. The historical changed-file allowlist explicitly
  adds only `js/words.js` and the generated index; a new test independently freezes
  canonical content and Hymnal/Presentation modules against v134.
- All 20 applicable audit/master/inventory/dictionary Python tests pass.
- Generated-app regressions: 109 pass, zero failures, one source-Git freeze check
  intentionally skipped. The three historical Git-comparison test files run in
  the source worktree instead of the generated app; all pass there.
- Full SQLite suite: 30 pass, six Windows handle/URI errors in unchanged historical
  Hymnal/v3 tests. The same six errors reproduce on unchanged v134 (22 of 28 pass).
  No frozen Hymnal/v3 code or tests were changed to suppress these errors. This
  limitation remains for the owner to review before approving local testing.
- Direct offline file opening: desktop 1440×1000, portrait 390×844, landscape
  844×390; all five themes, 50-entry pagination, selectable final page (47 entries),
  filters, search, Webster and Scripture navigation pass without browser exceptions.
- Relative HTTP and warmed service-worker offline dictionary browsing/detail pass.
- Existing complete teaching browser gate passes desktop/laptop, full-screen,
  fallback, exact Back/Return restoration, routes, themes/languages, direct file
  and offline use. No physical projector testing was performed.

The screenshot and test reports accompany the owner review package. Stop here for
owner testing; do not merge or deploy.
