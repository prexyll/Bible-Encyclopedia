# Graphics sample delivery and acceptance record

Status: ready for owner style review, not release approval. The owner has selected the hybrid direction and explicitly authorized pushing this review branch and its sample images to GitHub. Artwork, Jesus’ appearance, palette, matching character identities and visual standards remain pending independent review. No mass production, merge, PR, deployment or site publication is authorized.

Branch: `codex/ministry-graphics-style-review`. Base: `96acf8575533d489060b4bbba180338ea7b84c46`, the latest `claude/cool-curie-kzy8jy` head when checked before and after authoring. The final delivery commit is recorded in `/workspace/fot-graphics-delivery.json` and can also be read with `git rev-parse HEAD` on this branch.

## Scope and sources

Read current AGENTS.md, PLAN.md, QUALITY-STANDARDS.md, SPEED.md, TESTING.md, ministry GRAPHICS.md and revised PROPOSAL.md, course and art registries, all 15 BA English explanation sections and the RT-F10 lesson. The preserved sample creation and character-pose images were inspected from `preserve/children-youth-2026-12-27` (`7f323a8`), without modifying that branch. Existing samples are unapproved references, not reused production art. The prose planning status is older than the 15-subject course files; approval is not inferred from the presence of those files.

The practical goal is a reviewable art direction and reusable wordless sample collection, preserving permanent IDs and keeping every new image outside the application startup and standard offline download. The owner's current request authorizes simultaneous graphics samples, overriding the older sequential staging for this task. It does not authorize broad curriculum or runtime changes.

Changed files: the graphics-only note in PLAN.md; this review directory (concept image, guide, coverage plan, sample catalog, authoring/render helpers, local gallery and evidence); and ten SVGs under `ministry/art/`. Complete file list from the Claude base: `git diff --stat 96acf8575533d489060b4bbba180338ea7b84c46 HEAD`. No lesson, course, art source registry, game engine, navigation, database migration or runtime loader was changed. GRAPHICS.md itself stays unchanged to avoid a shared-file collision; the supplementary guide is proposed for later adoption.

## What to review

- `index.html`: full local gallery, opened over HTTP for verification.
- `style-concept.png`: generated six-panel art direction. Original generated reference; no third-party protected source artwork supplied or copied. This is a review-only PNG, never a production SVG or offline asset.
- `evidence/svg-collection.png`: contact sheet of the actual editable vector candidates.
- `sample-catalog.json`: paths, permanent character/scene IDs, proposed background/shared names and three-language alt drafts.
- `VISUAL-STANDARDS.md`: style, clothing, biblical safeguards, language, identity, file, loading and future animation rules.
- `FOUNDATIONS-COVERAGE.md`: all 15 subjects and compatible OT/NT reuse, with gaps explicitly planned rather than claimed complete.

The generated concept is more detailed than the ten simplified SVG candidates. Use the owner-selected hybrid division of media; harmonize and approve matching identities before mass production. Jesus has short hair, modest period clothing, no halo or devotional imagery. The F10 figures face one another on the bank; visual review corrected the first composition, whose feet appeared over water. It is a before-baptism scene, not a depiction of immersion. Backgrounds and appearances are imagined, not historically established portraits or locations.

## Verification

Environment: selected Cloud Linux workspace, Python 3, Node v24.22.3, installed system Chromium, installed Playwright resolved through CommonJS for the standalone render helper. No dependencies installed or application tests altered.

| Command/check | Result and limits |
| --- | --- |
| `python3 docs/children-youth-ministry/graphics-review/build-samples.py` | Pass: ten editable SVGs and catalog generated deterministically |
| XML parse with Python ElementTree | Pass: 10/10 valid SVG XML files |
| `node docs/children-youth-ministry/graphics-review/render-review.mjs` | Pass for local HTTP: 10/10 decoded, no page errors, zero external requests; byte limits, known character/scene IDs and three-language alt presence checked |
| Size | 18,451 raw bytes total for ten SVGs; largest 5,598 bytes, below provisional 30,000-byte individual ceiling. F08 scene 1,209; F10 scene 5,598. Each scene is standalone, not dependent on separate character downloads |
| Layout | Pass: no horizontal overflow at 360×800, 844×390, 1440×1000 and 1920×1080. Saved phone, landscape, desktop and projection-size screenshots |
| Visual inspection | Phone, desktop, five-theme surrounds and grayscale print simulation inspected. Clear silhouettes and unclipped content; SVG detail deliberately simpler than concept. Projection size render saved; physical projector/old phone/printer not tested |
| Five themes | Pass for simulated surrounds using actual `js/themes.js` values, linen plate fixed. Not runtime ministry integration |
| Grayscale A4 | PDF and print-media screenshot produced; screenshot inspected. PDF pagination and a physical printed copy still need owner/printer review |
| `file://` render | Blocked: managed Chromium returned `ERR_BLOCKED_BY_ADMINISTRATOR`. No policy bypass attempted. SVG source has no network dependencies; actual double-click behavior remains unverified |
| `node tests/run.mjs quick` | Failed overall: 2/5 jobs passed. 276 JavaScript tests passed, 0 failed/skipped; 114 Python tests passed. Three browser jobs failed before opening pages because `playwright` could not resolve from the tests' ESM import |
| `node tests/run.mjs targeted children` | Failed overall: 2/5 jobs passed. Same 276 JavaScript and 114 Python tests passed; three children/menu browser jobs failed on the same Playwright import. Failure logs retained; these are environment launch failures, not passed UI assertions |
| Startup size unit check | Pass in both unit runs: **339 KB of 340 KB**. Added startup artwork bytes: zero; startup/loader/manifest files unchanged against base |
| Protected files | Pass: `git diff --exit-code 96acf8575533d489060b4bbba180338ea7b84c46 -- index.html sw.js js ministry/view.js ministry/pack.js ministry/data content-review/children-youth tools/fot_children.py db offline-manifest.json offline.html` |
| `git diff --check` | Pass |
| Lowend/stress/release checks | Not run: no release, loading, animation or page-switch implementation changed |

`evidence/checks.json` contains exact sample measurements. `evidence/test-logs/` preserves the browser-launch failures and unit/database summaries. Full runner logs remain under `work/test-results/`. The two runner commands were launched independently and shared their ordinary log location; the per-failure folders distinguish every browser job. All failed before page assertions. No application defect is claimed from those launch failures.

## Remaining work and owner decision

Review the actual storybook and SVG samples, Jesus' appearance, the palette and character proportions under the owner-selected hybrid approach. Matching identities across the two treatments remain an acceptance requirement. User approval is explicitly required before mass production and before merge/publication. The style proposal does not require approval to inspect or download.

Not yet approved or verified: Tagalog/Cebuano alt text, doctrine and historical review of future scenes, physical classroom use, true file-protocol behavior, optional offline artwork-pack integration, browser regression assertions, print pagination. The existing runtime still uses its previous content behavior; these samples are deliberately discoverable only in the separate graphics review gallery. No animation system or full Foundations/OT/NT collection is claimed complete.

After style approval, finish a small next batch under the existing registry IDs, then coordinate registry/export/optional pack integration with Claude. Do not reference the review-only PNG or this evidence directory from the released application.

## Hybrid direction and GitHub review update

Owner selected richer storybook art for Bible stories/scenes, lesson illustrations and classroom presentations, and lightweight SVG for games/quizzes, teaching objects, diagrams and interactive activities. Both must share appearances, clothing, proportions and palette; all artwork stays separately downloadable, language-neutral and outside startup. Only graphics review documents/gallery wording changed in this follow-up; the original sample pixels and vectors are preserved for independent review. `README.md` embeds the actual sample sheets directly in GitHub.

Follow-up verification: read back the edited guide and gallery; validate gallery HTML and local image targets, parse the catalog and all ten SVGs, verify the protected-file diff is empty, and run `git diff --check`. Runtime tests were not repeated for this documentation-only update; earlier failures and limitations above remain. Pushing the review branch is explicitly authorized; merge and site publication are not.
