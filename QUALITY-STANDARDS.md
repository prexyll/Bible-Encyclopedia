# Foundation of Truth — Quality and Anti-AI-Slop Standards

Permanent development and content quality standard (2026-12-26). This checklist defines the minimum evidence needed to call a change ready for owner review. It does not authorize new features, content rewrites or releases by itself.

## Universal acceptance gate (every applicable change)

These rules apply to human and AI work (ChatGPT, Codex, Claude and future agents). Follow this file together with AGENTS.md and the more specific current owner-approved guides. Do not use this file to override existing owner decisions.

Before work, inspect the current authoritative branch, existing implementation, related tests and applicable guides. State the real problem, scope, acceptance criteria and what must remain unchanged. Prefer fixing the root cause and reusing existing code, data and assets. Do not add a second implementation merely to avoid understanding the first.

- [ ] The change solves the requested practical problem end to end; visible controls, links and outputs actually work.
- [ ] The solution is necessary, coherent and maintainable; no duplicate systems, dead code, filler content, gratuitous features or unnecessary dependencies.
- [ ] Facts, data, citations, Scripture, asset IDs and claims are checked against the authoritative sources; no fabricated records, evidence or placeholder results passed off as real.
- [ ] Existing approved workflows, content, saved data and compatibility remain intact. Any intended behavior change is documented and approved.
- [ ] Relevant automated checks pass; add regression coverage for bugs and new behavior. Test the failing case before and after when practical. Never weaken, skip, delete or change a test merely to obtain a green result.
- [ ] Real workflow and visual checks cover the affected paths, not just a unit test, screenshot or successful build. Confirm the final output matches the approved design and intended substance.
- [ ] Measure relevant performance against the baseline when it can change; don't hide a regression by raising the budget or shrinking the test case.
- [ ] New content, features and artwork are actually discoverable and usable in the intended workflow; verify integration, not just file existence or quantity.
- [ ] Documentation matches what is implemented; preserve current architecture and decisions. Record known limitations, failing checks, assumptions and unverified items.
- [ ] Review the complete diff and supply evidence on a review branch; do not merge or deploy without the owner's explicit approval under AGENTS.md.

## Evidence and honest status

For every delivery, record: task/acceptance criteria; branch, base and final commit; changed files; exact test commands, results (pass/fail/skipped counts), environment and version; manual/visual checks and evidence; before/after performance if relevant; remaining limitations and owner test instructions. Record existing failures separately from new failures and link evidence when available.

Use **Not run**, **Blocked**, **Failed**, **Pass**, or **Not applicable (reason)** for each applicable check; don't guess. A screenshot is proof only of that frame/state; a build or validator is not proof of usability, factual accuracy, readability, comprehension or successful playback. Never say "fixed," "complete," "verified," "production-ready" or "all tests passed" if the necessary checks were not run and passed. Describe a partially validated change as a review candidate and identify what still needs review. Owner acceptance is a separate step.

Quality is measured by the correctness and usefulness of the delivered result, not the number of lines, files, lessons, features, tests, assets or claims. Scope improvements to the task; record unrelated findings for separate review rather than rewriting approved work.

## FOT-specific acceptance gate

### Biblical accuracy and editorial quality
- [ ] Use **Biblical Truth — Rightly Divided** and the doctrinal rules in AGENTS.md. English Scripture quotations must be exact KJV; Tagalog and Cebuano quotations must match the selected Ang Dating Biblia and Bugna editions. Verify references, verse boundaries, wording and context against the Bible data.
- [ ] Check the lesson argument, cross-references and source provenance; distinguish Scripture, explanation, historical fact, tradition, disputed dates and theological interpretation. Check Strong's numbers and original-language glosses against the actual data, and don't invent historical facts or citations.
- [ ] Write original, purposeful explanations. Remove needless repetition, generic filler and irrelevant verses; do not shorten or distort an approved lesson to fit a display. Do not make unsolicited bulk changes to approved lessons or migrate private notes into public content.
- [ ] Respect rights and privacy: no unapproved private PDFs, full private notes, protected hymnal material, secrets or private database copies in public commits or exports.

### Data and architecture
- [ ] Follow the existing SQLite-first authority and deterministic browser export pipeline. Preserve stable IDs, relationships, migrations, record counts, original sources and export parity. Test changes on backup/candidate data, never the owner's sole master. No duplicate or manually maintained parallel data.
- [ ] Keep GitHub Pages, double-click file:// and installed/offline use working. Do not add a server or executable requirement. When runtime assets change, follow AGENTS.md and SPEED.md versioning, offline manifest, safe automatic-update and startup-budget rules. Check saved settings and content survive updates.
- [ ] Preserve approved themes and layout, existing maps and chronology architecture, and prior user decisions. Do not introduce new panels, repeated navigation or visual decoration without a practical reason.

### Actual workflow and visual verification
- [ ] Test the actual affected route in a browser: reach it from the real menus/search, read the right content, follow references, use Back/Close, and keep the reading position. Check both normal and offline paths where applicable.
- [ ] For UI changes, inspect portrait phone, landscape phone and desktop at representative sizes; check all five themes when colors/layout change. Ensure text and controls are readable, not clipped, hidden, overlapping or broken by zoom/rotation. Include actual screenshots.
- [ ] For Presentation/Teaching, test the real select → Preview → Schedule/Go Live workflow, Bible and supported hymnal selection, slide text and Next/Back, live window and safe zones when affected. Check projector-sized output; distinguish emulation from a real projector, second monitor or phone.
- [ ] For Print Studio, inspect the print preview/PDF in the affected format/language, including front/back placement and readable text. Actual physical print review is separate.
- [ ] Run the relevant repository regression commands and browser scenarios from AGENTS.md, README.md and current testing guides; before a release, follow the established full regression and update acceptance gates. A docs-only change may mark runtime tests not applicable with the reason.

When reviewing a lesson or feature, report any untested translation, device, printer or projector honestly. Do not declare a full audit of existing content merely because a generator or test suite passed.
