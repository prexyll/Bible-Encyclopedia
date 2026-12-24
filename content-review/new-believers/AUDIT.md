# New Believers — Growing in Christ: audit and course structure (v205 review)

Branch `claude/new-believers-discipleship`. For owner review. Not merged, not deployed.
Main `6d17060` (Gospel chronology, v204, approved by the owner) is merged into this branch, which is v205.
Audited: the 129 Bible lessons and the 285 theology studies.

## Audit: what already existed

| Step | Subject | Before this work | Reused on the step page | Also linked |
|---|---|---|---|---|
| 1 | Assurance of Salvation | Covered | Lesson 12 | Lessons 10, 11; Theology 122 |
| 2 | Why a Believer Should Be Baptized | Covered | Lesson 26 | Lesson 74; Theology 126, 143, 144 |
| 3 | Becoming Part of a Local Church | Covered (attending: lesson; joining: theology) | Theology 137, Lesson 25 | Lessons 31, 24, 32; Theology 132 |
| 4 | The Lord's Supper | Covered | Lesson 27 | Theology 145 |
| 5 | Daily Bible Reading and Prayer | Covered in two places | Theology 247, Lesson 53 | Theology 243; 52-Week Reading |
| 6 | Christian Growth and Obedience | Covered | Lessons 54, 65 | Lessons 52, 104; Theology 238, 249 |
| 7 | The Believer's Responsibilities | Covered | Theology 157, Lesson 101 | Theology 259; Lessons 15, 39 |
| 8 | Spiritual Gifts and Their Purpose | Covered by theology, no Bible lesson | Theology 67 | Lessons 116, 117; Theology 66 |
| 9 | Discovering Opportunities to Serve | **Partly** | Lesson 48, Theology 265 | |
| 10 | Church Ministries and Involvement | **Partly** | Lesson 35 | Lesson 47; Theology 157 |
| 11 | Stewardship, Giving and Faithfulness | Covered | Lesson 72, Theology 257 | Theology 151, 152, 265 |
| 12 | Sharing the Gospel with Others | Covered | Lesson 16 | Five Things; Lessons 17-19; Theology 271 |
| 13 | Christian Fellowship and Accountability | Covered by theology | Theology 150, 272 | Lesson 36 |
| 14 | Living a Faithful Christian Life | Covered | Lesson 23, Theology 273 | Lessons 47, 62, 66 |

No subject was wholly missing, so **no new numbered lesson was added**. The count stays 129.

## What is new

- A parent group at the top of Study > Lessons, a course page, and 14 step pages (`#/study/lesson/discipleship/1` to `/14`).
- For every step: objective, main Scripture, context, responsibilities, application, related Scripture and the link to the next step.
- Each responsibility is labelled Bible command, promise, example, teaching, Church practice or Interpretation.
- Five or six short teaching points added for steps 9 and 10 only, to fill the two partial subjects.
- Reused lessons are shown word for word from their own records. Theology studies show their Foundational and Intermediate
  points, with a link to the full study.
- Progress shows the position (step n of 14). The app does not save which steps a person has finished.

## For the owner to decide (existing wording was not changed)

Recommended corrections for tithing and baptism are in `WORDING_REVIEW.md`.

1. **Tithe.** Step 11 labels the tithe an interpretation. Lesson 72, shown on the same page, teaches it without that note,
   and Theology 152 (linked) says to begin with the tithe.
2. **Lesson 26** opens "Baptists baptize only believers". The standing rule is not to use a denominational name as proof.
3. **Lord's Supper.** Lesson 27 states who may take part; step 4 labels that as this course's interpretation.

## Database

- No master database is stored in the repository. It was rebuilt from the v134 baseline by replaying every migration to v29,
  then compared with the published app: 459 files, 0 differences. A copy was made before the new step.
- `tools/fot_discipleship_v30.sql` adds two tables and changes none of the 78 existing ones.
- `data/discipleship.js` is the export of those tables. On a local master:
  `python fot_updates.py --master ../work/v29.sqlite --output ../work/v30.sqlite` (run in `tools/`).

## Checks

- JavaScript 210 passed, Python 65 passed. Existing lesson, Teaching Mode and Presentation browser tests passed.
- A browser run opened all 14 steps, used the search filter, the five themes, Teaching Mode, Presentation Mode,
  phone portrait and landscape, and opened a step offline.
- `tests/baseline-restoration.test.mjs` now lists the two new app files, as for each earlier increment.
- Installed web copy only: as for every lesson, offline verse text needs that Bible book to have been opened before.
- Explanations are in English. Scripture follows the chosen language (King James for English).
