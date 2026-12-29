# Joining the curriculum and the pictures

**Done on 2026-12-29 with the owner's approval, for testing only:** `claude/ministry-final-integration`, v250 ([COMBINED-REPORT.md](COMBINED-REPORT.md)).
Nothing was merged into `main`. There is one procedure. It is the artwork session's
(`graphics-production/INTEGRATION-HANDOVER.md` on its branch); this page adds what the curriculum session checked and changed for it.

| | Branch | Tried with |
| --- | --- | --- |
| Curriculum | `claude/ministry-safeguarding-review` | the commit that holds this page |
| Pictures | `claude/ministry-artwork-integration` | `84d3c5cd`; joined again without conflict with `968e1c51` |

Both sessions settled the shared files separately, without seeing each other's work. **The results were the same, byte for byte.**

## The files both sessions changed
Git cannot join eight of them by itself. Seven were named in the earlier report; `ministry/classroom.js` came later.

| File | From the curriculum | From the pictures | How they are joined |
| --- | --- | --- | --- |
| `ministry/games.js` | Fair choices, whole turns, no repeats, a clock for each question | Picture cards in Matching (ages 3–6) | Curriculum file, plus `face`, `pictureCards` and the new `match` |
| `ministry/games-more.js` | Quiz board, bingo and word search turns, least content | Picture bingo | Curriculum file, plus `face` and picture bingo; `api.pass()` stays after a bingo mark |
| `ministry/classroom.js` | Slides that never scroll | The same, and text, picture or both | **Pictures file.** It does all the curriculum's did. The curriculum's slide test passes on it |
| `ministry/pack.js` | Packs by age and language that go on after a stop | One comment | Curriculum file |
| `tools/fot_children.py` | What is approved for the public | Later artwork steps, lists for each language | Both parts |
| `tests/test-areas.mjs` | Its tests | Its tests | Both lists |
| `ministry/pack.json`, `offline-manifest.json` | | | Never joined by hand: made again |

Git joins these by itself, and each was read afterwards: `ministry/view.js`, `sw.js`, `tools/build-offline.mjs`, `tools/fot_master.py`,
`tools/release_tree.py`, `tests/children-pack-browser.mjs`, `tests/test_fot_children.py`, `INTEGRATION.md`.

The KJV corrections stand in `tools/fot_bugna_v52.sql`, not in a new file, so that `tools/fot_updates.py` needs no joining. The artwork
is step v53, after it.

## Steps, after the owner's yes
1. Both sessions stop. Note the last commit of each. If one of the eight files changed after the commits above, read that change first.
2. Get the newest state of both by name (a plain `git fetch` can leave an old copy), then make a **new** review branch from the
   pictures branch. Do not use either session's own branch.
```bash
git fetch origin +claude/ministry-artwork-integration:refs/remotes/origin/claude/ministry-artwork-integration +claude/ministry-safeguarding-review:refs/remotes/origin/claude/ministry-safeguarding-review
```
```bash
git switch -c claude/ministry-combined-review origin/claude/ministry-artwork-integration
```
```bash
sh docs/children-youth-ministry/graphics-production/integration-handover/combine.sh
```
3. It must end with "Files still in conflict (must be none):" and nothing after it. If the patch does not fit, stop: settle that file
   by the table above.
4. Prove that nothing was lost. The first command must print 1005; the second prints no line.
```bash
ls ministry/data | grep -cE '^(LE|BA|RT)-[A-Z][0-9]+\.(en|tl|ceb)\.js$'
```
```bash
git diff --stat origin/claude/ministry-safeguarding-review -- content-review/children-youth data ministry/pack.js tools/public_release.py
```
5. Give it a new version number, higher than both (v249 and v247), in the places named in AGENTS.md. Then `node tools/build-offline.mjs`.
6. Run `full`, `lowend`, `stress`, then `python3 tools/public_release.py` into a new folder.
7. The owner tests it: [LOCAL-TESTING.md](LOCAL-TESTING.md). Merging and publishing are separate decisions, after that.

If something goes wrong, delete the new branch. Both sessions' branches are as they were.

## Tried here on the joined files
| Test | Result |
| --- | --- |
| Full regression | 69 of 70 passed, 32 min 54 s. The one that failed was a rule about how tests are written, broken by the new stress test. Repaired and run again: 288 of 288 |
| Slow devices, slow internet and both stress tests | 4 of 4 passed |
| Ministry stress test | Passed: 39 lessons with a picture, 1,427 offline files whole |
| Public package, as if all English lessons were approved | 206 approved pictures, nothing else |
| Update of a stand-in SQLite master to v53 | READY ([DATABASE-UPDATE.md](DATABASE-UPDATE.md)) |
