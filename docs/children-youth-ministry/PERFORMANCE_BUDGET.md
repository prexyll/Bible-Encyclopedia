# Children & Youth Ministry performance budget

Permanent performance requirements with budget targets approved in principle, based on the review at `ec1927d`. The figures govern planning and a future production slice. Integration and mass lesson production require separate approval.

## Hard limits

| Area | Limit and release check |
| --- | --- |
| Critical FOT startup | **340 KB** in the unchanged `tests/speed.test.mjs` metric (gzip bytes ÷ 1,024). **0 ministry asset requests and 0 ministry payload bytes** before the user enters the ministry or explicitly starts an offline download that includes it. Apply the same gate to installed, returning and updating users. Opening the unified menu may retrieve size metadata on demand. No earlier content precache, prefetch, parsing or artwork decode. |
| Mandatory FOT offline install | **0 added ministry files or bytes** in core offline and existing library manifests. Compare the mandatory files and byte count to the control build. Standard FOT must retain its existing resource scope. Complete FOT is an explicit combined selection in the same app. |
| Ministry entry | **25 KiB** gzip for shell and the first index. Keep the first index lightweight. Fetch only the selected track and then only the chosen lesson and locale. |
| First illustrated lesson | **100 KiB** compressed transfer including one display illustration and excluding a Bible book requested separately through FOT. Data for quizzes, games, guides, print recipes or slides loads individually when opened. |
| Shared optional resources | **96 KiB** compressed total and **320 KiB** verified stored content per installation for the first edition of the manager, shared engines, print layouts and indices. Share files across packs and all three languages. Pay once for a verified shared object. Activity controllers within this limit are capped at **15 KiB** compressed and print controllers/templates at **20 KiB** compressed. Reuse FOT assets already installed. |
| Standard complete offline lesson | **96 KiB** compressed and **128 KiB** verified stored payload per lesson/locale, excluding the shared resources above. Wire allocation **16 KiB** for all required teaching, Scripture, quiz, game, guide, slide and print-recipe data, **72 KiB** for standard art, **8 KiB** for metadata and reserve. Art used across multiple surfaces is stored once. |
| WebP delivery | **70 KiB** standard hero target, with responsive sizes and art reused across reader, activity, slide and print. Enable an optional higher-resolution rendition only if the approved display or print proof requires it. Measure and quote it separately. Keep full-quality original PNGs in the archive. |
| Bulk optional sizes | Show verified missing payload bytes before any scope starts. Quote Standard FOT, Children & Youth Ministry (individual lesson, curriculum group or age group), and Complete FOT (Standard plus the complete ministry library) from the distinct missing objects. The full ministry planning target is **14.72 MiB per language**, including shared resources when absent, subject to first-unit measurements and owner review. Share artwork and reusable assets across all three languages. Quote extra selected locales or print renditions separately where applicable. |
| Automatic updates | **0 redownloaded unchanged artwork bytes** for normal core or ministry updates. Test a core-only update, text-only update and replacement of exactly one art object. A known missing or corrupt object may be recovered and counted separately. |
| FOT before ministry entry | Median startup wall time **≤ 3%** and p95 **≤ 5%** above the baseline. Median browser process CPU time **≤ 5%** above baseline and settled JS heap **≤ 1 MiB** above baseline. Investigate any regression distinguishable from run-to-run noise. Keep existing FOT reading, search, timeline and presentation checks green. |
| While in ministry | Loaded inputs show response or feedback within **200 ms p95** at 6× CPU throttle. After 20 ministry open/return cycles, **≤ 8 MiB** added retained JS heap versus the matching control and no monotonic growth. Waits on network report loading/retry and keep navigation usable. |

The transport caps use compressed response bodies. The stored caps count unique verified content after HTTP content decoding, before browser or OS overhead. Quote actual missing body bytes for the representation served, report incremental stored payload separately, and explain that headers and retries can add traffic. Ask for an explicit budget review if the visual proof fails within a target. Choose a better crop, dimensions or encoding first and reuse art where it fits the instruction. A source master is preserved even when several approved derivatives exist.

## Measured at ec1927d

### File measurements

| Review asset | PNG master | WebP used by the reader |
| --- | ---: | ---: |
| Creation meadow | 2,994,933 B | 64,104 B |
| David at the brook | 3,556,603 B | 61,450 B |
| A quiet study | 2,578,297 B | 36,800 B |
| Character and material study | 3,348,608 B | Reference proof only |
| David pose revision | 2,743,442 B | Supporting print and reference samples |
| Hare coloring page | 1,039,978 B | 65,380 B print proof |

The six masters total **16,261,861 B (15.51 MiB)**. All nine review WebPs total **950,306 B (0.91 MiB)**, including reference art and print derivatives. The three reader derivatives total **162,354 B**, an average of **52.85 KiB**. The isolated preview folder’s runtime/sample files total **1,026,819 B** on disk excluding PNG masters and its check harness. This is a file inventory, not a measured installed browser pack.

Each pilot's lesson, quiz, game, guide, slides and one Scripture edition, serialized and gzip-compressed independently, total **2,575–3,470 B** across the observed combinations. That figure excludes print recipe data, shared controllers, duplicated registrations, markup and illustrations. It is evidence for sizing, not a shipping pack measurement.

### Baseline browser and network sample

The repository speed check passed **4/4**, reporting **339 KB of 340 KB**. It sums the initial declared script/style/data gzip sizes. The browser’s separate network observation counts all requests through first network idle, including deferred resources. It uses a different measurement window.

| Profile and route | Ready | Chrome process CPU | JS heap at idle | Encoded bodies | Transferred bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4× / 1.6 Mbps · FOT timeline | 3.20 s | 9.23 CPU-s | 8.41 MiB | 865,719 B | 883,419 B |
| 4× / 1.6 Mbps · isolated ministry home | 0.73 s | 2.50 CPU-s | 2.54 MiB | 182,475 B | 184,875 B |
| 4× / 1.6 Mbps · isolated David lesson | 0.85 s | 1.92 CPU-s | 2.31 MiB | 81,571 B | 83,371 B |
| 6× / 0.8 Mbps · FOT timeline | 6.10 s | 16.08 CPU-s | 10.71 MiB | 865,719 B | 883,419 B |
| 6× / 0.8 Mbps · isolated ministry home | 1.25 s | 4.09 CPU-s | 2.54 MiB | 182,475 B | 184,875 B |
| 6× / 0.8 Mbps · isolated David lesson | 1.65 s | 3.18 CPU-s | 2.56 MiB | 81,571 B | 83,371 B |

Windows Chrome, 390 × 844 viewport, three cold trials per row, local gzip HTTP, 150/300 ms latency, fresh browser contexts with cache and service workers blocked. Ready means the target route attached and painted two frames. CPU is the summed Chrome process time delta through network idle, which can exceed elapsed time on multiple cores. Origin managed storage reported 0 B in this disabled-cache setup. The six FOT baseline trials recorded zero ministry requests. [Raw timing sample](evidence/performance-measurements.json) · [File and data inventory](evidence/file-inventory.json)

The isolated home’s **182,475 B** payload exceeds the production entry target because the prototype eagerly loads three images and bundled pilot data. The future entry shell must defer those requests. Standalone measurements do not establish integrated performance or installed pack storage.

## Planning estimate for all 156 lessons

One locale, blank ministry cache. The working estimate uses **75 KiB per lesson** (rounded measured mean for one screen illustration, plus allowance for teaching data, metadata and small reused art) and **96 KiB** shared. The provisional wire ceiling uses **96 KiB** per lesson and **96 KiB** shared. Confirm the **14.72 MiB** library target against measured production content before commissioning the series. Stored payload ceiling uses **128 KiB** per lesson and **320 KiB** shared. The arithmetic assumes every lesson has its own standard allocation and conservatively grants no cross-lesson sharing. A real quote subtracts verified objects already installed.

| Optional scope | Planning count | Estimated first transfer | Hard transfer ceiling | Hard installed payload ceiling |
| --- | ---: | ---: | ---: | ---: |
| Individual lesson | 1 | 171 KiB | 192 KiB | 448 KiB |
| Curriculum group | 7–10 | 621–846 KiB | 768–1,056 KiB | 1,216–1,600 KiB |
| Age group | 52 | 3.90 MiB | 4.97 MiB | 6.81 MiB |
| Complete ministry library, ministry component of Complete FOT | 156 | 11.52 MiB | 14.72 MiB | 19.81 MiB |

These are ministry-only projections. Each menu option displays an actual remaining size calculated from its selection and verified cache, including Standard FOT resources for Complete FOT. Calculate the combined quote from the union of required object IDs. Extra languages add content objects only where they are distinct. The three-language size is computed from that union and does not triple the artwork allocation. The estimate excludes optional high-resolution renditions, other FOT libraries, HTTP overhead and replacement staging. Allow space for missing verified objects plus the active package retained during update. Show a specific warning when estimated free space is inadequate. Measure active, staged and reclaimed storage in the first real pack pilot.

## Tests required before expanding production

1. Measure approved baseline and candidate on the same machine, pairing at least 20 cold and 20 warm runs for median and p95 under desktop and 4×/6× low-end settings. Record startup, CPU, live/peak/retained heap, cache and disk usage, response size, transmitted bytes and request names. Include the FOT 128 MB simulation, 1.6/0.8 Mbps and delayed/interrupted connection profiles, plus one physical older device before release.
2. Trace fresh FOT startup, startup with an installed pack, startup with an update available, and startup with failed connectivity. Verify zero ministry requests before ministry entry or an explicit ministry-containing offline request and zero added bytes in Standard FOT. Re-run existing FOT speed, update and offline checks.
3. Start with a real complete lesson package and verify its quote, stored payload, and browser persistence by reopening with internet disconnected. Open the reader, Scripture, games, quizzes, print preview, teacher guide and full slide deck. Repeat after interruption/retry and after removing the lesson from an overlapping scope. Quote each unified menu choice in an empty, partially cached and fully cached state. Check that Complete FOT resolves the same required objects as the component packs and transfers each missing object once, including after an edition change.
4. Switch an installed pilot across a core-only update, a text-only ministry update and a one-image change. Assert unchanged art requested zero times, a failed update retains the verified revision, and progress and the core cache survive removal and upgrade. Inspect quota warning, cancellation, retry and evicted-file recovery.
5. Before approving work on the 156 full lessons, submit the first approved unit's measured wire, disk and decode sizes (median, p95 and maximum), visual proofs for all target crops and representative print, the revised 52- and 156-lesson projections against the 14.72 MiB target per language, and the marginal size of a second and third language. Preserve illustration quality and review any proposed budget exception before expanding production. The current estimate is for review only.
