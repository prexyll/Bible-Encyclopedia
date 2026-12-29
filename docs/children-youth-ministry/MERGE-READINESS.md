# Is the ministry ready to go into `main`? (checked 2026-12-29)

**Not yet.** The code is ready, but `main` is the public site. Putting the ministry there today publishes every draft.
Nothing was merged or deployed. Checked: review commit `fff141f` against `main` `b25817c` (v245).

| Check | Result |
| --- | --- |
| Commit `fff141f` is the branch on GitHub; nothing uncommitted | Pass |
| Compared with `main` | Pass: 209 commits ahead, 0 behind, no conflicts, no file deleted |
| Bible, Study, Gospel, Hymnal and Presentation kept | Pass: full regression 66 of 66. The shared changes are listed below |
| All 335 lessons marked draft | Pass: 1,005 of 1,005 files, and all activity and resource files |
| Lessons out of reach of the public | **Fail.** Teach → Children and Youth Ministry opens for everyone. A draft note is shown; nothing is locked |
| No incomplete artwork in public | Pass with `tools/release_tree.py` (373 files left out, only the approved F08, F10 and F12 pictures kept). **Fail** with an ordinary git merge |
| No unapproved translation in public | **Fail.** All Tagalog and Cebuano lessons can be opened, and the picture descriptions still need a native speaker |
| A merge does not deploy | **Fail.** GitHub Pages publishes `main` by itself after each push, and installed apps then update by themselves |

The GitHub repository is public, so the drafts can already be read there by anyone who looks for the branch.

## Changes to existing parts of the app
- Teach: a fourth entry, its icon and its page. `js/menus.js`, `css/menus.css`.
- Updates also wait during an activity round and on Teach pages. `js/main.js`.
- The offline pack of the ministry. `sw.js`, `js/offline.js`.
- Version 245 becomes 247 in `index.html`, `fot-live.html`, `js/main.js`, `js/study.js`, `sw.js`.
- Bible text, spaces only: Colossians 3:17 and 3:23 KJV and Cebuano John 6:9 (approved by the owner), and eleven more KJV verses
  checked against five copies ([FINAL-PREPARATION.md](FINAL-PREPARATION.md)).

**Added later on 2026-12-29:** `tools/public_release.py` makes a package without any draft ([PUBLIC-RELEASE.md](PUBLIC-RELEASE.md)).
The answers "Fail" above are about publishing the branch itself; the package passes them. How it would be published is not decided.

## What to do about public access (the owner decides)
1. **Publish from another branch (recommended).** Make a branch `live` from today's `main` and let GitHub Pages publish
   `live`. Then `main` can hold the ministry while the public keeps v245. Public corrections must then go to `live` too.
   No app code changes.
2. **Wait.** Leave the ministry on its review branch until it is approved.
3. **Hide it in the app.** Take away the Teach entry and close its pages. This is new code to write and test. The files could
   still be opened by someone who knows their address, and everybody receives the update.

## Merge plan for choice 1 (nothing here is done yet)
1. Make `live` from `b25817c`. The owner sets Settings → Pages → Branch to `live`. Check that the site still shows v245.
2. Check that `main` is still `b25817c`; if not, bring its changes into the review branch and test again.
3. `python3 tools/release_tree.py --with-drafts` on the approved review commit: one clean commit on top of `main`. Never an ordinary git
   merge: the history holds draft artwork and 92 MB of review files.
4. On that commit, in its own folder: `node tests/run.mjs full`, `lowend`, `stress`.
5. Rehearse the update of the owner's SQLite master and read its report ([DATABASE-UPDATE.md](DATABASE-UPDATE.md)). Not done on the real one.
6. The owner tries that commit on their own devices ([LOCAL-TESTING.md](LOCAL-TESTING.md)) and gives final approval.
7. Push that one commit to `main` as a fast-forward. Check that Pages did not publish and the site is still v245.
8. To undo: revert that one commit on `main`. The public site is not touched.

A trial release commit was built from `fff141f`: 29 of 29 ministry Python tests and 4 of 4 ministry browser tests passed.
It was not pushed, and the full regression was not run on it.

## Still required before the ministry becomes public
- [ ] **Child safeguarding:** someone responsible for child protection reads the Real Life lessons and both safeguarding
      reports (`content-review/children-youth-safeguarding.md`, `children-youth-review.md`).
- [ ] **Emergency contacts:** the owner decides which emergency numbers and reporting rules apply in the church's country. The
      lessons give none.
- [x] **Quiz quality:** more than 2,900 weak wrong choices replaced in three languages (2026-12-29). The new Tagalog and Cebuano words are drafts.
- [ ] **Real devices:** an old phone, a phone with no signal, a projector with a second screen, a printer, Windows.
- [ ] **Tagalog and Cebuano:** the native-language review, deferred; the owner does it in batches of 12.
- [ ] **Doctrine:** the owner approves the lessons and the activity content.
- [ ] After publishing: a device with v245 updates by itself.
