# Testing it yourself: Windows, phone, projector, A4

For the owner. Nothing here publishes anything. Best done once, on the joined review branch. Write **OK** or what you saw.

## Get the review copy (Windows)
1. On GitHub, choose the review branch, then **Code → Download ZIP**.
2. Right-click the ZIP, **Extract All**. Do not open the app inside the ZIP.
3. Double-click `index.html`. At the top of **About** you see the version. It must not be v245.
4. This copy holds drafts. Do not share it. Delete it after the test.

## A. Windows computer (Chrome or Edge)
| # | Do this | It must | Result |
| --- | --- | --- | --- |
| A1 | Open Teach → Children and Youth Ministry | Show three age groups | |
| A2 | Open 3 lessons in each age group | Show text and Bible verses, with no "could not be loaded" | |
| A3 | Answer a whole quiz, some answers wrong | Mark the right answer each time | |
| A4 | Change the language to Tagalog, then Cebuano | Change the lesson; drafts say so | |
| A5 | Play 5 activities with 1 team and 3 with 2 teams | Pass the turn, count rightly, and start at 0 when played again | |
| A6 | Ages 3–6: Matching and Bingo (joined branch) | Show pictures, not only words | |
| A7 | Bible: Colossians 3:17, Acts 4:20; Cebuano John 6:9 | "whatsoever", "cannot", "May usa dinhi ka bata" | |
| A8 | Turn the internet off, open other lessons | Still open | |

## B. Phone or tablet
The ZIP cannot be opened well on a phone. With the computer and the phone on the same Wi-Fi, in the app's folder on the computer:
```
python -m http.server 8000
```
Find the computer's address with `ipconfig` (IPv4). On the phone open `http://THAT-ADDRESS:8000`. Windows may ask to allow it: private
network only. Close the black window when you finish.

| # | Do this | It must | Result |
| --- | --- | --- | --- |
| B1 | Open a lesson, scroll to the end | No letters cut off, no scrolling sideways | |
| B2 | Turn the phone on its side and back | Keep its place, and all buttons stay in sight | |
| B3 | Answer a quiz and play 3 activities with your thumb | Buttons are easy to touch | |
| B4 | On the oldest phone you have: open 10 lessons quickly | No crash, no blank page | |
| B5 | Largest letters in the phone's settings | Still readable and usable | |

**"Use offline" cannot be tested this way.** The button is there only on a safe address (`https`). Tests in the cloud computer cover it:
saving, a cut connection, going on, updating, removing. On a real phone it waits until the owner chooses a private test address.

## C. Projector or TV
| # | Do this | It must | Result |
| --- | --- | --- | --- |
| C1 | Lesson → **Show to the class**, then F11 | Fill the screen | |
| C2 | Go through all slides with the → key, and open the answers | Never need scrolling. Try BA-J28 in Tagalog, slide 14 | |
| C3 | Stand at the back of the room | Be readable | |
| C4 | Joined branch: Text only, Picture only, Picture + text | Change at once; quiz slides never show a picture | |
| C5 | **Add to the service schedule** → Presentation Control Center, with two screens | Show the lesson on the projector, the controls only on the computer | |
| C6 | Pull out the projector cable, and put it back | The computer goes on working | |

## D. Printing on A4
In the print window: paper **A4**, scale **100 %** or "Default", margins "Default", "Headers and footers" off.

| # | Print | It must | Result |
| --- | --- | --- | --- |
| D1 | **Print student sheet** (1 lesson, each age) | Have no answers and nothing cut off | |
| D2 | **Print lesson plan** | Have the answers for the teacher | |
| D3 | **Print activity sheet** | Leave room to write | |
| D4 | Teacher resources: bingo and crossword | Different bingo cards; squares large enough | |
| D5 | Joined branch: **Print coloring sheet**, J01 and T05 | Be one page, sideways, with clear lines | |
| D6 | One of them in black and white | Still be clear | |
| D7 | The same with "Save as PDF" | Look the same as on paper | |

## Report a problem
Write the number (for example C2), the lesson code, the language, the device, and what you saw. A photo helps most.
