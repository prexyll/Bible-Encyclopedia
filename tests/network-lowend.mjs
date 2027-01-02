// Poor and lost internet while the app is used: no blank screen, no endless waiting, nothing blocked, and it
// recovers. (Updates over a poor connection are covered by update-browser and offline-browser.)
// Run:  node tests/run.mjs lowend
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium, launchOptions, root} from './browser-support.mjs';
import {slowServer} from './slow-network-support.mjs';

const server = await slowServer(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async hash => {
  Object.assign(server.net, {offline: false, fail: null, stall: null});
  server.use('fast');
  const context = await browser.newContext({viewport: {width: 390, height: 780}}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  await page.goto(server.url + hash);
  await page.locator('#view h1').first().waitFor({state: 'attached'});
  return {context, page};
};
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
const text = page => page.locator('#view').innerText();
const found = page => page.waitForFunction(() => /verse|could not/.test(document.querySelector('#prog')?.textContent || ''), null, {timeout: 90000});
const books = () => server.net.requests.filter(r => r.startsWith('data/bible/')).length;
const noErrors = what => assert.deepEqual(errors, [], what);

try {
  // ---------- A very slow first visit shows something at once, and then the whole page ----------
  {
    server.use('verySlow');
    const context = await browser.newContext({viewport: {width: 390, height: 780}}), page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    const started = Date.now(), asked = [];
    page.on('request', r => { if (/\/(?:js|data)\/[^?]+\.js\?/.test(r.url())) asked.push(Date.now() - started); });
    await page.goto(server.url + '#/time', {waitUntil: 'commit'});
    await page.locator('#nav').waitFor({state: 'attached', timeout: 30000});
    await page.waitForFunction(() => document.body.innerText.trim().length > 0, null, {timeout: 30000});
    await page.locator('#chart .arc').first().waitFor({state: 'attached', timeout: 120000});
    console.log(`first visit at about 400 kbit/s: the Timeline after ${Math.round((Date.now() - started) / 1000)} s`);
    // v267: with a security policy in the page, Chrome asked for the scripts of the start one after another, each only when
    // the one before had arrived: 19 s here instead of 8 s. They must all be on their way together.
    const first = fs.readFileSync(root + '/index.html', 'utf8').split('<template id="later">')[0].match(/<script src="/g).length, spread = asked[first - 1] - asked[0];
    console.log(`the ${first} scripts of the start were asked for within ${spread} ms`);
    assert.ok(spread < 4000, `the scripts of the start are asked for one by one: the last one ${spread} ms after the first`);
    noErrors('very slow first visit');
    await context.close();
  }

  // ---------- A search left on a slow connection stops asking for books, and the next page does not wait ----------
  {
    const {context, page} = await open('#/study');
    server.use('slow');
    const before = books();
    await go(page, '#/search/shepherd');
    for (let i = 0; books() === before && i < 400; i++) await page.waitForTimeout(50); // until the first books are asked for
    assert.ok(books() > before, 'the search had started');
    await go(page, '#/more'); // a page that quotes no verses, so any further book is the search's
    await page.waitForFunction(() => document.body.dataset.view === 'more' && document.querySelector('#view .cards'), null, {timeout: 20000});
    await page.waitForTimeout(8000);
    // The few already queued in the browser still arrive; a search that kept going would ask for all 66.
    const asked = books() - before;
    assert.ok(asked <= 16, `a search left at once went on to ask for ${asked} books`);
    // Searching again after that still finds everything.
    server.use('fast');
    await go(page, '#/search/shepherd');
    await found(page);
    assert.doesNotMatch(await page.locator('#prog').innerText(), /could not/);
    noErrors('leaving a slow search');
    await context.close();
  }

  // ---------- Books that fail are reported, and the next try gets them ----------
  {
    const {context, page} = await open('#/study');
    server.net.fail = /^data\/bible\/KJV\/(19|43)\.js$/;
    await go(page, '#/search/shepherd');
    await found(page);
    assert.match(await page.locator('#prog').innerText(), /2 books could not be loaded/);
    await go(page, '#/bible/43/3');
    await page.locator('#text p').filter({hasText: 'could not be loaded'}).waitFor();
    server.net.fail = null;
    await go(page, '#/bible/43/4');
    await page.locator('#view [data-ref]').first().waitFor();
    await go(page, '#/search/shepherd');
    await found(page);
    assert.doesNotMatch(await page.locator('#prog').innerText(), /could not/);
    noErrors('failed books');
    await context.close();
  }

  // ---------- No internet, then internet again: a page not yet loaded offers Retry, and Retry works ----------
  {
    const {context, page} = await open('#/about');
    server.net.offline = true;
    await go(page, '#/survey');
    await page.locator('#view button', {hasText: 'Retry'}).waitFor({timeout: 30000});
    assert.match(await text(page), /Could not open this page/);
    await go(page, '#/about'); // the rest of the app still answers
    await page.locator('#view #fot-version').waitFor();
    await go(page, '#/survey');
    await page.locator('#view button', {hasText: 'Retry'}).waitFor({timeout: 30000});
    server.net.offline = false;
    await page.locator('#view button', {hasText: 'Retry'}).click();
    await page.waitForFunction(() => document.body.dataset.view === 'survey' && !/Could not open/.test(document.querySelector('#view').innerText) && document.querySelector('#view h1'));
    noErrors('offline and back');
    await context.close();
  }

  // ---------- A file that never arrives blocks nothing ----------
  {
    const {context, page} = await open('#/about');
    server.net.stall = /^(data\/bible\/|js\/survey\.js|data\/survey\.js)/;
    await go(page, '#/search/shepherd'); // the books never come
    await page.waitForTimeout(500);
    await go(page, '#/survey');          // nor does this page
    await page.waitForTimeout(500);
    for (const [hash, shown] of [['#/about', '#view #fot-version'], ['#/time', '#chart .arc'], ['#/study', '#view h1']]) {
      await go(page, hash);
      await page.locator(shown).first().waitFor({state: 'attached', timeout: 15000});
    }
    noErrors('a stalled file');
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
console.log('PASS slow and lost internet: something shows at once, nothing blocks, failures are told and can be retried');
