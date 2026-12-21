# FOT Phase 8B — timekeeping calculators (v139 review)
 
The owner approved Phase 8 and v137 typography. This increment adds a lazy, local calculation route without changing the 19 SQLite-generated lessons, schema-v3 master, canonical Bible, dictionary, hymnals or the existing Calendar engine. Calendar → Biblical Timekeeping Calculators; related links appear in the Calendar lesson pages.

- Gregorian/Julian conversion: explicit proleptic calendar choice, date validation, weekday and integer Julian day number. No adoption-date assumption; 4 October 1582 Julian = 14 October 1582 Gregorian, followed the next day by 15 October Gregorian in the reform jurisdiction.
- Hebrew conversion: reuse the existing fixed Hebrew calendar engine, restricted to Gregorian 1900–2100 in the new tool. Supports leap-month selection and rejects nonexistent dates. This is not an observational biblical-era reconstruction. Civil dates shown correspond to daylight; the Hebrew date begins the preceding evening.
- Hours/watches: user enters sunrise and sunset. Equal divisions of daylight into 12 parts and night into 3 or 4 watches. Select a numbered Jewish daylight hour to show the approximate modern AM/PM time (end of its interval), with the 9th hour defaulting to 3 PM for 06:00–18:00 daylight. Assume next sunrise same clock time, round display to nearest minute. Mark 13:35 and the Phase 8 lessons explain the distinction, not exact ancient times.
- BC/AD: year-number differences and signed year offsets without year zero. Not exact elapsed dates.
- Duration: exact day/week arithmetic; 30-day model month and 360-day model year explicitly artificial assumptions. No prophetic date-setting.
- Feast table: existing calendar's fixed-date conventions, with later observances identified; no claim that a modern calculation determines Firstfruits/Weeks in all traditions.

Sources for verification and assumptions (links only, no copied lesson text):
- US Naval Observatory: https://aa.usno.navy.mil/data/JulianDate
- US Naval Observatory: https://aa.usno.navy.mil/data/jewish_observances
- NASA calendar notation: https://eclipse.gsfc.nasa.gov/SEhelp/calendar.html
- Jewish Encyclopedia, Calendar: https://www.jewishencyclopedia.com/articles/3921
- KJV links to SQLite lessons 13–19 remain the teaching authority.

## Review 
Run `node --test tests/*.test.mjs`, then open index.html; Calendar → Biblical Timekeeping Calculators. Check 4 October 1582 Julian, 15 Nisan 5784, 1 BC + 1 year, 06:00–18:00 and 05:00–19:00, and 1,260 days. Test all tabs on a phone and desktop. Optional Playwright browser checks: `node tests/calendar-tools-browser.mjs` (Playwright and its Chromium browser must be installed). Export existing schema-v3 master to a **new** folder with `tools/fot_master.py export`, then repeat the same checks; the tracked JS/CSS shell is automatically copied. No database migration required for this pure calculation feature. Do not merge until owner verifies.
