# Integration plan for the approved artwork

A plan only. **Nothing here has been done.** Claude can carry it out alone after the owner's approval; it does not need
Codex's branch `codex/ministry-v247`, which is not on GitHub (checked 2026-12-29).

## Before starting
1. The owner approves: all pictures, or a list of IDs. Pictures not on the list stay drafts.
2. Read AGENTS.md, PLAN.md and TESTING.md again. Look which ministry version is on `main` and whether Codex has pushed
   work. If both changed the same file, stop and ask the owner.
3. Work on a new branch from the newest ministry work (now `claude/ministry-integration`) and merge the artwork branch into it.

## Step 1: pictures in the lessons (artwork data only)
1. Copy the SQLite master, write down its record counts, and work on the copy.
2. Copy the two J09 v5 files from `content-review/j09-woman-test/v5/j09/ministry-art/` to `ministry/art/`.
3. Add a new step after the last step in `tools/fot_updates.py`, and the same files in `tools/fot_children.py`:
   `fot_art_j09_woman_v5.sql`, then `fot_art_production.sql`, then a small new file that sets only the approved scenes
   and their assets to `approved`. Older steps stay unchanged.
4. Export. Check that F08, F10 and F12 are byte for byte the same, and that `ministry/data/art.js` names only approved files.
5. Raise the version as AGENTS.md says, then run `node tools/build-offline.mjs`.
6. **Size:** the lesson copies of the 108 pictures are 5.8 MB together, about 53 KB each. They load one at a time when a lesson opens.
   "Save pictures" stays a separate, optional download, and shows its size.

**Owner gate 1:** test the lessons on the review copy.

## Step 2: functions that use the other pictures (each needs the owner's yes, because it is a new function)
| Function | Pictures | Size, lesson copies |
| --- | --- | --- |
| Who Am I? shows the portrait after the answer | 19 portraits | 0.5 MB |
| Matching, sequence and teaching cards | 43 cards | 0.7 MB |
| "Print colouring sheet" in the print menu, A4 | 33 sheets | 1.8 MB |
| Sharper picture on the projector | projector copies | 12 MB for lessons; load one at a time, never in "Save pictures" |
| Backgrounds for new scenes | 47 places, 5 light layers | 1.5 MB; only the places used are downloaded |

**Owner gate 2:** choose which functions to build.

## Step 3: checks before release
- A native reader checks the Tagalog and Cebuano picture descriptions.
- `node tests/run.mjs full`, `lowend`, `stress` and `targeted updates`. The start page is now 339 KB of its 340 KB limit;
  no picture may be added to it.
- Look at lessons on a phone, a computer and a projector, in all five themes, and print one colouring sheet on paper.
- Turn the internet off after "Save pictures" and open lessons in the three languages.

**Owner gate 3:** the owner approves the merge and the release, separately.

## If something goes wrong
Go back to the copy of the master and the version before. The step only adds records, so lessons work without pictures.
