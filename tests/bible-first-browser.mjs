// The words of a Bible chapter open at once; the link numbers, prophecy marks and notes come later and move nothing (v260).
// Run:  node tests/bible-first-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root} from './browser-support.mjs';
import {slowServer} from './slow-network-support.mjs';

const browser = await chromium.launch(launchOptions), served = await slowServer(root), errors = [];
served.use('fast');
try {
  const page = await (await browser.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'})).newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  let open; const gate = new Promise(ok => { open = ok; }), held = [];
  await page.route(/data\/(xrefs|passage-notes|curriculum-lessons|lessons|tsk\/43)\.js/, async r => { held.push(r.request().url()); await gate; await r.continue(); });
  await page.goto(served.url + '#/bible/43/3', {waitUntil: 'commit'}); // the page is not "loaded" while files are held
  await page.locator('#v36').waitFor({state: 'attached', timeout: 15000});
  assert.match(await page.locator('#v16').textContent(), /For God so loved the world/);
  assert.equal(await page.locator('#text small').count(), 0, 'the marks cannot be here yet');
  await page.locator('#v30').evaluate(x => x.scrollIntoView({block: 'start'}));
  const at = () => page.locator('#v30').evaluate(x => Math.round(x.getBoundingClientRect().top)), before = await at();
  open();
  await page.locator('#v16 .xn').waitFor({state: 'attached'});
  await page.waitForFunction(() => tskCache[43] && +document.querySelector('#v16 .xn').textContent > 20);
  assert.ok(held.length >= 3);
  assert.ok(Math.abs(await at() - before) <= 2, `the verse being read moved from ${before} to ${await at()}`);
  assert.equal(await page.locator('#v16 .xn').count(), 1);
  // The next chapter has its marks from the start.
  await page.evaluate(() => { location.hash = '#/bible/43/4'; });
  await page.waitForFunction(() => currentPage === '#/bible/43/4' && document.querySelector('#text .xn'));
  // Without the marks files the chapter can still be read.
  const poor = await (await browser.newContext({serviceWorkers: 'block'})).newPage();
  poor.on('pageerror', e => errors.push(e.stack || e.message));
  await poor.route(/data\/(xrefs|tsk\/43)\.js/, r => r.abort());
  await poor.goto(served.url + '#/bible/43/3'); await poor.locator('#v36').waitFor({state: 'attached'}); await poor.waitForTimeout(800);
  assert.match(await poor.locator('#v16').textContent(), /For God so loved the world/);
  assert.deepEqual(errors, []);
  console.log('PASS the words of a chapter first; marks later, without moving the verse; readable without them');
} finally { await browser.close(); await served.close(); }
