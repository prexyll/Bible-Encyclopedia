# Bugs found and corrected during the redesign (v254 and v255, 2026-12-29)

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

## Found by the full tests of v254, corrected in v255
Cause of 15 to 19: a page asked only whether the *address* was still the same. A reader who leaves and comes back, or changes the language, has the same
address and another page. Now each drawing knows whether it is still the one on the screen, and what a page answers to belongs to the page itself and
goes away with it (`ministry/view.js`, `ministry/home.js`). All ministry pages were checked for this. Test for all five: `ministry-leave-browser`; each
part of it that names one of these bugs fails on v254.
| # | Bug | Test |
| --- | --- | --- |
| 15 | A game was closed while the Activities page under it was being drawn again: page error, the cards were gone | "a game closes while the page under it still loads" |
| 16 | The language was changed while a page still loaded: the first language could come over the new one | "the language changes while a page waits" |
| 17 | Slides asked for just before leaving opened over the next page | "slides, a printed sheet and the service schedule come too late" |
| 18 | A file failed after the reader had left: "could not be loaded" was shown on another page | "a file fails after the reader has left" |
| 19 | The lesson list still answered on the pages outside the ministry: page error when a list there had the same name | "nothing of a ministry page answers on the page after it" |
| 20 | **Promise and Fulfilment**, turned phone, Tagalog: letters just under 11 px when all was matched. The instruction, no longer needed, now makes room, and Next stands beside the verses. The limit of 11 px did not change | `ministry-games-browser`: the longest pairs |
| 21 | **Bible Matching**, small phone with four teams, Tagalog and Cebuano: letters of 10 px. The names get less width, the sentences more | same |
| 22 | **Bible Matching**, upright phone: the finished pairs took only half of the width | same |
| 23 | Two lessons ask some questions with the same words ("Where was Jesus born?"): one round could ask it twice. In True or False two questions could also make the same sentence. All 4,404 questions stay | `ministry-content-browser`, `children-games-browser` |
| 24 | About one verse card in four hundred was 2 to 4 pixels too high on a phone: smaller letters broke a line at another place | `ministry-games-browser`: every memory verse |

## Reported by the owner after v255, corrected in v256
| # | Bug | Test |
| --- | --- | --- |
| 25 | **Bingo cards, Crossword, Teaching cards** printed the same content for every lesson: they were made from one list of 20 words, and from all acting, drawing and gospel cards of the ministry. Now each is made from the chosen lesson: its quiz, its memory verse and its own sentences | `ministry-lesson-sheets-browser`: 335 lessons in three languages, one after another, compared with their source |
| 26 | **Class record** did not name a lesson | same |
| 27 | Teacher resources asked for no lesson. Now age group and lesson are chosen there; the lesson opened last is chosen already | same |
| 28 | Printed crossword: the answers had no lesson heading | same |

## Seen, and not a bug
Four quiz explanations give a reason without a Bible reference: BA-F01 question 3, BA-F10 question 3, LE-F04 question 1, RT-F13 question 5. They are
left for the review of the lessons.

Codex's 83 corrections are still missing. Nothing here replaces them.
