// Measures what the published website (or any address) really downloads on a first visit, as Chrome counts it: compressed
// bytes with headers. Nothing is simulated. Use:
//   node tools/measure-live.mjs [address] [--slow] [--json file]
// "First page" is every byte asked for before the page's load event; "quietly after" is what follows it.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const args = process.argv.slice(2), json = args.includes('--json') ? args[args.indexOf('--json') + 1] : '';
const url = args.find(a => /^https?:/.test(a)) || 'https://prexyll.github.io/Bible-Encyclopedia/';
let playwright;
try { playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch { playwright = await import('playwright'); }
const { chromium } = playwright.default || playwright;
const browser = await chromium.launch();
const out = {};
for (const [name, hash] of [['front page', ''], ['timeline', '#/time'], ['Print Studio', '#/print']]) {
  const context = await browser.newContext({ serviceWorkers: 'allow' }), page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Performance.enable');
  if (args.includes('--slow')) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50000, uploadThroughput: 25000 });
  const files = new Map(); let loadAt = Infinity;
  cdp.on('Network.requestWillBeSent', q => files.set(q.requestId, { url: q.request.url, at: q.timestamp, bytes: 0 }));
  cdp.on('Network.loadingFinished', q => { const f = files.get(q.requestId); if (f) f.bytes = q.encodedDataLength; });
  cdp.on('Page.loadEventFired', q => { loadAt = q.timestamp; });
  await cdp.send('Page.enable');
  await page.goto(url + hash, { waitUntil: 'load', timeout: 180000 });
  await page.waitForTimeout(args.includes('--slow') ? 15000 : 6000);
  const all = [...files.values()].filter(f => f.url.startsWith('http')), sum = l => +(l.reduce((n, f) => n + f.bytes, 0) / 1024).toFixed(1);
  const first = all.filter(f => f.at <= loadAt), after = all.filter(f => f.at > loadAt);
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByName('first-contentful-paint')[0]; return { fcp: Math.round(p?.startTime || 0), ready: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
  const heap = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'JSHeapUsedSize').value;
  out[name] = { firstKB: sum(first), firstFiles: first.length, afterKB: sum(after), afterFiles: after.length, ...nav, heapMB: +(heap / 1048576).toFixed(1),
    biggest: first.sort((a, b) => b.bytes - a.bytes).slice(0, 60).map(f => [f.url.replace(url, ''), +(f.bytes / 1024).toFixed(1)]) };
  console.log(`${name}: first page ${out[name].firstKB} KB in ${first.length} files, quietly after ${out[name].afterKB} KB in ${after.length} files; paint ${nav.fcp} ms, load ${nav.load} ms, heap ${out[name].heapMB} MB`);
  await context.close();
}
await browser.close();
if (json) fs.writeFileSync(json, JSON.stringify(out, null, 1));
