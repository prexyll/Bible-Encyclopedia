# Bible Doodle Studio technical reference study

Read-only reference checkout: `prexyll/Bible-Doodle-Studio`, `main` at **df12a4a1aea3078d3bfe420efae928312aa23a27**. No BDS files were modified, imported into FOT, copied, traced, recolored or supplied to the image model. All new proof image references are previously created **FOT** portraits/scenes, or original FOT prompts.

## Sources inspected

- `AGENTS.md`, `QUALITY-STANDARDS.md`: source/approval, continuity, hands, true scene meaning and honest verification requirements.
- `docs/CHARACTER_LIBRARY.md`: named biblical/modern identities, roles and pose/view/expression concepts; references do not establish a historical face.
- `docs/OBJECT_LIBRARY.md`, `docs/ENVIRONMENT_LIBRARY.md`, `docs/ARTWORK_LIBRARY.md`: separate objects/places/furniture and appropriate period/scale; newer painted catalogs coexist with older studies.
- `docs/ASSET_COVERAGE.md`: map actual lesson needs to existing assets before adding artwork. Some “still missing” statements are older than later artwork entries; not treated as a current authoritative inventory.
- `docs/VISUAL_EDITOR.md`: stable layer IDs, a single composition driving output, deterministic back-to-front order, and separate set/objects/cast.
- `docs/PHOTO_STUDIO.md`: static layered composition with normalized placement and offline/local use, independent of the video timeline.
- `src/draw/library.js`: one catalog with identity/action/expression metadata and recipes; resolves figures, objects and environments from registered IDs.
- `src/draw/scene-layers.js`: registered scene parts, common logical coordinates, scenery that contains no people, and explicit back-to-front assembly. The separate-layer review sheet was visually inspected as a technical example.
- `src/draw/biblical-characters.js`, `src/draw/modern-characters.js`: distinct identity/clothing specifications rather than only palette variants.
- `src/draw/environment.js`, `src/draw/objects.js`, `scripts/build-library.mjs`: separate reusable environment/object families and an index generated from source definitions.
- `src/engine/scene-objects.js`, `docs/BACKGROUND_AUDIT.md`: stable object/layer model and the importance of staging, depth and later background improvements.

## What FOT adopts conceptually

Stable identities and pose references; explicit objects and place plates; background/people/foreground separation; grounded scale and hand/object contact; one authoritative registry; deterministic composition; and generated browser data. Reuse is by appropriate context, not by substituting an unrelated object or place. Still asset quantities follow actual lesson needs.

## What FOT does differently

BDS is largely procedural SVG with acted animation/editor/timeline capabilities. FOT uses newly created, detailed painted WebP components and complete static pose images in its own already approved storybook identity. SVG is for appropriate interactive diagrams/icons, not the general visual standard. No BDS body geometry, drawings, wardrobe tables, source image pixels, IK, rig, camera engine, animation loops, timeline or renderer are imported. FOT's small compositor is independently implemented with ordinary image elements and a different static data contract.

BDS's SQLite studio database is not copied or used as FOT authority. FOT extends its own existing `children_course.payload.art` registry in its existing central SQLite master, with no additional database or tables. The optional browser scripts are generated from FOT SQLite, not hand-maintained copies of BDS JSON.

The fact that a BDS SVG can be split into layers does not make it suitable artwork for FOT. Its technical organization is the reference; FOT visual quality remains the original richer storybook work the owner approved.
