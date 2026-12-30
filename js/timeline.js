// The history line. Positions are computed in pixels at each zoom, so text never stretches.
const TL = { scale: 'era', k: 0, x: 0, sel: null, year: null }; // k = px per unit, x = unit at the left edge
// After the 1,000 years the picture line has three steps of its own, before Eternity (Revelation 20:7-15).
// Like every future part, a place is only an order: the Bible gives no dates, so Eternity's placeholder years move along.
// A streak of fire coming down from heaven: thin above, broad where it falls.
const fall = (x, y) => Art.path(`M${x},${y} C${x - 3},${y + 70} ${x - 24},${y + 130} ${x - 20},${y + 172} C${x - 14},${y + 204} ${x + 22},${y + 202} ${x + 22},${y + 170} C${x + 20},${y + 130} ${x + 4},${y + 70} ${x},${y}Z`, Art.C.fire) +
  Art.path(`M${x + 1},${y + 92} C${x - 8},${y + 140} ${x - 9},${y + 158} ${x - 8},${y + 172} C${x - 4},${y + 188} ${x + 12},${y + 188} ${x + 12},${y + 170} C${x + 11},${y + 150} ${x + 4},${y + 128} ${x + 1},${y + 92}Z`, '#f7de8f');
const STEPS = [
  { t: 'Satan Released', key: 'Satan', chip: 'Satan Released', verses: '20:7', act: 'ke:0', bg: '#4d2f33', art: () => Art.sky('storm') + Art.ground(330, '#6b4f3a', '#45322a') + Art.ell(400, 390, 240, 74, '#120b09') + Art.monster(400, 372, 1.15, { c: '#b5322a', d: '#7a1f1b', heads: 7 }) +
      Art.fires(232, 432, 336, 9, 1.15) + Art.G(0, 0, 1.8, Art.chain(40, 244, 112, 204, 6) + Art.chain(332, 204, 404, 244, 6)) },
  { t: 'Final Gog and Magog Rebellion', key: 'Gog and Magog', chip: 'Gog and Magog', verses: '20:8-9', act: 'ke:1', bg: '#4d2f33', art: () => Art.sky('storm') + Art.ground(300, '#8a8a55', '#5f6238') + Art.glow(400, 230, 170) + Art.city(400, 320, 1.15) +
      Art.army(30, 330, 220, 7, .85, { robe: '#3c2b26' }) + Art.army(550, 330, 220, 7, .85, { robe: '#3c2b26' }) + Art.army(60, 390, 190, 5, .95, { robe: '#2b2926' }) + Art.army(550, 390, 190, 5, .95, { robe: '#2b2926' }) +
      Art.rep(8, i => fall((i < 4 ? 92 + i * 56 : 524 + (i - 4) * 56), 6 + (i % 2) * 30)) + Art.fires(40, 276, 210, 6, 1.2) + Art.fires(550, 276, 210, 6, 1.2) },
  { t: 'Great White Throne', key: 'Throne', chip: 'White Throne', verses: '20:11-15', act: 'rv:7', bg: '#1d2740', art: () => SCENES.whitethrone() },
];
const T0 = -4003, STEP_YEARS = 18;
const SEGS = (() => {
  const last = PHASES.at(-1), at = last[1], room = STEPS.length * STEP_YEARS;
  last[1] += room; last[2] += room;
  return [...PHASES.slice(0, -1), ...STEPS.map((s, i) => [s.t, at + i * STEP_YEARS, at + (i + 1) * STEP_YEARS, s]), last];
})();
// The Cross ends the era of Jesus and begins the era of the Church, in AD 33 or AD 30.
const crossEdge = () => { PHASES[5][2] = PHASES[6][1] = crossYear(); };
crossEdge();
const STEP1 = PHASES.length - 1; // where the three steps begin in SEGS
const stepMid = i => (SEGS[STEP1 + i][1] + SEGS[STEP1 + i][2]) / 2;
// These two prophecies are fulfilled in a step of their own, not somewhere inside the Millennium or Eternity.
const OWN_STEP = { gog: 1, whitethrone: 2 }, LAST_STEP = { seed: 1, timeend: 2 }; // Revelation 20:10 and 20:12 stand before Eternity
PROPHECIES.forEach(q => { if (q.id in OWN_STEP) q.steps.forEach(s => s.at.forEach(a => { if (a.f != null) a.step = OWN_STEP[q.id]; })); else if (q.id in LAST_STEP) q.steps.forEach(s => s.at.forEach(a => { if (a.f === 4) a.step = LAST_STEP[q.id]; })); });
const T1 = SEGS.at(-1)[2], SPAN = T1 - T0;
const ERA_KEYS = ['Creation', 'Exodus', 'Kings', 'Exile', 'Silence', 'Jesus', 'Church', 'Canon', 'Dark Ages', 'Reformation', 'Rapture', 'Tribulation', 'Armageddon', 'Millennium', 'Eternity'];
const LAYERS = { disp: 'Dispensations', arcs: 'Prophecy', bible: 'Bible', people: 'Prophets', kings: 'Kings', nations: 'Nations', jewish: 'Israel', church: 'Church', baptist: 'Baptist trail', canon: 'Our Bible', world: 'World', spirit: 'Unseen world', ev: 'Events', bk: 'Bible Books' };
// Four switches by kind; the other switches are rows. An entry shows when its kind and its row are both on.
const TL_KINDS = { ev: 'ev', bk: 'book', people: 'people', kings: 'kings' }, TL_NEEDS = { bk: 'bible', canon: 'ev', world: 'ev', baptist: 'ev' };
// The rows a new reader starts with, and that Reset goes back to. The others are one tap away under Layers.
const FIRST_LAYERS = ['arcs', 'bible', 'people', 'kings', 'jewish', 'church', 'ev', 'bk'], FIRST_OFF = Object.keys(LAYERS).filter(k => !FIRST_LAYERS.includes(k));
// One small picture for each kind of thing, 12 by 12. The legend explains them (js/guide.js).
const TL_ICON = {
  ev: 'M2,0h1.6v12h-1.6zM4.4,.8h7l-2.2,2.7 2.2,2.7h-7z',
  people: 'M0,12V2.8C0,.3 3.8,.3 3.8,2.8v.9H2.5v-.9c0-.8-1.2-.8-1.2,0V12zM7.9,.6a2.2,2.2 0 1 0 .01,0zM3.8,12c0-4.4 1.4-6.3 4.1-6.3s4.1,1.9 4.1,6.3z',
  book: 'M0,1.6c2.4-.8 4.2-.6 5.5,.5v9c-1.3-1-3.1-1.2-5.5-.5zM12,1.6c-2.4-.8-4.2-.6-5.5,.5v9c1.3-1 3.1-1.2 5.5-.5z',
  kings: 'M0,2.4l3,2.8 3-4.6 3,4.6 3-2.8-1.3,6.6h-9.4zM1.3,10h9.4v1.7h-9.4z',
};
const ICON = 15; // the room one takes in front of a name
const tlIcon = (kind, x, y) => `<path class="ti" transform="translate(${x} ${y})" d="${TL_ICON[kind]}"/>`;
const LCOL = { bible: '#e0bd58', jewish: '#7fb3d0', church: '#f0e3a0', father: '#c9a4dc', martyr: '#e08a7c', baptist: '#f2a65a', canon: '#b6cf86', world: '#c9bda8', books: '#f6efdb' };
const GCOL = { messiah: 'var(--pr-messiah)', nations: 'var(--pr-nations)', daniel: 'var(--pr-daniel)', church: 'var(--pr-church)', revelation: 'var(--pr-revelation)', end: 'var(--pr-end)' };
const toU = (y, s = TL.scale) => {
  if (s === 'true') return y - T0;
  const w = SPAN / SEGS.length; let i = SEGS.findIndex(p => y < p[2]); if (i < 0) i = SEGS.length - 1;
  return (i + (y - SEGS[i][1]) / (SEGS[i][2] - SEGS[i][1])) * w;
};
const toY = (u, s = TL.scale) => {
  if (s === 'true') return u + T0;
  const w = SPAN / SEGS.length, i = Math.max(0, Math.min(SEGS.length - 1, Math.floor(u / w)));
  return SEGS[i][1] + (u / w - i) * (SEGS[i][2] - SEGS[i][1]);
};
// Round book dates are estimates, so 760 BC is shown as 760, not 761.
const bookYear = y => y <= 0 && y % 10 === 0 ? `${-y} BC` : fy(y);
const evYear = e => astro(histYear(e));
// A book stands on the years it tells about. When it was written is told only in its own popup.
const bookYears = i => BOOK_STORY[i].map(y => astro(storyYear(y)));
const UNDATED = [17, 28, 30]; // Job, Joel, Obadiah: the book names no king and no year
const bookSpan = i => { const [a, b] = bookYears(i), u = UNDATED.includes(i); return i === 17 ? ceb('No date given') : (u ? 'c. ' : '') + (a === b ? fy(a) : b <= 0 ? `${1 - a}–${1 - b} BC` : a > 0 ? `AD ${a}–${b}` : `${fy(a)} – ${fy(b)}`); };
// Dark or light letters, whichever is easier to read on a bar of this colour.
const inkOn = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const L = .2126 * r + .7152 * g + .0722 * b; return (L + .05) ** 2 > 1.05 * .0547 ? '#0f130a' : '#ffffff';
};
// Prophecies done in part: which future part finishes them (a place in ENDS), as their own steps say.
const STILL = { seed: 4, abraham: 3, sceptre: 3, feasts: 3, bones: 3, statue: 2, beasts: 2, ramgoat: 1, weeks: 1, kings: 1, pentecost: 1 }; // Daniel 8 and 11: Antiochus was only a shadow, the Antichrist is still to come
const crossed = y => y === 33 ? crossYear() : astro(y);
// Where a prophecy line starts, where it ends, and where the part still to come ends.
// Daniel's Seventy Weeks is counted to AD 33 and keeps that year. In the Tribulation a line ends at the first event of
// its own prophecy (TRIB), so the seals, the mark and the bowls end in their Bible order. That is an order, not a date.
const ownYear = (q, y) => q.id === 'weeks' ? astro(y) : crossed(y);
const futYear = (id, i) => { const f = PHASES[FUT + i], own = i === 1 && TRIB.find(e => e[3] === id); return own ? f[1] + (.02 + .96 * own[4] / 2520) * (f[2] - f[1]) : (f[1] + f[2]) / 2; };
const pEnds = q => { const i = STILL[q.id], j = ENDS.findIndex(e => e.pr.includes(q.id)); return { a: ownYear(q, q.given), b: q.done != null ? ownYear(q, q.done) : q.id in OWN_STEP ? stepMid(OWN_STEP[q.id]) : futYear(q.id, Math.max(0, j)), c: i == null ? null : q.id in LAST_STEP ? stepMid(LAST_STEP[q.id]) : futYear(q.id, i) }; };
const endName = y => y > 2026 ? ceb(SEGS.find(s => y < s[2])?.[3]?.t || ENDS[PHASES.findIndex(p => y < p[2]) - FUT].u) : fy(y);
const certain = { exact: 'Known year', about: 'About this year', disputed: 'Date disputed' };
// The unseen world. A bar with no years (null) is undated: it is never placed on the years.
// Bars that begin or end at the Cross or at the baptism of Jesus follow the Cross AD 33 / AD 30 choice.
const SPIRIT = ['angels', 'satan', 'demons'];
const streamYears = s => [s[1], s[2]].map(storyYear);

const ERA_BG = ['#7d9a8f', '#5b4a63', '#8fa79a', '#4d4560', '#1d2740', '#4a3f5c', '#1d2740', '#8fa79a', '#1d2740', '#8fa79a', '#5b4a63', '#4d2f33', '#5b4a63', '#8fa79a', '#d9c88a'];
const ERA_ART = (() => {
  const A = Art, sc = (sky, y, inner, g) => A.sky(sky) + A.ground(y, g?.[0], g?.[1]) + inner, r = [];
  r.push(() => sc('day', 380, A.sun(620, 110, 40) + A.tree(260, 420, 2.6, '#6b8741', { fruit: A.C.purple }) + A.palm(560, 420, 2)));
  r.push(() => sc('dusk', 370, A.mountain(400, 390, 420, 290, '#8b6f4c') + A.glow(400, 100, 90) + A.palm(680, 430, 1.6), ['#c7a765', '#9a7b45']));
  r.push(() => sc('day', 380, A.temple(400, 400, 2.2) + A.crown(400, 60, 1.2)));
  r.push(() => sc('dusk', 380, A.city(400, 400, 2.4, '#5d7fb0', '#44639a') + A.lion(130, 430, 1.1)));
  r.push(() => sc('night', 380, A.stars(50, 300, 9) + A.scroll(400, 250, 1.9)));
  r.push(() => sc('dusk', 380, A.rays(400, 190, 230) + A.glow(400, 190, 190) + A.mountain(400, 440, 620, 120, '#59633a') + A.cross(400, 340, 1.35)));
  r.push(() => sc('night', 400, [160, 320, 480, 640].map(x => A.lampstand(x, 420, 1.8)).join('')));
  r.push(() => sc('day', 400, A.book(400, 260, 3)));
  r.push(() => sc('night', 380, A.stars(50, 300, 4) + A.mountain(240, 400, 420, 260, '#48506a', 1) + A.mountain(560, 400, 420, 200, '#39425c', 1) + A.flame(400, 430, 1.6)));
  r.push(() => sc('day', 390, A.globe(400, 230, 150) + A.book(400, 340, 1.6)));
  for (const id of ['rapture', 'seals', 'coming', 'millennium', 'newjerusalem']) r.push(() => SCENES[id]());
  return r.map(f => { try { return f(); } catch { return ''; } });
})();

const endsOf = g => g.list.length > 1 ? `ends:${g.list.map(o => o.q.id)}` : '';
const dashRef = r => refName(parseRef(r)).replace('-', '–');
function viewTime(el) {
  const off = new Set(store.get('be-off2', NEW_HERE ? FIRST_OFF : [])); // saved choices stay as they are
  el.innerHTML = `<h1 class="sr">Timeline from Genesis to Revelation</h1>
  <div class="tlbar"><div class="crumbs" id="crumbs"></div>
    <div class="tools"><a class="btn main" href="#/story">${ceb('Bible story')}</a><a class="btn" href="#/prophecy">${t('prophecy')}</a><a class="btn" id="mapb" href="#/map">${ceb('Map')}</a><div class="seg" role="group" aria-label="Scale"><button data-scale="era">${ceb('Even eras')}</button><button data-scale="true">${ceb('True years')}</button></div>
    <div class="seg" role="group" aria-label="Year of the Cross"><button data-cross="33">${ceb('Cross AD 33')}</button><button data-cross="30">AD 30</button></div>
    <button class="btn" id="layb" aria-expanded="false" aria-controls="layers">${ceb('Layers')}</button><button class="btn" id="keyb" aria-label="${ceb('Timeline legend')}">${ceb('Legend')}</button>
    <div class="seg"><button id="zo" aria-label="Zoom out">−</button><button id="zi" aria-label="Zoom in">+</button></div><button class="btn" id="zr" title="Back to the starting view">${ceb('Reset')}</button></div>
    <div id="layers" hidden>${[Object.keys(TL_KINDS), Object.keys(LAYERS).filter(k => !TL_KINDS[k])].map((g, i) => `<div role="group" aria-label="${ceb(i ? 'Rows' : 'Show')}"><b>${ceb(i ? 'Rows' : 'Show')}</b>${g.map(k => `<label><input type="checkbox" value="${k}" ${off.has(k) ? '' : 'checked'}>${i ? '' : `<svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">${tlIcon(TL_KINDS[k], 0, 0)}</svg>`}${LAYERS[k]}</label>`).join('')}</div>`).join('')}</div></div>
  <div id="tlwrap"><div id="stage" tabindex="0" role="group" aria-label="Timeline. Arrow keys move, plus and minus zoom."><svg id="head"></svg><div id="rows"><svg id="chart"></svg></div></div><button class="side l" id="goL" aria-label="Move left">‹</button><button class="side r" id="goR" aria-label="Move right">›</button></div>
  <div id="hbar" tabindex="-1" aria-hidden="true"><div></div></div><svg id="mini" aria-hidden="true"></svg>`;
  const stage = $('#stage'), head = $('#head'), chart = $('#chart'), mini = $('#mini'), rows = $('#rows'), hbar = $('#hbar');
  let W = 0, G = 0, lay = null, layK = 0, raf = 0, anim = 0;
  const waits = new Set(); // delayed moves still to come; leaving the page cancels them
  const later = (fn, ms) => { const id = setTimeout(() => { waits.delete(id); fn(); }, ms); waits.add(id); };
  const minK = () => (W - G) / SPAN, maxK = () => TL.scale === 'true' ? 60 : 24;
  const startK = () => minK() * Math.max(1, SEGS.length * (W < 700 ? 120 : 190) / (W - G));
  const clamp = () => { TL.k = Math.max(minK(), Math.min(maxK(), TL.k)); TL.x = Math.max(0, Math.min(SPAN - (W - G) / TL.k, TL.x)); };
  const X = y => G + (toU(y) - TL.x) * TL.k;
  const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  function size() { const full = W && TL.k <= minK() * 1.02; W = rows.clientWidth; G = W < 700 ? 58 : 92; if (!TL.k) TL.k = startK(); else if (full) TL.k = minK(); lay = null; clamp(); draw(); }

  // Pack labels into rows; what does not fit becomes one "+n" chip.
  function pack(items, max) {
    const ends = [], extra = [], placed = [];
    for (const it of items.sort((a, b) => a.x - b.x)) {
      let r = ends.findIndex(e => e < it.x); if (r < 0 && ends.length < max) r = ends.length;
      if (r >= 0) { ends[r] = it.x + it.w + 5; placed.push({ ...it, r }); continue; }
      const c = extra.at(-1); if (c && it.x - c.x < 44) c.list.push(it); else extra.push({ x: it.x, list: [it] });
    }
    return { placed, extra, rows: ends.length };
  }
  const TW = s => s.length * 6.7 + 20;
  const who = () => laterReady(['timelinePeople']) && TimelinePeople; // prophets, servants of God, kings and rulers
  const far = L => L.y > rows.scrollTop + rows.clientHeight + 200 || L.y + L.h < rows.scrollTop - 200; // a row of people out of sight
  const wantWho = () => { if (chart.isConnected && !who() && !(off.has('people') && off.has('kings'))) loadLater(['timelinePeople']).then(() => { if (chart.isConnected) { lay = null; draw(); } }, () => {}); };
  const wrapName = (t, room) => t.split(' ').reduce((lines, w) => { const next = lines.length ? lines.at(-1) + ' ' + w : w; if (!lines.length || TW(next) > room) lines.push(w); else lines[lines.length - 1] = next; return lines; }, []);
  const tribTill = e => /^(Seal|Trumpet|Bowl) |^Covenant with|^The beast rules|^The mark|^Israel flees|^The Great Tribulation/.test(e[1]) ? 'e' : /^Two witnesses prophesy|^144,000/.test(e[1]) ? 'm' : '';
  function layout() {
    const k = TL.k, p = y => toU(y) * k, out = { lanes: [] }; let y = 8;
    const lane = (id, name, h, data) => { out.lanes.push({ id, name, y, h, ...data }); y += h + 8; };
    if (!off.has('disp')) { // seven dispensations; Innocence gets a small box because the Bible gives no length
      const u = [-4004, -4004, -2348, -2091, -1446].map(y => p(astro(y))); u[1] += 24; u.push(p(crossYear()), p(PHASES[FUT + 1][1]), p(PHASES[FUT + 3][1]), p(PHASES[FUT + 3][2])); // the Kingdom ends with the 1,000 years; Eternity follows
      lane('disp', LAYERS.disp, 44, { chs: [...DISPS.map((h, i) => ({ h, k: 'dis', act: 'disp:' + i, n: i + 1, a: u[i > 5 ? 7 : i], b: i > 5 ? u[8] : u[i + 1] })), { h: ENDS[1], act: 'end:1', a: u[6], b: u[7] }, { h: ENDS[4], act: 'end:4', a: p(PHASES[FUT + 4][1]), b: p(T1) }] });
    }
    // Prophecy stands right above the years of each book, so both can be read straight up and down.
    if (!off.has('arcs')) {
      const arcs = PROPHECIES.filter(q => q.given != null).map(q => { const e = pEnds(q); return { q, y: e.b, a: p(e.a), b: p(e.b), c: e.c == null ? null : p(e.c), fut: q.done == null }; });
      // Lines with the same two ends at this zoom are one line with a number; tapping it lists them all. Zooming in parts them.
      const sets = [];
      for (const e of arcs) { const g = sets.find(g => Math.abs(g.a - e.a) < 4 && Math.abs(g.b - e.b) < 4 && g.fut === e.fut && (g.c == null) === (e.c == null) && (e.c == null || Math.abs(g.c - e.c) < 4)); if (g) g.list.push(e); else sets.push({ ...e, list: [e] }); }
      // Every line gets a height of its own among those it meets: short ones low, longer ones above them. The part still to
      // come has its own height too; where several run between the same two places it is drawn once.
      const segs = [], seg = (g, k, a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b), o = k && segs.find(o => o.k && Math.abs(o.lo - lo) < 4 && Math.abs(o.hi - hi) < 4); if (o) { g.again = true; o.of.push(g); } else segs.push({ k, lo, hi, of: [g] }); };
      for (const g of sets) { seg(g, 0, g.a, g.b); if (g.c != null) seg(g, 1, g.b, g.c); g.lo = Math.min(g.a, g.b, g.c ?? g.b); g.hi = Math.max(g.a, g.b, g.c ?? g.b); }
      const done = []; let levels = 1;
      for (const g of segs.sort((m, n) => m.hi - m.lo - n.hi + n.lo)) {
        const used = new Set(); let lv = 0;
        for (const o of done) if (o.lo < g.hi - 6 && g.lo < o.hi - 6) { used.add(o.lv); if (o.lo >= g.lo - 6 && o.hi <= g.hi + 6) lv = Math.max(lv, o.lv + 1); }
        while (used.has(lv)) lv++; g.lv = lv; levels = Math.max(levels, lv + 1); done.push(g);
      }
      const hgt = Math.min(Math.max(120, Math.min(290, innerHeight * (G < 90 ? .2 : .28))), Math.max(120, 46 + levels * 15)), gap = Math.min(16, (hgt - 48) / Math.max(1, levels - 1));
      for (const g of segs) for (const o of g.of) o[g.k ? 'top2' : 'top'] = hgt - 24 - gap * g.lv;
      lane('arcs', LAYERS.arcs, hgt, { arcs, sets });
    }
    // ONE Bible row: the story parts on top, then the Bible events and the 66 books together under them.
    // A book is a bar over the years it tells about; a dashed frame when the book itself gives no date.
    if (!off.has('bible')) {
      const chs = [...BSTORY.slice(0, 15).map((h, i) => ({ h, act: 'ch:' + i, n: i + 1, a: p(astro(storyYear(h.a))), b: p(astro(storyYear(h.b))) })), ...ENDS.map((h, i) => ({ h, act: 'end:' + i, a: p(PHASES[FUT + i][1]), b: p(PHASES[FUT + i][2]) })), ...STEPS.map((s, i) => ({ h: { t: ceb(s.chip), when: ceb('After the 1,000 years'), tell: [['Revelation', s.verses]] }, act: s.act, a: p(SEGS[STEP1 + i][1]), b: p(SEGS[STEP1 + i][2]) }))], total = SPAN * k - 4;
      const evs = HISTORY.filter(e => e.layer === 'bible'), events = !off.has('ev');
      let mid0 = null, tb = null;
      const build = short => {
        const items = []; mid0 = null; tb = null;
        if (!off.has('bk')) BOOK_STORY.forEach((_, i) => {
          const [a, z] = bookYears(i).map(p), b = Math.max(z, a + 5);
          const s = short ? (LANG === 'ceb' ? CEB_CODES : CODES)[i].replace(/^(\d)/, '$1 ') : LANG === 'ceb' ? bookName(i + 1).replace(/^(Mga|Sa Mga) /, '').replace(/ (Mga|Kang) /, ' ').replace(/^Kang |^Ang /, '') : BOOK_DATES[i][0];
          const yr = short ? '' : bookSpan(i), tw = s.length * 7 + 17 + ICON + (s.match(/[mMNOwW]/g) || []).length * 3 + (yr ? yr.length * 6.6 + 6 : 0);
          items.push({ k: 'book', i, a, b, s, yr, tw, x: a, e: Math.max(b, a + tw), act: 'book:' + i });
        });
        if (events) for (const e of evs) { const x = p(evYear(e)), t = short && e.title.length > 15 ? e.title.slice(0, 14) + '…' : e.title, w = TW(t) + ICON; items.push({ k: 'ev', x: Math.min(x, total - w), dot: x - Math.min(x, total - w), e: Math.min(x, total - w) + w, w, s: t, t: e.title, act: 'ev:' + e.id, y: evYear(e), c: e.certainty }); }
        if (events) { // the Tribulation: its events in order when there is room; otherwise one button that zooms in
          const t0 = p(PHASES[FUT + 1][1]), t1 = p(PHASES[FUT + 1][2]), mid = (t0 + t1) / 2, n = TRIB.map(e => e[0]);
          if (t1 - t0 >= Math.min(700, W - G - 16)) {
            const half = [0, 1, 2].map(h => TRIB.map((e, i) => ({ e, i, s: `${i + 1}. ${e[1]}` })).filter(o => o.e[0] === h)), cw = l => Math.max(...l.map(o => TW(o.s))) + 8;
            const mw = cw(half[1]), region = [[t0 + 6, mid - mw / 2 - 12], [mid - mw / 2, mid + mw / 2], [mid + mw / 2 + 12, t1 - 6]];
            const heads = [`${ceb('First 3½ years')} · ${ceb('false peace')}`, ceb('The middle'), `${ceb('Last 3½ years')} · ${ceb('the Great Tribulation')}`];
            const narrow = region[0][1] - region[0][0] < cw(half[0]) || region[2][1] - region[2][0] < cw(half[2]);
            if (narrow) { // narrow screen: the three parts one under the other
              let r = 0; const x = t0 + 6; half.forEach((list, h) => { const w = Math.max(...list.map(o => TW(o.s))); items.push({ k: 'trh', h, x, e: x + w, w, s: heads[h], fix: r++ }); list.forEach(({ i, s: t }) => items.push({ k: 'tr', i, h, x, e: x + TW(t), w: TW(t), s: t, fix: r++ })); });
            } else { // like the chart: one line each, at its place in the seven years; a judgment keeps going while the next one starts
              const X = d => t0 + 8 + d / 2520 * (t1 - t0 - 16);
              [[t0 + 6, mid - 6, 0], [mid + 6, t1 - 6, 2]].forEach(([a, b, h]) => items.push({ k: 'trh', h, x: a, e: b, w: b - a, s: heads[h], fix: 0 })); // the middle is the dashed line
              let r = 1; half.forEach(list => list.forEach(({ i, s: t }) => {
                const e = TRIB[i], till = tribTill(e), at = X(e[4]), x = till ? at : Math.min(at, t1 - 4 - TW(t)), end = till === 'e' ? t1 - 4 : till === 'm' ? mid - 2 : x + TW(t), w = Math.max(end - x, TW(t));
                items.push({ k: till ? 'trb' : 'tr', i, h: e[0], x, e: x + w, w, bar: till ? end - x : 0, s: t, fix: r++, g: /^Seal/.test(e[1]) ? 'sl' : /^Trumpet/.test(e[1]) ? 'tp' : /^Bowl/.test(e[1]) ? 'bw' : 'ot' });
              }));
              tb = [t0 + 8, t1 - 8];
            }
            mid0 = narrow ? null : mid;
          } else { const s = `${TRIB.length} ${ceb('Tribulation events')} ›`, w = TW(s); items.push({ k: 'trz', x: t0 + 6, e: t0 + 6 + w, w, s }); }
        }
        if (events) { const e0 = p(PHASES[FUT + 4][1]) + 6, t0 = p(SEGS[STEP1 + 2][1]) + 6; ETERNAL.forEach(([t, , pid], i) => { const s = `${i + 1}. ${t}`, w = TW(s), x = Math.min(pid === 'whitethrone' ? t0 : e0, total - w); items.push({ k: 'et', i, x, e: x + w, w, s, fix: 1 + KINGDOM_END.length + i }); }); }
        if (!off.has('bk')) ENDS.forEach((en, i) => i === 1 || i === 4 || en.tell.forEach(([bk, c]) => { const id = bookId(bk), x = p(PHASES[FUT + i][1]) + 6, room = p(PHASES[FUT + i][2]) - x - 4, fit = s => s.length * 7 + 22 < room && s, s = fit(`${bookName(id)} ${c}`) || fit(`${(LANG === 'ceb' ? CEB_CODES : CODES)[id - 1].replace(/^(\d)/, '$1 ')} ${c}`); if (s) items.push({ k: 'end', id, c, x, e: x + s.length * 7 + 22, s }); }));
        // What comes after the 1,000 years keeps lines 2 to 5, each under its own picture, above the later lists, so all
        // of them read downward in order. Other items go round it.
        const tight = W - G < 360, held = (events ? KINGDOM_END : []).map((o, i) => { const s = i === 1 ? `${o[3]} — ${tight ? dashRef(o[1]).replace('Revelation', 'Rev') : dashRef(o[1])}` : o[0], w = tight && i === 1 ? s.length * 6.3 + 16 : TW(s), x = Math.min(p(SEGS[STEP1 + Math.min(i, 1)][1]) + 6, total - w); return { k: 'ke', i, x, e: x + w, w, s, r: 1 + i }; });
        const kept = [...held, ...items.filter(m => m.k === 'et').map(m => ({ ...m, r: m.fix }))];
        const taken = (r, it) => kept.some(m => m.r === r && it.x < m.e + 5 && m.x < it.e + 5);
        const ends = []; // each item takes the first free line; nothing folds away and nothing overlaps
        for (const it of items.sort((m, n) => m.x - n.x || (m.k === 'ev') - (n.k === 'ev'))) { let r = it.fix ?? ends.findIndex((v, j) => v + 5 <= it.x && !taken(j, it)); if (r < 0) { r = ends.length; while (taken(r, it)) r++; } while (ends.length < r) ends.push(-1e9); ends[r] = Math.max(ends[r] ?? -1e9, it.e); it.r = r; }
        items.push(...held);
        return { mix: items, rows: Math.max(ends.length, 1 + held.length), mid: mid0, tb };
      };
      let r = build(false); if (r.rows > 22) { const sh = build(true); if (sh.rows <= r.rows * .75) r = sh; } // short codes only when they really save room
      lane('bible', LAYERS.bible, r.mix.length ? 52 + r.rows * 27 : 62, { chs, top: 52, ...r });
    }
    if (who()) for (const id of ['people', 'kings']) if (!off.has(id)) { const r = TimelinePeople.lane(id, p, SPAN * k - 4, W - G); lane(id, r.name, r.h, r); }
    const chips = (id, name, items, max) => { if (off.has(id)) return; const hk = { church: 'church', jewish: 'israel' }[id], hl = [], head = hk ? STREAMS.map((s, i) => ({ s, i })).filter(o => o.s[0] === hk).map(({ s, i }) => { const [a, b] = streamYears(s).map(p); let r = hl.findIndex(e => e <= a + 1); if (r < 0) r = hl.length; hl[r] = b; return { i, r, a, b, t: s[3], c: s[4] }; }) : null, ht = head ? hl.length * 25 + 5 : 0; const all = SPAN * k - 4, r = pack(items.map(i => { const w = Math.min(i.w, Math.max(120, all * .62)), n = w < i.w ? Math.floor((w - 20 - ICON) / 6.7) : 99, x = Math.min(i.x, all - w); return { ...i, w, x, dot: i.x - x, s: i.t.length > n ? i.t.slice(0, n - 1) + '…' : i.t }; }), max); lane(id, name, ht + r.rows * 27 + (r.extra.length ? 25 : 0), head ? { ...r, bars: head, top: ht } : r); };
    // One Church row: church events, the early writers (✎) and the martyrs (†), each shown once.
    // The Baptist trail checkbox lights up its events in this row (see the trail chart page for the whole story).
    const trail = new Set(STORIES.filter(s => ['baptist', 'hunted', 'smyth'].includes(s.id)).flatMap(s => s.ev).filter(id => id !== 'pentecost'));
    const MARK = { father: '✎ ', martyr: '† ' }, inRow = l => l === 'church' ? ['church', 'father', 'martyr'] : [l];
    const row = l => off.has('ev') && TL_NEEDS[l] ? 0 : chips(l, LAYERS[l], HISTORY.filter(e => !off.has('ev') && inRow(l).includes(e.layer)).map(e => { const t = (MARK[e.layer] || '') + e.title; return { x: p(evYear(e)), w: TW(t) + ICON, t, act: 'ev:' + e.id, y: evYear(e), c: e.certainty, k: e.layer, trl: l === 'church' && trail.has(e.id) && !off.has('baptist') }; }), (W < 700 ? 3 : 4) + (l === 'church' ? 3 : 0));
    const streams = unseen => { // all nations share one row, and so do angels, Satan and demons: each bar takes the first free line
      if (off.has(unseen ? 'spirit' : 'nations')) return;
      const room = Math.max(160, W - G - 8), ends = [], notes = [], all = STREAMS.map((s, i) => ({ s, i })).filter(o => o.s[0] !== 'church' && o.s[0] !== 'israel' && SPIRIT.includes(o.s[0]) === unseen);
      let top = 0; // undated entries get their own lines above the years
      for (const { s, i } of all.filter(o => o.s[1] == null)) { const lines = wrapName(`${s[3]} · ${ceb('No date given')}`, room); notes.push({ i, y: top, lines, tw: Math.max(...lines.map(TW)), t: s[3], c: s[4] }); top += lines.length * 25; }
      // a name near the end of the chart begins early enough to stay inside it
      const bars = all.filter(o => o.s[1] != null).map(({ s, i }) => { const [a, b] = streamYears(s).map(p), lines = unseen ? wrapName(s[3], room) : null, tw = lines ? Math.max(...lines.map(TW)) : 0; return { i, a, b, x: lines ? Math.max(0, Math.min(a, SPAN * k - 4 - tw)) : a, tw, lines, n: lines?.length || 1, t: s[3], c: s[4] }; }).sort((m, n) => m.a - n.a);
      for (const o of bars) {
        o.e = Math.max(o.b, o.x + o.tw);
        let r = 0; while ([...Array(o.n).keys()].some(k => (ends[r + k] ?? -Infinity) + 2 > o.x)) r++;
        for (let k = 0; k < o.n; k++) ends[r + k] = o.e;
        o.r = r;
      }
      // Where the next neighbour in the same row begins, so a sliding name never covers it.
      for (const o of bars) o.ns = Math.min(Infinity, ...bars.filter(y => y.x > o.x && y.r < o.r + o.n && o.r < y.r + y.n).map(y => y.x));
      lane(unseen ? 'st-spirit' : 'st-nations', unseen ? LAYERS.spirit : LAYERS.nations, top + ends.length * 25 - 1, { bars, notes, top });
    };
    // The nations stand beside the Bible events, because prophecy speaks about them. Later history follows below.
    streams(false); ['jewish', 'church', 'canon', 'world'].forEach(row); streams(true);
    out.h = y + 6; return out;
  }
  function paint() {
    if (!chart.isConnected || !W) return; // el is the app's own page holder and stays; the chart goes with this page
    if (!lay || layK !== TL.k) { lay = layout(); layK = TL.k; }
    const sx = TL.x * TL.k - G, vis = (a, b) => b - sx > G - 4 && a - sx < W, o = [], cx = X(crossYear());
    const H = Math.max(lay.h, rows.clientHeight); // whole column, so year lines reach the bottom
    chart.setAttribute('width', W); chart.setAttribute('height', H);
    // era shading and the Cross line
    SEGS.forEach((f, i) => { const a = Math.max(G, X(f[1])), b = Math.min(W, X(f[2])); if (b > a) o.push(`<rect x="${a}" width="${b - a}" height="${H}" fill="${i >= FUT ? 'url(#fut)' : i % 2 ? '#fff' : '#000'}" opacity="${i >= FUT ? i % 2 ? .6 : 1 : .045}"/>`); });
    if (cx > G && cx < W) o.push(`<line x1="${cx}" x2="${cx}" y2="${H}" class="crossline"/>`);
    // straight lines down from the chosen prophecy or book: where it begins and where it ends
    const pq = PROPHECIES.find(q => q.id === TL.sel && q.given != null), pl = pq ? new Set(pq.steps.flatMap(s => s.at.map(a => a.e)).filter(Boolean)) : null, bq = /^book:/.test(TL.sel) && bookYears(+TL.sel.slice(5)), wq = who() && TimelinePeople.years(TL.sel);
    const grp = lay.lanes.find(l => l.sets)?.sets.find(g => endsOf(g) === TL.sel); // one line that stands for several prophecies
    const guide = pq ? [...new Set([...Object.values(pEnds(pq)), ...pq.steps.flatMap(s => s.at.map(a => linkYear(a, pq)))].filter(y => y != null))] : bq ? [...new Set(bq)] : wq ? [...new Set(wq)] : grp ? ['a', 'b', 'c'].map(e => pEnds(grp.list[0].q)[e]).filter(y => y != null) : [];
    for (const y of guide) { const x = X(y); if (x > G && x < W) o.push(`<line x1="${x}" x2="${x}" y2="${H}" class="guide" style="stroke:${pq || grp ? GCOL[(pq || grp.list[0].q).group] : 'var(--pr-messiah)'}"/>`); }
    lay.lanes.forEach((L, i) => o.push(`<rect class="band${i % 2 ? ' odd' : ''}" x="${G}" y="${L.y - 4}" width="${W - G}" height="${L.h + 8}"/>`));
    for (const L of lay.lanes) {
      o.push(`<g transform="translate(0 ${L.y})">`);
      if (L.arcs) {
        const BASE = L.h + 5; // the ends sit on the edge of the Bible row below
        // A line never leaves the screen without an end: at the edge it lands on an arrow.
        const R = W - 12, lo = G + 8, far0 = x => x - sx > W - 2 || x - sx < G - 1, at = x => far0(x) ? Math.max(lo, Math.min(R, x - sx)) : x - sx, curve = (A, B, top) => { const h = (BASE - top) * 4 / 3; return `M${A},${BASE} C${A},${BASE - h} ${B},${BASE - h} ${B},${BASE}`; };
        const dot = (x, col, kind) => { const X = far0(x) ? at(x) : x - sx, far = x - sx > W - 2 ? 1 : x - sx < G - 1 ? -1 : 0; return far ? `<path class="tip" d="M${X - 4 * far},${BASE - 6} l${9 * far},6 l${-9 * far},6 z" style="fill:${col}"/>` : kind === 'start' ? `<circle cx="${X}" cy="${BASE}" r="3" fill="${col}"/>` : `<circle cx="${X}" cy="${BASE}" r="5" fill="${kind === 'done' ? col : 'var(--pr-hole)'}" stroke="${col}" stroke-width="2"/>${kind === 'part' ? `<path class="tip" d="M${X},${BASE - 5} a5,5 0 0 0 0,10 z" style="fill:${col}"/>` : ''}`; };
        const on = L.arcs.find(e => e.q.id === TL.sel), own = L.sets.find(g => g.list.includes(on)), topOf = own?.top;
        // A line with neither end on the screen is not drawn; the "‹ n ›" button lists those.
        const seen0 = v => v != null && !far0(v), here = g => seen0(g.a) || seen0(g.b) || seen0(g.c), gone = g => g.c != null && [g.a, g.b].every(v => v - sx < G - 1), pass = L.sets.filter(g => gone(g) && g.again || !here(g) && g.lo - sx < G && g.hi - sx > W).flatMap(g => g.list).filter(e => e !== on);
        const lines = L.sets.filter(g => here(g) && !(gone(g) && g.again && !g.list.includes(on))).map(g => on && g.list.includes(on) ? { ...g, ...on, list: [on], me: true } : g === grp ? { ...g, pick: true } : g); if (on && !lines.some(g => g.me)) lines.push({ ...own, ...on, list: [on], me: true });
        lines.forEach((g, i) => { if (gone(g)) lines[i] = { ...g, a: g.b, b: g.c, c: null, top: g.top2, fut: true }; }); // only its part still to come is on the screen
        for (const e of [...lines].sort((m, n) => !!(m.me || m.pick) - !!(n.me || n.pick))) {
          const { q, a, b, c, fut, me, list } = e, col = GCOL[q.group], tail = c != null && (me || e.pick || !e.again) && Math.abs(at(b) - at(c)) > 1, many = list.length > 1;
          const d = curve(at(a), at(b), e.top), say = many ? list.map(o => pTitle(o.q)).join(', ') : `${pTitle(q)}: ${givenRef(q)} → ${doneRef(q)}`; // the part still to come is always shown, dashed
          o.push(`<g class="arc${me || e.pick ? ' on' : on || grp ? ' dim' : ''}" data-act="${many ? endsOf(e) : `pr:${q.id}`}"><title>${esc(say)}</title><path class="hit" d="${d}"/><path id="ap-${q.id}" d="${d}" stroke="${col}" ${fut ? 'stroke-dasharray="5 5"' : ''}/>${tail ? `<path class="${me || e.pick ? '' : 'tl'}" d="${curve(at(b), at(c), e.top2)}" stroke="${col}" stroke-dasharray="5 5"/>` : ''}${dot(a, col, 'start')}${dot(b, col, fut ? 'future' : q.status === 'partly' ? 'part' : 'done')}${c != null ? dot(c, col, 'future') : ''}</g>`);
        }
        if (on) { // each step lands where it happens: gold fulfilled, green in part, orange a shadow only, blue still to come
          const seen = new Set();
          for (const s of on.q.steps) for (const a of s.at) {
            const y = linkYear(a, on.q); if (y == null) continue; const x = toU(y) * TL.k, kd = linkKind(a), key = Math.round(x) + kd; if (seen.has(key)) continue; seen.add(key);
            if (kd === 'given') { o.push(`<circle class="lk" cx="${at(x)}" cy="${BASE}" r="6.5" style="stroke:${LINK_COL.given}"/>`); continue; }
            o.push(`<path class="lk" d="${curve(at(on.a), at(x), BASE - Math.min(BASE - topOf, 22 + Math.abs(at(x) - at(on.a)) * .22))}" style="stroke:${LINK_COL[kd]}" ${kd === 'fulfil' ? '' : `stroke-dasharray="${kd === 'age' ? '2 4' : '7 4'}"`}/><circle class="lkd" cx="${at(x)}" cy="${BASE}" r="4.5" style="fill:${LINK_COL[kd]}"/>`);
          }
        }
        // The name of each prophecy is written on its own line, at the first free place along it, and shortened if it must be.
        const put = [], named = on || grp ? lines.filter(g => g.me || g.pick) : [...lines].sort((m, n) => Math.abs(m.b - m.a) - Math.abs(n.b - n.a));
        // the text follows the curve, so measure where it really lies: small boxes along that part of it
        const along = (A, B, top) => { const h = (BASE - top) * 4 / 3, P = [...Array(61)].map((_, i) => { const t = i / 60, u = 1 - t; return [u * u * u * A + 3 * u * u * t * A + 3 * u * t * t * B + t * t * t * B, BASE - 3 * u * t * h]; }), d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, d, total: d[60] }; };
        const boxes = (g, f, len) => g.P.filter((_, i) => Math.abs(g.d[i] - f * g.total) <= len / 2 + 5).map(([x, y]) => [x - 8, x + 8, y - 18, y + 2]), hits = bs => bs.some(a => put.some(b => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]));
        for (const e of named) {
          const back = at(e.b) < at(e.a), A = at(e.a), B = at(e.b), P = pEnds(e.q), n = e.list.length, s = e.me ? `${pTitle(e.q)} · ${fy(P.a)} ${shortRef(givenRef(e.q))} → ${endName(P.b)} ${shortRef(doneRef(e.q))}` : n > 1 ? `${t('prophecy')} · ${n}` : pTitle(e.q), g = along(A, B, e.top), wide = s => s.length * 6.1 + 10, act = n > 1 ? endsOf(e) : `pr:${e.q.id}`;
          if (back) continue;
          let spot = null; const most = Math.abs(B - A) * .8;
          for (const len of e.me ? [s.length] : [s.length, 22, 15, 10]) { if (len > s.length || spot) continue; const w = s === s.slice(0, len) ? s : s.slice(0, len - 1).trimEnd() + '…', tw = wide(w); if (tw > most) continue;
            for (const f of [.5, .43, .57, .36, .64, .3, .7]) { if (tw / 2 > Math.min(f, 1 - f) * g.total * .82) continue; const bs = boxes(g, f, tw); if (bs.some(b => b[2] < 0) || !e.me && hits(bs)) continue; spot = { w, f, bs }; break; } }
          if (spot) { put.push(...spot.bs); o.push(`<text class="atx${e.me ? ' on' : ''}" dy="-4" data-act="${act}" style="fill:${GCOL[e.q.group]}"><textPath href="#ap-${e.q.id}" startOffset="${spot.f * 100}%" text-anchor="middle">${esc(spot.w)}</textPath></text>`); }
          else if (e.me) { const w = s.length * 6.9 + 10, x = Math.max(G + 4 + w / 2, Math.min(W - 70 - w / 2, (A + B) / 2)); o.push(`<text class="atx on" x="${x}" y="16" text-anchor="middle" style="fill:${GCOL[e.q.group]}">${esc(s)}</text>`); } // too small to write on: the chosen one goes on top
        }
        const later = L.arcs.filter(e => e.b - sx > W - 2 && e.a - sx < W && !pass.includes(e)), chip = (list, s, x, say) => { const w = s.length * 6.7 + 16; o.push(`<g class="endt" data-act="ends:${list.map(e => e.q.id).join(',')}" tabindex="0" role="button" aria-label="${list.length} ${say}" transform="translate(${x < 0 ? W - w - 4 : x} 2)"><rect width="${w}" height="20" rx="10"/><text x="${w / 2}" y="14" text-anchor="middle">${esc(s)}</text></g>`); };
        if (later.length) chip(later, `+${later.length} ›`, -1, 'prophecies end later');
        if (pass.length) chip(pass, `‹ ${pass.length} ›`, G + 4, 'prophecies begin before and end after this view');
      }

      for (const c of L.chs || []) if (vis(c.a, c.b)) { // the Bible story: 16 numbered parts, the foundation of the chart
        const h = c.h, a = Math.max(G, c.a - sx), w = Math.min(W, c.b - sx) - a, ind = c.n ? 27 : 7, n = Math.floor((w - ind - 7) / 7.95), cut = (s, m) => s.length > m ? s.slice(0, m - 1) + '…' : s, by = h.tell.map(([b, c]) => `${bookName(bookId(b))} ${c}`).join(', ') || ceb('No Bible book');
        if (w < 1) continue;
        o.push(`<g class="chap${TL.sel === c.act ? ' on' : ''}${c.n ? c.n % 2 ? '' : ' alt' : ' end'}${c.k ? ' ' + c.k : ''}" data-act="${c.act}" tabindex="0" role="button" aria-label="${c.n ? `${c.k ? 'Dispensation' : 'Part'} ${c.n}, ` : ''}${esc(h.t)}"><title>${c.n ? c.n + '. ' : ''}${esc(h.t)}, ${h.when || chYears(h)}</title><rect x="${a}" width="${Math.max(2, w - 1.5)}" height="42" rx="3"/>${w > 17 && c.n ? `<text x="${w > 62 ? a + 7 : a + w / 2}" y="${w > 62 ? 17 : 26}" ${w > 62 ? '' : 'text-anchor="middle"'} class="cn">${c.n}</text>` : ''}${w > 62 ? `<text x="${a + ind}" y="17" class="ct">${esc(cut(h.u && h.t.length > n ? h.u : h.t, n))}</text><text x="${a + ind}" y="34" class="cb">${esc(cut(by, Math.floor(n * 1.12)))}</text>` : ''}</g>`);
      }
      if (L.spans) {
        o.push(`<text x="${G + 6}" y="13" class="bnote">${ceb(W < 700 ? 'The years each book tells about' : 'Each line shows the years the book tells about, in Bible order.')}</text>`);
        for (const c of L.spans) if (vis(c.a, Math.max(c.b, c.a + 5) + c.w)) {
          const y = 22 + c.r * 19, a = c.a - sx, e = Math.max(c.b - sx, a + 5), A = Math.max(G, a), w = Math.min(W, e) - A, inside = w > c.w, tx = inside ? A + 7 : Math.max(G, e) + 6, f = X(2026);
          o.push(`<g class="span ${c.i < 39 ? 'ot' : 'nt'}${TL.sel === 'book:' + c.i ? ' on' : ''}" data-act="book:${c.i}" tabindex="${a > G ? 0 : -1}" role="button" aria-label="${esc(c.s)}, ${c.y}"><rect class="hit" x="${A}" y="${y}" width="${Math.max(0, inside ? w : tx + c.w - A)}" height="18"/>${w > 0 ? `<rect x="${A}" y="${y + 1}" width="${w}" height="16" rx="2"/>` : ''}<text x="${tx}" y="${y + 13.5}"${inside ? ' class="in"' : ''}><tspan class="sn">${esc(c.s)}</tspan><tspan dx="7">${c.y}</tspan></text></g>`);
        }
      }
      const col = LCOL[L.id], top = L.top || 0, picked = L.id === 'books' && /^book:/.test(TL.sel) ? BOOK_DATES[TL.sel.slice(5)][1] : null;
      if (L.note) o.push(`<text x="${G + 6}" y="13" class="bnote">${ceb(W < 700 ? 'Dot = story begins. Year = written' : 'White dot: the story begins here. No dot: moved a little right to fit. The year shows when the book was written.')}</text>`);
      for (const e of L.ends || []) { const w = e.s.length * 7 + 22; if (vis(e.x, e.x + w)) o.push(`<g class="ev endb ${e.id < 40 ? 'ot' : 'nt'}" data-act="read:${e.id}/${parseInt(e.c)}" transform="translate(${e.x - sx} ${top + e.r * 27})" tabindex="${e.x - sx > G ? 0 : -1}" role="link" aria-label="Read ${esc(e.s)}"><rect width="${w}" height="23" rx="4" style="--c:${col}"/><text x="8" y="16">${esc(e.s)}</text></g>`); }
      if (L.placed) {
        for (const c of L.placed) if (vis(c.x, c.x + c.w)) { const x = c.x - sx; o.push(`<g class="ev${c.trl ? ' trl' : ''}${c.act === TL.sel ? ' on' : pl?.has(c.act.slice(3)) ? ' same' : picked !== null && L.id === 'books' && Math.abs(c.y - picked) <= 5 ? ' same' : ''}${L.id === 'books' ? c.i < 39 ? ' ot' : ' nt' : ''}" data-act="${c.act}" transform="translate(${x} ${top + c.r * 27})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.t)}, ${L.id === 'books' ? 'about ' + bookYear(c.y) : fy(c.y)}"><rect width="${c.w}" height="23" rx="${L.id === 'books' ? 4 : 11}" style="--c:${c.k ? LCOL[c.k] : col}" ${c.c === 'disputed' ? 'stroke-dasharray="4 3"' : ''}/>${tlIcon('ev', 9, 5.5)}<text x="${10 + ICON}" y="16">${esc(c.s)}</text>${c.yr ? `<text x="${c.w - 7}" y="16" text-anchor="end" class="yr">${c.yr}</text>` : ''}${c.dot < 0 ? '' : `<circle r="3" cx="${Math.min(c.dot, c.w)}" cy="${c.dot > 1 ? 23 : 11.5}" fill="${col}"/>`}</g>`); }
        for (const c of L.extra) if (vis(c.x, c.x + 34)) o.push(`<g class="more" data-act="list:${L.id}:${c.list.map(i => i.act.slice(i.act.indexOf(':') + 1)).join(',')}" transform="translate(${c.x - sx} ${top + L.rows * 27})" tabindex="0" role="button" aria-label="${c.list.length} more"><rect width="34" height="21" rx="10"/><text x="17" y="15" text-anchor="middle">+${c.list.length}</text></g>`);
      }
      if (L.mix) { // the one Bible row: events, books and the future chapters, under the story parts
        if (L.tb) for (let k = 1; k < 7; k++) { if (k === 3.5) continue; const x = L.tb[0] + k / 7 * (L.tb[1] - L.tb[0]) - sx, mx = L.mid - sx; if (x > G && x < W && Math.abs(x - mx) > 120) o.push(`<line class="tryr" x1="${x}" x2="${x}" y1="${L.top + 25}" y2="${L.h}"/><text class="tryrt" x="${x + 4}" y="${L.h - 6}">${ceb('Year')} ${k + 1}</text>`); }
        if (L.tb) { const x = L.tb[0] - sx; if (x > G - 2) o.push(`<text class="tryrt" x="${Math.max(G, x) + 4}" y="${L.h - 6}">${ceb('Year')} 1</text>`); }
        if (L.mid != null && vis(L.mid - 60, L.mid + 60)) { const x = L.mid - sx; o.push(`<line class="trmid" x1="${x}" x2="${x}" y1="${L.top - 4}" y2="${L.h}"/><text class="trmidt" x="${x + 5}" y="${L.h - 6}">${ceb('Middle')} · 3½ ${ceb('years')}</text>`); }
        const ch = /^ch:/.test(TL.sel) && BSTORY[TL.sel.slice(3)], chBooks = ch ? new Set(ch.tell.map(([b]) => bookId(b) - 1)) : null, inCh = y => ch && y >= astro(storyYear(ch.a)) - .5 && y <= astro(storyYear(ch.b)) + .5;
        for (const c of L.mix) if (vis(c.x, c.e)) {
          const y = L.top + c.r * 27;
          if (c.k === 'tr') { const x = c.x - sx; o.push(`<g class="ev tr h${c.h}${TL.sel === 'tr:' + c.i ? ' on' : ''}" data-act="tr:${c.i}" transform="translate(${x} ${y})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.s)}"><rect width="${c.w}" height="23" rx="11"/><text x="10" y="16">${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'trb') { const x = c.x - sx; o.push(`<g class="trb ${c.g} h${c.h}${TL.sel === 'tr:' + c.i ? ' on' : ''}" data-act="tr:${c.i}" transform="translate(${x} ${y})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.s)}"><rect class="hit" width="${c.w}" height="23"/><rect class="tb" width="${c.bar}" height="23" fill="url(#tg-${c.g})"/><rect class="tl" width="4" height="23"/><text x="10" y="16">${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'trh') { const x = c.x - sx; o.push(`<g class="trh h${c.h}" transform="translate(${x} ${y})"><rect width="${c.w}" height="23" rx="4"/><text x="${c.h === 1 ? c.w / 2 : 10}" y="16" ${c.h === 1 ? 'text-anchor="middle"' : ''}>${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'et') { const x = c.x - sx; o.push(`<g class="ev tr etn${TL.sel === 'et:' + c.i ? ' on' : ''}" data-act="et:${c.i}" transform="translate(${x} ${y})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.s)}"><rect width="${c.w}" height="23" rx="11"/><text x="10" y="16">${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'ke') { const x = c.x - sx; o.push(`<g class="ev tr etn ke${TL.sel === 'ke:' + c.i ? ' on' : ''}" data-act="ke:${c.i}" transform="translate(${x} ${y})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.s)}"><rect width="${c.w}" height="23" rx="11"/><text x="10" y="16">${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'trz') { const x = c.x - sx; o.push(`<g class="ev trz" data-act="trz:1" transform="translate(${x} ${y})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="Zoom into the Tribulation events"><rect width="${c.w}" height="23" rx="11"/><text x="10" y="16">${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'end') { const w = c.e - c.x; o.push(`<g class="ev endb ${c.id < 40 ? 'ot' : 'nt'}" data-act="read:${c.id}/${parseInt(c.c)}" transform="translate(${c.x - sx} ${y})" tabindex="${c.x - sx > G ? 0 : -1}" role="link" aria-label="Read ${esc(c.s)}"><rect width="${w}" height="23" rx="4" style="--c:${LCOL.books}"/><text x="8" y="16">${esc(c.s)}</text></g>`); continue; }
          if (c.k === 'ev') { const x = c.x - sx; o.push(`<g class="ev${c.act === TL.sel ? ' on' : inCh(c.y) || pl?.has(c.act.slice(3)) ? ' same' : ''}" data-act="${c.act}" transform="translate(${x} ${y})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.t)}, ${fy(c.y)}"><rect width="${c.w}" height="23" rx="11" style="--c:${LCOL.bible}" ${c.c === 'disputed' ? 'stroke-dasharray="4 3"' : ''}/>${tlIcon('ev', 9, 5.5)}<text x="${10 + ICON}" y="16">${esc(c.s)}</text><circle r="3" cx="${Math.min(c.dot, c.w)}" cy="${c.dot > 1 ? 23 : 11.5}" fill="${LCOL.bible}"/></g>`); continue; }
          const A = c.a - sx, B = c.b - sx, F = c.e - sx, T = Math.max(A, Math.min(Math.max(A, G), F - c.tw)) + 8, on = c.act === TL.sel, say = `${bookName(c.i + 1)}: ${bookSpan(c.i)}`; // the name slides along, but stays in its own frame
          o.push(`<g class="bk ${c.i < 39 ? 'ot' : 'nt'}${on ? ' on' : chBooks?.has(c.i) ? ' same' : ''}" data-act="${c.act}" transform="translate(0 ${y})" tabindex="${A > G ? 0 : -1}" role="button" aria-label="${esc(say)}"><title>${esc(say)}</title><rect class="hit" x="${A}" width="${F - A}" height="23"/><rect class="fr" x="${A}" width="${F - A}" height="23" rx="4"${UNDATED.includes(c.i) ? ' stroke-dasharray="4 3"' : ''}/><rect class="tb" x="${A}" width="${Math.max(5, B - A)}" height="23" rx="4"/>${tlIcon('book', T, 5.5)}<text x="${T + ICON}" y="16"><tspan class="sn">${esc(c.s)}</tspan>${c.yr ? `<tspan class="yr" dx="6">${c.yr}</tspan>` : ''}</text></g>`);
        }
      }
      for (const n of L.notes || []) o.push(noteBar(n)); // undated: stays at the left edge and never moves with the years
      if (L.who) o.push(TimelinePeople.draw(L, sx, G, W, TL.sel, L.far = far(L)));
      const used = []; // how far right each line of named bars is already drawn
      if (L.bars) for (const b of L.bars) if (vis(b.x, b.e)) {
        if (b.lines) { o.push(namedBar(b, sx, used, L.top)); continue; }
        const a = Math.max(G, b.a - sx), e = Math.min(W, b.b - sx), w = e - a, n = Math.floor((w - 12) / 6.6), s = STREAMS[b.i];
        o.push(`<g class="bar" data-act="st:${b.i}"><title>${esc(s[3])}, ${fy(streamYears(s)[0])} to ${s[2] > 2026 ? 'the future' : fy(streamYears(s)[1])}</title><rect x="${a}" y="${b.r * 25}" width="${Math.max(2, w)}" height="22" fill="${b.c}"/>${n > 3 ? `<text x="${a + 6}" y="${b.r * 25 + 15.5}" style="fill:${inkOn(b.c)}">${esc(b.t.length > n ? b.t.slice(0, n - 1) + '…' : b.t)}</text>` : ''}</g>`);
      }
      o.push('</g>');
    }
    if (TL.year != null) { const x = X(TL.year); if (x > G && x < W) o.push(`<line x1="${x}" x2="${x}" y2="${H}" class="readline"/>`); }
    o.push(`<rect width="${G}" height="${H}" class="gut"/>`, ...lay.lanes.map((L, i) => `<rect class="band gb${i % 2 ? ' odd' : ''}" y="${L.y - 4}" width="${G}" height="${L.h + 8}"/>`), ...lay.lanes.map(L => `<text x="8" y="${L.y + 15}" class="ln">${W < 700 && L.id === 'st-spirit' ? L.name.split(' ').map((w, i) => `<tspan x="8" dy="${i ? 14 : 0}">${w}</tspan>`).join('') : W < 700 && L.name.length > 8 ? L.name.slice(0, 7) + '.' : L.name}</text>${L.who ? tlIcon(L.id, 8, L.y + 22) : ''}${L.id === 'bible' ? `<g class="all66" data-act="books:all" tabindex="0" role="button" aria-label="List all 66 books"><rect x="4" y="${L.y + 24}" width="${W < 700 ? 50 : 62}" height="30" rx="5"/><text x="${W < 700 ? 29 : 35}" y="${L.y + 44}" text-anchor="middle">${ceb('All 66')}</text></g>` : ''}`));
    const focused = document.activeElement?.closest?.('#chart [data-act]')?.dataset.act;
    chart.innerHTML = `<defs>${[['sl', '#e08a7c'], ['tp', '#e8b04a'], ['bw', '#c9a4dc'], ['ot', '#8fa79a']].map(([g, c]) => `<linearGradient id="tg-${g}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".35" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity=".08"/></linearGradient>`).join('')}<pattern id="fut" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#c9a94e" opacity=".07"/><rect width="4" height="10" fill="#c9a94e" opacity=".1"/></pattern></defs>${o.join('')}`;
    if (focused) $$('[data-act]', chart).find(n => n.dataset.act === focused)?.focus({ preventScroll: true });
    paintHead(cx); paintMini(); crumbs(); paintSides();
  }
  // 800 × 500 pictures: tall enough for an ordinary era's whole drawing, so nothing is cut off at the top.
  const eraHeight = () => innerHeight < 600 ? 44 : W < 700 ? 84 : 119;
  let headKey = '';
  function paintHead(cx) {
    const EH = eraHeight(), H = EH + 24, key = [W, EH, TL.scale].join(); head.setAttribute('width', W); head.setAttribute('height', H);
    if (key !== headKey) { // pictures are built once, then only moved
      headKey = key;
      head.innerHTML = SEGS.map(f => { const step = f[3], j = PHASES.indexOf(f); return `<g class="era" ${step ? `data-act="${step.act}"` : `data-era="${j}"`} role="button" tabindex="0" aria-label="${esc(step ? `${f[0]}, Revelation ${step.verses}` : ceb(`Zoom to ${f[0]}`))}"><title>${esc(f[0])}</title><rect class="eb" fill="${step ? step.bg : ERA_BG[j]}"/><svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice">${step ? step.art() : ERA_ART[j]}</svg><rect class="shade"/><text class="en"></text></g>`; }).join('') + '<g id="ticks"></g>';
    }
    $$('.era', head).forEach((g, i) => {
      const a = X(SEGS[i][1]), b = X(SEGS[i][2]), va = Math.max(G, a), vb = Math.min(W, b), w = b - a, show = vb - va > 3;
      g.style.display = show ? '' : 'none'; if (!show) return;
      const s = $('svg', g), vw = vb - va; s.setAttribute('x', va); s.setAttribute('width', vw); s.setAttribute('height', EH); s.setAttribute('preserveAspectRatio', vw > EH * 1.6 + 1 ? 'xMidYMid meet' : 'xMidYMax slice');
      const bg = $('.eb', g); bg.setAttribute('x', va); bg.setAttribute('width', vw); bg.setAttribute('height', EH);
      const r = $('.shade', g); r.setAttribute('x', va); r.setAttribute('width', Math.max(0, vw - 1)); r.setAttribute('height', EH);
      eraLabel($('.en', g), i, va, vw, EH);
    });
    const tk = [], last = { x: G - 60 }, step = TL.scale === 'true' ? [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].filter(s => s * TL.k > 66).at(-1) || 1000 : 0;
    const put = y => { const x = X(y); if (x >= G && x < W - 40 && x - last.x > 58 && Math.abs(x - cx) > 62 && (x < X(2026) - 60 || W - X(2026) < 80)) { tk.push(`<line x1="${x}" x2="${x}" y1="${EH}" y2="${EH + 6}"/><text x="${x + 3}" y="${EH + 17}">${y > 2026 ? '' : fy(y)}</text>`); last.x = x; } };
    if (step) for (let h = Math.ceil((toY(TL.x) - 1) / step) * step; h <= 2026 && h < toY(TL.x + (W - G) / TL.k); h += step) put(h <= 0 ? h + 1 : h);
    else PHASES.forEach(([, a, b]) => { const px = X(b) - X(a), s = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].filter(s => s * px / (b - a) > 66).at(-1); put(a); if (s) for (let h = Math.ceil(a / s) * s; h < b - s * .3; h += s) put(h <= 0 ? h + 1 : h); });
    if (cx >= G && cx < W) tk.push(`<text x="${cx}" y="${EH + 17}" class="cx" text-anchor="middle">✝ AD ${crossYear()}</text>`);
    if (X(T1) - X(2026) < 440) { const fx = X(2026); if (fx >= G && W - fx > 80) tk.push(`<text x="${fx + 5}" y="${EH + 17}" class="cx">${ceb('No dates set')}</text>`); }
    else {
      ENDS.forEach((e, i) => { const fx = X(PHASES[FUT + i][1]); const s = ceb(['No date given', '7 years', '', '1,000 years', 'For ever'][i]), room = X(PHASES[FUT + i][2]) - fx - 5; const wide = s.length * 6.9, tight = i < 4 && wide > room; if (fx >= G && W - fx > 80) tk.push(`<text x="${tight ? fx + room : i > 3 ? Math.max(G, Math.min(fx + 5, W - wide - 4)) : fx + 5}" y="${EH + 17}" class="cx"${tight ? ' text-anchor="end"' : ''}>${s}</text>`); });
      const fx = X(SEGS[STEP1][1]); if (fx >= G && W - fx > 130) tk.push(`<text x="${fx + 5}" y="${EH + 17}" class="cx">${ceb('After the 1,000 years')}</text>`);
    }
    tk.push(`<rect width="${G}" height="${H}" class="gut"/>`);
    $('#ticks').innerHTML = tk.join('');
  }
  // Something with no date: a dashed box beside the row name, with no bar over any year.
  function noteBar(n) {
    const x = G + 6, h = n.lines.length * 25 - 3;
    return `<g class="bar undated" data-act="st:${n.i}"><title>${esc(n.t)}: ${ceb('No date given')}</title><rect x="${x}" y="${n.y}" width="${n.tw}" height="${h}" rx="3" fill="var(--p2)" stroke="var(--mut)" stroke-dasharray="4 3"/><rect x="${x}" y="${n.y}" width="4" height="${h}" fill="${n.c}"/>${n.lines.map((line, k) => `<text x="${x + 9}" y="${n.y + 15.5 + k * 25}" style="fill:var(--ink)">${esc(line)}</text>`).join('')}</g>`;
  }
  // A bar that shows its whole name. The colour still marks only its own years.
  function namedBar(b, sx, used, top) {
    const s = STREAMS[b.i], [y0, y1] = streamYears(s), A = b.a - sx, B = b.b - sx, y = top + b.r * 25, h = b.n * 25 - 3, from = Math.max(A, G), w = Math.max(2, Math.min(W, B) - from);
    const rows = [...Array(b.n).keys()].map(k => b.r + k), pe = Math.max(-Infinity, ...rows.map(r => used[r] ?? -Infinity));
    let x = Math.max(A, Math.min(from, b.ns - sx - b.tw - 2));
    if (x + b.tw > W) x = Math.max(pe + 2, W - b.tw - 2);
    x = Math.max(x, pe);
    const inside = x >= from && x + b.tw - 14 <= from + w, ink = inside ? inkOn(b.c) : 'var(--ink)';
    const box = inside ? `<rect x="${from}" y="${y}" width="${w}" height="${h}" fill="${b.c}"/>`
      : `<rect x="${x}" y="${y}" width="${Math.max(b.tw, from + w - x)}" height="${h}" rx="3" fill="var(--p2)" stroke="var(--mut)"/><rect x="${from}" y="${y + h - 4}" width="${w}" height="4" fill="${b.c}"/>`;
    for (const r of rows) used[r] = inside ? from + w : x + Math.max(b.tw, from + w - x);
    return `<g class="bar" data-act="st:${b.i}"><title>${esc(s[3])}, ${fy(y0)} to ${y1 > 2026 ? 'the future' : fy(y1)}</title>${box}${b.lines.map((line, k) => `<text x="${x + 6}" y="${y + 15.5 + k * 25}" style="fill:${ink}">${esc(line)}</text>`).join('')}</g>`;
  }
  const f_w = s => s.length * 8 + 10;
  // Every era shows its name inside its own width: on one line, on more lines, smaller, the short name,
  // or upright. Only a sliver is left to the hover or tap label.
  const eraFit = {};
  function eraName(i, vw, EH) {
    const room = vw - 8, wide = (s, size) => s.length * size * .6, fits = (lines, size) => lines.every(s => wide(s, size) <= room) && lines.length * (size + 2) + 4 <= EH;
    const wrap = (s, size) => s.split(' ').reduce((l, w) => { if (l.length && wide(l.at(-1) + ' ' + w, size) <= room) l[l.length - 1] += ' ' + w; else l.push(w); return l; }, []);
    const step = SEGS[i][3], key = ceb(step ? step.key : ERA_KEYS[PHASES.indexOf(SEGS[i])]), name = ceb(SEGS[i][0]);
    // The rebellion also carries its verses; the no-break spaces keep them together.
    const full = step?.act === 'ke:1' ? `${name} — ${dashRef('Revelation ' + step.verses).replace(/ /g, '\u00a0')}` : name;
    for (const [name, sizes] of [[full, full === SEGS[i][0] || !step ? [13.5, 12, 11] : [13.5, 12, 11, 10, 9]], [key, [13.5, 12, 11, 10, 9]]]) for (const size of sizes) { const lines = wrap(name, size); if (fits(lines, size)) return { lines, size }; }
    for (const size of [11, 10, 9, 8]) if (vw >= size + 3) for (const name of [full, key]) if (wide(name, size) <= EH - 6) return { lines: [name], size, up: true };
    for (const size of [10, 9, 8]) { const n = Math.floor(room / (size * .6)) - 1; if (n >= 3) { const lines = key.match(new RegExp(`.{1,${n}}`, 'g')).map((s, k, all) => k < all.length - 1 ? s + '-' : s); if (lines.length * (size + 2) + 4 <= EH) return { lines, size }; } }
    return null;
  }
  function eraLabel(tx, i, va, vw, EH) {
    const id = [i, Math.round(vw), EH].join(), n = id in eraFit ? eraFit[id] : (eraFit[id] = eraName(i, vw, EH));
    if (!n) { tx.textContent = ''; return; }
    tx.style.fontSize = n.size + 'px'; tx.style.strokeWidth = n.size < 12 ? '3px' : '';
    if (n.up) { tx.textContent = n.lines[0]; tx.setAttribute('transform', `translate(${va + vw / 2 + n.size * .35} ${EH - 4}) rotate(-90)`); tx.setAttribute('x', 0); tx.setAttribute('y', 0); return; }
    tx.removeAttribute('transform'); tx.setAttribute('x', va + 4); tx.setAttribute('y', EH - 7 - (n.lines.length - 1) * (n.size + 2));
    tx.innerHTML = n.lines.map((s, k) => `<tspan x="${va + 4}" dy="${k ? n.size + 2 : 0}">${esc(s)}</tspan>`).join('');
  }
  function paintMini() {
    const w = mini.clientWidth, m = u => u / SPAN * w;
    mini.innerHTML = SEGS.map((f, i) => `<rect x="${m(toU(f[1]))}" width="${m(toU(f[2])) - m(toU(f[1])) - 1}" height="22" fill="${i >= FUT ? '#c9a94e' : i % 2 ? '#55603f' : '#414a30'}"/>`).join('') +
      HISTORY.map(e => `<rect x="${m(toU(evYear(e)))}" y="5" width="1.5" height="12" fill="${LCOL[e.layer]}"/>`).join('') + `<rect class="cxm" x="${m(toU(crossYear())) - 1}" width="3" height="22"/><rect class="win" x="${m(TL.x)}" width="${Math.max(6, m((W - G) / TL.k))}" height="22" rx="3"/>`;
  }
  function crumbs() {
    const full = TL.k <= minK() * 1.02, mid = toY(TL.x + (W - G) / TL.k / 2), i = SEGS.findIndex(p => mid < p[2]);
    const h = `<button data-go="all">${t('all')}</button>${full ? '' : `<span>›</span><button data-go="${i}">${esc(ceb(SEGS[i][0]))}</button>`}`;
    if ($('#crumbs').innerHTML !== h) $('#crumbs').innerHTML = h;
  }
  // a normal scroll bar and side arrows, kept in step with the camera
  let barAt = 0;
  function paintSides() {
    const max = SPAN - (W - G) / TL.k, none = max * TL.k < 2;
    $('#goL').hidden = none || TL.x * TL.k < 2; $('#goR').hidden = none || (max - TL.x) * TL.k < 2; hbar.classList.toggle('none', none);
    hbar.firstChild.style.width = hbar.clientWidth + max * TL.k + 'px';
    if (Math.abs(hbar.scrollLeft - TL.x * TL.k) > 1) hbar.scrollLeft = TL.x * TL.k;
    barAt = hbar.scrollLeft;
  }
  hbar.onscroll = () => { if (Math.abs(hbar.scrollLeft - barAt) < 2) return; cancelAnimationFrame(anim); TL.x = hbar.scrollLeft / TL.k; clamp(); draw(); };
  const page = d => fly(TL.k, TL.x + d * (W - G) / TL.k * .75, 380);
  $('#goL').onclick = () => page(-1); $('#goR').onclick = () => page(1);
  // after a quick swipe the chart glides and slows down
  function glide(v) {
    v = Math.max(-2.5, Math.min(2.5, v));
    let last = performance.now();
    const go = now => { const dt = Math.min(40, now - last); last = now; const x = TL.x; TL.x -= v * dt / TL.k; clamp(); v *= Math.exp(-dt / 325); paint(); if (Math.abs(v) > .02 && TL.x !== x) anim = requestAnimationFrame(go); };
    cancelAnimationFrame(anim); anim = requestAnimationFrame(go);
  }

  // camera
  function fly(k, x, ms = 550) {
    cancelAnimationFrame(anim); k = Math.max(minK(), Math.min(maxK(), k)); x = Math.max(0, Math.min(SPAN - (W - G) / k, x));
    if (calm()) ms = 0;
    const k0 = TL.k, v = (W - G) / 2, c0 = TL.x + v / k0, c1 = x + v / k, s = performance.now();
    const go = now => {
      const p = ms ? Math.min(1, (now - s) / ms) : 1, e = 1 - (1 - p) ** 3; TL.k = k0 * (k / k0) ** e;
      const q = Math.abs(1 / k - 1 / k0) > 1e-9 ? (1 / TL.k - 1 / k0) / (1 / k - 1 / k0) : e; // keeps the target steady
      TL.x = c0 + (c1 - c0) * q - v / TL.k; clamp(); paint(); if (p < 1) anim = requestAnimationFrame(go);
    };
    if (ms) anim = requestAnimationFrame(go); else go(s);
  }
  const range = (a, b, m = .04) => { const u0 = toU(a), u1 = toU(b), w = u1 - u0; fly((W - G) / (w * (1 + 2 * m)), u0 - w * m); };
  // tap an era picture: first tap zooms in, a second tap on the same picture goes back to the view before
  let eraBack = null;
  const eraTap = i => {
    if (eraBack && eraBack.i === i) { const b = eraBack; eraBack = null; return fly(b.k, b.x); }
    eraBack = { i, k: eraBack ? eraBack.k : TL.k, x: eraBack ? eraBack.x : TL.x }; range(PHASES[i][1], PHASES[i][2]);
  };
  const zoom = (f, px = (W + G) / 2) => { eraBack = null; const u = TL.x + (px - G) / TL.k, k = Math.max(minK(), Math.min(maxK(), TL.k * f)); fly(k, u - (px - G) / k, 260); };
  const center = y => fly(Math.max(TL.k, minK() * 6), toU(y) - (W - G) / 2 / Math.max(TL.k, minK() * 6));

  // details
  const act = a => {
    const i = a.indexOf(':'), kind = a.slice(0, i), id = a.slice(i + 1); if (kind === 'read') { location.hash = '#/bible/' + id; return; } TL.sel = kind === 'pr' ? id : a; TL.year = null;
    if (kind === 'ev') eventPanel(HISTORY.find(e => e.id === id));
    else if (kind === 'book') bookPanel(+id);
    else if (kind === 'ch') storyPanel(+id);
    else if (kind === 'end') endPanel(+id);
    else if (kind === 'disp') dispPanel(+id);
    else if (kind === 'books') {
      const byDate = id === 'date', list = BOOK_STORY.map((b, i) => ({ b, i })).sort((m, n) => m.b[0] - n.b[0] || m.b[1] - n.b[1] || m.i - n.i);
      openPanel(`<h2>${ceb('All 66 books')}</h2><div class="seg"><button data-act="books:all" aria-pressed="${!byDate}">${ceb('Bible order')}</button><button data-act="books:date" aria-pressed="${byDate}">${ceb('Date order')}</button></div><p class="hint">Tap a book to find it on the timeline.${byDate ? ' The years are the time each book tells about. Its popup says when it was written.' : ''}</p>${byDate ? `<ol class="bydate">${list.map(({ i }) => `<li><button class="rowb" data-act="book:${i}"><b>${esc(bookName(i + 1))}</b><span>${bookSpan(i)}</span></button></li>`).join('')}</ol>` : bookGrid('button', b => `data-act="book:${b - 1}"`)}`);
    }
    else if (kind === 'who') TimelinePeople.panel(id);
    else if (kind === 'st') streamPanel(STREAMS[+id]);
    else if (kind === 'pr') { const p = pById(id); openPanel(`<h2>${esc(pTitle(p))}</h2>${pThumb(p)}<p>${esc(p.sum)}</p>${timesOf(p)}<a class="btn main" href="#/prophecy/${id}">Open the drawing, step by step</a>${linkList(p)}`); setTimeout(() => { // move back until both the start and the end can be seen
        if (TL.sel !== id || p.given == null || !el.isConnected) return; const e = Object.values(pEnds(p)).filter(y => y != null), a = Math.min(...e), b = Math.max(...e);
        if (X(a) < G - 1 || X(b) > W - 2) range(a, b, .12);
        const L = lay?.lanes.find(l => l.id === 'arcs'), top = rows.getBoundingClientRect().top, pn = $('#panel'), low = rows.getBoundingClientRect().bottom, sheet = getComputedStyle(pn).position === 'absolute', free = (sheet ? Math.min(pn.offsetParent.getBoundingClientRect().bottom - pn.offsetHeight, low) : low) - top;
        if (L && (L.y + 148 - rows.scrollTop > free || L.y + 100 < rows.scrollTop)) rows.scrollTop = Math.max(0, L.y + 148 - free); // keep both ends above the panel
      }, 120); }
    else if (kind === 'et') { const [title, refs, pid] = ETERNAL[+id], q = pById(pid); openPanel(`<h2>${+id + 1}. ${esc(title)}</h2><p class="meta">${ceb('Eternity')} · ${ceb('After the 1,000 years')} · ${ceb('For ever')}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<div class="row between">${+id ? `<button class="btn" data-act="et:${+id - 1}">← ${+id}</button>` : '<span></span>'}${+id < ETERNAL.length - 1 ? `<button class="btn" data-act="et:${+id + 1}">${+id + 2} →</button>` : ''}</div>`); }
    else if (kind === 'ke') { const [title, refs, pid, short] = KINGDOM_END[+id], q = pById(pid); openPanel(`<h2>${esc(short || title)}</h2><p class="meta">${ceb('After the 1,000 years')} · Before the Great White Throne</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${GOG_NOTES.map(([h, x, r]) => `<h3>${h}</h3><p>${x}</p><p>${refLinks(r)}</p>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<div class="row between"><button class="btn" data-act="${+id ? `ke:${+id - 1}` : 'end:3'}">‹ ${t('prev')}</button><button class="btn" data-act="${+id < KINGDOM_END.length - 1 ? `ke:${+id + 1}` : 'rv:7'}">${t('next')} ›</button></div>`); }
    else if (kind === 'rv') { const [title, refs, pid] = REV_ORDER[+id], q = pById(pid); openPanel(`<h2>${esc(title)}</h2><p class="meta">${ceb('After the 1,000 years')} · Before the new heaven and new earth</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="5"></div>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<div class="row between"><button class="btn" data-act="ke:${KINGDOM_END.length - 1}">‹ ${t('prev')}</button><button class="btn" data-act="end:4">${t('next')} ›</button></div>`); }
    else if (kind === 'trz') { range(PHASES[FUT + 1][1], PHASES[FUT + 1][2], .01); return; }
    else if (kind === 'tr') { const [h, title, refs, pid] = TRIB[+id], q = pById(pid); openPanel(`<h2>${+id + 1}. ${esc(title)}</h2><p class="meta">${ceb('The Tribulation')} · ${TRIB_HALF[h]} · ${ceb('No date set')}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<p class="hint">${ceb('The Bible gives the order of these events, not their dates. This app follows one line: the seventh seal brings the trumpets, and the seventh trumpet brings the bowls. Some teachers run the seals, trumpets and bowls side by side, or put the trumpets in the second half.')}</p><div class="row between">${+id ? `<button class="btn" data-act="tr:${+id - 1}">← ${+id}</button>` : '<span></span>'}${+id < TRIB.length - 1 ? `<button class="btn" data-act="tr:${+id + 1}">${+id + 2} →</button>` : ''}</div>`); }
    else if (kind === 'ends') { openPanel(`<h2>${ceb('Where these prophecies end')}</h2><ul class="plain endl">${id.split(',').map(pById).map(q => { const e = pEnds(q); return `<li><button class="rowb" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${t('given')} ${fy(e.a)} · ${esc(shortRef(givenRef(q)))}</span><span>→ ${endName(e.b)} · ${esc(shortRef(doneRef(q)))}${e.c == null ? '' : ' → ' + endName(e.c)}</span></button></li>`; }).join('')}</ul>`); }
    else if (kind === 'list') { const [l, ids] = id.split(':'); openPanel(`<h2>${LAYERS[l]}</h2><p class="hint">These are close together. Zoom in to spread them out.</p><ul class="plain">${ids.split(',').map(x => { const a = l === 'books' ? 'book:' + x : 'ev:' + x, e = l === 'books' ? { title: BOOK_DATES[x][0], y: bookYears(+x)[0] } : HISTORY.find(h => h.id === x); return `<li><button class="rowb" data-act="${a}"><b>${esc(e.title)}</b><span>${fy(e.y ?? evYear(e))}</span></button></li>`; }).join('')}</ul>`); }
    draw();
    // The panel narrows the chart: keep the tapped step's picture whole, clear of the right arrow.
    const n = STEPS.findIndex(o => o.act === a);
    if (n >= 0) later(() => { const s = SEGS[STEP1 + n], over = Math.min(X(s[2]) - (W - 44), X(s[1]) - G); if (over > 0) fly(TL.k, TL.x + over / TL.k, 260); }, 120);
  };
  const readYear = y => {
    TL.year = y; TL.sel = null; const span = Math.max(3, Math.min(60, 40 / TL.k * (toY(TL.x + 1) - toY(TL.x) || 1)));
    if (y > 2026) { const step = SEGS.find(s => y < s[2])?.[3]; act(step ? step.act : 'end:' + PHASES.slice(FUT, -1).filter(p => y >= p[2]).length); return; }
    const st = STREAMS.filter(s => s[1] != null && streamYears(s)[0] <= y && streamYears(s)[1] >= y), ev = HISTORY.map(e => ({ e, d: Math.abs(evYear(e) - y) })).sort((a, b) => a.d - b.d).slice(0, 6), bk = BOOK_STORY.map((_, i) => ({ i, b: bookYears(i) })).filter(o => o.b[0] <= y + 1 && o.b[1] >= y - 1);
    openPanel(`<h2>${fy(y)}</h2><p class="hint">${fromCross(y)}</p><h3>At the same time</h3>${st.map(s => `<button class="chip" style="border-color:${s[4]}" data-act="st:${STREAMS.indexOf(s)}">${esc(s[3])}</button>`).join('') || '<p>No stream on the chart.</p>'}${who() ? TimelinePeople.at(y) : ''}
      <h3>Nearest events</h3><ul class="plain">${ev.sort((a, b) => evYear(a.e) - evYear(b.e)).map(({ e }) => `<li><button class="rowb" data-act="ev:${e.id}"><b>${esc(e.title)}</b><span>${fy(evYear(e))}</span></button></li>`).join('')}</ul>
      ${bk.length ? `<h3>Bible books that tell about this time</h3>${bk.map(o => `<button class="chip" data-act="book:${o.i}">${esc(bookName(o.i + 1))}</button>`).join('')}` : ''}`); draw();
  };
  $('#panel').onclick = e => { const a = e.target.closest('[data-act]'); if (a) { act(a.dataset.act); const wy = who() && TimelinePeople.years(a.dataset.act); if (wy) center((wy[0] + wy[1]) / 2); const m = a.dataset.act.match(/^(ev|book):(.+)/); if (m) center(m[1] === 'ev' ? evYear(HISTORY.find(h => h.id === m[2])) : bookYears(+m[2])[0]); } };

  // pointer: drag, pinch, tap
  const pts = new Map(); let moved = 0, pinch = 0, downAct = null, lastTap = 0, vel = 0, velT = 0, tapped = false;
  stage.onpointerdown = e => {
    if (e.button) return; cancelAnimationFrame(anim); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { moved = 0; vel = 0; velT = e.timeStamp; downAct = e.target.closest('[data-act],[data-era]'); } if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); moved = 1e4; }
  };
  stage.onpointermove = e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.pointerType === 'mouse' ? e.clientY - p.y : 0;
    if (pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); const dt = Math.max(1, e.timeStamp - velT); vel = vel * .6 + dx / dt * .4; velT = e.timeStamp; if (moved > 5) { rows.scrollTop -= dy; if (!stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId); TL.x -= dx / TL.k; clamp(); draw(); } }
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), px = (a.x + b.x) / 2 - stage.getBoundingClientRect().left, u = TL.x + (px - G) / TL.k; if (pinch) TL.k *= d / pinch; pinch = d; TL.k = Math.max(minK(), Math.min(maxK(), TL.k)); TL.x = u - (px - G) / TL.k; clamp(); draw(); }
  };
  stage.onpointerup = e => {
    if (!pts.delete(e.pointerId)) return;
    if (moved > 5) { eraBack = null; if (!pts.size && moved < 1e4 && Math.abs(vel) > .15 && e.timeStamp - velT < 60 && !calm()) glide(vel); return; }
    tapped = e.pointerType === 'touch';
    const px = e.clientX - stage.getBoundingClientRect().left;
    if (downAct?.dataset.era) return eraTap(+downAct.dataset.era);
    if (downAct) return act(downAct.dataset.act);
    if (px < G) return; const now = Date.now(); if (now - lastTap < 320) { lastTap = 0; return zoom(2.2, px); } lastTap = now;
    readYear(Math.round(toY(TL.x + (px - G) / TL.k)));
  };
  stage.onpointercancel = e => pts.delete(e.pointerId);
  // The tap is done. Without this the browser also sends a click, and it lands on the panel that just opened under the finger.
  stage.addEventListener('touchend', e => { if (tapped && e.cancelable) e.preventDefault(); tapped = false; });
  const wheel = e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); eraBack = null; const px = e.clientX - stage.getBoundingClientRect().left, u = TL.x + (px - G) / TL.k; TL.k *= Math.exp(-e.deltaY * .0022); TL.k = Math.max(minK(), Math.min(maxK(), TL.k)); TL.x = u - (px - G) / TL.k; clamp(); draw(); } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || head.contains(e.target)) { e.preventDefault(); cancelAnimationFrame(anim); TL.x += (e.deltaX || e.deltaY) / TL.k; clamp(); draw(); } };
  stage.addEventListener('wheel', wheel, { passive: false });
  stage.onkeydown = e => {
    const a = e.target.closest('[data-act],[data-era]'), s = (W - G) / TL.k * .15;
    if ((e.key === 'Enter' || e.key === ' ') && a) { e.preventDefault(); a.dataset.era ? eraTap(+a.dataset.era) : act(a.dataset.act); }
    else if (e.key === 'ArrowLeft') fly(TL.k, TL.x - s, 200); else if (e.key === 'ArrowRight') fly(TL.k, TL.x + s, 200);
    else if (e.key === '+' || e.key === '=') zoom(1.6); else if (e.key === '-') zoom(1 / 1.6); else if (e.key === '0') range(T0, T1, 0);
  };
  const miniGo = e => { const r = mini.getBoundingClientRect(); cancelAnimationFrame(anim); TL.x = (e.clientX - r.left) / r.width * SPAN - (W - G) / TL.k / 2; clamp(); draw(); };
  mini.onpointerdown = e => { eraBack = null; mini.setPointerCapture(e.pointerId); if (TL.k <= minK() * 1.02) TL.k = minK() * 5; miniGo(e); }; mini.onpointermove = e => { if (e.buttons) miniGo(e); };
  $('#zi').onclick = () => zoom(1.8); $('#zo').onclick = () => zoom(1 / 1.8);
  // Reset: every Timeline default. The Cross in AD 33, even eras, the first rows, all of time, from the top.
  $('#zr').onclick = () => {
    eraBack = null; cancelAnimationFrame(anim); waits.forEach(clearTimeout); waits.clear(); closePanel();
    store.set('be-cross', 33); crossEdge(); TL.scale = 'era'; TL.sel = TL.year = null;
    off.clear(); FIRST_OFF.forEach(k => off.add(k)); store.set('be-off2', FIRST_OFF);
    $$('#layers input').forEach(x => { x.checked = !off.has(x.value); }); $('#layers').hidden = true; $('#layb').setAttribute('aria-expanded', false);
    press(); wantWho(); lay = null; rows.scrollTop = 0; fly(minK(), 0, 450);
  };
  $('#keyb').onclick = () => {
    const at = location.hash, show = () => { doneLoading(); if (chart.isConnected && at === location.hash) openPanel(timelineKey()); };
    if (laterReady(['guide'])) show(); else { toast(t('loading')); loadLater(['guide']).then(show, () => toast(ceb('The legend could not be loaded.'))); }
  };
  $('#crumbs').onclick = e => { const g = e.target.dataset.go; eraBack = null; if (g === 'all') range(T0, T1, 0); else if (g) range(SEGS[g][1], SEGS[g][2]); };
  $('#layb').onclick = e => { const l = $('#layers'); l.hidden = !l.hidden; e.target.setAttribute('aria-expanded', !l.hidden); };
  $('#layers').onchange = e => { const v = e.target.value; off[e.target.checked ? 'delete' : 'add'](v); if (e.target.checked && off.delete(TL_NEEDS[v])) $(`#layers input[value=${TL_NEEDS[v]}]`).checked = true; store.set('be-off2', [...off]); wantWho(); lay = null; draw(); };
  const press = () => { $$('[data-scale]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.scale === TL.scale)); $$('[data-cross]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.cross === crossYear())); };
  $('.tools', el).onclick = e => {
    const d = e.target.dataset;
    if (d.scale && d.scale !== TL.scale) { const mid = toY(TL.x + (W - G) / TL.k / 2), z = TL.k / minK(); TL.scale = d.scale; TL.k = minK() * z; TL.x = toU(mid) - (W - G) / TL.k / 2; lay = null; clamp(); draw(); }
    if (d.cross) { const mid = toY(TL.x + (W - G) / TL.k / 2); store.set('be-cross', +d.cross); crossEdge(); TL.x = toU(mid) - (W - G) / TL.k / 2; clamp(); lay = null; draw(); } press();
  };
  press();
  const unsel = () => { TL.sel = null; TL.year = null; draw(); };
  document.addEventListener('panelclosed', unsel);
  const halt = () => cancelAnimationFrame(anim); // another language may take a moment to load: stay where it was
  document.addEventListener('fot-language', halt);
  const ro = new ResizeObserver(size); ro.observe(stage); ro.observe(rows); size(); requestAnimationFrame(() => later(wantWho, 800)); // the chart is seen first, then its people
  rows.onscroll = () => { if (lay?.lanes.some(L => L.who && L.far !== far(L))) draw(); };
  if (TL.goto) { const g = TL.goto; TL.goto = null; later(() => { act(g); const m = g.match(/^(ev|book):(.+)/); if (m) center(m[1] === 'ev' ? evYear(HISTORY.find(h => h.id === m[2])) : bookYears(+m[2])[0]); }, 50); }
  // The hidden scroll bar still sends one scroll event after the page is gone. Heard, it reads 0 and throws the view to the start.
  return () => { hbar.onscroll = null; waits.forEach(clearTimeout); ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(anim); document.removeEventListener('panelclosed', unsel); document.removeEventListener('fot-language', halt); $('#panel').onclick = null; };
}
// Where each prophecy step lands on the timeline (from the links in db/prophecies.txt).
const LINK_COL = { fulfil: 'var(--pr-messiah)', part: 'var(--pr-church)', shadow: 'var(--pr-nations)', age: 'var(--pr-end)', future: 'var(--pr-daniel)', given: 'var(--pr-given)', lesson: 'var(--pr-lesson)' };
const LINK_NAME = { given: 'The type or promise', fulfil: 'Fulfilled', part: 'Fulfilled in part', shadow: 'A shadow only, not the fulfilment', age: 'Church-age view', lesson: 'A lesson for us, no date', future: 'Still to come' };
LINK_COL.possible = LINK_COL.lesson; LINK_NAME.possible = 'Possible connection, not named as fulfilment';
const linkKind = a => a.f != null && a.k === 'fulfil' ? 'future' : a.k;
const linkYear = (a, q) => a.step != null ? stepMid(a.step) : a.f != null ? futYear(q?.id, a.f) : a.y == null ? null : q?.id === 'weeks' ? astro(a.y) : a.e ? evYear(HISTORY.find(h => h.id === a.e)) : crossed(a.y);
const linkWhen = (a, q) => a.step != null ? `${ceb(STEPS[a.step].t)}, no date set` : a.f != null ? `${ceb(ENDS[a.f].u)}, no date set` : a.y != null ? `${fy(linkYear(a, q))}, ${certain[a.c].toLowerCase()}` : 'no date';
const linkList = p => `<h3>${ceb('On the timeline')}</h3><ul class="plain lks">${p.steps.map(s => s.at.map(a => `<li><i style="background:${LINK_COL[linkKind(a)]}"></i><div><b>${esc(s.t)}</b><span>${LINK_NAME[linkKind(a)]} · ${linkWhen(a, p)}</span>${a.e ? `<button class="chip" data-act="ev:${a.e}">${esc(HISTORY.find(h => h.id === a.e).title)}</button>` : ''}</div></li>`).join('')).join('')}</ul>`;
const shortRef = r => { const m = r.trim().match(/^(.+) (\d+:[\d-]+)$/); return m ? `${(LANG === 'ceb' ? CEB_CODES : CODES)[bookId(m[1]) - 1]} ${m[2]}` : r; };
const givenRef = q => q.key ? q.key[0] : q.steps[0].r.split(';')[0].trim();
const doneRef = q => { if (q.key) return q.key[1]; const y = pEnds(q).b, s = [...q.steps].reverse().find(s => s.at.some(a => a.k !== 'given' && a.k !== 'shadow' && Math.abs((linkYear(a, q) ?? 1e9) - y) < 1.5)) || q.steps.at(-1), r = s.r.split(';'); return r.at(-1).trim(); };
const timesOf = p => `<p class="meta">${t('given')}: ${p.given != null ? 'about ' + fy(astro(prophecyYear(p, p.given))) : 'see steps'}${p.done != null ? ` · ${t('done')}${p.status === 'partly' ? ' in part' : ''}: ${fy(astro(prophecyYear(p, p.done)))}` : ''} · <span class="tag ${p.status}">${t(p.status)}</span></p>`;
function eventPanel(e) {
  const p = e.prophecy && pById(e.prophecy), y = evYear(e), span = e.end_year ? ` to ${fy(astro(e.end_year))}` : '';
  openPanel(`<h2>${esc(e.title)}</h2><p class="meta">${fy(y)}${span} · ${certain[e.certainty]} · ${fromCross(y)}${['cross', 'pentecost'].includes(e.id) ? ` · ${crossYear() === 33 ? 'AD 30 is the other main date' : 'AD 33 is the app’s main date'}` : ''}</p>
    ${p ? pThumb(p) : ''}<p>${esc(crossGaps(e.text))}</p>${(f => f.length ? `<h3>${ceb('Prophecy that points here')}</h3>${f.map(([q, s, a]) => `<button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span><i class="lkdot" style="background:${LINK_COL[linkKind(a)]}"></i>${esc(s.t)}: ${LINK_NAME[linkKind(a)].toLowerCase()}</span></button>`).join('')}` : '')(PROPHECIES.flatMap(q => q.steps.flatMap(s => s.at.filter(a => a.e === e.id).map(a => [q, s, a]))))}${e.refs ? `<h3>Read</h3>${refList(e.refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="3"></div>`).join('')}` : ''}
    ${e.place || e.people ? `<h3>People and places</h3>${[...e.people.split(','), ...e.place.split(',')].map(s => s.trim()).filter(Boolean).map(s => `<a class="chip" href="#/study/name/${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}` : ''}
    ${STORIES.filter(s => s.ev.includes(e.id)).map(s => `<a class="btn" href="#/study/story/${s.id}/${e.id}">Story: ${esc(s.t)}</a>`).join(' ')}
    ${mapPlace(e.place.split(',')[0].trim()) ? `<a class="btn" href="#/map/history/${e.id}">${ceb('See it on the map')}</a>` : ''}
    ${['origen', 'erasmus', 'tyndale_nt', 'stephanus', 'genevabible', 'beza', 'elzevir', 'kjv', 'kjv1769', 'vulgate'].includes(e.id) ? `<a class="btn" href="#/lines">${ceb('Two lines of Bible text')}</a>` : ''}
    <div id="tcon"></div><h3>Source</h3><p class="hint">${esc(e.source)}</p><button class="btn" data-near="${y}">What else was happening?</button>`);
  connectStudy($('#tcon'), 'event', e.id);
  $('[data-near]').onclick = () => { const st = STREAMS.filter(s => s[1] != null && streamYears(s)[0] <= y && streamYears(s)[1] >= y); $('[data-near]').outerHTML = `<h3>At the same time</h3>${st.map(s => `<button class="chip" style="border-color:${s[4]}" data-act="st:${STREAMS.indexOf(s)}">${esc(s[3])}</button>`).join('')}`; };
}
function bookPanel(i) {
  const [name, y, about] = BOOK_DATES[i], id = bookId(name), les = BOOKLESSONS[name] || BOOKLESSONS[name.replace('Psalms', 'Psalm')] || [], why = BOOK_WHY[i];
  const same = BOOK_DATES.map((b, j) => ({ b, j })).filter(o => o.j !== i && Math.abs(o.b[1] - y) <= 5), pr = prophecyRefs.filter(x => x.refs.some(q => q.r.b === id)).map(x => x.p);
  openPanel(`<h2>${esc(bookName(id))}</h2><p class="meta">On the Timeline: ${esc(bookSpan(i))}. Written about ${bookYear(y)}. Scholars differ on many book dates.</p><p>${esc(about)}.</p>${why ? `<p class="hint">${linkify(why)}</p>` : ''}
    <div class="row"><a class="btn main" href="#/bible/${id}/1">${t('openBible')}</a><a class="btn" href="#/survey/${id}">${ceb('Bible survey')}</a>${i ? `<button class="btn" data-act="book:${i - 1}">← ${esc(bookName(i))}</button>` : ''}${i < 65 ? `<button class="btn" data-act="book:${i + 1}">${esc(bookName(i + 2))} →</button>` : ''}</div>
    ${pr.length ? `<h3>${t('prophecy')}</h3>${pr.map(pChip).join('')}` : ''}${same.length ? `<h3>Written near the same time</h3>${same.map(o => `<button class="chip" data-act="book:${o.j}">${esc(bookName(o.j + 1))}</button>`).join('')}` : ''}
    ${les.length ? `<h3>${t('lessons')}</h3>${les.map(([n, title, c]) => `<a class="chip" href="#/study/lesson/${n}">${n}. ${esc(title)} (${c} verses)</a>`).join('')}` : ''}`);
}
function streamPanel(s) {
  const I = STREAM_INFO[s[5]], p = I.pr && pById(I.pr);
  const [y0, y1] = streamYears(s);
  openPanel(`<h2>${esc(s[3])}</h2><p class="meta">${s[1] == null ? ceb('No date given') : `${fy(y0)} to ${y1 > 2026 ? 'the future' : y1 === 2026 ? 'today' : fy(y1)}`}</p>${p ? pThumb(p) : ''}<p>${linkify(crossGaps(I.d))}</p><h3>Bible</h3><p>${linkify(I.b)}</p><h3>History</h3><p>${linkify(I.h)}</p><h3>Prophecy</h3><p>${linkify(I.p)}</p>${I.s ? STORIES.filter(x => x.id === I.s).map(x => `<a class="btn main" href="#/study/story/${x.id}">Story: ${esc(x.t)}</a>`).join('') : ''}`);
}
