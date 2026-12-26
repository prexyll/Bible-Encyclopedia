# Print Studio

Make Gospel literature and print it without internet. Menu: **Print Studio** (under **More** on screens up to 1580 px).
Addresses: `#/print`, `#/print/tracts`, `#/print/tracts/<name>`.

## What is in it

- Six sections are shown. Only **Gospel Tracts** works. The other five are later phases.
- All 20 Gospel tracts are ready. Each is in English (KJV), Tagalog (Ang Dating Biblia) and Cebuano (Bugna), and in
  three content formats: 60 language editions, 180 versions.
- Each tract has its own cover drawing. Spare room is filled with a drawing that follows the subject.
- Five designs: Olive and Parchment, Illustrated Gospel, Biblical Storybook, Modern Minimalist, Ink Saving.
- Paper: A4, A3, A5, Letter, Legal or your own size; upright or sideways.
- 1, 2, 4, 6, 8, 9 or 12 on a sheet, your own rows and columns, or your own tract size.
- One side, front and back, bi-fold, tri-fold, or an 8-page pocket booklet.
- Long-edge or short-edge duplex, or fronts first and backs second by hand. An alignment test sheet.
- Margins, space between, bleed, and corner marks, dashed lines or no guides.
- Optional church name, logo, pastor, address, contact, website, QR code, service times and invitation. Saved only on
  the device.
- Saved print settings.

## Three content formats

You choose the format. The format alone decides the words and the verses. The number on a sheet never changes them:
a smaller piece only gets smaller text. The studio lists the verses on the page, under **Scripture**.

| Format | Words | Verses written out | Verses only named ("See also") | Starts as |
|---|---|---|---|---|
| Full | All explanation | All | None | Tri-fold, 1 per sheet |
| Compact | One short line for each part | The main verse of each part and the "God provides" verses | Front verse, next-step verse, supporting verses | Front and back, 4 per sheet |
| Pocket Gospel Card | The Gospel in a few steps | Its own key verses | A few, listed on the card | Front and back, 6 per sheet |

- All three carry the cover drawing. Full also has the round drawings; Compact has them on folded layouts.
- All three state salvation by grace through faith, with Ephesians 2:8-9, Romans 3:24 or Romans 4:5 written out.
- The card is for one side or front and back. It is not folded.
- Each format starts with the layout in the last column. You can then change it.

## Text size on A4

The studio picks the largest text that fits. Below 8 it says the text is small. Below 6.5 it shows a red warning, puts a
banner on the preview and asks before printing. If the words do not fit at all, no page is made. These sizes are
measured in FOT Sans points; the serif designs print about a tenth larger.

Front and back, portrait, no church details, smallest and largest over the 20 tracts and three languages. "Warn" is
how many of the 60 get the red warning.

| Per sheet | Full | Compact | Pocket Gospel Card |
|---|---|---|---|
| 2 | 6.5-10.9 | 9.4-13.1 | - |
| 4 | 4.5-7.8 (44 warn) | 7.0-10.5 | 7.7-11.3 |
| 6 | 3.8-6.4 (all warn) | 6.1-9.1 (6 warn) | 6.6-10.2 |
| 8 | 3.3-5.5 (all warn) | 4.7-7.8 (49 warn) | 5.4-8.8 (29 warn) |
| 9 | 3.0-5.2 (all warn) | 4.6-7.0 (55 warn) | 5.1-7.6 (46 warn) |
| 12 | 3.1-4.1 (all warn; 8 make no page) | 3.8-5.8 (all warn) | 4.0-6.1 (all warn) |

- Full is comfortable as a tri-fold (9.5 or more), a bi-fold (10 or more) or a booklet (9.3 or more).
- Full on one side of A4 is too small. Use front and back, a fold, or larger paper.
- Cards: 6 per A4 is about 65 x 141 mm. 8 per A4 is 97 x 70 mm. One side: use 2 per sheet.
- With every church field filled in, the usual layouts stay readable. One exception: the Tagalog Compact "Five Things"
  at 4 per sheet drops to 6.47 and shows the warning.
- Printing two languages back to back puts a whole tract on each side. Use 2 per sheet.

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
loads its own files: about 162 KB compressed, including three fonts for printing. Against the approved app, the saved
app grows by 418 KB (about 160 KB compressed): 7.07 MB to 7.49 MB.

Opening a tract also saves the Bible books that all 20 tracts quote, a few at a time: 25 books in three versions,
5.8 MB (about 1.7 MB compressed). They are part of the app already, so the app does not grow.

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
  `build` and `review`. Card parts are written `== card:kind` at the end of the file. Until v46 is applied to the
  owner's master, step 46 may be regenerated. After that, new tracts need a new schema step.
- Tests: `node --test tests/print-studio.test.mjs`, `python -m unittest tests.test_fot_print`,
  `node tests/print-studio-browser.mjs`.

## Sources

All tract wording, drawings and layouts were written for this app, using the approved Foundation of Truth lessons.
Nothing was copied from another tract. Verses come from the app's own KJV, Ang Dating Biblia and Bugna. The print font
is EB Garamond (SIL Open Font License, see `css/fonts/LICENSE.md`).

## Not checked yet

- No real printer was used. Sizes and front-to-back positions were checked in PDF files and on screen only.
- Tagalog and Cebuano wording needs a native speaker (`content-review/gospel-tracts/REVIEW.md`).
- The app's Bugna text has a few spelling slips that print as they are, for example "misunodsi" in John 1:29, "along"
  in Luke 23:41, "alua" in John 14:3 and "kinabuhia" in 1 John 5:11. The Bible text was not changed.
- Phones were emulated, not tried on real devices. Printing from a phone depends on that phone's print window.
