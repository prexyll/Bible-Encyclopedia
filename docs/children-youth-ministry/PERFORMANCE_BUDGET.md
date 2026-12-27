# Performance budget

Existing hard limit: 340 KB by `tests/speed.test.mjs`. v241 release record: 339 KB first page, startup ~0.96 s new reader at 6× CPU slowdown in its test and 18 MB after a tour and search. These are historical measurements from PLAN.md. The isolated review has no production route. Integrating after approval must show 0 bytes of ministry content before entry and a passing existing speed test.

| Proposed initial cap | Budget |
| --- | --- |
| Entry shell and track index | ≤ 25 KiB compressed combined, no full-size illustration |
| First lesson excluding shared Bible books | ≤ 100 KiB transferred, including one display image |
| Activity controller | ≤ 15 KiB compressed, on demand |
| Standard illustration | ≤ 70 KiB at 960 px wide, separate small derivatives and opt-in print art |
| Pack per track/locale | ≤ 12 MiB including one screen illustration per week average; display estimate before install |
| Added retained heap | ≤ 8 MiB after 20 open/return cycles versus matching control, no monotonic growth |
| Interaction | Aim ≤ 200 ms from click/key to visible feedback at 6× slowdown for loaded lesson tasks |

Measure cold startup and first lesson, warm reload, offline restore, compressed transfer, decoded size and peak/retained heap. Use low-end test conditions (4× and 6× CPU, 128 MB test setting, weak and broken connectivity), compare the same device and repeated runs, and record actual phone separately. Resize/crop before compressing, lazy-decode visible art, avoid background gradients on large bitmaps where unnecessary, and cache shared assets once. Maintain an accessible text fallback for images and retry controls. Budget entries are proposal targets, subject to actual prototype measurements and owner acceptance.
