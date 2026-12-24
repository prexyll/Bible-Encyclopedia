# Jesus' Life and Earthly Ministry: teaching lesson audit

Repository: `prexyll/Bible-Encyclopedia` · Baseline: `main`, v204 · Branch: `claude/jesus-ministry-teaching-audit`
Standard: Biblical Truth, Rightly Divided (2 Timothy 2:15) · KJV only

**Status: audit only.** No lesson has been written or added to the app. All 320 records, 52 groups, 8 periods, the KJV text and the 129 lessons are unchanged. One separate app change you asked for (removing the chronology disclaimer, v205) is on the same branch; see section 12. Nothing is merged or deployed.

## Files

| File | What it holds |
|---|---|
| `REPORT.md` | this report |
| `GROUPS.md` | all 52 groups: records, places, people, setting, teaching, cautions, map links, problems, bridge, whole-Bible connections |
| `SAMPLE_LESSONS.md` | two sample outlines: the Twelve, and the Crucifixion |
| `ledger.csv` | one row per group |
| `connections.csv` | one row per whole-Bible connection (433 rows) |

## 1. Short answer

- **The 52 groups are a good foundation.** They are in order, and every verse of the four Gospels belongs to at least one record.
- **None of them is a complete lesson today.** A group has a title, a one line setting, a one line link and a list of records. It has no teaching explanation, no statement of audience for the group, and no bridge written as teaching.
- **The main work is writing, not collecting.** The Gospel text is already there. What is missing is explanation, the supporting Old Testament, Acts and Epistle passages, and the connections between groups.
- **Do not make 320 lessons.** 52 lessons, some in two to four parts, is the right shape. A few small groups can be taught together without changing any record.

## 2. Decide these before lessons are written

1. **Your own chronological Gospel study.** `PLAN.md` (Phase 5) says you already have one and that its lessons should be integrated when supplied. It is not in the repository. Please send it first, so it is not written a second time.
2. **The SQLite rule.** `AGENTS.md` says new lesson content must enter the SQLite master database. The build command `tools/fot_db.py build` fails today, on `main` as well (`Non-JSON value in data/places.js: 41`). It needs a fix first, or your decision to add these lessons another way.
3. **Year on the maps.** The project rule is the Cross in AD 33, with AD 30 named as the other view. Several newer map entries say "about AD 30" only.
4. **Isaiah 60:3.** `db/prophecies.txt` (and `PROPHECY_LINKS.md`, and the data built from it) shows "Wise men and the star" as fulfilling Isaiah 60:3. Matthew never quotes it. This audit classes it as a prophetic connection, not a direct fulfillment. Changing it is your call.
5. **Language.** I suggest English first. The Scripture follows the chosen language on its own; the explanations would need translating.

## 3. Are the groups ready?

| Question asked of each group | Finding |
|---|---|
| All relevant events, correct sequence | Yes, as far as Scripture fixes it. Uncertain records are already marked. |
| Parallel accounts connected | Yes inside a record. Four groups have related parallels under another group (section 4). |
| Complete KJV passages accessible | Yes, each record opens its passages. A lesson should read them in one flow and not repeat shared verses. |
| Explains what Jesus taught and why | **No.** |
| Original audience and context | Partly: notes on some records, nothing for the group as a whole. |
| Connects to the groups before and after | **No** (one line of linking text only). |
| People and places | Held per record; not gathered for the group. |
| Bible Map | 71 of 320 records have a map button; 23 groups have none. |

**Already suitable for complete teaching: none.** The groups that need the least work (the account reads well and needs little historical explanation) are 6, 7, 8, 10, 15, 17, 18, 19, 23, 24, 25, 30, 44, 45, 49. They still need explanation and supporting Scripture.

## 4. What each group still needs

**More historical explanation (37 groups):** 1, 2, 3, 4, 5, 9, 11, 12, 13, 14, 16, 20, 21, 22, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 46, 47, 48, 50, 51, 52.

**Fuller Scripture (50 groups):** all except 8, 13. No Gospel text is missing; the need is supporting Old Testament, Acts and Epistle passages.

**Parallels recorded under another group (4 groups):** no Gospel parallel is missing from the chronology. A lesson must reach across to these:

| Group | What is elsewhere |
|---|---|
| 5 | Not elsewhere: four accounts in one record, to be merged while keeping what only Luke tells (Luke 3:10-18). |
| 11 | John's imprisonment (Matthew 14:3-5; Mark 6:17-20) is under #131 in group 26. |
| 20 | The crowd in Luke 6:17-19 is under #80 in group 21. |
| 26 | Carries the sending of the Twelve that lesson 20 looks ahead to. |

**Stronger chronological connections or care (19 groups):** 3, 11, 13, 14, 16, 20, 25, 26, 31, 34, 38, 39, 40, 43, 45, 46, 47, 48, 50. In these the order is uncertain at some point, or records run out of number order, and the lesson must say why in one plain sentence.

**Additional doctrinal context (48 groups):** all except 4, 11, 13, 14. This means short explanation from Scripture, not debates.

## 5. Too short, too long, repetitive, confusing

**Too short to stand alone**

| Group | Size | Suggestion |
|---|---|---|
| 4 | 1 record, 13 verses | Teach with group 3 |
| 8 | 12 verses | Teach with group 7 |
| 14 and 15 | one healing, then the discourse it started | One lesson in two parts |
| 16 | 1 record | Move #62 to open it (below) |
| 9, 52 | short | Keep: each is a complete subject, and 52 is the right ending |

**Boundary to change (needs your approval):** #62 "Beginning of Galilean preaching" closes group 13 in period 2, while period 3 opens with group 16. #62 is already marked uncertain, so moving it to open group 16 breaks no fixed order.

**Large groups that need parts:** 21, 24, 25, 26, 27, 35, 36, 38, 41, 42, 43. Proposed parts are in `GROUPS.md`.

**Repeated verses:** some records in the same group share verses (for example in groups 21, 29, 39, 41, 43, 47 and 48). Keep the records; the lesson reads each verse once.

**Likely to confuse a student unless the lesson says so**

- Matthew's call (group 18) and his feast (group 25) are apart.
- Group 26 holds three subjects: Nazareth, the sending, and John's death.
- There are two feedings (groups 27, 28), two great catches of fish, two temple cleansings, two anointings and possibly more than one visit to Nazareth. Each lesson should say "this is not the same as...".
- Record numbers run out of sequence in places (for example 248, 251, 250, 249).

## 6. Bible Map

| Group | Finding |
|---|---|
| 13, 17, 18 | Missing: the Capernaum entry fits |
| 15, 31 | Missing: the Jerusalem signs entry (cites John 7:14) |
| 34 | Missing on #180 and #184: the to-Jerusalem entry cites both passages |
| 47 | Missing: the arrest entry fits |
| 49 | Missing: map 40 fits |
| 22 | #22 has two buttons; "Jesus teaches in Galilee" mixes Cana, Capernaum and Hermon |
| 26 | The Nazareth entry cites Luke 4:16-31 (the earlier visit, marker M1) but is linked from the later one |
| 32 | The Jerusalem signs entry mixes different visits |
| 39, 43, 50, 51 | Map entries say "about AD 30" for the Passion; see decision 3 |
| 48 | Map 40 should say the exact spot is uncertain (John 19:20; Hebrews 13:12) |
| 20, 29 | No suitable entry (unnamed mountain; Caesarea Philippi) |

Groups with no map button at all: 1, 11, 13, 15, 17, 18, 19, 20, 21, 23, 24, 29, 30, 31, 34, 35, 36, 40, 41, 42, 44, 47, 49. Several are teaching groups that need none.

## 7. Proposed lesson structure

| Part | Content |
|---|---|
| A. Historical introduction | who, where, when, what had just happened, who is addressed |
| B. Chronological account | the records joined in order, in short plain paragraphs |
| C. KJV Scripture | the existing Bible renderer shows each full passage; no paraphrase replaces it |
| D. What Jesus taught and why | with the audience named: Israel, the Twelve, one person, or the later Church |
| E. Significance | explicit teaching first, interpretation labelled; whole-Bible connections by type |
| F. What comes next | the historical bridge |
| G. Bible Map | only supportable places; uncertainty stated |

**Length:** as much as the passage needs. More for hard or weighty events; a sentence for an obvious verse. No reflection or discussion questions.

**How to build it (for later approval):** one lesson page per group, opened from the chronology. Store references only, never a second copy of Scripture. Keep lesson text in files by period that load only when opened (the first page is near its size limit). Link to existing lessons 27, 92, 93 and theology lessons 41 to 52 instead of repeating them.

## 8. Proposed lesson titles and work needed

H = historical explanation · S = supporting Scripture · P = parallel elsewhere · C = chronology care · D = doctrinal context

| # | Proposed lesson title | Records | Verses | Parts | Needs | Map buttons |
|---|---|---|---|---|---|---|
| 1 | Who Jesus Is: the Word, the Witness and the Royal Line | 3 | 55 | 1 | H S D | 0 |
| 2 | God Speaks Again: Gabriel, Zacharias, Mary and Joseph | 5 | 84 | 3 | H S D | 1 |
| 3 | The Birth of Christ: Shepherds, the Temple, the Wise Men and Egypt | 6 | 63 | 3 | H S D C | 4 |
| 4 | Twelve Years Old: About His Father's Business | 1 | 13 | 1 | H S | 1 |
| 5 | John the Baptist Prepares the Way | 1 | 48 | 1 | H S D P | 1 |
| 6 | The Baptism and Temptation of the King | 2 | 42 | 2 | S D | 2 |
| 7 | Behold the Lamb of God: the First Disciples | 6 | 33 | 1 | S D | 2 |
| 8 | The First Sign at Cana | 2 | 12 | 1 | D | 2 |
| 9 | The Temple Cleansed at the First Passover | 4 | 13 | 1 | H S D | 1 |
| 10 | Nicodemus: Ye Must Be Born Again | 4 | 21 | 1 | S D | 1 |
| 11 | He Must Increase: John's Last Testimony and Prison | 4 | 21 | 1 | H S P C | 0 |
| 12 | The Woman at the Well | 9 | 39 | 2 | H S D | 1 |
| 13 | Back to Galilee: the Nobleman's Son | 4 | 22 | 1 | H C | 0 |
| 14 | Bethesda: Healing on the Sabbath | 7 | 18 | 1 | H S C | 1 |
| 15 | The Son's Authority and His Witnesses | 8 | 29 | 1 | S D | 0 |
| 16 | Follow Me: Fishers of Men | 1 | 21 | 1 | H S C D | 1 |
| 17 | A Day in Capernaum: Authority to Heal and Cleanse | 5 | 55 | 1 | S D | 0 |
| 18 | Power to Forgive Sins; Matthew Called | 2 | 35 | 1 | S D | 0 |
| 19 | Lord of the Sabbath | 2 | 37 | 1 | S D | 0 |
| 20 | Jesus Calls and Appoints the Twelve | 2 | 29 | 1 | H S P C D | 0 |
| 21 | The Sermon on the Mount | 19 | 168 | 4 | H S D | 0 |
| 22 | Faith, Doubt and Forgiveness: Art Thou He That Should Come? | 11 | 91 | 3 | H S D | 2 |
| 23 | The Great Rejection: Beelzebub and the Sign of Jonas | 4 | 65 | 1 | S D | 0 |
| 24 | The Mysteries of the Kingdom: Parables by the Sea | 12 | 105 | 3 | S D | 0 |
| 25 | Lord over Storm, Devils, Disease and Death | 12 | 141 | 3 | S C D | 1 |
| 26 | Rejected at Nazareth; the Twelve Sent; John Slain | 5 | 118 | 3 | H S P C D | 1 |
| 27 | The Bread of Life | 14 | 130 | 3 | H S D | 1 |
| 28 | Clean and Unclean: Mercy Beyond Israel | 7 | 114 | 3 | H S D | 2 |
| 29 | Thou Art the Christ: the Church, the Cross and the Glory | 6 | 115 | 3 | H S D | 0 |
| 30 | Greatness, Little Ones and Forgiveness | 6 | 65 | 1 | S D | 0 |
| 31 | Rivers of Living Water: the Feast of Tabernacles | 6 | 64 | 1 | H S C D | 0 |
| 32 | The Light of the World | 7 | 89 | 2 | H S D | 1 |
| 33 | The Good Shepherd | 3 | 42 | 1 | H S D | 1 |
| 34 | Toward Jerusalem: the Seventy and the Good Samaritan | 6 | 59 | 3 | H S C D | 0 |
| 35 | Prayer, Hypocrisy, Riches and Watching | 14 | 114 | 4 | H S D | 0 |
| 36 | Lost and Found: at Table and on the Road | 16 | 142 | 4 | H S D | 0 |
| 37 | I Am the Resurrection and the Life | 2 | 57 | 1 | H S D | 1 |
| 38 | The Last Road to Jerusalem | 9 | 172 | 3 | H S C D | 1 |
| 39 | Behold, Thy King Cometh | 3 | 73 | 1 | H S C D | 1 |
| 40 | The Barren Fig Tree and the House of Prayer | 2 | 30 | 1 | H S C D | 0 |
| 41 | Last Words in the Temple | 14 | 246 | 4 | H S D | 0 |
| 42 | The Olivet Discourse | 4 | 166 | 2 | H S D | 0 |
| 43 | The Last Supper | 9 | 131 | 3 | H S C D | 1 |
| 44 | The Farewell Words and the Great Prayer | 4 | 117 | 3 | S D | 0 |
| 45 | Gethsemane and the Arrest | 3 | 69 | 1 | S C D | 1 |
| 46 | Before the Priests: Peter Denies, Judas Despairs | 4 | 88 | 2 | H S C D | 1 |
| 47 | Before Pilate and Herod | 6 | 95 | 1 | H S C D | 0 |
| 48 | The Crucifixion of Jesus Christ | 15 | 91 | 2 | H S C D | 1 |
| 49 | Buried According to the Scriptures | 3 | 29 | 1 | S D | 0 |
| 50 | He Is Risen | 7 | 102 | 2 | H S C D | 2 |
| 51 | Forty Days: Go Ye Into All the World | 7 | 53 | 2 | H S D | 1 |
| 52 | Taken Up, and Coming Again | 2 | 16 | 1 | H S D | 1 |

## 9. Whole-Bible connections

`GROUPS.md` lists them under every group. Totals:

| Type | Meaning | Count |
|---|---|---|
| Direct fulfillment | Scripture itself says so; the verse is named | 53 |
| Prophetic connection | A prophecy that fits, without such a statement | 71 |
| Historical background | Law, history or custom in Scripture behind the event | 109 |
| Biblical parallel | A likeness between events | 69 |
| Later explanation | Acts, Epistles or Revelation explaining it | 119 |
| Possible connection | Not established; to be labelled so or left out | 12 |

A count of 53 rows is not 53 different prophecies: some passages serve more than one group.

**Rules for using them**

- A likeness is not a prophecy. Jacob's ladder, Elijah and Elisha are taught as parallels unless Jesus or an apostle draws the line.
- Where a prophet first spoke of Israel (Hosea 11:1), say so, and then report how Matthew uses it.
- Where a prophecy reaches past the first coming (Isaiah 60; Zechariah 12:10, also Revelation 1:7), say which part is still to come, and mark that as our premillennial reading.
- Possible connections are never stated as fact.

## 10. Birth narratives

| Point | What Scripture says |
|---|---|
| Shepherds (Luke 2:8-20) | The night of the birth; a babe lying in a manger |
| Wise men (Matthew 2:1-12) | From the east; after the birth; they enter a **house** and see the **young child**; the number is **not stated** |
| Three gifts | Gold, frankincense and myrrh; the gifts do not give the number of men |
| Order with the temple visit | Temple before the wise men is **inferred** |
| Luke 2:39 and Egypt | Luke goes straight to Nazareth and does not mention Egypt |
| Micah 5:2; Hosea 11:1; Jeremiah 31:15; Isaiah 7:14 | Direct fulfillments, named in Matthew 2:4-6, 2:15, 2:17-18 and 1:22-23 |
| Numbers 24:17 | Prophetic connection; Matthew does not quote it |
| Daniel 2 and Daniel 9 | Background and possible connection only. **No verse says Daniel taught the wise men or that their knowledge of the star came from him** |
| "A Nazarene" (Matthew 2:23) | No single verse is named; Isaiah 11:1 is only a possible link |

I found no claim of "three wise men" or of wise men at the manger in the app's data. The one item to review is Isaiah 60:3 (decision 4).

## 11. Rightly dividing in every lesson

1. **Who is speaking, and to whom.** Israel, the Twelve, one person, the Pharisees, or believers generally.
2. **Setting.** Before the Cross He ministered under the law, as a minister of the circumcision (Romans 15:8).
3. **Mission commands are not automatically today's commands** (Matthew 10:5-10; compare Luke 22:35-36 and Matthew 28:19).
4. **Label each claim:** Scripture says, inferred, uncertain, disputed, or our reading.
5. **Signs:** what they showed (John 20:30-31; Acts 2:22; Hebrews 2:3-4). That apostolic sign gifts have ceased is labelled as interpretation.
6. **Salvation** is by grace through faith; the believer is kept; baptism does not save. State it where the passage raises it, not everywhere.
7. **Israel and the Church** stay distinct. No date setting.

## 12. The disclaimer you asked me to remove (v205, app change)

Removed from the student pages, with nothing general put in their place:

1. Under every record: "Chronological order is approximate where Scripture does not explicitly establish the sequence. Accounts are compared, not combined into invented quotations."
2. On 26 records, added automatically by keyword: "Chronology or interpretation note: the precise placement or relationship of these accounts is not certain." It also appeared on records whose place is not marked uncertain (for example #49). Each of those records already has its own specific explanation.
3. In the page header: "Phase 5 review draft: ... The complete original-topic reconciliation remains under review."

**Methodology notes, kept here for the record.** Chronological order is approximate where Scripture does not explicitly establish the sequence. Accounts are compared, not combined into invented quotations. Each record is marked as linked by Scripture, placed by Gospel order, uncertain, or not one moment, and gives its own reason. The original-topic reconciliation of the harmony remains under review.

Scripture, order, grouping, navigation and map links are unchanged. It is a separate commit, so it can be approved on its own.

## 13. Recommended priorities

| Step | Work |
|---|---|
| 0 | Your decisions in section 2 |
| 1 | Two pilot lessons, groups 20 and 48, for your review of depth and style |
| 2 | Periods 1 and 2 (groups 1-15) |
| 3 | Periods 3 and 4 (groups 16-30) |
| 4 | Period 5 (groups 31-38) |
| 5 | Periods 6 to 8 (groups 39-52) |

Work in order, because each bridge depends on the lesson before it. If you want Passion Week sooner, steps 4 and 5 can swap with 2 and 3. Map fixes can be done at any time as a small separate change.

## 14. What was checked and what was not

- **Checked by script:** every passage in the connection tables exists in the app's KJV; every direct fulfillment names a verse; quotations in the sample outlines match the verses they cite.
- **Reviewed:** the opening lines of the verse named for each direct fulfillment, and of each other connected passage. They were not all read in full.
- **Judgement, for your review:** the type given to each connection, the lesson titles, the teaching summaries and the cautions. They are proposals, not finished teaching.
- **Greek:** only two words are explained (Strong's G652 and G3101, checked in the app's data).
- **Outside Scripture:** two points use other history and are labelled (the water pouring at Tabernacles; the feast of dedication).
- **Not done:** no lesson text, no map edits, no database change.
