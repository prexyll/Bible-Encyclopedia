# Approved notes shown without an import (v174, 2026-12-22)

The app no longer imports a private file. The 66 enriched notes and 4 new notes (of 232 passage notes) open in the Bible and at
Study > Lessons > Bible Study Notes, from the same exported records. The page ledger is unchanged: 789 of 789 pages.
The four open subjects were settled by the owner and added as notes in schema v22 (table `owner_approved_note`): divorce and
remarriage, capital punishment, a Wednesday crucifixion, and the two kingdom names. Page decisions keep their original words.
The complete private text stays only in the owner's own files. Sections below about the import (v171, v173) are historical.

# All private notes placed in the Bible (v173, 2026-12-22)

The owner asked for all notes in SQLite and in the Bible at their verse, chapter or book. `tools/fot_private_notes.py` now writes
the complete notes to a private SQLite copy of the master and records about 12,500 places in `private_note_reference`:
references written in the notes, the checked references of each page review, and book topics. Verse 0 is a whole chapter and
chapter 0 is a whole book. Written references that do not exist in the KJV stay as plain text. Page 17 names no verse, so it
stays with the verses of page 16, which it continues. The build stops if any page has no place.
The private SQLite file and the import file must never be committed.

# Bible Notes PDF review COMPLETE - pages 323-789 and 1-2 (v172, 2026-12-22)

All 789 pages have been read in full from the text layer of the checksum-verified file. All pages with drawings or tables
from page 323 on were also inspected as images. Decisions are in `tools/fot_pdf_v20.sql` (323-789) and
`tools/fot_pdf_v21.sql` (1-2): Accepted / Rejected / Uncertain for each page. The main references of each page are recorded,
together with the wrong references that were found; long verse lists were not copied reference by reference.

CUMULATIVE FULL REVIEW: 789 of 789 pages. REMAINING: 0.
The older screening of the other PDF sources (63 pages) is unchanged and is not a full review.

Twenty-seven notes were enriched in this batch (66 in total). Most of the material repeats topics that the app already has.

Rejected in this batch: racist teaching (the curse of Ham, "mixed" families, skin colour as a sign of sin), hatred of Jewish
people, Cain or Judas as natural children of Satan, two ways of salvation, loss of salvation in other ages, Christ suffering
in hell for three days, a ruined earth before Genesis 1:2, date setting, the forbidden fruit as a grape, blood theories,
lists of "X words", number meanings as doctrine, insults about women and other groups, and political claims.

Open owner decisions: the gap idea (creation in six days is kept); divorce and remarriage (pages 66, 658); kingdom of God and
kingdom of heaven (153, 632); capital punishment (151, 532, 551); a Wednesday crucifixion (241, 376, 408, 542).
Possible later short lessons: Zacchaeus (346), four friends (421), Peter in the storm (457), Jairus (489), worship (555),
Bartimaeus (738), She did what she could (724), The True God (751), a chart of the judgments (397).

# Complete private Bible Notes page (v171, 2026-12-22)

The owner asked for all of the PDF in Bible Notes with nothing removed. The complete text of 789 pages, 290 topics and
pictures of 108 pages with drawings or tables are in a private import file made by `tools/fot_private_notes.py`.
The tool checks every page's text against the PDF. The file is not in this public repository and is ignored by Git.
Each page shows its Accepted / Rejected / Uncertain record. The review was finished in v172 (see above).

# Fully reviewed PDF batch 6 - pages 243-322 (v170, 2026-12-22)

Every page from 243 to 322 was read in full from the text layer of the checksum-verified file. The drawings and tables on
pages 274, 283, 295, 312, 313 and 314 were also inspected as images.
Decisions are in `tools/fot_pdf_v19.sql` (Accepted / Rejected / Uncertain for each page).

CUMULATIVE FULL REVIEW in this continuation: 320 pages, Bible Notes 3-322.
PRIOR SCREENING ONLY: 65 pages, not promoted to fully reviewed.
REMAINING from the requested 787: 467 pages, Bible Notes PDF pages 323-789. (Finished later in v172.)

Five notes were enriched (39 in total): Christ's surety and intercession, sound doctrine, assurance, faithful stewards and
imputation. Rejected: salvation by works in the Tribulation or Millennium (pages 246, 263, 274, 281), wording that makes
Christ a sinner (pages 264, 303, 321), closing Matthew, John or Hebrews to Christians (pages 254, 271, 298), and race-based
statements (pages 249, 255-259, 267, 273, 275, 294, 295, 301).

Possible later features: Bible words in everyday speech (page 308); preparing the next generation (pages 300, 320).

# Fully reviewed PDF batch 5 - pages 163-242 (v169, 2026-12-22)

Every page from 163 to 242 was read in full from the text layer of the checksum-verified file.
Decisions are in `tools/fot_pdf_v18.sql` (Accepted / Rejected / Uncertain for each page).

CUMULATIVE FULL REVIEW in this continuation: 240 pages, Bible Notes 3-242.
PRIOR SCREENING ONLY: 65 pages, not promoted to fully reviewed.
REMAINING from the requested 787: 547 pages, Bible Notes PDF pages 243-789. Resume at page 243.

Six notes were enriched (34 in total): Joseph, earnest prayer, order of resurrection, the Lord's patience, the rich fool,
and wisdom from above. Rejected: a calculated date of 2023 for the Rapture or the end (pages 229-231), race-based
statements, insults about sick people (pages 190, 228), blaming a city for a hurricane (pages 186-187), salvation by
faith plus works in the Tribulation (pages 180, 226), and making the Holy Spirit and the Holy Ghost two beings (page 242).

Page 240-241 has the best list of the judgments for a possible chart. Owner decision: the day of the crucifixion (page 241).

# Fully reviewed PDF batch 4 - pages 83-162 (v168, 2026-12-22)

Every page from 83 to 162 was read in full from the text layer of the checksum-verified file. The drawings on
pages 86, 97, 119, 120 and 156 were also inspected as images.
Decisions are in `tools/fot_pdf_v17.sql` (Accepted / Rejected / Uncertain for each page).

CUMULATIVE FULL REVIEW in this continuation: 160 pages, Bible Notes 3-162.
PRIOR SCREENING ONLY: 65 pages, not promoted to fully reviewed.
REMAINING from the requested 787: 627 pages, Bible Notes PDF pages 163-789. Resume at page 163.

Four notes were enriched (28 in total): watchman, false witness, Daniel's prayer, and prayer and peace.
Race-based statements (pages 98, 110, 112, 121, 127, 154), wording that makes Christ a sinner (pages 136, 138), modalist
wording (page 103) and unsourced political claims (pages 123, 124, 132) were rejected with reasons.

Possible later lessons: care of widows (page 68), Jehoshaphat (pages 134-135), a chart of the judgments (page 148).
Owner decisions: the gap idea (pages 60, 85, 98, 158); the strict difference between the kingdom of God and the
kingdom of heaven (page 153); capital punishment (page 151).

# Fully reviewed PDF batch 3 - pages 43-82 (v167, 2026-12-22)

Every page from 43 to 82 was read in full. The file checksum matches the edition reviewed before
(`dcfd9817...`). Pages 43-62 were also seen as page images. Pages 63-82 were read from the text layer.
Each page has topics, existing matches, KJV reference checks and an Accepted / Rejected / Uncertain
decision in the schema-v16 master (`tools/fot_pdf_v16.sql`). The private source text is not stored.

CUMULATIVE FULL REVIEW in this continuation: 80 pages, Bible Notes 3-82.
PRIOR SCREENING ONLY: 65 pages, not promoted to fully reviewed.
REMAINING from the requested 787: 707 pages, Bible Notes PDF pages 83-789. Resume at page 83.

Ten existing notes were enriched (24 in total). No new lesson was needed. Race-based statements on pages 44,
62, 63, 76 and 80 were rejected with KJV reasons (Acts 17:26; Galatians 3:28).

Owner decisions needed before any teaching is added:
- page 60: a gap between Genesis 1:1 and 1:2 (the app teaches six-day creation);
- page 66: remarriage after divorce;
- page 79: whether Tribulation saints can lose salvation (the app does not teach this).

# Fully reviewed PDF batch 2 - pages 23-42 (v155, 2026-12-22)

Every page in Bible Notes PDF positions 23-42 was read in full. The two-column
comparison on page 39 was also rendered and inspected. Each page has its own
topic, overlap matches, reference checks and reasoned accept/reject disposition
in the schema-v12 master. Source PDF and per-page extraction hashes were verified.

CUMULATIVE FULL REVIEW in this continuation: 40 pages, Bible Notes 3-42.
PRIOR SCREENING ONLY: 65 pages, not promoted to fully reviewed.
REMAINING from the requested 787: 747 pages, Bible Notes PDF pages 43-789.
The complete source-review request is not finished. Resume at page 43.

Batch 1 commit: 13c8a8c. Batch 2 enriches the existing scripture-meditation note
from PDF 23-27, with original wording and the correct distinction between Psalm
119:11 and 119:16. Existing interpretation, redemption, church, salvation and
family lessons cover the other usable subjects, so no duplicate lesson was added.
Four notes were enriched across these two batches (fourteen PDF-enriched notes
cumulatively, including the ten preceding this continuation).

Rejected or qualified material includes blanket claims about translations and
salvation, medical/paternity speculation, unverifiable historical/statistical
claims, confusing the deity/incarnation of Christ with regeneration, harmful
parenting generalizations and unproved prophetic identities. Corrected or flagged
citations include 1 Corinthians 5:45, Matthew 19:29-34, Mark 10:55, Revelation
20:16, Exodus 23:38 and Job 41:44. Corrections are editorial, not silently attributed
to the source. Supporting KJV passages were read in context before enrichment.

149 JavaScript and 55 Python tests passed. All 448 generated assets match the
new backed-up master; integrity and foreign keys pass. All fourteen cumulative
notes and citations passed offline desktop/portrait/landscape browser checks;
the new meditation-note layout was inspected. The prior application, canonical
Scripture, IDs, existing 285 theology lessons and application design are preserved.
Private inventory now counts only fully_reviewed pages as reviewed; the watcher
was restarted on the current master. No push, merge or deployment.

# Fully reviewed PDF batch 1 - pages 3-22 (v154, 2026-12-22)

Every page in Bible Notes PDF positions 3-22 was read in full. Pages 3, 18 and 22
were additionally rendered and inspected, including every row of the tentative
baptism chart. Individual topic, existing-content match, reference-check and
accept/reject decisions are in schema-v11 pdf_page_assessment. The assessment
stores a hash of each privately extracted page; no source text is published.

FULL REVIEW: 20 pages (Bible Notes 3-22). PRIOR SCREENING: 65 pages, retained as
screened and not promoted to fully reviewed. REMAINING from the requested 787:
767 pages, Bible Notes 23-789. Extraction does not count as review.

Three matching existing notes were enriched: obedience-sacrifice (PDF 11-12),
balaam-warning (PDF 12), civil-authority (PDF 19-20). Existing interpretation,
baptism, angels, church and prophecy lessons already cover the other usable
subjects; no verified gap justified a duplicate new lesson. Rejected claims
include racial-curse/parentage reasoning, invented numerology and identities,
Christ becoming sinful, unsupported constitutional/denominational claims, and
conflicting baptism chronology. Reference corrections and unresolved source
errors are recorded explicitly rather than silently imported.

The v10 master remains unchanged. Backed-up migration 11 adds a separate full-review
flag and page assessments, preserving the earlier screened statuses. All 149 JS
and 55 Python tests pass; 448 exported assets match the v11 master. Thirteen total
PDF-enriched notes/citations passed offline desktop/portrait/landscape browser
checks, and the actual desktop layout was inspected. Browser/cache version v154.
Next sequential batch begins at PDF page 23. No push, merge or deployment.

# Phase 14 PDF integration - active 2026-12-22

Owner reopened this task. Permanent private source directory is configured by
`tools/fot_pdf_sources.py` (outside the repository). All four PDFs are now present:
789 + 13 + 22 + 28 = 852 pages. Full-page text extraction is complete. The scanned
13-page booklet was visually read in full; the 22- and 28-page booklets were read
in full. Bible Notes pages 1-2 were read; pages 3-789 remain pending full editorial
reading. No whole-source completion is claimed for the 789-page volume.

The schema-v10 master records 65 screened pages and 787 pending pages. Screening
is distinct from approval: only ten specifically documented note enrichments were
accepted after KJV/context checks. All 285 theology lessons, 102 general lessons,
228 note IDs and canonical Scripture remain; no duplicate lessons were created.
Original PDF titles/authors/physical page citations are recorded in normalized
review/provenance tables and displayed on the enriched notes. Bible Notes author
is unknown; metadata “Admin” is not treated as authorship. The two other web-print
booklets have a misleading repeated Spanish-Bible browser header; their actual
body titles and Robert Breaker authorship are used instead.

Unsupported biology/etymology, blanket personal rules and unverified historical
allegations were not imported. The source books are not endorsed in their entirety.
The normal master exporter generates the browser notes; historical JSON authoring
files remain audit evidence rather than parallel edited sources.

The private inventory watcher detects added/changed PDFs every 30 seconds and
preserves review states for unchanged hashes. New revisions start pending. It
never approves or imports content automatically. Its ledger and extracted text
stay beside the source PDFs in `.fot-review`; originals are never copied to Git.
The watcher is session-based and must be restarted after Windows restarts. See
FOT_PHASE14_PDF_INTEGRATION.md for reproduction and stop/restart commands.

Next: continue sequential reading at Bible Notes PDF page 3, map every usable
topic against existing theology/lessons/notes, validate references and claims,
then enrich matches or add verified missing topics via a new backed-up migration.
The 852-row coverage CSV and PDF/Markdown report are generated by
`tools/fot_pdf_coverage_report.py`. Historical pause records follow for provenance.

# PDF content expansion — paused 2026-12-20

Owner requested a pause and a durable handoff for later continuation. Do not merge or deploy without approval.

## Current state
- Branch: `chatgpt/encyclopedia-content-expansion`; approved starting baseline v99, 9a12a3e99fdaada99312a2bae87cc6dbe14b96f6.
- Latest content commit before this log: d90a34929a691b3b9e87f5a2fbf71cb61abe8ef3.
- 285 existing theology lessons preserved.
- Survey: all 66 books, all 1,189 chapters represented, some grouped in Gospel outlines. Edited data/survey.js; persistent generator overlay still needed.
- General lessons: eight new lessons (95–102), five existing lessons expanded; 102 total general lessons. db/lessons.txt and data/lessons.js updated. Overlap review and official build pending.
- Passage notes: 228 English draft entries in db/passage-notes.json. Each has id, title, primary, related, explanation, topic, kind, language, review. Topic labels are not verified theology IDs.
- No reader integration, official build, SQLite regeneration, full reference validation, translation or browser verification completed for this branch. Owner waived per-batch local testing, not final validation.

## Source inventory and review status
| PDF | Pages | Status |
|---|---:|---|
| BibleNotes10-1 No Security.pdf | 789 | Selected excerpts reviewed; full sequential review pending |
| The Importance of the Blood of Jesus Christ.pdf | 28 | Selected material reviewed; full review pending |
| Biblical Study Notes on Various Topics for Bible Believers.pdf | 13 | Selected scanned pages reviewed; full visual review pending |
| More than just a Fundamintalist.pdf | 22 | Selected material reviewed; full review pending |

Total 852 pages. No reliable page-by-page completion ledger exists yet. Do not mark any PDF complete based on search excerpts. Original PDFs are conversation attachments, not confirmed repository files; request access again if unavailable. Do not commit copyrighted source PDFs without permission.

## Resume procedure
1. Read AGENTS.md, PLAN.md and this log; resume on a separate content worktree/branch. Leave Codex's separate application roadmap alone.
2. Review each PDF sequentially, recording exact page ranges, topics, disposition (new note, expanded existing note, duplicate, excluded), and outstanding issues in this log. Start with smaller PDFs to establish completed coverage.
3. Compare against existing passage notes, survey, general lessons and theology. Expand existing entries when overlapping; add new entries only for genuinely useful missing content. Use original wording and existing style; no source-author branding. Respect copyright and retain legally required attribution.
4. Fundamental Baptist, non-Calvinist, KJV English. Distinguish Scripture, historical fact and interpretation; omit unsupported speculation, stereotypes and factual errors. Verify every primary and supporting reference against actual Bible data.
5. Place passage explanations in Bible notes, book/chapter overview in Survey, doctrines in Theology, practical structured teaching in Lessons. Preserve existing typography, design and content.
6. Translate reviewed notes into Tagalog and Cebuano using established language conventions; do not claim translations already exist.
7. Make survey expansions durable through the generator, reconcile overlapping new lessons, regenerate required data/SQLite and run official validation before release.
8. Coordinate reader integration with Codex: existing verse information panel only; Study Notes collapsed by default, Show/Hide, clickable supporting references, correct book/chapter/verse range matching, no duplicate rendering, offline/static support, EN/TL/CEB, full-screen and all themes. Preserve Scripture text. No login, personal notes or bookmarks.
9. Final review, owner approval, then merge with other approved work. No automatic background continuation.

## Passage note inventory at pause
1. Romans 4:3-5 — Justification by faith (`justification-faith`)
2. Romans 5:1 — Peace with God (`peace-with-god`)
3. Romans 10:17 — Faith and hearing Scripture (`faith-hearing`)
4. John 3:3-8 — The necessity of the new birth (`new-birth`)
5. Ephesians 2:8-10 — Grace and good works (`grace-works`)
6. John 17:17-19 — Sanctification through truth (`sanctification-word`)
7. Romans 8:15-17 — Adoption and access to the Father (`adoption`)
8. Leviticus 17:11 — Blood and atonement under the law (`blood-atonement`)
9. Romans 3:24-26 — Christ's blood and God's righteousness (`propitiation`)
10. Hebrews 9:11-15 — Eternal redemption through Christ (`eternal-redemption`)
11. Romans 5:8-11 — Reconciled through Christ's death (`reconciliation`)
12. 1 Peter 1:18-19 — The price of redemption (`precious-blood`)
13. John 10:28-29 — The Shepherd keeps His sheep (`security-shepherd`)
14. Hebrews 7:22-28 — Christ continually intercedes (`security-intercession`)
15. 1 Peter 1:3-5 — Kept by God's power (`kept-by-god`)
16. Ephesians 4:30 — Sealed unto redemption (`sealed-spirit`)
17. Romans 4:6-8 — Righteousness counted to the believer (`imputation`)
18. Galatians 3:24-25 — The law reveals the need for Christ (`law-schoolmaster`)
19. Romans 8:29-30 — The future redemption of the body (`glorification`)
20. 1 Peter 2:5-9 — The priesthood of believers (`priesthood`)
21. Colossians 1:18 — Christ the head of the church (`church-head`)
22. Luke 20:24-25 — Civil obligations and obedience to God (`civil-authority`)
23. Matthew 5:27-28 — Sin and the inward life (`heart-sin`)
24. Mark 12:41-44 — The widow's offering (`widow-giving`)
25. Psalm 119:11-16 — Meditating on God's word (`scripture-meditation`)
26. 2 Timothy 3:16-17 — Scripture equips the servant of God (`scripture-authority`)
27. 1 Corinthians 15:12-21 — The necessity of bodily resurrection (`resurrection-gospel`)
28. 2 Timothy 2:17-18 — A warning against denying future resurrection (`resurrection-error`)
29. 1 Thessalonians 4:16-17 — The Lord gathers His people (`catching-up`)
30. Revelation 20:1-7 — Christ's thousand-year reign (`millennial-reign`)
31. Hebrews 11:1-3 — Faith and things not seen (`faith-substance`)
32. Hebrews 13:12-15 — Bearing Christ's reproach (`outside-camp`)
33. Acts 10:43-48 — The Spirit received before water baptism (`cornelius-faith`)
34. Acts 2:36-41 — Peter's appeal at Pentecost (`pentecost-context`)
35. Romans 6:3-4 — Burial and newness of life (`baptism-picture`)
36. 1 Corinthians 12:13 — One body through the Spirit (`spirit-baptism`)
37. 1 Timothy 2:1-4 — Supplications, prayers, intercessions and thanks (`prayer-elements`)
38. John 16:23-24 — Prayer in Jesus' name (`prayer-name`)
39. John 15:4-7 — Abiding in Christ and prayer (`prayer-abiding`)
40. 1 Timothy 4:4-5 — Receiving food with thanksgiving (`thanksgiving-food`)
41. 1 John 1:9 — Confession and cleansing (`confession`)
42. 1 Corinthians 10:13 — God provides a way of escape (`temptation-escape`)
43. 1 Corinthians 11:23-26 — Remembering Christ until He comes (`supper-memorial`)
44. 1 Corinthians 11:27-34 — Self-examination at the Lord's Supper (`supper-examination`)
45. Exodus 12:12-14 — The Passover remembrance (`passover-memorial`)
46. Genesis 12:1-4 — Abraham responds to God's call (`abraham-call`)
47. Hebrews 6:19-20 — Hope as an anchor (`hope-anchor`)
48. 1 Corinthians 3:11-15 — The testing of Christian service (`works-tested`)
49. Matthew 1:18-23 — The conception of Jesus (`virgin-birth`)
50. Hebrews 4:15-16 — Christ understands temptation (`sinless-suffering`)
51. Luke 2:11 — Saviour, Christ and Lord (`saviour-title`)
52. Ezekiel 3:17-21 — The watchman's responsibility (`watchman-duty`)
53. Mark 4:14-20 — Receiving the word (`sower-hearts`)
54. Titus 3:14 — Maintaining good works (`fruitful-service`)
55. Exodus 23:16 — Joy in the harvest (`harvest-joy`)
56. Psalm 127:3-5 — Children as God's heritage (`children-gift`)
57. Colossians 3:22-25 — Serving sincerely at work (`work-heartily`)
58. Ephesians 4:29 — Speech that builds others up (`edifying-speech`)
59. Proverbs 14:14 — The danger of turning backward (`backsliding-heart`)
60. Luke 12:13-21 — The uncertainty of earthly wealth (`rich-fool`)
61. Proverbs 3:27-30 — Doing good without delay (`neighbour-good`)
62. Mark 2:1-5 — Faith expressed in bringing others to Jesus (`friends-bring-man`)
63. James 1:12 — Endurance and the crown of life (`crown-life`)
64. 1 Peter 5:2-4 — Faithful shepherds and their reward (`crown-glory`)
65. 1 Corinthians 9:24-27 — Running with spiritual discipline (`race-discipline`)
66. 1 Corinthians 12:4-11 — Different gifts for shared benefit (`gifts-common-good`)
67. 1 Corinthians 14:21-22 — Tongues and the purpose of signs (`tongues-sign`)
68. Proverbs 4:23 — Guarding the inward life (`guard-heart`)
69. Ephesians 5:15-17 — Walking circumspectly (`walk-wisely`)
70. Ephesians 4:32 — Forgiving as Christ forgave (`forgive-grace`)
71. 2 Peter 1:5-8 — Adding virtues to faith (`growth-virtues`)
72. Matthew 25:14-30 — Accountability for entrusted resources (`stewardship-talents`)
73. Genesis 4:3-5 — Abel's offering and faith (`abel-offering`)
74. Exodus 12:5-13 — The blood as a sign of deliverance (`passover-blood`)
75. Exodus 24:5-8 — The covenant confirmed with blood (`covenant-blood`)
76. Leviticus 16:11-17 — The high priest on the Day of Atonement (`atonement-day`)
77. John 1:29 — Christ the Lamb of God (`lamb-of-god`)
78. 1 John 1:7 — Walking in light and cleansing from sin (`blood-cleansing`)
79. Acts 20:28 — The church purchased at great cost (`church-purchased`)
80. Matthew 26:27-28 — The blood of the new testament (`new-testament-cup`)
81. Hebrews 10:19-22 — Access through Christ's blood (`bold-access`)
82. Revelation 5:9-10 — The Lamb worthy of worship (`redeemed-song`)
83. Genesis 1:1 — God created all things (`creation-word`)
84. Romans 3:23 — All have sinned (`universal-sin`)
85. 2 Peter 1:20-21 — The origin of prophetic Scripture (`prophetic-inspiration`)
86. 1 Corinthians 15:3-8 — Witnesses of the risen Christ (`risen-witnesses`)
87. John 5:24 — From death unto life (`passed-to-life`)
88. 1 Timothy 4:16 — Guarding doctrine and conduct (`sound-doctrine`)
89. 1 Timothy 4:1-5 — Warnings against departure from the faith (`departure-faith`)
90. James 2:19 — Belief beyond mere acknowledgment (`faith-not-assent`)
91. 2 Corinthians 10:3-5 — Weapons of spiritual warfare (`warfare-thoughts`)
92. Ephesians 6:10-18 — The whole armour of God (`whole-armour`)
93. 1 Peter 5:8-9 — Vigilance against the adversary (`resist-devil`)
94. Judges 7:2-7 — Victory without boasting (`gideon-dependence`)
95. John 8:31-36 — Freedom through the Son (`truth-freedom`)
96. Matthew 4:1-11 — Christ answers temptation with Scripture (`scripture-temptation`)
97. Ephesians 4:28 — From stealing to generosity (`honest-labour`)
98. Exodus 20:16 — Refusing false testimony (`false-witness`)
99. Exodus 20:17 — The command against covetousness (`coveting-heart`)
100. 2 Corinthians 9:6-12 — Giving that produces thanksgiving (`generosity-thanks`)
101. Ephesians 5:18-21 — Being filled with the Spirit (`spirit-filled`)
102. Matthew 6:19-21 — Treasures that endure (`heavenly-treasure`)
103. Galatians 1:6-9 — Rejecting a distorted gospel (`gospel-unchanged`)
104. Acts 20:24 — Testifying to the gospel of grace (`gospel-grace`)
105. Galatians 5:1 — Standing firm in Christian liberty (`stand-fast`)
106. 1 Thessalonians 4:1-3 — Increasing in a walk pleasing to God (`walk-pleasing`)
107. Titus 2:11-14 — Redeemed for good works (`redemption-purpose`)
108. 1 John 3:1-3 — The hope of seeing Christ (`hope-purity`)
109. Titus 3:5-7 — Regeneration and renewal (`washing-renewal`)
110. Exodus 30:17-21 — The laver and priestly washing (`tabernacle-laver`)
111. Exodus 25:10-16 — Ark of the testimony (`ark-testimony`)
112. Exodus 25:17-22 — The mercy seat (`mercy-seat`)
113. Exodus 16:14-36 — Manna and the bread of life (`manna-bread`)
114. Numbers 17:1-11 — Aaron's rod and priestly authority (`aaron-rod`)
115. Exodus 25:8-9 — The sanctuary pattern (`tabernacle-pattern`)
116. Exodus 27:1-8 — The altar of burnt offering (`altar-sacrifice`)
117. Exodus 29:1-9 — Consecration of Aaron and his sons (`priest-consecration`)
118. Genesis 22:15-18 — God's promise to Abraham (`abraham-promise`)
119. Genesis 28:12-15 — God's promise at Bethel (`jacob-promise`)
120. Genesis 49:8-12 — The ruler from Judah (`judah-sceptre`)
121. Genesis 50:19-21 — God's providence in Joseph's suffering (`joseph-providence`)
122. Deuteronomy 18:15-19 — A prophet like Moses (`moses-prophet`)
123. Hebrews 4:8-11 — Joshua and the promised rest (`joshua-rest`)
124. 2 Samuel 7:12-16 — The enduring Davidic throne (`david-covenant`)
125. Matthew 21:1-5 — The meek King enters Jerusalem (`king-entry`)
126. Numbers 22:21-35 — Balaam's resisted warning (`balaam-warning`)
127. Exodus 14:13-31 — Deliverance at the Red Sea (`red-sea-deliverance`)
128. Hebrews 3:7-19 — Unbelief in the wilderness (`wilderness-unbelief`)
129. Psalm 73:1-28 — Understanding the prosperity of the wicked (`prosperity-envy`)
130. Job 1:8-22 — Suffering is not always punishment (`job-suffering`)
131. 2 Corinthians 5:10 — Accountability before Christ (`judgment-seat`)
132. Jeremiah 30:4-7 — The time of Jacob's trouble (`jacob-trouble`)
133. Daniel 9:24-27 — Daniel's seventy weeks (`seventy-weeks`)
134. Matthew 25:31-46 — The King judges the nations (`nations-judgment`)
135. Revelation 20:11-15 — The great white throne (`white-throne`)
136. 1 Corinthians 6:1-3 — Saints and the judgment of angels (`angels-judgment`)
137. 1 Corinthians 11:31-32 — Examining ourselves before God (`self-judgment`)
138. Revelation 19:11-16 — The returning King (`king-return`)
139. Revelation 21:1-4 — The new heaven and new earth (`new-creation`)
140. 1 Corinthians 15:20-23 — Christ the firstfruits (`resurrection-order`)
141. 2 Peter 3:8-9 — The Lord's patience (`patient-promise`)
142. Psalm 119:105 — Scripture as a lamp (`word-lamp`)
143. Galatians 5:7-9 — The influence of false teaching (`leaven-warning`)
144. 2 Corinthians 11:13-15 — Recognizing deceptive appearances (`angel-light`)
145. Revelation 2:8-11 — Faithfulness under persecution (`smyrna-faithful`)
146. Romans 10:9-13 — Believing with the heart (`heart-belief`)
147. Romans 10:14-15 — The need to hear the Gospel (`sent-preachers`)
148. Acts 8:26-39 — Philip explains Isaiah (`philip-eunuch`)
149. Acts 16:25-34 — The Philippian jailer's question (`jailer-believes`)
150. Isaiah 49:6 — A light to the Gentiles (`light-gentiles`)
151. Acts 15:6-21 — Grace and the Jerusalem council (`council-grace`)
152. 1 John 5:11-13 — Knowing that we have eternal life (`assurance-record`)
153. John 6:37 — Christ receives those who come (`christ-receives`)
154. Ephesians 1:13-14 — The Spirit as earnest of inheritance (`spirit-earnest`)
155. 1 Corinthians 4:1-2 — Faithfulness in entrusted ministry (`faithful-steward`)
156. Colossians 1:25-28 — Christ in you, the hope of glory (`christ-in-you`)
157. Ephesians 5:25-33 — Marriage and Christ's relationship to the church (`marriage-mystery`)
158. Acts 13:1-4 — The sending of Barnabas and Saul (`antioch-mission`)
159. Acts 20:17-35 — Overseers and the flock (`pastor-flock`)
160. Acts 5:27-29 — Obeying God rather than men (`obey-god`)
161. Acts 20:35 — The blessing of giving (`giving-blessing`)
162. 1 Corinthians 10:1-4 — The rock in the wilderness (`rock-wilderness`)
163. James 4:17 — Knowing good and failing to do it (`sin-omission`)
164. Ephesians 2:1-7 — Made alive with Christ (`living-quickened`)
165. John 14:6 — Christ the way to the Father (`only-way`)
166. Romans 5:3-5 — Tribulation and patience (`trial-patience`)
167. Psalm 37:7-9 — Resting in the Lord (`wait-lord`)
168. Daniel 6:10-23 — Daniel's steadfast prayer (`daniel-prayer`)
169. Philippians 4:6-7 — Prayer and the peace of God (`peace-prayer`)
170. 1 Thessalonians 4:13-18 — Comfort in the resurrection hope (`comfort-resurrection`)
171. 2 Timothy 4:6-8 — Loving Christ's appearing (`crown-righteousness`)
172. James 5:7-11 — Waiting patiently for the Lord (`farmer-patience`)
173. Colossians 4:12 — Labouring in prayer for others (`epaphras-prayer`)
174. 1 Thessalonians 5:16-18 — Thanksgiving in every circumstance (`thankful-will`)
175. Hebrews 12:5-11 — The Father's corrective discipline (`father-discipline`)
176. 1 Thessalonians 5:23-24 — Sanctification of the whole person (`whole-sanctification`)
177. Psalm 119:9 — Cleansing one's way by Scripture (`clean-way`)
178. Romans 6:19-22 — Yielding ourselves to righteousness (`yield-members`)
179. 2 Timothy 2:20-22 — A vessel prepared for good work (`vessel-service`)
180. James 1:13-15 — How temptation develops into sin (`temptation-desire`)
181. 2 Corinthians 7:9-11 — Godly sorrow and repentance (`godly-sorrow`)
182. Hebrews 2:10-18 — Christ's suffering and help for the tempted (`saviour-suffering`)
183. 2 Corinthians 1:3-7 — Receiving comfort to comfort others (`comfort-others`)
184. James 5:13-18 — Earnest prayer and restoration (`prayer-effectual`)
185. Mark 11:22-25 — Faith in prayer (`prayer-faith`)
186. Luke 15:17-24 — The returning son (`prodigal-return`)
187. Psalm 19:12-14 — Prayer against presumptuous sin (`presumptuous-sins`)
188. Ephesians 4:11-16 — Equipping believers for ministry (`equip-saints`)
189. 1 John 2:15-17 — Love not the world (`world-love`)
190. Romans 12:1-2 — Transformation through a renewed mind (`renewed-mind`)
191. Hebrews 11:24-26 — Choosing faithfulness over temporary pleasure (`moses-choice`)
192. 2 Corinthians 6:14-18 — The unequal yoke (`unequal-yoke`)
193. 1 Corinthians 6:19-20 — Glorifying God in the body (`body-temple`)
194. 1 Corinthians 8:9-13 — Liberty and the weaker brother (`weaker-brother`)
195. James 3:2-10 — The power of the tongue (`bridle-tongue`)
196. James 3:13-18 — Wisdom from above (`wisdom-above`)
197. Genesis 5:21-24 — Enoch walked with God (`enoch-walk`)
198. 1 Samuel 15:22-23 — Obedience rather than sacrifice (`obedience-sacrifice`)
199. Exodus 13:17-18 — God leads Israel by another route (`wilderness-route`)
200. 1 Timothy 6:6-10 — The danger of loving money (`money-love`)
201. Proverbs 9:10 — The beginning of wisdom (`fear-wisdom`)
202. Matthew 15:18-20 — What defiles a person (`heart-defilement`)
203. Proverbs 18:12 — Humility before honour (`honour-humility`)
204. Proverbs 31:25-31 — Character of the virtuous woman (`virtuous-woman`)
205. 1 Thessalonians 3:12-13 — Increasing love toward others (`growing-love`)
206. Galatians 6:1-2 — Restoring a fallen believer (`restore-meekness`)
207. Philippians 4:8-9 — Directing the mind toward good things (`good-thoughts`)
208. Genesis 3:1-6 — The serpent challenges God's word (`serpent-question`)
209. John 14:16-18 — The promised Comforter (`another-comforter`)
210. John 16:8-11 — Conviction of sin, righteousness and judgment (`spirit-conviction`)
211. John 16:13-15 — The Spirit of truth glorifies Christ (`spirit-truth`)
212. Romans 8:9-11 — Belonging to Christ through the Spirit (`spirit-indwelling`)
213. Romans 8:12-14 — Putting sinful deeds to death (`mortify-deeds`)
214. Galatians 5:16-18 — Walking in the Spirit (`walk-spirit`)
215. Galatians 5:22-23 — The fruit of the Spirit (`fruit-spirit`)
216. 1 Corinthians 2:12-14 — The Spirit and spiritual understanding (`spirit-teaching`)
217. 1 John 2:20-27 — The abiding anointing (`abiding-anointing`)
218. Acts 1:8 — Power to bear witness (`spirit-witness`)
219. Philippians 4:11-13 — Learning contentment (`contentment-strength`)
220. 1 Corinthians 5:1-13 — Responsibility in church discipline (`church-discipline`)
221. Colossians 2:9-10 — Complete in Christ (`complete-christ`)
222. Colossians 2:11-13 — Circumcision made without hands (`circumcision-hands`)
223. 2 Corinthians 5:18-21 — The ministry of reconciliation (`reconciliation-ministry`)
224. Galatians 6:7-10 — Sowing and reaping (`sowing-reaping`)
225. Hebrews 11:7 — Noah responds to God's warning (`noah-faith`)
226. Luke 14:15-24 — Excuses at the great supper (`invitation-excuses`)
227. Luke 14:25-33 — Counting the cost of discipleship (`count-cost`)
228. 2 Corinthians 8:11-12 — Giving according to what one has (`willing-giving`)

## Owner decision — original PDF storage (2026-12-20)
Do not upload or commit any of the four original PDFs to the encyclopedia repository. Keep only original study content, source inventory and progress records in GitHub. The PDFs remain in the owner's possession / original conversation attachments; their future availability is not guaranteed. Codex, Claude or ChatGPT must request access to the original PDFs when needed for further source review. Do not treat the existing notes as a complete substitute for the PDFs.

## v100 reader integration — owner requested
Connected 228 English draft notes through data/passage-notes.js (generated from JSON), loaded by index.html and included in service worker core. js/core.js versePanel uses native collapsed details sections, study notes first, lessons second, then Strong's and existing reference sections; prophecy and terms retained when present. Matching uses existing parseRef/covers for first selected verse. Related references clickable. English fallback labelled in TL/CEB. Browser visual verification and full reference validation remain pending; regenerate JS when JSON changes. Version 100 review branch only, coordinate version on eventual integration.

## v102 owner-approved panel layout
Owner tested v101 hover/Back/Close and requested all information sections permanently open, no collapse controls. Study Notes remain first, Lessons second. v102 adds desktop Strong's word hover using existing lazy dictionary entries, with click still opening full dictionary. Preserve panel history and Scripture hover. This supersedes earlier collapsed-default instructions. Browser verification of v102 pending; no merge.
