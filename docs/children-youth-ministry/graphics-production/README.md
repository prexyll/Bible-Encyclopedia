# Graphics production: batches 11 to 15

Status (2026-12-29): **draft, for the owner's review.** Nothing here is in the app, merged or published.

The owner approved how the baby, collars, faces and hair are drawn (2026-12-29); `sheets/all-faces-and-hair.jpg` and
`hand-samples/baby-before-after.jpg` are what they saw. Keep to these. That was approval of the drawing style: the
pictures stay `draft` until the owner says they may be used in the app.

| Batch | Contents | Contact sheet |
| --- | --- | --- |
| 11 | 19 Who Am I? portraits, transparent | `sheets/batch-11-portraits.jpg` |
| 12 | 42 Old Testament pictures | `sheets/batch-12-old-testament.jpg` |
| 13 | 34 Jesus and His Church pictures | `sheets/batch-13-jesus-and-church.jpg` |
| 14 | 32 Foundations, Living and Hope, and Real Life pictures | `sheets/batch-14-foundations-living-real-life.jpg` |
| 15 | 43 picture cards, 33 colouring sheets | `sheets/batch-15-cards.jpg`, `sheets/batch-15-coloring.jpg` |

- [CHECKLIST.md](CHECKLIST.md) (and `checklist.csv`): every lesson, activity and picture with its status and size.
- [HANDS.md](HANDS.md): hands, necks and praying. Read it before drawing a person.
- `sheets/*-hands-*.jpg`: every hand, close up. `hand-samples/`: the samples the owner looked at.
- `engine/`: the drawing method. `python3 engine/produce.py` makes everything again; `L` alone makes the patch and lists.
- `lock.py`: improved pictures that the older batch scripts may not write over.

## To use a picture after approval
For whoever owns the ministry branch. In this order: copy the two J09 v5 WebPs
(`content-review/j09-woman-test/v5/j09/ministry-art/`) to `ministry/art/`; add `fot_art_j09_woman_v5.sql` and then
`tools/fot_art_production.sql` as a new additive step after the last art step; set the approved pictures and their
assets to `approved`; export. Until then the files are in the repository but in no download: the offline pack and the
release take only pictures that `ministry/data/art.js` names.

Older draft layered scenes of the same lesson (T11, T20, T39, J07, J10, J11, J15, F14, L06, R06, R09) are replaced by the
new draft when the patch runs. Their layer files stay.

## Not done
- The games do not show picture cards and the print menu has no colouring sheets: those are functions, not artwork.
- Lesson screens use the 960 x 640 copy; nothing uses the projector copies yet.
- Tagalog and Cebuano descriptions need a native reader.
- Not printed on paper and not shown on a real projector; checked only on screen and in grey.
