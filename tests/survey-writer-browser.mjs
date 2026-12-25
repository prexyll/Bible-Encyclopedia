// Bible Survey "Writer" wording in a real browser: all 66 books, the note, five themes, phones, Teaching Mode,
// Presentation slides and offline use from the file.
// Run from the repository folder: node tests/survey-writer-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, root, output, fileURL, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const errors = [];
const ok = text => console.log('PASS', text);
const NOTE = 'God is the divine Author of all Scripture. He used human writers who were moved by the Holy Ghost.';
async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const page = await context.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return { context, page };
}
const visit = async (page, id) => {
  await page.goto(fileURL(root) + '#/survey' + (id ? '/' + id : ''));
  await page.waitForFunction(id => { const h = document.querySelector('#view h1')?.textContent; return h && (id ? document.querySelector('#view .survey') && h.length : !document.querySelector('#view .survey')); }, id || 0);
  if (id) await page.waitForFunction(id => document.querySelector('#view .survey h1').textContent === bookName(id), id);
};
const labels = page => page.locator('#view dt').allTextContents();
const fits = (page, what) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  .then(wide => assert.ok(wide <= 1, `${what}: ${wide}px too wide`));
// Only the notes' own credit may still use the word in other senses; no label or value of a book may.
const noAuthor = async (page, what) => {
  const found = await page.evaluate(() => [...document.querySelectorAll('#view .survey dl, #view .survey ol, #view .survey ul')].map(e => e.innerText).join(' ').match(/\b(Authors?|Tagsulat)\b/gi));
  assert.equal(found, null, what);
};

try {
  const { context, page } = await open();
  await visit(page);
  const top = await page.locator('#view .page').innerText();
  assert.ok(top.includes(NOTE)); assert.ok(top.indexOf(NOTE) < top.indexOf('Genesis'), 'the note is at the beginning');
  assert.equal(await page.locator('#view a.ref', { hasText: '2 Timothy 3:16' }).count(), 1);
  assert.equal(await page.locator('#view a.ref', { hasText: '2 Peter 1:21' }).count(), 1);
  await page.screenshot({ path: `${output}/survey-start.png` });
  ok('the note and its two references begin Bible Survey');

  let withWriter = 0;
  for (const lang of ['en', 'tl', 'ceb']) {
    await page.evaluate(l => setLang(l), lang);
    for (let id = 1; id <= 66; id++) {
      await visit(page, id);
      await noAuthor(page, `${lang} book ${id}`);
      const found = await page.evaluate(id => {
        const dt = [...document.querySelectorAll('#view dt')], writers = dt.filter(e => e.textContent === ceb('Writer'));
        const dd = writers[0]?.nextElementSibling, w = SURVEY[id - 1].writer;
        return { count: writers.length, first: writers[0] === dt[0], name: dd?.firstChild.textContent, w: w.name,
          basis: dd?.querySelector('p')?.textContent.startsWith(w.basis), links: dd?.querySelectorAll('a.ref').length, refs: w.refs ? w.refs.split(';').length : 0 };
      }, id);
      assert.deepEqual([found.count, found.first, found.name, found.basis, found.links], [1, true, found.w, true, found.refs], `${lang} book ${id}`);
      withWriter++;
      await fits(page, `${lang} book ${id}`);
    }
  }
  assert.equal(withWriter, 66 * 3);
  await page.evaluate(() => setLang('en'));
  await visit(page, 19); assert.ok((await labels(page)).includes('Writers in the lecture notes'));
  assert.match(await page.locator('#view dl').innerText(), /2 by New Testament writers/);
  await visit(page, 58); assert.match(await page.locator('#view dl').innerText(), /Writer\s+Not explicitly identified[\s\S]*Writer in the lecture notes\s+Unknown, probably Paul/i);
  await page.screenshot({ path: `${output}/survey-hebrews.png` });
  await page.evaluate(() => setLang('ceb')); await visit(page, 1);
  assert.ok((await labels(page)).includes('Magsusulat'));
  await page.evaluate(() => setLang('en'));
  ok('all 66 books in three languages: one Writer line first, with its reason and references; "Author" on none');
  await visit(page, 54); await page.screenshot({ path: `${output}/survey-timothy.png` });

  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  for (const theme of themes) for (const id of [0, 1, 19, 58]) {
    await visit(page, id); await page.evaluate(t => applyTheme(t, false), theme);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    await fits(page, `${theme} survey ${id}`);
  }
  ok('five themes: ' + themes.join(', '));

  await visit(page, 1);
  await page.locator('#teach-enter').click(); await page.waitForFunction(() => Teaching.active);
  assert.ok((await labels(page)).includes('Writer'));
  await page.screenshot({ path: `${output}/survey-teaching.png` });
  await page.evaluate(() => Teaching.exit()); await page.waitForFunction(() => !Teaching.active);
  ok('Teaching Mode');

  await page.goto(fileURL(root) + '#/control');
  await page.click('.fot-tabs [data-tab=lesson]'); await page.waitForSelector('.fot-lib-list .fot-result');
  const decks = await page.evaluate(async () => {
    const out = [];
    for (let id = 1; id <= 66; id++) {
      const deck = await FOTContent.build({ type: 'lesson', id: 'survey:' + id }, 'en', {});
      const text = deck.slides.map(s => [s.heading, s.body, s.text, ...(s.rows || []).flat(), s.html].filter(Boolean).join(' ')).join(' ');
      out.push({ id, writer: text.includes(SURVEY[id - 1].writer.name), author: text.match(/\bAuthors?\b/gi) });
    }
    return out;
  });
  assert.deepEqual(decks.filter(d => d.author), []);
  assert.equal(decks.filter(d => d.writer).length, 66);
  await page.fill('.fot-lib-search', 'Survey of Genesis');
  await page.click('.fot-lib-list .fot-result[data-id="survey:1"]');
  await page.waitForFunction(() => document.querySelector('.fot-sections input') && !document.querySelector('.fot-go').disabled);
  await page.click('.fot-preview button[title="Next preview slide"]');
  await page.waitForFunction(() => document.querySelector('.fot-preview .fot-main').innerText.includes('Writer'));
  await page.screenshot({ path: `${output}/survey-presentation.png` });
  ok('Presentation: all 66 survey decks show the Writer');
  await context.close();

  for (const [width, height] of [[390, 844], [844, 390], [320, 640]]) {
    const phone = await open({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    for (const id of [0, 1, 19, 58, 66]) { await visit(phone.page, id); await fits(phone.page, `${width}x${height} survey ${id}`); }
    await visit(phone.page, 0); await phone.page.screenshot({ path: `${output}/survey-${width}.png` });
    await phone.context.close();
  }
  ok('phone portrait, landscape and narrow (opened as files, so offline)');

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
}
