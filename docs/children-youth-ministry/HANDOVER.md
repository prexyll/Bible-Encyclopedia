# Handover for Claude and Codex

Repository `prexyll/Bible-Encyclopedia`, review branch `codex/children-youth-ministry-planning`. Started from `af33ab71d6a5c921ca6b826055e9d2eb35d6de2f` (v241). The original visual and pilot baseline is `ec1927dc8b38e40263ede1ba1bcc4568d08076ba`. The planning branch adds the approved-in-principle offline design and measurement evidence on top of that baseline. Bible Doodle Studio was inspected at `df12a4a1aea3078d3bfe420efae928312aa23a27` with zero imports and no edits. [Review branch history](https://github.com/prexyll/Bible-Encyclopedia/commits/codex/children-youth-ministry-planning/)

The Windows worktree is `C:\Projects\Bible-Encyclopedia-Worktrees\children-youth-ministry` and the common Git directory is `C:\Projects\Bible-Encyclopedia\.git`. PNG originals are in `docs/children-youth-ministry/review/art/masters/`. WebP derivatives are in the enclosing `art` folder. [ImageGen prompts](ARTWORK_PROMPTS.md)

1. Open [the review app](review/index.html) directly from a checked-out folder. No build, service, login or network is required.
2. Start at [curriculum](CURRICULUM.md) for the yearly outline, [interface mockups](INTERFACE_MOCKUPS.md) for individual routes, [art catalog](ASSET_CATALOG.md) for original work and reuse findings, and [progress](PROGRESS.md) for verification.
3. Use [technical architecture](TECHNICAL_ARCHITECTURE.md), [performance budget](PERFORMANCE_BUDGET.md) and [roadmap](DEVELOPMENT_ROADMAP.md) when planning the first production change.
4. Review doctrinal accuracy, native-language rendition, historical details, physical printing/projector and classroom use. Production integration, expanded artwork work and full lesson authoring remain pending explicit owner authorization.

## Latest offline decision

The owner approved the performance and offline design in principle and selected one unified menu with **Standard FOT**, **Children & Youth Ministry** (lesson, curriculum group or age group), and **Complete FOT** (Standard plus the complete ministry library in one operation). Show each choice's actual remaining bytes after cache checks. Keep the underlying packs independently verified and removable, and coalesce assets by digest across packs and all three languages.

Keep Standard FOT's mandatory download scope unchanged and its existing updater independent. Maintain the **340 KB** critical startup cap and transfer **zero ministry content** until the user enters ministry or explicitly starts a ministry-containing offline download. Treat **14.72 MiB per language** as the provisional standard library target. Materialize approved WebP display assets with shared caching, keep originals out of production and offline manifests, and transfer only changed or missing files on updates.

Use [the permanent architecture](TECHNICAL_ARCHITECTURE.md) and [budget](PERFORMANCE_BUDGET.md) from this branch. Evidence includes [low-end timing samples](evidence/performance-measurements.json), [file size inventory](evidence/file-inventory.json) and [disconnected pilot checks](evidence/disconnected-pilot-check.json). The disconnected pilot used file-based review content. After integration is authorized, implement a single slice and verify the actual installed-pack workflow, the three quotes, combined retry without duplicate files, unchanged artwork on updates, and measured storage and transfer estimates before expanding production.

## Repeat the isolated checks

From this branch with Node and Playwright as described in TESTING.md:

```powershell
Set-Location 'C:\Projects\Bible-Encyclopedia-Worktrees\children-youth-ministry'
node docs/children-youth-ministry/review/check-review.mjs
git diff --check af33ab71d6a5c921ca6b826055e9d2eb35d6de2f HEAD
git diff --name-only af33ab71d6a5c921ca6b826055e9d2eb35d6de2f HEAD
```

The harness accepts an output directory as its first argument, and `CHROME_PATH` and `PLAYWRIGHT_MODULE` as optional environment variables. It launches the browser offline at a local URL, walks prototype interactions and exports review PNG/PDF files. For visual review confirm PDF page sizes and counts using `pdfinfo`, rasterize with `pdftoppm`, and inspect cut margins and front/back grid alignment. The four viewport dimensions and sample routes are listed in the interface mockups. Checked on Windows with Node 26.2 and the locally installed Google Chrome. No production regression suite was used for this review.

On the next approved change, re-read current AGENTS.md, CLAUDE.md, PLAN.md, TESTING.md, QUALITY-STANDARDS.md, SPEED.md and the architecture documents linked in the reuse map. Confirm baseline and current source rather than using older architectural notes as active instructions. Keep new work in a separate worktree and phase branch.
