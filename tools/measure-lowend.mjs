// Measures the app as an old computer or a phone on a poor connection would meet it.
//   node tools/measure-lowend.mjs [app folder] [--json file]
// Times are from this computer with the processor slowed by Chrome; compare two runs on the same computer, not with a
// real phone. The server imitates the speed and compression of the published site, over HTTP/1.1.
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions} from '../tests/browser-support.mjs';
import {slowServer} from '../tests/slow-network-support.mjs';

const args = process.argv.slice(2), at = args.indexOf('--json'), json = at < 0 ? null : args.splice(at, 2)[1];
const app = path.resolve(args[0] || '.'), rows = [];
const note = (what, value, unit) => { rows.push({what, value, unit}); console.log(`${what.padEnd(68)} ${String(value).padStart(8)} ${unit}`); };
const browser = await chromium.launch(launchOptions);
const median = list => [...list].sort((a, b) => a - b)[list.length >> 1];
const open = async (profile, cpu = 1) => {
  const server = await slowServer(app, profile);
  const context = await browser.newContext({viewport: {width: 390, height: 780}}), page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', {rate: cpu});
  return {server, context, page, cdp, close: async () => { await context.close(); await server.close(); }};
};
const timed = async fn => { const t = Date.now(); await fn(); return Date.now() - t; };
const goto = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
const found = page => page.waitForFunction(() => /verse|could not/.test(document.querySelector('#prog')?.textContent || ''), null, {timeout: 600000});
const chapter = page => page.locator('#text [data-ref]').first().waitFor({timeout: 600000});
const drawn = page => page.locator('#chart .arc').first().waitFor({state: 'attached', timeout: 600000});

try {
  for (const profile of ['slow', 'verySlow']) {
    const x = await open(profile);
    note(`${profile}: first visit until the Timeline is drawn`, await timed(async () => { await x.page.goto(x.server.url + '#/time', {waitUntil: 'commit'}); await drawn(x.page); }), 'ms');
    note(`${profile}: downloaded for that first visit`, Math.round(x.server.net.sent / 1024), 'KB');
    await x.close();
  }
  {
    const x = await open('fast');
    await x.page.goto(x.server.url + '#/study'); await x.page.locator('#view h1').waitFor();
    x.server.use('slow');
    note('slow: search the whole Bible (first time)', await timed(async () => { await goto(x.page, '#/search/shepherd'); await found(x.page); }), 'ms');
    await x.close();
  }
  {
    const x = await open('fast');
    await x.page.goto(x.server.url + '#/study'); await x.page.locator('#view h1').waitFor();
    x.server.use('slow');
    const books = () => x.server.net.requests.filter(r => r.startsWith('data/bible/')).length;
    await goto(x.page, '#/search/shepherd');
    while (!books()) await x.page.waitForTimeout(50); // leave as soon as the first books are on their way
    const asked = books(), before = x.server.net.sent;
    note('slow: leave that search at once, then open John 3', await timed(async () => { await goto(x.page, '#/bible/43/3'); await chapter(x.page); }), 'ms');
    await x.page.waitForTimeout(12000);
    note('slow: Bible book files asked for by the search before leaving', asked, 'files');
    note('slow: Bible book files asked for after leaving it (John 3 itself is 1)', books() - asked, 'files');
    note('slow: downloaded after leaving the search', Math.round((x.server.net.sent - before) / 1024), 'KB');
    await x.close();
  }
  for (const cpu of [4, 6]) {
    const start = [], pages = {Prophecy: [], 'Bible chapter': [], 'Lessons': [], 'Search again': []};
    for (let run = 0; run < 5; run++) {
      const x = await open('fast', cpu);
      start.push(await timed(async () => { await x.page.goto(x.server.url + '#/time', {waitUntil: 'commit'}); await drawn(x.page); }));
      await goto(x.page, '#/search/shepherd'); await found(x.page); await goto(x.page, '#/about');
      await x.page.waitForTimeout(1500); // the About page quotes verses; let it finish before timing the next page
      pages.Prophecy.push(await timed(async () => { await goto(x.page, '#/prophecy'); await x.page.waitForFunction(() => document.body.dataset.view === 'prophecy' && document.querySelector('#view h1')); }));
      pages['Bible chapter'].push(await timed(async () => { await goto(x.page, '#/bible/19/23'); await chapter(x.page); }));
      pages.Lessons.push(await timed(async () => { await goto(x.page, '#/study/lesson'); await x.page.waitForFunction(() => document.body.dataset.view === 'study' && document.querySelector('#view h1')); }));
      pages['Search again'].push(await timed(async () => { await goto(x.page, '#/search/grace'); await found(x.page); }));
      await x.close();
    }
    note(`processor ${cpu}× slower: start until the Timeline is drawn`, median(start), 'ms');
    for (const [name, list] of Object.entries(pages)) note(`processor ${cpu}× slower: open ${name}`, median(list), 'ms');
  }
  {
    const x = await open('fast', 4);
    await x.cdp.send('Performance.enable');
    const heap = async () => { await x.cdp.send('HeapProfiler.collectGarbage'); const m = await x.cdp.send('Performance.getMetrics'); return Math.round(m.metrics.find(i => i.name === 'JSHeapUsedSize').value / 1048576); };
    await x.page.goto(x.server.url + '#/time'); await drawn(x.page);
    note('memory in use after opening', await heap(), 'MB');
    for (const hash of ['#/prophecy', '#/bible/43/3', '#/study/lesson', '#/calendar', '#/hymnal', '#/control', '#/map', '#/print']) { await goto(x.page, hash); await x.page.waitForTimeout(1500); }
    await goto(x.page, '#/search/shepherd'); await found(x.page); await goto(x.page, '#/about');
    note('memory after a tour of the app and one search', await heap(), 'MB');
    await x.close();
  }
} finally {
  await browser.close();
}
if (json) fs.writeFileSync(json, JSON.stringify(rows, null, 2));
