// Stress test: many quick moves in a chosen-at-random order, on a slowed processor and a slow connection, so that
// searches, loading and animations are still running when the next move comes.
// Run:  node tests/run.mjs stress        SEED=123 STEPS=400 repeats or lengthens a run; the seed is printed.
import assert from 'node:assert/strict';
import {chromium, launchOptions, root} from './browser-support.mjs';
import {slowServer, PAGES} from './slow-network-support.mjs';

const SEED = Number(process.env.SEED || 1 + Math.floor(Math.random() * 1e6)), STEPS = Number(process.env.STEPS || 250);
let state = SEED;
const random = n => { state = (state * 48271) % 2147483647; return state % n; };
const pick = list => list[random(list.length)];
const WORDS = ['love', 'faith', 'grace', 'shepherd', 'Jerusalem', 'covenant', 'zzzz', 'john 3:16'];
// Each does something on the page if the thing is there, and reports whether it did, so that the run can prove it acted.
const ACTIONS = {
  'search range': () => { const b = document.querySelectorAll('#rg [data-r]'); if (!b.length) return false; b[Math.floor(Math.random() * b.length)].click(); return true; },
  'language': () => { const b = document.querySelectorAll('#langs [data-lang]'); b[Math.floor(Math.random() * b.length)].click(); return true; },
  'zoom': () => { const b = document.querySelector(Math.random() < .5 ? '#zi' : '#zo'); if (!b) return false; b.click(); return true; },
  'timeline arrow': () => { const b = document.querySelector('#goR:not([hidden]), #goL:not([hidden])'); if (!b) return false; b.click(); return true; },
  'back': () => { const b = document.querySelector('#back'); if (!b || b.hidden || b.disabled) return false; b.click(); return true; },
  'open panel': () => { const b = document.querySelector('#view [data-act]'); if (!b) return false; b.dispatchEvent(new MouseEvent('click', {bubbles: true})); return true; },
  'close panel': () => { const p = document.querySelector('#panel'), b = document.querySelector('#pclose'); if (!p || p.hidden || !b) return false; b.click(); return true; },
};

const server = await slowServer(root), browser = await chromium.launch(launchOptions);
const done = {pages: 0}, log = [];
try {
  const context = await browser.newContext({viewport: {width: 1280, height: 800}});
  const pages = [await context.newPage(), await context.newPage()]; // two windows working at the same time
  let loads = 0;
  for (const page of pages) {
    page.on('load', () => loads++);
    page.on('dialog', d => d.dismiss());
    page.on('crash', () => { throw new Error('a page crashed'); });
    await page.goto(server.url + '#/time');
    await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', {rate: 4});
  }
  server.net.latency = 40; server.net.bytesPerSecond = 2e6;
  console.log(`SEED=${SEED} STEPS=${STEPS}`);
  for (let i = 0; i < STEPS; i++) {
    const page = pages[random(5) ? 0 : 1];
    if (random(2)) {
      const hash = random(5) ? '#/' + pick(PAGES) : '#/search/' + encodeURIComponent(pick(WORDS));
      log.push(hash); done.pages++;
      await page.evaluate(h => { location.hash = h; }, hash);
    } else {
      const name = pick(Object.keys(ACTIONS));
      if (await page.evaluate(ACTIONS[name])) { done[name] = (done[name] || 0) + 1; log.push(name); }
    }
    await page.waitForTimeout(pick([0, 0, 30, 100, 250, 600]));
  }
  // After all that the app must still answer, in both windows.
  server.net.latency = 0; server.net.bytesPerSecond = Infinity;
  for (const page of pages) {
    await page.evaluate(() => { location.hash = '#/about'; });
    await page.locator('#view #fot-version').waitFor({timeout: 60000});
    await page.evaluate(() => { location.hash = '#/bible/43/3'; });
    await page.locator('#text [data-ref]').first().waitFor({timeout: 60000});
  }
  await pages[0].waitForTimeout(3000); // let anything still running finish, and fail if it throws
  assert.equal(loads, pages.length, 'a page reloaded itself');
  assert.ok(done.pages > STEPS / 3 && Object.keys(done).length >= 6, 'too little was really done: ' + JSON.stringify(done));
  console.log('done:', JSON.stringify(done));
} catch (error) {
  console.error('last moves:', log.slice(-25).join('  '));
  throw error;
} finally {
  await browser.close();
  await server.close();
}
console.log('PASS stress: the app stayed usable through quick, overlapping moves');
