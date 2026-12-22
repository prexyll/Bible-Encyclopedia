# Phase 14 - private PDF integration (v153)

This is an ongoing source-review program, not a completed review of all 852 pages.
Three smaller PDFs were read/screened in full (13 visual pages, 22 text pages,
28 text pages); Bible Notes pages 1-2 were read. Bible Notes pages 3-789 remain
pending. Every page was extracted and inventoried. Only ten specifically recorded
note enrichments were approved against their KJV contexts. Other source claims
remain excluded or unadopted; the PDFs are not endorsed wholesale.

## Authority and provenance

The permanent private directory is `C:\Projects\FOT-Private-Sources\PDF`.
Originals are never copied into Git or the generated app. The private `.fot-review`
SQLite ledger contains extraction/reference/topic candidates and review status.
The public/master schema-v10 review tables contain source titles, known authors,
file hashes, page dispositions and original explanations only. Metadata “Admin”
does not establish the author of Bible Notes. Citations use one-based PDF page
positions, not the double-page booklet's internal numbering.

`tools/fot_history_v10.sql` adds the review ledger and enriches ten existing
PASSAGE_NOTES records without replacing IDs, primary/related references, doctrine
or other original fields. The reviewed original payload is retained for audit.
`tools/fot_pdf_review.py` rejects changed original fields, unexplained content,
missing provenance, wrong page status/ranges and invalid canonical coordinates.
The central exporter renders notes from the master; no parallel JS/JSON dataset
was authored. The existing information panel displays source/author/page metadata.

## Permanent inventory workflow

Development dependencies (not needed by browser users): pypdf for inventory;
reportlab and PyMuPDF for report generation/rendering; existing Node/Playwright
for application checks. Task-local copies are under ignored work/pdf-deps.

```powershell
Set-Location 'C:\Users\prexy\Documents\Codex\2026-12-22\new-chat\work\fot-content'
python tools/fot_pdf_sources.py --master work/fot-master-v10.sqlite
python tools/fot_pdf_sources.py --master work/fot-master-v10.sqlite --watch --interval 30
python tools/fot_pdf_coverage_report.py --master work/fot-master-v10.sqlite --output work/pdf-coverage
```

A hidden watcher was started for the current Windows session. Its PID/logs live
in the private `.fot-review` directory. It discovers additions and new versions
by SHA-256; unchanged versions keep their page dispositions. New versions begin
pending. It does not silently approve lessons or change the master. This is not
a Windows startup service; restart after reboot using the command above.
To stop cooperatively, create the private `.fot-review/STOP` file. Remove that
file before restarting. Do not use blanket process-name termination.

The source directory is permanent configuration. Full editorial reading remains
necessary for new or changed files. Candidate topic matches are prompts for review,
not evidence that content is a verified duplicate or a verified gap. In this
increment the ten admitted topics already had matching note IDs, so none required
a new lesson. No Tagalog/Cebuano explanation translation is claimed for these
English notes; all three canonical Bible editions remain unchanged.

## Continuation

Resume Bible Notes at PDF page 3. Read sequentially, record page-level dispositions,
verify claims independently, and compare candidate topics with 285 theology lessons,
102 general lessons and 228 notes. Enrich matches first; add a new structured lesson
only for a verified gap. Back up and migrate to a new master version, validate all
coordinates and relationships, export deterministically, run regressions and inspect
screenshots. Keep private source text out of public migrations/assets. The existing
historical source permissions and future feature deferrals remain in force.

## Verification for this increment

149 JavaScript and 54 Python tests passed. Private PDF tests cover discovery,
idempotence, changed-source review reset and rejecting unreviewed source pages.
The history browser suite covers all 46 lessons and maps at desktop and both
phone orientations, offline file://. The PDF note browser suite checks all ten
citations at the same sizes. Final generated parity, teaching/presentation and
preservation evidence are recorded in the consolidated output report.

No push, main merge or deployment.
