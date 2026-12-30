// What a first visit really downloads before the app can be used, counted in a real Chromium from the compressed answers a
// web server sends, with their headers. tests/speed.test.mjs only adds up the files named in index.html; this counts every
// request: also what js/main.js asks for by itself, the page's own code, style sheets, fonts and the reading font that
// follows at once. Lessons, Bibles and the other parts that load quietly afterwards are reported, not limited.
// Run: node tests/startup-browser.mjs [folder] [--report]     (--report: say the figures, check nothing)
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium, root, output} from './browser-support.mjs';
import {slowServer} from './slow-network-support.mjs';
const LIMIT_KB = 340; // SPEED.md. Do not raise this to pass: load the new part later.
const report = process.argv.includes('--report'), dir = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : root);
const PAGES = {'front page': '', Timeline: '#/time', 'Print Studio': '#/print', Prophecy: '#/prophecy', Teach: '#/teach'};
const READING_FONT = /fot-sans-(regular|bold)\.woff2/;

const server = await slowServer(dir), browser = await chromium.launch(), results = {}, errors = [];
try {
  await Promise.all(Object.entries(PAGES).map(async ([name, hash]) => {
    const context = await browser.newContext({viewport: {width: 390, height: 844}}), page = await context.newPage();
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    const cdp = await context.newCDPSession(page), files = new Map();
    let loaded = false;
    await cdp.send('Network.enable');
    // A request counts when it was asked for before the page had finished loading, or when it is the reading font.
    cdp.on('Network.requestWillBeSent', e => files.set(e.requestId, {url: e.request.url.replace(server.url, '').split('?')[0] || 'index.html', first: !loaded, bytes: 0}));
    cdp.on('Network.loadingFinished', e => { const f = files.get(e.requestId); if (f) f.bytes = e.encodedDataLength; });
    page.on('load', () => { loaded = true; });
    await page.goto(server.url + hash);
    await page.waitForFunction(() => document.querySelector('#view h1'));
    // The quiet downloads have ended when the last part is there.
    await page.waitForFunction(() => laterDone.has('curriculum'), null, {timeout: 60000}); await page.waitForLoadState('networkidle');
    const list = [...files.values()], start = list.filter(f => f.first || READING_FONT.test(f.url)), quiet = list.filter(f => !start.includes(f));
    const kb = files => Math.round(files.reduce((sum, f) => sum + f.bytes, 0) / 1024);
    results[name] = {start: kb(start), files: start.length, quiet: kb(quiet), biggest: start.sort((a, b) => b.bytes - a.bytes).slice(0, 6).map(f => `${f.url} ${Math.round(f.bytes / 1024)}`)};
    await context.close();
  }));
  for (const [name, r] of Object.entries(results)) console.log(`${name}: ${r.start} KB in ${r.files} files to start${report ? '' : ` (limit ${LIMIT_KB} KB)`}, then ${r.quiet} KB quietly. Biggest: ${r.biggest.join(', ')}`);
  await fs.mkdir(output, {recursive: true});
  await fs.writeFile(path.join(output, 'startup-results.json'), JSON.stringify(results, null, 1));
  if (!report) {
    assert.deepEqual(errors, [], 'Page errors');
    for (const [name, r] of Object.entries(results)) {
      assert.ok(r.files > 15, `${name}: only ${r.files} files were counted`); // the counting itself works
      assert.ok(r.start <= LIMIT_KB, `${name} downloads ${r.start} KB before it can be used. See SPEED.md.`);
    }
    console.log('PASS every start page stays within the limit, every request counted');
  }
} finally { await browser.close(); await server.close(); }
