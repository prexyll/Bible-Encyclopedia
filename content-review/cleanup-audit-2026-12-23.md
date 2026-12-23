# File cleanup audit (23 December 2026)

Baseline: `main` v190 (`25317de`). Branch `codex/fot-safe-file-cleanup`.

## Result

**No file was removed.** No tracked file could be proven unused. This report is the only change.

## What was checked

765 tracked files, 61,095,362 bytes (before this report).

| Group | Files | Finding |
| --- | --- | --- |
| Per-book and per-letter data (`data/bible`, `tsk`, `plus`, `strongs`, `webster`) | 428 | Loaded by paths built while the app runs. Checked as folders, not one by one. Keep |
| Other data, scripts, styles, pages | most of the rest | Referenced by the app. No unused script file, except the one listed below. Style names that look unused are built while the app runs |
| Tools and SQL steps | 68 | The chain that rebuilds the SQLite master. Keep |
| Tests | 98 | Run by folder pattern or by hand. Keep |
| Reports in the root folder | about 40 | Development and audit history. Keep |

No two tracked files have identical content. There are no tracked screenshots, logs or build output; `.gitignore` already excludes them.

## Needs your review (kept)

| Item | Why it is a candidate | Why it was kept |
| --- | --- | --- |
| `.github/workflows/teaching-mode.yml`, `theme-prophecy.yml` | Run only on pushes to two old `codex/` branches, with no manual start | Those branches still exist on GitHub, and this is deployment configuration |
| `js/fot-media-catalog.js` | The app does not load it; only its test and a review note use it | It is written as a contract for a later media step |
| `tools/fot_media_schema_proposal.sql` | A proposal, not part of the build | Named in the media review note |
| `content-review/gospel-five-things-three-requirements.md` | Nothing refers to it | Content review history |
| Root reports such as `FOT_V132_*` and `FOT_PHASE8*` | Nothing in the app refers to them | History. Moving them into a `docs/` folder would be tidier but would break written links |

## Found on this PC (outside the repository)

- 19 worktree folders that Git still lists no longer exist, including `rightly-divided`, which held the v26 SQLite master in `work/`. This audit did not delete them.
- The v26 master survived as the migration backup in the map worktree. It was copied, with v27, to `C:\Projects\Bible-Encyclopedia-Backups\`. Its schema is 26, the integrity and foreign key checks pass, and its export matches v190 (453 files, 0 differences).
- Masters older than v26 that were stored in those folders were not found.
- `git worktree prune` would remove the 19 stale entries. It was not run.

## Tests (v190 files, unchanged)

| Check | Result |
| --- | --- |
| JavaScript tests | 183 pass, 0 fail |
| Python tests | 60 pass; 1 file cannot load because `pypdf` is not installed |
| SQLite integrity and export parity | OK; 453 files, 0 differences |
| Chrome browser tests from `file://` | 5 of 5 pass |
| Playwright browser suites, hosted service-worker check | Not run (Playwright is not installed) |

First page: 314 of 340 KB, unchanged.
