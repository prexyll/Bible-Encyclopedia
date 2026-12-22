# Continuation status - v153 (2026-12-22)

The historical export-repair entry below is retained as baseline evidence.
Phases 11-13 now have 46 connected sourced studies; see FOT_HISTORY_CURRICULA.md.
The schema-v10 master also holds the ongoing Phase 14 PDF-review ledger and ten
existing-note enrichments. See PLAN.md and FOT_PHASE14_PDF_INTEGRATION.md for
current completed/pending work. Older statements below that Phases 11-13 remain
unimplemented are superseded. No push, main merge or deployment.

# SQLite schema-v6 export integration — review increment

Branch: codex/fot-content-continuation. Baseline: c598c5c.

## Problem and correction

All baseline tests passed (149 JS; 46 Python), but exporting the existing schema-v6
master failed with “Expected FOT schema-v2 through v5 master”. Older phase
renderers also rejected v6, and the Phase 10 export was limited to v5 exactly.
The central exporter now accepts explicitly supported v6, validates and exports
all four additive Phase 8–11 collections, and retains original master datasets.
Phase 11 has one shared renderer for standalone and complete-app exports.

Migration validation now requires all twelve stable event IDs, five era IDs,
ordered citations and canonical references, nonblank source credits/rights,
complete verse ranges, integrity and foreign keys. Migration retains the read-only
input and new-destination publication. No existing master was migrated in this
increment. The source remains untouched, SHA-256:
9d070556f8f2cfd785e8d4fbb3849224d608786ae193b977bd35e2df36d19827.

`fot_master.py verify --database ... --generated ...` checks every generated data
asset against SQL, rejects missing/extra/modified assets and manifest entries,
and separately checks the derived dictionary index. Existing --candidate audit
verification remains available. No regression tests were disabled or weakened.

## Evidence

- Node: 149 passed, zero failed.
- Python: 49 passed, zero failed (46 baseline plus 3 new regression methods).
- Complete existing teaching browser suite passed desktop/laptop, native and
  fallback fullscreen, navigation/restoration, translations/themes and file/offline.
- Existing presentation browser suite passed lesson/theology/Gospel, translation,
  return, async ordering and phone compatibility.
- Separate generated-app Chrome checks passed offline direct file://, all twelve
  markers, Carey search, visible marker selection and full detail routing at
  1440x1000, 390x844 and 844x390; zero page errors. Screenshots captured and desktop
  and portrait images inspected. Browser marker clicks target the painted rect;
  an initial test targeting the SVG group's unpainted bounding-box center timed out.
- Complete generated export and master verification: 447 assets, byte-for-byte parity.
- Startup budget remains enforced by the passing existing speed regression.
- No runtime JS/CSS/data changed; cache and shell remain v149 intentionally.

## Observed master inventory

Schema version 6; 66 books; 1,189 chapters; 31,102 canonical verse coordinates;
124,408 verse-text rows (three translations plus annotated KJV witness);
285 theology records; 19 calendar lessons; 9 BC/AD lessons; 14 Bible-history
lessons; 5 church eras; 12 church events; 12 historical citations; 13 Scripture
reference groups. These counts do not establish historical completeness.

## Outstanding authorized work

Phases 1–10 pass the current automated regression suites; this is not a new
line-by-line historical or translation audit. Phase 11 is incomplete: additional
coverage of persecution, Constantine, Islam, Crusades, revivals and modern
Fundamental Baptist history, category filters, maps, illustrations and connected
lessons remain. Phase 12 missionary lessons and Phase 13 Philippine Christianity
remain unimplemented. Phase 14 is ongoing. Preserve Magellan's distinction from
the Jesuits and label disputed first-Mass claims when writing those increments.

Future presentation/service planning/hymnal/media/PowerPoint/Windows/update/backup
and administration increments retain the existing separately scoped roadmap and
paused-feature decisions; none were implemented or represented as complete here.
Private hymns, keys and passwords were not accessed or exported.

## Windows local testing

The generated browser app needs no server or installation. Open the delivered
outputs/testable-app/index.html and choose Study > Church History. Check timeline,
search, era and time-scale filters, event selection and Scripture links. Turn off
network access and repeat. Historical source websites naturally require internet.
Use desktop teaching and presentation and verify Back/Return. Review portrait and
landscape phone browsing separately. No main merge/deployment is authorized.

Developer reproduction from the review worktree (choose new output names):

```powershell
node --test tests/*.test.mjs
python -m unittest discover -s tests -p 'test_*.py'
$master = 'C:\Projects\Bible-Encyclopedia-Worktrees\phase10-test\work\fot-master-v6-12events.sqlite'
python tools/fot_master.py export --database $master --output work/review-app-new
python tools/fot_master.py verify --database $master --generated work/review-app-new
Start-Process .\work\review-app-new\index.html
```

No push, main merge or deployment. Owner local review remains required.
