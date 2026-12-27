// First use (owner, v241): the welcome, the starting Timeline rows, the legend and a true Reset.
// Run:  node tests/first-use-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL, serve} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const FIRST = ['arcs', 'bible', 'jewish', 'church'];
// `saved` is what the app had stored on this device before it was opened.
const open = async ({saved, viewport = {width: 1366, height: 800}} = {}) => {
  const context = await browser.newContext({viewport, reducedMotion: 'reduce', offline: true});
  if (saved) await context.addInitScript(s => { if (location.protocol === 'file:' && !sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, saved);
  return {context, page: await context.newPage()};
};
const timeline = page => page.locator('#chart .chap').first().waitFor({state: 'attached'});
const shown = page => page.locator('#layers input').evaluateAll(all => all.filter(x => x.checked).map(x => x.value));
const stored = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);

try {
  // ---------- A new reader ----------
  {
    const {context, page} = await open();
    await page.goto(app);
    await page.locator('.starts').waitFor();
    assert.equal(await page.locator('.welcome h1').textContent(), 'Foundation of Truth');
    assert.equal(await page.locator('.welcome .motto').textContent(), 'Biblical Truth — Rightly Divided');
    assert.deepEqual(await page.locator('.startb').evaluateAll(a => a.map(x => x.getAttribute('href'))), ['#/bible', '#/study', '#/time', '#/control']);
    assert.equal(await page.locator('#nav a[aria-current]').count(), 0, 'no menu item is lit on the welcome');
    // Changing the language twice draws the welcome again, not another page.
    for (const [lang, title] of [['tl', 'Saan mo gustong magsimula?'], ['ceb', 'Asa nimo gustong magsugod?'], ['en', 'Where would you like to start?']]) {
      await page.locator(`#langs [data-lang="${lang}"], #langs button:text-is("${lang.toUpperCase()}")`).first().click();
      await page.locator('.welcome h2', {hasText: title}).waitFor();
    }
    await page.reload();
    await page.locator('.starts').waitFor(); // nothing was chosen yet
    await page.locator('.startb[href="#/time"]').click();
    await timeline(page);
    assert.deepEqual(await shown(page), FIRST, 'four rows to begin with');
    // Opening the app again goes straight to the Timeline.
    await page.goto(app);
    await timeline(page);
    assert.equal(await page.locator('.welcome').count(), 0);
    assert.deepEqual(await shown(page), FIRST);

    // ---------- The legend ----------
    await page.locator('#keyb').click();
    await page.locator('.tlkey').waitFor();
    assert.match(await page.locator('.tlkey').textContent(), /Its date is disputed.*Prophecy lines.*Rows/s);
    assert.equal(await page.locator('.tlkey .cols li').count(), 6);
    await page.locator('#pclose').click();

    // ---------- Reset puts back every Timeline default, and nothing else ----------
    await page.evaluate(() => { localStorage.setItem('be-theme', 'olive'); localStorage.setItem('be-last', '{"b":1,"c":2}'); });
    await page.locator('#layb').click();
    for (const layer of ['disp', 'world']) await page.locator(`#layers input[value="${layer}"]`).check();
    await page.locator('#layers input[value="arcs"]').uncheck();
    await page.locator('[data-scale="true"]').click();
    await page.locator('[data-cross="30"]').click();
    for (let i = 0; i < 4; i++) await page.locator('#zi').click();
    await page.locator('#goR').click();
    await page.locator('#keyb').click();
    await page.locator('.tlkey').waitFor();
    await page.locator('#zr').click();
    await page.waitForFunction(() => TL.x === 0);
    const after = await page.evaluate(() => ({scale: TL.scale, sel: TL.sel, year: TL.year, all: Math.abs(TL.k * SPAN - (document.querySelector('#rows').clientWidth - 92)) < 1,
      top: document.querySelector('#rows').scrollTop, panel: document.querySelector('#panel').hidden, rows: document.querySelector('#layers').hidden}));
    assert.deepEqual(after, {scale: 'era', sel: null, year: null, all: true, top: 0, panel: true, rows: true}, 'all of time, even eras, from the top, nothing open');
    assert.deepEqual(await shown(page), FIRST);
    assert.equal(await stored(page, 'be-cross'), 33);
    assert.equal(await page.locator('[data-cross="33"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-scale="era"]').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await page.evaluate(() => [localStorage.getItem('be-theme'), localStorage.getItem('be-last')]), ['olive', '{"b":1,"c":2}'], 'other settings stay');
    await context.close();
  }
  // ---------- A returning reader sees what they saw before ----------
  {
    const {context, page} = await open({saved: {'be-last': '{"b":43,"c":3}'}});
    await page.goto(app);
    await timeline(page);
    assert.equal(await page.locator('.welcome').count(), 0, 'no welcome for a returning reader');
    assert.equal((await shown(page)).length, await page.locator('#layers input').count(), 'every row, as before');
    await context.close();
  }
  {
    const {context, page} = await open({saved: {'be-off2': '["world","spirit"]'}});
    await page.goto(app);
    await timeline(page);
    const all = await page.locator('#layers input').evaluateAll(a => a.map(x => x.value));
    assert.deepEqual(await shown(page), all.filter(x => x !== 'world' && x !== 'spirit'), 'saved rows stay as saved');
    await context.close();
  }
  // ---------- A link into the app is not stopped by the welcome ----------
  {
    const {context, page} = await open({viewport: {width: 390, height: 780}});
    await page.goto(app + '#/bible/43/3');
    await page.locator('#v16').waitFor();
    assert.equal(await page.locator('.welcome').count(), 0);
    await context.close();
  }
  // ---------- The welcome or the legend cannot load: the Timeline still works ----------
  {
    const server = await serve(root), context = await browser.newContext({serviceWorkers: 'block'}), page = await context.newPage();
    await context.route('**/js/guide.js*', r => r.abort());
    await page.goto(server.url);
    await timeline(page);
    assert.equal(await page.locator('.welcome').count(), 0);
    await page.locator('#keyb').click();
    await page.locator('#toast.on', {hasText: 'The legend could not be loaded.'}).waitFor();
    assert.equal(await page.locator('#panel').isHidden(), true);
    await context.close();
    await server.close();
  }
  console.log('PASS: the welcome shows once to new readers, four starting rows, saved choices stay, the legend opens, Reset restores every default.');
} finally {
  await browser.close();
}
