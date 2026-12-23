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
