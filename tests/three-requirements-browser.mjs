// The Three Requirements of God in a real browser: the short section, the complete lesson, Teaching Mode,
// Presentation, the Teaching Library, five themes, phones and offline use.
// Run from the repository folder: node tests/three-requirements-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, root, output, fileURL, serve, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const errors = [];
const ok = text => console.log('PASS', text);
const FIVE = '#/study/lesson/five-things-to-know-to-be-saved', LESSON = '#/study/gospel-roads/three-standards';
const THREE = [
  ['1. Be Holy', '1 Peter 1:16', 'Because it is written, Be ye holy; for I am holy.'],
  ['2. Without Shedding of Blood', 'Hebrews 9:22', 'And almost all things are by the law purged with blood; and without shedding of blood is no remission.'],
  ['3. Without Faith It Is Impossible to Please God', 'Hebrews 11:6', 'But without faith it is impossible to please him: for he that cometh to God must believe that he is, and that he is a rewarder of them that diligently seek him.'],
];
async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const page = await context.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return { context, page };
}
const filled = page => page.waitForFunction(() => { const v = [...document.querySelectorAll('#view [data-verse]')]; return v.length && v.every(x => x.textContent.trim() && !x.textContent.includes('could not be loaded')); });
const visit = async (page, hash, marker) => { await page.goto(fileURL(root) + hash); await page.locator(marker).first().waitFor(); await filled(page); };
const fits = (page, what) => page.evaluate(() => Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth,
  document.querySelector('#view').scrollWidth - document.querySelector('#view').clientWidth)).then(wide => assert.ok(wide <= 1, `${what}: ${wide}px too wide`));

async function shortSection(page) {
  await visit(page, FIVE, '#three-requirements');
  const found = await page.evaluate(() => {
    const out = [];
    for (let s = document.querySelector('#three-requirements').nextElementSibling; s?.matches('section') && s.querySelector('h3'); s = s.nextElementSibling)
      out.push({ title: s.querySelector('h3').textContent, ref: s.querySelector('.quote a').textContent, verse: s.querySelector('[data-verse]').textContent, paragraphs: s.querySelectorAll(':scope > p').length });
    return out;
  });
  assert.deepEqual(found.map(f => f.title), THREE.map(t => t[0]));
  found.forEach((f, i) => {
    assert.equal(f.ref, THREE[i][1]);
    assert.ok(f.verse.replace(/\s+/g, ' ').includes(THREE[i][2]), f.ref + ' is not the whole KJV verse: ' + f.verse);
    assert.equal(f.paragraphs, 0, 'no explanation under ' + f.title);
  });
  assert.deepEqual(await page.locator('#view h2').allTextContents(), ['1. Sin', 'Three Requirements of God', '2. Death', '3. Judgment', '4. Hell', '5. Heaven', '6. How to Respond to the Gospel', 'Drawings']);
}

try {
  const { context, page } = await open();
  await shortSection(page);
  assert.ok(!(await page.locator('#view').innerText()).includes('Three Requirements for Heaven'), 'the older chart is off this page');
  await page.locator('#three-requirements').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${output}/three-short.png` });
  await page.getByRole('link', { name: /Complete lesson: Three Standards of God/ }).click();
  await page.waitForFunction(h => location.hash === h, LESSON);
  // The address changes before the lesson has replaced the short section: wait for the lesson itself.
  await page.waitForFunction(t => document.querySelector('#view h2')?.textContent === t, THREE[0][0]); await filled(page);
  assert.deepEqual(await page.locator('#view h2').allTextContents(), THREE.map(t => t[0]));
  assert.equal(await page.locator('#view h3').count(), 12);
  await fits(page, 'complete lesson'); await page.screenshot({ path: `${output}/three-lesson.png` });
  await page.getByRole('link', { name: 'Five Things People Need to Know to Be Saved' }).click();
  await page.locator('#three-requirements').waitFor();
  ok('short section with whole KJV verses, link to the complete lesson and back');

  await page.goto(fileURL(root) + '#/study/gospel-roads');
  await page.locator('a.section-link', { hasText: 'Three Standards of God' }).click(); await page.waitForFunction(h => location.hash === h, LESSON);
  await page.goto(fileURL(root) + '#/study/visuals/22'); await page.locator('#view h1').waitFor();
  assert.equal(await page.locator('#view h1').textContent(), 'Righteousness, Justice and Eternal Life in Christ');
  ok('Gospel Sharing menu opens the lesson; drawing 22 has its own title');

  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  for (const theme of themes) for (const hash of [FIVE, LESSON]) {
    await visit(page, hash, '#view .lpt');
    await page.evaluate(t => applyTheme(t, false), theme);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    await fits(page, `${theme} ${hash}`);
  }
  ok('five themes: ' + themes.join(', '));

  // Three languages: the same headings and counts, nothing too wide, and the verses come from that language's Bible.
  const starts = { en: 'Because it is written', tl: 'Sapagka', ceb: 'Kay nahasulat' }, shown = [];
  for (const lang of ['en', 'tl', 'ceb']) {
    await page.goto(fileURL(root) + '#/home'); await page.evaluate(l => setLang(l), lang);
    await visit(page, FIVE, '#three-requirements'); await fits(page, `${lang} ${FIVE}`);
    const verses = await page.evaluate(() => [...document.querySelectorAll('#three-requirements ~ section')].slice(0, 3).map(s => s.querySelector('[data-verse]').textContent.replace(/\s+/g, ' ')));
    assert.equal(verses.length, 3); assert.ok(verses[0].includes(starts[lang]), `${lang}: ${verses[0]}`); shown.push(verses.join(' '));
    await visit(page, LESSON, '#view .lpt'); await fits(page, `${lang} ${LESSON}`);
    assert.equal(await page.locator('#view h2').count(), 3, lang); assert.equal(await page.locator('#view h3').count(), 12, lang);
  }
  assert.equal(new Set(shown).size, 3, 'each language shows its own verses');
  await page.goto(fileURL(root) + '#/home'); await page.evaluate(() => setLang('en'));
  ok('English, Tagalog and Bisaya: headings, points and each Bible’s verses');

  // Teaching Mode on both pages.
  for (const hash of [FIVE, LESSON]) {
    await visit(page, hash, '#view .lpt');
    await page.locator('#teach-enter').click(); await page.waitForFunction(() => Teaching.active); await filled(page);
    if (hash === LESSON) await page.screenshot({ path: `${output}/three-teaching.png` });
    await page.evaluate(() => Teaching.exit()); await page.waitForFunction(() => !Teaching.active);
  }
  ok('Teaching Mode on the short section and the lesson');

  // Present Lesson (the page's own presentation).
  for (const [hash, need] of [[FIVE, [...THREE.map(t => t[0]), ...THREE.map(t => t[2])]], [LESSON, [...THREE.map(t => t[0]), THREE[1][2], 'Christ is the Lamb of God', 'It is finished', 'Good works do not buy salvation']]]) {
    await visit(page, hash, '#view .lpt');
    await page.locator('#present-launch').click();
    await page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count').textContent), null, { timeout: 60000 });
    const total = +(await page.locator('#presentation-count').textContent()).split('/')[1];
    let seen = '';
    for (let i = 1; i <= total; i++) {
      seen += ' ' + (await page.locator('#presentation-paper').innerText()).replace(/\s+/g, ' ');
      if (i < total) await page.locator('[data-present-next]').click();
    }
    for (const words of need) assert.ok(seen.includes(words), `${hash} slides are missing: ${words}`);
    ok(`Present Lesson ${hash}: ${total} slides`);
    await page.reload();
  }

  // Teaching Library and Control Center.
  await page.goto(fileURL(root) + '#/control');
  await page.click('.fot-tabs [data-tab=lesson]');
  await page.waitForSelector('.fot-lib-list .fot-result');
  for (const [words, id] of [['without shedding of blood', 'gospel:standards'], ['atonement', 'gospel:standards'], ['without faith impossible', 'gospel:five'], ['Hebrews 9:22', 'gospel:standards']]) {
    await page.fill('.fot-lib-search', words);
    await page.locator(`.fot-lib-list .fot-result[data-id="${id}"]`).waitFor({ timeout: 10000 }).catch(() => { throw Error(`search "${words}" did not find ${id}`); });
  }
  ok('search finds both studies by heading, word and verse');
  for (const [id, need] of [['gospel:standards', ['1. Be Holy', 'Be ye holy; for I am holy', 'God’s standard of holiness is Himself', 'His sacrifice is finished', 'Saved, kept and called to be holy']],
    ['gospel:five', ['Sin', 'Three Requirements of God', '1. Be Holy', THREE[2][0], 'Death']]]) {
    for (const lang of ['en', 'tl', 'ceb']) {
      const slides = await page.evaluate(async ([id, lang]) => (await FOTContent.build({ type: 'lesson', id }, lang, {})).slides.map(s => ({ kind: s.kind, text: [s.heading, s.body, s.text, ...(s.verses || []).map(v => v.text)].filter(Boolean).join(' ') })), [id, lang]);
      assert.ok(slides.length > 6, `${id} ${lang}`);
      if (lang !== 'en') continue;
      const all = slides.map(s => s.text).join(' ¶ ').replace(/\s+/g, ' ');
      let at = 0;
      for (const words of need) { const next = all.indexOf(words, at); assert.ok(next >= 0, `${id}: "${words}" missing or out of order`); at = next; }
    }
  }
  await page.fill('.fot-lib-search', 'three standards');
  await page.click('.fot-lib-list .fot-result[data-id="gospel:standards"]');
  await page.waitForFunction(() => document.querySelector('.fot-sections input') && !document.querySelector('.fot-go').disabled);
  const [live] = await Promise.all([context.waitForEvent('page'), page.click('text=Open Live Window')]);
  await live.waitForSelector('.fot-main');
  await page.waitForFunction(() => document.querySelector('.fot-connection').dataset.connection === 'connected');
  await page.click('.fot-go');
  await live.waitForFunction(() => document.querySelector('.fot-main').innerText.includes('Three Standards of God'));
  await page.screenshot({ path: `${output}/three-library.png` });
  ok('Preview, Go Live and the projector window');
  await context.close();

  for (const [width, height] of [[390, 844], [844, 390], [320, 640]]) {
    const phone = await open({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await shortSection(phone.page); await fits(phone.page, `short section ${width}x${height}`);
    await phone.page.locator('#three-requirements').scrollIntoViewIfNeeded();
    await phone.page.screenshot({ path: `${output}/three-short-${width}.png` });
    await visit(phone.page, LESSON, '#view .lpt'); await fits(phone.page, `lesson ${width}x${height}`);
    await phone.page.screenshot({ path: `${output}/three-lesson-${width}.png` });
    await phone.context.close();
  }
  ok('phone portrait, landscape and narrow');

  // Offline: the installed web app after one use.
  const server = await serve(root), web = await open();
  await web.page.goto(server.url + 'index.html');
  await web.page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  for (const hash of [FIVE, LESSON]) { await web.page.goto(server.url + 'index.html' + hash); await web.page.reload(); await filled(web.page); }
  await server.close(); errors.length = 0; await web.context.setOffline(true);
  for (const hash of [FIVE, LESSON]) { await web.page.goto(server.url + 'index.html' + hash); await web.page.reload(); await filled(web.page); }
  ok('offline from the saved copy (and from the file itself, above)');
  await web.context.close();

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
}
