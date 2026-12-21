# FOT shared lesson renderer — increment 4 (v129 review)

Baseline: `29a7dc3818052c95eeba820bf42fe9dbf89f244c` (v128), full
[CI green](https://github.com/prexyll/Bible-Encyclopedia/actions/runs/50733712356).
The SQLite master and candidate browser assets are unchanged. This increment
consolidates rendering only, preserving all content, typography, themes, layout,
route IDs, link targets, reading modes, Scripture source selection and navigation.

## One rendering layer, existing content adapters

`js/lesson-view.js` exposes `LessonView` before the deferred theology renderer:

- `passages(parsedRefs, options)`: standard quote or parallel Gospel account,
  stable canonical reference links, existing preview limits and optional edition.
  It emits the same data-verse holder consumed by the existing core fillVerses.
- `point({title,text,refs,rows,number,variant})`: common escaped heading,
  linkified explanation, optional table and Scripture blocks. The existing Bible
  lesson section/h2 and theology div/h3 are intentional semantic variants.
- `crumb`, `heading`, `navigation`, `mount`: shared study page shell,
  lesson heading, previous/next and single Scripture-loading entry point.

Bible lessons and theology adapt their existing ordered records to this interface.
Terms and About testimony reuse the Scripture markup; Gospel Harmony uses the
parallel passage variant in the existing information panel. The specialized
theology word studies, Gospel notes/map/event controls, book survey, timeline,
prophecy and map renderers and the existing presentation builder remain intact.
No new per-lesson CSS, duplicated Bible text, database table, or content loader.

When adding a lesson, use the central content model and these primitives, not a
new page-specific renderer. Do not change preview caps during refactoring:
existing lesson quotes display up to four verses and link to the complete
passage; existing About testimony uses the default twelve and explicit KJV;
Gospel parallel accounts use the original 1000-verse cap. The full presentation
builder continues its existing full-Scripture behavior. Changing these limits
or replacing the presentation builder is a separate reviewed task.

## Review gates

- Source and generated app unit/regression tests, 441 decoded asset parity,
  existing data, artwork, and speed limits remain.
- Historical v87 allowed-file list is extended only for the new renderer and
  approved theology adapter; all other restrictions remain. Replace the old
  theology byte-implementation assertion with exact HTML comparisons for all
  285 theology lessons, 102 Bible lessons, term details, 304 Gospel panels and
  About in all three languages against v128. Prove v128 theology byte-identical
  to v99 before comparing its output. The parity test runs in source Git checkout;
  independent generated fixtures exercise the same primitives.
- Test real direct-file lesson, theology, Gospel and About routes, Scripture
  loading, info panel, navigation and desktop/mobile compatibility in Chromium;
  keep previous full teaching and calendar gates. Screenshots are uploaded in
  the review workflow; no visual redesign is claimed.
- Coordinate asset and cache version v129; file:// and lazy-loading retained.

Do not merge or deploy until owner local testing and explicit approval.
The v2 master is not yet the sole production authoring authority. Future
shared presentation, data authoring, identity, dual-screen, Windows, hymn and
multimedia features remain separate tasks.
