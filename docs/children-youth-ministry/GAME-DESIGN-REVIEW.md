# Design review: ministry pages, Activities Center and games

Branch `claude/ministry-game-design`, made from the final integration (v252, with the printing correction). **Prototypes only.** The present pages
have not changed; the new ones are beside them, at Teach → Children and Youth Ministry → "Design preview", or `#/teach/children/design`.
Nothing is applied to the other activities before the owner approves.

Screenshots: `design-review/` in this folder.

## What can be tried
| Prototype | What is new |
| --- | --- |
| Ministry home | Four cards with icons, age colours, a description and the teaching progress |
| Three dashboards | Permanent buttons (Lessons, Activities, Teacher resources, Teaching Progress); search by title, topic or Bible reference; one level at a time or all; 12, 24 or 48 on a page; All / Taught / Not taught; Continue with the last lesson; approved pictures loaded only when seen |
| Teaching Progress | Each age group and level. It reads the same records as today |
| Activities Center | A card for each activity: icon, one line about it, who plays (alone or group, teams, teacher leads), best score; six groups and a filter |
| Games in the new look (7) | True or False, Bible Trivia, Bible Matching (pictures for ages 3–6), Team Challenge, Quiz Show, Climbing Challenge, Verse Scramble |

Every game: fills the window at once; Full screen, Exit, Restart, Pause and Sound always in sight; the letters grow until the question fills the
screen, without scrolling; 1 to 4 teams with their own names and colours; timer off, 15, 30, 45, 60 or 120 seconds; in Pause the teacher corrects
scores, gives the turn, changes the time; results with accuracy, winner or tie. Sound is off until turned on, and is made by the browser (no files).
Keys: `A`–`D` or `1`–`9` choose, `T`/`F`, `→` next, `P` pause, `R` restart, `M` sound, `Shift`+`F` full screen, `Esc` leave.
A device set to "reduce motion" gets no movement.

## 32 or 46 activities
The program has **46** activities. Ages 3–6 see 32, because 14 need reading. All 46 are in this audit.

## Questions that sounded wrong
- **True or False** showed `Jesus came from` + `The answer given is: Galilee`. Now the lesson's own words make one sentence: *Jesus came from Galilee.*
  After the answer come the right sentence and the reference.
- Of the 4,404 questions (three languages), 3,030 make such a sentence. The other 1,374 are real questions ("Who built the ark?"). They were tried as
  sentences by program, and some became wrong ("All has sinned"), so this was not done. The game takes sentences first; when there are not enough
  (one short lesson), it shows the question with an answer under it. Those questions all stay in Bible Trivia and the other quizzes.
- **Bible Trivia, Team Challenge, Climbing Challenge, Locked Room, Salvation, Quiz Show** showed an unfinished sentence without a sign. It now ends with "…".
- No question, answer, verse or reference was rewritten.

## The 46 activities
Who: 1 = alone or one group, 2 = teams, 3 = the teacher leads. *LE* = also for ages 3–6. All have the same faults today: small letters, plain buttons that
touch each other when they wrap, no picture of what kind of game it is, two teams only and without names, no pause, scores as a line of small text.
The table names what each one needs besides.

| Activity | Rule | Who | Own problem today | Proposed look | On a projector / phone |
| --- | --- | --- | --- | --- | --- |
| **Bible knowledge** | | | | | |
| Bible Trivia *LE* | Choose the right answer | 1 2 | All looks like a form | **Done:** big question, coloured answers | Letters A–D / answers below each other |
| True or False *LE* | Is the sentence true? | 1 2 | "The answer given is" | **Done:** one sentence, two very large buttons | T, F keys / two buttons side by side |
| Who Am I? *LE* | Clues, then the name | 1 2 | Clues are a list | Cards that turn over, portrait at the end | One clue at a time |
| Who Said It? *LE* | Who spoke the words? | 1 2 | Quotation not marked | Speech bubble, names as name cards | Long verse gets the width |
| Bible Riddles *LE* | Solve the riddle | 1 2 | Same as trivia | Scroll that unrolls | Read aloud |
| Bible Detective *LE* | Clues of a case | 1 2 | Case and question run together | Case file with notes pinned to it | Case left, answers right / below |
| Bible Mysteries *LE* | What Scripture says | 1 2 | Same as trivia | Closed box that opens with the verse | As trivia |
| **Scripture memory** | | | | | |
| Complete the Verse *LE* | Missing word | 1 2 | Gap hard to see | Verse with an open tile, word flies in | Verse large |
| Verse Scramble *LE* | Parts in order | 1 2 | Verse not seen while it grows | **Done:** numbered places above, tiles below | Letters on tiles / tiles wrap |
| Disappearing Verse *LE* | Say it while words go | 1 3 | Buttons far from the verse | Words fade one by one, step shown | Verse fills the screen |
| Flashcards *LE* | Reference, then verse | 1 | No card to turn | A card that turns over | Space bar turns / tap |
| Where is it written? | Verse to reference | 1 2 | Long verse, small answers | Open Bible, references as bookmarks | As trivia |
| Find the Wrong Word | Tap the changed word | 1 2 | Words too close for a finger | Each word is a tile | Numbers for keys / 44 px words |
| Memory Review | Repeat weak verses | 1 | Steps cannot be seen | Five steps, verse moves up | One card |
| **Books, places and history** | | | | | |
| Sword Drill | Find it first in the Bible | 2 3 | Start signal missing | "Swords up … find!" with a clock, team buttons | Reference very large |
| 66 Bible Books *LE* | Order of the books | 1 2 | No shelf | Bookshelf with a gap | Books in two rows |
| Book Groups *LE* | Which group? | 1 2 | Ten small answers | Shelves with the names of the groups | Shelves in a grid |
| Timeline Challenge *LE* | Events in order | 1 2 | Looks like a list | Road with stops, cards go to their stop | Road across / down |
| Bible Places *LE* | Where was it? | 1 2 | No sense of place | Signposts; a map only from an approved, checked source | Signs as answers |
| Journeys | Stops in order | 1 2 | As a list | Path that is drawn from stop to stop | Path across / down |
| Family Trees *LE* | Who belongs? | 1 2 | No tree | Tree with one open place | Tree above, names below |
| Kings | Kings of Israel and Judah | 1 2 | Same as trivia | Two columns, crown marks | As trivia |
| Prophets | Who brought the message? | 1 2 | Same as trivia | Scroll with a seal | As trivia |
| Promise and Fulfilment | Match the references | 1 2 | Two long columns | Two halves joined by an arch | Cards as Bible Matching |
| **Words and puzzles** | | | | | |
| Crossword | Words from clues | 1 | Grid small, clues below it | Grid and clue side by side | Teacher types / clue above the keyboard |
| Word Search | Hidden words | 1 | Small letters | Large grid, found words get colours | Tap first and last letter |
| Bible Bingo *LE* | Mark what is read | 3 | Caller and card are mixed | Caller screen with a large word or picture | Printed cards for the class |
| Bible Matching *LE* | Find the pair | 1 2 | Two columns, pictures small | **Done:** large cards, numbers and letters | Rows / two columns |
| Secret Message | A number for each letter | 1 2 | Hard to follow | Letter wheels, solved letters light up | Verse in lines |
| Say It Another Way *LE* | Explain without the words | 2 3 | Word seen by all | "Only the speaker looks", then large word | Phone for the speaker |
| Locked Room | An answer opens a lock | 1 2 | Locks are only a number | Door with locks that open | Door left / above |
| **Doctrine and Christian living** | | | | | |
| Does the Bible Say That? *LE* | In the Bible or not? | 1 2 | Same as true or false | Sentence with two stamps | As True or False |
| Rightly Dividing | 2 Timothy 2:15 | 1 2 | Same as trivia | Calm board, reference in sight | As trivia |
| Salvation *LE* | Questions about salvation | 1 2 | Same as trivia | Steps of a road, no jokes, no confetti | As trivia |
| Doctrine Matching *LE* | Word and meaning | 1 2 | Long meanings in small letters | Wide cards | One word at a time on a phone |
| Living It *LE* | Talk about a situation | 3 | A line of text | Large card, notes for the teacher | Card fills the screen |
| Sharing the Gospel *LE* | Practise in pairs | 3 | A line of text | Card with a clock for two minutes | As above |
| Giving an Answer | Be ready to answer | 1 2 | Same as trivia | Question from a person, answer with a verse | As trivia |
| **Classroom and group** | | | | | |
| Quiz Show *LE* | Choose topic and points | 2 | Buttons with numbers only | **Done:** board with columns, points for the team | 1–9 keys / three columns |
| Team Challenge *LE* | Mixed questions in turn | 2 | Whose turn is hard to see | **Done:** scoreboard, YOUR TURN | Teams left / above |
| Climbing Challenge *LE* | Easy to hard | 1 2 | No climb to be seen | **Done:** mountain, a camp for each right answer | Mountain left / above |
| Acting Cards *LE* | Act without words | 2 3 | Everyone sees the word | "Only the actor looks", then a clock | Phone for the actor |
| Drawing Challenge *LE* | Draw, others guess | 2 3 | Everyone sees the word | As charades, on paper or board | Phone for the drawer |
| Treasure Hunt *LE* | Verses as clues | 3 | Steps not separated | Clue cards, numbered | Teacher's phone |
| Teach a Friend *LE* | Pairs explain | 3 | A line of text | Card with a clock | Card fills the screen |
| Class Discussion *LE* | Questions to talk about | 3 | Answer notes too near | Large question, notes behind a button | Card fills the screen |

Fair play stays as it is: a point only for a right answer, a wrong pair passes the turn, a scramble gives its point only without a mistake. New: in
question games each team gets the same number of questions.

## Checks (`tests/ministry-design-browser.mjs`)
Six screens (1024×640, 1280×720, 1920×1080, phone upright and turned, small phone), five themes, three languages: nothing overlaps, is cut off or
scrolls; all 335 lessons once, with their numbers; old teaching records kept; scores, turns, ties, pause; contrast of at least 4.5 to 1.

## Not finished, waiting for the decision
- The other 39 activities open with the present look.
- New interface words are English. Tagalog and Cebuano come after approval, and stay drafts until a native reader has checked them.
- The preview files are not in the offline lesson download or in a public package. Opened from the folder they work without internet.
- Tried in Chrome only. Not tried on a real television, tablet or iPhone; an iPhone may not allow full screen, there the game fills the window.
