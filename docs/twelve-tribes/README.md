# Twelve tribes territorial map (v263, for review)

Branch `claude/nifty-shannon-b6sl4j`. **Not merged and not published.** The audit before it: AUDIT.md.

## What it is
Page `#/map/tribes` (Bible map → "12 tribes"): "The Division of the Promised Land — Twelve Tribes of Israel",
Joshua 13–21, drawn by the app as SVG on its own coastlines, rivers, lakes and heights. Original work; no other map's
artwork was used (the supplied reference image never arrived).

- Twelve territories; Manasseh east and west; Simeon inside Judah; Dan's first land and, hatched and switchable, its
  later home in the north.
- Choosing a tribe (tap or list) gives: where Joshua gives it, a short account, towns named, the Levite cities
  (48 in all), and lessons that use those verses.
- Why Levi had no territory, and why Joseph appears as Ephraim and Manasseh.
- English, Tagalog, Cebuano; zoom, drag, full screen; Print Studio (A4, A3, poster); phone slides and Teaching
  Library; a button in the "Into the promised land" part of the Timeline.
- Loaded only when opened: about 14 KB compressed besides the map files the app already has.

## Please check (biblical and visual accuracy)
1. **Every border is a reconstruction.** Points were placed from the places Joshua names, at the usual or likely sites.
   Where Joshua gives only towns (Issachar, Simeon, Dan, the far north and the eastern edges) the line is dotted.
   No line was checked against a scholarly atlas.
2. Dan's line with Ephraim and Judah: several towns lie on two borders (Joshua 15, 16 and 19).
3. Beth-shean and Megiddo stand by Issachar's land but were held by Manasseh (Joshua 17:11).
4. Heshbon is counted to Reuben (13:17) and given to the Levites out of Gad (21:39). Both are Joshua's words.
5. Tagalog and Cebuano wording: needs a native reader. It is all in `content-review/twelve-tribes/tribes.json`.

## Not done
- The slides and the Teaching Library give the words in English only (the map on the screen and on paper follows the
  language).
- The Bible reader does not link from Joshua 13–21 to the map, and the two older map events (cities of refuge, the
  Danites) do not link back.
- Not tried on a real phone, a real printer or a projector.

## Where it lives
Words and points: `content-review/twelve-tribes/tribes.json` → `python tools/fot_tribes.py generate` and `build`
(schema v58, new tables only) → `data/tribes.js`. View: `js/tribes.js`. Tests: `tests/tribes-map-browser.mjs`,
`tests/test_fot_tribes.py`.
