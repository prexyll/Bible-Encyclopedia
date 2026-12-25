// The prayer lesson in a real browser: New Believers Step 5 and Back, Study → Lessons, Search, every KJV verse,
// the five themes, phone to computer sizes, Teaching Mode, Presentation, the Teaching Library and offline use.
// Usage (from the repository root):  node tests/prayer-lesson-browser.mjs [screenshot-folder]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, serve, launchOptions } from './browser-support.mjs';

const shots = process.argv[2];
if (shots) fs.mkdirSync(shots, { recursive: true });
const read = (file, name) => new Function(fs.readFileSync(path.join(root, file), 'utf8') + ';return ' + name)();
const lesson = read('data/topic-lessons.js', 'TOPIC_LESSONS')[0];
const references = lesson.blocks.filter(b => b[0] === 'passage').flatMap(b => b[2].split('|'));
const parts = lesson.blocks.filter(b => b[0] === 'heading' && b[1] === 1).map(b => b[2]);
const TITLE = lesson.t, LESSON = '#/study/lesson/biblical-prayer', STEP = '#/study/lesson/discipleship/5';
const sizes = { phone: { width: 390, height: 844 }, landscape: { width: 844, height: 390 }, tablet: { width: 820, height: 1180 }, computer: { width: 1280, height: 800 } };
const themes = ['olive', 'classic', 'navy', 'burgundy', 'white'];
const browser = await chromium.launch(launchOptions), errors = [];
const watch = (page, name) => {
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
};
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
const loaded = page => page.waitForFunction(() => { const h = [...document.querySelectorAll('#view [data-verse]')]; return h.length && h.every(d => d.querySelector('.vs')); }, null, { timeout: 30000 });
const onLesson = async page => { await page.waitForFunction(t => document.querySelector('#view h1')?.textContent === t, TITLE); await loaded(page); };
const onStep = async page => { await page.waitForFunction(() => document.querySelector('#view h1')?.textContent.includes('Bible Reading and Prayer')); await page.locator('#view a.btn[href="#/study/lesson/biblical-prayer"]').waitFor(); };
const shot = async (page, name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png` }); };
const toTop = page => page.evaluate(() => { document.querySelector('#view').scrollTo(0, 0); scrollTo(0, 0); });
// Every theme: nothing wider than the screen, and the words differ from the page behind them.
const look = (page, theme, selectors) => page.evaluate(([t, list]) => {
  document.documentElement.dataset.theme = t;
  const bg = getComputedStyle(document.body).backgroundColor;
  return { overflow: document.documentElement.scrollWidth - innerWidth,
    wide: [...document.querySelectorAll('#view .page *')].filter(e => e.offsetParent && !e.closest('.tblw') && e.getBoundingClientRect().right > innerWidth + 1).length,
    readable: list.every(s => getComputedStyle(document.querySelector(s)).color !== bg), marks: /\*\*|::/.test(document.querySelector('#view .page').textContent) };
}, [theme, selectors]);
const good = (seen, label) => assert.ok(seen.overflow <= 1 && !seen.wide && seen.readable && !seen.marks, `${label}: ${JSON.stringify(seen)}`);

for (const [name, viewport] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport });
  watch(page, name);
  await page.goto(fileURL(root) + STEP);
  await onStep(page);
  const link = page.locator('#view a.btn[href="#/study/lesson/biblical-prayer"]');
  assert.equal(await link.count(), 1, name + ': one link on Step 5');
  for (const theme of themes) {
    good(await look(page, theme, ['#view h1', '#view .lead']), `${name} ${theme} step`);
    const box = await link.boundingBox();
    assert.ok(box.height >= 39.5 && box.x >= 0 && box.x + box.width <= viewport.width + 1, `${name} ${theme}: link ${JSON.stringify(box)}`);
    await toTop(page); await shot(page, `step5-${name}-${theme}`);
  }
  // The existing Step 5 teaching is still there.
  const headings = await page.locator('#view h2').allTextContents();
  for (const h of ['Teaching objective', 'Complete lesson on prayer', 'Main Scripture', 'In context', 'Your responsibilities', 'Practical application', 'Related Scripture']) assert.ok(headings.includes(h), `${name}: Step 5 lacks ${h}`);

  await link.click();
  await onLesson(page);
  const counts = await page.evaluate(async refs => {
    let expected = 0;
    for (const text of refs) for (const r of refList(text)) { const ch = await loadBook('KJV', r.b); for (let c = r.c; c <= (r.c2 || r.c); c++) expected += (c === (r.c2 || r.c) ? r.v2 || r.v : ch[c - 1].length) - (c === r.c ? r.v : 1) + 1; }
    return { expected, shown: document.querySelectorAll('#view .quote .vs').length, passages: document.querySelectorAll('#view .quote').length,
      cut: [...document.querySelectorAll('#view [data-verse]')].filter(d => d.querySelector('.more')).length };
  }, references);
  assert.deepEqual([counts.shown, counts.passages, counts.cut], [counts.expected, references.length, 0], name + ': KJV passages');
  assert.deepEqual(await page.locator('#view h2').allTextContents(), await page.evaluate(() => TOPIC_LESSONS[0].blocks.filter(b => b[0] === 'heading' && b[1] === 1).map(b => b[2])), name + ': parts');
  for (const theme of themes) {
    good(await look(page, theme, ['#view h1', '#view .lead', '#view h2', '#view .lpt h3', '#view .quote .vs']), `${name} ${theme} lesson`);
    await toTop(page); await shot(page, `lesson-${name}-${theme}`);
    await page.locator('#view h3', { hasText: 'Enter into thy closet' }).first().scrollIntoViewIfNeeded();
    await shot(page, `closet-${name}-${theme}`);
  }
  await page.evaluate(() => { document.documentElement.dataset.theme = 'olive'; });
  // Back to Step 5, from the top of the lesson and from its end.
  const backs = [page.getByRole('link', { name: 'Back to New Believers — Step 5' }), page.getByRole('link', { name: '← New Believers — Step 5' })];
  for (const back of backs) {
    assert.equal(await back.count(), 1, name + ': Back link');
    await back.click();
    await onStep(page);
    await link.click();
    await onLesson(page);
  }
  console.log(`${name}: Step 5 link and both Back links work, ${counts.shown} KJV verses in ${counts.passages} passages, five themes`);

  // Teaching Mode: open the lesson; from Step 5 the link leads to the lesson and Return comes back.
  if (await page.locator('#teach-enter').isVisible()) {
    await page.locator('#teach-enter').click();
    await page.waitForFunction(() => Teaching.active);
    await page.waitForTimeout(500);
    await shot(page, `teach-${name}`);
    await page.evaluate(() => Teaching.exit());
    await page.waitForFunction(() => !Teaching.active);
    await go(page, STEP);
    await onStep(page);
    await page.locator('#teach-enter').click();
    await page.waitForFunction(() => Teaching.active);
    await page.evaluate(() => document.querySelector('#view a.btn[href="#/study/lesson/biblical-prayer"]').click());
    await onLesson(page);
    await page.evaluate(() => document.querySelector('[data-teach="return"]').click());
    await onStep(page);
    await page.evaluate(() => Teaching.exit());
    console.log(`${name}: Teaching Mode opens the lesson, and Return comes back to Step 5`);
  } else console.log(`${name}: Teaching Mode is not offered at this size (same as other lessons)`);
  await page.close();
}

const page = await browser.newPage({ viewport: sizes.computer });
watch(page, 'computer');
await page.goto(fileURL(root) + LESSON); // opened directly
await onLesson(page);
// The top search box and the Lessons list.
for (const word of ['prayer', 'vain repetitions', 'closet', 'don\'ts']) {
  await go(page, '#/search/' + encodeURIComponent(word));
  await page.locator('#view a.chip[href="#/study/lesson/biblical-prayer"]').waitFor({ timeout: 30000 });
}
await go(page, '#/study/lesson');
await page.locator('#view h2', { hasText: 'Prayer and Christian Living' }).scrollIntoViewIfNeeded();
await shot(page, 'lessons-list');
for (const word of ['prayer', 'closet', 'vain repetitions']) {
  await page.locator('#lf').fill(word);
  assert.equal(await page.locator('#ll li:not([hidden]) a[href="#/study/lesson/biblical-prayer"]').count(), 1, 'Lessons filter: ' + word);
}
console.log('search: top search and Study → Lessons find the lesson');

// Teaching Library in Presentation Control, and the projector window.
await go(page, '#/control');
await page.locator('.fot-tabs button[data-tab="lesson"]').click();
await page.locator('.fot-lib-search').fill('biblical prayer');
await page.locator('.fot-result[data-id="topic:biblical-prayer"]').click();
const library = await page.evaluate(async () => {
  const doc = await FOTLibrary.doc('topic:biblical-prayer'), built = await FOTContent.build({ type: 'lesson', id: 'topic:biblical-prayer' }, 'en', {});
  const slides = built.slides || built;
  return { sections: doc.sections.length, slides: slides.length, verses: slides.filter(s => / · KJV/.test(JSON.stringify(s))).length, text: JSON.stringify(slides) };
});
assert.ok(library.sections > 25 && library.slides > 80, `Teaching Library: ${library.sections} sections, ${library.slides} slides`);
for (const phrase of ['use not vain repetitions', 'enter into thy closet', 'Our Father which art in heaven', 'three times a day', 'not my will, but thine', 'My grace is sufficient']) assert.ok(library.text.includes(phrase), 'Teaching Library slides lack: ' + phrase);
assert.doesNotMatch(library.text, /could not be loaded|exceeds the supported reading limit/);
await shot(page, 'library-preview');
const [popup] = await Promise.all([page.context().waitForEvent('page'), page.click('text=Open Live Window')]);
watch(popup, 'projector');
await popup.waitForSelector('.fot-main');
await page.getByRole('button', { name: /Go Live/i }).first().click();
await popup.waitForFunction(() => document.querySelector('.fot-main').innerText.includes('Biblical Prayer'));
await shot(popup, 'projector');
await popup.close();
console.log(`Teaching Library: found by search; ${library.sections} sections, ${library.slides} slides; Go Live reaches the projector window`);

// Present Lesson from the lesson page, every slide.
await go(page, LESSON);
await onLesson(page);
await page.locator('#present-launch').click();
await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent || ''), null, { timeout: 60000 });
await shot(page, 'present-first');
const shown = await page.evaluate(async () => {
  const next = document.querySelector('[data-present-next]'), paper = document.querySelector('#presentation-paper'), slides = [], cut = [];
  for (;;) {
    await new Promise(r => requestAnimationFrame(() => setTimeout(r)));
    slides.push(paper.textContent);
    if (paper.scrollHeight > paper.clientHeight + 2 || paper.scrollWidth > paper.clientWidth + 2) cut.push(slides.length);
    if (next.disabled) return { slides, cut };
    next.click();
  }
});
const text = shown.slides.join('\n');
for (const phrase of [TITLE, 'use not vain repetitions', 'enter into thy closet', 'thy Father which seeth in secret', 'Our Father which art in heaven', 'God be merciful to me a sinner', 'My grace is sufficient']) assert.ok(text.includes(phrase), 'Presentation lacks: ' + phrase);
for (const part of parts) assert.ok(text.includes(part), 'Presentation lacks: ' + part);
assert.doesNotMatch(text, /could not be loaded|exceeds the supported reading limit/);
assert.deepEqual(shown.cut, [], 'slides taller or wider than the screen');
await page.locator('[data-present-close]').click();
console.log(`Presentation: ${shown.slides.length} slides, none needs scrolling`);
await page.close();

// Offline: the double-click copy, then the installed web app after the lesson has been opened once.
const offline = async (context, start, label) => {
  const p = await context.newPage();
  watch(p, label);
  await p.goto(start + STEP);
  await onStep(p);
  await p.locator('#view a.btn[href="#/study/lesson/biblical-prayer"]').click();
  await onLesson(p);
  await go(p, '#/search/' + encodeURIComponent('closet'));
  await p.locator('#view a.chip[href="#/study/lesson/biblical-prayer"]').waitFor({ timeout: 30000 });
  await shot(p, label);
  console.log(`${label}: Step 5, the lesson with its Scripture, and search work with no network`);
};
const local = await browser.newContext({ viewport: sizes.phone, offline: true });
await offline(local, fileURL(root), 'offline-file');
await local.close();
const server = await serve(root), web = await browser.newContext({ viewport: sizes.phone });
const first = await web.newPage();
watch(first, 'web');
await first.goto(server.url);
await first.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
// One use with a connection: the app keeps each Bible book after it is first opened.
await first.goto(server.url + LESSON);
await first.reload();
await onLesson(first);
await first.close();
await server.close();
await web.setOffline(true);
await offline(web, server.url, 'offline-web');
await web.close();

await browser.close();
// Offline, the app's quiet refresh of saved Bible files cannot reach the network; the browser logs each attempt.
assert.deepEqual(errors.filter(e => e !== 'offline-web: Failed to load resource: net::ERR_FAILED'), [], 'page errors');
console.log('PASS: prayer lesson browser checks');
