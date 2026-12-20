# Compact prophecy origins and performance

The prophecy section has a fixed 200px lane, including on mobile/tablet. Only names whose origins are visible are considered for labels. Names with overlapping screen-space label boxes merge into a compact numbered group. Original year coordinates for arcs and endpoint dots are preserved. Zooming changes available space and groups are recomputed; coincident origins stay together.

Groups open a fixed-position dialog with a scrollable list. It never changes the chart or document height. Select a name for the existing Fundamental Baptist explanation and KJV passages. Outside pointer press, Escape, camera movement, category changes, route exit or timeline scrolling closes the list. Touch uses the same group controls. Names, category UI and dialog labels use the existing English/Tagalog/Cebuano language system. Existing authored English explanations are preserved.

## Rendering and lifecycle changes

- The lane no longer grows with all 50 names.
- Only visible origin labels/groups and crossing/visible arcs are rendered.
- Hover caches node references, returns immediately within the same prophecy, changes previous/new highlight classes only and updates one hover label. It never rebuilds the chart.
- The minimap's era/history geometry is cached; camera frames update only the viewport rectangle.
- Identical timeline paints are skipped. Width-independent resize notifications do not recalculate all lanes. Vertical dragging scrolls existing content without repainting horizontal geometry.
- Related-prophecy links use a cached event index rather than repeated nested searches.
- Route-local document listeners are aborted on exit. Floating-list DOM and closed details are released. Bible text loading ignores detached destinations; temporary TSK scripts are removed after loading.
- Theme switching still updates shared CSS tokens; it does not route or rebuild the app.

All 285 theology lessons, supporting data, illustration sources and doctrinal text are unchanged. The right-side Back control, all five themes, six default-enabled categories, offline book caching and direct file opening remain supported. No notes, bookmarks, accounts, search/filter panel, merge or deployment are introduced.

## Cloud verification

The workflow runs the original 32-test v87 suite, the existing 40-test suite plus compact-group tests, responsive browser interaction checks, screenshots and a preservation diff against v87. Two historical origin-label helper tests remain as compatibility checks; product grouping is covered separately. Screenshots cover desktop, tablet, portrait phone and landscape phone in five themes.

The browser checks cover fixed height, groups, outside dismissal, selection, category visibility, zoom, no chart DOM rebuild on hover, language switching, Back placement, offline Bible reading and file:// loading.

## Performance methodology

`tests/performance.mjs` serves three immutable versions on separate localhost ports: approved main/v87 `a167aecc82943155b3c226380569873f5ce9cb19`, the pre-fix branch `0ddb66d4ef04543d026e94ca5e8318184f3db920`, and the tested commit.

Three trials per version/profile run in Chromium. Profiles are desktop 1440×1000 at normal CPU and touch/mobile 390×844 with sixfold CPU throttling. This emulates slower hardware; it is not a real low-powered PC or phone test.

Measures include fresh-context initial ready time and DOMContentLoaded, theology/Bible/timeline navigation, pan, zoom, native scrolling, hover bursts, prophecy opening, category response and theme-token switching. Frame-based interaction timings include the same two animation-frame settling period. Reductions in script/layout task time are more informative than that settling floor. v87 has no new category/theme controls, so those values are unavailable there.

CDP reports main-thread task/script/layout time, JS heap after forced garbage collection and DOM/listener counts before/after repeated browsing. A warm Bible/data cache can legitimately grow memory; listener and heap samples are leak indicators rather than a proof that no leak can occur. CPU task time is not whole-machine CPU utilization. Throttled tests preserve illustrations and content.

The workflow artifact contains raw trials, median summaries and screenshots. Final measured results and limitations must be read from the successful run; no speed-up is claimed merely from code changes.

The era header now creates SVG illustration DOM when an era is first visible, then reuses it. All original illustration strings and visual content remain unchanged; only hidden DOM creation is deferred. The landscape toolbar wraps the category row so that timeline controls stay reachable.

Category checkbox changes update only the prophecy SVG lane when no selected connection has to be dismissed. Other timeline lanes and illustration nodes are retained; dismissing a hidden selection also refreshes its cross-lane guides. The browser suite checks Bible-lane DOM identity during category toggles.

Route exit also cancels pending camera timers and prevents future animation/paint callbacks from writing to a detached timeline. A browser regression check opens a prophecy, immediately navigates to the Bible, and watches the old chart for unwanted mutations.

The hover/route/pan/zoom/category workload and the synthetic 100-theme-switch burst are measured separately. Main-thread/script/layout counters exclude forced-GC and the theme burst; totalTaskWithThemesMs records the combined workload. Category controls and hover labels are absent in v87, so its workload has fewer features. Final comparisons should distinguish v87 from the pre-fix branch.

Touch group and prophecy activation uses the completed native click/tap, avoiding compatibility-click selection through a list that was just opened on pointer release.

Theme token rules are installed once from the shared five-theme definitions; switching changes one root data attribute and updates selection/meta state. This preserves unrelated inline root styles and avoids repeatedly assigning every token. No route or application rebuild occurs.

## Measured results

See [PERFORMANCE_RESULTS.md](PERFORMANCE_RESULTS.md) for the successful v98 run, complete desktop/mobile median tables, screenshots and limitations.
