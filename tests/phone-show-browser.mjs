// Presenting from a phone (v260): only the slide on the screen, swipes, tap for the buttons, no sleeping, and back to the
// same place afterwards; also where the browser cannot fill the screen.   node tests/phone-show-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, output, fileURL, launchOptions, chooseLanguage } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions), ok = text => console.log('PASS', text);
const PHONE = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const wide = { width: 844, height: 390 }, tall = { width: 390, height: 844 };
async function open(hash, { viewport = wide, fallback = false } = {}) {
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, userAgent: PHONE });
  await context.addInitScript(fallback => {
    window.locks = 0; window.sideways = [];
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.locks++; const t = new EventTarget(); t.release = async () => { window.locks--; }; return t; } } });
    try { screen.orientation.lock = async o => { window.sideways.push(o); }; } catch { /* read only here */ }
    if (fallback) delete Element.prototype.requestFullscreen;
  }, fallback);
  const page = await context.newPage(); await page.goto(fileURL(root) + hash); await page.waitForSelector('#view h1, #view .page, .fot-cc'); return { context, page };
}
const start = async page => { await page.waitForSelector('#view .ph-start'); await page.locator('#view .ph-start').tap(); await page.waitForSelector('.ph-show .fot-main > *', { state: 'attached', timeout: 30000 }); };
const count = page => page.locator('.ph-tools output').textContent();
const swipe = (page, by) => page.evaluate(async by => {
  const g = document.querySelector('.ph-glass'), x = innerWidth / 2 - by / 2, y = innerHeight / 2, fire = (name, at) => g.dispatchEvent(new PointerEvent(name, { pointerId: 7, isPrimary: true, clientX: at, clientY: y, bubbles: true }));
  fire('pointerdown', x); fire('pointerup', x + by); await new Promise(r => setTimeout(r, 250));
}, by);
const shown = page => page.evaluate(() => document.querySelector('.ph-tools').classList.contains('on'));
// Nothing of the slide lies outside the screen or its own box.
const fits = page => page.evaluate(() => {
  const main = document.querySelector('.ph-show .fot-main'), out = [];
  if (main.scrollHeight > main.clientHeight + 2) out.push(`too tall by ${main.scrollHeight - main.clientHeight}`);
  for (const x of main.querySelectorAll('.fot-heading,.fot-body,.fot-table,.fot-footer,svg')) { const r = x.getBoundingClientRect(); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(x.className.baseVal ?? x.className); }
  return out;
});

async function bible() {
  const { page, context } = await open('#/bible/43/3/16');
  await page.evaluate(() => { document.getElementById('v16').scrollIntoView(); }); await page.waitForTimeout(1500); await page.evaluate(() => { document.getElementById('view').scrollTop = 0; });
  const place = () => page.evaluate(() => Math.round(document.getElementById('v16').getBoundingClientRect().top - document.getElementById('view').getBoundingClientRect().top)), top = await place();
  await start(page);
  assert.match(await page.locator('.ph-show .fot-body').textContent(), /For God so loved the world/, 'begins at the verse that was asked for');
  const s = await page.evaluate(() => { const at = document.elementFromPoint(60, 20), d = document.querySelector('.ph-show').getBoundingClientRect(); return { covered: !!at.closest('.ph-show'), w: d.width, h: d.height, full: !!document.fullscreenElement, locks: window.locks, waits: presenting() }; });
  assert.ok(s.covered && s.w === wide.width && s.h === wide.height, 'menus and bars are covered'); assert.ok(s.full); assert.equal(s.locks, 1, 'the screen stays on'); assert.ok(s.waits, 'an update waits');
  assert.deepEqual(await fits(page), []); await page.screenshot({ path: path.join(output, 'phone-show-bible.png') });
  const [at, all] = (await count(page)).split(' / ').map(Number);
  await swipe(page, -200); assert.equal(await count(page), `${at + 1} / ${all}`); await swipe(page, 200); assert.equal(await count(page), `${at} / ${all}`);
  await swipe(page, 20); assert.equal(await count(page), `${at} / ${all}`, 'a small move is no swipe');
  await page.waitForFunction(() => !document.querySelector('.ph-tools').classList.contains('on'), null, { timeout: 7000 }); // they go by themselves
  await page.touchscreen.tap(420, 120); assert.ok(await shown(page), 'a tap shows the buttons'); await page.touchscreen.tap(420, 120); assert.ok(!await shown(page));
  await page.keyboard.press('PageDown'); assert.equal(await count(page), `${at + 1} / ${all}`, 'a clicker works');
  await page.keyboard.press('b'); assert.ok(await page.locator('.ph-show .fot-black').isVisible()); await swipe(page, -200); assert.ok(!await page.locator('.ph-show .fot-black').isVisible(), 'the first swipe ends the black screen');
  // The next chapter follows, and swiping back returns to the end of this one.
  await page.evaluate(() => FOTShow.step(FOTShow.live.deck.length - 1 - FOTShow.live.index)); await swipe(page, -200);
  await page.waitForFunction(() => /John 4:1/.test(document.querySelector('.ph-show .fot-heading').textContent)); await swipe(page, 200);
  await page.waitForFunction(() => /John 3:.*36/.test(document.querySelector('.ph-show .fot-heading').textContent));
  // Larger letters are divided again and stay whole.
  await page.touchscreen.tap(420, 120); for (let i = 0; i < 3; i++) await page.tap('[data-ph=large]'); await page.waitForTimeout(500); assert.deepEqual(await fits(page), []);
  if (!await shown(page)) await page.touchscreen.tap(420, 100);
  await page.tap('[data-ph=exit]'); await page.waitForFunction(() => !document.querySelector('.ph-show') && !document.fullscreenElement);
  assert.deepEqual(await page.evaluate(() => [window.locks, location.hash, presenting(), PhoneShow.active]), [0, '#/bible/43/3/16', false, false]);
  assert.ok(Math.abs(await place() - top) <= 2, 'the same place on the page');
  await page.locator('#nav a[data-to=study]').click(); await page.waitForFunction(() => document.body.dataset.view === 'study', null, { timeout: 15000 });
  assert.ok(await page.locator('#teach-enter').isHidden(), 'the approved phone header is not changed');
  ok('Bible: slide alone, swipes, taps, next chapter, keep-awake, and back to the same place');
  await context.close();
}
async function pages() {
  const { page, context } = await open('#/study/visuals/49');
  for (const [hash, kind] of [['#/study/visuals/49', '.fot-visual-slide svg'], ['#/study/visuals/4', '.fot-main > *'], ['#/study/lesson/12', 'h1'], ['#/study/theo/1', 'h1'], ['#/prophecy/seed', 'svg, h1'], ['#/end', 'h1'], ['#/dispensations', 'h1, svg'], ['#/study/lesson/jesus-1', 'h1'], ['#/survey/1', 'h1'], ['#/map/bible/3', 'svg'], ['#/map/wilderness/all', 'h1, svg'], ['#/study/lesson/bible-notes/faith-hearing', 'h1'], ['#/study/lesson/discipleship/1', 'h1'], ['#/study/comparative/mormonism', 'h1'], ['#/study/story/revolts', 'h1'], ['#/trail', 'h1'], ['#/lines', 'h1'], ['#/study/lesson/daniel-9-seventy-weeks', 'h1'], ['#/study/lesson/five-things-to-know-to-be-saved', 'h1']]) {
    await page.evaluate(h => { location.hash = h; }, hash); await page.waitForFunction(h => currentPage === h || currentPage.startsWith(h), hash, { timeout: 20000 }); await start(page);
    assert.ok(await page.locator('.ph-show ' + kind).count(), hash); const n = +(await count(page)).split(' / ')[1];
    for (const i of [0, 1, n >> 1, n - 1]) { await page.evaluate(i => FOTShow.step(i - FOTShow.live.index), Math.min(i, n - 1)); await page.waitForTimeout(40); assert.deepEqual(await fits(page), [], `${hash}, slide ${i + 1}`); }
    if (/49|bible\/3/.test(hash)) await page.screenshot({ path: path.join(output, `phone-show-${/49/.test(hash) ? 'drawing' : 'map'}.png`) });
    await page.evaluate(() => document.querySelector('.ph-show').dispatchEvent(new Event('cancel', { cancelable: true }))); await page.waitForFunction(() => !document.querySelector('.ph-show') && !document.fullscreenElement);
  }
  for (const hash of ['#/home', '#/study', '#/bible', '#/control']) { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForFunction(h => currentPage === h, hash); assert.equal(await page.locator('.ph-start').count(), 0, hash); }
  ok('drawings, lessons, prophecy, charts and maps fit the screen; no button where there is nothing to present');
  await context.close();
}
async function fallback() {
  const { page, context } = await open('#/hymnal', { viewport: tall, fallback: true });
  await page.waitForSelector('#view .ph-start'); await page.locator('#view .ph-start').tap(); await page.waitForFunction(() => /Open a hymn/.test(document.getElementById('toast').textContent));
  await page.getByText('Amazing Grace').first().click(); await start(page);
  await swipe(page, -200); assert.match(await page.locator('.ph-show .fot-main').textContent(), /Amazing grace/i); assert.deepEqual(await fits(page), []);
  assert.match(await page.locator('.ph-hint').textContent(), /sideways/); assert.equal(await page.evaluate(() => document.elementFromPoint(20, 830).closest('.ph-show') !== null), true, 'covers the page');
  await page.screenshot({ path: path.join(output, 'phone-show-hymn-upright.png') });
  // The phone is turned: divided again for the new shape, at the same words.
  await page.setViewportSize(wide); await page.waitForTimeout(700); assert.deepEqual(await fits(page), []); assert.match(await page.locator('.ph-show .fot-main').textContent(), /Amazing grace/i);
  await page.goBack(); await page.waitForFunction(() => !document.querySelector('.ph-show'));
  assert.equal(await page.evaluate(() => location.hash), '#/hymnal', 'Back closes the slides, not the page'); assert.equal(await page.evaluate(() => window.locks), 0);
  // Opened and closed with the button: the extra step in the history is taken away again.
  const steps = await page.evaluate(() => history.length); await start(page); await page.tap('[data-ph=exit]'); await page.waitForFunction(() => !document.querySelector('.ph-show') && !history.state?.phoneShow); assert.ok(await page.evaluate(() => history.length) <= steps + 1);
  ok('without browser fullscreen: covers the page, Back closes it, turning the phone, hymns in their own words');
  await context.close();
}
async function service() {
  const { page, context } = await open('#/control');
  await page.waitForSelector('.fot-here'); await page.waitForFunction(() => document.querySelector('.fot-preview .fot-main > *'));
  await page.evaluate(() => { const v = (b, c, v2) => FOTShow.add({ type: 'bible', language: 'en', title: `Item ${b}`, ref: `Item ${b}`, data: { type: 'bible', ref: { b, c, v: 1, c2: c, v2 }, edition: 'KJV' } }); v(1, 1, 1); v(19, 23, 1); });
  await page.waitForFunction(() => document.querySelectorAll('.fot-item').length === 2); await page.locator('.fot-item').first().click(); await page.waitForFunction(() => /In the beginning/.test(document.querySelector('.fot-preview .fot-main').textContent));
  await page.locator('.fot-here').click(); await page.waitForSelector('.ph-show .fot-body'); assert.match(await page.locator('.ph-show').textContent(), /In the beginning/);
  assert.ok(await page.evaluate(() => { const at = document.elementFromPoint(400, 200); return !!at.closest('.ph-show'); }), 'the editing panels are covered');
  await swipe(page, -200); await page.waitForFunction(() => /The LORD is my shepherd/.test(document.querySelector('.ph-show .fot-main').textContent));
  await swipe(page, -200); assert.match(await page.locator('.ph-show .fot-main').textContent(), /my shepherd/, 'the last item stays');
  await swipe(page, 200); await page.waitForFunction(() => /In the beginning/.test(document.querySelector('.ph-show .fot-main').textContent));
  await page.evaluate(() => history.length); await page.evaluate(() => { location.hash = '#/home'; }); await page.waitForFunction(() => !document.querySelector('.ph-show') && document.body.dataset.view === 'home');
  ok('Control Center: the schedule is swiped through from item to item');
  await context.close();
}
// Words that are not translated stay English and say so; a machine translation nobody has read is never shown.
async function untranslated() {
  for (const [lang, note] of [['ceb', /Sa Iningles lang kini/], ['tl', /Sa Ingles lang ito/]]) {
    const { page, context } = await open('#/study/lesson/12');
    await page.evaluate(() => { window.asked = 0; globalThis.Translator = { availability: async () => { window.asked++; return 'available'; }, create: async () => ({ translate: async () => 'MACHINE' }) }; });
    await chooseLanguage(page, lang); await start(page);
    assert.match(await page.locator('.ph-hint').textContent(), note); assert.match(await count(page), /^1 \/ \d+ · English$/);
    const s = await page.evaluate(() => ({ asked: window.asked, words: JSON.stringify(FOTShow.live.deck), scripture: FOTShow.live.deck.find(x => x.kind === 'scripture' || x.kind === 'bible')?.lang }));
    assert.equal(s.asked, 0); assert.ok(!s.words.includes('MACHINE')); assert.match(s.words, /Trust God's promise/);
    // Scripture is in the reader's own Bible and is not marked English.
    const at = await page.evaluate(() => FOTShow.live.deck.findIndex(x => /1:|5:/.test(x.heading || '') && !x.status)); assert.ok(at > 0); await page.evaluate(i => FOTShow.step(i - FOTShow.live.index), at); assert.doesNotMatch(await count(page), /English/);
    await page.screenshot({ path: path.join(output, `phone-show-${lang}.png`) });
    await page.evaluate(() => { document.querySelector('.ph-show').dispatchEvent(new Event('cancel', { cancelable: true })); });
    await page.waitForFunction(() => !document.querySelector('.ph-show')); await context.close();
  }
  ok('Tagalog and Cebuano: verses in their own Bible; what is not translated stays English and is marked');
}
async function computer() {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } }), page = await context.newPage(); await page.goto(fileURL(root) + '#/control'); await page.waitForSelector('.fot-cc');
  assert.equal(await page.locator('.fot-here, .ph-start').count(), 0); assert.ok(await page.locator('#teach-enter').isVisible()); await page.click('#teach-enter'); await page.waitForFunction(() => Teaching.active);
  ok('a computer keeps Teaching Mode and the Live window as they were'); await context.close();
}
try { await Promise.all([bible(), pages(), fallback(), service(), untranslated(), computer()]); } finally { await browser.close(); }
