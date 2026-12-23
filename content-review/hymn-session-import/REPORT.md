# v200: hymn import kept for the session, and Word/Excel slides

Baseline: `main` at d1e025b (v199). Review branch only; not merged or deployed.

## Why imported hymns disappeared

Reproduced with made-up test hymns before any change. It was not a storage fault:
both the Hymnal page and the Presentation page called `vault.lock('leave')` when you left them.
So moving from Hymnal to Presentation cleared the hymns, and Presentation asked for the file again.

## What changes

- One collection, in memory only. Import once in Hymnal; Presentation reads the same list.
- It is cleared by **Lock / Clear Imported Hymns**, or by closing or reloading the app.
- Owner decision (2026-12-23): minimizing or switching tabs no longer clears it.
  Anyone at an unattended, open computer can read the hymns until Lock.
- An app update waits while hymns are unlocked, because reloading would clear them.
- Presentation has no hymn file import any more (neither the encrypted file nor plain hymn JSON).
  It has a button that opens Hymnal. Manual hymn creation and Export hymn JSON stay;
  an exported hymn JSON can no longer be imported in the app.
- A saved schedule keeps only "Cebuano hymn #N".

## Word and Excel

Presentation → Content Library → Text. No library; `js/fot-office.js` loads on first use.

- Word: **Heading 1** = slide title; text under it = body; a page break or a line `---` starts another slide.
  List numbers and bullets, pictures and footnotes are not imported.
- Excel: first sheet, column names `Slide Number`, `Title`, `Body`, `Background` (optional).
- Limits: 10 MB, 200 slides, 200 letters a title, 5,000 a body, 150,000 in all.
- Files with macros are refused. Formulas are not run; their saved results are read.

## Checks

- JavaScript unit tests 199 pass; Python tests 63 pass. First page 319 KB of 340 KB.
- `tests/fot-session-import-browser.mjs` (desktop, portrait, landscape): sharing, line breaks, privacy, Lock,
  reload and reimport, saved schedule, templates, import, Preview, Schedule, Live, and use from the file with no network.
- `fot-presentation-browser`, `presentation-browser`, `fot-hymn-verify-browser`, `fot-display-verify-browser` pass.
- Word and Excel on this PC opened both templates; their re-saved copies imported correctly.
- Already failing the same way on v199, so not used: `fot-hymnal-browser`, `fot-hymnal-hosted-browser`,
  `fot-control-editor-browser`, `fot-control-live-browser`.
- Not tested: your real Cebuano file, a real phone, a projector, or updating an installed app.

## Added: hymn filters and hymns in Excel

**Filters** in Hymnal and Presentation: All Hymns (default), English, Cebuano / Bisaya. While Cebuano is locked,
All shows English only. Search works inside the chosen filter; "5" finds E005 and Cebuano 5, "E5" English only.

**Excel**, in both places (`js/fot-hymn-sheet.js`, loaded with the Presentation parts):

- Template columns: Hymn Number, Title, Language, Author, Composer, Category, Part Type, Part Number, Line Number,
  Lyrics Line. One lyric line per row, in singing order; a repeated chorus is written again, starting at line 1.
- Import shows a preview with ready, skipped and error counts. Wrong rows can be corrected on screen.
  A hymn with a wrong row is held back whole.
- A number already in the app is skipped, never replaced. Excel cannot be used to change an existing hymn.
- Imported hymns (both languages) are kept like the unlocked ones: memory only, cleared by Lock, reload or closing.
  Import them again next time.
- Export: English, Cebuano (only while unlocked or imported), or all. Any export with Cebuano asks first and warns
  that the file is **not encrypted**; the file name ends in `-PRIVATE`.
- The password package and Export hymn JSON are unchanged.

Checks: unit tests 205 pass (`tests/fot-hymn-sheet.test.mjs`); first page 319 KB of 340 KB;
`tests/fot-hymn-sheet-browser.mjs` passes on desktop, portrait and landscape and from the file with no network;
`fot-session-import-browser`, `fot-presentation-browser`, `presentation-browser`, `fot-hymn-verify-browser` and
`fot-display-verify-browser` pass; real Excel opened the template and its re-saved copy imported.
Not tested: your real Cebuano file, a real phone, a projector.

## Excel Tools button

The three Excel buttons are now one **Excel Tools** button beside the hymn search, in Hymnal and in Presentation.
It opens a popup with Download Template, Import and Export, and a close (×) button. Import preview and the export
warning are inside the popup. Closing it drops a preview that was not confirmed. After an import the popup closes and
the counts show in the page status line. Arrow and page keys do not move slides while it is open.
File formats, hymn data and session behaviour are unchanged. Unit and browser tests above pass again.
