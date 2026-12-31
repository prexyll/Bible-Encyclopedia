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

## Boundaries: what was checked, and what was not (2026-12-31)
Checked against the King James text of Joshua 13–21 and against **one** published tribal map, "The Division of the 12
Tribes" (Bible map 3, churchofjesuschrist.org), used only for comparison. **No scholarly atlas was checked**
(for example Aharoni, *The Land of the Bible*, or Kallai, *Historical Geography of the Bible*): those works, and the
usual online reference sites, could not be reached from the working session. That cross-check is still to be done.

The general layout agrees with that map: the order of the tribes, Simeon inside Judah, Dan first on the coast and then
north of Naphtali, Zebulun away from the sea and the lake, East Manasseh north of Gad. Where they differ:

| Point | This map | The map compared | Why this map was left so |
|---|---|---|---|
| Ephraim and the sea | reaches the coast | Manasseh holds the coast to Joppa | Joshua 16:8; 17:9-10 bring the line "at the sea" |
| Simeon | a small area around Beer-sheba | a larger area, further south and west | Joshua gives Simeon towns only (19:1-9) |
| East and south-east edges | dotted estimates | somewhat different estimates | Joshua gives no full line there |

**All borders are uncertain.** Least certain (dotted): Issachar, Simeon, Dan, Asher and Naphtali in the far north, and
the eastern edges of Manasseh, Gad and Reuben. Drawn from Joshua's own descriptions but still estimated on the ground
(dashed): Judah, the line of Benjamin, Ephraim and Manasseh, parts of Zebulun, Reuben and Gad.

Also to be judged:
1. Dan's line with Ephraim and Judah: several towns lie on two borders (Joshua 15, 16 and 19).
2. Beth-shean and Megiddo stand by Issachar's land but were held by Manasseh (Joshua 17:11).
3. Heshbon is counted to Reuben (13:17) and given to the Levites out of Gad (21:39). Both are Joshua's words.
4. The small land between Asher, Zebulun and Manasseh is now Manasseh's (Joshua 17:10, "met together in Asher").
5. Tagalog and Cebuano wording: needs a native reader. It is all in `content-review/twelve-tribes/tribes.json`.

## How names and marks are placed
No name may stand on another name, a town or mountain mark, a pointer line or Dan's arrow; a mark is drawn only when
its name is (zoom in for the rest). `tests/tribes-map-browser.mjs` measures this on six screen sizes in three
languages, zoomed, full screen and on paper. A border or the Jordan may still pass behind a name where a land is too
small for it, above all on phones. A4 and A3 are one sheet; the smallest names on A4 are 7 to 7.7 pt.

## Not done
- The slides and the Teaching Library give the words in English only (the map on the screen and on paper follows the
  language).
- Print Studio's own labels are in English.
- The Bible reader does not link from Joshua 13–21 to the map, and the two older map events (cities of refuge, the
  Danites) do not link back.
- Not tried on a real phone, a real printer or a projector.

## Where it lives
Words and points: `content-review/twelve-tribes/tribes.json` → `python tools/fot_tribes.py generate` and `build`
(schema v58, new tables only) → `data/tribes.js`. View: `js/tribes.js`. Tests: `tests/tribes-map-browser.mjs`,
`tests/test_fot_tribes.py`.
