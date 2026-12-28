// Study menu: Jesus’ Life and Ministry is the one entry for the lessons on his life, Gospel Chronology has its own entry
// under History (v244), and every earlier way to the 320 events still works.
// Run from the repository folder: node tests/jesus-menu-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, root, output, fileURL, serve, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const errors = [];
const ok = text => console.log('PASS', text);

async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const page = await context.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return { context, page };
}
const fits = (page, what) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  .then(wide => assert.ok(wide <= 1, `${what}: ${wide}px too wide`));
const lessonReady = (page, n) => page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. ') && document.querySelector('.jesus-lesson'), n);
const eventsReady = page => page.waitForFunction(() => document.querySelectorAll('#view .gospel-event').length === 320);

// Study → Jesus’ Life and Ministry → the list → lessons → Back.
async function studyToLessons(page, start, every) {
  await page.goto(start + '#/study');
  await page.locator('#view .section-grid').first().waitFor();
  assert.equal(await page.locator('#view a[href="#/study/lesson/jesus"]').count(), 1);
  // v215 hid the chronology here. v244 (owner, 2026-12-28) took the header's Pages button away and gave the chronology
  // its own entry under History: one entry, apart from the one for Jesus' life.
  assert.equal(await page.locator('#view a[href="#/study/gospel"]').count(), 0);
  assert.equal(await page.locator('#view a[href="#/gospel"]').count(), 1);
  assert.match(await page.locator('#view a[href="#/gospel"]').innerText(), /^Gospel Chronology/);
  await fits(page, 'Study');
  await page.locator('#view a[href="#/study/lesson/jesus"]').click();
  await page.locator('.jesus-list a').first().waitFor();
  assert.equal(await page.evaluate(() => location.hash), '#/study/lesson/jesus');
  assert.equal(await page.locator('.jesus-list h2').count(), 8);
  assert.deepEqual(await page.locator('.jesus-list a').evaluateAll(a => a.map(x => x.getAttribute('href'))), Array.from({ length: 52 }, (_, i) => '#/study/lesson/jesus-' + (i + 1)));
  await fits(page, 'lesson list');
  for (const n of every) {
    await page.locator(`.jesus-list a[href="#/study/lesson/jesus-${n}"]`).click();
    await lessonReady(page, n);
    await fits(page, 'lesson ' + n);
    await page.locator('#view .lesson-back a').click();
    await page.locator('.jesus-list a').first().waitFor();
  }
  await page.locator('#view .lesson-back a').click();
  await page.waitForFunction(() => location.hash === '#/study');
}
// Every earlier address and link still reaches the 320 events.
async function oldLinks(page, start) {
  for (const hash of ['#/study/gospel', '#/gospel']) { await page.goto(start + hash); await eventsReady(page); await fits(page, hash); }
  await page.goto(start + '#/bible/43/3');
  await page.locator('#view a[href="#/gospel"]').click();
  await eventsReady(page);
}

try {
  const { context, page } = await open();
  const all = Array.from({ length: 52 }, (_, i) => i + 1);
  await studyToLessons(page, fileURL(root), all);
  await page.goto(fileURL(root) + '#/study'); await page.locator('#view .section-grid').first().waitFor();
  await page.screenshot({ path: `${output}/menu-study.png` });
  ok('Study has one entry; it opens the list of 52 lessons under eight periods; every lesson opens and returns');

  await oldLinks(page, fileURL(root));
  const bad = await page.evaluate(() => [...document.querySelectorAll('#view [data-gospel-event]')].flatMap((b, i) => {
    b.click();
    const body = document.querySelector('#pbody'), n = Number(b.dataset.gospelEvent) + 1;
    return body.querySelector('h2')?.textContent.startsWith(n + '. ') && body.querySelector('.gospel-passage [data-verse]') ? [] : [n];
  }));
  assert.deepEqual(bad, []);
  ok('#/study/gospel, #/gospel and the Bible chapter link open the 320 events; all 320 panels open');

  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  for (const theme of themes) {
    await page.goto(fileURL(root) + '#/study'); await page.locator('#view .section-grid').first().waitFor();
    await page.evaluate(t => applyTheme(t, false), theme); await fits(page, theme);
  }
  ok('five themes: ' + themes.join(', '));
  await context.close();

  for (const [width, height] of [[390, 844], [844, 390], [320, 640]]) {
    const phone = await open({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await studyToLessons(phone.page, fileURL(root), [1, 26, 52]);
    await phone.page.goto(fileURL(root) + '#/study'); await phone.page.locator('#view .section-grid').first().waitFor();
    await phone.page.screenshot({ path: `${output}/menu-study-${width}.png` });
    await oldLinks(phone.page, fileURL(root));
    await phone.context.close();
  }
  ok('phone portrait, landscape and narrow (opened as files)');

  // Offline: the installed web app after one use.
  const server = await serve(root), web = await open(), start = server.url + 'index.html';
  await web.page.goto(start);
  await web.page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await web.page.reload();
  await studyToLessons(web.page, start, [1]); await oldLinks(web.page, start);
  await server.close(); errors.length = 0; await web.context.setOffline(true);
  await web.page.reload();
  await studyToLessons(web.page, start, all); await oldLinks(web.page, start);
  ok('offline from the saved copy');
  await web.context.close();

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
}
