# Bugs found and corrected during the redesign (v254, 2026-12-29)

Everything was compared with its source: 1,005 lesson files, 16,069 Bible references, 4,404 quiz questions, 681 cards of the activity bank, and every
approved picture by eye. Corrected cards stay **drafts** (`status` was not changed). No KJV text was changed.

## Content
| # | Bug | Correction | Test |
| --- | --- | --- | --- |
| 1 | **Who Said It?** showed the answer: the KJV writes "Zacchæus", the game looked for "Zacchaeus", so the name stayed in the verse | Both spellings are hidden | `ministry-content-browser`: every speaker, three languages |
| 2 | **Bible Places** PLC-04: the verse did not name the place | Joshua 6:20 | same |
| 3 | **Bible Places** PLC-08: the same | Acts 16:12-24 | same |
| 4 | **True or False** joined a question and an answer into "The answer given is …" | The lesson's own words make one sentence. Where they cannot, the question stands with an answer under it | `ministry-content-browser`, `ministry-design-browser` |
| 5 | **Who Said It?**: the instruction was unclear | New wording, three languages (Tagalog and Cebuano are drafts) | – |
| 6 | Acting, Drawing and Say It Another Way showed the secret word to the whole class | A cover first: only one learner looks | `children-more-browser` |
| 7 | The Tagalog and Cebuano text after a failed download was out of date | New wording (draft) | `children-pack-browser` |

## Printing (v252, now in this branch)
The heading was the subject and not the lesson; a printed sheet could stay hidden and be printed again for the next lesson; a late print could take the
lesson before. See `PRINT-FIX.md`. Tests: `ministry-print-lessons-browser`, `ministry-print-browser`.

## Made during the redesign, found by its tests, and corrected before it was shown
| # | Bug | Correction | Test |
| --- | --- | --- | --- |
| 8 | Equal questions for each team could leave a short lesson with no card at all | The round is filled up instead of cut | `ministry-design-browser` |
| 9 | A filled-up round could ask the same thing twice (its true and its false form, or two words of one verse) | Compared by the fact, not by the words on the card | `ministry-content-browser` |
| 10 | The activities of one lesson offered games with nothing to play | The rule of the old page is back | `ministry-content-browser`: all 335 lessons |
| 11 | After a right FALSE, the faded TRUE kept its ✓ | Only the right answer has the sign | `children-games-browser` |
| 12 | TRUE and FALSE broke over two lines on narrow phones | One line down to 320 px | `ministry-games-browser` |
| 13 | Very long verses (Jonah 4:2, Daniel 6:10) were cut off, or their letters fell under 9 px, on a small phone with four teams | Frames get thinner, letters stay readable | `ministry-games-browser`: the longest verses |
| 14 | The new Activities page had lost the draft note | It is back | `ministry-design-browser` |

## Seen, and not a bug
Four quiz explanations give a reason without a Bible reference: BA-F01 question 3, BA-F10 question 3, LE-F04 question 1, RT-F13 question 5. They are
left for the review of the lessons.

Codex's 83 corrections are still missing. Nothing here replaces them.
