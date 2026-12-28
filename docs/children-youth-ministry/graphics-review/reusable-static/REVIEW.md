# Reusable static artwork review

[Actual layered export](evidence/layered-composition.png) · [Working comparison](index.html) · [Architecture and quantities](ARCHITECTURE.md)

Four original painted components demonstrate Philip explaining Scripture to the Ethiopian officer beside water. Their whole poses, detailed background and foreground are separate WebP files. Previous approved artwork remains unchanged. Masters are retained separately. No Bible Doodle Studio drawings or rendering code were imported.

## Verification

- Prior isolated prototype: integrity/FKs OK and 608-file parity passed. After aligning with Claude’s nested registry, full replay/export and final 608-file parity verification also succeeded. No new tables, lesson edits or owner-master writes.
- 284 JavaScript unit tests and 122 Python tests passed after the shared-registry alignment.
- Static proof browser checks passed: mobile/projection layouts, alpha on light/dark, cached reuse across languages, warm offline recomposition, missing-file fallback, disposal lifecycle and 6x slowed CPU.
- Three existing ministry/menu browser jobs could not launch because their Playwright import was unavailable. Their failure logs are included. They did not reach assertions; the complete targeted run is not green.
- Startup remains 339 KB / 340 KB; no main app art imports were added.

## Pending approval and integration

This is review-only, not production activation. The production master and Claude's current lesson renderer/pack system have not been changed. Installed optional-pack save/remove/update, physical phones/projectors and direct file-browser use remain unverified. Managed Chromium blocked file URLs.

Cold proof images total 315,688 bytes for lesson quality and 917,076 bytes for projection. Layering is heavier on first use than the prior flattened F10 sample; the proposed 350 KB cold-scene allowance needs owner approval. Do not mass produce against an unapproved budget.

Proposed ceiling: 27 reusable components in the pilot; 108 including the pilot for Foundations, with up to 18 SQLite compositions. At most two exceptional complete paintings require separate approval. Quantities are proposals, not a production quota. Review the composition, edges, identity consistency and budget before continuing.

Claude branch `a5a1d82` now includes T11–T15 English drafts and safety corrections. These inform later artwork planning only; no curriculum approval is implied. No merge or publication.
