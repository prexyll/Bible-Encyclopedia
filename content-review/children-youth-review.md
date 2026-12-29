# Children and Youth Ministry: curriculum review report (2026-12-29)

**Status: review candidate.** Branch `claude/ministry-safeguarding-review`. All lessons stay **draft**. Nothing is merged,
deployed or published.

Codex's 83 proposed corrections were not found on GitHub and were not used. Everything below was found in this review.
The earlier safeguarding corrections (14 youth lessons) are in `children-youth-safeguarding.md`.

## What was read (English)
| Part | Coverage |
| --- | --- |
| Doctrine statements and "Biblical Truth" notes | All 335 lessons |
| Quiz questions, choices and right answers | All 1,468 |
| Practice points | All 335 lessons |
| Teacher notes on care and hard questions | All 335 lessons |
| Class activities | All 335 lessons |
| References | Every one was compared by program with its KJV verse. Those that shared no main word with their sentence were read |
| Lesson explanations and discussion answers | All 335 lessons. Verse quotations were left out of this reading; a program checks them word for word |
| Tagalog and Cebuano | **Not reviewed.** Only the lines changed below |

## Corrected (each in three languages, except where marked)
### Safeguarding
| Problem | Correction | Lessons |
| --- | --- | --- |
| Reporting abuse was supported by 1 Timothy 5:19-20, which asks for two or three witnesses. It could be used to turn away one child | Added: that rule is for church discipline, never delays a report, and one child's word is enough to get help | RT-J30, J35, R20 |
| "Forgive with words and tell a grown-up if someone **keeps** hurting you" | Tell a safe grown-up, even once. Ask Jesus to help you forgive | LE-J24 |
| "Do not hit back", "pray for someone unkind", "forgive quickly" and "make peace" gave a child no way to get help | Added telling a safe grown-up, or "if it is safe" | LE-J23, LE-J33, BA-L12, BA-T04 |
| The teacher holds a child's hand in an activity | Only if the child would like to | LE-F09 |
| Students write unsigned notes on suffering, body and identity, or temptation, but no one was told to read them in time | Leaders read them before anyone goes home | RT-T38, T02, R11 |
| A quiz answer about Elijah was "**die**". The games use the quiz too | New question on God feeding him, 1 Kings 19:6 (new ID Q06; Q04 is retired). The lesson still teaches the event | RT-T31 |

### Doctrine
One lesson, BA-J28, did not keep Christ's present place and His future reign apart. Four other places could be misunderstood:
| Problem | Correction | Lessons |
| --- | --- | --- |
| "The one who was crucified **now reigns**" and "**ruling with the Father**" | Now He is honoured at the Father's right hand (Hebrews 1:3) and prays for His people (Romans 8:34). He will reign on David's throne (Luke 1:32-33) when He comes in His glory (Matthew 25:31). "That reign has not begun yet" | BA-J28 |
| Quiz: "born of God doth not **commit sin**", with no explanation, could shake assurance | Explained, with 1 John 1:8: a believer who sins is not lost | RT-J08 |
| Quiz: "thou shalt be saved, and **thy house**" could sound as if one person's faith saves a family | Each one had to believe | BA-J36 |
| "Baptized **with** their parents and pastor" | Baptized, **guided by** their parents and pastor | LE-F10 |
| The disciples "died for what they saw" said more than the verses given | They suffered for saying God had raised Him up (Acts 5:30-32, 40) | BA-J25 |

**BA-J28 in detail.** Changed: one sentence of the explanation, the "Biblical Truth" note and the answer to discussion question
D02, in three languages. The "talk about it" activity uses the same answer and is changed too. The quiz never asked about this,
and its five questions are the same as before. The KJV words were read for every verse named:
Hebrews 1:3 "sat down on the right hand of the Majesty on high"; Luke 1:32-33 "the Lord God shall give unto him the throne of
his father David: And he shall reign over the house of Jacob for ever". Luke gives the promise but not the time; Matthew 25:31
gives the time: "When the Son of man shall come in his glory ... then shall he sit upon the throne of his glory".
LE-J28, RT-J28 and every other lesson that names David's throne or His reign already place it in the future.
The Tagalog and Cebuano sentences are new drafts for the owner's language review.

### Scripture wording
- BA-J34 (English): Acts 10:35 was misquoted inside quotation marks. Now the KJV words.
- BA-F11 (English), RT-J01, RT-J07: wrong or unclosed quotation marks.
- RT-L04 (three languages): words that are not a quotation were in quotation marks. RT-T21 (English): a broken sentence.
- No wrong reference was found.

### Quiz quality
- **The right answer was almost always first** (1,385 of 1,468 questions) on the lesson page, slides and printed sheet.
  The build now spreads it evenly: 384, 391 and 378 in first, second and third place for questions with three choices.
  Every language has the same order. No words changed, and the source files are as easy to edit as before.
- Clearer questions: RT-J23 Q02, RT-T25 Q04.
- Silly choices beside "Christ died for our sins" ("shoes") are now "good deeds": LE-J24, LE-L08.

## Lesson functions checked
- All 1,005 lesson pages (335 in three languages) were opened from disk. All 4,404 questions were answered wrongly and then
  rightly; each marked the correct answer. No page had an error. This was a one-time check, not a permanent test.
- New tests: the right answer must stay spread out, spreading must change no words, reporting must never wait for
  witnesses, and no quiz answer may be a wish to die. BA-T36, "If I perish, I perish", is allowed: it is Esther's courage.
- **Word search, corrected.** A learner could mark a listed word and be told it was wrong, when the same letters also stood
  somewhere else in the square: in Tagalog, NANG inside NANGAKAUPO. Any straight line that spells the word now counts. The
  fault was in the game before this review (`ministry/games-more.js`). The new test failed four times of four before the
  correction and passed four of four after it.

## Test results
| Test | Result |
| --- | --- |
| Full regression, before the BA-J28 and word-search corrections (commit `37972fa`) | 64 of 65 passed. The failure was the word search, only now and then, because chance places the words |
| Full regression on the final version | **Still running at this commit** |
| Ministry tests (Python) | 29 of 29 passed |
| All lesson pages opened from disk, final version | 335 in each of three languages, 1,005 pages, 4,404 questions, no error |
| BA-J28 on the page and in the classroom view | Right in three languages. On a 1280 × 720 screen one Tagalog slide is one line too long and must be scrolled |

Not run: the old-device (`lowend`) and `stress` tests. They are needed before a release, not for this review.

## Preserved
335 lesson versions, 1,005 files, 4,404 quiz entries and 3,771 discussion questions, as before. No file was added to or
removed from `ministry/`. No artwork, screen,
presentation feature or other module was changed.

## For the owner to decide
1. Someone responsible for child protection must read the Real Life lessons and both safeguarding reports.
2. Which emergency numbers, and which reporting rules, apply in your church's country. The lessons give none.
3. For the first batch of 12 in Tagalog and Cebuano, start with RT-R02, R04, R08, R09, R11, R14, J30, R20, T31, T38 and
   LE-J24, J33. They carry safeguarding words that are new drafts. BA-J28 also has new draft sentences.

## Not done
- The complete Tagalog and Cebuano review. The owner will do it in batches of 12.
- Many fill-in questions have one or two weak choices that are easy to rule out. Only the few listed above were changed.
- Real phones, a real projector and printer, and Windows.
