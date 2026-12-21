# Phase 10 — History of the Bible (v147)

Fourteen original lessons in the Study menu, covering the full Phase 10 roadmap:
writing, languages, ancient manuscripts, scrolls and codices, canon, inspiration and
preservation, transmission, chapter and verse numbering, punctuation, Gutenberg,
translations, English Bible history, and the 1611 KJV. Each has historically sourced
background, a separately labelled Fundamental Baptist application, KJV passage links
and a static reference table. The existing interactive Antioch/Alexandria Bible-text lineage map is directly accessible from the overview and relevant lessons; its original content and behavior are unchanged. Historical sources are links, not copied artwork or text.

## SQLite-first
- Authoritative seed: `tools/fot_phase10_bible_history.sql` (normalized lessons, sections,
  canonical references, sources and chart rows).
- `python tools/fot_phase10_bible_history_sqlite.py preview --output data/bible-history-lessons.js`
  regenerates the offline browser asset using SQLite and the canonical book catalog.
- `python tools/fot_phase10_bible_history_sqlite.py migrate --master work/fot-master-v4.sqlite --output work/fot-master-v5.sqlite`
  creates a separate master; the input stays read-only.
- `python tools/fot_master.py export --database work/fot-master-v5.sqlite --output work/fot-phase10-generated-app`
  generates the app with Phases 8, 9 and 10 content.
- Run Node tests plus Python Phase 8–10 SQLite tests. Confirm actual generated-app navigation,
  KJV passage links, static charts, mobile/desktop readability and offline behavior before merge.

Test in a separate review worktree; no main merge or website update without owner approval.

## Navigation refinement
Study opens a grouped category menu. Study and Calendar pages and lessons share Prophecy’s centered 1180px maximum width (1200px in desktop teaching mode). The dedicated reading, Gospel chronology and dictionary workspaces remain full width. Every lesson detail has a consistent right-hand Back to its own lesson list. Category indexes return to Study (calendar lessons to Calendar). The approved lesson content and SQLite schema are unchanged.

Standard navigation/action buttons use compact shared sizing. Study and Calendar menus wrap instead of stretching every button. Reading controls use the shared style; specialized controls retain their functional sizing.

Study now groups destinations by purpose, using the established clickable lesson-row style. Calendar uses matching sections for current dates, study links, calculators and feasts. Phase 8–10 lesson indexes use the same shared link-panel renderer; static charts remain static.

Prophecy now shows the End Times Chart as a clearly labelled navigation row above the drawing filters, using the same row style as Study and Calendar. The chart, drawing content and filters are unchanged.
