// New Believers step 2, Baptism (v216): the Four Rights come first in the owner's order, the earlier step and
// Lesson 26 are unchanged, and it works in Teaching Mode, slides, the Teaching Library, on phones and offline.
// Run from the repository folder: node tests/baptism-browser.mjs   (needs Playwright, Chromium and git history)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium, root, output, fileURL, serve, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const STEP = '#/study/lesson/discipleship/2', BEFORE = '284dae3'; // main, v215
const before = path.join(output, 'before-v215');
fs.rmSync(before, { recursive: true, force: true }); fs.mkdirSync(before);
execFileSync('tar', ['-x', '-C', before], { input: execFileSync('git', ['archive', BEFORE], { maxBuffer: 1 << 30 }) });

const RIGHTS = ['1. Right Candidate — A Saved Believer', '2. Right Mode — Immersion in Water', '3. Right Authority — The Local Church', '4. Right Purpose — Obedience, Not Salvation'];
const MORE = ['Biblical Examples', 'Infant Baptism', 'Water Baptism and Spirit Baptism', 'Local Church Fellowship', 'After You Are Baptized'];
const SEEN = [...RIGHTS, ...MORE, 'If thou believest with all thine heart, thou mayest', 'we are buried with him by baptism into death', 'Go ye therefore, and teach all nations',
  'Then they that gladly received his word were baptized', 'Crispus and many Corinthians', 'Pictures what Christ has done for the believer', 'Who should be baptized?', 'Baptism does not save'];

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
const filled = page => page.waitForFunction(() => { const v = [...document.querySelectorAll('#view [data-verse]')]; return v.length && v.every(x => x.textContent.trim() && !x.textContent.includes('could not be loaded')); });
// Lesson pages have since gained a "Related in the encyclopedia" box below them: compare the lesson itself.
const lessonText = page => page.evaluate(() => { document.querySelector('#view #related')?.remove(); document.querySelectorAll('#view .fot-visual').forEach(b => { b.remove(); }); /* redrawn in v260; drawings-browser checks its words */ return document.querySelector('#view').innerText; });
const visit = async (page, url, marker = '#view .lpt') => { await page.goto(url); await page.locator(marker).first().waitFor(); await filled(page); };
const fits = (page, what) => page.evaluate(() => Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth,
  document.querySelector('#view').scrollWidth - document.querySelector('#view').clientWidth)).then(wide => assert.ok(wide <= 1, `${what}: ${wide}px too wide`));
// Words in order: each must be found after the one before it.
const inOrder = (text, words, what) => { let at = 0; for (const w of words) { const next = text.indexOf(w, at); assert.ok(next >= 0, `${what}: "${w}" missing or out of order`); at = next + w.length; } };
const lines = page => page.evaluate(() => {
  const copy = document.querySelector('#view').cloneNode(true);
  copy.querySelectorAll('.fot-visuals').forEach(x => x.remove());
  return [...copy.querySelectorAll('h1,h2,h3,p,li,blockquote,.quote,a.chip,a.btn')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
});

// v257 (owner request 2026-12-29): the link to the page above says "Go to", because Back is in the header. Only these words differ.
const worded = text => { assert.match(text, /^Back to (New Believers|Lessons)$/m); return text.replace(/^Back to (New Believers|Lessons)$/gm, 'Go to $1'); };
try {
  const { context, page } = await open();
  await visit(page, fileURL(before) + STEP);
  const old = worded((await lines(page)).join('\n')).split('\n'), oldDrawings = await page.locator('#view .fot-visual').count();
  await visit(page, fileURL(before) + '#/study/lesson/26');
  const oldLesson = worded(await lessonText(page));

  await visit(page, fileURL(root) + STEP);
  const now = await lines(page);
  let at = 0;
  for (const line of old) { const next = now.indexOf(line, at); assert.ok(next >= 0, 'earlier content missing or moved: ' + line.slice(0, 90)); at = next + 1; }
  assert.equal(await page.locator('#view .fot-visual').count(), oldDrawings);
  assert.equal(await page.locator('#view .fot-visual').filter({ hasText: 'Baptism by Immersion' }).count(), 1);
  ok(`all ${old.length} earlier lines of the step are still there, in order; the drawing is shown once`);

  assert.deepEqual(await page.locator('#view .lpt h3').evaluateAll((h, n) => h.slice(0, n).map(x => x.textContent), 9), [...RIGHTS, ...MORE]);
  const text = await page.locator('#view').innerText();
  inOrder(text, ['Why a Believer Should Be Baptized', 'Teaching objective', 'A Biblical baptism has four', 'The Four Rights of Biblical Baptism', ...RIGHTS, 'More about baptism', ...MORE, 'Main Scripture', 'Review questions'], 'page');
  // Each Right shows its whole passage from the app's King James Bible.
  for (const [i, first, last] of [[0, 'what doth hinder me to be baptized', 'If thou believest with all thine heart'], [1, 'we are buried with him', 'walk in newness of life'],
    [2, 'Go ye therefore, and teach all nations', 'even unto the end of the world'], [3, 'gladly received his word', 'about three thousand souls']]) {
    const quoted = await page.locator('#view .lpt').nth(i).locator('.quote').innerText();
    inOrder(quoted, [first, last], RIGHTS[i]);
  }
  assert.match(await page.locator('#view .lpt').nth(0).innerText(), /I believe that Jesus Christ is the Son of God/);
  assert.equal(await page.locator('#view .lpt').nth(1).locator('.fot-visual').count(), 1);
  assert.equal(await page.locator('#view .lpt table.ltbl').count(), 2);
  await fits(page, 'step 2');
  ok('Four Rights first, then the further teaching; whole KJV passages; drawing and two tables');
  await page.screenshot({ path: `${output}/baptism-top.png` });
  for (const [i, name] of [[0, 'candidate'], [1, 'mode'], [2, 'authority'], [6, 'spirit']]) await page.locator('#view .lpt').nth(i).screenshot({ path: `${output}/baptism-${name}.png` });

  await visit(page, fileURL(root) + '#/study/lesson/26');
  assert.equal(await lessonText(page), oldLesson);
  await page.goto(fileURL(root) + '#/study/lesson/discipleship'); await page.locator('#view a[href="' + STEP + '"]').first().waitFor();
  assert.equal(await page.evaluate(() => DISCIPLESHIP.steps.length), 14);
  ok('Lesson 26 reads exactly as before; 14 steps');

  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  await visit(page, fileURL(root) + STEP);
  for (const theme of themes) {
    await page.evaluate(t => applyTheme(t, false), theme); await fits(page, theme);
    await page.locator('#view .lpt').nth(6).screenshot({ path: `${output}/baptism-theme-${theme}.png` });
  }
  await page.evaluate(t => applyTheme(t, false), themes[0]);
  ok('five themes: ' + themes.join(', '));

  // Teaching Mode: every screen, in order.
  await visit(page, fileURL(root) + STEP);
  await page.locator('#teach-enter').click(); await page.waitForFunction(() => Teaching.active); await filled(page);
  await page.screenshot({ path: `${output}/baptism-teaching.png` });
  // The paged views cut the lesson into screens: every screen is read, so nothing can be dropped unseen.
  for (const mode of ['fit', 'section']) {
    await page.evaluate(m => TeachingReader.setMode(m), mode);
    await page.locator('#teaching-reader').waitFor();
    await page.waitForFunction(() => TeachingReader.pageInfo.total > 1);
    const at = () => page.evaluate(() => TeachingReader.pageInfo.index + '/' + TeachingReader.pageInfo.total);
    const step = async button => { const was = await at(); await page.locator(`[data-teach="${button}"]`).click(); await page.waitForFunction(was => TeachingReader.pageInfo.index + '/' + TeachingReader.pageInfo.total !== was, was); };
    while (!await page.locator('[data-teach="previous-screen"]').isDisabled() && await page.evaluate(() => TeachingReader.pageInfo.index > 0)) await step('previous-screen');
    const shot = new Set();
    let taught = '', total = 1;
    for (; total < 300; total++) {
      const screen = await page.locator('#teaching-reader').innerText();
      taught += ' ' + screen;
      for (const [name, words] of [['rights', 'Right Candidate'], ['drawing', 'Buried with Him'], ['table', 'Crispus and many Corinthians']]) {
        const shows = name === 'drawing' ? await page.locator('#teaching-reader svg text', { hasText: words }).count() : screen.includes(words);
        if (mode === 'fit' && !shot.has(name) && shows) { shot.add(name); await page.screenshot({ path: `${output}/baptism-teaching-${name}.png` }); }
      }
      if (await page.evaluate(() => TeachingReader.pageInfo.index >= TeachingReader.pageInfo.total - 1)) break;
      await step('next-screen');
    }
    // A screen can end in the middle of a sentence, so spaces are ignored when looking for words.
    const squeezed = taught.replace(/\s+/g, '');
    for (const words of SEEN) assert.ok(squeezed.includes(words.replace(/\s+/g, '')), `Teaching Mode (${mode}) is missing: ${words}`);
    ok(`Teaching Mode, ${mode}: all of it, on ${total} screens`);
    await page.evaluate(() => TeachingReader.setMode('continuous'));
    await page.locator('#teaching-reader').waitFor({ state: 'hidden' });
  }
  await page.evaluate(() => Teaching.exit()); await page.waitForFunction(() => !Teaching.active);

  // Present Lesson.
  await visit(page, fileURL(root) + STEP);
  await page.locator('#present-launch').click();
  await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count').textContent), null, { timeout: 60000 });
  const total = +(await page.locator('#presentation-count').textContent()).split('/')[1];
  const slides = [], shot = new Set();
  for (let i = 1; i <= total; i++) {
    const paper = page.locator('#presentation-paper');
    slides.push((await paper.innerText()).replace(/\s+/g, ' '));
    for (const [name, words] of [['rights', RIGHTS[0]], ['drawing', 'Buried with Him'], ['table', 'Crispus and many Corinthians']])
      if (!shot.has(name) && slides.at(-1).includes(words)) { shot.add(name); await page.screenshot({ path: `${output}/baptism-slide-${name}.png` }); }
    if (i < total) await page.locator('[data-present-next]').click();
  }
  const shown = slides.join(' ¶ ');
  for (const words of SEEN) assert.ok(shown.includes(words), 'slides are missing: ' + words);
  inOrder(shown, [...RIGHTS, ...MORE], 'slides');
  assert.ok(shot.has('drawing') && shot.has('table'), 'drawing and table slides');
  ok(`Present Lesson: ${total} slides, in order, with the drawing and tables`);
  await page.reload();

  // Teaching Library deck (Control Center).
  await page.goto(fileURL(root) + '#/control');
  await page.click('.fot-tabs [data-tab=lesson]');
  await page.waitForSelector('.fot-lib-list .fot-result');
  for (const words of ['right candidate', 'immersion in water', 'Acts 8:37']) {
    await page.fill('.fot-lib-search', words);
    await page.locator('.fot-lib-list .fot-result[data-id="disciple:2"]').waitFor({ timeout: 10000 }).catch(() => { throw Error(`search "${words}" did not find step 2`); });
  }
  const deck = await page.evaluate(async () => (await FOTContent.build({ type: 'lesson', id: 'disciple:2' }, 'en', {})).slides.map(s => ({ kind: s.kind, text: [s.heading, s.body, s.text, ...(s.rows || []).flat(), ...(s.verses || []).map(v => v.text)].filter(Boolean).join(' ') })));
  inOrder(deck.map(s => s.text).join(' ¶ ').replace(/\s+/g, ' '), [...RIGHTS, ...MORE], 'library deck');
  assert.ok(deck.some(s => s.kind === 'visual'), 'library deck has the drawing');
  ok(`Teaching Library deck: ${deck.length} slides in the same order`);
  await context.close();

  for (const [width, height] of [[390, 844], [844, 390], [320, 640]]) {
    const phone = await open({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await visit(phone.page, fileURL(root) + STEP); await fits(phone.page, `${width}x${height}`);
    for (const [i, name] of [[0, 'candidate'], [1, 'mode'], [6, 'spirit']]) {
      await phone.page.locator('#view .lpt').nth(i).scrollIntoViewIfNeeded(); await filled(phone.page);
      await phone.page.screenshot({ path: `${output}/baptism-${name}-${width}.png` });
    }
    await phone.context.close();
  }
  ok('phone portrait, landscape and narrow (opened as files)');

  // Offline: the installed web app after one use.
  const server = await serve(root), web = await open();
  await web.page.goto(server.url + 'index.html');
  await web.page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await web.page.goto(server.url + 'index.html' + STEP); await web.page.reload(); await filled(web.page);
  await server.close(); errors.length = 0; await web.context.setOffline(true);
  await web.page.reload(); await web.page.locator('#view .lpt').first().waitFor(); await filled(web.page);
  inOrder(await web.page.locator('#view').innerText(), [...RIGHTS, ...MORE], 'offline');
  assert.equal(await web.page.locator('#view .fot-visual').filter({ hasText: 'Baptism by Immersion' }).count(), 1);
  ok('offline from the saved copy');
  await web.context.close();

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
  fs.rmSync(before, { recursive: true, force: true });
}
