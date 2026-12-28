# Claude handoff — registry and optional offline art only

Coordination: [GitHub issue #19](https://github.com/prexyll/Bible-Encyclopedia/issues/19). Owner authorizes coordination only for the artwork registry and offline-pack integration. This is a review handoff, **not** permission to integrate unapproved scene art, change lessons or game logic, merge, deploy or publish. Claude acknowledgement is not yet recorded.

## Registry and source boundary

Codex initially read Claude head `e3c7363` and rechecked `75f1cbe757316c9e080a049d03f52fac175770c1` without merging or editing that branch. Existing registry has F08/F10 scene IDs and all three approved character IDs. Codex reserves only `SCN-F12-BA-01` on the graphics branch with `lesson: F12`, `age: BA`, `characters: [CHR-JESUS]`, and `illustration/animation/alt: null`. Never reuse or renumber IDs. Preserve every existing registry entry. Avoid assigning this new ID to another scene.

The exact files, purposes, dimensions, bytes, raw SHA-256 and locale alt drafts are in [batch-manifest.json](batch-manifest.json). That document is review metadata; it is **not** a new runtime registry schema. After owner scene approval, agree one authoritative mapping in `content-review/children-youth/art.json` and generate exports through the established content pipeline. Primary lesson illustrations should select the `lesson` WebP variant; optional SVG companions are for lightweight interactive/teaching use. Do not change lesson text to name image files. No schema/export/loader changes were made by Codex.

## Existing integration hooks on Claude's latest branch

The latest GRAPHICS.md now documents built SVG/WebP registry integration: set `illustration` and three-language `alt`, run `python tools/fot_children.py generate`, then `node tools/build-offline.mjs`; after v49 release use a new schema step. It describes scene display by lesson/age and optional-pack inclusion for referenced artwork. Codex read this update and does not propose a second loader, duplicate registry or new scene schema. Use those existing hooks only after owner scene approval and the relevant download/budget decisions. They are not activated or regenerated on this graphics branch.

## Optional offline art architecture

Preserve the separate, explicitly requested optional-art download. Share the same artwork once across English/Tagalog/Cebuano, rather than downloading language copies or attaching art automatically to each language pack. Keep all art, thumbnails and metadata out of startup/CORE and the standard FOT offline download. The 340 KB ceiling stays unchanged.

Choose the lesson variant on normal/mobile lesson opens. Do not automatically request the SVG and WebP together, or preload native projection variants. The scene's default WebP plus SVG is below the provisional 100 KB ceiling if both are needed for a deliberate teaching activity. Full-resolution projection candidates are 130,750–227,406 B each and **need owner presentation-budget approval** before inclusion in a presentation download; no limit is raised by this handoff.

If approved, the common default WebP+SVG set for these three scenes is 236,487 B; optional full-resolution projections add 533,752 B. The complete candidate set is 770,239 B, all wordless and shared across languages. Exclude `docs/`, original/superseded masters, compression candidates, review HTML and screenshots from every production pack. No production PNG is required. No changes to `ministry/pack.json`, `ministry/pack.js`, `sw.js`, `js/offline.js` or offline build tools are included in this branch.

Pack integration must use its established integrity/version conventions; raw hashes in this handoff identify the actual files and are not instructions to change that convention. Verify download-on-request, interrupted download recovery, last-good offline availability, update-at-safe-time, shared-asset deduplication and clean removal without deleting saved lesson progress. Select appropriate registry-localized alt text at display time; TL/CEB alt remains a draft until native review.

## Acceptance before integration

1. Owner approves the new scenes and decides the projection variant budget.
2. Resolve the single registry mapping/export approach and acknowledge the reserved F12 ID.
3. Include only approved WebP/SVG files in the explicit optional-art manifest, with measured bytes/integrity and shared locale use.
4. Test actual install/offline lesson/presentation/update/removal workflows through `tests/run.mjs`, including startup limits and lowend/update checks appropriate to loader/pack changes. Codex's nine offline byte decodes prove only asset self-containment, not these workflows.
5. Submit the integration separately for owner review. No merge/publication without approval.

Only steps 1–2 coordination are pending here. This branch submits art for visual approval and does not claim integration is complete.
