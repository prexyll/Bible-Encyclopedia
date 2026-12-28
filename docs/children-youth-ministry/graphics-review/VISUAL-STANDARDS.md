> Resumed batch production: [batch 02 actual artwork, counts, sizes and coverage](batch-02/README.md). Owner permits work in batches without individual-drawing approvals. Approved F08/F10/F12 artwork stays unchanged; merge/publication still require approval. Current SQLite schema is the shared `art.assets` / `art.scenes` contract on Claude graphics `404182f`. No animation. Historical approval-stage notes below are superseded where inconsistent.

> Current review: [reusable layered static proof](reusable-static/ARCHITECTURE.md), [actual artwork](reusable-static/evidence/layered-composition.png), and [shared SQLite authority](reusable-static/SQLITE-AUTHORITY.md). Approved artwork stays unchanged. The historical review notes below describe earlier stages; current registry authoring is SQLite only, with no animation or rigging.

# Proposed visual standards — Foundation of Truth Children & Youth Ministry

Status: hybrid direction and palette provisionally approved by the owner; revised character specifications and current portrait q80 are approved; new lesson scenes require final visual approval. This supplements GRAPHICS.md. Read that guide and AGENTS.md first. The current owner request permits samples alongside Claude's text work. No mass production, merge or publication is authorized.

## Art direction

Warm, clear biblical storytelling. Use one coherent style across ages, with fewer supporting details in LE scenes and more context in BA/RT compositions. Avoid baby proportions, exaggerated comedy, glossy 3D rendering and visual spectacle. The concept sheet has more natural anatomy and richer environments; the SVG samples deliberately test a simpler vector treatment. The owner has selected a hybrid approach: richer storybook art for Bible stories, biblical scenes, lesson illustrations and classroom presentations; lightweight SVGs for games, quizzes, teaching objects, diagrams and interactive activities. The direction and proposed palette are provisionally approved, while sample artwork, Jesus’ appearance, character masters and mass production still need final visual approval. Do not describe the current samples as approved matching character sheets.

- Ink `#382F29`; linen `#FFF8E9`; olive `#687449`; ochre `#D4A356`; clay `#B66C4B`; water `#6597A5`.
- Secondary sand `#EBD8B6`, stone `#DCC4A0`, wood `#79563E`. Skin varies naturally by character, never by moral status.
- Outlines: rounded joins/caps, 4 units at a 960 × 600 scene canvas. Facial detail: 2.5–4 units in the 280 × 540 character master. Enlarge character line weight with the character; avoid hairline strokes.
- Broad flat fills, one restrained shadow shape where needed. No raster texture, filters, blur, gradients or decorative particles in production SVG.
- Faces: visible brows, small eyes, recognizable nose and mouth; calm, engaged expressions. Adults about 6.5 heads tall; children about 4.5–5.5, adjusted by age. Never stretch a character to fit a slot.
- Allow 8% clear space around scene focal subjects. Keep meaningful objects distinct at 320 px scene width. Use body posture and outline as well as color to convey meaning.

## Hybrid consistency and formats

Both treatments must use one approved character identity: the same face landmarks, hair length and shape, skin tones, apparent age, clothing cut and layers, garment colors, body proportions and height relationships. Simplify surface detail for SVG; do not change anatomy, shorten limbs, enlarge heads or invent a different costume. Use one palette with identical base color values; storybook shading may add controlled lighter/darker values without changing identity. Every character approval sheet must place the storybook and SVG versions side by side in the same pose and scale. Check silhouette, face, clothing and color matches before approving either for production.

Revision 2 is in `characters-r2/`: independently constructed identities, a paired storybook/WebP and actual-SVG comparison, and a compression review. Each storybook image was generated using its own revised vector identity as reference. Review facial shape, apparent age, build, garment layers, pose and expression within each pair before approval; added rendered detail is not evidence of exact geometry or color equivalence. The earlier concept and contact sheets remain historical references.

Detailed production Bible scenes, characters and backgrounds use **optimized WebP**. Keep SVG for lightweight interactive graphics, icons, teaching objects and diagrams. Preserve high-resolution original masters separately, outside `ministry/art/` and every production ministry download. Do not ship large PNGs unless a documented technical necessity is reviewed; no such exception is needed for revision 2. The concept PNG remains review-only.

Compare actual WebP exports before choosing settings: native resolution, at least three qualities, enlarged face/cloth detail, mobile display and projection-size rendering. Record bytes and inspect the decoded files, not just the source. For revision 2, method 6 / quality 80 at native 895–896 × 1755–1756 was selected after comparing 65/80/90. This is a sample-specific choice, not a universal scene preset. The three exports are 71,874–80,130 bytes each; 228,616 bytes for all three. Do not load all three into a single lesson automatically or claim that this aggregate meets the provisional 100 KB lesson-art budget. Scene budgets and physical projector quality need separate review. WebP files are self-contained and must decode offline; optional-pack inclusion and update/deletion remain part of Claude’s system integration, not this review.

All art remains wordless and shared across English, Tagalog and Cebuano, using the same permanent scene/character IDs and language data for captions and alt text. Download artwork separately and only as needed or through an explicitly selected optional art pack. Never add either treatment, its thumbnails or character masters to the initial startup payload or standard FOT offline download.

## People and biblical accuracy

Jesus: adult Jewish man with brown skin, short dark hair above the collar, visible ears, short beard, simple undyed tunic, olive mantle and plain leather sandals. No halo, sacred-heart motif, rosary, ornate vestments, devotional aura or Catholic-style imagery. Do not use light rays as a substitute halo. His exact appearance is unknown; every depiction is an illustrative interpretation. The appearance in this proposal requires owner approval before reuse.

God the Father is never depicted as a man, face, hand in the sky or human silhouette. Do not represent the Trinity using three people or an analogy that divides God into parts. Do not make the Holy Ghost a generic glowing person, flame mascot or dove in every lesson. A dove belongs only in a passage that describes that appearance, and needs contextual review.

Philip in revision 2: lean build, narrow angular face, high receding temples, gray-brown side hair and pointed beard, cream tunic and clay mantle. These age cues are artistic choices. Ethiopian officer: darker brown skin, short tightly curled hair, clean-shaven in this proposed design, cream tunic and blue mantle. Neither hairstyle nor clothing is specified by Acts 8; mark it as imagined detail. Both are adults of equal dignity. No invented crown, uniform or national costume. Clothing is modest and biblical-period in biblical scenes. Modern Jo/Mara illustrations must be clearly separate from Bible events.

Use the character master for face, skin, silhouette and garment colors. Make new poses from that identity; no unrelated generation per scene. Revision 2 replaces the shared person template with three independent constructions in `character_masters.py`; only path/ellipse helpers are shared. Jesus has a balanced build and calm open-hand gesture; Philip steps forward holding a rolled scroll; the broad-shouldered officer holds an open scroll with both hands. Never reuse Jesus' identity to represent another person.

No gore, terrifying demons or distressed children for decoration. Cross/death lessons need truthful, gentle imagery, reviewed separately for LE. Empty crosses and an empty tomb are event illustrations, not lucky objects. Do not add an apple-red fruit to Eden. No literal picture can explain salvation, assurance or the Godhead completely; artwork supports the approved lesson.

## Environments and objects

Use simple plausible stone/mudbrick buildings, flat roofs, clay vessels, woven textiles and natural roads. No modern bindings in Bible-period scenes: the open codex is a present-day teaching object; use the scroll for Acts 8. Avoid recognizable modern churches, steeples and ecclesiastical furniture for the early church.

`BG-DESERT-WATER` and `BG-VILLAGE-COURTYARD` are generic imagined settings, not archaeological reconstructions or precise maps. Reuse them for compatible contexts only. A river does not prove an exact baptism site. OT scenes require setting review before reusing NT locations.

The gift scene is a modern classroom analogy for LE-F08, not a Bible event or God's physical hands. F10 depicts Philip and the officer at the water before baptism (Acts 8:35–38 context); a later immersion scene needs its own existing or newly registered ID and must preserve faith-before-baptism. The sample alone does not teach all four baptism requirements.

## Files and identity

The authoritative registry remains `content-review/children-youth/art.json`. This review deliberately does not modify it while Claude owns the content and export system. Existing IDs retained here: `CHR-JESUS`, `CHR-PHILIP`, `CHR-ETHIOPIAN`, `SCN-F08-LE-01`, `SCN-F10-RT-01`. No renumbering or reuse.

Files follow GRAPHICS.md: `ministry/art/characters/CHR-*.svg`, `backgrounds/BG-*.svg`, `shared/<name>.svg`, `scenes/SCN-*.svg`. Background names and shared slugs in `sample-catalog.json` are proposed identifiers pending registration. No invented lesson scene IDs are assigned by the coverage plan. Revisions retain identity; materially different teaching scenes get a new registered scene ID.

Every production SVG is standalone with a viewBox and no script, event handler, external resource, embedded bitmap, font or visible text. Each character has a 280 × 540 master, each scene/background/object a 960 × 600 canvas. Compose masters by copying vector groups into the scene at build time, never external SVG `<use>` or runtime fetch. `build-samples.py` is a reproducible review authoring helper, not an application engine or required runtime tool.

`sample-catalog.json` records paths relative to `ministry/art/`, uncompressed byte sizes, status and draft alt text. It is a review artifact, not a second runtime registry. After owner approval, coordinate a single authoritative registry update and generated export through Claude's pipeline; do not edit lesson files to name images. Until then, no approved lesson is represented as illustrated in the app.

## Languages, access and display

One image per ID for English, Tagalog and Cebuano; never language-specific raster variants or words baked into a picture. Captions, passage references, imagined-detail notices and alt text belong in data/UI. Provide concise descriptions of visible content, not doctrinal assertions. Tagalog and Cebuano alt text in this review is a machine draft requiring native-speaker and owner review. A runtime `<img>` must receive localized alt text from the registry; masters themselves contain no locale-specific descriptions.

Keep the linen plate behind scene artwork in all five themes; do not recolor faces or key garments to match a theme. Standalone characters and objects are transparent and need this plate in the host. Check Classic Dark, Olive & Parchment, Navy & Antique Gold, Burgundy & Ivory and Clean White against the actual app theme values before integration. Check mobile portrait/landscape, desktop, a 1920 × 1080 projection simulation, grayscale A4 and eventually a physical classroom projector and printout. Do not promise visibility on every projector from a desktop screenshot.

## Loading, offline and budgets

- Preserve the 340 KB startup ceiling. No artwork references in index.html, CORE, the standard offline list or automatic startup work. This branch adds none.
- The 30 KB per SVG and 100 KB artwork per open lesson budgets from GRAPHICS.md remain provisional ceilings; measure raw transfer bytes and aggregate every image requested by a lesson. Do not hide size in base64, gzip-only claims or a larger budget.
- Approved integration loads a separate image only when its lesson/activity asks for its ID. Optional offline ministry packs must explicitly include approved artwork and revision/hash information. Never silently include the sample concept PNG in an offline pack.
- Every SVG must open locally through `file://` without network access. Optional-pack download, quota recovery, update safety and deletion are Claude's system responsibility; this sample does not claim those workflows have been tested.
- Static artwork first. No animations in this approval batch. Future animation must teach an identifiable action, provide an identical usable still, respect reduced motion, stop on page exit and use no autonomous decorative loop. Proposed action duration 600–1200 ms, one play with explicit replay; validate on low-end devices before approval.

## Reproduction instructions for Claude

1. Read the approved version of this guide, GRAPHICS.md, current curriculum and the exact lesson/passage. Do not infer that this proposal is approved.
2. Look up existing IDs and reusable masters; reserve only missing identifiers in the authoritative registry through the agreed workflow.
3. Compose one clear teaching moment. Copy exact character identity colors, face structure and clothing; adjust the pose rather than inventing a new identity. Use the same background only where the setting fits.
4. Use the generated concept sheet only as art-direction reference. Do not trace it automatically, embed it into an SVG, or treat raster export as editable vector production. Author clean paths/shapes and compare the result visually to approved examples.
5. Export the format appropriate to the approved use: compressed storybook image for lesson/story/presentation scenes or standalone SVG for activities/objects/diagrams. Check side-by-side character consistency, external dependencies and visible text; measure actual bytes, add localized alt drafts and an imagined-detail note outside the picture.
6. Render locally and inspect at the required sizes, themes and print treatment. Review anatomy, hands, emotion, passage accuracy and reading order manually. Run the project's required checks through `tests/run.mjs`; record failures and unverified checks honestly.
7. Submit a small review batch. Only after owner approval update the registry/export and optional pack with Claude; never merge or publish without approval.

Suggested generation brief for future concept references: “Original warm editorial biblical storybook illustration; restrained flat earth colors using the approved palette, clear rounded warm-brown contours, believable human anatomy, modest period clothing, one teaching action, quiet background, wordless, no halo or devotional symbols, no divine human Father. Match the approved character master and composition examples.” Add the exact passage, scene purpose and character constraints for each task. Generated output still requires review and vector authoring.

## Revision-2 approval record

The owner provisionally approved the hybrid direction and palette, requested more individual characters, and required production WebP. Current comparison: `characters-r2/README.md`. Review-only original masters: `characters-r2/masters/`. Runtime-format samples: `ministry/art/storybook/characters/CHR-*.webp` and `ministry/art/characters/CHR-*.svg`. Existing permanent IDs are unchanged; neither the lesson registry nor the export/pack systems is modified. Full production waits for final visual approval.

## Foundations batch 01

The owner approved revision-2 character specifications and portrait q80 and authorized one small scene batch. `foundations-batch-01/README.md` presents F08 gift, F10 Scripture before baptism and F12 Jesus seated teaching prayer. The existing F08/F10 scene IDs remain; F12 is reserved as `SCN-F12-BA-01` with null registry paths pending coordinated approval. No curriculum or game logic is changed. The character masters and portrait exports remain unchanged.

Scene compression is evaluated separately: lesson exports are 960 × 640, q80 for F08/F12 and q75 for the busier F10 scene. All default scene+SVG combinations fit 100,000 B. Separate 1536 × 1024 q80 projection review candidates are larger and require a presentation-budget decision before integration; no limit is raised. Registry/offline coordination is limited to issue #19 and the explicit handoff. No production PNG, startup reference, standard-download addition or pack-code change.
