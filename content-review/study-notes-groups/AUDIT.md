# Bible Study Notes: grouping audit (v198, review branch)

Baseline: `main` at 9aef5ce (v197). The cancelled v201 work is not used.
All 70 notes have exactly one book group, taken from the primary passage. No note text, verse, title or topic changed.

## Book groups

| Before (v197) | Notes |
|---|---|
| The Law | 7 |
| Old Testament history | 2 |
| Poetry and wisdom | 6 |
| The Prophets | 3 |
| The Gospels and Acts | 14 |
| The Letters | 37 |
| Revelation | 1 |

| After (v198) | Books | Notes |
|---|---|---|
| The Law | Genesis – Deuteronomy | 7 |
| Historical Books | Joshua – Esther | 2 |
| Poetry and Wisdom | Job – Song of Solomon | 6 |
| Major Prophets | Isaiah – Daniel | 3 |
| Minor Prophets | Hosea – Malachi | 0 |
| The Four Gospels | Matthew – John | 11 |
| Acts — The Early Church | Acts | 3 |
| Paul’s Epistles | Romans – Philemon | 23 |
| General Epistles | Hebrews – Jude | 14 |
| Revelation — Prophecy and the End Times | Revelation | 1 |

Minor Prophets has no approved note yet, so the app hides that group until one exists.

## Subjects (a note may have several)

| Subject | Notes |
|---|---|
| Salvation | 16 |
| Christ’s Ministry | 10 |
| Church Doctrine | 8 |
| Prophecy | 6 |
| Family | 1 |
| Prayer | 5 |
| Christian Living | 40 |
| Bible Interpretation | 8 |

The existing topic labels on each note are kept and still have their own filter. Subjects are a link list in `js/bible-notes.js` (navigation data only, not in SQLite).

## Every note

"Also uses" lists the other Bible books among the related passages.

| # | Note (main subject = title) | Primary passage | Also uses | Current: group · topic | New group | Subjects |
|---|---|---|---|---|---|---|
| 1 | Capital punishment and government | Genesis 9:5-6 | Exodus, Numbers, Romans | The Law · Judgment | The Law | Christian Living |
| 2 | God's providence in Joseph's suffering | Genesis 50:19-21 | Acts | The Law · Providence | The Law | Christian Living |
| 3 | God leads Israel by another route | Exodus 13:17-18 | — | The Law · Providence | The Law | Christian Living |
| 4 | Manna and the bread of life | Exodus 16:14-36 | John | The Law · Typology | The Law | Christ’s Ministry, Bible Interpretation |
| 5 | Refusing false testimony | Exodus 20:16 | Proverbs | The Law · Christian Living | The Law | Christian Living |
| 6 | Blood and atonement under the law | Leviticus 17:11 | Hebrews | The Law · Atonement | The Law | Salvation |
| 7 | Balaam's resisted warning | Numbers 22:21-35 | 2 Peter | The Law · Christian Living | The Law | Christian Living |
| 8 | Victory without boasting | Judges 7:2-7 | 1 Corinthians | Old Testament history · Faith | Historical Books | Christian Living |
| 9 | Obedience rather than sacrifice | 1 Samuel 15:22-23 | Psalm | Old Testament history · Obedience | Historical Books | Christian Living |
| 10 | Prayer against presumptuous sin | Psalm 19:12-14 | Romans | Poetry and wisdom · Christian Living | Poetry and Wisdom | Prayer, Christian Living |
| 11 | Resting in the Lord | Psalm 37:7-9 | Ecclesiastes | Poetry and wisdom · Faith | Poetry and Wisdom | Christian Living |
| 12 | Understanding the prosperity of the wicked | Psalm 73:1-28 | — | Poetry and wisdom · Christian Living | Poetry and Wisdom | Christian Living |
| 13 | Meditating on God's word | Psalm 119:11-16 | — | Poetry and wisdom · Bible Study | Poetry and Wisdom | Christian Living, Bible Interpretation |
| 14 | Guarding the inward life | Proverbs 4:23 | Genesis, Psalm | Poetry and wisdom · Christian Living | Poetry and Wisdom | Christian Living |
| 15 | The danger of turning backward | Proverbs 14:14 | Revelation | Poetry and wisdom · Christian Growth | Poetry and Wisdom | Christian Living |
| 16 | A light to the Gentiles | Isaiah 49:6 | Luke, Acts | The Prophets · Messianic Prophecy | Major Prophets | Christ’s Ministry, Prophecy |
| 17 | The watchman's responsibility | Ezekiel 3:17-21 | — | The Prophets · Christian Service | Major Prophets | Christian Living |
| 18 | Daniel's steadfast prayer | Daniel 6:10-23 | Acts | The Prophets · Prayer | Major Prophets | Prayer, Christian Living |
| 19 | Christ answers temptation with Scripture | Matthew 4:1-11 | Deuteronomy | The Gospels and Acts · Temptation | The Four Gospels | Christ’s Ministry, Christian Living, Bible Interpretation |
| 20 | The kingdom of heaven and the kingdom of God | Matthew 4:17 | 2 Samuel, Mark, Luke, John, Romans, Revelation | The Gospels and Acts · Eschatology | The Four Gospels | Prophecy, Bible Interpretation |
| 21 | Three days and three nights | Matthew 12:38-40 | Jonah, Leviticus, Mark, John, Luke, 1 Corinthians | The Gospels and Acts · Resurrection | The Four Gospels | Christ’s Ministry, Bible Interpretation |
| 22 | Divorce and remarriage | Matthew 19:3-9 | Genesis, Malachi, Mark, Romans, 1 Corinthians | The Gospels and Acts · Family | The Four Gospels | Family, Christian Living |
| 23 | Faith expressed in bringing others to Jesus | Mark 2:1-5 | Luke | The Gospels and Acts · Evangelism | The Four Gospels | Christ’s Ministry, Christian Living |
| 24 | The widow's offering | Mark 12:41-44 | 2 Corinthians | The Gospels and Acts · Giving | The Four Gospels | Christian Living |
| 25 | The uncertainty of earthly wealth | Luke 12:13-21 | Hebrews | The Gospels and Acts · Stewardship | The Four Gospels | Christian Living |
| 26 | The returning son | Luke 15:17-24 | — | The Gospels and Acts · Repentance | The Four Gospels | Salvation |
| 27 | Civil obligations and obedience to God | Luke 20:24-25 | Romans, Acts | The Gospels and Acts · Christian Living | The Four Gospels | Christian Living |
| 28 | Christ receives those who come | John 6:37 | — | The Gospels and Acts · Eternal Security | The Four Gospels | Salvation, Christ’s Ministry |
| 29 | The Shepherd keeps His sheep | John 10:28-29 | Romans | The Gospels and Acts · Eternal Security | The Four Gospels | Salvation |
| 30 | The Spirit received before water baptism | Acts 10:43-48 | — | The Gospels and Acts · Baptism | Acts — The Early Church | Salvation, Church Doctrine |
| 31 | The sending of Barnabas and Saul | Acts 13:1-4 | — | The Gospels and Acts · Missions | Acts — The Early Church | Church Doctrine |
| 32 | Overseers and the flock | Acts 20:17-35 | 1 Peter, 1 Timothy | The Gospels and Acts · Church | Acts — The Early Church | Church Doctrine |
| 33 | Christ's blood and God's righteousness | Romans 3:24-26 | Colossians, Hebrews | The Letters · Atonement | Paul’s Epistles | Salvation, Christ’s Ministry |
| 34 | Righteousness counted to the believer | Romans 4:6-8 | 2 Corinthians | The Letters · Imputation | Paul’s Epistles | Salvation |
| 35 | Burial and newness of life | Romans 6:3-4 | Colossians, Acts | The Letters · Baptism | Paul’s Epistles | Church Doctrine |
| 36 | Yielding ourselves to righteousness | Romans 6:19-22 | 2 Corinthians | The Letters · Sanctification | Paul’s Epistles | Christian Living |
| 37 | Faith and hearing Scripture | Romans 10:17 | 1 Peter | The Letters · Faith | Paul’s Epistles | Salvation |
| 38 | Faithfulness in entrusted ministry | 1 Corinthians 4:1-2 | 1 Peter, 2 Timothy | The Letters · Christian Service | Paul’s Epistles | Church Doctrine, Christian Living |
| 39 | Glorifying God in the body | 1 Corinthians 6:19-20 | Romans | The Letters · Sanctification | Paul’s Epistles | Christian Living |
| 40 | Running with spiritual discipline | 1 Corinthians 9:24-27 | Philippians, 2 Timothy | The Letters · Christian Service | Paul’s Epistles | Christian Living |
| 41 | Remembering Christ until He comes | 1 Corinthians 11:23-26 | Luke, Hebrews | The Letters · Lord's Supper | Paul’s Epistles | Church Doctrine |
| 42 | Christ the firstfruits | 1 Corinthians 15:20-23 | John, Revelation | The Letters · Resurrection | Paul’s Epistles | Christ’s Ministry, Prophecy |
| 43 | The ministry of reconciliation | 2 Corinthians 5:18-21 | Romans | The Letters · Evangelism | Paul’s Epistles | Salvation, Christian Living |
| 44 | Recognizing deceptive appearances | 2 Corinthians 11:13-15 | 1 John, Galatians | The Letters · Discernment | Paul’s Epistles | Christian Living |
| 45 | Sowing and reaping | Galatians 6:7-10 | 2 Corinthians | The Letters · Christian Living | Paul’s Epistles | Christian Living |
| 46 | Grace and good works | Ephesians 2:8-10 | Romans, Titus | The Letters · Salvation | Paul’s Epistles | Salvation, Christian Living |
| 47 | Walking circumspectly | Ephesians 5:15-17 | Titus | The Letters · Christian Growth | Paul’s Epistles | Christian Living |
| 48 | Prayer and the peace of God | Philippians 4:6-7 | 1 Peter | The Letters · Prayer | Paul’s Epistles | Prayer, Christian Living |
| 49 | Directing the mind toward good things | Philippians 4:8-9 | Psalm | The Letters · Christian Living | Paul’s Epistles | Christian Living |
| 50 | Learning contentment | Philippians 4:11-13 | 1 Timothy, Hebrews | The Letters · Christian Living | Paul’s Epistles | Christian Living |
| 51 | Serving sincerely at work | Colossians 3:22-25 | Ephesians | The Letters · Christian Living | Paul’s Epistles | Christian Living |
| 52 | Increasing in a walk pleasing to God | 1 Thessalonians 4:1-3 | Colossians | The Letters · Christian Growth | Paul’s Epistles | Christian Living |
| 53 | Supplications, prayers, intercessions and thanks | 1 Timothy 2:1-4 | Luke, Philippians | The Letters · Prayer | Paul’s Epistles | Prayer |
| 54 | Guarding doctrine and conduct | 1 Timothy 4:16 | Titus | The Letters · Doctrine | Paul’s Epistles | Church Doctrine, Bible Interpretation |
| 55 | Scripture equips the servant of God | 2 Timothy 3:16-17 | — | The Letters · Bibliology | Paul’s Epistles | Bible Interpretation |
| 56 | Unbelief in the wilderness | Hebrews 3:7-19 | Numbers, Psalm | The Letters · Faith | General Epistles | Christian Living |
| 57 | Christ continually intercedes | Hebrews 7:22-28 | 1 John | The Letters · Eternal Security | General Epistles | Salvation, Christ’s Ministry |
| 58 | Eternal redemption through Christ | Hebrews 9:11-15 | 1 Peter | The Letters · Redemption | General Epistles | Salvation, Christ’s Ministry |
| 59 | Wisdom from above | James 3:13-18 | Proverbs | The Letters · Wisdom | General Epistles | Christian Living |
| 60 | Earnest prayer and restoration | James 5:13-18 | 1 Kings | The Letters · Prayer | General Epistles | Prayer |
| 61 | Kept by God's power | 1 Peter 1:3-5 | Philippians, Jude | The Letters · Eternal Security | General Epistles | Salvation |
| 62 | The price of redemption | 1 Peter 1:18-19 | Acts, Ephesians | The Letters · Redemption | General Epistles | Salvation |
| 63 | The priesthood of believers | 1 Peter 2:5-9 | Hebrews | The Letters · Church | General Epistles | Church Doctrine |
| 64 | The origin of prophetic Scripture | 2 Peter 1:20-21 | 2 Timothy | The Letters · Bibliology | General Epistles | Bible Interpretation |
| 65 | The Lord's patience | 2 Peter 3:8-9 | Romans | The Letters · Second Coming | General Epistles | Prophecy |
| 66 | Walking in light and cleansing from sin | 1 John 1:7 | Hebrews | The Letters · Fellowship | General Epistles | Salvation, Christian Living |
| 67 | Confession and cleansing | 1 John 1:9 | — | The Letters · Fellowship | General Epistles | Christian Living |
| 68 | The hope of seeing Christ | 1 John 3:1-3 | Philippians | The Letters · Hope | General Epistles | Prophecy, Christian Living |
| 69 | Knowing that we have eternal life | 1 John 5:11-13 | John, 2 Timothy | The Letters · Assurance | General Epistles | Salvation |
| 70 | Christ's thousand-year reign | Revelation 20:1-7 | Daniel | Revelation · Eschatology | Revelation — Prophecy and the End Times | Prophecy |

## Points for the owner (nothing changed)

1. **Title and passage check.** Each primary passage fits its note. One thing to look at: "Walking circumspectly" (Ephesians 5:15-17) ends with an explanation of the word "conversation", which is not in Ephesians 5:15-17 or in its related passage, Titus 3:8.
2. **Family has one note** (Divorce and remarriage). **Christian Living is broad** (40 notes); it can be split later if wanted.
3. **Lesson categories (129 lessons, 18 topics), left as they are:**
   - "Salvation" and "Salvation, Death and Eternity" are close names.
   - "Daniel's Seventy Weeks" appears as a featured study and again as a lesson under Prophecy and the End Times.
   - "How to Share the Gospel", "Sharing the Gospel" and "Gospel Chronology" are similar names for different things.
4. **Old group links.** The old Prophets and Letters addresses now open the main Bible Study Notes page.

## Checks

- Unit tests: all 193 pass, including a new one for one group per book, a subject for every note, and `data/passage-notes.js` and `db/passage-notes.json` identical to v197.
- Browser test from `file://` with the network off, on desktop, portrait phone and landscape phone: all 70 notes and their KJV passages, every group page, group, subject, reference, book and topic filters, Back, pages and width.
- Not tested: a real phone, and an installed app updating from v197.

## v199: the two studies above the lesson list (owner, 2026-12-23)

- **Five Things** is no longer listed on the Lessons page. It stays in Study → How to Share the Gospel, and its Back button now returns there. Lessons search no longer finds it.
- **Daniel's Seventy Weeks, full study** is now under Prophecy and the End Times, right after lesson 41.

All 129 lessons were compared by their points, verses and sentences. None is a copy of another (at most one shared sentence). These cover close ground and were left as they are:

| Lessons | Verses in common |
|---|---|
| 24 What a Bible-Believing Baptist Church Stands For / 120 The BAPTISTS Acronym Explained | 10 |
| 6 How to Be Saved / 21 Practice Questions for Witnessing | 5 |
| 41 Daniel's Seventy Weeks / the full Daniel study | same subject, short and long |

Daniel 9 also has a prophecy drawing and a calculator. The full study links to both.
