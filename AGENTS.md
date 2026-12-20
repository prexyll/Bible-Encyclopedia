# AGENTS.md — Bible Encyclopedia

Owner: Prexyll. Read PLAN.md before working.

## Rules
- Use clear, simple, direct English with the owner.
- Timeline: BC left, AD right, no year 0, Cross AD 33 center.
  Jesus born about 4 BC (show 6-4 BC range); AD 30 labelled
  as the other debated death-date candidate.
- Honesty labels everywhere: date exact/about/disputed;
  prophecy interpretation view (historicist/futurist/
  preterist/idealist) and agreed/debated. No date-setting
  for future Revelation events.
- ONE Bible row (owner, 2026-12-20): story parts on top, then Bible
  events and the 66 books together. Each book = bar over the years
  its story tells about + pen (✎) at its approx. WRITTEN date, dotted
  line when written later. All 66 books clickable.
- Rows (owner, 2026-12-20): one Nations row (all empires packed),
  one Israel row (periods on top of Jewish events), one Church row
  (church events + ✎ writers + † martyrs; Baptist trail checkbox
  lights trail events gold; no event twice), one Unseen world row.
- Every prophecy step has a timeline link (last column of
  db/prophecies.txt): fulfil / part / shadow / age / given / lesson.
  Antiochus = shadow only; Antichrist = fulfilment. Owner checks
  PROPHECY_LINKS.md (built by tools/build-data.py).
- Data: public-domain / CC-BY sources only, with credits.
  Never copy paid translations or paid dictionary text.
  Do not copy Adams chart artwork/text; build our own.
- Visual proof before claiming a design fix works:
  render/screenshot and inspect, show the owner.
- Work on a review branch; never merge to main before the
  owner tests and explicitly approves.
- GitHub calls sequentially; stop and report on rate limit.

- Lesson source: owner lesson folder is the base; biblical/history teaching ONLY from Fundamental Baptist sources, labelled as that view. Never put private lesson-folder links in the repo.

- Must open by double-click (file://): load data with script tags, never fetch().
- Edit db/history.csv and db/prophecies.txt, then run tools/build-data.py. Do not edit data/history.js by hand.
- Each prophecy step needs one drawing part in js/scenes.js. Run the tests in README.md.
- Check portrait phone, landscape phone and computer sizes after any layout change.

- After any change to js, css or data, raise the version in both `index.html` (`?v=`) and `sw.js` (`be-v`). A test checks they match.
