# Batch 03 — stopped for local Codex handoff

The owner stopped cloud artwork generation and requested preserving all completed/unfinished work for continuation with local Codex. **Do not generate more artwork in this cloud task. Do not merge into main or publish.**

Review branch: `codex/ministry-graphics-style-review`. Previous completed checkpoint: `8e84d93ec16972fc36cc63d7c8bb65e007070ae3` (Batch 02). This handoff commit contains the three Batch 03 generated masters and notes, not a completed production batch.

## Preserved actual output

Three original high-resolution PNG character masters were generated before the stop. They are unreviewed/unoptimized works in progress. Original generated files remain in the cloud workspace; the copies below are committed for local access. Names are **provisional**, not registered permanent SQLite pose IDs yet.

| Master | Dimensions/mode | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| [POS-MOSES-WALK-STAFF.png](masters/POS-MOSES-WALK-STAFF.png) | 1024 × 1536 RGBA | 2,427,155 | `87a62af43ceca1d7aba0138f1796645a16efa30cfb29b7f87f46389f3f146cc1` |

Moses walking/explaining with held staff; provisional pose ID; character identity not yet registered. Source: `exec-d47e3f36-ccd8-4705-8314-aa75944971d0.png`.

| [POS-MARA-READ.png](masters/POS-MARA-READ.png) | 1024 × 1536 RGBA | 1,781,266 | `7549c2bf22d2123b1ea881ee0a234ef6718237b1c4a31a0e3694c7773afc2fe1` |

Modern teen Mara reading a held book; provisional pose ID; existing CHR-MARA identity reservation preserved. Source: `exec-31456c03-3136-433c-a277-0a455402752d.png`.

| [POS-JO-OFFER-HELP.png](masters/POS-JO-OFFER-HELP.png) | 1024 × 1536 RGBA | 2,026,858 | `5007e3bea5711ec167841dee2acc5c537fb9686d16a91baa6ccd50b335ea5b51` |

Modern child Jo offering help with a closed notebook; provisional pose ID; existing CHR-JO reservation preserved. Source: `exec-4d941d6c-ba42-47cf-80bb-70c3fa4ee700.png`.

The file reads and SHA-256 inventory above are preservation checks, not visual approval or production tests. No new artwork, WebP export or test suite was started after the stop.

## Interrupted action

The image-generation call for a modern adult female teacher/listening pose was aborted by the owner. **No teacher image file was returned or found in generated_images at handoff.** Do not count it as produced. Its intended identity was a distinct adult woman, not a recolor of Mara: deeper brown skin, broad cheekbones, dark low bun, cream blouse/ochre cardigan/navy trousers, calm listening gesture, upper-left light.

## State of Batch 03

- Generated masters: 3. New production WebP exports: 0. New SVG/printable files: 0. New scene compositions: 0.
- No Batch 03 SQL migration, registry records, generated browser catalog, offline pack or lesson binding was authored yet.
- No Batch 03 visual comparison, alpha-edge audit, compression comparison or phone/projector/offline verification was completed. Do not report the wider batch, game coverage or full curriculum artwork as complete.
- Previously approved artwork, Batch 01/02, all lesson/translation files, game logic, navigation, startup imports, SQLite schema and production master remain unchanged.

## Latest references read

- `claude/ministry-graphics` at `404182f60b4c97fd1bb47b3af8631c0ab74007ad`: approved F08/F10/F12 bindings, complete v50 art step, shared compositor and separate optional Save pictures pack.
- `claude/cool-curie-kzy8jy` at `4acf458` (resolve full SHA from git when needed): latest curriculum/project instructions. It lists **125 subjects**: F15, T41, J36, L13, R20. This is a curriculum inventory, **not illustrated coverage**.
- Local AGENTS.md, PLAN.md, QUALITY-STANDARDS.md; latest branch instructions/PLAN; GRAPHICS.md; visual standards; existing SQLite art validator and registry shape; relevant T12/T39/J07/L03/L05/R06/R16 teaching content.
- Read-only graphics reference checkout is `/workspace/fot-claude-graphics-reference` at404182f. Do not commit that worktree or its SQLite fixtures.

Curriculum and graphics branches differ: the curriculum branch still has earlier graphics/schema documentation and lacks foreground support; **use Claude's graphics branch for the agreed artwork schema and approved bindings**, not the stale graphics copy from the curriculum branch. Coordinate with Claude before reconciling versions. No branch was merged during this task.

## Shared SQLite authority — keep this architecture

Single authoritative registry: `children_course.payload.art.assets` and `.scenes` in FOT SQLite. No manually maintained scene JSON/catalog database; no new parallel tables. Binary WebP/SVG files remain separate. Pose records (`POS-*`) refer to their `CHR-*` identity using `of`. Asset metadata includes kind, status, file, size, anchor and attachment points; image profiles carry dimensions/bytes/hash. Scenes store permanent scene/lesson IDs, localized alt, size and ordered asset layers with positions/uniform scales/attachments. No animation or rigging.

The held staff/book/notebook are painted into whole poses for natural contact. Later registration should record baked contacts and object IDs; do not infer completed attachment coordinates or split these hands into rigs. Inspect actual art and choose anchors before authoring SQL.

`tools/fot_art.py` is Claude's shared build-time validator/compositor; approved-only output goes through `ministry/data/art.js` and his optional picture pack. Do not add a second production renderer/pack engine. Existing browser compositor under ministry/art is review-only. Keep English/Tagalog/Cebuano using the same files, artwork separately loaded, no addition to startup (last measured339/340KB).

Batch 02 proposed next migration slot v51 and additive `tools/fot_art_batch02.sql` in issue #19; it is not independently registered/applied to the owner's master. Batch 03 should coordinate additive SQL after Batch 02 through the **same next coordinated step**, rather than independently allocate a conflicting version. Owner production master was not supplied or altered.

## Continuation plan for local Codex

1. Read current remote AGENTS/PLAN/GRAPHICS/standards/schema and issue #19; preserve all approved identities and bindings. Work on the existing review branch, keep Claude's curriculum/translations/teaching/game logic separate.
2. Inspect the three masters together with approved FOT references. Check face identity, natural pose, hands, true alpha on light/dark, consistent upper-left lighting, scale/perspective and margins. They have not yet passed this gate.
3. Continue a substantial high-reuse batch: distinct adult teacher, ancient courtyard/wilderness/modern study settings, sheep/boat/basket, then coherent SVG game objects and A4 line artwork. These are **planned, not produced**. User prioritizes all five sections and does not require approval for each drawing.
4. Compare actual WebP compression at consistent dimensions, preserve original masters separately, register only reviewed IDs/geometry/files in canonical SQLite through additive SQL. Do not overwrite approved F08/F10/F12 or reuse Jesus/Moses as another named person.
5. Build meaningful passage-specific layered scenes and printable compositions from SQLite. Keep all scene placement definitions there. Use safe text margins for projection; never bake translated text into shared artwork. Do not invent game questions/answers/verse content; Claude owns those.
6. Export optional browser/graphics review packs through existing tools, measure bytes per cold scene and incremental reuse. Existing100KB lesson-art target and projection-budget question remain open; do not silently raise them. No large PNGs in ministry downloads.
7. Focused relevant tests and actual visual/offline/low-end checks after each major batch, counts/file sizes/real lesson coverage report, commit/push review work. Approval remains required before merge/publication.

## Prior test context (not Batch 03 results)

Batch 02:284 JS and123 Python tests passed, graphics browser checks passed, extracted review ZIP passed warm-offline checks. Three existing children/menu browser jobs failed before assertions due to Playwright ESM resolution. Those logs are in batch-02/evidence. No claim that the full targeted suite is green, and no new tests were run for this stopped artwork-only handoff.

## Coordination

[GitHub issue #19](https://github.com/prexyll/Bible-Encyclopedia/issues/19), latest Batch03 start note: https://github.com/prexyll/Bible-Encyclopedia/issues/19#issuecomment-8151546767 . No Claude acknowledgement of new migration registration has been assumed. Final stop/checkpoint details are posted there after push.
