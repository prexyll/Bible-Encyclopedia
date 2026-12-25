// Teaching Library in a real browser: list, search, Preview and Live, the projector window, saved schedules,
// Bible editions, five themes, phones, Teaching Mode and offline use.
// Run from the repository folder: node tests/fot-library-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import { chromium, root, fileURL, serve, launchOptions } from './browser-support.mjs';

const browser = await chromium.launch(launchOptions);
const errors = [];
const ok = text => console.log('PASS', text);

async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  // The browser's own translator is left out, so every run shows the same words.
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const page = await context.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('dialog', d => d.accept());
  return { context, page };
}
async function library(page) {
  await page.goto(fileURL(root) + '#/control');
  await page.click('.fot-tabs [data-tab=lesson]');
  await page.waitForSelector('.fot-lib-list .fot-result');
}
const text = (page, sel) => page.evaluate(s => (document.querySelector(s)?.innerText || '').replace(/\s+/g, ' ').trim(), sel);
const preview = page => text(page, '.fot-preview .fot-main');
const live = page => text(page, '.fot-live-panel .fot-main');
const rows = page => page.$$eval('.fot-lib-list .fot-result', r => r.map(x => x.dataset.id));
const nextSlide = page => page.click('.fot-preview button[title="Next preview slide"]');
const option = async (page, label, start) => page.selectOption(`select[aria-label=${label}]`,
  await page.$eval(`select[aria-label=${label}]`, (s, t) => [...s.options].find(o => o.text.startsWith(t)).value, start));
// Search, choose the item and wait until its Preview is ready.
async function choose(page, words, id) {
  await page.fill('.fot-lib-search', words);
  await page.click(`.fot-lib-list .fot-result[data-id="${id}"]`);
  await page.waitForFunction(id => document.querySelector(`.fot-lib-list .fot-result[data-id="${id}"]`)?.getAttribute('aria-selected') === 'true'
    && document.querySelector('.fot-sections input') && !document.querySelector('.fot-go').disabled, id);
  await page.waitForTimeout(400);
}
const previewHas = (page, words) => page.waitForFunction(w => document.querySelector('.fot-preview .fot-main').innerText.includes(w), words);
const toKind = async (page, kind, most = 200) => {
  for (let i = 0; i < most; i++) { if (await page.$(`.fot-preview .fot-kind-${kind}`)) return preview(page); await nextSlide(page); }
  throw Error(`no ${kind} slide`);
};

try {
  const { context, page } = await open();
  await library(page);

  // A lesson built the moment the page opens breaks into the same slides as one built later.
  const count = () => page.evaluate(async () => (await FOTContent.build({ type: 'lesson', id: 'jesus:21' }, 'en', {})).slides.length);
  const early = await count();
  await page.waitForTimeout(2000);
  assert.equal(await count(), early);
  ok(`the first build already uses the app's font (${early} slides)`);

  // ---------- list, pages, filters, search ----------
  const total = await page.evaluate(() => FOT_LIBRARY.items.length);
  assert.equal((await rows(page)).length, 30);
  const first = await rows(page);
  await page.click('button[aria-label="Next page"]');
  assert.match(await text(page, '.fot-lib-pager .fot-hint'), /page 2 of/);
  assert.notDeepEqual(await rows(page), first);
  await page.click('button[aria-label="Previous page"]');
  ok(`${total} items, 30 to a page`);
  await option(page, 'Category', 'Life of Christ');
  await option(page, 'Subcategory', '3. Galilean ministry');
  assert.equal((await rows(page))[0], 'jesus:16');
  await option(page, 'Category', 'All');
  for (const [words, id] of [['Sermon on the Mount', 'jesus:21'], ['Matthew 5:3', 'jesus:21'], ['good samaritan', 'jesus:34'], ['Passion week crucifixion', 'jesus:48']]) {
    await page.fill('.fot-lib-search', words);
    await page.waitForTimeout(150);
    assert.ok((await rows(page)).includes(id), words + ' should find ' + id);
  }
  await page.fill('.fot-lib-search', 'jesus lesson');
  assert.match(await text(page, '.fot-lib-pager .fot-hint'), /^(5[2-9]|[6-9]\d) items/);
  ok('Jesus lessons found by title, subject, Scripture and period');
  await page.fill('.fot-lib-search', 'daniel');
  await page.focus('.fot-lib-search');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
  await page.waitForSelector('.fot-lib-head');
  ok('keyboard choice from the search box');

  // ---------- Select → Preview → Go Live ----------
  const standby = await live(page);
  await choose(page, 'birth of christ shepherds', 'jesus:3');
  await previewHas(page, 'The Birth of Christ');
  assert.equal(await live(page), standby);
  ok('choosing a lesson changes Preview only');
  const [popup] = await Promise.all([context.waitForEvent('page'), page.click('text=Open Live Window')]);
  await popup.waitForSelector('.fot-main');
  await page.waitForFunction(() => document.querySelector('.fot-connection').dataset.connection === 'connected');
  await page.click('.fot-go');
  await popup.waitForFunction(() => document.querySelector('.fot-main').innerText.includes('The Birth of Christ'));
  ok('Go Live shows the lesson in the projector window');
  await page.keyboard.press('PageDown');
  await popup.waitForFunction(() => !document.querySelector('.fot-kind-title'));
  ok('Page Down steps the Live slides');
  const onScreen = await popup.innerText('.fot-main');
  await choose(page, 'sermon on the mount', 'jesus:21');
  await previewHas(page, 'The Sermon on the Mount');
  assert.equal(await popup.innerText('.fot-main'), onScreen);
  ok('previewing another lesson leaves the projector as it was');
  await choose(page, 'birth of christ shepherds', 'jesus:3');
  await toKind(page, 'art');
  await page.click('.fot-go');
  await popup.waitForSelector('.fot-art svg');
  ok('a lesson map reaches the projector window');

  // ---------- schedule ----------
  const add = () => page.click('.fot-preview .fot-main-action');
  await add();
  await choose(page, 'sermon on the mount', 'jesus:21');
  await page.locator('.fot-sections label input').first().uncheck();
  await page.waitForTimeout(500);
  await add();
  const schedule = () => page.$$eval('.fot-schedule-list .fot-item', x => x.map(i => i.innerText.replace(/\s+/g, ' ')));
  const saved = await schedule();
  assert.equal(saved.length, 2);
  assert.match(saved[0], /Jesus lesson · EN/);
  await page.fill('[aria-label="Schedule name"]', 'Sunday');
  await page.click('.fot-schedule >> text=Save');
  await page.click('.fot-schedule >> text=Clear');
  await popup.close();
  await page.reload();
  await page.waitForSelector('.fot-tabs');
  await page.selectOption('[aria-label="Saved schedules"]', 'Sunday');
  await page.click('.fot-schedule >> text=Open');
  assert.deepEqual(await schedule(), saved);
  for (const [i, words] of [[1, 'The Birth of Christ'], [2, 'The Sermon on the Mount']]) {
    await page.click(`.fot-schedule-list li:nth-child(${i}) .fot-item`);
    await previewHas(page, words);
  }
  await page.locator('.fot-schedule-list li:nth-child(2) >> text=Edit').click();
  await page.waitForFunction(() => document.querySelector('.fot-lib-head')?.innerText.includes('Sermon'));
  assert.equal(await page.locator('.fot-sections label input').first().isChecked(), false);
  ok('schedule saves, reopens after a reload and keeps the section ticks');

  // ---------- Bible editions ----------
  await library(page);
  await choose(page, 'birth of christ shepherds', 'jesus:3');
  assert.match(await toKind(page, 'scripture'), /· KJV/);
  for (const [value, edition] of [['tl', 'ADB'], ['ceb', 'BUGNA'], ['en', 'KJV']]) {
    await page.selectOption('[aria-label="Content language"]', value);
    await previewHas(page, '· ' + edition);
  }
  ok('Scripture follows the language: KJV, Ang Dating Biblia, Bugna');

  // ---------- five themes ----------
  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  for (const theme of themes) {
    await page.evaluate(t => applyTheme(t, false), theme);
    await choose(page, 'sermon on the mount', 'jesus:21');
    await previewHas(page, 'The Sermon on the Mount');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), theme);
  }
  ok('all five themes: ' + themes.join(', '));
  await context.close();

  // ---------- phones ----------
  for (const [width, height] of [[390, 844], [844, 390], [320, 640]]) {
    const phone = await open({ viewport: { width, height }, isMobile: true, hasTouch: true });
    await library(phone.page);
    await choose(phone.page, 'sermon on the mount', 'jesus:21');
    const wide = await phone.page.evaluate(() => [...document.querySelectorAll('.fot-library-body *')]
      .filter(e => e.offsetParent && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).length);
    assert.equal(wide, 0, `nothing wider than a ${width}px screen`);
    assert.ok(await phone.page.evaluate(() => document.querySelector('.fot-lib-list .fot-result').getBoundingClientRect().height >= 40), 'rows tall enough to tap');
    await phone.context.close();
  }
  ok('phone portrait, landscape and narrow');

  // ---------- Teaching Mode on a Jesus lesson page ----------
  const teach = await open();
  await teach.page.goto(fileURL(root) + '#/study/lesson/jesus-21');
  await teach.page.locator('.jesus-lesson').waitFor();
  await teach.page.locator('#teach-enter').click();
  await teach.page.waitForFunction(() => Teaching.active);
  await teach.page.evaluate(() => Teaching.exit());
  await teach.page.waitForFunction(() => !Teaching.active);
  ok('Teaching Mode opens and closes on a Jesus lesson');
  await teach.context.close();

  // ---------- offline: the installed web app ----------
  const server = await serve(root), web = await open();
  await web.page.goto(server.url + 'index.html');
  // The app registers its worker on https only, so this local test registers it itself.
  await web.page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  const build = () => web.page.evaluate(async () => {
    let slides = 0;
    for (const id of ['jesus:3', 'jesus:21', 'jesus:52', 'lesson:1', 'map:46', 'drawing:12'])
      for (const lang of ['en', 'ceb']) slides += (await FOTContent.build({ type: 'lesson', id }, lang, {})).slides.length;
    return slides;
  });
  const reopen = async () => {
    await web.page.goto(server.url + 'index.html#/control');
    await web.page.reload();
    await web.page.click('.fot-tabs [data-tab=lesson]');
    await web.page.waitForSelector('.fot-lib-list .fot-result');
  };
  await reopen();
  const online = await build(); // Bible books are kept once they have been opened.
  await server.close();
  errors.length = 0;
  await web.context.setOffline(true);
  await reopen();
  assert.equal(await build(), online);
  ok(`offline after one use: ${online} slides built from the saved copy`);
  await web.context.close();

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
}
