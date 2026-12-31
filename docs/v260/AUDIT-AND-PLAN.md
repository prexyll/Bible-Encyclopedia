# v260 Print Studio and performance: audit and plan

For the owner's approval (2026-12-30). Branch `review/v260-print-studio`, from the published v259 (`613c970e`). **The app is unchanged:** this
branch only adds these reports, the drawing samples and one measuring tool. Released on 2026-12-31 with the owner's approval. The drawings: [DRAWINGS.md](DRAWINGS.md).

## 1. What a visitor really downloads (v259 on GitHub Pages)
Measured in Chrome with `tools/measure-live.mjs`: compressed files with their headers, until the page has loaded. 1 KB = 1024 bytes.

| First visit to | Before the page has loaded | Files | Slow line (50 KB/s): loaded after |
|---|---|---|---|
| Front page | 395 to 445 KB | 44 to 46 | 11.5 s |
| Timeline | 377 KB | 43 | 9.4 s |
| Print Studio, opened directly | 465 KB (545 KB in one run) | 54 | 13.8 s |

- After that, 540 to 596 KB more came quietly in the background. The offline copy made by the service worker is not in these figures.
- The first words show after about 1.7 s on the slow line.
- **Why the project's own test says 334 to 341 KB:** it leaves out `js/home.js` (17.5 KB), the two heading fonts (50 KB) and the headers, and GitHub
  compresses a little less than the test. So the 340 KB limit is not kept in real use. The limit stays; the test must count everything.
- The front page has two figures because the heading fonts sometimes arrive before the page has loaded and sometimes after.

### Low-end baseline (`tools/measure-lowend.mjs`, v259)
| | 4 times slower | 6 times slower |
|---|---|---|
| Start until the Timeline is drawn | 1483 ms | 2178 ms |
| Open Prophecy | 652 ms | 1077 ms |
| Open a Bible chapter | 319 ms | 359 ms |
| Open Lessons | 171 ms | 271 ms |
| Open Search again | 240 ms | 410 ms |

Memory: 4 MB after opening, 18 MB after a tour and one search. The computer was also doing other work during part of this run, so it will be
measured again, alone, before Phase 1 is compared with it.

### Loaded at the start, but hardly used there
| Part | Size | Used on the front page |
|---|---|---|
| Lessons (with four feature lessons) | about 50 KB | only for links |
| Heading fonts | 50 KB | can come after the first words show |
| Map and places | about 23 KB | map code 3% |
| Gospel harmony | about 21 KB | 17% |
| Presentation and teaching reader | about 18 KB | 17 to 20% |
| Word study | about 9 KB | 9% |

## 2. Print Studio today
- Only **Gospel Tracts** works: 20 tracts, three languages, three formats. The other five sections say "Later phase".
- Can be shared by every section: paper sizes, folds, front and back, cutting marks (`js/print-layout.js`), print pictures, QR codes, the five
  print designs, church details and saved settings.
- Fault to remove: the first page of Print Studio loads tract words it does not need (46.5 KB).
- Never tested here: a real printer.

## 3. Plan
Each phase ends with tests, pictures and figures. Order of work:

| Phase | Work | Finished when |
|---|---|---|
| 1. Faster start | Load the parts in the table above only when they are needed. One test counts the whole real first visit. | Front page and Timeline at 300 to 320 KB, never over 340 KB, on the real measure. Every feature, offline use and saved data as before. |
| 7a. Shared printing base | Split the shared printing code from the tracts. (Phase 7 starts early, so that no section is built twice.) | Tracts print exactly as before; the Print Studio front page loads no tract words. |
| Drawings | The approved standard for all 78, in groups: order 1, 2, then 3. | You approve each group. Every correction is on your approved list. |
| 2. Lesson handouts | Choose a lesson; one or two pages; student or teacher copy. Uses the lessons already in the app. | A4 and Letter; no cut words; three languages where the lesson has them. |
| 3. New Believers Booklets | Ten topics, from approved lessons. New words are listed apart. | **You approve all new teaching before it goes in.** |
| 4. Scripture Cards | Verses by topic or your own choice; several on a sheet; front and back. | Verses come from the app's Bible. Fronts and backs match in the PDF. |
| 5. Maps and Charts | The present maps and charts as they are, plus the approved drawings; A4, A3 and posters of several sheets; color or ink saving. | AD 33 as the default. No map redesigned. No master atlas. |
| 6. Custom layouts | Your own words, verses and pictures in simple ready layouts. | Saved on the device; no large library added. |
| 7b, 8, 9. Finish | One look in five designs; measure again; all tests; sample PDFs; figures before and after; permanent rules updated. | Full, low-end, stress and update tests pass. **You approve before merge or publishing.** |

### Expected effect of Phase 1 (an estimate, not a result)
| | Now | Expected |
|---|---|---|
| Front page | 395 to 445 KB | about 283 to 320 KB |
| Timeline | 377 KB | about 300 KB |

### How it stays light
- No printing code, drawing or booklet is loaded at the start. Each section loads its own part when it is opened.
- Drawings: 1.4 to 5 KB each when compressed. The gallery draws only what is near the screen; today it draws all 78 at once.
- Ink saving and the five themes change colors only; there is one file for each drawing.
- Bible verses, lessons and pictures are used from where they are now. Nothing is copied.
- New words go into the SQLite master and are exported, as the project rules say.

### Risks
- Moving code out of the start can break a link into another page. Every route is opened directly, online, offline and from an old version.
- Tagalog and Cebuano wording needs a native reader.
- Print must also be tried on your own printer. A PDF is not proof of paper.

## 4. Checks done
| Check | Result |
|---|---|
| Quick Check on v259 and on this branch | Pass, 5 of 5 on each. On the branch 3 browser tests first stopped because this computer's Playwright path was not set; run again with the path, they passed. |
| Full, low-end, stress and update tests | Not run: the app is unchanged. They run in the phases above. |
| Drawing references | Pass: all 538 exist |
| 14 samples: words over each other, cut off or too small | None found |
| Table contrast in five themes | Pass: lowest 4.89 to 1 (4.5 is needed) |
| Samples on a 390 px phone | No sideways scrolling |
| Samples printed to PDF | 14 samples on 14 pages, A4 landscape |
| Picture samples on an upright phone | Letters are still small: the phone must be turned or the picture enlarged. Tables change their shape and are readable. |
| Real phone, projector, printer | Not tested |

## 5. What needs your decision
1. The visual standard shown in the samples.
2. The corrections marked order 1 in DRAWINGS.md, the corrections already shown in the samples, and the added references.
3. Number 71, the Tribulation in order: make it agree with the approved prophecy pages (seals, then trumpets, in the first half; bowls in the
   Great Tribulation)?
4. This plan and the start of Phase 1.
