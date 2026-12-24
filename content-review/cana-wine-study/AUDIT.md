# Audit: the Wedding at Cana lesson and the Bible's teaching on wine

Baseline: `main` at 3a44f96 (v208).
Nothing in the app, the lesson or the database has been changed.

**Approved arrangement (owner):** lesson 8 stays unchanged; the study is its own page, linked from lesson 8 and back.
The approved text is `STUDY.md`. Choice 4 below is decided; the rest of this audit records the state before that.

## 1. The lesson as it stands (lesson 8, Gospel Chronology entries 22 and 23)

- It gives John 2:1-12 in full, explains "Woman, what have I to do with thee?", the six waterpots and the sign
  that "manifested forth his glory", and marks its own interpretation as "Our reading".
- I found no doctrinal or Scripture error in it. The proposed addition changes none of its words.
- Gaps: it does not explain the governor's remark "when men have well drunk", the large quantity of wine,
  or whether the wine was fermented. It has no teaching on wine or drunkenness.

## 2. What the rest of the app already says

| Place | What it says |
|---|---|
| Lesson 27, The Lord's Supper | Speaks of "the bread and cup". |
| Theology entry on the Lord's Supper | The elements are bread and "the fruit of the vine". |
| Lesson 52, Being Filled with the Spirit; theology on walking in the Spirit | Ephesians 5:18. |
| Theology 258, Christian Liberty | Liberty is limited by Scripture and by care for a weaker brother. |
| Theology 94, The Bondage of Sin | Sin and habits enslave; Christ frees. |

**No page in the app now states a position on drinking alcohol.** This addition would be the first.

## 3. Passages surveyed

Every verse carrying these words was listed from the app's KJV+ (Strong's) text.

| Word | Verses |
|---|---|
| yayin H3196 | 134 |
| tirosh H8492 | 38 |
| shekar H7941 | 20 |
| asis H6071 | 5 |
| Other Hebrew and Aramaic words for wine, mixed wine and lees | 19 |
| oinos G3631 | 25 |
| gleukos G1098 and sikera G4608 | 1 each |
| Words for drunkenness, drunkard, winebibber, sober and temperance | Hebrew and Greek |

## 4. Hard passages, stated openly in the draft

- **Deuteronomy 14:26** allows Israel "wine, or strong drink" at a feast before the LORD.
- **John 2:10** uses a word that commonly means drinking until drunk, in the governor's general remark.
- **Luke 7:33-34**: Jesus came eating and drinking, unlike John the Baptist.
- **Numbers 28:7**: "strong wine" is poured out in worship.
- **Strong's** defines yayin as fermented wine, and says gleukos was also used of fermented wine.
- **Hosea 4:11** puts "new wine" beside wine, so tirosh is not always harmless.

## 5. Historical statements and how far each was checked

| Statement | Source | How checked |
|---|---|---|
| Juice sealed in a jar and sunk in water stays sweet | Cato 120; Columella 12.29 | Latin text read |
| A drink kept from fermenting | Pliny, Natural History 14 | Perseus text read |
| Wine mixed with water called pleasant | 2 Maccabees 15:39 | Greek text read |
| Distilled spirits are far later than the Bible | General history | Search summaries only |
| Stopping heavy drinking suddenly can be dangerous | Medical guidance (MedlinePlus and others) | Search summaries only |
| More than a hundred gallons at Cana | Usual size of the Greek measure | Estimate |

A Jewish rule about adding water to the cup (Mishnah, Berakhot 7:5) is not used, because I could not open the text.

## 6. Choices for the owner

These are interpretation, not statements of the text.

1. **Was the Cana wine fermented?** The draft says the text does not say, gives both answers, and offers
   "fresh and wholesome, not an intoxicating drink" as *our reading*. To leave the question open instead,
   replace the "Our reading" paragraph in part 1 with:
   *Whether it was fermented, John does not say. What is certain is that the Lord gave nothing to excuse
   drunkenness, that the wine was good, and that the sign showed Christ's glory.*
2. **The position.** The draft teaches that a believer should not use intoxicating drink as a beverage, says
   that this is drawn from principles, and names the other view.
3. **The label.** The teaching follows a Fundamental Baptist view, but the draft does not print that name:
   AGENTS.md asks for "Biblical Truth — Rightly Divided" and no denominational label.
4. **Placement.** I recommend adding it at the end of lesson 8 under its own heading, so the Cana account
   reads first. It could instead be its own page with a button on lesson 8. It is about 2,200 words plus the
   passages, so in Presentation it would add many slides to lesson 8.

## 7. Implementation (v209, on the review branch; not merged)

- Database step v33 (`tools/fot_wine_study_v33.sql`, generated from `STUDY.md` by `tools/fot_study.py`): three new
  tables; no existing table changes. `data/related-studies.js` is the export of those tables.
- Rehearsed on a rebuilt copy of the master, not on the owner's master, which this session cannot reach.
- To bring the real master up to date (v30 to v33) without changing the file given:
  `python tools/fot_sync_master.py --master <master file> --folder <new empty folder>`
