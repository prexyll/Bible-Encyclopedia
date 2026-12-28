# FOT graphics batch 02 — reusable teaching components

Resumed at the owner's instruction. Review branch: `codex/ministry-graphics-style-review`, base `fd8a7a9`. Coordination references: `claude/ministry-graphics` at `404182f`, curriculum branch at `25ce8e4`, issue #19. No merge or publication. Claude retains curriculum, translations, teaching content, game logic and app pack integration.

[Download optional offline review pack](FOT-graphics-batch-02-offline.zip) · [Open comparison](index.html) · [Actual teaching scene](evidence/desktop.png) · [Daily bread](evidence/daily-bread.png) · [Compression evidence](evidence/compression-measurements.json)

## Counts and measured bytes

Seven new reusable visual components: two whole painted poses, one painted background, one painted object, and three SVG components. One new supporting character identity (`CHR-LISTENER-A`), eight asset registry records including its planned identity, two new draft scene records. Four original PNG masters are preserved here; none is in production-format artwork downloads. Eight WebP renditions plus three SVGs, no language copies.

| Component | Lesson WebP q80 | Resolution |
| --- | ---: | --- |
| Jesus teaching right | 38,574 B | 480 × 720 |
| Biblical listener attentive | 46,038 B | 384 × 756 |
| Empty Galilee hillside | 67,026 B | 768 × 512 |
| Single barley loaf | 13,840 B | 320 × 213 |

All lesson-profile images/SVGs total **166,622 B**. Four native-size projection WebPs total **735,426 B** and are optional review variants, not registered for the app's default downloads. The 151,921 B cold teaching scene includes one shared shadow file requested once for two placements. The daily-bread scene uses 81,149 B. Once the background/shadow are cached, the second scene needs only its 13,840 B loaf. These are image bytes, not ZIP sizes or decoded memory measurements. Startup imports/bytes added: **zero**.

The 100 KB scene target is preserved as a gate: daily bread fits; the layered teaching draft exceeds it. Approved F12-BA-01 remains the compact complete painting. Do not replace it or automatically install the heavier draft. The projection budget remains pending.

## Actual lesson coverage

- `SCN-F12-BA-02`: Jesus teaching sincere prayer, Matthew 6:5–13. Reuses separate hillside, Jesus pose, listener pose and two placements of the same neutral contact shadow. It illustrates teaching/listening rather than decorative portraits. Its listener and setting are imagined, not historical claims.
- `SCN-F12-LE-02`: daily-bread teaching still life, Matthew 6:11. A separate loaf over the same hillside/shadow supports discussion of daily needs. It is **not manna**, a Communion symbol, or a claim about an event.
- Bread SVG is for suitable interactive activities; foundation-stones SVG is a reusable diagram object, not a claim that an additional lesson is already illustrated.
- The Jesus pose, anonymous listener, hillside and bread can serve later Jesus/His Church lessons after passage review. The hillside/objects can serve suitable Old Testament contexts; Jesus and this listener must never be reused as Moses, Abraham or another named person. No new OT scene is claimed complete in this batch.

Next production order: fill remaining Foundations needs; then original OT identities/settings and scenes; then Jesus and His Church, followed by remaining curriculum. Use actual lesson passages and existing inventory, not blanket coverage claims. No approvals are requested per drawing; new batches will report totals, sizes and coverage.

## SQLite authority and integration handoff

`tools/fot_art_batch02.sql` is an artwork-only, additive/idempotent SQL batch for the existing `children_course.payload.art.assets` and `.scenes`. It preserves existing IDs, records, lessons and non-art course fields. Proposed v51 integration is reserved in issue #19; it is **not registered or applied to the owner's master**. Coordinate the final version step with Claude; do not rewrite v49/v50 or fork his production exporter.

The candidate was built from Claude's current v49 + full v50 art steps, then this batch. `generated/*.js` is exported automatically from that SQLite candidate by the existing FOT static-art helper. There is no maintained scene JSON/catalog database. `export-review.py` reads a supplied SQLite database read-only, checks image byte counts/SHA-256 against SQLite, and emits a separate portable ZIP. Captions/positions and profiles remain in SQLite. `export-webp.py` only converts image masters and measures compression.

The app already has Claude's `fot_art.py` build-time compositor, `ministry/data/art.js` and optional "Save pictures" pack. This batch reuses that contract and does not add a production renderer/loader. All new records stay draft, so no unapproved picture appears in app exports or changes an approved scene. The older FOT browser compositor is used only on this comparison page. It adds no app startup import.

## Visual standards and compression

Retain approved FOT Jesus face, short dark hair, short beard, cream tunic, olive mantle and plain sandals; no halo or Catholic-style imagery. The new listener has his own broader, older face, salt-and-pepper beard, stockier build and ochre/rust clothing. Whole natural poses, no rigging, body-part assembly or animation. All artwork is newly created FOT work; no Bible Doodle Studio artwork or renderer is used. Upper-left daylight, one perspective/ground plane, separate soft contact shadows, neutral alpha-edge checks.

Q70/q80/q90 were exported at identical dimensions for all four painted components. Aggregate bytes: 130,818 / 165,478 / 263,562. Q80 preserves more face/cloth/background texture than q70 while saving 98,084 B against q90. RMS conversion errors on a cream composite are measured in evidence; these are not a perceptual quality score. Actual comparison images accompany the review. Native q80 masters/renditions remain separately available; future detailed scenes need fresh comparisons rather than assuming one setting always wins.

## Checks and remaining limits

Current targeted run: 284 JavaScript unit tests and 123 Python tests passed, as did the existing static-art browser and new batch browser. Three existing children/menu browser jobs failed before assertions because Playwright could not resolve; the run is therefore 4/7 jobs passing, not fully green. After revising the listener style, the actual SQLite preservation check and batch browser were repeated. See `evidence/` for exact current results. The SQLite migration check preserves prior records/lessons/schema and approved-only output, verifies repeatability and validates all new references. Browser checks exercise actual exported images, phone/desktop/projection dimensions, alpha surfaces, both profiles, cached three-language reuse, warm offline recomposition and 6x CPU. The extracted portable ZIP passed an actual browser check: all displayed images decoded and warm offline recomposition succeeded. The portable ZIP is a separately downloaded graphics **review** pack, not a replacement for Claude's installed app pack.

Remaining: Claude's v51 integration/version allocation, cold teaching-scene budget, native-speaker review of draft alt descriptions, physical projector/older phone checks, and installed app pack lifecycle once new scenes are approved. Full/low-end/stress release suites are not claimed; no release is being made. Owner review/approval is required before merge or publication, not before each individual drawing.
