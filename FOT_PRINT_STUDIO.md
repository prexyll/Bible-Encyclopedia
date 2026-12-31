# Print Studio

Make Gospel literature and print it without internet. Menu: **Print Studio** (under **More** on screens up to 1580 px).
Addresses: `#/print`, then `/tracts`, `/handouts`, `/booklets`, `/cards`, `/charts` and `/custom`.

## The six sections (v260)

| Section | What it makes | Languages |
|---|---|---|
| **Gospel Tracts** | The 20 approved tracts, unchanged since v238 | English, Tagalog, Cebuano |
| **Bible Lesson Handouts** | Any lesson, theology entry or study on one page, two pages or in full; student or teacher copy; outline, questions, note lines | English; the 20 tract studies, and all verses and labels, also in Tagalog and Cebuano |
| **New Believers Booklets** | Ten booklets with cover, contents, page numbers and folding order | Four in three languages, six in English |
| **Scripture Cards** | Any verses, eight subjects or your own choice, seven sizes, one or two sides, cutting guides | English, Tagalog, Cebuano |
| **Bible Maps and Charts** | The app's own maps, journeys, prophecy pictures, End Times, dispensations, chronology and all 78 drawings; A4 or A3, one page or a poster of several sheets, colour or ink saving | As in the app |
| **Custom Print Layouts** | Your own page of words, verses, pictures, a photo and church details; front and back, undo and redo, saved pages | As typed |

Rules that stay:
- A lesson is never changed. Words changed for paper are kept on the device, apart from the lesson, and can be put back.
- A verse on paper is always the installed Bible text and cannot be typed over in a handout, booklet or card.
- Long lessons are shortened for one page in fixed steps, and the page says what was left out. Letters never go under 8.5 points.
- Nothing is stored twice: verses, lessons, maps and drawings are read from the app when a page is made.
- Maps and charts are not redesigned here, and there is no master atlas. AD 33 stays the default.
- Every section loads its own files only when it is opened. Leaving it leaves no timer, listener or hidden page behind.

**For the owner's review** (words written for v260): the booklet titles, the choice of lessons and verses, the printed labels and the
question pattern “What does it teach about …?” are all in `content-review/print-sets/sets.txt`. The starting pages of Custom Print Layouts
are in `js/print-custom.js`. No new doctrinal text was written: the booklets are made of the approved lessons and tracts.

## Gospel Tracts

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
| Full | All explanation | All but the closing ones | The closing reading verses | Tri-fold, 1 per sheet |
| Compact | One short line for each part | The main verse of each part and the "God provides" verses | Front verse, closing verses, supporting verses | Front and back, 4 per sheet |
| Pocket Gospel Card | The Gospel in a few steps | Its own key verses | A few, listed on the card | Front and back, 6 per sheet |

- All three carry the cover drawing. Full also has the round drawings; Compact has them on folded layouts.
- All three state salvation by grace through faith, with Ephesians 2:8-9, Romans 3:24 or Romans 4:5 written out.
- The card is for one side or front and back. It is folded only for larger print (below).
- Each format starts with the layout in the last column. You can then change it.
- Every tract and card closes with "After You Are Saved": find a sound, Bible-believing local church, read the Bible and
  pray, with Acts 2:42, 2 Timothy 3:16-17 and Hebrews 10:25 named. No picture stands beside these words; where their
  column has room, they are set up to a tenth larger. Baptism is taught, and pictured, in its own tract.
- The foot of every tract is the same when no church details are filled in: "Given to you by:", a line to write on, and
  "Read the Bible for yourself. Scripture: King James Version. · Biblical Truth — Rightly Divided" (in Tagalog and
  Cebuano with their own Bible).

## Scripture and explanation

The reader should see at once which words are the Bible's.

- Bible quotations, and only they: Source Serif 4 Medium Italic, darker than the other words, beside a gold rule (grey
  in Ink Saving), with a bold upright reference.
- Everything a person wrote is upright, including the line under the cover title.
- Verse letters are about 20% taller than the explanation's, in all five designs.
- Modern and Ink Saving have a heavier verse rule and smaller section headings; Modern also has a soft gold ground
  behind each verse.

## Text size on A4

The studio picks the largest text that fits. Below 8 it says the text is small. Below 6.5 it shows a red warning, puts a
banner on the preview and asks before printing. If the words do not fit at all, no page is made. These sizes are
measured in FOT Sans points; the serif designs print about a tenth larger. They are the size of the explanation; verses
are printed taller. A piece that would fall below 6.5 is set once more with closer spacing and a lower picture; its
words and verses stay the same.

Front and back, portrait, no church details, smallest and largest over the 20 tracts and three languages. "Warn" is
how many of the 60 get the red warning.

| Per sheet | Full | Compact | Pocket Gospel Card |
|---|---|---|---|
| 2 | 6.5-10.2 | 9.0-13.1 | - |
| 4 | 4.6-7.3 (32 warn) | 6.6-9.5 | 7.6-10.6 |
| 6 | 4.0-6.7 (58 warn) | 6.0-8.1 (4 warn) | 6.6-9.3 |
| 8 | 3.4-5.5 (all warn) | 4.8-6.9 (52 warn) | 5.2-7.3 (32 warn) |
| 9 | 3.0-5.1 (all warn) | 4.6-6.9 (55 warn) | 5.4-7.1 (45 warn) |
| 12 | 3.2-4.2 (all warn; 8 make no page) | 3.7-5.5 (all warn) | 4.4-6.0 (all warn) |

- Full is comfortable as a tri-fold, a bi-fold or a booklet (9 or more).
- Full on one side of A4 is too small. Use front and back, a fold, or larger paper.
- Cards: 6 per A4 is about 65 x 141 mm. 8 per A4 is 97 x 70 mm. One side: use 2 per sheet.
- With every church field filled in, the usual layouts stay readable.
- Printing two languages back to back puts a whole tract on each side. Use 2 per sheet.

### Larger print

In the Pocket Gospel Card format, tick **Larger print**. The card is printed on both sides, 2 per A4 sheet, cut and
folded once to about 97 x 141 mm. Every verse stays. Verses print at about 13 points (10.5 at the least), against 8.6
(7 at the least) for 6 per sheet.

The page shows the verse size beside the size of the other text. For older readers choose the large card, Full as a
tri-fold or booklet, or Compact at 2 per sheet: verses print at about 12 to 14 points.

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
loads its own files: about 160 KB compressed, including three fonts for printing. Against the approved app, the saved
app grows by 453 KB (about 160 KB compressed): 7.07 MB to 7.52 MB.

Opening a tract also saves the Bible books that all 20 tracts quote, a few at a time: 25 books in three versions,
5.8 MB (about 1.7 MB compressed). They are part of the app already, so the app does not grow.

## For developers

| File | Job |
|---|---|
| `content-review/gospel-tracts/*.tract`, `library.txt`, `labels.txt` | The words. Edit these. |
| `tools/fot_print.py` | `generate` writes the SQLite step v47, `build` writes `data/print-tracts.js`, `review` writes `REVIEW.md` |
| `js/print-studio.js` | Pages, fitting the text, sheets, printing |
| `js/print-layout.js` | Paper, grids, front-to-back positions, folds, guides (no page code) |
| `js/print-art.js` | Original drawings; colours come from the design |
| `js/print-qr.js` | QR codes made on the device |
| `js/print-base.js` | What every section shares: designs, church details, print layer, languages |
| `js/print-pages.js` | Pouring text into pages, preview, folding order, changed words |
| `js/print-docs.js` | Reads lessons, theology, studies and tracts as one kind of document |
| `js/print-handouts.js`, `-booklets`, `-cards`, `-charts`, `-custom` | One file for each section |
| `content-review/print-sets/sets.txt` | Booklets, verse subjects and printed labels. Edit this. |
| `tools/fot_print_sets.py` | `generate` writes `fot_print_sets_v57.sql`, `build` writes `data/print-sets.js` |
| `css/print-studio.css` | Studio pages and the five designs |

- A new tract: add `<name>.tract` in all three languages, set it to `ready` in `library.txt`, then run `generate`,
  `build` and `review`. Card parts are written `== card:kind` at the end of the file. Steps 46 (v236) and 47
  (v238) are released and frozen: a change to the words now needs a new step (48) before `generate`.
- Tests: `node --test tests/print-studio.test.mjs`, `python -m unittest tests.test_fot_print`,
  `node tests/print-studio-browser.mjs`. The other sections: `node tests/print-sections-browser.mjs` and
  `python -m unittest tests.test_fot_print_sets`.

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
