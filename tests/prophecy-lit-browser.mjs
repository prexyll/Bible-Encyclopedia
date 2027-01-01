// Prophecy lines named in an open list stay lit, also when both their ends are off the screen (the side panel narrows
// the chart and can push them off). Found by Full Regression on 2027-01-01; the fault was also in v263.
// Run:  node tests/prophecy-lit-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(process.env.APP_ROOT || root), browser = await chromium.launch(launchOptions), errors = [];
try {
  for (const [width, height, touch] of [[1366, 800, false], [390, 844, true]]) {
    const context = await browser.newContext({viewport: {width, height}, isMobile: touch, hasTouch: touch, offline: true}), page = await context.newPage();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    await page.goto(app + '#/time');
    await page.waitForFunction(() => document.querySelector('#chart .arc') && typeof TL !== 'undefined' && TL.k > 0, null, {timeout: 60000});
    const frame = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    // Only years BC on the screen: these three prophecies are all given after them.
    await page.evaluate(() => { TL.k = (document.querySelector('#rows').clientWidth - 40) / (toU(-400) - toU(-1500)); TL.x = toU(-1500); location.hash = '#/study'; });
    await page.waitForFunction(() => !document.querySelector('#chart'));
    await page.evaluate(() => { location.hash = '#/time'; });
    await page.locator('#chart .arc').first().waitFor({state: 'attached'});
    await page.waitForTimeout(500); await frame();
    const ids = ['newjerusalem', 'sheep', 'whitethrone'];
    await page.evaluate(ids => { const b = document.createElement('button'); b.dataset.act = 'ends:' + ids; document.querySelector('#pbody').append(b); b.click(); }, ids);
    await page.locator('#pbody .endl [data-act^="pr:"]').first().waitFor();
    await page.waitForTimeout(600); await frame();
    const lit = await page.locator('#chart .arc.on').evaluateAll(all => all.flatMap(g => g.dataset.act.slice(g.dataset.act.indexOf(':') + 1).split(',')));
    assert.deepEqual(ids.filter(id => !lit.includes(id)), [], `${width} wide: listed lines that are not lit`);
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS listed prophecy lines stay lit');
} finally { await browser.close(); }
