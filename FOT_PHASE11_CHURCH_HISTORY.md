# Phase 11 — Church History and Interactive Timeline (development plan)

Status: review branch only. No public merge or deployment. Base: latest approved main following Windows SQLite validation.

## Scope and boundaries

Build an evidence-based church history sequence from the apostolic era to the modern period. Reuse existing Study category navigation, Timeline, LessonView, Scripture reference links, teaching mode, search, theme and language systems. Keep file://, offline operation, lazy loading and GitHub Pages relative paths. Do not modify existing canonical Scripture, prophecy, Gospel chronology, theology, hymnal or presentation data.

The authoritative content must live in a versioned SQLite v6 migration from the approved v5 master. Generate deterministic JavaScript browser assets; never maintain an independent editable history catalog. Preserve original databases, and publish only public-rights reviewed source material.

## Proposed sections

1. Apostolic and post-apostolic church (first century–second century): Jerusalem, Antioch, apostolic witness, persecution and early communities.
2. Early church and imperial period (second–fifth centuries): primary witnesses, councils, doctrinal controversies and Roman imperial policy.
3. Medieval Christianity (fifth–fifteenth centuries): Eastern and Western traditions, manuscripts, missions and reform movements.
4. Reformation and early Baptists (sixteenth–seventeenth centuries): reformers, Anabaptist movements, early Baptist congregations and competing historical interpretations.
5. Modern global Christianity (eighteenth century–present): revivals, missionary movements, denominations and global expansion.

## Content model

Each event needs a stable ID, date or uncertainty range (never year zero), title, location when established, concise evidence-grounded narrative, category, source citations with provenance and rights, optional KJV passage links, and a distinct labelled Fundamental Baptist application. Separate contemporaneous primary evidence, later scholarly interpretation, and doctrinal claims. Do not assert an unbroken Baptist succession as an established historical fact.

## Interactive behavior

Provide a Church History entry in Study, a chronological index with era filters and search, and a timeline layer or route integrated with the existing chronology system. Selecting an event opens the existing details/lesson panel, with Previous/Next and consistent right-hand Back. Links to KJV passages must use the existing Scripture engine. Timeline zoom and mobile layouts must remain usable. Do not add new required dependencies.

## Increment 1 acceptance

- Document and validate v6 schema with referential integrity and canonical verse references.
- Seed a small, historically sourced representative set across all five eras; avoid unsourced filler.
- Generate a deterministic lazy browser asset from SQLite.
- Implement overview, search, era filtering and event details using shared components.
- Test file://, offline after caching, mobile/desktop, keyboard navigation, performance, original content parity and SQLite export.
- Provide screenshots and Windows PowerShell review commands.
- Push only this branch. Owner must test and explicitly approve before merging to main.

## Increment 1 progress (review only)

The v6 additive schema and non-destructive migration now seed five era labels and three Scripture-grounded apostolic events: Jerusalem believers (Acts 2), Stephen and scattering (Acts 7–8), and Antioch (Acts 11). Dates are approximate and not asserted as precise historical dates. The seed stores public reference links, KJV coordinates, separate doctrinal applications and provenance metadata. Browser UI, timeline integration, later-era sourced events, full automated tests and generated exports remain pending. The previously generated schema-only v6 file does not include this seed: regenerate from the unchanged v5 master using a NEW output filename. Do not merge or deploy until reviewed.

## Increment 2 — review status

Twelve SQLite-seeded events now span all five eras. The Church History Study route provides era filtering, search, selectable named timeline markers, year-scale navigation, automatic scroll/focus to the selected source-detail panel, and links to approved historical stories. The historical dataset remains a small sample, not a complete church history; dates and doctrinal interpretations are distinguished.

Added `tests/test_fot_phase11_church_history.py` for schema integrity, foreign keys, event/source coverage, deterministic browser export and overwrite refusal. Run on Windows with `python -m unittest discover -s tests -p "test_fot_*.py"`. Full browser, offline, performance and original-content parity acceptance remains pending. Do not merge or deploy without owner approval.
