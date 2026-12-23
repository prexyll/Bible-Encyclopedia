# Content preservation report (v201)

Compared with the approved `main` version, commit 9aef5ce (v197).

## Result: PASSED

With the added notes taken out, every lesson and Gospel page is identical to `main`.

## Output of the check

```
data and source files identical: 465 of 465
en {"pages":138,"identical":138,"notes":328,"points":698,"quotes":1336,"refs":2766}
tl {"pages":138,"identical":138,"notes":328,"points":698,"quotes":1336,"refs":2766}
ceb {"pages":138,"identical":138,"notes":328,"points":698,"quotes":1336,"refs":2766}
Control Center catalogue: lessons 139 sections 954 with added notes 252
PASSED: every original item is unchanged; the only additions are notes.
```

## What this confirms

| Requirement | How it was checked |
|---|---|
| All 129 lesson IDs, titles, explanations and conclusions | Lesson data and source files are byte for byte the same as `main` |
| All 129 lessons and 9 Gospel pages keep every point and its order | Rendered pages are identical in English, Tagalog and Cebuano |
| All references and KJV text, in the same order | Same data files; same rendered passages and reference links |
| Drawings, links and navigation | Part of the rendered page compared above |
| Control Center lessons | Original sections unchanged; notes added after the original text |

## What is added

- 328 short notes in plain English under 1,336 referenced passages. The other 1,008 passages have none.
- 22 of those passages have no note because the verse may not clearly support the point; see `FOR_OWNER_REVIEW.md`.
- The code that displays them, and the app version number (v201).
- One SQLite table, `lesson_study`, which holds the notes.

## Database

The new step alters no lesson record. It creates `lesson_study` and updates four timeline records,
so that the master rebuilt from the repository matches the timeline already published on `main`.
Your own master database was not available and has not been touched.

## To run the check again

```
git worktree add ../baseline main
node tools/fot_preservation_check.mjs ../baseline
```

The check does not judge whether a note is right. Questions about the original lessons are in
`FOR_OWNER_REVIEW.md`.
