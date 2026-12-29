// Old computers and cheap phones: every page on a processor 4× and 6× slower, and the whole app in little memory.
// Run:  node tests/run.mjs lowend
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';
import {PAGES} from './slow-network-support.mjs';

const app = fileURL(root), LIMIT = 30000; // a page that takes longer than this is frozen or blank to the person waiting

// The Children and Youth Ministry: its pages, the longest lesson list, and the activities that draw the most.
const MINISTRY = ['teach/children', 'teach/children/RT', 'teach/children/RT/J24', 'teach/children/RT/games', 'teach/children/LE/F08', 'teach/children/resources'];
const ACTIVITIES = ['crossword', 'bingo', 'wordsearch', 'quizshow', 'secret', 'progressive'];

async function tour(name, {cpu, args = [], searches = ['love']}) {
  const browser = await chromium.launch({...launchOptions, args}), errors = [];
  let crashed = false, loads = 0, worst = ['', 0];
  try {
    const context = await browser.newContext({viewport: {width: 360, height: 740}, isMobile: true, hasTouch: true}), page = await context.newPage();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    page.on('crash', () => { crashed = true; });
    page.on('load', () => loads++);
    await page.goto(app + '#/time', {timeout: LIMIT});
    await page.locator('#chart .arc').first().waitFor({state: 'attached', timeout: LIMIT});
    await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', {rate: cpu});
    for (const hash of [...PAGES, ...MINISTRY]) {
      const t = Date.now();
      await page.evaluate(h => { location.hash = '#/' + h; }, hash);
      // The page has arrived when its route is in place and it shows words or a drawing.
      await page.waitForFunction(() => { const v = document.querySelector('#view'); return !v.querySelector(':scope > .page > p.hint[role=status]') && (v.innerText.trim().length > 20 || v.querySelector('svg, canvas')); }, null, {timeout: LIMIT});
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r)))); // and the app answers again
      if (Date.now() - t > worst[1]) worst = [hash, Date.now() - t];
      assert.doesNotMatch(await page.locator('#view').innerText(), /Could not open this page/, name + ': ' + hash);
    }
    await page.evaluate(() => { location.hash = '#/teach/children/BA/games'; });
    for (const game of ACTIVITIES) {
      const t = Date.now();
      await page.locator(`#view [data-game="${game}"]`).click({timeout: LIMIT});
      await page.locator('#game-stage .gs-play [data-act=start]').click({timeout: LIMIT});
      await page.locator('#game-stage [data-score]').first().waitFor({timeout: LIMIT});
      await page.locator('#game-stage .gs-play button').first().waitFor({timeout: LIMIT});
      if (Date.now() - t > worst[1]) worst = [game, Date.now() - t];
      await page.locator('#game-stage [data-act=exit]').click({timeout: LIMIT}); await page.locator('#game-stage .gs-over [data-act=leave]').click({timeout: LIMIT});
    }
    for (const [lang, word] of searches.map((w, i) => [['en', 'tl', 'ceb'][i], w])) {
      await page.locator(`#langs [data-lang="${lang}"]`).click();
      await page.evaluate(w => { location.hash = '#/search/' + w; }, word);
      await page.waitForFunction(w => document.querySelector('#view h1')?.textContent.endsWith(w) && /verse/.test(document.querySelector('#prog')?.textContent || ''), word, {timeout: LIMIT * 2});
    }
    assert.equal(crashed, false, name + ': the page crashed');
    assert.equal(loads, 1, name + ': the app reloaded itself');
    assert.deepEqual(errors, [], name);
    console.log(`${name}: ${PAGES.length + MINISTRY.length} pages and ${ACTIVITIES.length} activities; the slowest was ${worst[0]} at ${(worst[1] / 1000).toFixed(1)} s`);
  } finally { await browser.close(); }
}

await tour('processor 4× slower', {cpu: 4});
await tour('processor 6× slower', {cpu: 6});
// Little memory: the JavaScript heap is capped, and all three Bibles are searched.
await tour('little memory (128 MB heap), 4× slower', {cpu: 4, args: ['--js-flags=--max-old-space-size=128'], searches: ['love', 'pastol', 'magbalantay']});
console.log('PASS low-end devices: every page opens on a slowed processor and in little memory, with no crash or reload');
