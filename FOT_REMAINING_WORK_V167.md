# Remaining work - v167 test and change record (2026-12-22)

## The 11 older failing JavaScript tests
| Test | Cause | Correction |
|---|---|---|
| Approved v87 modules; v99 data | Later approved files were not in the exact list; owner commit 3c8468d added one Daniel link | Files listed one by one; only that exact link is allowed |
| Frozen Hymnal/Presentation/content | v166 had added a line to `js/bible.js`, and two parts to the slide builder | `js/bible.js` restored to the approved bytes; only the exact two slide-builder additions are allowed |
| Calendar tools, BC/AD, Bible History, Church History, Daniel offline | Tests expected versions 155 and 159 | Tests now require the one version used by the offline cache; Daniel also requires that every file shares it |
| Daniel eleven sections | The test expected words in a different order from the KJV | Requires the exact words of Daniel 9:26 |
| Lesson renderer parity | Owner commit eacf9ae shows the version on About | Requires that exact line; all other bytes must match |
| Study menu | Gospel Sharing had been added | 14 entries, with Gospel Sharing and without comparative studies |

## Browser tests corrected
- Control Center editor: the test expected a menu link that is hidden on screens below 1460 pixels. It now tests both ways. Presentation was missing from More and was added.
- Reading mode: owner commit 5c157da made the reference panel full screen. The test now requires that.
- Calendar tools and Live window: the tests did not wait for the page. The same failure occurred on v166.

## Known limits
- `tests/browser.mjs` and `tests/mobile-compat.mjs` compare fonts and header with v87 and v99. They fail in the same way on v166, because the owner approved a new font in v137 and later header changes.
- A real second monitor cannot be tested here. A separate Live window and its full-screen mode were tested.
- The Control Center lesson list has the 102 short lessons only. Theology, comparative, Daniel and Gospel studies are presented from their own pages.
