// Measures the drawn Timeline in a real browser: places of bars, dots and line ends against their years, and everything
// that overlaps or is cut off. It changes nothing.   node tools/audit-timeline.mjs [app folder] [result.json] [quick|full] [screen]
import fs from 'node:fs';
import { chromium, launchOptions, fileURL } from '../tests/browser-support.mjs';
const [dir = process.cwd(), out, part = 'full', only] = process.argv.slice(2), quick = part === 'quick', browser = await chromium.launch(launchOptions);
const SCREENS = { desktop: [1366, 800], tablet: [820, 1180], 'tablet-wide': [1180, 820], phone: [390, 844], 'phone-wide': [844, 390] };
const THEMES = ['classic', 'olive', 'navy', 'burgundy', 'white'], LANGS = ['en', 'tl', 'ceb'];
const runs = [];
for (const screen of Object.keys(SCREENS)) for (const lang of LANGS) runs.push({ screen, lang, theme: THEMES[(runs.length) % 5] });
for (const theme of THEMES) for (const screen of ['desktop', 'phone']) runs.push({ screen, lang: 'en', theme, themeOnly: true });

// Runs inside the page: one picture of the chart as numbers.
function look() {
  const $ = s => [...document.querySelectorAll(s)], rows = document.querySelector('#rows'), R = rows.getBoundingClientRect(), W = rows.clientWidth, G = W < 700 ? 58 : 92;
  const X = y => G + (toU(y) - TL.x) * TL.k, bad = [], add = (kind, what, n = 0) => bad.push([kind, what, Math.round(n * 10) / 10]);
  const box = n => { const b = n.getBoundingClientRect(); return { l: b.left - R.left, r: b.right - R.left, t: b.top - R.top + rows.scrollTop, b: b.bottom - R.top + rows.scrollTop }; };
  const hit = (a, b, m = 1) => Math.min(a.r, b.r, W) - Math.max(a.l, b.l, G) > m && Math.min(a.b, b.b) - Math.max(a.t, b.t) > m;
  // 1. Places. Every bar and dot against the year in its own data.
  const near = (kind, id, got, want) => { if (Math.abs(got - want) > 1.6) add(kind, id, got - want); };
  let checked = 0;
  for (const g of $('#chart .bk')) { const i = +g.dataset.act.slice(5), b = box(g.querySelector('.tb')), [a, z] = BOOK_STORY[i]; near('book start', BOOK_DATES[i][0], b.l, X(astro(storyYear(a)))); if (X(astro(storyYear(z))) - X(astro(storyYear(a))) > 6) near('book end', BOOK_DATES[i][0], b.r, X(astro(storyYear(z)))); checked++; }
  for (const g of $('#chart .ev[data-act^="ev:"]')) { const e = HISTORY.find(h => h.id === g.dataset.act.slice(3)), c = g.querySelector('circle'); if (c) { const b = box(c); near('event dot', e.id, (b.l + b.r) / 2, X(evYear(e))); checked++; } }
  for (const g of $('#chart .who')) { const y = TimelinePeople.years(g.dataset.act), n = y && g.querySelector('.yrs'); if (n) { const b = box(n); near('person start', g.dataset.act, b.l, X(y[0])); if (X(y[1]) - X(y[0]) > 7) near('person end', g.dataset.act, b.r, X(y[1])); checked++; } }
  // 2. Prophecy lines: the drawn curves, their ends and their names.
  const arcs = $('#chart .arc').map(g => { const p = g.querySelector('path[id]'), L = p.getTotalLength(), m = p.getPointAtLength(L / 2), a = p.getPointAtLength(0), b = p.getPointAtLength(L); return { id: g.dataset.act, a: a.x, b: b.x, y: m.y, pts: Math.abs(b.x - a.x) > 24 ? [...Array(41)].map((_, i) => p.getPointAtLength(L * i / 40)) : [] }; }).filter(o => o.pts.length);
  let same = 0; const twins = [];
  for (let i = 0; i < arcs.length; i++) for (let j = i + 1; j < arcs.length; j++) {
    const m = arcs[i], n = arcs[j], over = Math.min(Math.max(m.a, m.b), Math.max(n.a, n.b)) - Math.max(Math.min(m.a, m.b), Math.min(n.a, n.b)); if (over < 24) continue;
    // The distance from a point of one line to the nearest piece of the other.
    const far = (q, P) => { let d = 1e9; for (let t = 1; t < P.length; t++) { const u = P[t - 1], v = P[t], dx = v.x - u.x, dy = v.y - u.y, f = Math.max(0, Math.min(1, ((q.x - u.x) * dx + (q.y - u.y) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(u.x + f * dx - q.x, u.y + f * dy - q.y)); } return d; };
    let close = 0; for (let k = 2; k < 40; k += 2) if (far(m.pts[k], n.pts) < 3) close++;
    if (close >= 10) { same++; twins.push(m.id.slice(3) + '=' + n.id.slice(3)); }
  }
  const names = $('#chart .atx').map(t => { const n = t.getNumberOfChars(), cs = []; for (let i = 0; i < n; i++) { try { const e = t.getExtentOfChar(i), c = { l: e.x, r: e.x + e.width, t: e.y, b: e.y + e.height }; if (e.width && i % 2 === 0) cs.push(c); } catch {} } return { s: t.textContent, cs }; }), nameHits = [];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (names[i].cs.some(a => names[j].cs.some(b => hit({ ...a, t: a.t + 3, b: a.b - 3 }, { ...b, t: b.t + 3, b: b.b - 3 }, 1)))) nameHits.push(names[i].s + ' × ' + names[j].s);
  // 3. Things drawn on top of each other in the rows.
  const things = [...$('#chart .bk .fr'), ...$('#chart .ev > rect'), ...$('#chart .who .fr'), ...$('#chart .more rect'), ...$('#chart .bar > rect:first-of-type'), ...$('#chart .trb .hit'), ...$('#chart .trh rect')].map(n => ({ id: n.closest('[data-act]')?.dataset.act || 'head', ...box(n) })).filter(o => o.r > G && o.l < W).sort((a, b) => a.t - b.t);
  for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length && things[j].t < things[i].b; j++) if (things[i].id !== things[j].id && hit(things[i], things[j], 1.5)) add('overlap', things[i].id + ' × ' + things[j].id);
  // 4. Words wider than their own box, and year marks that touch.
  for (const [sel, frame] of [['.bk', '.fr'], ['.ev', 'rect'], ['.who', '.fr'], ['.chap', 'rect']]) for (const g of $('#chart ' + sel)) { const f = g.querySelector(frame), ts = [...g.querySelectorAll(':scope > text')]; if (!f) continue; const b = box(f); for (const t of ts) { const q = box(t); if (q.r - b.r > 2 && b.r < W - 1) add('cut text', g.dataset.act, q.r - b.r); } }
  const ticks = $('#ticks text').map(t => ({ s: t.textContent, ...box(t) })).filter(o => o.s && o.r > G && o.l < W).sort((a, b) => a.l - b.l);
  for (let i = 1; i < ticks.length; i++) if (ticks[i].l < ticks[i - 1].r - .5) add('year marks touch', ticks[i - 1].s + ' × ' + ticks[i].s, ticks[i - 1].r - ticks[i].l);
  for (const t of ticks) if (t.r > W + 2) add('year mark cut', t.s, t.r - W);
  // 5. Room: the height of each row and how much of the part on screen is used.
  const drawn = new Set(arcs.map(a => a.id)), lab = names.length;
  return { bad, checked, arcs: arcs.length, twins, lines: drawn.size, names: lab, nameHits, height: +document.querySelector('#chart').getAttribute('height'), short: names.filter(n => n.s.endsWith('…')).length };
}
if (only) runs.splice(0, runs.length, ...runs.filter(r => r.screen === only));
const total = {}, detail = [];
await Promise.all([0].map(async w => { for (let r = w; r < runs.length; r++) {
  const { screen, lang, theme, themeOnly } = runs[r], [width, height] = SCREENS[screen]; if (quick && (lang !== 'en' || themeOnly)) continue;
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', offline: true, hasTouch: /phone|tablet/.test(screen) }), page = await ctx.newPage(), errors = [];
  await ctx.addInitScript(([l, t]) => { if (location.protocol === 'file:') { localStorage.setItem('be-lang', l); localStorage.setItem('be-theme', t); } }, [lang, theme]); page.on('pageerror', e => errors.push(String(e)));
  await page.goto(fileURL(dir) + '#/time'); await page.locator('#chart .who').first().waitFor({ state: 'attached' }); await page.waitForTimeout(400);
  for (const mode of ['era', 'true']) for (const cross of [33, 30]) {
    if (themeOnly && (mode === 'true' || cross === 30)) continue;
    await page.evaluate(([m, c]) => { document.querySelector(`[data-scale="${m}"]`).click(); document.querySelector(`[data-cross="${c}"]`).click(); }, [mode, cross]);
    const n = await page.evaluate(() => SEGS.length);
    for (const level of ['all', 'start', 'era', 'third', 'tenth', 'max']) for (let i = 0; i < (level === 'all' ? 1 : n); i++) {
      if (themeOnly && level !== 'all' && level !== 'era') continue;
      const res = await page.evaluate(async ([look, level, i]) => {
        const W = document.querySelector('#rows').clientWidth, G = W < 700 ? 58 : 92, a = toU(SEGS[i][1]), b = toU(SEGS[i][2] - 1e-6), min = (W - G) / SPAN, one = (W - G) / (b - a), top = TL.scale === 'true' ? 60 : 24;
        TL.k = Math.max(min, Math.min(top, { all: min, start: min * 2.6, era: one, third: one * 3, tenth: one * 10, max: top }[level])); const mid = (a + b) / 2;
        TL.x = Math.max(0, Math.min(SPAN - (W - G) / TL.k, mid - (W - G) / TL.k / 2)); TL.sel = null;
        document.querySelector('#layers input').dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { era: SEGS[i][0], ...(0, eval)('(' + look + ')')() };
      }, [look.toString(), level, i]);
      const key = `${screen} ${mode} ${level}`, t = total[key] ||= { views: 0, checked: 0, misplaced: 0, overlap: 0, cut: 0, ticks: 0, lines: 0, twins: 0, names: 0, nameHits: 0, tall: 0 };
      t.views++; t.checked += res.checked; t.lines += res.arcs; t.twins += res.twins.length; t.names += res.names; t.nameHits += res.nameHits.length; t.tall = Math.max(t.tall, res.height);
      for (const [k] of res.bad) t[/start|end|dot/.test(k) ? 'misplaced' : k === 'overlap' ? 'overlap' : k === 'cut text' ? 'cut' : 'ticks']++;
      if (res.bad.length || res.twins.length || res.nameHits.length) detail.push({ screen, lang, theme, mode, cross, level, era: res.era, bad: res.bad, twins: res.twins, nameHits: res.nameHits });
    }
  }
  if (errors.length) detail.push({ screen, lang, theme, errors }); console.log('done', screen, lang, theme); await ctx.close();
} }));
await browser.close();
const sum = Object.values(total).reduce((a, t) => { for (const k in t) a[k] = k === 'tall' ? Math.max(a[k] || 0, t[k]) : (a[k] || 0) + t[k]; return a; }, {});
console.table(Object.fromEntries(Object.entries(total).sort())); console.log('ALL', JSON.stringify(sum));
if (out) fs.writeFileSync(out, JSON.stringify({ sum, total, detail }));
