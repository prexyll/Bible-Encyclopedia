# Background library

2026-12-29. **The 47 places and the 5 kinds of light are approved by the owner. No lesson picture uses them yet, so they are in no download.** List: `backgrounds.csv`. Sheets: `sheets/backgrounds-1.jpg`, `backgrounds-2.jpg`
(all places) and `lights-for-approval.jpg`, `lamplight-for-approval.jpg` (light layers). Drawn by `engine/places.py`, exported by `engine/backgrounds.py`.

| | Before | New library |
| --- | --- | --- |
| Places | 10 (20 files) | **47** (46 different places; the Bethlehem stable also at night) |
| Size | 1,327,822 bytes | **1,537,105 bytes** with the light layers |
| Average for a place | 132,782 bytes | **32,393 bytes** (15 to 61 KB) |
| Light layers | none | morning, sunset, night and rain: one file each. Lamplight: one file for each of 11 rooms, because their windows are in different places. 15 files, 14,623 bytes together |
| More views from the light layers | none | **125** |

The 125 are the same places in another light, not new drawings.

**A light layer always lies behind the people**, so that faces stay clear (owner, 2026-12-29). A test keeps it so. Lamplight makes the windows
and doorways dark and the room warm; it also takes away the sunbeams painted on the floor.

## Size limits (kept by `backgrounds.py` and `tests/test_fot_art_production.py`)
- One place: at most 65,000 bytes. All places and light layers: at most 2,000,000 bytes.
- Start of the app: **0 bytes** more. Nothing in the start files names the library.

## Why one WebP for each place
| | SVG in the browser | WebP |
| --- | --- | --- |
| Compressed size (6 places measured) | 13 to 575 KB | 18 to 60 KB |
| Time to draw, processor 4x slower (4 places) | 122 to 914 ms | 57 to 79 ms |

One file of 1280 x 853 is used by the lesson page and the projector; two copies would cost about twice as much. AVIF
is smaller, but older devices cannot show it. The light layers are SVG gradients without filters.

## Measured in Chromium, processor 6x slower
| Screen | Time to show a place, with or without a light layer |
| --- | --- |
| Projector 1920 x 1080 | 27 to 66 ms |
| Phone 360 x 740 | 35 to 53 ms |
| Phone on its side 740 x 360 | 25 to 60 ms |

- JavaScript memory: 1.5 MB on the test page. One decoded place needs about 4.4 MB of picture memory (1280 x 853 x 4).
- Offline: after one visit all 52 files of the first version opened and were drawn with the server stopped, through the app's own `sw.js`.
- **Not tested:** a real old phone, a real projector, and the "Save pictures" button with these files. That button takes
  only pictures that an approved scene uses, so it can be tested after approval.

## To use a place
A scene lists its layers from the bottom: place, light layer if wanted, then people. `ministry/view.js` already draws
this; no code change is needed.
