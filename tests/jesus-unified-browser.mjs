// Jesus’ Life and Ministry as one study: Period → Lesson → Related events → Scripture → Bible Map.
// Run from the repository folder: node tests/jesus-unified-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, root, output, fileURL, serve, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const errors = [];
const ok = text => console.log('PASS', text);
const read = (file, name) => new Function(fs.readFileSync(`${root}/${file}`, 'utf8') + `;return ${name}`)();
const chronology = read('data/gospel-chronology.js', 'GOSPEL_CHRONOLOGY'), lessons = read('data/jesus-lessons.js', 'JESUS_LESSONS');
const groups = chronology.periods.flatMap(p => p.groups);
const PERIODS = chronology.periods.map(p => p.t.replace(/^(\d+)\.\s*/, 'Period $1 · '));
const all320 = Array.from({ length: 320 }, (_, i) => i + 1);

async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const page = await context.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return { context, page };
}
const lessonURL = n => '#/study/lesson/jesus-' + n;
async function lesson(page, n) {
  await page.goto(fileURL(root) + lessonURL(n));
  await page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. ') && document.querySelector('#jl-events'), n);
}
const events = async page => { await page.goto(fileURL(root) + '#/study/gospel'); await page.locator('.gospel-event').first().waitFor(); };
const fits = (page, what) => page.evaluate(() => Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth,
  document.querySelector('#view').scrollWidth - document.querySelector('#view').clientWidth)).then(wide => assert.ok(wide <= 1, `${what}: ${wide}px too wide`));
const panelReady = page => page.waitForFunction(() => { const v = [...document.querySelectorAll('#pbody [data-verse]')]; return v.length && v.every(x => x.textContent.trim() && !x.textContent.includes('could not be loaded')); });

try {
  const { context, page } = await open();

  // One primary entry in Study, and two clearly labelled views inside it.
  await page.goto(fileURL(root) + '#/study');
  await page.locator('.section-grid').first().waitFor();
  assert.equal(await page.locator('#view a[href="#/study/lesson/jesus"]').count(), 1);
  assert.equal(await page.locator('#view a[href="#/study/gospel"]').count(), 0);
  assert.doesNotMatch(await page.locator('#view').innerText(), /Gospel Chronology/);
  await page.locator('#view a[href="#/study/lesson/jesus"]').click();
  await page.locator('.jesus-list').waitFor();
  const view = async () => ({ h1: await page.locator('#view h1').textContent(), tabs: await page.locator('.jesus-view b').allTextContents(),
    current: await page.locator('.jesus-view[aria-current=page] b').textContent(), back: await page.locator('#view .lesson-back a').getAttribute('href') });
  assert.deepEqual(await view(), { h1: 'Jesus’ Life and Ministry', tabs: ['Study the 52 Lessons', 'Explore the 320 Events'], current: 'Study the 52 Lessons', back: '#/study' });
  assert.deepEqual(await page.locator('.jesus-list h2').allTextContents(), PERIODS);
  await page.screenshot({ path: `${output}/unified-lessons.png` });
  await page.locator('.jesus-view', { hasText: 'Explore the 320 Events' }).click();
  await page.locator('.gospel-event').first().waitFor();
  assert.deepEqual(await view(), { h1: 'Jesus’ Life and Ministry', tabs: ['Study the 52 Lessons', 'Explore the 320 Events'], current: 'Explore the 320 Events', back: '#/study' });
  assert.deepEqual(await page.locator('.gospel-period>h2').allTextContents(), PERIODS);
  assert.equal(await page.locator('.gospel-event').count(), 320);
  assert.deepEqual(await page.locator('.gospel-group>p>a.gospel-lesson').evaluateAll(a => a.map(x => x.getAttribute('href'))), lessons.map(x => lessonURL(x.n)));
  await page.screenshot({ path: `${output}/unified-events.png` });
  for (const hash of ['#/gospel', '#/study/gospel']) { await page.goto(fileURL(root) + hash); await page.locator('.gospel-event').first().waitFor(); }
  ok('one Study entry; two labelled views with the same eight periods; old links work');

  // All 52 lessons show their own events, in order. All 320 open from their lesson with the King James Bible.
  const listed = [];
  let markers = 0, maps = [];
  for (const x of lessons) {
    await lesson(page, x.n);
    const found = await page.evaluate(() => ({
      numbers: [...document.querySelectorAll('#jl-events [data-gospel-event]')].map(b => Number(b.dataset.gospelEvent) + 1),
      titles: [...document.querySelectorAll('#jl-events [data-gospel-event] b')].map(b => b.textContent === GOSPEL_HARMONY[Number(b.parentElement.dataset.gospelEvent)][0]),
      refs: [...document.querySelectorAll('#jl-events li')].every(li => li.querySelector('a.ref')),
      markers: document.querySelectorAll('#jl-events .gospel-marker').length,
      jump: document.querySelector('.jl-jump').textContent,
      maps: [...document.querySelectorAll('#jl-events a.jl-map')].map(a => a.getAttribute('href')),
    }));
    const expected = groups[x.n - 1].items.filter(i => typeof i === 'number');
    assert.deepEqual(found.numbers, expected, `lesson ${x.n} events`);
    assert.deepEqual([...found.numbers].sort((a, b) => a - b), [...x.records].sort((a, b) => a - b), `lesson ${x.n} records`);
    assert.ok(found.titles.every(Boolean) && found.refs, `lesson ${x.n} titles and references`);
    assert.equal(found.jump, `${expected.length} related event${expected.length === 1 ? '' : 's'} ↓`);
    markers += found.markers; maps.push(...found.maps); listed.push(...found.numbers);
    const bad = await page.evaluate(() => [...document.querySelectorAll('#jl-events [data-gospel-event]')].flatMap(b => {
      b.click();
      const body = document.querySelector('#pbody'), number = Number(b.dataset.gospelEvent) + 1;
      return body.querySelector('h2')?.textContent.startsWith(number + '. ') && body.querySelector('.gospel-passage [data-verse]') && !body.querySelector('.gospel-lesson') ? [] : [number];
    }));
    assert.deepEqual(bad, [], `lesson ${x.n} event panels`);
    await panelReady(page);
    await page.locator('#pclose').click();
  }
  assert.deepEqual([...listed].sort((a, b) => a - b), all320, 'all 320 events, once each');
  assert.equal(markers, Object.keys(chronology.markers).length);
  ok(`52 lessons; 320 related events, once each and in order; every panel opens; ${markers} markers kept`);

  // Bible Map connections from the lessons.
  const routes = [...new Set(maps)];
  for (const route of routes) {
    await page.goto(fileURL(root) + route);
    await page.locator('#view svg, #view canvas').first().waitFor();
    await lesson(page, 1);
  }
  assert.ok(maps.length >= 60 && routes.length >= 25, `${maps.length} map links, ${routes.length} places`);
  ok(`${maps.length} map links in the lessons open ${routes.length} map pages`);

  // Lesson → Related events → Scripture → Map, and Back.
  await lesson(page, 3);
  await page.locator('.jl-jump').click();
  await page.waitForFunction(() => document.querySelector('#jl-events').getBoundingClientRect().top < innerHeight / 2);
  await page.screenshot({ path: `${output}/unified-related.png` });
  await page.locator('#jl-events [data-gospel-event]').first().click(); await panelReady(page);
  await page.screenshot({ path: `${output}/unified-panel.png` });
  await page.locator('#pclose').click();
  await page.locator('#view .lesson-back a').click(); await page.locator('.jesus-list').waitFor();
  await page.locator('#view .lesson-back a').click(); await page.waitForFunction(() => location.hash === '#/study');
  // From the event list to the lesson that teaches an event.
  await events(page);
  await page.locator('.gospel-event-open[data-gospel-event="0"]').click();
  await page.locator('#pbody a.gospel-lesson').click();
  await page.waitForFunction(() => location.hash === '#/study/lesson/jesus-1' && document.querySelector('#panel').hidden && document.querySelector('#jl-events'));
  ok('jump to related events, open Scripture, Back to the lessons and Study; event list leads to the lesson');

  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  for (const theme of themes) {
    for (const go of [() => lesson(page, 21), () => events(page), async () => { await page.goto(fileURL(root) + '#/study/lesson/jesus'); await page.locator('.jesus-list').waitFor(); }]) {
      await go(); await page.evaluate(t => applyTheme(t, false), theme);
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
      await fits(page, theme);
    }
  }
  ok('five themes: ' + themes.join(', '));

  // Teaching Mode: the lesson with its events, and an event opened from it.
  await lesson(page, 8);
  await page.locator('#teach-enter').click(); await page.waitForFunction(() => Teaching.active);
  await page.locator('#jl-events [data-gospel-event]').first().click(); await panelReady(page);
  await page.screenshot({ path: `${output}/unified-teaching.png` });
  await page.locator('#pclose').click();
  await page.evaluate(() => Teaching.exit()); await page.waitForFunction(() => !Teaching.active);
  ok('Teaching Mode');

  // Present Lesson, and Present Event from the panel.
  await lesson(page, 3);
  await page.locator('#present-launch').click();
  await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count').textContent), null, { timeout: 60000 });
  const slides = await page.evaluate(async () => {
    const next = document.querySelector('[data-present-next]'), paper = document.querySelector('#presentation-paper'), all = [paper.textContent];
    while (!next.disabled) { next.click(); await new Promise(r => setTimeout(r)); all.push(paper.textContent); }
    return all.join('\n').replace(/\s+/g, ' ');
  });
  assert.ok(slides.includes('Related events'));
  for (const n of groups[2].items) assert.ok(slides.includes(`${n}. `), 'slide list is missing event ' + n);
  await page.locator('[data-present-close]').click();
  await page.locator('#jl-events [data-gospel-event]').first().click(); await panelReady(page);
  await page.locator('#gospel-present-event').click();
  await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count').textContent), null, { timeout: 60000 });
  await page.locator('[data-present-close]').click();
  ok('Present Lesson includes the related events; Present Event works from a lesson');

  // Teaching Library: both under Life of Christ, told apart by name.
  await page.goto(fileURL(root) + '#/control');
  await page.click('.fot-tabs [data-tab=lesson]'); await page.waitForSelector('.fot-lib-list .fot-result');
  const search = async words => {
    await page.fill('.fot-lib-search', words);
    return page.evaluate(() => [...document.querySelectorAll('.fot-lib-list .fot-result')].map(b => [b.dataset.id, b.querySelector('.fot-kind').textContent]));
  };
  const birth = await search('birth of Jesus');
  assert.ok(birth.some(([id, kind]) => id.startsWith('jesus:') && kind === 'Teaching Lesson'));
  assert.ok(birth.some(([id, kind]) => id.startsWith('chron-event:') && kind === 'Chronological Event'));
  assert.ok((await search('gospel chronology')).length, 'the old name still finds it');
  assert.equal((await search('jesus lesson')).filter(([id]) => id.startsWith('jesus:')).length > 0, true);
  const counts = await page.evaluate(async () => {
    const out = { lessons: 0, events: 0, related: 0 };
    for (let n = 1; n <= 52; n++) {
      const deck = await FOTContent.build({ type: 'lesson', id: 'jesus:' + n }, 'en', {});
      if (deck.slides.length > 3) out.lessons++;
      if (deck.slides.some(s => [s.heading, s.title].includes('Related events'))) out.related++;
    }
    for (let n = 1; n <= 320; n++) if ((await FOTContent.build({ type: 'lesson', id: 'chron-event:' + n }, 'en', {})).slides.length > 1) out.events++;
    return out;
  });
  assert.deepEqual(counts, { lessons: 52, events: 320, related: 52 });
  await search('birth of Jesus');
  await page.screenshot({ path: `${output}/unified-library.png` });
  ok('Teaching Library: 52 lesson decks with Related events, 320 event decks, clear names, old words still search');
  await context.close();

  for (const [width, height] of [[390, 844], [844, 390], [320, 640]]) {
    const phone = await open({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await phone.page.goto(fileURL(root) + '#/study/lesson/jesus'); await phone.page.locator('.jesus-list').waitFor(); await fits(phone.page, `${width} lessons`);
    await phone.page.screenshot({ path: `${output}/unified-lessons-${width}.png` });
    await lesson(phone.page, 21); await fits(phone.page, `${width} lesson 21`);
    await phone.page.locator('.jl-jump').click(); await phone.page.screenshot({ path: `${output}/unified-related-${width}.png` });
    await phone.page.locator('#jl-events [data-gospel-event]').first().click(); await panelReady(phone.page);
    await events(phone.page); await fits(phone.page, `${width} events`);
    await phone.context.close();
  }
  ok('phone portrait, landscape and narrow');

  // Offline: the installed web app after one use.
  const server = await serve(root), web = await open();
  await web.page.goto(server.url + 'index.html');
  await web.page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  const offline = async () => {
    await web.page.goto(server.url + 'index.html#/study/lesson/jesus-3'); await web.page.reload(); await web.page.locator('#jl-events [data-gospel-event]').first().click(); await panelReady(web.page);
    await web.page.goto(server.url + 'index.html#/study/gospel'); await web.page.reload(); await web.page.locator('.gospel-event').first().waitFor();
    assert.equal(await web.page.locator('.gospel-event').count(), 320);
  };
  await offline(); await server.close(); errors.length = 0; await web.context.setOffline(true); await offline();
  ok('offline from the saved copy (and from the file itself, above)');
  await web.context.close();

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
}
