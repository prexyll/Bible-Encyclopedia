# Foundation of Truth — SQLite migration, increment 1

The v134 inventory validator now accepts exactly the original 441 published paths
or those paths plus `data/fot-english-hymns.js`. The latter must contain the verified
12 English title metadata records, including language, E001–E012 catalog IDs,
unreviewed rights and source attribution. The new asset is imported and exported;
it is not excluded from completeness or parity verification. Full record, byte,
integrity, foreign-key and export checks are preserved. See FOT_MASTER_EXPORT.md
and tests/test_fot_inventory.py for the shared schema-v1/schema-v2 coverage.

The current main v127 is the approved baseline. This candidate does not change
the runtime, the live site, the old encyclopedia.sqlite, or any data JS file.
It builds a **new** SQLite database from the tracked published content, rather
than treating the stale legacy database as authoritative. The source authoring
files and exact browser assets are retained as a lossless audit snapshot.

## Build and test on Windows

Run in a clean review worktree with Python 3.10+ (SQLite JSON support) and Node
installed for development. The public browser user still only opens index.html.

    python -m unittest discover -s tests -p test_fot_db.py
    python tools/fot_db.py build --output work/fot-candidate.sqlite
    python tools/fot_db.py export --database work/fot-candidate.sqlite --output work/fot-export
    python tools/fot_db.py verify --database work/fot-candidate.sqlite --export-dir work/fot-export
    node --test tests/*.test.mjs
    Start-Process .\index.html

The candidate is intentionally ignored under work/. Use a never-before-used
filename and output directory for each attempt. The builder refuses to replace
the old database or an existing candidate. An interrupted build does not publish
the incomplete database. The importer does not read private untracked PDFs,
external modules or old local databases.

## What is in the candidate

- Versioned schema and source-baseline record, immutable source bytes, size and SHA-256.
- Canonical book/chapter/verse coordinates with enforced foreign keys, all
  three published translations, and the distinct annotated KJV+ witness.
- Exact 52-week plan, all 364 assignments, coordinates, weekday categories,
  and January 1 rule. No personal tracking.
- Queryable dictionary and lexeme records; original entry payloads and usage
  data retained without inferring Aramaic classifications.
- MySword and Treasury verse references with endpoint foreign keys and word
  labels. Both original forward and reverse Treasury datasets are preserved.
- Complete structured record collections for every root data script, including
  history, prophecy, theology, lessons, notes, Gospel, survey, map and timeline.
  Each record retains its original payload and ordering, not just a title.
  The optional undefined `COAST.big` values are represented by the explicit
  `{"$fot_type":"js.undefined"}` marker, distinct from null or missing keys.
- All published data assets and tracked legacy authoring text/CSV/JSON sources.

The verification command checks SQLite integrity, foreign keys, expected baseline
counts, each asset's exact bytes and SHA-256, the decoded structured collections,
complete text/coordinates of all Scripture, cross-reference records and reading
assignments. The export is written to a separate directory with a manifest.

## Important boundary: candidate, not yet the authoritative editor

This first import uses the approved browser asset snapshot and provides normalized
Scripture, reading assignments and cross-reference tables; other domain data uses
lossless transitional JSON records inside SQLite, with dictionary views. It is
not a claim that every history/lesson/prophecy field is fully normalized, or that
every relationship or source permission has been independently reviewed.

The current exact export uses the stored audit bytes. This proves no data or
formatting loss and preserves existing classic-script callbacks, but it is **not**
the final export from edited relational rows. The next increment must establish
relational authoring/export parity, field-level provenance/review and legacy
builder replacement before promoting SQLite as sole content authority.
Do not edit the candidate and expect its audit snapshot exporter to regenerate
those changes. Do not run the old destructive build-data.py to rebuild this
candidate. No new content, identity rendering, schema for personal schedules,
Windows EXE or presentation-engine rewrite is implemented here.

The existing public app continues to use optimized lazy JavaScript; no browser
database download, SQL/WASM, fetch requirement, backend or BAT file is introduced.
The new SQLite artifact is a development/review artifact, not shipped to Pages.
Native and future editor use require subsequent validated adapters.
