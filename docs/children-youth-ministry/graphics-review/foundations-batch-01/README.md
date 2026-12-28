# Foundations artwork batch 01 — final scene approval requested

Three meaningful lesson moments, using the approved revision-2 character specifications. These are new **scene candidates**, not approval for a full collection, runtime integration, merge or publication.

![Actual exported storybook WebPs beside the actual SVG companions for F08 gift, F10 Scripture before baptism, and F12 Jesus teaching prayer.](evidence/comparison.png)

[Open full-size comparison](evidence/comparison.png) · [Mobile view](evidence/mobile.png) · [Compression comparison](evidence/compression-comparison.png) · [Standalone local gallery](index.html)

## What each picture teaches

| Permanent scene ID | Actual lesson connection | Passage/context and safeguards |
| --- | --- | --- |
| `SCN-F08-LE-01` (existing) | LE-F08 “A gift”: giver offers, child receives without payment | Ephesians 2:8–9 classroom analogy. Ordinary human hands, not God's physical hands; not a historical Bible event. No money, earning or works shown |
| `SCN-F10-RT-01` (existing) | RT-F10 “Right candidate”: Philip explains Scripture before baptism | Acts 8:35–38. Philip and the officer on dry ground with an open scroll, hearing/understanding before water. Not an immersion demonstration and not a claim that baptism saves |
| `SCN-F12-BA-01` (new registry reservation) | BA-F12 “A pattern, not a charm”: Jesus teaches listeners about prayer | Matthew 6:5–15; Jesus seated, consistent with Matthew 5:1 introducing the Sermon on the Mount. No human Father, halo or magical prayer gesture |

Initially read at `e3c7363`, then rechecked against Claude source branch `75f1cbe757316c9e080a049d03f52fac175770c1`, (the three lesson texts and art registry were unchanged), including the actual LE-F08, RT-F10 and BA-F12 explanations and the curriculum/graphics guidance. These scenes supplement those texts; they do not introduce a substitute lesson or imply the pictures explain every doctrine by themselves. The exact appearances, two unnamed listeners, landscape and objects are illustrative choices. No identities are assigned to the unnamed listeners.

## Identity and treatment consistency

Jesus retains the approved short wavy hair, oval face, short tapered beard, plain cream tunic, olive mantle and simple sandals. Philip remains lean, with high temples, angular face, gray pointed beard and clay mantle; the officer remains broad-shouldered and clean-shaven, with close curls and a blue mantle. The original character masters and approved q80 portrait files are unchanged.

The storybook images used the approved portraits as references. The SVGs reuse the approved identity geometry with new scene actions: seated Jesus, Philip explaining without a second scroll, and the officer holding Scripture. The officer is not mirrored, so the mantle remains on the same shoulder. Garment colors and identities stay consistent; surface texture and secondary landscape detail are simplified in SVG. This is a visual correspondence, not a claim of pixel-identical poses or facial geometry. Please review the actual exported pairs.

F12's initial standing composition was corrected to seated during biblical-context review; its superseded master is preserved under `masters/superseded/` but never exported. An SVG fill gap and mirrored mantle were caught during visual review and corrected before this comparison.

## Measured exports and quality choice

| Scene | Lesson WebP (960 × 640) | SVG companion | Both together | Projection WebP (1536 × 1024, q80) |
| --- | ---: | ---: | ---: | ---: |
| F08 gift | 53,920 B · q80 | 2,032 B | 55,952 B | 130,750 B |
| F10 Scripture | 81,640 B · q75 | 6,856 B | 88,496 B | 227,406 B |
| F12 prayer | 86,028 B · q80 | 6,011 B | 92,039 B | 175,596 B |

The lesson WebPs and SVGs are alternatives by use, not a request to load both. Even their combined bytes fit the provisional 100,000-byte lesson-art ceiling for each of these lessons; SVGs fit the 30,000-byte drawing ceiling. The larger native projection candidates **exceed that lesson ceiling**. They are separately stored review variants and require an explicit presentation-budget decision before integration; no limit is raised or production loader changed here. They must never be prefetched into ordinary lesson use.

Compared actual 960 px WebPs at q65/q75/q80 and native q65/q80 against original masters. [Measurements](batch-manifest.json) record bytes, dimensions, quality, raw SHA-256 and a supporting RGB error metric. F10 at q80 was 103,822 B before even adding an SVG; q75 retains readable faces, hair, garment outlines and the scroll at 81,640 B. The other two lesson q80 variants remain below budget. Native q80 retains finer texture for projection review; q65 softens that texture more visibly. Q80 approval for earlier portraits was not treated as a universal scene-compression rule.

Lesson WebPs total **221,588 B**, SVG companions **14,899 B**, and all three optional projection candidates **533,752 B**. All nine candidates together are **770,239 B**. This is a three-lesson batch total, not a per-lesson download or startup addition. Original high-resolution PNG masters are preserved under `masters/`, entirely outside production artwork paths/downloads. No PNG production exception is needed.

## Offline, language and registry handoff

All pictures are wordless, shared by English, Tagalog and Cebuano. [Manifest](batch-manifest.json) includes three-language alt drafts, with Tagalog/Cebuano clearly pending native review. Production-format files are in `ministry/art/storybook/scenes/` and `ministry/art/scenes/`. Masters, comparison candidates and screenshots are review-only files.

All nine candidates decoded with browser networking disabled from local bytes. This verifies self-contained WebP/SVG files; it does not claim that Claude's optional pack has installed, updated or removed them. No startup, standard offline download or pack implementation is changed. A candidate-only review ZIP is separately supplied in the chat, with no PNG masters or review screenshots.

[Registry/offline coordination issue #19](https://github.com/prexyll/Bible-Encyclopedia/issues/19) and [integration handoff](INTEGRATION-HANDOFF.md) are limited to scene registration and later optional-art integration. Only the null F12 reservation is added to `content-review/children-youth/art.json` on this graphics branch; every `illustration`, `animation` and `alt` remains null pending approval and coordinated export. No curriculum, game logic, migration, renderer or navigation is edited. Posting a handoff does not mean Claude has acknowledged or implemented it.

## Verification and remaining approval

- Pass: actual comparison/projection/compression renders, no horizontal overflow at phone portrait/landscape and desktop sizes; no external requests or page errors. Actual mobile, comparison, projection and enlarged compression views inspected.
- Pass: nine offline byte decodes, valid standalone SVG XML, permanent ID/character references, locale fields, byte sizes and raw file hashes; no script, embedded bitmap, text or external SVG reference. Exact evidence in `evidence/checks.json`.
- Pass: `node tests/run.mjs targeted children` unit **276/276**, Python database **114/114**. Startup check **339 KB of 340 KB**. Three application browser jobs fail before assertions on the unchanged Playwright ESM import; runner overall **2/5 jobs passed**, not a full pass. Logs retained in `evidence/test-logs/`.
- Pass: protected-file comparison against graphics base `e5feb51`, except the explicitly permitted null registry reservation; `git diff --check`.
- Not run: physical projector, physical printer, native-language alt review, pack lifecycle/integration, full/lowend/stress release suites. This is not a release and no loading, update, game or navigation implementation changed. Direct `file://` remains unverified because of managed Chromium policy; the standalone files use no network dependencies.

Please approve or revise the scene actions, character matching, SVG simplifications and exported quality. Separately decide whether the larger projection variants may use a presentation-specific budget; ordinary lesson-art limits remain unchanged. Mass production, integration, merge and publication wait for the owner's next approval.
