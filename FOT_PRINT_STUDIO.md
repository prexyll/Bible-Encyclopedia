# Print Studio

Make Gospel literature and print it without internet. Menu: **Print Studio** (under **More** on screens up to 1580 px).
Addresses: `#/print`, `#/print/tracts`, `#/print/tracts/<name>`.

## What is in this first batch

- Six sections are shown. Only **Gospel Tracts** works. The other five are later phases.
- 20 tracts are listed. Three are ready: Five Things Everyone Needs to Know, Three Things God Requires, and the Romans
  Road to Salvation. Each is in English (KJV), Tagalog (Ang Dating Biblia) and Cebuano (Bugna).
- Five designs: Olive and Parchment, Illustrated Gospel, Biblical Storybook, Modern Minimalist, Ink Saving.
- Paper: A4, A3, A5, Letter, Legal or your own size; upright or sideways.
- 1, 2, 4, 6, 8, 9 or 12 on a sheet, your own rows and columns, or your own tract size.
- One side, front and back, bi-fold, tri-fold, or an 8-page pocket booklet.
- Long-edge or short-edge duplex, or fronts first and backs second by hand. An alignment test sheet.
- Margins, space between, bleed, and corner marks, dashed lines or no guides.
- Optional church name, logo, pastor, address, contact, website, QR code, service times and invitation. Saved only on
  the device.
- Saved print settings.

## How the text is fitted

The studio picks the largest text that fits. With **Automatic** it shortens the wording only when it must:

| Wording | What is printed |
|---|---|
| Full | All explanation and all verses |
| Standard | Explanation, main verses, other references named |
| Short | Short lines and main verses |
| Brief | Short lines, verse references, and the Gospel verse |

It warns when the text is small, and again when it is too small to read.

## What to expect on A4

- 2 or 4 per sheet: the normal choice. Four per sheet is A6 size.
- 6 or 8 per sheet: readable, but small. 8 per sheet uses Brief wording.
- 9 and 12 per sheet: for most tracts the studio warns that the text is too small.
- One-sided, 4 per sheet: too small for a whole tract. Use 2, or print front and back.

## Printing

In the print window choose the same paper, **Scale 100%**, **Margins: None**, and keep **background graphics** on if
asked. Print one sheet first and hold it to the light to check front and back. If the back is a little off, use
**Move back right** and **Move back down**.

A PDF is made with the print window: choose **Save as PDF**. The app keeps no PDF files.

## Offline

The studio works when `index.html` is opened from disk. In a browser from the website, its files are saved with the
app. Verses are saved after the app has already been visited once, or with **offline use** on the About page.

## Size

Nothing is added to the first page beyond a few lines (334 KB of the 340 KB limit, as before). Opening Print Studio
loads its own files: about 122 KB compressed, including three fonts for printing. The saved app grows by about 0.2 MB.

## For developers

| File | Job |
|---|---|
| `content-review/gospel-tracts/*.tract`, `library.txt`, `labels.txt` | The words. Edit these. |
| `tools/fot_print.py` | `generate` writes the SQLite step v46, `build` writes `data/print-tracts.js`, `review` writes `REVIEW.md` |
| `js/print-studio.js` | Pages, fitting the text, sheets, printing |
| `js/print-layout.js` | Paper, grids, front-to-back positions, folds, guides (no page code) |
| `js/print-art.js` | Original drawings; colours come from the design |
| `js/print-qr.js` | QR codes made on the device |
| `css/print-studio.css` | Studio pages and the five designs |

- A new tract: add `<name>.tract` in all three languages, set it to `ready` in `library.txt`, then run `generate`,
  `build` and `review`. Until v46 is applied to the owner's master, step 46 may be regenerated. After that, new tracts
  need a new schema step.
- Tests: `node --test tests/print-studio.test.mjs`, `python -m unittest tests.test_fot_print`,
  `node tests/print-studio-browser.mjs`.

## Sources

All tract wording, drawings and layouts were written for this app, using the approved Foundation of Truth lessons.
Nothing was copied from another tract. Verses come from the app's own KJV, Ang Dating Biblia and Bugna. The print font
is EB Garamond (SIL Open Font License, see `css/fonts/LICENSE.md`).

## Not checked yet

- No real printer was used. Sizes and front-to-back positions were checked in PDF files and on screen only.
- Tagalog and Cebuano wording needs a native speaker (`content-review/gospel-tracts/REVIEW.md`).
- Phones were emulated, not tried on real devices. Printing from a phone depends on that phone's print window.
