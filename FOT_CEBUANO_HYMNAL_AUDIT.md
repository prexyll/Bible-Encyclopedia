# FOT Cebuano Hymnal — private formatting audit (2026-12-21)

Audit performed against the owner's recovered `ceb_hymnal_review.json` in a private working environment. **No lyric text, password, or original JSON is committed here.**

| Metric | Count |
| --- | ---: |
| Source hymn records | 254 |
| Unique hymn numbers | 254 |
| Explicit numbered stanza blocks | 911 |
| Explicitly marked chorus/refrain blocks | 160 |
| Unclassified blocks | 269 |
| Hymns with at least one unclassified block | 252 |

These counts use blank-line blocks and conservative first-line patterns from `tools/fot_review_private_hymn_blocks.py`. Unclassified does **not** mean incorrect lyrics: attribution/author credits, special instructions, and unmarked text may all be counted. Manual validation is required before inferring any new stanza boundaries.

## Follow-up

- Classify end-of-hymn attribution separately from lyric slides, without modifying or losing the original source body.
- Preserve exceptional refrain instructions, including songs where the refrain is sung before stanza one or only after particular stanzas.
- Keep the protected lyrics out of GitHub and public deployment. Only encrypted ciphertext may be hosted after owner approval.
- Run actual-content browser review privately, then test Preview/Live and service schedule in the shared Presentation Control Center.
