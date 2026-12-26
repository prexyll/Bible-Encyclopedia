# Audit of the existing content (baseline: main, v232)

## Biblical terms (Study → Terms)
- 28 terms in `data/terms.js`. Each has a short meaning, a few sentences, key verses and, for some, Strong's numbers, lessons, a prophecy drawing and other views.
- Missing from all of them: meaning of the original word in context, historical background, common misunderstandings, comparisons and related terms.

## Teaching already in the app that the glossary should link to, not repeat
- 285 Theology lessons in 16 categories. Most proposed doctrine terms already have a full lesson here.
- 129 Bible lessons (102 plus 27 on Rightly Dividing and related subjects).
- New Believers course: 14 steps.
- Comparative Religion and Doctrinal Studies: 14 studies.
- Bible Dictionary: Strong's Hebrew and Greek and Webster 1828. The glossary uses these numbers and does not copy the dictionaries.

So a glossary entry gives the definition, the original words and the comparisons, and links to the full lesson.

## People and places (317 entries)
- 220 people and 97 places. **Every entry is only a name taken from timeline events.** None has a profile: no name meaning, dates, family, biography or location facts.
- All 317 are now given at least one category (`categories.txt`).

### Duplicate
- "Leo" (vandals, AD 455) and "Leo I" (AD 440) are the same man. **Proposal:** merge them as one profile with "Leo" as another name. The timeline data is not changed until you approve.

### Names that will be confused when more biblical people are added
| Entry now | Who it is now | Other person with the same name |
| Titus | the Roman general of AD 70 | Titus, Paul's companion |
| John | the apostle on Patmos | John Mark and others |
| James | the apostle killed by Herod | James the Lord's brother; James the son of Alphaeus |
| Joseph | Jacob's son | Joseph of Nazareth (already separate); Joseph of Arimathaea |
| Saul | the first king | Paul's Jewish name |
| Alexander | Alexander the Great | men named Alexander in the New Testament |
| Cornelius | a bishop of Rome, AD 251 | Cornelius the centurion of Acts 10 |
| Columbus | Columbus, Ohio | Christopher Columbus |
| Thebes | the city in Egypt | Thebes in Greece |

**Proposal:** keep the present identifiers and give the new person a longer name (for example "Titus (companion of Paul)").

### Missing places
190 places that are already on the Bible Map, with coordinates and a certainty mark, are not in the directory. Examples: Haran, Hebron, Shiloh, Nazareth, Capernaum, Golgotha, Mount of Olives, Antioch, Ephesus. **Proposal:** add them from the map's own records in approved batches.

Other places to add: Mesopotamia, Persia, Assyria, Phoenicia, Philistia, Edom, Ammon, the brook Kidron, the pool of Siloam, Bethesda, Cenchrea.

### Missing significant people
- **Old Testament:** Enoch, Methuselah, Shem, Ham, Japheth, Terah, Lot, Melchizedek, Ishmael, Hagar, Rebekah, Esau, Rachel, Leah, Judah, Benjamin, Levi, Miriam, Caleb, Balaam, Jephthah, Ruth, Boaz, Naomi, Hannah, Eli, Jonathan, Goliath, Bathsheba, Absalom, Nathan, Elisha, Jezebel, Jehu, Josiah, Manasseh, Jehoshaphat, Uzziah, Ahaz, Hosea, Joel, Amos, Obadiah, Micah, Habakkuk, Zephaniah, Job, Ezra, Vashti, Haman, Shadrach, Meshach, Abed-nego, Gabriel, Michael.
- **Life of Jesus:** Elisabeth, Zacharias, Simeon, Anna, Andrew, Philip, Bartholomew, Matthew, Thomas, James the son of Alphaeus, Thaddaeus, Simon the Zealot, Judas Iscariot, Matthias, Nicodemus, Lazarus, Martha, Mary of Bethany, Mary Magdalene, Zacchaeus, Bartimaeus, Joseph of Arimathaea, Caiaphas, Annas, Herod Antipas, Barabbas, Cleopas, James the Lord's brother, Jude.
- **Acts and Paul:** Barnabas, Silas, Timothy, Luke, John Mark, Titus, Ananias, Sapphira, Cornelius, Gamaliel, Lydia, Priscilla and Aquila, Apollos, Philemon, Onesimus, Phebe, Felix, Festus, Herod Agrippa II, Gallio, Dorcas, Philip the evangelist, Agabus, Epaphroditus, Tychicus.
- **Church history, missionaries and Baptist history:** Papias, Ulfilas, Patrick, Boniface, Ulrich Zwingli, John Calvin, John Knox, Menno Simons, John Bunyan, Jonathan Edwards, George Whitefield, David Brainerd, Andrew Fuller, John Gill, Isaac Backus, John Leland, Shubal Stearns, Adoniram and Ann Judson, Luther Rice, David Livingstone, Hudson Taylor, George Muller, Lottie Moon, D. L. Moody, J. N. Darby, C. I. Scofield, Clarence Larkin.

## Bible drawings
- 78 drawings with 538 Scripture references. Every reference exists in the King James Bible, and each was read in its context. No reference needed correction.
- Each drawing already says whether it shows the Bible text, an interpretation or an illustration.
- What was missing: reading a verse did not show its drawings. This branch adds that.

## Fault found in the build tools on main
The update tools for schema v4 to v11 accepted a master only up to version 39. So no fresh master could be rebuilt past v39 (the v40 step failed). The range checks are widened in this branch. The app itself was not affected.
