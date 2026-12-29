# Taking the ministry from review to production

`claude/ministry-integration` holds everything for review. **Never merge it into `main` with git**: its history holds
draft artwork and 92 MB of review evidence.

## Build what may go to main
```
python3 tools/release_tree.py --list
```
```
python3 tools/release_tree.py
```
The first says what is left out. The second makes one commit on top of `origin/main` and prints its name. Nothing is
checked out or pushed. Left out: `graphics-review/`, the draft picture library and its compositor, every picture the app
does not show, and the tests that only look at those.

## Before the owner approves a merge
1. Check the new commit in its own folder (`git worktree add`): `node tests/run.mjs full`, `lowend`, `stress`.
2. The owner tests it on their own devices and approves.
3. Back up the owner's SQLite master, then run the migration (`tools/fot_updates.py`, to schema v53) on a copy and verify
   it with `tools/fot_master.py verify`. Never change the master in place.
4. Only then does the commit go to `main`, and the live site is checked on a device that had the previous version.

## Draft content
Lessons, activity content and resources are marked `draft`, and the app says so on every page that shows them. Merging
does not approve them.
