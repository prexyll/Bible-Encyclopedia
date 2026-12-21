# Phase 8 editorial review — 2026-12-21

Status: **Editorial review completed; expansion required before release.** The 19 lessons are functional first-pass summaries, not yet the comprehensive lessons specified by PLAN.md. No merge authorization inferred.

## Confirmed from repository and owner tests

- All 19 numbered topics are present and accessible in the separate Phase 8 route.
- Owner reported the lesson pages working. The owner supplied a Windows Node test summary: 119 passed, 0 failed.
- New tests validate KJV reference **coordinates** only. They do not verify that each passage supports every historical statement, that KJV wording is quoted, or that external historical claims have independent citations.
- Existing calendar converter, 52-week reading calendar, Hymnal, Presentation, dictionary and canonical Scripture assets are not intentionally modified by this increment.

## Editorial findings

1. **Depth gap (all 19):** Each topic currently contains one short historical paragraph and one short biblical paragraph. PLAN.md calls for comprehensive lessons covering origins, historically known inventors/reformers, background, structure, months, calculations, and biblical relevance. Expand each lesson with sections, examples, and context before calling Phase 8 content complete.
2. **Historical sources missing (all 19):** Add individual scholarly or primary-source citations with rights and attribution. Current general statements are often reasonable but are not independently sourced within the app.
3. **Biblical evidence:** KJV references are present and structurally tested, but verse-to-claim relevance needs human verification. Distinguish Scripture's explicit wording from calendar-historical inference.
4. **Hebrew calendar (5):** Keep Hillel II as a traditional attribution; avoid claiming that all present-day fixed rules were established in a single fourth-century event.
5. **Egyptian/Babylonian/Roman calendars (6–8):** Expand differences between civil, observational, and administrative systems; avoid treating ancient practices as uniform over centuries.
6. **Julian/Gregorian/Hijri (9–11):** Clarify Caesar's reform, Sosigenes's uncertain advisory role, regional adoption of Gregorian reform, and the distinction between the Hijra event and later adoption of an era.
7. **Hebrew months and feasts (12–13):** Add a complete month-name table with biblical references, explain seasonal month shifts, and clearly distinguish biblical feasts from later Jewish observances and typological interpretation.
8. **Jewish hours and watches (14–16):** Add explicit hour/watch tables, seasonal caveats, and an evidence-based comparison of Mark 15:25 and John 19:14. Do not claim that a universal Roman clock convention solves the difference.
9. **Leap years and calculations (17–18):** Include worked examples in prose, distinguish astronomical Julian-day numbering from the Julian civil calendar, and state assumptions and uncertainty. No interactive calculator in this increment.
10. **Prophetic chronology (19):** Label denominational interpretive conclusions, historical anchors and disputed dates separately. Do not assign dates to future events.
11. **Navigation and rendering:** Add Phase 8-specific browser checks for all 19 entries, KJV passage loading, Previous/Next, mobile viewport and offline file:// behavior. Existing generic tests alone do not prove these paths.
12. **Data architecture:** The lessons are currently a separate generated JS constant rather than schema-v2 SQLite authored content. Review whether they must be migrated into the authoritative master before production to prevent duplicate content authority.

## Release gate

Do not merge until expanded lessons, cited historical sources, source-rights review, Bible reference-to-claim review, all 119+ regression tests, targeted browser tests and owner approval. Keep interactive calculators deferred.
