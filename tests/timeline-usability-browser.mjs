// Timeline usability and words (v263): shortened names take only the free room and never overlap, the full name is on
// hover, the legend explains the +N groups, Tagalog and Cebuano show their own book and event names, a new reader who
// followed a link to the Timeline is shown the way to Home once, and the three hero buttons of Home line up.
// Run:  node tests/timeline-usability-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL, serve} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async (lang, width, height) => {
  const context = await browser.newContext({viewport: {width, height}, offline: true}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  if (lang) await page.addInitScript(l => { if (!localStorage.getItem('be-lang')) localStorage.setItem('be-lang', l); }, lang);
  await page.goto(app + '#/time');
  await page.locator('#chart g.ev').first().waitFor({timeout: 60000});
  return page;
};
const chart = page => page.evaluate(() => {
  const boxes = [...document.querySelectorAll('#chart g.ev > rect')].map(x => x.getBoundingClientRect()).filter(x => x.width);
  let over = 0;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) over++;
  }
  const events = [...document.querySelectorAll('#chart g.ev[data-act^="ev:"]')];
  const short = events.filter(g => g.querySelector('text').textContent.endsWith('…'));
  // A shortened name may not stand beside free room: the next label on its line is closer than two more letters.
  const all = [...document.querySelectorAll('#chart g.ev > rect, #chart g.bk > rect.fr')].map(x => x.getBoundingClientRect()).filter(x => x.width);
  const roomy = short.filter(g => { const a = g.querySelector('rect').getBoundingClientRect(); const next = Math.min(...all.filter(b => Math.abs(b.top - a.top) < 3 && b.left > a.left + 1).map(b => b.left)); return Number.isFinite(next) && next - a.right > 20; }).map(g => g.getAttribute('aria-label'));
  return {over, roomy, events: events.length, short: short.length, untitled: short.filter(g => g.querySelector('title')?.textContent !== g.getAttribute('aria-label').replace(/, [^,]*$/, '')).length,
    books: [...document.querySelectorAll('#chart g.bk .sn')].map(x => x.textContent), labels: events.map(g => g.getAttribute('aria-label')),
    more: [...document.querySelectorAll('#chart g.more')].map(g => g.querySelector('title')?.textContent.split('\n').length === +g.querySelector('text').textContent.slice(1))};
});

try {
  for (const [width, height] of [[390, 844], [1366, 900]]) for (const lang of ['en', 'tl', 'ceb']) {
    const page = await open(lang, width, height), seen = await chart(page), at = `${lang} ${width}`;
    assert.equal(seen.over, 0, at + ': labels overlap');
    assert.equal(seen.untitled, 0, at + ': a shortened name without its full name on hover');
    assert.ok(seen.events > 20, at + ': events drawn ' + seen.events);
    assert.deepEqual(seen.roomy, [], at + ': names shortened although there is room');
    if (width > 1000) assert.equal(seen.short, 0, at + ': a wide screen shows every name');
    assert.ok(seen.more.every(Boolean), at + ': a +N group does not name all it holds');
    if (lang === 'tl') {
      assert.ok(seen.labels.some(x => x.startsWith('Paglalang,')), at + ': events in Tagalog');
      if (width > 1000) assert.ok(seen.books.includes('Deuteronomio') && !seen.books.includes('Deuteronomy'), at + ': Tagalog book names ' + seen.books);
    }
    if (lang === 'ceb') assert.ok(seen.labels.every(x => !x.startsWith('The Flood,')), at + ': events in Cebuano');
    await page.locator('#keyb').click();
    await page.locator('.tlkey').waitFor();
    const key = await page.locator('.tlkey').innerText();
    assert.ok(key.includes('+3') && key.includes('+4 ›'), at + ': the legend explains the groups');
    await page.context().close();
  }
  // A fresh visitor who followed a link: the hint shows, is dismissed for good, and never returns after Home.
  for (const way of ['dismiss', 'home']) {
    const page = await open(null, 390, 844);
    assert.equal(await page.locator('.newhint a[href="#/home"]').count(), 1, 'a new visitor on a Timeline link sees the hint');
    if (way === 'dismiss') await page.locator('.newhint button').click();
    else { await page.locator('.newhint a').click(); await page.locator('.hhero').waitFor(); await page.goto(app + '#/time'); }
    await page.reload(); await page.locator('#chart g.ev').first().waitFor();
    assert.equal(await page.locator('.newhint').count(), 0, way + ': the hint came back');
    await page.context().close();
  }
  // A returning reader, and a new one who started at Home, see no hint. The three hero buttons line up.
  for (const [width, height] of [[1366, 800], [820, 1180], [844, 390]]) {
    const context = await browser.newContext({viewport: {width, height}, offline: true}), page = await context.newPage();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    await page.goto(app + '#/about');
    await page.evaluate(() => localStorage.setItem('be-last', JSON.stringify({b: 19, c: 119})));
    await page.goto(app + '#/home'); await page.locator('.hbtns [data-continue]').waitFor();
    const [a, b, c] = await page.locator('.hbtns .hbtn').evaluateAll(all => all.map(x => x.getBoundingClientRect().toJSON()));
    assert.ok(Math.abs(b.top - c.top) < 1 && Math.abs(b.width - c.width) < 1, `${width}: the two buttons share one line evenly`);
    assert.ok(Math.abs(a.left - b.left) < 1 && Math.abs(a.right - c.right) < 1 && a.bottom < b.top, `${width}: Continue spans them`);
    await page.goto(app + '#/time'); await page.locator('#chart g.ev').first().waitFor();
    assert.equal(await page.locator('.newhint').count(), 0, width + ': no hint after Home');
    await context.close();
  }
  // The Timeline's files are asked for beside the history data, not after it (one more trip on a slow line).
  {
    const server = await serve(root), context = await browser.newContext({serviceWorkers: 'block'}), page = await context.newPage();
    let release; const held = new Promise(ok => release = ok), asked = [];
    page.on('request', r => asked.push(r.url()));
    await page.route(/data\/history\.js/, async r => { await held; await r.continue(); });
    await page.goto(server.url + '#/time', {waitUntil: 'domcontentloaded'});
    const beside = () => asked.some(u => u.includes('js/timeline.js'));
    for (let i = 0; i < 100 && !beside(); i++) await page.waitForTimeout(100);
    assert.ok(beside(), 'js/timeline.js waited for data/history.js');
    release(); await page.locator('#chart g.ev').first().waitFor({timeout: 60000});
    await context.close(); await server.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS  Timeline names, legend, translations, new-visitor hint and Home buttons');
} finally { await browser.close(); }
