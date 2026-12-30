// "Show to the class": text only, picture only or both; every slide fits the screen without scrolling; a picture file is
// asked for only when a picture is chosen; missing files, unchecked languages and the five themes.
// Run:  node tests/ministry-slides-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, root, output, fileURL, serve} from './browser-support.mjs';

const data = name => { const t = fs.readFileSync(path.join(root, `ministry/data/${name}.js`), 'utf8'); const head = `add(${JSON.stringify(name)},`; return JSON.parse(t.slice(t.indexOf(head) + head.length, t.lastIndexOf(')'))); };
const course = data('course'), art = Object.values(data('art.en'));
const lessons = ['LE', 'BA', 'RT'].flatMap(age => course.lessons.filter(l => course.ready[`${age}-${l.id}`]).map(l => [age, l.id]));
fs.mkdirSync(output, {recursive: true});
const site = await serve(root), app = site.url + 'index.html', browser = await chromium.launch(launchOptions);
const open = async (hash, {lang = 'en', width = 1366, height = 768, theme, base = app, watch} = {}) => {
  const page = await browser.newPage({viewport: {width, height}});
  page.on('pageerror', e => { throw e; });
  if (watch) page.on('request', r => watch.push(r.url()));
  await page.addInitScript(([l, t]) => { localStorage.setItem('be-lang', l); if (t) localStorage.setItem('be-theme', t); }, [lang, theme]);
  await page.goto(base + hash);
  return page;
};
const ready = (page, age, id) => page.waitForFunction(h => document.querySelector(`#view [data-tools] a[href="${h}"]`), `#/teach/children/${age}/games/${id}`);
const box = page => page.locator('#ministry-slides'), pick = page => page.locator('#ministry-slides [data-show]');
const show = async page => { await page.locator('#view [data-tool="slides"]').click(); await box(page).waitFor(); };
const mode = async (page, m) => { await pick(page).selectOption(m); await page.waitForFunction(k => { const p = document.querySelector('#ministry-slides [data-page]'); return k === 'picture' ? p.hasAttribute('data-only') : k === 'text' ? !p.querySelector('svg') && !p.hasAttribute('data-only') : p.querySelector('svg') && p.querySelector('[data-words]'); }, m); };
const start = page => page.evaluate(() => { const b = document.querySelector('#ministry-slides [data-go="-1"]'); while (!b.disabled) b.click(); });
const at = page => page.locator('#ministry-slides [data-at]').innerText();
const shot = (page, name) => page.screenshot({path: path.join(output, `slides-${name}.png`)});

// Goes through every slide as a teacher would, opening every answer, and reports what does not fit or is missing.
const walk = (page, texts) => page.evaluate(texts => {
  const box = document.querySelector('#ministry-slides'), next = box.querySelector('[data-go="1"]'), wrong = [], seen = [], sizes = [];
  let pictures = 0, n = 0, picture = 0;
  const look = where => {
    const words = box.querySelector('[data-words]'), slide = box.querySelector('[data-slide]'), bar = box.querySelector('[data-bar]').getBoundingClientRect();
    if (bar.bottom > innerHeight + 1 || bar.right > innerWidth + 1) wrong.push(where + ' the buttons are off the screen');
    if (slide.scrollHeight > slide.clientHeight + 1 || slide.scrollWidth > slide.clientWidth + 1) wrong.push(where + ' the slide scrolls');
    if (words && (words.scrollHeight > words.clientHeight + 1 || words.scrollWidth > words.clientWidth + 1)) wrong.push(where + ' the words scroll');
    if (words) sizes.push(parseFloat(getComputedStyle(words).fontSize));
    const svg = box.querySelector('[data-slide] svg');
    if (svg) { pictures++; const r = svg.getBoundingClientRect(); if (r.width < 100 || r.height < 70 || r.bottom > bar.top + 1) wrong.push(`${where} the picture is ${r.width}×${r.height}`); }
    const copy = box.querySelector('[data-slide]').cloneNode(true);
    copy.querySelectorAll('h1,h2,svg,blockquote>strong,[data-note]').forEach(x => x.remove());
    return copy.textContent.replace(/\s/g, '');
  };
  for (;;) {
    seen.push(look(`slide ${++n}`));
    const answer = box.querySelector('[data-answer]');
    if (answer) { answer.click(); if (!box.querySelector('[data-slide]').textContent.includes('✓')) wrong.push(`slide ${n} the answer does not open`); seen.push(look(`answer ${n}`)); }
    if (next.disabled || n > 200) break;
    next.click();
  }
  if (box.querySelector('[data-at]').textContent !== `${n} / ${n}`) wrong.push('the count is wrong');
  const all = seen.join(''), plain = s => { const d = document.createElement('div'); d.innerHTML = s.replace(/\[([^\]]+)\]/g, (x, ref) => { const r = parseRef(ref); return r ? refLink(r) : x; }); return d.textContent.replace(/\s/g, ''); };
  for (const t of texts) if (!all.includes(plain(t))) wrong.push('missing: ' + t.slice(0, 60));
  return {wrong, n, pictures, least: Math.min(...sizes)};
}, texts);
const texts = l => [...l.objectives, ...l.explanation.filter(x => x[0] !== 'h').map(x => x[1]), ...l.application, ...l.discussion.map(d => d[0]), ...l.quiz.flatMap(q => [q.q, q.why])];

try {
  // Every lesson, age and language: everything the lesson says is on a slide, and no slide scrolls. The work is shared out.
  const sizes = [['phone', 360, 640], ['sideways', 640, 360], ['tablet', 768, 1024], ['old computer', 1024, 768], ['computer', 1366, 768], ['projector', 1920, 1080]];
  const jobs = [];
  for (const lang of ['en', 'tl', 'ceb']) for (let part = 0; part < 4; part++) jobs.push([lang, lessons.filter((_, i) => i % 4 === part)]);
  const faults = []; let slides = 0, least = 99, checked = 0;
  await Promise.all(Array.from({length: 4}, async () => {
    for (let job; (job = jobs.shift());) {
      const [lang, list] = job, page = await open('#/teach/children', {lang});
      for (const [age, id] of list) {
        const file = `${age}-${id}.${lang}`, has = fs.existsSync(path.join(root, `ministry/data/${file}.js`));
        const lesson = data(has ? file : `${age}-${id}.en`), wanted = texts(lesson), drawn = art.filter(a => a.lesson === id && a.ages.includes(age)).length;
        await page.evaluate(h => { location.hash = h; }, `#/teach/children/${age}/${id}`); await ready(page, age, id);
        // Two sizes for each lesson and language, in turn; over the three languages each lesson is seen at all six.
        const first = (lessons.findIndex(x => x[0] === age && x[1] === id) + 2 * ['en', 'tl', 'ceb'].indexOf(lang)) % 6;
        for (const [name, width, height] of [sizes[first], sizes[(first + 1) % 6]]) {
          await page.setViewportSize({width, height}); await show(page);
          assert.equal(await pick(page).count(), drawn ? 1 : 0, `${file}: the choice is there only with a picture`);
          for (const m of drawn ? ['text', 'both', 'picture'] : ['text']) {
            await start(page); if (drawn) await mode(page, m); await start(page);
            const got = await walk(page, m === 'picture' ? [] : wanted);
            if (got.wrong.length) faults.push(`${file} ${m} ${name}: ${got.wrong.join('; ')}`);
            if (m === 'text') assert.equal(got.pictures, 0); if (m === 'picture') assert.equal(got.n, drawn); if (m === 'both') assert.ok(got.pictures, `${file} ${name}: no picture beside the text`);
            if (m !== 'picture') { least = Math.min(least, got.least); slides += got.n; } checked++;
          }
          if (drawn) await mode(page, 'text');
          await page.keyboard.press('Escape'); assert.equal(await box(page).count(), 0);
        }
      }
      await page.close();
    }
  }));
  assert.deepEqual(faults, []);
  assert.ok(least >= 18, `smallest letters ${least}`);
  console.log(`PASS fits: ${lessons.length} lessons × 3 languages, ${checked} shows, ${slides} slides; smallest letters ${least}`);

  // The picture is asked for only when a picture is chosen; the choice is remembered; text only stays the start.
  const asked = [], artwork = () => asked.filter(u => /ministry\/art\//.test(u));
  let page = await open('#/teach/children/RT/T33', {watch: asked}); await ready(page, 'RT', 'T33'); await page.locator('#view svg[data-picture]').first().waitFor(); await page.waitForLoadState('networkidle');
  const before = artwork().length; await show(page);
  assert.equal(await pick(page).inputValue(), 'text'); assert.equal(await box(page).locator('svg').count(), 0); assert.equal(artwork().length, before);
  assert.deepEqual(await pick(page).locator('option').allInnerTexts(), ['Text only', 'Picture only', 'Picture + text']);
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  const where = await at(page), heading = () => box(page).locator('h2').innerText(), idea = await heading();
  await mode(page, 'both'); assert.equal(await heading(), idea, 'the same idea stays on the screen'); await shot(page, 'both');
  await mode(page, 'picture'); assert.equal(await at(page), '1 / 3'); await shot(page, 'picture'); await page.keyboard.press('ArrowRight'); assert.equal(await at(page), '2 / 3');
  await mode(page, 'text'); assert.equal(await at(page), where, 'back where the words were'); await shot(page, 'text');
  await mode(page, 'both'); await page.keyboard.press('Escape'); await show(page); await page.waitForFunction(() => document.querySelector('#ministry-slides svg')); assert.equal(await pick(page).inputValue(), 'both', 'remembered');
  const two = async () => page.evaluate(() => { const s = new Set(), n = document.querySelector('#ministry-slides [data-go="1"]'); for (;;) { s.add(document.querySelector('#ministry-slides svg')?.getAttribute('aria-label')); if (n.disabled) return [...s].filter(Boolean).length; n.click(); } });
  assert.equal(await two(), 3, 'all three pictures of the lesson are used');
  // Turned while an answer is open: the same question and its answer stay.
  await page.evaluate(() => { const q = s => document.querySelector('#ministry-slides ' + s); while (!q('[data-answer]')) q('[data-go="-1"]').click(); q('[data-answer]').click(); });
  const open_ = await box(page).locator('[data-slide]').innerText(); await page.setViewportSize({width: 390, height: 844}); await page.waitForTimeout(300);
  assert.ok((await box(page).locator('[data-slide]').innerText()).includes('✓') && open_.includes('✓'));
  assert.equal(await page.evaluate(() => presenting()), true, 'an update waits while the class is looking');
  await page.close();
  console.log('PASS choice, place and memory');

  // A slow connection: with every picture held back the show starts at once in text and can be used; the picture then comes.
  page = await browser.newPage(); let free; const held = new Promise(r => { free = r; });
  await page.route(/ministry\/art\//, async r => { await held; await r.continue().catch(() => {}); });
  await page.goto(app + '#/teach/children/LE/J01', {waitUntil: 'commit'}); await ready(page, 'LE', 'J01'); await show(page); await pick(page).selectOption('both');
  assert.equal(await box(page).locator('svg').count(), 0); await page.locator('#ministry-slides [data-go="1"]').click(); assert.match(await at(page), /^2 /);
  await page.keyboard.press('Escape'); await show(page); assert.equal(await pick(page).inputValue(), 'text', 'a picture that never came is not remembered');
  await pick(page).selectOption('both'); free(); await page.waitForFunction(() => document.querySelector('#ministry-slides svg')); await page.close();
  // Files that do not come: the text stays, and the teacher is told.
  page = await browser.newPage(); await page.route(/ministry\/art\//, r => r.abort());
  await page.goto(app + '#/teach/children/LE/J01'); await ready(page, 'LE', 'J01'); await show(page);
  for (const m of ['both', 'picture']) { await pick(page).selectOption(m); await page.waitForFunction(() => document.querySelector('#ministry-slides [role=status]').textContent); assert.equal(await pick(page).inputValue(), 'text'); assert.equal(await box(page).locator('svg').count(), 0); assert.ok((await box(page).locator('[data-words]').innerText()).trim()); }
  assert.match(await box(page).locator('[role=status]').innerText(), /could not be loaded/); await page.close();
  console.log('PASS slow and missing pictures');

  // Unchecked languages: the notes and the choice are marked as English; a verse, a question and the quiz never have a picture.
  for (const lang of ['tl', 'ceb']) {
    page = await open('#/teach/children/BA/J02', {lang}); await ready(page, 'BA', 'J02'); await show(page); await mode(page, 'both');
    assert.equal(await box(page).locator('svg').getAttribute('lang'), 'en'); assert.equal(await box(page).locator('[data-note]').first().getAttribute('lang'), 'en'); assert.equal(await pick(page).getAttribute('lang'), 'en');
    await page.close();
  }
  page = await open('#/teach/children/BA/J02'); await ready(page, 'BA', 'J02'); await show(page); await mode(page, 'both');
  assert.deepEqual(await page.evaluate(() => { const bad = [], q = s => document.querySelector('#ministry-slides ' + s); for (;;) { if (/Memory verse|Discussion|Quiz/.test(q('h1,h2')?.textContent) && q('svg')) bad.push(q('h2').textContent); if (q('[data-go="1"]').disabled) return bad; q('[data-go="1"]').click(); } }), []);
  await page.close();
  // The page opened by double click, and the five themes.
  page = await open('#/teach/children/LE/T26', {base: fileURL(root)}); await ready(page, 'LE', 'T26'); await show(page); await mode(page, 'both'); await page.close();
  page = await open('#/home'); const themes = await page.evaluate(() => Object.keys(THEMES)); await page.close(); assert.equal(themes.length, 5);
  for (const theme of themes) {
    page = await open('#/teach/children/LE/J01', {theme}); await ready(page, 'LE', 'J01'); await show(page); await mode(page, 'both'); await page.locator('#ministry-slides [data-go="1"]').click(); await page.locator('#ministry-slides [data-go="1"]').click();
    const low = await page.evaluate(() => {
      const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
      const ground = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; } };
      return [...document.querySelectorAll('#ministry-slides :is(h1,h2,p,li,a,button,select,span)')].filter(e => e.textContent.trim() && !e.disabled).map(e => { const a = lum(getComputedStyle(e).color), b = lum(ground(e)); return [e.textContent.slice(0, 20), (Math.max(a, b) + .05) / (Math.min(a, b) + .05)]; }).filter(x => x[1] < 4.5);
    });
    assert.deepEqual(low, [], theme + ': letters that are hard to read'); await shot(page, 'theme-' + theme); await page.close();
  }
  console.log('PASS languages, double click and themes');
} finally { await browser.close(); await site.close(); }
