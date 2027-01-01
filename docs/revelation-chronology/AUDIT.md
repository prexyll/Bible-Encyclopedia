# Tribulation chronology: audit and proposed master chart

For the owner's doctrinal and visual approval. **Nothing in the app is changed.** Chart: `master-chart.png` (and
`.svg`), made by `build.mjs`. It is in English only; Tagalog and Cebuano follow after approval.

## The proposed arrangement (after the owner's reference drawing)
Rapture, then seven years. Seven seals across all seven years. Seven trumpets from the middle to the end, ending with
the seventh seal. Seven vials at the end, within the seventh trumpet. Corrected against the drawing: a third of men die
at trumpet **6**; trumpet 5 torments and does not kill; trumpet 2 is "as it were a great mountain burning".

## Conflicts found

| # | What the app says now | Where | Would become |
|---|---|---|---|
| 1 | Seals **and trumpets** are both in the first 3½ years | `js/biblestory.js` (41 story text, 121 half headings, the event list); `data/terms.js` 47; `js/prophecy.js` 58 (short chart); `db/visuals.txt` 833-838 (drawing #71); `db/prophecies.txt` 444 (Seals view); `js/timeline-books.js` 58 (note under each event) | Seals across seven years; trumpets in the final half |
| 2 | All six seals fall early (first year or so), seal 7 just after | `js/biblestory.js` event days 0-830; the Timeline draws and numbers them from these | Seals spread over the seven years; seal 7 at the end |
| 3 | Trumpet 7 sounds **at the middle** and brings bowls for the whole last half | `js/biblestory.js` 70, bowls on days 1400-2090; `db/lessons.txt` 479-488 ("The Seven Years of Tribulation"); `data/terms.js` 49; `db/visuals.txt` 841; `db/theology.txt` 5529-5531 (topic 204) | Trumpet 7 and the vials at the end |
| 4 | The two witnesses prophesy in the **first** half and are killed at the middle | `js/biblestory.js` 55, 69 | Open: decision 1 |
| 5 | The great multitude is saved in the first year or two | `js/biblestory.js` 61 | Open: decision 2 |

**Follows the event list by itself, once that is corrected:** the Main and Tribulation Timeline, the Timeline popups,
the Teaching Library and its Presentation (`js/fot-library.js` 307). Where the prophecy lines end on the Timeline also
comes from these days, so those lines will move, and `tests/chart-v259/` must be recorded again after you have seen it.

**Also to change with each item:** the Tagalog and Cebuano copies of the same wording, and the Print Studio chart if the
new drawing is added there.

## Checked and found consistent
Drawing #68 (Seventy Weeks) and #77 (Prophetic Overview: "7 years, Tribulation"); the Rapture before the Tribulation;
the break in the middle of the week; the 1,260 days and 42 months; the order within each series in the Seals, Trumpets
and Vials prophecy drawings; the Bible passage notes; the chapter survey. Other groups' views in the comparative studies
are reported as theirs and stay. No Tribulation arrangement was found in the children's ministry lessons.

## Scripture points to weigh
- **Revelation 8:1-6.** The seventh seal is opened before the trumpets sound. Drawing trumpets 1-6 before seal 7 reads
  chapter 8 as the order John saw, not the order of events. The chart says so, and names the other view.
- **Revelation 7:3.** Nothing may hurt sea or trees until the servants of God are sealed, and trumpets 1-2 hurt both.
  The chart therefore puts the sealing before the middle.
- **Vials.** They are the last plagues (15:1), fall on those who already have the mark (16:2), and end with "It is done"
  (16:17). Revelation 10:7 speaks of the "days" of the seventh angel. Their place inside trumpet 7 is interpretation.

## The owner's decisions (2027-01-01)
The master chart is approved, with these points. The sections above are the audit as it was before the work.

- The Two Witnesses stay in the **first** 3½ years (so decision 1's recommendation was not taken). That their testimony
  prepares Israel to refuse the Antichrist and flee at the middle is our prophetic interpretation: Scripture does not
  state that cause. Texts connected: Revelation 11:3-12; Daniel 9:27; Matthew 24:15-21; Revelation 12:6, 13-17.
- Seals, Trumpets and Vials follow the owner's drawing.
- The great multitude stands between seals 6 and 7, with no date.
- The other approved placements stay.

## Applied on this branch (v265, not published; v264 is the reading hotfix)
- One source, `content-review/tribulation/chart.json` (schema step v59, `tools/fot_tribulation.py`), makes
  `data/tribulation.js`. `js/tribulation.js` draws it: Bible Drawing 71, the Teaching Library slides and Print Studio.
- Timeline events redated, End Times page, prophecy views, the Seven Years lesson, theology topic 204, Study terms.
- Test: `tests/tribulation-chart-browser.mjs`.

## Still for the owner
- Tagalog and Cebuano wording is new and needs a native speaker.
- The drawing's title, the lesson, theology topic and prophecy views are English only, as before.
- The Timeline prophecy lines end at new places, so the approved chart record (`tests/chart-v259/`) differs where the
  Tribulation is. It is recorded again only after you have seen the change. Until then `tests/browser.mjs` and
  `tests/mobile-compat.mjs` fail. Checked (2027-01-01): with the old event days put back, all six records match exactly,
  and every changed line belongs to the trumpets, vials, woman, mark, three angels or Babylon prophecies.
- No other teacher has checked the chart.

## Found by Full Regression and fixed
- Some letters in the new chart were smaller than 14, the Bible Drawings minimum.
- On a phone the drawing's own six steps were not listed under the chart.
- Older fault, also in v263: lines listed after a tap near the right edge did not stay lit once the side panel narrowed
  the chart. The moved lines exposed it.
- Test only: one tap point fell on the edge of another line's name. The test now keeps its point 2 pixels clear.

## Output review and the v265 run (2027-01-01)
- Fixed: Present Lesson on drawing 71 showed headings only; the Live window drew the main chart in English.
- Fixed in a test: `offline-browser` failed at random, because the app could install the new version before the test had
  switched its simulated failure on.
- v264 (reading hotfix) merged. Full Regression 91 of 94; low-end 2 of 2; stress 2 of 2; updates and offline 4 of 4.
- Open: `browser` and `mobile-compat` wait for approval of the Timeline record.
- Open: `ministry-games-browser` failed once of the full runs (small phone, one crossword scrolls 2 px). It passed alone
  here and on v264. No ministry code is changed on this branch. Folder:
  `work/test-results/failures/2027-01-01T07-46-49-626Z-ministry-games-browser`.
- Present Lesson shows the words only, no chart picture, as for every drawing.

## Final run, and one check that does not pass (2027-01-01)
- The owner approved the screenshots and designs, the midpoint reference "Daniel 9:27; Matthew 24:15-16", and publishing
  v265 if all required checks pass. The Timeline record was made again: only the six Tribulation lines moved.
- Full Regression 93 of 94; low-end 2 of 2; stress 2 of 2; updates and offline 4 of 4; every start page within 340 KB
  (front page 298).
- Failed: `ministry-games-browser`, small phone (360x640), crossword, "the game scrolls". It is a fault of the published
  v264, not of this branch (no ministry code is changed): on v264, 27 of 200 crosswords on that screen scroll, by 2 to 13
  pixels. The words are chosen at random, so the test fails only sometimes.
- Not merged and not published: waiting for the owner's decision on that fault.

## Final visual review (2027-01-01): made beside v265, released after it as v266 (docs/v266/README.md)
The placements and words are the approved ones; only the drawing changed.
- Whole chart: no letter under 16 in a picture 960 wide (was 14). Seal names stay inside their arcs (they crossed the dashed lines), the
  Cebuano heading stays in its box, a reference is never divided, and the words of the middle stand beside their own line. Series names
  are white on a darker shade of their colour (gold and purple letters were weak on light themes). The arrow "← 7" is gone.
- Printed series pages and the two-judgment slides: references and headings in the text colour; larger words on paper.
- `tests/tribulation-chart-browser.mjs` now also checks names inside arcs, boxes and cards, and the larger letters.
- The Timeline record (`tests/chart-v259/`) was made again after the owner's approval (`ee998214`), so `browser` and `mobile-compat` no longer wait.
- Not tried on a real projector.

**The Timeline test that failed now and then** (`timeline-leave-browser`) pressed + and then the right arrow at once. The arrow appears only
with the next drawn frame, so on a busy computer it was not there yet. Shown by making the next frame 0.7 s late: the old step fails
6 of 6 with the same message, the new one 0 of 6. The test now requires the arrow to appear, then presses it. Every other check is unchanged.
