# Compact prophecy performance results

Application source tested: `7b7f381668856683ee296fc456b1ddc5d61baab7` (v98).

[Successful cloud run](https://github.com/prexyll/Bible-Encyclopedia/actions/runs/50639368918) · [Full-size screenshots](https://github.com/prexyll/Bible-Encyclopedia/actions/runs/50639368918/artifacts/17371835939) · [Raw benchmark trials and medians](https://github.com/prexyll/Bible-Encyclopedia/actions/runs/50639368918/artifacts/17371596688).

All 32 original v87 tests passed in the baseline checkout. All 45 current tests passed: the existing 40 plus five compact-group/performance regression tests. Responsive browser checks passed at desktop 1440×1000, tablet 768×1024, phone 390×844 and landscape 844×390, including touch selection, outside dismissal, fixed-height grouping, category visibility, zoom, theme persistence, language switching, no hover-driven chart rebuild, retained Bible-lane DOM during category changes, route-exit cleanup, offline Bible reading and file opening. The preservation diff confirms unchanged db/, data/ and illustration source files.

The prophecy lane remains 200px with all 50 connections enabled. It does not grow with the number of names. Visible names group according to available screen space; floating lists stay outside layout.

## Method

Three fresh-context trials per version/profile; values below are medians from one GitHub-hosted Chromium run. “v87” is approved main `a167aecc82943155b3c226380569873f5ce9cb19`; “Before” is the owner-tested stacked-label branch `0ddb66d4ef04543d026e94ca5e8318184f3db920`; “After” is the source commit above.

Mobile uses 6× CPU throttling and touch emulation. It is not a physical low-end computer/phone test. Browser, host load, filesystem caches and the small sample size affect absolute timings. Frame-based interactions include two animation frames for settling, so results near 33ms are effectively at that measurement floor. Hover and theme bursts are synthetic stress cases, not single user-action latency.

Main-thread/script/layout counters cover repeated browsing and timeline interactions, excluding the separately timed 100-theme-switch burst and forced GC. v87 lacks the new category controls, theme selector and hover-name behavior, so it performs fewer feature-specific operations. Heap readings are retained JavaScript heap after GC, not total OS/browser memory. Bible caches legitimately warm during the workload. Stable listener counts in this bounded test are evidence against duplication, not proof of unlimited leak-free operation.

## Desktop

| Measure | v87 | Before | After |
| --- | ---: | ---: | ---: |
| Initial ready, fresh context (ms) | 130.0 | 132.0 | 127.2 |
| DOMContentLoaded (ms) | 93.5 | 96.2 | 71.1 |
| Initial DOM nodes | 4299.0 | 4602.0 | 2461.0 |
| Initial SVG descendants | 4177.0 | 4445.0 | 2298.0 |
| Theology navigation (ms) | 32.2 | 33.4 | 33.3 |
| Bible navigation (ms) | 33.3 | 32.4 | 33.3 |
| Timeline navigation (ms) | 36.8 | 38.0 | 33.4 |
| Pan (ms) | 33.3 | 33.3 | 33.3 |
| Zoom (ms) | 33.3 | 33.3 | 33.4 |
| Native scroll (ms) | 33.4 | 33.4 | 33.4 |
| Prophecy details (ms) | 34.4 | 68.0 | 38.1 |
| Category checkbox (ms) | — | 33.3 | 33.3 |
| 1,000 hover events (ms) | 1.4 | 85.2 | 2.5 |
| 100 theme switches + style flush (ms) | — | 498.4 | 479.4 |
| Main-thread workload (ms) | 768.1 | 1182.0 | 741.9 |
| Script workload (ms) | 231.0 | 390.3 | 213.0 |
| Layout workload (ms) | 123.3 | 156.2 | 120.7 |
| JS heap before browsing (MiB) | 5.5 | 5.5 | 5.4 |
| JS heap after browsing (MiB) | 7.4 | 7.9 | 7.7 |
| Listeners before browsing | 43.0 | 53.0 | 58.0 |
| Listeners after browsing | 45.0 | 55.0 | 58.0 |

## Mobile / slower-CPU emulation

| Measure | v87 | Before | After |
| --- | ---: | ---: | ---: |
| Initial ready, fresh context (ms) | 479.7 | 500.6 | 416.2 |
| DOMContentLoaded (ms) | 408.7 | 428.8 | 353.0 |
| Initial DOM nodes | 3549.0 | 3632.0 | 1165.0 |
| Initial SVG descendants | 3427.0 | 3475.0 | 1002.0 |
| Theology navigation (ms) | 109.3 | 110.5 | 62.7 |
| Bible navigation (ms) | 30.6 | 33.6 | 26.5 |
| Timeline navigation (ms) | 105.2 | 106.9 | 62.5 |
| Pan (ms) | 63.2 | 66.4 | 50.0 |
| Zoom (ms) | 66.2 | 66.4 | 50.0 |
| Native scroll (ms) | 33.7 | 32.9 | 33.4 |
| Prophecy details (ms) | 90.3 | 145.8 | 102.6 |
| Category checkbox (ms) | — | 51.4 | 33.3 |
| 1,000 hover events (ms) | 8.3 | 491.5 | 15.3 |
| 100 theme switches + style flush (ms) | — | 3006.8 | 2836.2 |
| Main-thread workload (ms) | 3110.6 | 4439.4 | 2566.1 |
| Script workload (ms) | 997.2 | 1709.1 | 810.0 |
| Layout workload (ms) | 477.2 | 565.8 | 403.3 |
| JS heap before browsing (MiB) | 5.5 | 5.5 | 5.5 |
| JS heap after browsing (MiB) | 7.4 | 7.9 | 7.7 |
| Listeners before browsing | 43.0 | 53.0 | 58.0 |
| Listeners after browsing | 45.0 | 55.0 | 58.0 |

## Findings and limits

On the CPU-throttled mobile profile, initial readiness improved about 17% versus the pre-fix branch; timeline navigation about 42%; pan/zoom about 25%; prophecy opening about 30%; category response about 35%; and the synthetic hover burst about 97%. Initial DOM count fell about 68%. The theme burst improved about 6%. Against v87, mobile timeline navigation improved about 41% and initial readiness about 13%.

Desktop initial readiness and native scrolling were close to the frame/timing floor. Do not describe every action as dramatically faster. The new app's hover functionality has more work than v87's original CSS-only hover, even though it is substantially cheaper than the pre-fix custom hover handling.

The updated app's listener count stayed at 58 before/after repeated browsing. Warm retained JS heap was about 7.7MiB versus 7.9MiB before. The test did not measure whole-machine CPU utilization, total resident browser memory or multi-hour use. Physical low-powered hardware and additional browsers still need owner testing.

Illustrations, fonts, all 285 theology lessons, original Scripture data and doctrine remain unchanged. Full-screen View and Presentation Mode are roadmap items, not features delivered in this commit. PLAN.md places performance first, then state-preserving universal Full-screen View and zoom, then separate structured-lesson-to-slide Presentation Mode; both future modes must support projectors, large TVs, keyboards, all five themes and offline use.
