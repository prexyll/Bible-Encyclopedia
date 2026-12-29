# Printing: every lesson prints itself (v252, 2026-12-29)

The owner reported that different lessons printed the same content. Checked first on the old version (v251), then on the corrected one.

## Cause
| Fault | Before | Now |
| --- | --- | --- |
| **The heading on paper was the subject, not the lesson.** Three age groups share one subject, so "This Is My Beloved Son" and "The Anointed Son" were both printed as "Jesus Is Baptized". No sheet had a lesson number | 3,618 of 4,119 sheets had another title than the page; 4,119 had no number | 0 and 0. Each sheet has the lesson's own title, age group, number (`BA-J05`), subject and Bible reading |
| **A printed sheet could stay hidden in the page.** It was removed only when the browser said that printing had ended. Where a browser does not say so, its own Print command printed the first lesson again, for every lesson after it | Shown with a test | The sheet is removed as soon as the reader goes on, changes lesson or changes language |
| **Printing late.** Print, then quickly another lesson: the lesson before was printed on the page of the next one | "God Feeds Elijah" was printed on the page "The Saviour Is Born" | Not printed |

The same wrong title was used in "Show to the class" and in the service schedule. It is corrected there too, by the same line in
`ministry/view.js`. The Presentation Control Center itself was not changed.

**The lesson data was never mixed up.** Questions, choices, answers, references, memory verses, exercises and coloring sheets of all 1,005 lesson
files were on the right sheet before the correction as well.

**Not certain:** in Chrome on Claude's computer the questions were right each time, also before the correction. A page with the *same questions*
could be made only through the second and third fault. If it still happens in v252: note the lesson numbers on the paper, the button and the browser.

## Tests (new: `tests/ministry-print-lessons-browser.mjs`)
- All 335 lessons in three languages, one after another without reloading: 4,119 sheets (student, teacher with answers, plan, activity,
  coloring), each compared with the lesson's own source text: title, number, age group, references, memory verse, questions, answers, exercises.
- 84 real PDF files, of every age, level and language: text read back, all different, all A4.
- Without internet, from the saved lessons: `tests/children-pack-browser.mjs`. From the folder and from a server.
- The ordinary print window of Chrome: Print, Cancel, another lesson, Print again; also after Print Studio.

## Results of v252 (commit `39b5ae97`)
Full regression 72 of 72, in 33 min 33 s. Slow devices and slow network: 2 of 2. Stress: the general one passed. The ministry one stopped at its last
step: the test pressed "Next" while the class view showed "Picture only" with one slide (1 / 1), where "Next" is rightly off. The test now chooses
the words first; the same random run (seed 986717) then passed. The application was not changed for this. First page 339 KB of 340 KB.
