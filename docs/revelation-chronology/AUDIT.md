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

## Decisions needed
1. **Two witnesses.** Revelation 11:12-14 ties their rising to the end of the second woe (trumpet 6), which on this
   arrangement is near the end. Recommended: their 1,260 days are the **final** half.
2. **Great multitude** (7:9-17). Recommended: show it between seals 6 and 7 as a vision, with no day of its own.
3. **Approve the chart**, including the note on Revelation 8, or say what to change.

## Not done yet
The app changes, translations, themes, zoom, fullscreen, Presentation, Print Studio, offline and startup checks. None of
the chart has been checked by another teacher.
