# v267: final test report

2027-01-02, branch `claude/v267-admin-hymnal`. Full tests on commit `9d440925`, in a clean copy of the repository, on one Linux computer
with Chromium. Later commits change only documents and the starter of the practice panel; the panel tests were run again after that.
Nothing is merged or published.

## Results
| Test | Result |
|---|---|
| Full regression (`full`) | **100 of 100 passed**, 45 min 16 s |
| Low-end devices and slow internet (`lowend`) | 2 of 2 passed, 1 min 9 s |
| Stress (`stress`) | 2 of 2 passed, 3 min 33 s |
| Panel tests again after the last change (`targeted admin`) | 6 of 6 passed, 6 min 7 s |
| Automatic updates from v266, and from older releases | Passed, in the full regression |
| Start size | **300 KB** of 340 KB (front page, the largest), every request counted |
| The steps of [REVIEW-LOCALLY.md](REVIEW-LOCALLY.md), parts 2 and 3, done in a fresh copy | All worked, with made-up hymns |

## What you asked for
| Part | Checked by | Result |
|---|---|---|
| Administrator panel: sign-in, lock after wrong passwords, settings | `test_fot_admin`, `test_fot_admin_security` | Pass |
| One master lesson editor, 16 kinds of lesson | `admin-lessons-browser`, `admin-kinds-browser` | Pass |
| Saving straight in SQLite, earlier versions, put back | `test_fot_lesson_editor`, `admin-lessons-browser` | Pass |
| The same words in Reading, Teaching, Presentation, Mobile and Print | `admin-lessons-browser`, `admin-kinds-browser` | Pass |
| Live preview and drafts before Save and Publish | `admin-lessons-browser` | Pass |
| Presentation Editor and schedule | `security-browser`, `projector-text-browser`, `fot-my-songs-browser` | Pass |
| Hymnal Editor, My Songs, paste a whole song, doubles | `fot-my-songs-browser`, `fot-hymn-sheet-browser`, `fot-session-import-browser` | Pass |
| Locked Cebuano hymnal inside the app | `admin-hymnal-browser`, `fot-hymnal-hosted-browser` | Pass with made-up hymns. **The real one waits for your setup** |
| A password for one installation only | `admin-hymnal-browser`, `fot-hymnal-browser`, `fot-hymn-online-unlock` | Pass |
| Permanent: after a restart, an update and offline | `fot-hymnal-browser`, `update-browser` | Pass |
| Activation Manager: give, search, reissue, revoke, history | `admin-hymnal-browser` | Pass |
| Security | [SECURITY.md](SECURITY.md) | Pass, with the limits listed there |

## Failures on the way, and what was done
No test was loosened or skipped.
| Run | Failed | Cause | Correction |
|---|---|---|---|
| First full run: 98 of 100 | unit tests; `projector-text-browser` | Two lists of approved files did not name the files changed for v267. One new browser test could hide a failed action. The projector test: see the next line | The v267 changes are listed by name, all else stays frozen. The browser test fails on that now |
| Second full run: 99 of 100 | `projector-text-browser` | The test compared the marks of bold words with the words shown. The app was right | The test reads the words, and now also checks that bold words are shown as bold |
| Measurements | No test failed, but the first visit on a weak signal took 6.7 s instead of 2.7 s | The security policy made Chrome ask for the scripts one by one | Scripts placed in the head with `defer`. New check in `network-lowend`; it fails on the old page |
| Trying the owner's instructions | The practice panel did not start with a short folder name | The starter worked only with a whole path | Corrected. The panel tests now start it the same way; they fail without the correction |

## Speed (all figures in [SPEED.md](../../SPEED.md))
| | v266 | v267 |
|---|---|---|
| First visit, weak signal | 2.7 s | 2.7 s |
| First visit, very slow line | 7.7 s | 8.2 s |
| Start, processor 4× / 6× slower | 0.89 / 1.17 s | 0.85 / 1.16 s |
| Large update, very slow line | 14.6 s, 370 KB | 14.4 s, 371 KB |
| Memory after a tour | 18 MB | 18 MB |

The real v266 to v267 update changes 42 files, about 243 KB compressed (worked out from the files).

## Not tested
- A real Windows computer, iPhone, Android phone or projector.
- Your own SQLite master, and your real hymnal file in the panel. Practice copies of the same form were used.
- Publishing to the real GitHub from the panel. A practice “GitHub” on the disk was used.
- Firefox and Safari. All browser tests use Chromium.
