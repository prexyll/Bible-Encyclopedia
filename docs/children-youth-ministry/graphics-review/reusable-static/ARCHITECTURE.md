# FOT reusable layered static illustration system — proposal and working proof

**Direction confirmed.** Retain the approved FOT storybook style, character identities, natural proportions, modest period clothing, short-haired Jesus, palette and lighting. Build reusable painted components and assemble static scenes. Earlier approved artwork is preserved unchanged. No BDS drawings, traces, recolors or rendering code are imported. No animation, rigging, timeline or procedural body/face generation.

[View the actual layered proof](evidence/layered-composition.png) · [Open the standalone review page](index.html) · [SQLite authority](SQLITE-AUTHORITY.md) · [Technical source study](BDS-TECHNICAL-STUDY.md)

## What is built in this review

One original FOT component proof for existing `SCN-F10-RT-01`: separately painted transparent Philip and officer poses, an empty detailed desert-water background, and a transparent foreground reed clump. The officer's hand-held scroll is painted into his whole pose for natural contact, with an attachment/object reference recorded in SQLite. Four original PNG masters are preserved outside runtime art; production-format files are optimized WebP. The pre-existing FOT scroll SVG is cataloged only for appropriate interactive use, not substituted for the painted held object.

`ministry/art/static-compositor.js` resolves stable asset IDs and painted poses, positions/scales them with deterministic back-to-front order, and mounts ordinary image elements. It adds no initial script or style import to FOT. It is demonstrated only in the review page, not yet connected to Claude's lesson renderer. It uses no BDS module, framework, canvas drawing engine, animation loop, procedural character template or custom bitmap cache.

Scene data, pose selection, expression labels, anchors, attachment points, file sizes/hashes and layer placements are stored in the **existing SQLite ministry art registry**. Browser scripts are deterministic exports. There is no maintained JSON scene database. The review page reads those generated scripts directly; the compositor itself never fetches JSON.

## Library organization

| Category | Separate reusable material | Naming and reuse |
| --- | --- | --- |
| Biblical identity | Approved face, build, age cues, clothing and palette specification | Existing `CHR-JESUS`, `CHR-PHILIP`, `CHR-ETHIOPIAN`, `CHR-PAUL` retained; no reuse of one face for another |
| Modern adults/children | Original distinct modern identities, ages and modest contemporary clothes | Existing `CHR-JO`/`CHR-MARA` retained; new identities need registration/approval |
| Painted pose/expression/action | Whole transparent WebP figure for one natural static action and view | E.g. `characters/CHR-PHILIP/explain-openhand.webp`; pose key belongs to the identity in SQLite |
| Background/location | Detailed empty WebP place plate, period/region/light/perspective tagged | No people, loose furniture or props baked into general place plates |
| Objects/furniture/animals | Independent transparent WebPs, plausible scale and ground/surface anchors | Readily held objects may also be painted into a specific whole-character pose; no automatic hand swapping |
| Foreground/environment | Independent reeds, plants, rocks, foliage or other occlusion elements | Back-to-front layer order and ground planes authored per scene |
| Interactive diagrams/icons | SVG where vector clarity helps games, diagrams and controls | These do not define the storybook illustration style |
| Exceptional complete scenes | Individually painted WebP only where reusable layers cannot meet quality | Separate owner approval; do not create one per lesson by default |

The scene ID remains the existing permanent teaching reference. Component poses and resolution profiles do not create language/age copies. The same image URL is reused in lessons, activities, presentations and languages; consumers request only the layers/profile needed.

## Lightweight composition contract

Static scene v1 carries `id`, `frame`, `lighting`, locale `alt` and up to 12 layers. Each layer has its own instance `id`, canonical `assetId`, painted `pose`, optional matching `expression`, normalized `x`/`y`, uniform `scale` and integer `z`. Positions refer to catalog anchors (feet, tabletop contact or background corner); pose `size` is expressed in logical frame units. Profiles change pixel density, not proportions or placement. No arbitrary HTML/SVG, remote URLs, scripts, stretching, flips, joints, motion, animation or keyframe fields are accepted.

Assets and scenes share one registry in SQLite; the browser catalog is only a derived subset of those rows. Attachment points refer to object IDs and describe authored hand/object contact. V1 attachments are **painted/baked**, not articulated. An empty hand will not grip an arbitrary object convincingly; commission a suitable static pose when necessary. Do not attach a scroll by floating it over fingers. Do not mirror asymmetric garments or treat a front-view pose as a correct side view.

Portrait mobile keeps the complete authored frame instead of automatically cropping people. A different framing needs an intentional composition in SQLite using the same component files. Language affects alt/caption data, never asset URLs or coordinates. Unsupported asset/pose/light/geometry references fail visibly; missing files show a usable fallback. Disposal cancels the view's image loads and cannot erase a newer scene. No global decoded-image bank is retained; canonical URLs allow browser/optional-art caches to deduplicate downloads.

## Visual quality standard

Use the established rich gouache/storybook treatment: expressive faces, believable anatomy, specific fabric folds/materials, restrained contours, coherent light, natural color and depth. Do not use the previous simplified SVG scene prototypes as storybook targets. No flat replacement figures, stick figures, repeated recolored bodies, paper-doll limbs or procedural face swaps.

Start with one compatible lighting kit (`soft-day-left`) and eye-level perspective. Background ground planes and actor foot/contact anchors must agree. Match contact shadows, cast-shadow direction/softness, relative character heights and foreground depth. Inspect actual compositions, not just isolated cutouts: floating feet, mismatched sunlight, texture density and bad occlusion can make individually good components look pasted on. Transparent edges must be checked on cream, dark and checkerboard backdrops; retain alpha cleanly when exporting WebP. Hold fine background detail behind readable faces rather than covering the teaching action.

Preserve original native-resolution masters separately, never upscale and claim new detail. Export lesson and projection renditions only where measured display needs justify them. Q80 remains approved for the earlier portraits; every new component/background needs its own measured size/quality comparison. No PNG goes into production downloads unless a technical exception is reviewed.

## Proposed production quantities — not authorization for mass production

Counts below are **artist-created components/poses**, not languages, resolutions, database rows or automatic expression combinations. Pose expressions are painted together; no Cartesian product or rig is planned. Existing suitable FOT artwork counts toward the target after approval; BDS artwork never does.

| Material | First reusable pilot ceiling | Foundations library target, including pilot |
| --- | ---: | ---: |
| Whole painted character poses | 8 across 5 identities | 42 across 12 identities |
| Detailed empty backgrounds | 3 | 10 |
| Teaching objects | 6 | 18 |
| Furniture | 0 | 6 |
| Animals | 0 | 4 |
| Foreground/environment elements | 4 | 12 |
| Interactive SVG icons/diagrams | 6 | 16 |
| **Reusable visual components** | **27** | **108** |
| Static scene compositions in SQLite | 3 | Up to 18 across the 15 subjects |
| New exceptional complete paintings | 0 | At most 2, separately justified/approved |

Pilot poses: Jesus 2, Philip 2, officer 2, one modern teacher 1 and Jo 1. Pilot backgrounds: teaching hillside, desert water and modern teaching room. Pilot objects: open Bible, open/rolled scroll variants counted separately, gift, stone and plain cup (6 total). Pilot environmental elements: seating rock, reeds, foreground grass and olive branch/foliage. The four new proof paintings are candidates toward this pilot, not four additional assets beyond it.

The larger target is a ceiling to refine after the pilot, not a shopping list to generate at once. Biblical identities: Jesus, Philip, officer, Paul and two distinguishable unnamed listener identities (6). Modern identities: teacher, father, mother, Jo, a younger child and Mara (6). Biblical pose allocation: 6/3/3/3/3/3 = 21; modern: 4/3/3/4/3/4 = 21. These are chosen actions/expressions, not interchangeable generic bodies. Register any new identity names/IDs only after this plan is accepted.

Background target: desert water, teaching hillside, village courtyard, biblical domestic room, modern home, teaching room, church meeting interior, garden/pasture, tomb approach and a simple neutral tabletop context. Review period and location for every reuse; a generic pool is not automatically the Jordan or Red Sea. Furniture target: modern table, adult chair, child chair, bench, biblical low table and floor mat. Animal target: sheep, lamb, bird and fish for actual creation/shepherd lesson uses; no lions/camels merely to inflate the count. Objects and environmental needs are selected from actual Foundations teaching, not exhaustive OT/NT expansion. Defer the larger OT/NT library until this pilot is approved.

Two WebP profiles for 92 painted components would be 184 files, plus 16 SVGs = 200 production files; up to two special paintings with two profiles could add 4. These are **planning upper bounds**, not files already produced or required to download. Shared components are stored once, not copied 3× for languages or again for ages. Some lessons can remain text/diagram-led; do not force an illustration onto F02/F11 to depict God incorrectly.

## Loading, cache and budgets

Keep compositor, generated catalog/scenes and binaries outside initial startup/CORE and standard FOT downloads. Load the static group only when an approved illustration is requested. The optional artwork download has shared canonical files; language packs should not duplicate them. Scene dependency closure and file hashes come from SQLite exports. Claude must coordinate actual cache installation, updates, integrity, removal and quota handling with the existing offline architecture; the compositor does not invent a second service worker or store.

Layered composition is **not automatically smaller on first use**. This proof's initial lesson-profile image requests total 315,688 B before its small scripts, versus 81,640 B for the earlier flattened F10 mobile candidate. The shared images can then serve multiple compositions/languages without another download, as the browser test demonstrates. Reuse saves reauthoring and repeated assets, but a cold visit must be measured honestly. The old provisional 100 KB scene-art target is not silently raised. Propose reviewing a cold-scene target of up to 350 KB for a rich 3–4-layer lesson illustration and a separate projection allowance, only after the pilot's actual visual/low-end results. Until approved, the proof is review-only and is not activated in ordinary lessons.

The four lesson images decode to about 2.3 million pixels (~9 MB at 4 bytes/pixel), before browser overhead; this is an estimate, not measured total app memory. Projection renditions cost more. Never preload the whole pose library, retain hidden full-resolution scenes, or download projection files for mobile by default. Quantities and budgets must be adjusted to preserve visual quality and low-end usability together.

## Approval sequence

1. Review this architecture, quantities and SQLite-only ownership; confirm the one shared schema/migration with Claude.
2. Review the four-component composition and alpha edges. Finish only the small pilot after that, reusing the existing FOT style and identities.
3. Measure actual mobile/projection quality, cold/warm bytes and low-end memory; agree the asset/presentation budgets.
4. Coordinate only registry/export/optional-art loading with Claude, then test real installed offline lifecycle separately.
5. Expand the reusable library in small reviewed batches. No full collection, merge or publication without approval.
