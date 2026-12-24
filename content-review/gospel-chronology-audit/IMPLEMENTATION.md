# Gospel Chronology: what was implemented

Branch `claude/gospel-chronology-implementation`, built on the audit branch and `main` at v203. App version on this branch: **v204**. Not merged, not deployed.

## Numbers

| Item | Result |
|---|---|
| Records | 320 (the original 304, unchanged, plus 16 new: 305-320) |
| Kinds | 312 historical events, 2 introductions, 1 genealogy, 5 summaries |
| Periods and groups | 8 periods, 52 teaching groups |
| How each place is supported | 176 linked by a phrase of Scripture, 111 follow a Gospel's order, 27 uncertain, 6 not one moment |
| Records given more verses | 20 |
| Events with a Bible Map link | 71 (was 11), counted in the browser test |

| Period | Groups | Records | Uncertain |
|---|---|---|---|
| 1. Birth and childhood | 4 | 15 | 2 |
| 2. Early ministry | 11 | 51 | 4 |
| 3. Galilean ministry | 12 | 89 | 3 |
| 4. Galilean ministry: withdrawals and training of the Twelve | 3 | 19 | 1 |
| 5. Later ministry and the journey to Jerusalem | 8 | 63 | 4 |
| 6. Passion Week: the final days | 6 | 36 | 8 |
| 7. Passion Week: arrest, trials, cross and burial | 5 | 31 | 2 |
| 8. Resurrection and ascension | 3 | 16 | 3 |

## Judgment calls you should check

1. **Entries 153-168 (tabernacles to the winter feast) now follow 169-179 (Peter's confession to the forgiveness teaching).** No Gospel states this order. The evidence: Matthew, Mark and Luke put the confession block before the departure from Galilee (Matthew 19:1; Mark 10:1; Luke 9:51), John 7:1 leaves Jesus in Galilee after the Passover of John 6:4, and John records no return to Galilee after John 7:10. The app labels both groups "Reconstructed order".
2. **Entries 71-75 (the meal at Levi's house and the fasting question) now come just before entry 124.** Matthew 9:18 says Jairus came "while he spake these things". Mark and Luke tell the meal right after the call. Entry 71 is marked uncertain. This goes further than the audit report proposed.
3. **Entries 251, 250, 249** are shown in that order, following Matthew, Mark and John. The audit list still had number order. Entries 249-251 are marked uncertain.
4. **Sayings that may be a second occasion are "Also at this step" notes, not new records** (5 of them). The audit had proposed records for them.
5. **16 new records, where the audit proposed 14.** The two extra are 319 (John 1:19-34, placed after the temptation) and 320 (the apostles return and report).
6. **No original reference was removed or narrowed.** Where another step now tells part of a passage, the event says so ("Told at another step"), so a few verses appear under two events.
7. **Period names** follow your eight periods, worded so that the early ministry, Galilee, the journey to Jerusalem, Passion Week, the resurrection and the ascension are all named.

## Added records

| No. | Title | Verses | Shown at step |
|---|---|---|---|
| 305 | The genealogies of Jesus | Matthew 1:1-17; Luke 3:23-38 | 3 |
| 306 | Luke's preface to Theophilus | Luke 1:1-4 | 2 |
| 307 | John the Baptist is put in prison | Luke 3:19-20; Matthew 4:12 | 37 |
| 308 | Woes on the unrepentant cities | Matthew 11:20-24 | 105 |
| 309 | Come unto me, and I will give you rest | Matthew 11:25-30 | 106 |
| 310 | The lamp and the measure | Mark 4:21-25; Luke 8:16-18 | 116 |
| 311 | The householder with things new and old | Matthew 13:51-52 | 124 |
| 312 | Compassion on the multitudes: the labourers are few | Matthew 9:35-38 | 138 |
| 313 | He that is not against us | Mark 9:38-41; Luke 9:49-50 | 170 |
| 314 | Blessed are they that hear the word of God | Luke 11:27-28 | 198 |
| 315 | The light of the body | Luke 11:33-36 | 199 |
| 316 | Woes at a Pharisee's table | Luke 11:37-54 | 200 |
| 317 | The law and the prophets until John | Luke 16:14-18 | 218 |
| 318 | Witnesses at a distance | Matthew 27:55-56; Mark 15:40-41; Luke 23:48-49 | 300 |
| 319 | John testifies of Jesus after the baptism | John 1:19-34 | 19 |
| 320 | The apostles return and report | Mark 6:30-32; Luke 9:10 | 141 |

## Verses added to existing records

| No. | Title | Verses added |
|---|---|---|
| 12 | Flight into Egypt and return | Luke 2:39 |
| 67 | Prayer in a solitary place | Matthew 4:23-25 |
| 87 | Retaliation and generosity | Luke 6:29-30 |
| 93 | Do not be anxious | Luke 12:32 |
| 109 | The sign of Jonah | Luke 11:24-26 |
| 113 | Why Jesus speaks in parables | Matthew 13:34-35; Mark 4:33-34 |
| 130 | Sending the twelve | Matthew 11:1 |
| 148 | Deaf man with speech impediment healed | Matthew 15:29-31 |
| 177 | Parable of the lost sheep | Luke 15:1-2 |
| 186 | Friend at midnight | Luke 11:1-4; Luke 11:9-13 |
| 223 | Anointing at Bethany | John 12:9-11 |
| 228 | Cursing the fig tree | Mark 11:26 |
| 246 | Judas agrees to betray Jesus | Matthew 26:1-5; Mark 14:1-2; Luke 22:1-2 |
| 253 | New commandment and Peter's denial predicted | Matthew 26:30; Mark 14:26 |
| 264 | Council condemns Jesus | Matthew 27:1-2 |
| 280 | Jesus thirsts | Matthew 27:47-49; Mark 15:35-36 |
| 295 | Appearance to gathered disciples | Mark 16:14 |
| 296 | Thomas sees the risen Christ | John 20:30-31 |
| 298 | Jesus restores Peter | John 21:24-25 |
| 304 | Ascension witnessed from Olivet | Mark 16:19-20 |

## Uncertain places (27)

| No. | Title | Why |
|---|---|---|
| 6 | Joseph receives the angelic message | After Mary conceived; whether before or after John's birth (#5) is not stated. |
| 11 | Visit of the wise men | After the birth. Its place after the temple visit (#10) is inferred, not stated. |
| 319 | John testifies of Jesus after the baptism | John speaks of the Spirit's descent as already seen, and counts consecutive days up to Cana, so this follows the forty days (#16). Strong inference. |
| 25 | Jesus cleanses the temple early in His ministry | John puts it at the first Passover. Whether this and #230 are two cleansings, or one told in two places, is not stated. |
| 62 | Beginning of Galilean preaching | Dated from John's imprisonment. Its order against the nobleman's son (#45-46) is not stated. |
| 47 | Jesus goes to Jerusalem for a feast | John puts it after #46 and before #132, but not where it falls among the Galilee events of the other Gospels. The feast is unnamed. |
| 71 | Meal with publicans and sinners | Matthew ties this meal and #72-75 to Jairus' coming (#124), so they are placed here. Mark and Luke tell the meal right after the call (#70) but give no time. |
| 129 | Rejection at Nazareth | After Jairus in Mark. Luke 4:16-30 places a visit much earlier; it may be a separate visit or the same one. |
| 131 | Death of John the Baptist | Herod hears during the mission; the killing itself is told looking back and is not dated. |
| 169 | Peter confesses Jesus as Christ | Reconstructed order. The Gospels do not say whether this comes before or after John 7-10. It is placed first because Matthew, Mark and Luke put it before the departure from Galilee, John 7:1 leaves Him in Galilee before the tabernacles, and John records no return to Galilee after 7:10. |
| 180 | Samaritan village refuses Jesus | Luke's journey begins here. How Luke 9:51-18:14 fits among John 7-11 is not stated. |
| 181 | Cost of following Jesus | Luke places it on this journey; Matthew 8:18-22 places two of them before the storm. |
| 212 | Raising Lazarus | John places it after #168; its place against Luke's journey material is not stated. |
| 214 | Teaching on marriage and divorce | Matthew and Mark come here straight from Capernaum (#179). Where it falls against John and Luke's material is not stated. |
| 230 | Temple cleansing in final week | Mark puts it after the cursing; Matthew tells it with the entry day. Whether this and #25 are two cleansings, or one told in two places, is not stated. |
| 225 | Greeks seek Jesus | John gives no day after the entry. |
| 226 | Jesus predicts His departure | Follows #225; the day is not stated. |
| 251 | Announcement of betrayal | Matthew, Mark and John put the betrayal warning here; Luke puts it after the cup. |
| 250 | Last Supper and institution of remembrance | Matthew and Mark put the bread and cup after the warning; Luke before it. |
| 249 | The dispute about greatness at supper | Only Luke records it, after the supper; some place it before the foot washing. |
| 253 | New commandment and Peter's denial predicted | John and Luke place the warning in the room, Matthew and Mark on the way out. |
| 255 | Farewell discourse | John gives the words after Judas left; their order against #254 is not stated. |
| 277 | Jesus entrusts Mary to John | Before the thirst; its order against #275-276 is not stated. |
| 282 | Father into thy hands | Its order against #281 is not stated. |
| 293 | Peter's resurrection encounter reported | Known by report before the two returned; hour not stated. |
| 299 | Great Commission | During the forty days; order against #297 is not stated. |
| 300 | Appearance to more than five hundred | Paul puts it after Peter and the twelve; not timed against the Galilee appearances. |

## Other changes

- The "Flight into Egypt" map link works again.
- The list runs in historical order with period jump buttons, "Follow one thread" and "Only uncertain places". Numbers never change, so they are not always in sequence.
- Each event shows why it is there, where, who, speaker and hearers for teaching, and whether it is history, an instruction to Israel or the Twelve, lasting teaching or prophecy.
- The sign-gift note is labelled as interpretation and says that other Christians differ.
- Previous and Next follow the historical order. Presentation Mode has a "Why it is here" slide and shows the added verses.

## Test results

- `node --test tests/*.test.mjs`: 215 of 215 pass. First page 324 KB of 340 KB.
- `node tests/gospel-chronology-browser.mjs` (new): all checks pass at 1366x768, 390x844, 844x390 and 320x640, from a local file and offline after one visit, with maps, Teaching Mode and Presentation Mode.
- `presentation-browser`, `lesson-renderer-browser`, `teaching-browser`, `reading-browser`: pass.
- `browser`, `mobile-compat`, `language-switch-browser`: fail on `main` too, at the same point. Not fixed here.
- Protected-file tests: the changed lines are recorded in `tests/approved-v204.json` and the new data file is listed. Please treat those test edits as part of this review.

## Limits

- Tested in Chromium only, not on a real phone, iPad, Safari or Firefox.
- The new explanations are in English. In Tagalog and Cebuano the passages follow the language, but the short quoted phrases stay King James English.
- The reading order and explanations are in hand-kept JavaScript (`data/gospel-chronology.js`), **not** in the SQLite master.
- `tools/fot_db.py build` stops at `data/places.js`, on `main` too, so its expected event count (changed from 304 to 320) has not been checked by a build.
- Bible Map records were not changed, including the date differences noted in the audit report.
- `EVENTS.md` and `ledger.csv` are the audit as proposed. Where they differ from the app, this file and the app are right.

