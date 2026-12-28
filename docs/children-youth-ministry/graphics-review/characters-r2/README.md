# Revised character comparison — final visual approval requested

Hybrid direction and palette are **provisionally approved**. These revised individual character identities are **not yet approved for mass production**.

![Each row shows the same revised character in storybook WebP and actual lightweight SVG: Jesus, Philip, Ethiopian officer.](evidence/comparison.png)

[Open full-size comparison](evidence/comparison.png) · [Mobile comparison](evidence/mobile.png) · [Projection-size rendering](evidence/projector.png) · [Local comparison gallery](index.html)

## Individual identities

| Permanent ID | Face and build | Expression and pose | Clothing identity in both treatments |
| --- | --- | --- | --- |
| `CHR-JESUS` | Long oval face, short dark waves above collar, tapered short beard; balanced medium build | Calm smile and relaxed open-hand teaching gesture, other arm at side | Plain cream tunic, olive diagonal mantle, simple sandals; no halo or devotional imagery |
| `CHR-PHILIP` | Narrow angular face, high temples, gray-brown side hair and pointed beard; lean wiry build | Thoughtful engaged expression, forward step, rolled scroll tucked under one arm, free hand explaining low | Plain cream tunic, clay mantle with low crossing fold, sandals |
| `CHR-ETHIOPIAN` | Broad clean-shaven face, fuller cheeks, short close curls; broad shoulders and stronger build | Attentive lifted brows, slight smile, grounded stance, both hands holding open blank scroll | Plain cream tunic, blue diagonal mantle, sandals; no crown, jewelry or invented court uniform |

The previous shared `person()` template has been removed. `../character_masters.py` contains separate face, body, garment and pose constructions for each person; only basic path/ellipse helpers are shared. The storybook images were generated with each revised SVG as its individual reference. The comparison places the actual exported WebP next to the actual SVG, rather than a generated imitation of vector art.

These faces, ages, builds and clothing details are artistic interpretations, not portraits established by Scripture. All three are adults. Richer shading adds volume, anatomy and fabric detail; review whether each simplified vector preserves the same identity. Identity consistency is a visual approval decision, not a claim of pixel-exact geometric equality. No final character lock or full-collection production is inferred from provisional approval.

## WebP export decision

Detailed production-format samples are **WebP**, with SVG retained for interactive use. [Compression face-detail comparison](evidence/compression-detail.png) shows original masters and independently decoded quality 65/80/90 candidates. [Measured records](evidence/compression-measurements.json) include exact dimensions, bytes, master/export SHA-256 and RGB error; the error metric supports, rather than replaces, visual inspection.

| Character | Original PNG master | WebP q65 | Selected WebP q80 | WebP q90 |
| --- | ---: | ---: | ---: | ---: |
| Jesus | 1,747,260 B | 50,026 B | **76,612 B** | 147,712 B |
| Philip | 1,693,895 B | 48,232 B | **71,874 B** | 138,154 B |
| Ethiopian officer | 1,949,420 B | 53,366 B | **80,130 B** | 160,676 B |

Quality 65 softens fine facial/hair texture most visibly in the officer's portrait. Quality 80 preserves that detail better in the enlarged comparison. Quality 90 adds finer texture at roughly twice the total size; selected q80 uses 228,616 bytes versus 446,542 bytes at q90 (48.8% less). No resizing, upscaling, cropping, retouching or palette conversion was applied during export. Sources are 895 × 1756 (Jesus) and 896 × 1755 (Philip/officer); all pixels are retained in the production-format candidates. WebP method 6, q80 is a choice for these portraits, not a universal setting for detailed scenes or backgrounds.

At mobile display size the selected images retain facial identity and clothing contours; the full-size/projection simulation uses the same files. These are screen simulations, not a physical classroom projector acceptance test. Original masters remain separately under [masters/](masters/), never in the production candidate directory or sample artwork download. This preserves the original generation resolution; no higher-resolution source is claimed.

## Files and offline behavior

- Actual WebP candidates: [`ministry/art/storybook/characters/`](../../../../ministry/art/storybook/characters/).
- Actual vectors: [`ministry/art/characters/`](../../../../ministry/art/characters/).
- Authoring source: [`character_masters.py`](../character_masters.py). Rebuild vectors/catalog with `python3 docs/children-youth-ministry/graphics-review/build-samples.py`.
- Reproduce WebP exports/comparison measurements with `python3 docs/children-youth-ministry/graphics-review/characters-r2/export-webp.py`. The preserved masters are inputs.
- Render verification with `node docs/children-youth-ministry/graphics-review/characters-r2/render-characters.mjs`. Requires the environment's Playwright and Chromium.

One wordless asset per identity/format serves all three languages. Captions, labels and alt text remain outside the images. No new lesson/scene IDs were invented. Existing F10 sample SVG is reassembled from the revised Philip/officer groups for sample consistency; it is not a new lesson illustration batch. The authoritative lesson/art registry remains untouched.

All six files decoded successfully in a browser with its network disabled, from local byte buffers. [Checks](evidence/checks.json) record decoded sizes and no external requests or page errors during the comparison. This proves self-contained SVG/WebP decoding; optional ministry-pack download, caching, update, removal and end-to-end offline navigation remain Claude's integration work and are **not** claimed tested here. Production-format samples are separately stored, with no startup or standard-download references added. PNG masters, comparison candidates and review screenshots are excluded from the candidate-only download.

Review requested: approve or revise each identity, the matched appearance across the two treatments, the poses/clothing and the WebP quality before full artwork production. No merge, deployment or site publication is authorized.
