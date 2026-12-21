# Phase 9 — History of BC and AD (v141)

Nine English lessons, available through Study → History of BC and AD and Calendar.
Each lesson separates historical background from KJV-based biblical teaching, includes
source links and a non-interactive chronological or comparison table, and links to Phase 8B tools.
The 6–4 BC estimate of Christ's birth is explicitly approximate, with disputed chronology
acknowledged rather than presenting it as a biblical date.

## SQLite-first workflow
- Authoritative content: `tools/fot_phase9_bc_ad.sql` (lesson, section, canonical Scripture coordinates,
  historical sources and chart rows). Changes belong in SQL, not the generated JS.
- Migrate a schema-v3 master to a new schema-v4 database; the source is opened read-only.
- `python tools/fot_phase9_bc_ad_sqlite.py preview --output data/bc-ad-lessons.js`
  regenerates the checked-in offline browser asset with the existing canonical book catalog.
- `python tools/fot_phase9_bc_ad_sqlite.py migrate --master work/fot-master-v3.sqlite --output work/fot-master-v4.sqlite`
- `python tools/fot_master.py export --database work/fot-master-v4.sqlite --output work/fot-phase9-generated-app`
  reconstructs both Phase 8 and Phase 9 assets directly from the master.
- The v1 audit and v2/v3 source masters remain available unchanged.

## Review
Run all Node tests and `python -m unittest discover -s tests -p "test_fot_phase9_bc_ad_sqlite.py" -v`.
Open the SQLite-generated index, navigate from Study and Calendar, check all nine lessons,
KJV passage links, charts, calculator links, fonts/themes, and offline use.
No main merge or deployment until owner approval.
