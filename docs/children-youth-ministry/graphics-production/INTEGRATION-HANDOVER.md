# Putting the pictures and the curriculum together

2026-12-29. Prepared only. **No combined branch was made or pushed.** The next stage is a separate review branch for testing.

| | Branch | Commit used |
| --- | --- | --- |
| Pictures | `claude/ministry-artwork-integration` | `e86513b` and later |
| Curriculum | `claude/ministry-safeguarding-review` | `1fca570` |

The curriculum session is still working. Use its newest commit, and look again at the files below if it changed them.

## How
In a new review branch made from the pictures branch, with nothing uncommitted:

```bash
sh docs/children-youth-ministry/graphics-production/integration-handover/combine.sh
```

It commits and pushes nothing. It takes the curriculum's own file first and adds only what the pictures need (`combine.patch`), then makes
the generated files again. It was run twice in separate folders, with the same result.

## The files changed on both sides
| File | Kept from the curriculum | Kept from the pictures |
| --- | --- | --- |
| `ministry/classroom.js` | Slides for the Presentation Control Center, all else | "Show to the class": both sessions had repaired it. The pictures version is used because it also has text / picture / both. The curriculum's own test passes on it |
| `ministry/games.js`, `games-more.js` | All quiz and game corrections, scores and turns | Picture cards for ages 3–6, marks on bingo pictures |
| `ministry/pack.js` | The whole file: downloads by age and language that can go on after a stop | Nothing needed |
| `tools/build-offline.mjs` | Parts by age and language, compressed sizes | The parts `art` and `coloring` (joins by itself) |
| `tools/fot_children.py` | Approval list for the public package, still empty | Picture lists for each language, later artwork steps |
| `tests/test-areas.mjs` | Its tests | Its tests |
| `ministry/pack.json`, `offline-manifest.json` | Made again | Made again |

Twelve more files changed on both sides join by themselves. Lessons, quizzes, translations, Bible text, `public_release.py` and
`pack.js` are the same as on the curriculum branch, byte for byte.

## Tested on the combination (in a separate folder)
| Check | Result |
| --- | --- |
| JavaScript unit tests | Pass, 288 of 288 |
| Python and database tests | All pass except the public package (below) |
| 10 ministry, menu and artwork browser tests, from both sessions | Pass, 10 of 10 |
| `public-release-browser` and `test_fot_public_release` | **Fail, expected** (below) |
| Start of the app | 339 KB of 340 KB |

Not run on the combination: full regression, old devices, stress, automatic updates. They belong to the next stage.

## Still to do in the next stage
1. **The public package tool must learn the picture files.** `tools/public_release.py` knows `art.js`. The pictures are now in
   `art.<language>.js`, `cards.<language>.js` and `coloring.<language>.js`. Until then it stops and makes no package, so nothing can leak.
   The file belongs to the curriculum session, which is already working on this. Not changed here.
2. **Version number.** The pictures branch has v249, the curriculum v247. Give the combination a new number (v250 or higher) in the
   places named in AGENTS.md, then run `node tools/build-offline.mjs`.
3. **Database.** The order is v52 (curriculum), then v53 (pictures). Only on a copy of the owner's database.
4. Run `full`, `lowend`, `stress` and `targeted updates`, and make the public package once with nothing approved.
