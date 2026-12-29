# Children and Youth Ministry: safeguarding check (2026-12-29)

**Status: review candidate.** Made from `claude/ministry-integration` (`391f14a`). All lessons stay **draft**.

This is a separate check by Claude. It is **not** Codex's list of 83 proposed corrections. That list, and Codex's branch
`codex/ministry-v247`, were never pushed to GitHub, so none of the 83 could be compared with the lessons here.

## How it was checked
- All 335 English lesson versions were searched for words about abuse, self-harm, secrets, online risk, danger and help.
- The Real Life lessons R02, R04, R06, R08, R09, R10, R12, R14 and R18 were read in full in English.
- The other lessons were not read from beginning to end.
- Tagalog and Cebuano: only the lines changed below were looked at. No language review was made.

## Corrected (14 youth lessons, in three languages)
| Gap | Correction | Lessons (RT-) |
| --- | --- | --- |
| Teachers were told to call the parents, with no exception when a parent may be the danger | Go to the safeguarding leader or the authorities instead | F09, J12, J18, R06, R09, R12, R14, T31, T38 |
| "Save evidence" could mean keeping or passing on a sexual picture of a minor | Keep the messages; never copy or forward the picture; a leader never asks to see, copies or keeps one | R02, R03, R09, R10 |
| Students write private cards about heavy things or mood, but no one was told to read them in time | Leaders read the cards before anyone goes home | R08, R14 |
| Self-harm needed action "the same day" | If there is danger now, stay and call emergency help at once | R08 |
| "Tell a trusted adult" stopped at one adult | If that adult does nothing, tell another | R02, R04 |
| Quiz question 1 of R14 made "take away my **life**" a fill-in answer, and the games use the quiz | New question on 1 Kings 19:5, "Arise and **eat**" (new ID Q06; Q01 is retired). The verse is still taught in the lesson | R14 |

In Tagalog, "itago ang ebidensiya" can also mean "hide the evidence". It now says not to delete the messages.
A test in `tests/test_fot_children.py` fails if any of these directions is lost.

## Needs a decision or a person
1. Someone responsible for child protection must read these lessons and corrections. An AI check does not replace that.
2. The lessons say "crisis line", "authorities" and "your policy", but give no numbers. Each church or country must supply them.
3. The advice about messages and pictures is general. Reporting laws differ by country.
4. The new Tagalog and Cebuano sentences are drafts. Put RT-R02, R04, R08, R09 and R14 in the first language batch.
5. R11 collects an "anonymous list of common traps". Decide whether leaders should also read it before students leave.
