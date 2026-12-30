// Before-and-after pictures of the Timeline.   node tools/audit-timeline-pictures.mjs <before folder> <after folder> <output folder>
import fs from 'node:fs';
import { chromium, launchOptions, fileURL } from '../tests/browser-support.mjs';
const [before, after, out] = process.argv.slice(2), browser = await chromium.launch(launchOptions); fs.mkdirSync(out, { recursive: true });
const D = [1366, 800], jobs = [];
const names = ['Creation', 'Exodus-Judges', 'Kings', 'Exile-Return', 'Silence-Years', 'Jesus', 'Church-Martyrs', 'Canon-Empire', 'Dark-Ages', 'Reformation-Modern', 'Rapture', 'Tribulation', 'Armageddon', 'Millennium', 'Satan-Released', 'Gog-and-Magog', 'White-Throne', 'Eternity'];
names.forEach((n, i) => jobs.push({ n: `era-${String(i + 1).padStart(2, '0')}-${n}`, size: D, era: i }));
jobs.push({ n: 'all-even-eras', size: D }, { n: 'all-true-years', size: D, mode: 'true' }, { n: 'jesus-true-years', size: D, mode: 'true', era: 5 }, { n: 'jesus-AD30', size: D, era: 5, cross: 30 }, { n: 'selected-virgin', size: D, act: 'pr:virgin' }, { n: 'selected-woman', size: D, act: 'pr:woman' }, { n: 'book-matthew', size: D, act: 'book:39' }, { n: 'book-revelation', size: D, act: 'book:65' },
  { n: 'phone-kings', size: [390, 844], era: 2, theme: 'olive', lang: 'tl' }, { n: 'phone-jesus', size: [390, 844], era: 5, theme: 'white', lang: 'ceb' }, { n: 'phone-all', size: [390, 844], theme: 'navy' }, { n: 'phone-landscape-exile', size: [844, 390], era: 3, theme: 'burgundy' }, { n: 'tablet-start', size: [820, 1180], start: true, theme: 'navy', lang: 'tl' }, { n: 'tablet-landscape-kings', size: [1180, 820], era: 2, theme: 'burgundy', lang: 'ceb' }, { n: 'desktop-olive-start', size: D, start: true, theme: 'olive' }, { n: 'desktop-white-start', size: D, start: true, theme: 'white', lang: 'ceb' });
async function shot(dir, j) {
  const ctx = await browser.newContext({ viewport: { width: j.size[0], height: j.size[1] }, reducedMotion: 'reduce', offline: true }), page = await ctx.newPage();
  await ctx.addInitScript(([l, t, c]) => { if (location.protocol === 'file:') { localStorage.setItem('be-lang', l); localStorage.setItem('be-theme', t); if (c) localStorage.setItem('be-cross', c); } }, [j.lang || 'en', j.theme || 'classic', j.cross]);
  await page.goto(fileURL(dir) + '#/time'); await page.locator('#chart .who').first().waitFor({ state: 'attached' }); await page.waitForTimeout(300);
  if (j.mode) await page.evaluate(m => document.querySelector(`[data-scale="${m}"]`).click(), j.mode);
  if (j.cross) await page.evaluate(m => document.querySelector(`[data-cross="${m}"]`).click(), j.cross);
  if (!j.start) await page.evaluate(i => { const W = document.querySelector('#rows').clientWidth, G = W < 700 ? 58 : 92, a = i == null ? 0 : toU(SEGS[i][1]), b = i == null ? SPAN : toU(SEGS[i][2] - 1e-6), m = i == null ? 0 : (b - a) * .15; TL.k = Math.max((W - G) / SPAN, (W - G) / (b - a + 2 * m)); TL.x = Math.max(0, Math.min(SPAN - (W - G) / TL.k, a - m)); document.querySelector('#layers input').dispatchEvent(new Event('change', { bubbles: true })); }, j.era);
  await page.waitForTimeout(250);
  if (j.act) { await page.evaluate(a => { const n = document.querySelector(`#chart [data-act="${a}"]`) || document.querySelector(`#chart .arc[data-act*="${a.slice(3)}"]`), b = document.createElement('button'); b.dataset.act = a; document.querySelector('#panel').append(b); b.click(); b.remove(); }, j.act); await page.waitForTimeout(700); }
  const b = await page.screenshot({ type: 'jpeg', quality: 80 }); await ctx.close(); return b.toString('base64');
}
const queue = [...jobs]; await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = queue.shift());) {
  const [a, b] = [await shot(before, j), await shot(after, j)], tall = j.size[1] > j.size[0], page = await browser.newPage({ viewport: { width: tall ? j.size[0] * 2 + 12 : j.size[0], height: tall ? j.size[1] + 30 : j.size[1] * 2 + 60 } });
  await page.setContent(`<body style="margin:0;background:#fff;font:700 18px sans-serif;display:flex;gap:12px;flex-direction:${tall ? 'row' : 'column'};${tall ? '' : 'gap:0'}">${[['BEFORE (v258, published)', a], ['AFTER (v259, waiting for approval)', b]].map(([t, x]) => `<div><div style="height:30px;line-height:30px;padding-left:8px">${t}</div><img style="display:block" src="data:image/jpeg;base64,${x}"></div>`).join('')}`);
  await page.waitForTimeout(100); fs.writeFileSync(`${out}/${j.n}.jpg`, await page.screenshot({ type: 'jpeg', quality: 70 })); await page.close();
} })); await browser.close();
