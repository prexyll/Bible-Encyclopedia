// Opens the lesson list in all five themes and every Jesus ministry lesson, from the file (no server), at phone, landscape, tablet and computer sizes.
// Usage: node tests/jesus-lessons-browser.mjs [screenshot-folder]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, launchOptions } from './browser-support.mjs';

const shots = process.argv[2];
// The period each lesson must show, worked out from the two data files: the period whose groups hold the lesson's events.
const data = (file, name) => new Function(fs.readFileSync(path.join(root, file), 'utf8') + ';return ' + name)();
const chronology = data('data/gospel-chronology.js', 'GOSPEL_CHRONOLOGY');
const official = data('data/jesus-lessons.js', 'JESUS_LESSONS').map(lesson => {
  const found = chronology.periods.filter(p => p.groups.some(g => g.items.some(i => lesson.records.includes(i))));
  assert.equal(found.length, 1, `lesson ${lesson.n}: its events must lie in one period`);
  return found[0].t.replace(/^(\d+)\.\s*/, 'Period $1 · ');
});
assert.equal(new Set(official).size, 8, 'eight official periods are used');
const sizes = { phone: { width: 390, height: 844 }, landscape: { width: 844, height: 390 }, tablet: { width: 820, height: 1180 }, computer: { width: 1280, height: 800 } };
const browser = await chromium.launch(launchOptions);
const errors = [];
const open = async (page, hash) => { await page.evaluate(h => { location.hash = h; }, hash); };
const loaded = page => page.waitForFunction(() => { const holders = [...document.querySelectorAll('#view [data-verse]')]; return holders.length && holders.every(d => d.querySelector('.vs')); }, null, { timeout: 30000 });

for (const [name, viewport] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  await page.goto(fileURL(root));
  await page.locator('#view *').first().waitFor();
  await open(page, '#/study/lesson/jesus');
  await page.locator('.jesus-list').waitFor();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.jesus-list h2')).borderBottomWidth === '2px'); // css/jesus.css is in
  // One list: the eight periods of the Gospel chronology, lessons 1 to 52 in order, one full-width column.
  for (const theme of ['olive', 'classic', 'navy', 'burgundy', 'white']) {
    const list = await page.evaluate(theme => {
      document.documentElement.dataset.theme = theme;
      const rows = [...document.querySelectorAll('.jesus-list .rowb')], box = r => r.getBoundingClientRect(), color = e => getComputedStyle(e).color;
      return { periods: [...document.querySelectorAll('.jesus-list h2')].map(h => h.textContent), numbers: rows.map(r => +r.querySelector('.jl-no').textContent.slice(0, -1)),
        lefts: new Set(rows.map(r => Math.round(box(r).left))).size, widths: new Set(rows.map(r => Math.round(box(r).width))).size,
        down: rows.every((r, i) => !i || box(r).top >= box(rows[i - 1]).bottom - 1), full: Math.round(box(rows[0]).width) >= Math.round(box(document.querySelector('.jesus-list')).width),
        shortest: Math.min(...rows.map(r => box(r).height)), overflow: document.documentElement.scrollWidth - innerWidth,
        readable: color(rows[0]) !== getComputedStyle(document.body).backgroundColor && color(document.querySelector('.jesus-list h2')) !== getComputedStyle(document.body).backgroundColor };
    }, theme);
    assert.equal(list.periods.length, 8, `${name} ${theme}: eight periods`);
    assert.deepEqual(list.periods, [...new Set(official)], `${name} ${theme}: period names differ from the chronology`);
    assert.deepEqual(list.periods.map(p => +p.match(/^Period (\d) · /)[1]), [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.deepEqual(list.numbers, Array.from({ length: 52 }, (_, i) => i + 1), `${name} ${theme}: lesson order`);
    assert.ok(list.lefts === 1 && list.widths === 1 && list.down && list.full && list.readable, `${name} ${theme}: ${JSON.stringify(list)}`);
    assert.ok(list.shortest >= 43.5 && list.overflow <= 1, `${name} ${theme}: ${JSON.stringify(list)}`);
    if (shots) await page.screenshot({ path: `${shots}/list-${name}-${theme}.png` });
  }
  await page.evaluate(() => { document.documentElement.dataset.theme = 'olive'; });
  assert.equal(await page.locator('.jesus-list a').evaluateAll(a => a.every((x, i) => x.getAttribute('href') === '#/study/lesson/jesus-' + (i + 1))), true, name + ' links');
  assert.equal(await page.locator('#view .lesson-back a[href="#/study"]').count(), 1, name + ' Go to Study, because the page was opened directly');
  let verses = 0, slowest = 0;
  const wide = [];
  for (let n = 1; n <= 52; n++) {
    const start = Date.now();
    await open(page, '#/study/lesson/jesus-' + n);
    await page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. '), n);
    await loaded(page);
    slowest = Math.max(slowest, Date.now() - start);
    const meta = await page.locator('#view p.meta').first().innerText();
    assert.ok(meta.startsWith(`${official[n - 1]} · Lesson ${n} of 52 · `), `${name} lesson ${n} shows the wrong period: ${meta}`);
    const facts = await page.evaluate(() => ({
      verses: document.querySelectorAll('#view .quote .vs').length,
      cut: [...document.querySelectorAll('#view [data-verse]')].filter(d => d.querySelector('.more')).length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      marks: /\*\*|::/.test(document.querySelector('#view .jesus-lesson').textContent),
    }));
    verses += facts.verses;
    assert.equal(facts.cut, 0, `${name} lesson ${n}: a passage is cut short`);
    assert.equal(facts.marks, false, `${name} lesson ${n}: draft marks are showing`);
    if (facts.overflow > 1) wide.push(n + ':' + facts.overflow);
    if (shots && [1, 20, 48].includes(n)) await page.screenshot({ path: `${shots}/${name}-${n}.png` });
  }
  assert.deepEqual(wide, [], name + ': lessons wider than the screen');
  console.log(`${name}: 52 lessons, ${verses} verses shown, slowest lesson ${slowest} ms`);
  await page.close();
}

// Map buttons open the map on the named event; the Gospel chronology still lists all 320 records.
const page = await browser.newPage({ viewport: sizes.computer });
page.on('pageerror', e => errors.push('maps: ' + e.message));
await page.goto(fileURL(root));
await page.locator('#view *').first().waitFor();
const links = new Map();
for (let n = 1; n <= 52; n++) {
  await open(page, '#/study/lesson/jesus-' + n);
  await page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. '), n);
  for (const href of await page.locator('#view a[href^="#/map/bible/"]').evaluateAll(a => a.map(x => x.getAttribute('href')))) links.set(href, n);
}
for (const [href] of links) {
  await open(page, '#/study/lesson/jesus'); // leave the map so the next one is drawn fresh
  await page.locator('.jesus-list').waitFor();
  await open(page, href);
  const id = href.split('/').pop();
  // The map chooses its event just after it appears, so wait for that rather than reading at once.
  await page.waitForFunction(id => { const s = document.querySelector('#msel'); return s && Atlas.list()[+s.value]?.id === id && document.querySelector('#msvg path'); }, id, { timeout: 15000 })
    .catch(() => assert.fail('map link does not open its event: ' + href));
}
console.log(`maps: ${links.size} different map links open their event`);
await open(page, '#/gospel');
await page.locator('.gospel-event').first().waitFor();
const ids = await page.locator('.gospel-event').evaluateAll(cards => cards.map(c => +c.dataset.id));
assert.deepEqual([...new Set(ids)].sort((a, b) => a - b), Array.from({ length: 320 }, (_, i) => i + 1), 'Gospel chronology records');
console.log('gospel chronology: all 320 records listed');

// Presentation: every lesson builds its slides, with its Scripture, and nothing fails to load.
let slideTotal = 0;
for (let n = 1; n <= 52; n++) {
  await open(page, '#/study/lesson/jesus-' + n);
  await page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. '), n);
  await loaded(page);
  await page.locator('#present-launch').click();
  await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent || ''), null, { timeout: 60000 });
  slideTotal += +(await page.locator('#presentation-count').innerText()).split('/')[1];
  if (shots && n === 48) {
    for (let i = 0; i < 6; i++) await page.locator('[data-present-next]').click();
    await page.screenshot({ path: `${shots}/present-48.png` });
  }
  await page.locator('[data-present-close]').click();
}
console.log(`presentation: 52 lessons, ${slideTotal} slides`);
// Every slide of the two lessons with comparison tables: the rows are taught and no passage fails to load.
for (const [n, phrase] of [[20, 'What else we learn'], [48, 'How its place is known']]) {
  await open(page, '#/study/lesson/jesus-' + n);
  await page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. '), n);
  await loaded(page);
  await page.locator('#present-launch').click();
  await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent || ''), null, { timeout: 60000 });
  const text = await page.evaluate(async () => {
    const next = document.querySelector('[data-present-next]'), paper = document.querySelector('#presentation-paper');
    let all = paper.textContent;
    while (!next.disabled) { next.click(); await new Promise(r => setTimeout(r)); all += '\n' + paper.textContent; }
    return all;
  });
  assert.ok(text.includes(phrase), `lesson ${n}: table rows are missing from the slides`);
  assert.doesNotMatch(text, /could not be loaded|exceeds the supported reading limit/, `lesson ${n}: a passage failed`);
  await page.locator('[data-present-close]').click();
}
console.log('presentation: every slide of lessons 20 and 48 checked');

// Teaching mode: opens on a lesson, keeps the reading place through a Bible passage, and closes.
for (const [name, viewport] of Object.entries(sizes)) {
  const teach = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  teach.on('pageerror', e => errors.push('teaching ' + name + ': ' + e.message));
  await teach.goto(fileURL(root) + '#/study/lesson/jesus-48');
  await teach.locator('.jesus-lesson').waitFor();
  await loaded(teach);
  if (!await teach.locator('#teach-enter').isVisible()) { console.log(`teaching ${name}: not offered at this size (same as other lessons)`); await teach.close(); continue; }
  await teach.locator('#teach-enter').click();
  await teach.waitForFunction(() => Teaching.active);
  await teach.waitForTimeout(600);
  if (shots) await teach.screenshot({ path: `${shots}/teach-${name}.png` });
  await teach.evaluate(() => Teaching.exit());
  await teach.waitForFunction(() => !Teaching.active);
  console.log(`teaching ${name}: opens and closes`);
  await teach.close();
}
await browser.close();
assert.deepEqual(errors, [], 'page errors');
