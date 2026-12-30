// First use (owner, v241 and v242): the front page, the starting Timeline rows, the legend and a true Reset.
// Run:  node tests/first-use-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL, serve} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const FIRST = ['ev', 'bk', 'people', 'kings', 'arcs', 'bible', 'jewish', 'church'];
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
    await page.locator('.home h1').waitFor();
    // Changing the language draws the front page again, not another page. (Its other checks are in home-browser.)
    for (const [lang, title] of [['tl', 'Saan mo gustong magsimula?'], ['ceb', 'Asa nimo gustong magsugod?'], ['en', 'Where would you like to begin?']]) {
      await page.locator(`#langs [data-lang="${lang}"], #langs button:text-is("${lang.toUpperCase()}")`).first().click();
      await page.locator('.home h2', {hasText: title}).waitFor();
    }
    await page.locator('.hhero .hbtn[href="#/time"]').click();
    await timeline(page);
    assert.deepEqual(await shown(page), FIRST, 'the four switches and four more rows to begin with');
    // Opening the app again shows the front page, with the way back to the Timeline.
    await page.goto('about:blank');
    await page.goto(app);
    await page.locator('[data-continue]').click();
    await timeline(page);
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
  // ---------- A returning reader's Timeline is as before ----------
  {
    const {context, page} = await open({saved: {'be-last': '{"b":43,"c":3}'}});
    await page.goto(app + '#/time');
    await timeline(page);
    assert.equal((await shown(page)).length, await page.locator('#layers input').count(), 'every row, as before');
    await context.close();
  }
  {
    const {context, page} = await open({saved: {'be-off2': '["world","spirit"]'}});
    await page.goto(app + '#/time');
    await timeline(page);
    const all = await page.locator('#layers input').evaluateAll(a => a.map(x => x.value));
    assert.deepEqual(await shown(page), all.filter(x => x !== 'world' && x !== 'spirit'), 'saved rows stay as saved');
    await context.close();
  }
  // ---------- The legend cannot load: the Timeline still works ----------
  {
    const server = await serve(root), context = await browser.newContext({serviceWorkers: 'block'}), page = await context.newPage();
    await context.route('**/js/guide.js*', r => r.abort());
    await page.goto(server.url + '#/time');
    await timeline(page);
    await page.locator('#keyb').click();
    await page.locator('#toast.on', {hasText: 'The legend could not be loaded.'}).waitFor();
    assert.equal(await page.locator('#panel').isHidden(), true);
    await context.close();
    await server.close();
  }
  console.log('PASS: new readers start on the front page, six starting rows, saved choices stay, the legend opens, Reset restores every default.');
} finally {
  await browser.close();
}
