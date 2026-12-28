# One authoritative SQLite artwork registry

Aligned with Claude review commit `a5a1d82` and `tools/fot_art.py`: the sole maintained registry is `children_course.payload.art.assets` and `.scenes` in the FOT SQLite master. No new tables or maintained scene JSON database. Actual WebP/SVG files remain separate. The owner master was not supplied or changed.

## Existing schema reviewed

`children_course` already owns the course/art payload; `children_lesson` owns lesson text. `visual`/`visual_link` are numbered teaching diagrams; `source_asset` is provenance and `media_asset` is generic media. None should become a duplicate character/scene registry. This proof adds no table and changes no lesson row or non-art course field.

## Shared canonical records

- `art.assets`: planned character identities; separate `POS-PHILIP-EXPLAIN-OPENHAND` and `POS-ETHIOPIAN-READ-SCROLL` records with `of` character IDs; background, foreground and scroll objects.
- Assets retain Claude's `kind`, `status`, `file`, `size`, pixel `anchor` and `points` contract. Add measured `profiles` (lesson/projection path, dimensions, bytes, SHA-256), lighting, expression, and baked object-contact metadata. The foreground kind extends the same registry with the existing `FG-*` ID; it is not a second registry.
- `art.scenes`: lesson, age, status, size, multilingual alt and ordered layers. Each layer references the canonical asset/pose ID, position in scene units, uniform scale and layer order. No animation or rigging.
- Painted hand/scroll contact is part of the whole static pose, with an object reference and contact point. SVG scroll is for interactive use; it is not floated over the painted hands.

`tools/fot_static_art_v50.sql` is a reviewed, data-only versioned enrichment of these exact structures. Planned reservations preserve existing identity fields. New poses and this proof scene remain draft. Historical v49 is not rewritten. The owner must review v50 with Claude before applying it to the shared master.

## Export path

`tools/fot_static_art.py` reads SQLite only and validates against the shared `fot_art` contract. It automatically derives the small review runtime catalog and normalized scene script from canonical assets/scenes; these are generated views, never authoring sources. `fot_children.render(db)` invokes the exporter; `fot_master` copies only referenced WebP/SVG files and verifies measured identities. PNG masters stay in review documentation.

Generated browser files are `ministry/art/data/library.js` and `SCN-F10-RT-01.js`. The proof page loads them and the standalone static compositor. Claude's ordinary lesson loader, game engines, pack UI, navigation and service worker are unchanged. No startup imports are added. Installing/removing the optional art pack still needs coordinated integration and tests; warm browser-cache offline reuse is verified, not an installed-pack claim.

## Concurrent branch update

Claude's latest review branch introduced this nested registry and its own approved-only art export after the initial graphics proof was developed. This proof was adjusted to use the same authoritative structure, rather than retaining a competing flat registry. `tools/fot_art.py` matches Claude's shared validator/composer with one proposed foreground-kind addition. This is FOT code, not Bible Doodle Studio code. The review adapter remains separate from his production loader and exports draft data only for this explicitly opened review page.

[Verification and limits](REVIEW.md) · [Production quantities and budgets](ARCHITECTURE.md) · [Coordination issue #19](https://github.com/prexyll/Bible-Encyclopedia/issues/19)
