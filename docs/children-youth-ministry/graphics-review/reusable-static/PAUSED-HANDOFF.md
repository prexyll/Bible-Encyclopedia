# FOT graphics — paused at owner request

Development stopped for low usage credits. Do not generate artwork, expand scope, run further tests, merge or publish until the owner resumes work.

## Completed and preserved

- Existing approved art and identities remain unchanged; original portrait and scene masters remain on this branch.
- Four new original components: Philip explaining, officer holding scroll, empty desert-water background, foreground reeds. Transparent character/foreground WebP plus detailed background WebP; lesson/projection q80 profiles and original PNG masters preserved separately.
- Working opt-in static compositor and directly viewable comparison in this folder. SVG remains for interactive activities. No BDS artwork or rendering code imported; technical reference documented.
- SQLite data-only v50 review migration, deterministic exporter, binary hash verification, meaningful tests and evidence. No new tables or main-startup imports. Startup measured 339/340 KB.

## Latest shared architecture and coordination

Claude review ref: `a5a1d82` on `claude/cool-curie-kzy8jy`. Canonical art registry: SQLite `children_course.payload.art.assets` and `.scenes`. Separate canonical POS records refer to CHR identities using `of`; scene layers reference assets/poses with position, uniform scale and layer order. Anchors, attachment points, file profiles, hashes, lighting and expression metadata live in the same SQLite record. Binary art files stay separate. No maintained scene JSON database.

`tools/fot_art.py` follows Claude’s shared validator/composer with a proposed foreground kind. `fot_static_art.py` derives review runtime views from this canonical schema. `fot_static_art_v50.sql` enriches that registry without rewriting v49. The production master was not supplied or changed. Do not treat this review migration as already accepted/applied by Claude. Coordinate issue #19 before integration; no acknowledgement has been assumed.

## Verification state at pause

284 JavaScript tests, 122 Python tests and static-art browser checks passed after registry alignment. Three existing ministry/menu browser tests could not launch due to Playwright import resolution. Prior prototype passed full 608-file parity. Aligned v50 replay, full export and final 608-file parity verification completed successfully before the pause was recorded. Evidence contains historical and latest results clearly labeled.

## Remaining work — resume here

1. Reconcile the shared foreground-kind/profile extension and versioned v50 mutation with Claude in issue #19. Do not merge his curriculum or game changes into this graphics task.
2. Preserve the completed aligned master parity evidence for `work/reusable-master-replay/aligned-v50.sqlite` and `aligned-app`; these ignored SQLite fixtures are local verification copies, not the owner master. They can be rebuilt with the documented replay pipeline.
3. Obtain owner visual approval of the actual layered composition and its identity/alpha/perspective/lighting quality. Proposed cold lesson-image budget is 350 KB; this proof uses 315,688 B (projection 917,076 B), exceeding the earlier 100 KB target. No budget change is silently approved.
4. Proposed pilot ceiling is 27 components, Foundations target 108 including pilot, up to 18 compositions and at most two separately approved exceptional full paintings. No mass production before approval.
5. Coordinate optional art-pack loader/save/remove/update and installed offline lifecycle with Claude. Proof is not connected to his lesson loader or game engines. Test real devices/projector and offline installation when resumed.
6. T11–T15 English drafts/safety corrections are present on Claude’s branch. Read for artwork planning; full curriculum/release approval remains pending. No new artwork for those lessons has been commissioned here.

No lesson content, game logic, navigation or service worker was changed. No merge, deployment or publication authorized.
