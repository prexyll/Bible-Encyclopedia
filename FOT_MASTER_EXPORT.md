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

A master first built from an app older than the hymn file (441 assets) does not list `data/fot-english-hymns.js`.
From v23 the export writes it from the hymn tables all the same, so no hymn is left out. Before this, `fot_sync_master.py`
reported NOT SAFE for that one file, and the check itself is unchanged.

## Schema v26 (v188 review)

    python fot_updates.py --master ../work/v25.sqlite --output ../work/v26.sqlite   # curriculum tables, lessons 103-129

Lessons 103-129 are in `curriculum_topic` and `curriculum_lesson` and export to `data/curriculum-lessons.js`, which loads after the first page. To change them: edit `db/curriculum.txt`, run `tools/build-data.py`, run `tools/fot_curriculum.py` (writes `fot_curriculum_v26.sql`; after v26 is released, write a new schema step instead).

## Schema v29 (timeline level with v197)

    python fot_updates.py --master ../work/v28.sqlite --output ../work/v29.sqlite   # four Unseen world timeline rows

Brings the master level with the v197 timeline change that was made in `data/timeline.js`. It changes four rows in `dataset_record` and nothing else. After it, the semantic comparison finds no difference from the app.

## Schema v30 (New Believers course)

    python tools/fot_updates.py --master ../work/v29.sqlite --output ../work/v30.sqlite   # New Believers discipleship course

Adds `discipleship_course` and `discipleship_step`; no existing table changes. Exports `data/discipleship.js`, which loads only on the Lessons pages. After v30 is released, change the course with a new schema step.

## Schemas v31 and v32 (Gospel chronology and the Jesus ministry lessons)

The master does not hold these until v31 and v32 are applied. Run one command; it backs up the master first, applies
whatever steps are missing (each into a new file), exports, and compares the export with the app:

    python tools/fot_sync_master.py --master ../work/v29.sqlite --folder ../work/sync

It never changes the master you give it. Use the new v32 file as the master only when it ends with `SAFE`.
v31 adds events 305-320, the chronology and one repaired coastline list. v32 adds the 52 lessons in new tables.

`export` refuses a master that is too old for the app, so an older master cannot remove the chronology, the course or
the lessons.

v32 holds the lesson drafts in `content-review/jesus-ministry-teaching-audit/lessons/`. To change a draft before
v32 is applied to the master, edit it and run `python tools/fot_jesus.py generate`. After v32 is released, write a new step.

## Schema v34 (Three Requirements of God)

Four new tables: `gospel_requirement`, `gospel_standard_study`, `gospel_standard_part`, `gospel_standard_point`. The
earlier Gospel Sharing rows are not changed. The only existing row changed is teaching drawing 22 (own title, no longer
on Five Things). Apply with `fot_sync_master.py` as above.

## Schema v35 (Bible Survey writers)

Adds a `writer` entry (name, kind, basis, refs) to each of the 66 `SURVEY` records in `data/survey.js`. No other record
or table changes. `kind` is `named`, `traditional` or `unidentified`. Apply with `fot_sync_master.py` as above.

## Schema v38 (topic lessons: the prayer lesson)

Adds `topic_lesson`, `topic_lesson_block` and `topic_lesson_reference`; no existing table or row changes. Exports
`data/topic-lessons.js`, which loads only on the Lessons pages, Search and the Teaching Library. Apply with
`fot_sync_master.py` as above. The lesson text is `content-review/prayer-lesson/LESSON.md`. To change it before v38 is
applied to the master, edit that file and run `python tools/fot_prayer.py generate`. After v38 is released, write a new step.

## Schema v39 (wise men study in Jesus lesson 3)

Adds the study from `content-review/jesus-ministry-teaching-audit/additions/03-wise-men.md` to lesson 3, a historical
background place (Babylon) to the `wise-men` map event, and marks Isaiah 60:3 as a possible connection in the
prophecy steps. No earlier lesson word, KJV text or chronology record is rewritten. Apply with `fot_sync_master.py`.
It also widens the version checks of the earlier validators, which had stopped at v36 and so blocked v37.

## Schema v46 (Print Studio: Gospel tracts)

Adds `print_art`, `print_design`, `print_label`, `print_tract`, `print_tract_title`, `print_block`, `print_block_text`
and `print_block_reference`; no existing table or row changes. Verses are stored only as references to
`canonical_verse`. Exports `data/print-tracts.js`, which loads only in the Print Studio. Apply with
`fot_sync_master.py` as above. v46 is released (main, v236) and frozen.

## Schema v47 (Print Studio: closing words)

Every tract and Pocket Card now closes with "After You Are Saved", naming Acts 2:42, 2 Timothy 3:16-17 and Hebrews 10:25,
with no picture beside it, and four printed labels are added. Only rows of `print_block`, `print_block_text`,
`print_block_reference` and `print_label` change.
Apply with `fot_sync_master.py`, which runs v46 first where needed. The words are in `content-review/gospel-tracts/`;
v47 is released (main, v238) and frozen, so a change to the words needs a new step before `python tools/fot_print.py
generate`, `build` and `review`.

## Schema v54 (Seven Feasts lesson; prophets and kings of the Timeline)

Waiting for owner approval (app v257). Two steps in `tools/fot_updates.py` (`STEPS[54]`). Both only add.

- `fot_feasts_v54.sql`, made by `tools/fot_feasts.py` from `content-review/seven-feasts/LESSON.md`: one more record in
  `topic_lesson` (`seven-feasts`, no New Believers step). Exported to `data/topic-lessons.js`.
- `fot_timeline_people_v54.sql`, made by `tools/fot_timeline_people.py` from `content-review/timeline-people/PEOPLE.txt`:
  the new tables `timeline_person`, `timeline_person_reference` and `timeline_person_link` (127 records). Every record says
  how its years are known; five have no date. Exported to `data/timeline-people.js`.

To change a text: edit the review file, run `python tools/fot_feasts.py generate` or `python tools/fot_timeline_people.py
generate`, then replay the chain below. After the release both steps are frozen. Apply to the owner's master with
`fot_sync_master.py`, as above. Checks: `tests/test_fot_v54.py`, `tests/feasts-lesson.test.mjs`,
`tests/timeline-people.test.mjs`.

## Schema v56 (Timeline corrections of app v259)

Released in v259 (owner, 2026-12-30) and frozen. Two steps in `tools/fot_updates.py` (`STEPS[56]`). How the owner updates the master:
docs/children-youth-ministry/DATABASE-UPDATE.md.

- `fot_timeline_books_v56.sql`, made by `tools/fot_timeline_books.py` from `content-review/timeline-books/`: five new tables
  (`timeline_book`, `timeline_book_event`, their references and their translations). It only adds. Exported to
  `data/timeline-books.js`, `.tl.js` and `.ceb.js`. The Tagalog and Cebuano texts are drafts.
- `fot_timeline_v56.sql`, made by `tools/fot_timeline_v56.py`: 20 records of `data/history.js` and `data/timeline.js` are corrected.
  Each change also names the old words: a record that holds other words is left alone, and the comparison with the app in
  `fot_migration_rehearsal.py` then shows it.

Rehearsed on 2026-12-30: a master was built from the published v258, replayed to v55, and updated on a backup copy with
`fot_migration_rehearsal.py`. Result READY: 128 of 130 tables unchanged, 20 records corrected, 0 Bible verses changed, the starting
file untouched. Its export and the app: 477 files, 477 files, 0 differences. **The owner's own master has not been tested**: run
`fot_migration_rehearsal.py` on it before release.

## Schema v57 (Bible Drawings corrections and Print Studio of app v260)

Released in v260 (owner, 2026-12-31) and frozen: a change needs a new step. `tests/test_fot_print_sets.py` holds the two fingerprints.

`fot_visuals_v57.sql`, made by `tools/fot_visuals.py` from `db/visuals.txt`: 29 of the 78 drawings are corrected as the owner approved on
2026-12-30. No drawing is added, renamed or linked anew. Each change names the v259 words, so a record that holds other words is left
alone. `tests/test_fot_revelation_order.py` runs steps v27, v28, v40, v34 and v57 and compares the result with `data/visuals.js`.
`fot_print_sets_v57.sql` is the second script of the same step. It only adds tables: print_set, print_set_title, print_set_source,
print_set_verse and print_page_label (Print Studio booklets, verse subjects and labels).
Rehearsed on 2026-12-31: a master rebuilt from v259 (v56) was updated on a copy with `fot_migration_rehearsal.py`. READY: 133 of 135 tables
unchanged, 5 new, 0 Bible verses changed, 478 exported and 478 app files, 0 differences. **The owner's own master has not been tested.**

## Replaying the whole chain without the owner's master (2026-12-28)

`fot_sync_master.py` updates a real master. A master rebuilt from today's app cannot be updated that way past v21,
because it already holds rows that later steps add. To check the chain anyway, in a new empty folder `R`:

```
python tools/fot_db.py build --output R/v1.sqlite
python tools/fot_master.py migrate --candidate R/v1.sqlite --output R/v2.sqlite
python tools/fot_phase8_calendar_sqlite.py migrate --master R/v2.sqlite --output R/v3.sqlite
python tools/fot_phase9_bc_ad_sqlite.py migrate --master R/v3.sqlite --output R/v4.sqlite
python tools/fot_phase10_bible_history_sqlite.py migrate --master R/v4.sqlite --output R/v5.sqlite
python tools/fot_phase11_church_history.py --master R/v5.sqlite --output R/v6.sqlite
python tools/fot_historical_studies.py --master R/v6.sqlite --output R/v7.sqlite --version 7   (then 8 to 12)
python tools/fot_comparative_studies.py --master R/v12.sqlite --output R/v13.sqlite
python tools/fot_replay_check.py --master R/v13.sqlite --output R/replay.sqlite
python tools/fot_master.py export --database R/replay.sqlite --output R/app
node tools/fot_semantic_parity.mjs R/app .
```

Result on 2026-12-28 at schema v49: 469 exported files, 469 app files, 0 differences. Replaying to v47 (`--to 47`) and
then running `fot_sync_master.py` on that copy ended with SAFE. The owner's own master has not been tested; run
`fot_sync_master.py` on it before release.

Result on 2026-12-29 at schema v54 (branch `claude/study-navigation-improvements`): 470 exported files, 470 app files, 0 differences.

## v60: lessons saved in the Administrator panel
`tools/fot_lesson_editor.py` writes one lesson in the master and only its files in the app. A full export gives the same data
(`fot_semantic_parity.mjs`). Translated lessons are exported as `data/<name>.tl.js` and `.ceb.js`, only when there are some. Two files are not in an
export and stay as they are in the app: `data/teaching-library.js` (`tools/build-library.mjs` makes it) and `data/fot-cebuano-locked.js`
(the panel makes it from the private key vault).
