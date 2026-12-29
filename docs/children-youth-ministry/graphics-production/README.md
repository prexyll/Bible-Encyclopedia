# Graphics production: batches 11 to 15

Status (2026-12-29): **the 203 pictures and 47 backgrounds are approved by the owner. Not in the app, merged or published.**

`approvals.csv` ties the approval to the exact files; `engine/approval.py` stops the drawing program when an approved file
would change. Still drafts: the 5 kinds of light and the new pictures for F11 and R12.
`sheets/all-faces-and-hair.jpg` shows the approved faces and hair.

| Batch | Contents | Contact sheet |
| --- | --- | --- |
| 11 | 19 Who Am I? portraits, transparent | `sheets/batch-11-portraits.jpg` |
| 12 | 42 Old Testament pictures | `sheets/batch-12-old-testament.jpg` |
| 13 | 34 Jesus and His Church pictures | `sheets/batch-13-jesus-and-church.jpg` |
| 14 | 32 Foundations, Living and Hope, and Real Life pictures | `sheets/batch-14-foundations-living-real-life.jpg` |
| 15 | 43 picture cards, 33 colouring sheets | `sheets/batch-15-cards.jpg`, `sheets/batch-15-coloring.jpg` |
| - | 47 backgrounds, 5 kinds of light | `sheets/backgrounds-1.jpg`, `-2.jpg`, `lights-for-approval.jpg`, `lamplight-for-approval.jpg` |

- [REVIEW.md](REVIEW.md): the quality review: what passed, what was corrected, what the owner should decide.
- `engine/descriptions.py`: what the Bible says and what is imagined, for every picture. Edit descriptions there.
- [BACKGROUNDS.md](BACKGROUNDS.md): the background library, its size limits and measurements.
- [INTEGRATION-REPORT.md](INTEGRATION-REPORT.md): what the app now shows on the review branch, with tests and screens.
- **[FINAL-INVENTORY.md](FINAL-INVENTORY.md): what exists, what is approved, sizes and tests. [INTEGRATION-HANDOVER.md](INTEGRATION-HANDOVER.md): joining with the curriculum branch.**
- [FINAL-IMPROVEMENTS.md](FINAL-IMPROVEMENTS.md): F11, R12, the light layers, pictures in "Show to the class", and the sizes.
- [INTEGRATION-PLAN.md](INTEGRATION-PLAN.md): the plan the owner approved for it.
- `corrections/`: T26, J13 and T28 drawn again; they wait for the owner (`engine/corrections.py`).
- [CHECKLIST.md](CHECKLIST.md) (and `checklist.csv`): every lesson, activity and picture with its status and size.
- [HANDS.md](HANDS.md): hands, necks and praying. Read it before drawing a person.
- `sheets/*-hands-*.jpg`: every hand, close up. `hand-samples/`: the samples the owner looked at.
- `engine/`: the drawing method. `python3 engine/produce.py` makes everything again; `L` alone makes the patch and lists.
- `lock.py`: improved pictures that the older batch scripts may not write over.

## To use a picture after approval
The app, the optional downloads and the release take only pictures that `ministry/data/art.en.js`, `cards.en.js` and
`coloring.en.js` name. Everything else (backgrounds, light layers, projector copies) is in the repository only.

Older draft layered scenes of the same lesson (T11, T20, T39, J07, J10, J11, J15, F14, L06, R06, R09) are replaced by the
new draft when the patch runs. Their layer files stay.

## Not done
- Lesson screens use the 960 x 640 copy; nothing uses the projector copies yet.
- Tagalog and Cebuano descriptions need a native reader.
- Not printed on paper and not shown on a real projector; checked only on screen and in grey.
