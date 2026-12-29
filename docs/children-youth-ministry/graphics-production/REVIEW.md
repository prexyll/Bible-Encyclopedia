# Quality review of the ministry artwork

2026-12-29. **The owner approved all 203 pictures and the 47 backgrounds** (`approvals.csv` lists the exact files). They are in
the app on the review branch only (INTEGRATION-REPORT.md). "Passed" below is Claude's own review before that.

| | Pictures | Passed as they were | Corrected | Flagged for the owner |
| --- | --- | --- | --- | --- |
| Lesson pictures | 108 | 21 | 87 | 7 |
| Who Am I? portraits | 19 | 9 | 10 | 1 |
| Picture cards | 43 | 15 | 28 | 0 |
| Colouring sheets | 33 | 2 | 31 | 0 |
| **Total** | **203** | **47** | **156** | **8** |

After the corrections Claude knows of no wrong hand, reversed palm or cut finger. The drawing program also refuses a
thumb on the wrong side, a wrist bent too far or palms pressed together in prayer.

## The owner's decisions on the eight flagged pictures (2026-12-29)
| Picture | Decision |
| --- | --- |
| T02 | Keep Adam modestly concealed by the plants. |
| T03 | Keep the modest fig-leaf clothing. |
| ADAM | Keep the plain brown clothing. |
| J01 | Keep the stable. Do not teach that the ox, sheep or lamp are in the birth account. |
| J02 | Never present exactly three wise men as a Bible fact. |
| T31 | The missing water jars and prophets of Baal are acceptable. |
| J13, T26 | Small repeated faces far away are acceptable. |

## Bible facts and imagined details
Every lesson picture, portrait and colouring sheet now has a **note** beside its description (`engine/descriptions.py`): what kind of
picture it is (a Bible event, a story Jesus told, a picture for words, something still to come, or an example from today), its
Bible reference, and what the artist imagined. All 163 references were found in the KJV files. Tagalog and Cebuano
descriptions and notes are marked `native review pending`.

These descriptions said more than the Bible does, and were corrected: T03, T04 (altars), T11 (Miriam is not named there),
T18 (the two grape carriers are not named), T20 (the stones stood in Gilgal), T22, T31, T36, J01, J24 (no hill is named), J25,
J35. Card links were corrected too: the ox card no longer belongs to the birth of Jesus, the stone altar card not to the
tabernacle or to Cain and Abel, and the fishing boat card not to Paul's journey.

**Found while checking; the approved pictures were not changed.** The notes say it openly. The owner asked for
corrections; they are drawn (`corrections/before-after.jpg`) and wait for the owner's approval:
| Picture | The Bible says | The picture shows |
| --- | --- | --- |
| T26 | Goliath's helmet and coat of mail were of brass (1 Samuel 17:5) | grey armour |
| J13 | "much grass in the place" (John 6:10) | dry ground |
| T28 | God spoke with Solomon in a dream at Gibeon (1 Kings 3:5) | Solomon awake, kneeling in a palace |

**Pictures used in a second lesson.** Used, because the picture shows what the lesson reads or teaches: F02 (J05), F05 (F07), L08,
R16 (F15), L10 (J28), R17 (R11), R20 (F13). Not used: F11 (serving at church does not show the Holy Ghost living in believers) and
R12 (two roads could say that leaving an addiction is only a choice). Those two lessons have no picture.

## Checked
- **Hands:** the close-up sheets `sheets/*-hands-*.jpg` show every hand.
- **Faces:** the 88 faces come from one list (`engine/looks.py`), so a person has the same face in every picture. Only
  Elijah's hair changed (long hair, 2 Kings 1:8).
- **Bible:** each picture was read against its verses; the changes from that are named below.

## Lesson pictures

Passed as they were (21): F07, J04, J06, J08, J31, J33, J34, L12, R07, R11, R13, T11, T13, T20, T22, T24, T26, T28, T32, T39, T41.

| Corrected | What changed |
| --- | --- |
| F03 | greeting hands clear, birds not on heads |
| F04 | broken pot larger and clear |
| F06 | people spaced |
| F09 | hands really hold each other; grass clear of hands |
| F13 | people spaced, Bible held |
| F14 | bread, cup and cloth redrawn |
| F15 | open gate drawn right |
| J01 | a real animal shelter: stone wall, hay rack, straw, wooden feeding manger |
| J02 | people spaced |
| J03 | Mary not behind a pillar |
| J10 | flood in front of both houses |
| J12 | boat in the waves |
| J18 | grave cloths narrower |
| J20 | branch hands clear |
| J26 | fire of coals redrawn |
| J35 | boat in the water |
| L04 | basket held from below |
| L05 | Roman shield, helmet, belt and sandals |
| L09 | graft tied into the trunk |
| L11 | a little child; a calf without horns |
| R06 | no hand below the desk |
| R09 | the youth reads, hands on the Bible |
| T01 | flowers behind the animals |
| T02 | bushes cover Adam (Genesis 2:25) |
| T03 | leaf green clothes (Genesis 3:7) |
| T04 | fruit in the basket |
| T05 | one window (Genesis 6:16); male and female pairs |
| T06 | builders spaced, nobody cut off |
| T07 | sheep clear of the staff |
| T08 | Abraham holds Isaac and points at the ram |
| T09 | bowl held from below |
| T09B | a real ladder with two angels (Genesis 28:12) |
| T10 | brothers spaced |
| T14 | Moses stands on the shore |
| T15 | bowls held from below |
| T16 | tablets rest in both hands |
| T17 | brass altar with horns (Exodus 27:1-2) |
| T18 | hands grip the pole from below |
| T19 | pole clear; people look up |
| T21 | horns at the lips |
| T25 | a vial of oil, not a horn (1 Samuel 10:1) |
| T27 | cave drawn as rock |
| T31 | twelve stones, trench with water; Elijah prays with hands down |
| T33B | ship in the water |
| T34 | baby held safely; people spaced |
| T35 | a den with an opening above |
| T36 | Esther touches the sceptre (Esther 5:2) |
| T37 | stones carried from below |
| T38 | grass clear of hands |
| T40 | pen held right |
| J05, J07, J11, J13, J14, J15, J16, J17, J19, J21, J22, J23, J24, J25, J27, J28, J29, J30, J36, L02, L03, L06, L07, L13, R01, R03, R04, R05, R08, R10, R14, R18, R19, T23, T29, T30, T33 | spacing, pose, or a shared part (arm, sleeve, edge, shadow, plant) improved |

## Who Am I? portraits

Passed as they were (9): DANIEL, ESTHER, JOSEPH, MARY, NICODEMUS, NOAH, PETER, RUTH, SAMUEL.

| Corrected | What changed |
| --- | --- |
| ABRAHAM | staff not cut off |
| DAVID | harp redrawn |
| ELIJAH | his own long hair |
| MOSES | staff not cut off |
| PAUL | fingers not cut off |
| ZACCHAEUS | fingers not cut off |
| ADAM, JONAH, PHILIP, TIMOTHY | spacing, pose, or a shared part (arm, sleeve, edge, shadow, plant) improved |

## Picture cards

Passed as they were (15): BIBLE, CLOUD-FIRE, COINS, CROWN, EMPTY-CROSS, FISHING-BOAT, GRAPES, GREAT-FISH, HOUSE-ROCK, NET, PALM-BRANCH, RAINBOW, SCROLL, SEED-WHEAT, TABLETS.

| Corrected | What changed |
| --- | --- |
| ARK | one window, planks inside the hull |
| BASIN-TOWEL | soft towel |
| BASKET-BABY | white gap closed |
| BREAD-CUP | flat bread on a plate |
| FRUIT-TREE | fruit on the branches |
| HARP | closed frame, clear strings |
| MANGER | wooden feeding manger with hay |
| SHIELD | Roman shield |
| TRUMPET | round opening |
| ALTAR, BRASS-SERPENT, BRICKS-WALL, BURNING-BUSH, CAMEL, DONKEY, DOVE, EMPTY-TOMB, FIVE-LOAVES, LAMB, LION, OIL-LAMP, OX, RAM, RAVEN, SLING-STONES, STAR, TENT, WATER-JAR | spacing, pose, or a shared part (arm, sleeve, edge, shadow, plant) improved |

## Colouring sheets

Passed as they were (2): T20, T26.

| Corrected | What changed |
| --- | --- |
| F03, F13, J01, J02, J07, J10, J12, J13, J15, J17, J19, J21, J25, J27, L03, L05, L11, T01, T02, T05, T07, T11, T14, T16, T18, T23, T30, T33B, T35, T37, T39 | follow the corrected lesson pictures |
