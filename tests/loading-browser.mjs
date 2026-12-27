// No "Loading" stays for ever (owner, v241): a file that stalls or is missing is told and can be tried again, a
// late file is not loaded twice, and the message goes as soon as the page is ready.
// Run:  node tests/loading-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, serve} from './browser-support.mjs';

const server = await serve(root), browser = await chromium.launch(launchOptions);
// `held` files wait until released; `missing` files answer 404.
const open = async () => {
  const context = await browser.newContext({serviceWorkers: 'block', viewport: {width: 1280, height: 800}});
  await context.addInitScript(() => { try { localStorage.setItem('be-new', '0'); } catch {} });
  const page = await context.newPage(), held = new Map(), missing = new Set(), asked = [];
  await context.route('**/*.js*', async route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    asked.push(file);
    if (missing.has(file)) return route.fulfill({status: 404, body: 'Not found'});
    if (held.has(file)) await held.get(file).wait;
    await route.continue();
  });
  const hold = file => { let release; const wait = new Promise(ok => { release = ok; }); held.set(file, {wait}); return () => { held.delete(file); release(); }; };
  await page.goto(server.url + '#/about');
  await page.locator('#view h1').waitFor();
  await page.evaluate(() => { STALL_MS = 1500; }); // the app waits a minute; the test need not
  const go = hash => page.evaluate(h => { location.hash = h; }, hash);
  return {context, page, hold, missing, asked, go};
};

try {
  // ---------- A Bible book that stalls ----------
  {
    const {context, page, hold, asked, go} = await open();
    const release = hold('data/bible/KJV/58.js');
    await go('#/bible/58/4');
    await page.locator('#text', {hasText: 'This book could not be loaded. Check your internet connection and try again.'}).waitFor({timeout: 10000});
    await page.locator('#again').click();
    release();
    await page.locator('#v16').waitFor({timeout: 10000});
    assert.equal(asked.filter(f => f === 'data/bible/KJV/58.js').length, 1, 'the late file is asked for once');
    assert.doesNotMatch(await page.locator('#view').innerText(), /Loading/);
    await context.close();
  }
  // ---------- A missing Bible book, then found ----------
  {
    const {context, page, missing, go} = await open();
    missing.add('data/bible/KJV/58.js');
    await go('#/bible/58/4');
    await page.locator('#again').waitFor({timeout: 10000});
    missing.clear();
    await page.locator('#again').click();
    await page.locator('#v16').waitFor({timeout: 10000});
    await context.close();
  }
  // ---------- A page whose file stalls: the message, Retry, and no second request ----------
  {
    const {context, page, hold, asked, go} = await open();
    const release = hold('data/survey.js');
    await go('#/survey');
    await page.locator('#toast.on', {hasText: 'Loading'}).waitFor();
    await page.locator('#view button', {hasText: 'Retry'}).waitFor({timeout: 10000});
    assert.equal(await page.locator('#toast.on', {hasText: 'Loading'}).count(), 0, 'the Loading note goes with the failure');
    await page.locator('#view button', {hasText: 'Retry'}).click();
    release();
    await page.waitForFunction(() => document.body.dataset.view === 'survey' && !/Could not open|Loading/.test(document.querySelector('#view').innerText), null, {timeout: 10000});
    assert.equal(asked.filter(f => f === 'data/survey.js').length, 1);
    await context.close();
  }
  // ---------- The Loading note goes as soon as the page is ready ----------
  {
    const {context, page, hold, go} = await open();
    const release = hold('data/survey.js');
    await go('#/survey');
    await page.locator('#toast.on', {hasText: 'Loading'}).waitFor();
    const from = Date.now();
    release();
    await page.waitForFunction(() => document.body.dataset.view === 'survey');
    await page.waitForFunction(() => !document.querySelector('#toast').classList.contains('on'), null, {timeout: 600});
    assert.ok(Date.now() - from < 2500, 'gone at once, not after its usual 2.6 seconds');
    await context.close();
  }
  console.log('PASS: a stalled or missing file is told and can be tried again, loaded once, and no Loading note stays.');
} finally {
  await browser.close();
  await server.close();
}
