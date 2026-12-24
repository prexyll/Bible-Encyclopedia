// The wine study beside lesson 8: links both ways, the KJV passages, search, the Content Library,
// Presentation, Teaching and the five themes, on phone, landscape, tablet and computer sizes.
// Usage (from the repository root):  node tests/related-study-browser.mjs [screenshot-folder]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, launchOptions } from './browser-support.mjs';

const shots = process.argv[2];
const read = (file, name) => new Function(fs.readFileSync(path.join(root, file), 'utf8') + ';return ' + name)();
const study = read('data/related-studies.js', 'RELATED_STUDIES')[0];
const references = study.blocks.filter(b => b[0] === 'passage').flatMap(b => b[2].split('|'));
const TITLE = 'Wine in the Bible: Uses, Warnings and Christian Conduct';
assert.equal(study.t, TITLE);
assert.equal(read('data/jesus-lessons.js', 'JESUS_LESSONS').length, 52, 'still 52 lessons');
const sizes = { phone: { width: 390, height: 844 }, landscape: { width: 844, height: 390 }, tablet: { width: 820, height: 1180 }, computer: { width: 1280, height: 800 } };
const themes = ['olive', 'classic', 'navy', 'burgundy', 'white'];
const browser = await chromium.launch(launchOptions), errors = [];
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
const loaded = page => page.waitForFunction(() => { const h = [...document.querySelectorAll('#view [data-verse]')]; return h.length && h.every(d => d.querySelector('.vs')); }, null, { timeout: 30000 });
const onStudy = async page => { await page.waitForFunction(t => document.querySelector('#view h1')?.textContent === t, TITLE); await loaded(page); };
const onLesson = async page => { await page.waitForFunction(() => document.querySelector('#view h1')?.textContent.startsWith('8. ')); await loaded(page); };

for (const [name, viewport] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  await page.goto(fileURL(root) + '#/study/lesson/jesus-8');
  await onLesson(page);
  const link = page.getByRole('link', { name: 'Related Study: Wine in the Bible' });
  assert.equal(await link.count(), 1, name + ': one related-study link');
  // It stands after the John 2:1-11 explanation and before the next part of the lesson.
  const place = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.jesus-lesson > *')], at = all.findIndex(e => e.matches('.related-study'));
    const h2 = all.filter(e => e.tagName === 'H2').map(e => [all.indexOf(e), e.textContent]);
    return { section: h2.filter(([i]) => i < at).pop()[1], passage: all.findIndex(e => e.matches('.quote')) < at };
  });
  assert.deepEqual(place, { section: '1. Water made wine', passage: true }, name + ': link position');
  for (const theme of themes) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    const box = await link.boundingBox();
    assert.ok(box.height >= 43.5 && box.x >= 0 && box.x + box.width <= viewport.width + 1, `${name} ${theme}: link ${JSON.stringify(box)}`);
    if (shots) { await link.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${shots}/link-${name}-${theme}.png` }); }
  }
  await link.click();
  await onStudy(page);
  const counts = await page.evaluate(async refs => {
    let expected = 0;
    for (const text of refs) for (const r of refList(text)) { const ch = await loadBook('KJV', r.b); for (let c = r.c; c <= (r.c2 || r.c); c++) expected += (c === (r.c2 || r.c) ? r.v2 || r.v : ch[c - 1].length) - (c === r.c ? r.v : 1) + 1; }
    return { expected, shown: document.querySelectorAll('#view .quote .vs').length, passages: document.querySelectorAll('#view .quote').length,
      cut: [...document.querySelectorAll('#view [data-verse]')].filter(d => d.querySelector('.more')).length };
  }, references);
  assert.deepEqual([counts.shown, counts.passages, counts.cut], [counts.expected, references.length, 0], name + ': KJV passages');
  for (const theme of themes) {
    const look = await page.evaluate(t => {
      document.documentElement.dataset.theme = t;
      const bg = getComputedStyle(document.body).backgroundColor, color = s => getComputedStyle(document.querySelector(s)).color;
      return { overflow: document.documentElement.scrollWidth - innerWidth, readable: [color('#view h1'), color('.related-body p'), color('.related-body h2')].every(c => c !== bg),
        marks: /\*\*|::/.test(document.querySelector('#view .page').textContent) };
    }, theme);
    assert.ok(look.overflow <= 1 && look.readable && !look.marks, `${name} ${theme}: ${JSON.stringify(look)}`);
    if (shots) { await page.evaluate(() => document.querySelector('#view').scrollTo(0, 0)); await page.screenshot({ path: `${shots}/study-${name}-${theme}.png` }); }
  }
  await page.evaluate(() => { document.documentElement.dataset.theme = 'olive'; });
  // Back to The First Sign at Cana, from the top and from the end of the study.
  const back = page.getByRole('link', { name: 'Back to The First Sign at Cana', exact: true });
  assert.equal(await back.count(), 2, name + ': two Back buttons');
  for (const which of [0, 1]) {
    await back.nth(which).click();
    await onLesson(page);
    await link.click();
    await onStudy(page);
  }
  console.log(`${name}: link and both Back buttons work, ${counts.shown} KJV verses, five themes`);

  // Teaching: open on the study; from lesson 8 the link leads to the study and Return comes back.
  if (await page.locator('#teach-enter').isVisible()) {
    await page.locator('#teach-enter').click();
    await page.waitForFunction(() => Teaching.active);
    await page.waitForTimeout(500);
    if (shots) await page.screenshot({ path: `${shots}/teach-${name}.png` });
    await page.evaluate(() => Teaching.exit());
    await page.waitForFunction(() => !Teaching.active);
    await go(page, '#/study/lesson/jesus-8');
    await onLesson(page);
    await page.locator('#teach-enter').click();
    await page.waitForFunction(() => Teaching.active);
    await page.evaluate(() => document.querySelector('.related-study a').click());
    await onStudy(page);
    await page.evaluate(() => document.querySelector('[data-teach="return"]').click());
    await page.waitForFunction(() => document.querySelector('#view h1')?.textContent.startsWith('8. '));
    await page.evaluate(() => Teaching.exit());
    console.log(`${name}: Teaching opens the study, and Return comes back to lesson 8`);
  } else console.log(`${name}: Teaching is not offered at this size (same as other lessons)`);
  await page.close();
}

const page = await browser.newPage({ viewport: sizes.computer });
page.on('pageerror', e => errors.push('search: ' + e.message));
await page.goto(fileURL(root) + '#/study/lesson/wine'); // opened directly
await onStudy(page);
// Search: the top search box and the Lessons list.
for (const word of ['wine', 'cana', 'strong drink', 'abstinence', 'drunkenness']) {
  await go(page, '#/search/' + encodeURIComponent(word));
  await page.locator('#view a.chip[href="#/study/lesson/wine"]').waitFor({ timeout: 30000 });
}
await go(page, '#/study/lesson');
for (const word of ['wine', 'cana', 'abstinence']) {
  await page.locator('#lf').fill(word);
  assert.equal(await page.locator('#ll li:not([hidden]) a[href="#/study/lesson/wine"]').count(), 1, 'Lessons filter: ' + word);
}
console.log('search: top search and the Lessons list find the study');

// Content Library in Presentation Control.
await go(page, '#/control');
await page.locator('.fot-tabs button[data-tab="lesson"]').click();
await page.locator('input[type="search"][aria-label="Search lessons"], input[placeholder="Search lessons"]').first().fill('wine in the bible');
await page.locator('.fot-result[data-id="study:wine"]').click();
const library = await page.evaluate(async () => {
  const doc = FOTContent.lesson('study:wine').make(), built = await FOTContent.build({ type: 'lesson', id: 'study:wine' }, 'en');
  const slides = built.slides || built;
  return { sections: doc.sections.length, slides: slides.length, verses: slides.filter(s => s.kind === 'scripture' || s.kind === 'verse' || / · KJV$/.test(s.heading || '')).length, text: JSON.stringify(slides) };
});
assert.ok(library.sections > 10 && library.slides > 40 && library.verses >= references.length, `Content Library: ${library.sections} sections, ${library.slides} slides, ${library.verses} verse slides`);
for (const phrase of ['manifested forth his glory', 'Wine is a mocker', 'whatsoever thy soul lusteth after', 'a gluttonous man, and a winebibber', 'Priests going into the tabernacle']) assert.ok(library.text.includes(phrase), 'Content Library slides lack: ' + phrase);
console.log(`Content Library: found by search; ${library.sections} sections, ${library.slides} slides (${library.verses} of Scripture)`);

// Presentation from the study page, every slide.
const present = async hash => {
  await go(page, hash);
  await (hash.endsWith('wine') ? onStudy(page) : onLesson(page));
  await page.locator('#present-launch').click();
  await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent || ''), null, { timeout: 60000 });
  const all = await page.evaluate(async () => {
    const next = document.querySelector('[data-present-next]'), paper = document.querySelector('#presentation-paper'), slides = [paper.textContent];
    while (!next.disabled) { next.click(); await new Promise(r => setTimeout(r)); slides.push(paper.textContent); }
    return slides;
  });
  if (shots && hash.endsWith('wine')) await page.screenshot({ path: `${shots}/present-last.png` });
  await page.locator('[data-present-close]').click();
  return all;
};
const slides = await present('#/study/lesson/wine'), text = slides.join('\n');
for (const phrase of ['manifested forth his glory', 'At the last it biteth like a serpent', 'whatsoever thy soul lusteth after', 'a gluttonous man, and a winebibber', 'Leviticus 10:8', 'Priests going into the tabernacle', 'Our recommended practice', 'Back to Cana']) assert.ok(text.includes(phrase), 'slides lack: ' + phrase);
assert.doesNotMatch(text, /could not be loaded|exceeds the supported reading limit|Theology 258/, 'a slide is wrong');
const lessonSlides = await present('#/study/lesson/jesus-8');
assert.doesNotMatch(lessonSlides.join('\n'), /Related Study/, 'the link must not become a slide of lesson 8');
console.log(`Presentation: study ${slides.length} slides; lesson 8 ${lessonSlides.length} slides`);
await browser.close();
assert.deepEqual(errors, [], 'page errors');
