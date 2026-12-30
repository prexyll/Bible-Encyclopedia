// Back brings back the search words, the choices and the reading place; a page never shows two Back buttons (v257;
// owner request 2026-12-29). Before it, five pages lost them: Lessons, People and places, Theology, Gospel events, Map.
// Run:  node tests/back-state-browser.mjs
import assert from 'node:assert/strict';
import { chromium, launchOptions, root, fileURL } from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const PAGES = [['#/study/lesson', 'grace'], ['#/study/term', 'grace'], ['#/study/name', 'paul'], ['#/study/theo', 'grace'], ['#/study/comparative', 'grace'],
  ['#/study/lesson/bible-notes', 'daniel'], ['#/gospel', 'galilee'], ['#/words', 'love'], ['#/church-history', 'baptist'], ['#/study/visuals', ''], ['#/study/lesson/jesus', ''],
  ['#/study', ''], ['#/map', ''], ['#/survey', ''], ['#/calendar', ''], ['#/bible/19/119', '']];
const FIELD = '#view input[type=search], #view #lf, #view #tf';
const state = page => page.evaluate(FIELD => { const v = document.querySelector('#view'); return {
  words: document.querySelector(FIELD)?.value ?? null, rows: [...v.querySelectorAll('a[href^="#/"]')].filter(a => a.getClientRects().length).length,
  choices: [...v.querySelectorAll('select')].map(s => s.value).join(), pressed: [...v.querySelectorAll('[aria-pressed=true]')].map(s => s.textContent.trim()).join(), top: Math.round(v.scrollTop) }; }, FIELD);
const settled = async page => { let was; for (let i = 0; i < 40; i++) { const now = JSON.stringify(await state(page)); if (now === was && await page.evaluate(() => !Object.keys(onTheWay).length)) return JSON.parse(now); was = now; await page.waitForTimeout(150); } return JSON.parse(was); };

async function one([hash, words]) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', offline: true }), page = await context.newPage();
  await page.goto(app + '#/about'); await page.locator('#view h1').waitFor();
  const go = async h => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForFunction(h => currentPage === h || currentPage.startsWith(h + '/'), h); }; // the map adds its own part to the address at once
  await go(hash); await settled(page);
  if (words) { const field = page.locator(FIELD).first(); await field.fill(words); await field.press('Enter'); await settled(page); }
  await page.evaluate(() => { const v = document.querySelector('#view'); v.scrollTop = Math.min(700, Math.round((v.scrollHeight - v.clientHeight) * .6)); });
  const before = await settled(page), here = await page.evaluate(() => currentPage); // a search can add its words to the address
  await go('#/study/theo/5');
  await page.locator('#back').tap();
  await page.waitForFunction(h => currentPage === h, here);
  await page.waitForFunction(top => Math.abs(document.querySelector('#view').scrollTop - top) <= 30, before.top, { timeout: 5000 }).catch(() => {});
  const { top, ...after } = await settled(page), { top: was, ...then } = before;
  assert.deepEqual(after, then, hash + ': Back lost a choice');
  assert.ok(Math.abs(top - was) <= 30, `${hash}: Back lost the place, ${was} became ${top}`);
  await context.close();
}
try {
  const queue = [...PAGES];
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));

  // An iPhone refuses more than 100 history writes in 30 seconds: fast typing must still search, without an error.
  {
    const page = await browser.newPage();
    await page.goto(app + '#/study/lesson'); await page.locator('#lf').waitFor();
    await page.evaluate(() => { history.replaceState = () => { throw new DOMException('too many', 'SecurityError'); }; });
    const all = await page.locator('#ll li:visible').count();
    await page.locator('#lf').pressSequentially('grace');
    const found = await page.locator('#ll li:visible').count();
    assert.ok(found > 0 && found < all, `search: ${found} of ${all}`);
    await page.close();
  }

  // From a list to an entry: the app's Back, on the right, is the only one. Opened directly: one link to its list.
  for (const [width, height] of [[390, 844], [1366, 800]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    for (const [list, entry] of [['#/study/lesson', '#/study/lesson/1'], ['#/study/lesson', '#/study/lesson/seven-feasts'], ['#/study/theo', '#/study/theo/5'], ['#/study/term', '#/study/term/grace'], ['#/study/lesson/jesus', '#/study/lesson/jesus-5'], ['#/study/comparative/worldviews', '#/study/comparative/islam'], ['#/survey', '#/survey/1']]) {
      const backs = () => page.evaluate(() => [...document.querySelectorAll('#back, #view a, #view button')].filter(e => e.getClientRects().length && (e.id === 'back' || /^(← ?)?(Back|Return|Go to)\b/.test(e.textContent.trim()))).map(e => ({ text: e.textContent.trim() || 'Back', right: innerWidth - e.getBoundingClientRect().right })));
      await page.goto('about:blank'); await page.goto(app + entry); await page.locator('#view h1').first().waitFor(); await page.waitForFunction(h => currentPage === h, entry);
      const alone = await backs();
      assert.ok(alone.length <= 1, `${entry} opened directly: ${JSON.stringify(alone)}`);
      for (const h of [list, entry]) { await page.evaluate(h => { location.hash = h; }, h); await page.waitForFunction(h => currentPage === h, h); await page.locator('#view h1').first().waitFor(); }
      const after = await backs();
      assert.equal(after.length, 1, `${entry} from its list: ${JSON.stringify(after)}`);
      assert.ok(after[0].right < width / 2, `${entry}: Back is not on the right`);
    }
    await page.close();
  }
  console.log(`PASS: Back keeps the words, choices and place on ${PAGES.length} pages, and stands alone on the right.`);
} finally { await browser.close(); }
