## Where the masters are kept

Masters are kept in `C:\Projects\Bible-Encyclopedia-Backups`, beside the main checkout (another folder: set `FOT_MASTER_DIR`). `work/` folders are disposable: the v26 master was nearly lost when old worktree folders disappeared on 2026-12-23.

| File | Use |
| --- | --- |
| `v26-recovered-2026-12-23.sqlite` | Authoritative master. Matches `main` v190. Recovered from the backup made when v27 was built |
| `v27-2026-12-23.sqlite` | Earlier review candidate (drawings, `claude/fot-visual-audit` at `382c4f1`) |
| `v27-atlas-2026-12-23.sqlite` | Current review candidate (drawings and atlas maps, same branch at `45ebb29`). Not authoritative until that branch is approved |

Procedure:

    python tools/fot_master_store.py verify                                        # before any build
    python tools/fot_master_store.py copy v26-recovered-2026-12-23.sqlite work/v26.sqlite
    python tools/fot_updates.py --master work/v26.sqlite --output work/v27.sqlite  # or the next step
    python tools/fot_master_store.py save work/v27.sqlite --name v27-YYYY-MM-DD.sqlite

- `save` never overwrites, records a SHA-256 checksum in `SHA256SUMS.txt` and marks the file read-only.
- Keep a second copy of the folder on another drive. Do not commit it or upload it to a public place.
- When a branch with a newer master is approved, update the table above.

The `../work/` paths in the older commands below are working copies, not the place to keep a master.

## Schemas v14 to v22 (v174 review)

    cd tools
    python fot_updates.py --master ../work/v13.sqlite --output ../work/v14.sqlite   # Daniel 9 and Gospel Sharing
    python fot_updates.py --master ../work/v14.sqlite --output ../work/v15.sqlite   # comparative order and corrections
    python fot_updates.py --master ../work/v15.sqlite --output ../work/v16.sqlite   # PDF pages 43-82
    python fot_updates.py --master ../work/v16.sqlite --output ../work/v17.sqlite   # PDF pages 83-162
    python fot_updates.py --master ../work/v17.sqlite --output ../work/v18.sqlite   # PDF pages 163-242
    python fot_updates.py --master ../work/v18.sqlite --output ../work/v19.sqlite   # PDF pages 243-322
    python fot_updates.py --master ../work/v19.sqlite --output ../work/v20.sqlite   # PDF pages 323-789
    python fot_updates.py --master ../work/v20.sqlite --output ../work/v21.sqlite   # PDF pages 1-2
    python fot_updates.py --master ../work/v21.sqlite --output ../work/v22.sqlite   # four owner-approved notes
    python fot_master.py export --database ../work/v22.sqlite --output ../work/app
    python fot_master.py verify --database ../work/v22.sqlite --generated ../work/app
    node fot_semantic_parity.mjs ../work/app ..

Each step makes a backup, writes a new file and fails if an unrelated table changes. The last command compares the
decoded content of all 452 published data files with the master and lists any file that would be lost or changed.

# Foundation of Truth — SQLite migration increment 2

## v134 inventory correction — local review

The validators support the original 441-asset inventory and the current 442-asset
inventory. The sole reviewed addition is `data/fot-english-hymns.js`, with exactly
12 `FOT_ENGLISH_HYMNS` title metadata records (E001–E012, English, unreviewed rights,
source attribution, and unique nonempty titles). These are not approved lyrics.
Both schemas check the exact published paths; a count-preserving substitution,
missing asset, unrelated extra asset, or damaged Hymnal dataset fails validation.
The master exporter retains every record and verifies decoded export parity and
source comments against the immutable audit. Existing Scripture, dictionary,
cross-reference, integrity and foreign-key checks remain in force.

On managed Windows systems the candidate is published with atomic no-overwrite
rename; other systems retain no-overwrite hard-link publication. Existing files
are never replaced. `tests/test_fot_inventory.py` covers both inventories in both
schemas and rejects malformed metadata and changed exported titles.

This branch builds on the verified v1 audit candidate and v127 application.
It is a review only. The published files, main, old database, and v1 audit
candidate are not changed. The FOT identity rendering, shared UI engines, EXE,
service planner, hymnal, and dual-screen/media work remain separate increments.

## Build a new master and test a fully generated application

In a clean review worktree, with Python (SQLite JSON support) and Node installed:

    python -m unittest discover -s tests -p "test_fot_*.py"
    python tools/fot_db.py build --output work/fot-audit.sqlite
    python tools/fot_db.py verify --database work/fot-audit.sqlite
    python tools/fot_master.py migrate --candidate work/fot-audit.sqlite --output work/fot-master.sqlite
    python tools/fot_master.py export --database work/fot-master.sqlite --output work/fot-generated-app
    python tools/fot_master.py verify --candidate work/fot-audit.sqlite --generated work/fot-generated-app
    Start-Process .\work\fot-generated-app\index.html

Choose new output paths if those already exist. Open the generated app, not the
original index.html, to test content produced by SQLite. Neither a web server nor
Python or SQLite installation is needed to use the generated browser app.

## Structure and duplicate removal

- v1 audit: preserved separately with exact source bytes, hashes, and old complete
  structured record projections. This remains rollback evidence.
- v2 master: stores provenance metadata and the non-JS notice file, not archived
  JS bytes. Retains the complete structured domain records. Canonical Scripture
  and reading assignments, MySword and Treasury cross-reference coordinates are
  relational. Treasury group boundaries are preserved; reverse links are rebuilt
  from normalized forward links. Asset IDs replace repeated path keys on edges.
- Book metadata and schedule arrays are derived from their canonical tables.
  Strong's search rows are derived from the dictionary records plus preserved
  order; Webster index is derived from the first entry of each sorted shard.
  Duplicate dataset projections for those derived structures are omitted.
- Other domain records are still structured JSON payloads in SQLite, not one giant
  source script. Their original field values, stable IDs, and ordering remain.
  Field-level normalization, validation of newly authored content, rights review,
  and derived lesson/prophecy indexes need further work before sole-authority
  production promotion.
- Export uses only the master database to generate data assets and the tracked
  unchanged shell for code/styles/art. The exporter does not open the v1 audit DB
  or read source-data JS. The copy of the app includes verification tests; the
  master and audit databases are **not included** in the generated app.

## Verification

Check both schema integrity and foreign keys; compare every generated asset's
decoded records and Scripture/cross-reference rows against the original v1 audit.
The literal formatting of generated root scripts may differ, but the values,
JS undefined marker, callback shapes, original reading labels, and source comments
must be preserved. Run the full original regression suite and a separate suite
against the generated app. Historical git-based byte-preservation tests run on
the original checkout rather than the intentionally regenerated output; content
verification of the generated app is stricter than just checking record counts.
Run Chromium direct file and teaching tests. Keep the 340 KiB first-page limit.
Repeat the export with the same database and compare manifests for determinism.

Do not edit original data files or deploy this review build. Existing cache
version v127 is retained in the local review shell; before public deployment,
allocate a fresh coordinated cache/asset version and approve the generated release.
An editor or controlled authoring transaction and dependency-index regeneration
remain next steps; the audit is not deleted just because an export passed.

## Schemas v24 and v25 (v186-v187 review)

    python fot_updates.py --master ../work/v23.sqlite --output ../work/v24.sqlite   # "Biblical Truth — Rightly Divided" label
    python fot_updates.py --master ../work/v24.sqlite --output ../work/v25.sqlite   # lessons 103-113

`fot_master.py verify` reports a difference in `data/fot-english-hymns.js` from v23 on; compare with `fot_semantic_parity.mjs` instead.

## Schema v26 (v188 review)

    python fot_updates.py --master ../work/v25.sqlite --output ../work/v26.sqlite   # curriculum tables, lessons 103-129

Lessons 103-129 are in `curriculum_topic` and `curriculum_lesson` and export to `data/curriculum-lessons.js`, which loads after the first page. To change them: edit `db/curriculum.txt`, run `tools/build-data.py`, run `tools/fot_curriculum.py` (writes `fot_curriculum_v26.sql`; after v26 is released, write a new schema step instead).
