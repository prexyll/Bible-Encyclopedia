# Unseen world timeline alignment (v197)

Branch `claude/fot-unseen-timeline`, built on v196. Not merged, not deployed.

## Fixed

| Problem | Fix |
| --- | --- |
| "Satan falls (undated)" was drawn from 4004 to 3851 BC. | It is now a dashed "No date given" box beside the row name. It does not move with the years. Its panel says "No date given". |
| "Serpent in Eden · accuser in Job" began in 3850 BC, only to leave room for the bar above. | It begins at 4004 BC, the same Eden start the angel bar already uses. |
| "Demons cast out by Jesus + apostles" began at AD 33, after Jesus' ministry. | It begins at the app's own date for the baptism of Jesus (AD 29). The "Evil spirits" bar ends there. |
| With Cross AD 30 chosen, Unseen world bars still changed at AD 33. | They follow the choice (the baptism follows too, AD 26). |
| On phones, long names covered the bar beside them. | Each name now starts after the name already drawn on its line. |
| In the full view, some future names were cut off at the right edge. | A name near the end of the chart starts early enough to stay inside it. |

No event, name or Scripture reference was removed. No new date was made up.

## Measured (210 views: 5 screen sizes, both scales, several zooms and positions)

| | Before | After |
| --- | --- | --- |
| Overlapping boxes | 11 | 0 |
| Names cut off in the full view | 15 | 0 |

When zoomed in, a name can still run past the screen edge until you move the timeline, as other rows do.

All 192 tests pass. The five themes were checked on desktop and phone. Zoom, move, reset, Even eras, True years and the Cross choice were checked on desktop. Screens were checked in desktop Chrome with emulated phone sizes, not on a real phone.

## For the owner to decide (not changed)

- "Fallen angels · demons behind idols" still begins at 4004 BC. The Bible gives no date for the fall of angels.
- In the light themes the pale angel colour marks are faint, and the white "War in heaven" mark is hard to see.

## Screenshots

`compare-*.png` show before and after. `themes-desktop.png` and `themes-phone.png` show the five themes.
