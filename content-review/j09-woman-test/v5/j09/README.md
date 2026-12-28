# J09: v5 woman, ready for review

Status (2026-12-28): prepared on the review branch. **Not applied** to any registry, not merged, not published.

| File | What it is |
| --- | --- |
| `ministry-art/characters/CHR-SAMARITAN-WOMAN/` | Lesson (432 x 623) and projection (680 x 980) WebP, same names and sizes as the current pose |
| `fot_art_j09_woman_v5.sql` | Draft patch for that one asset; status stays `draft`; apply after Batch 09 |
| `SCN-J09-BA-01.jpg` | The scene built from the registry's layers with the new picture |
| `prepare.py` | Rebuilds these and tests the patch |

Tested on a throwaway registry built from the graphics branches: the patch changes only
`POS-SAMARITAN-WOMAN-TALK`, a second run changes nothing, `fot_art.check` passes and approved output is unchanged.
The scene layers are not changed; LE, BA and RT of J09 use the same ones.

| Measured | Before | v5 |
| --- | --- | --- |
| Lesson WebP | 19,006 B | 24,880 B |
| Projection WebP | 21,104 B | 44,368 B |

All four J09 lesson pictures together: 59,944 B (proposed lesson limit 100 KB).

To use it (on the graphics branch that holds Batch 09, by whoever owns that branch): copy the two WebPs to
`ministry/art/`, add the SQL after `tools/fot_art_batch09_samaria.sql`. Running Batch 09's `render-samaria.py`
again would write the old picture over these files.

Not checked: in the app, on a phone, projector or print, or in the five themes. The picture includes a soft ground
shadow.
