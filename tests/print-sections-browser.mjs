// The Print Studio parts next to the Gospel Tracts: handouts, booklets, Scripture cards, maps and charts, custom layouts.
// Nothing is cut off, folded pages are in the right order, backs stand behind their fronts, the lessons stay as they are,
// and leaving the Studio leaves nothing behind.   node tests/print-sections-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, output, fileURL, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const ok = text => console.log('PASS', text), outside = [];
const near = (a, b, by = .4) => Math.abs(a - b) < by;
async function open(viewport = { width: 1366, height: 900 }) {
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => { window.printed = []; window.print = () => window.printed.push(document.querySelectorAll('#ps-print .sheet').length); });
  context.on('request', r => /^https?:/.test(r.url()) && outside.push(r.url()));
  const page = await context.newPage();
  await page.goto(fileURL(root) + '#/print/handouts'); await page.waitForSelector('#ph-list a');
  return { context, page };
}
const ready = page => page.waitForFunction(() => /yes|error/.test(document.querySelector('.ps-editor')?.dataset.ready || ''), null, { timeout: 40000 });
const go = async (page, hash) => { await page.evaluate(h => { document.querySelector('.ps-editor')?.removeAttribute('data-ready'); location.hash = h; }, hash); await page.waitForFunction(h => location.hash === h && !!document.querySelector('.ps-editor'), hash); await ready(page); };
const act = async (page, step) => { await page.evaluate(() => { document.querySelector('.ps-editor').dataset.ready = ''; }); await step(); await ready(page); };
// Is anything outside its box? parts are looked at inside each box.
const HELP = () => {
  window.host = document.body.appendChild(document.createElement('div')); host.style.cssText = 'position:absolute;left:0;top:0';
  window.cutOff = (html, box, part) => { host.innerHTML = html; const bad = [];
    for (const x of host.querySelectorAll(box)) { const w = x.getBoundingClientRect(); for (const y of x.querySelectorAll(part)) { const r = y.getBoundingClientRect(); if (r.bottom > w.bottom + 2 || r.top < w.top - 2 || r.right > w.right + 2 || r.left < w.left - 2) { bad.push([Math.round(r.bottom - w.bottom), Math.round(r.right - w.right), y.textContent.slice(0, 40)]); break; } } }
    host.innerHTML = ''; return bad; };
};
const groups = ['printHandouts', 'printBooklets', 'printCards', 'printCharts', 'printCustom'];

async function handouts() {
  const { page, context } = await open(); await page.evaluate(HELP);
  const r = await page.evaluate(async () => {
    const kinds = Object.keys(PrintDocs.GROUPS); for (const k of kinds) await loadLater(PrintDocs.GROUPS[k].files);
    await PrintBase.stylesReady();
    const before = JSON.stringify([LESSONS, THEOLOGY, DISCIPLESHIP, TOPIC_LESSONS, PRINT_TRACTS]).length, bad = [], one = [];
    const all = kinds.flatMap(k => PrintDocs.list(k, 'en').map(x => x[0])), pick = all.filter((id, i) => !/^(lesson|theology)/.test(id) || i % 9 === 0);
    const styles = [{ length: 'one', design: 'olive' }, { length: 'two', design: 'modern' }, { length: 'full', design: 'storybook', copy: 'teacher', columns: 2 }, { length: 'full', design: 'ink', lang: 'tl', outline: true, lines: true }, { length: 'one', design: 'illustrated', lang: 'ceb' }];
    for (const [i, id] of pick.entries()) {
      const s = { ...PrintHandouts.DEFAULTS, lang: 'en', ...styles[i % styles.length] }, m = await PrintHandouts.compose(id, s), cut = cutOff(m.sheets.join(''), '.pg-in', '.b');
      if (cut.length || m.over) bad.push([id, s.length, cut[0]]);
    }
    for (const id of pick.filter(x => /^(lesson|theology|step|tract)/.test(x))) { const m = await PrintHandouts.compose(id, { ...PrintHandouts.DEFAULTS, lang: 'en' }); if (m.pages > 1) one.push(id); }
    // Teacher's copy: answers and every verse; student: lines to write on.
    const text = async v => { const m = await PrintHandouts.compose('lesson:12', { ...PrintHandouts.DEFAULTS, lang: 'en', length: 'two', ...v }); host.innerHTML = m.sheets.join(''); const o = { text: host.innerText, lines: host.querySelectorAll('.wl i').length }; host.innerHTML = ''; return o; };
    const verse = (await loadBook('ADB', 62))[4][10];
    return { bad, one, n: pick.length, same: before === JSON.stringify([LESSONS, THEOLOGY, DISCIPLESHIP, TOPIC_LESSONS, PRINT_TRACTS]).length, student: await text({}), teacher: await text({ copy: 'teacher' }), tl: await text({ lang: 'tl' }), verse };
  });
  assert.deepEqual(r.bad, [], 'nothing is cut off'); assert.ok(r.same, 'the lessons are not changed');
  assert.ok(r.one.length <= 3, `long lessons that need a second page: ${r.one}`);
  assert.ok(r.student.lines > 8 && !/Answers:/.test(r.student.text)); assert.ok(/Answers:/.test(r.teacher.text)); assert.ok(!/PRACTICAL APPLICATION\s*QUESTIONS/i.test(r.teacher.text), 'no heading without words');
  assert.ok(r.tl.text.includes(r.verse) && /PANGUNAHING TALATA/i.test(r.tl.text), 'Tagalog verses and labels');
  ok(`${r.n} handouts in five settings: nothing cut off, lessons unchanged, student and teacher copies`);

  await go(page, '#/print/handouts/lesson%3A12');
  const title = await page.locator('.ps-view [data-e=title]').first().innerText();
  await page.click('[data-act=edit]');
  const words = page.locator('.ps-view [data-e=lead]').first(), old = await words.innerText();
  await act(page, async () => { await words.click(); await page.keyboard.press('Control+A'); await page.keyboard.type('My own words.'); await page.keyboard.press('Enter'); });
  assert.equal(await page.locator('.ps-view [data-e=lead]').first().innerText(), 'My own words.');
  assert.equal(await page.evaluate(() => LESSONS.find(l => l[0] === 12)[7].includes('My own words')), false);
  assert.equal(await page.locator('.ps-view blockquote [contenteditable]').count(), 0, 'verses cannot be typed over');
  await page.reload(); await ready(page);
  assert.equal(await page.locator('.ps-view [data-e=lead]').first().innerText(), 'My own words.', 'the change is kept on the device');
  await act(page, () => page.click('[data-act=forget]'));
  assert.equal(await page.locator('.ps-view [data-e=lead]').first().innerText(), old); assert.ok(title);
  ok('words can be changed for the handout only, are kept, and can be put back');
  await page.click('[data-act=print]'); await page.waitForFunction(() => window.printed.length === 1);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  assert.equal(await page.evaluate(() => document.getElementById('ps-print')), null);
  await page.setViewportSize({ width: 375, height: 720 }); await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits a phone');
  await page.screenshot({ path: path.join(output, 'print-handout-phone.png') });
  await context.close();
}

// The page to choose a booklet from: small covers of one size, 1 to 4 in a row, drawn only when they come near (owner, 2026-12-31).
async function shelf() {
  const sizes = new Set();
  await Promise.all([[1920, 1000, 4], [1366, 768, 3], [1100, 800, 3], [820, 1180, 2], [844, 390, 2], [390, 844, 1], [320, 640, 1]].map(async ([width, height, cols], i) => {
    const { page, context } = await open({ width, height }); await page.evaluate(() => { location.hash = '#/print/booklets'; }); await page.locator('.ps-book').first().waitFor(); await page.evaluate(() => PrintBase.stylesReady());
    if (cols === 1) { await page.locator('.ps-pic svg').first().waitFor(); assert.ok(await page.locator('.ps-pic svg').count() < 10, 'covers further down wait'); }
    for (const lang of ['en', 'tl', 'ceb']) {
      await page.evaluate(([l, t]) => { document.documentElement.dataset.theme = t; setLang(l); chrome(); route(); }, [lang, ['classic', 'white', 'olive', 'burgundy', 'navy'][i % 5]]);
      await page.waitForFunction(l => document.querySelector('.ps-book h2')?.lang === (l === 'tl' ? 'fil' : l), lang);
      const seen = await page.evaluate(() => { const all = s => [...document.querySelectorAll(s)], top = document.querySelector('.ps-book').offsetTop;
        return { cards: all('.ps-book').length, cols: all('.ps-book').filter(x => x.offsetTop === top).length, size: [...new Set(all('.ps-cover').map(x => `${x.offsetWidth}x${x.offsetHeight}`))], whole: all('.ps-pic').every(x => Math.abs(x.offsetWidth / x.offsetHeight - 4 / 3) < .03),
          cut: all('.ps-cover, .ps-book').filter(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1).length, empty: all('.ps-book h2, .ps-book p, .ps-cover b, .ps-book a.btn').filter(x => !x.textContent.trim()).length, wide: document.documentElement.scrollWidth - innerWidth }; });
      sizes.add(...seen.size); assert.deepEqual({ ...seen, size: seen.size.length }, { cards: 10, cols, size: 1, whole: true, cut: 0, empty: 0, wide: 0 }, `${width} ${lang}`);
    }
    // With the wheel, as a person does: until the first touch the app puts the page back where it was before the language changed.
    await page.mouse.move(width / 2, height / 2); await page.mouse.wheel(0, 20000); await page.waitForFunction(() => document.querySelector('.ps-book:last-child .ps-pic svg')).catch(async e => {
      const now = () => page.evaluate(() => ({ top: document.querySelector('#view').scrollTop, tall: document.querySelector('#view').scrollHeight, drawn: [...document.querySelectorAll('.ps-pic')].map(x => +!!x.querySelector('svg')).join(''), state: document.visibilityState, at: performance.now() }));
      throw Error(`${e.message} ${width} x ${height}: ${JSON.stringify(await now())}`);
    });
    if (i < 5) { await page.evaluate(() => { document.querySelector('#view').scrollTop = 0; }); await page.screenshot({ path: path.join(output, `booklet-shelf-${width}.png`) }); }
    if (width === 1366) { // The full-size cover: after Select, in the preview.
      const small = await page.locator('.ps-pic').first().evaluate(x => x.offsetWidth); await page.locator('.ps-book a.btn').first().click(); await ready(page);
      const big = page.locator('.pg-cover svg').first(); await big.waitFor(); assert.ok((await big.boundingBox()).width > small * 1.5, 'the full cover is on the booklet page');
    }
    await context.close();
  }));
  assert.equal(sizes.size, 1, 'the same size on every screen'); ok('booklet page: 4, 3, 2 or 1 in a row, small whole covers of one size, drawn when near, full size after Select');
}
async function booklets() {
  const { page, context } = await open(); await page.evaluate(HELP);
  const r = await page.evaluate(async groups => {
    await loadLater(groups); await PrintBase.stylesReady(); const out = [];
    for (const x of PRINT_SETS.booklets) for (const lang of Object.keys(x.title)) for (const v of [{}, { design: 'modern', length: 'full', size: 12 }]) {
      const s = { ...PrintBooklets.DEFAULTS, lang, ...v }, m = await PrintBooklets.compose(x.slug, s);
      const bad = cutOff(m.looks.map(l => l.html).join(''), '.pg-in', '.b, li, .pg-church, .art-box');
      host.innerHTML = m.sheets.join('');
      // Page numbers as printed: left and right of every side.
      const sides = [...host.querySelectorAll('.sheet')].map(sheet => { const at = sheet.getBoundingClientRect(); return [...sheet.querySelectorAll('.cell')].map(c => [c.getBoundingClientRect().left - at.left < 5 ? 'L' : 'R', c.querySelector('.pg-no')?.textContent || '', /rotate/.test(c.getAttribute('style'))]).sort().map(c => c.slice(1)); });
      const toc = [...host.querySelectorAll('.pg-toc li b')].map(b => +b.textContent), first = [...host.querySelectorAll('.pg-in')].filter(p => p.querySelector('.sub') && p.querySelector('h1.b [data-e]') && !p.querySelector('.pg-cover')).map(p => +p.parentNode.querySelector('.pg-no').textContent).sort((a, b) => a - b);
      const empty = m.looks.filter(l => { host.innerHTML = l.html; return !host.innerText.trim(); }).length; host.innerHTML = '';
      out.push({ id: `${x.slug} ${lang}`, pages: m.pages, bad, sides, toc, first, empty, W: m.W, H: m.H });
    }
    return out;
  }, groups);
  for (const b of r) {
    assert.deepEqual(b.bad, [], b.id); assert.equal(b.pages % 4, 0, b.id); assert.equal(b.empty, 0, `${b.id}: no blank page`);
    assert.ok(near(b.W, 297) && near(b.H, 210)); assert.equal(b.sides.length, b.pages / 2);
    if (b.toc.length) assert.deepEqual(b.toc, b.first, `${b.id}: contents page`);
    b.sides.forEach((side, i) => { // covers have no number
      const s = i >> 1, want = i % 2 ? [2 + 2 * s, b.pages - 1 - 2 * s] : [b.pages - 2 * s, 1 + 2 * s], [left, right] = side.map(x => x[0]);
      // Long-edge printing turns the back of a sideways sheet half round, so left and right change places on paper.
      const got = i % 2 && side[0][1] ? [right, left] : [left, right];
      assert.deepEqual(got.map(Number), want.map(n => n === 1 || n === b.pages ? 0 : n), `${b.id}, side ${i + 1}`);
    });
  }
  ok(`${r.length} booklets: page numbers, contents, folding order, no blank page, nothing cut off`);
  await context.close();
}

async function cards() {
  const { page, context } = await open(); await page.evaluate(HELP);
  const r = await page.evaluate(async groups => {
    await loadLater(groups); await PrintBase.stylesReady(); const bad = [], small = []; let n = 0;
    for (const g of PRINT_SETS.cards) for (const lang of ['en', 'tl', 'ceb']) for (const [i, size] of PrintCards.SIZES.map(z => z[0]).entries()) {
      const s = { ...PrintCards.DEFAULTS, lang, second: lang === 'tl' ? 'en' : 'tl', picked: g.refs.join(';'), size, fill: false, style: ['words', 'small', 'band'][(i + n) % 3], design: ['olive', 'illustrated', 'storybook', 'modern', 'ink'][n % 5], back: ['ref', 'other', 'memory', 'notes', 'picture', 'church', 'none'][n % 7] };
      const m = await PrintCards.compose(s), cut = cutOff(m.sheets.join(''), '.cd-words', '.v, .cd-ref, .cd-big, .wl i'); n++;
      if (cut.length) bad.push([g.slug, lang, size, s.style, cut[0]]); if (m.small) small.push([g.slug, lang, size, s.style]);
    }
    // A back must stand behind its own front.
    const s = { ...PrintCards.DEFAULTS, lang: 'en', picked: PRINT_SETS.cards[0].refs.join(';'), back: 'ref', fill: false }, pairs = [];
    for (const duplex of ['long', 'short']) for (const orient of ['portrait', 'landscape']) {
      const m = await PrintCards.compose({ ...s, duplex, orient }); host.innerHTML = m.sheets.join('');
      const sides = [...host.querySelectorAll('.sheet')].map(x => [...x.querySelectorAll('.cell')].map(c => ({ x: parseFloat(c.style.left), y: parseFloat(c.style.top), w: parseFloat(c.style.width), h: parseFloat(c.style.height), ref: c.querySelector('.cd-ref, .cd-big').textContent.replace(' KJV', '').trim() })));
      const flipX = (m.H >= m.W) === (duplex !== 'short');
      for (let i = 0; i < sides.length; i += 2) for (const f of sides[i]) { const b = sides[i + 1].find(b => Math.abs((flipX ? m.W - b.x - b.w : b.x) - f.x) < .1 && Math.abs((flipX ? b.y : m.H - b.y - b.h) - f.y) < .1); pairs.push(b?.ref === f.ref); }
    }
    host.innerHTML = '';
    const kjv = (await loadBook('KJV', 43))[2][15], one = (await PrintCards.compose({ ...s, picked: 'John 3:16', back: 'none' })).sheets[0];
    return { bad, small, n, pairs: pairs.every(Boolean) && pairs.length, whole: one.includes(kjv), found: await PrintCards.find('charity suffereth long', 'en'), typed: await PrintCards.find('jn 3 16', 'en') };
  }, groups);
  assert.deepEqual(r.bad, []); assert.ok(r.small.length < r.n * .08, `too many small cards: ${r.small.length}`);
  assert.ok(r.pairs > 40, 'each back stands behind its front'); assert.ok(r.whole, 'the verse is the installed KJV text');
  assert.equal(r.found[0], '1 Corinthians 13:4'); assert.equal(r.typed[0], 'John 3:16');
  ok(`${r.n} card sheets: whole verses, backs behind their fronts, search by words and reference`);
  await go(page, '#/print/cards');
  await act(page, () => page.click('[data-act=none]')); assert.match(await page.locator('.ps-status').innerText(), /at least one verse/);
  await act(page, () => page.click('[data-act=only]')); assert.ok(await page.locator('.ps-view .cd').count() >= 10);
  await context.close();
}

async function charts() {
  const { page, context } = await open(); await page.evaluate(HELP);
  await go(page, '#/print/charts/drawing:68');
  const r = await page.evaluate(async () => {
    const out = { drawings: 0, bad: [], ids: [] };
    const ask = async o => { const m = await PrintCharts.compose({ ...PrintCharts.DEFAULTS, ...o }); if (m.error) throw new Error(JSON.stringify(o) + m.error); const html = m.sheets.join(''), cut = cutOff(html, '.pg-in', '.b, .pc-pic');
      if (cut.length) out.bad.push([o.kind, o.item, cut[0]]);
      const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]); if (new Set(ids).size !== ids.length) out.ids.push([o.kind, o.item]); return m; };
    for (const v of FOTVisuals.all()) { await ask({ kind: 'drawing', item: String(v.id), color: v.id % 2 ? 'color' : 'ink' }); out.drawings++; }
    for (const p of PROPHECIES) await ask({ kind: 'prophecy', item: p.id, color: 'ink' });
    await loadLater(PrintCharts.KINDS.map[1]); await loadLater(PrintCharts.KINDS.journey[1]);
    const maps = Atlas.list(), camera = JSON.stringify(MAP_CAM);
    for (let i = 0; i < maps.length; i += 12) { const m = await ask({ kind: 'map', item: maps[i].id, words: i % 24 === 0, color: i % 36 ? 'color' : 'ink' }); if (!/<text/.test(m.sheets[0])) out.bad.push(['map without names', maps[i].id]); }
    await ask({ kind: 'journey', item: Atlas.wild()[0].id }); out.camera = camera === JSON.stringify(MAP_CAM);
    const end = await ask({ kind: 'chart', item: 'end' }); out.end = end.sheets.length; out.now = /AD 33/.test(end.sheets.join(''));
    out.chron = (await ask({ kind: 'chart', item: 'chron' })).sheets.join('').match(/<tr>/g).length; await ask({ kind: 'chart', item: 'disp' });
    // A poster: the parts put together make the whole picture, with the overlap asked for.
    const poster = await ask({ kind: 'drawing', item: '5', mode: 'poster', across: 3, orient: 'landscape', overlap: 12, margin: 10 }), box = poster.sheets.map(h => h.match(/class="pc-pic"[^>]*><svg[^>]*viewBox="([^"]+)"/)[1].split(' ').map(Number));
    out.poster = { box, W: poster.W, H: poster.H }; out.table = (await ask({ kind: 'drawing', item: '4' })).sheets.join('').includes('<table') || FOTVisuals.get(4).type !== 'table';
    out.theme = document.documentElement.dataset.theme; return out;
  });
  assert.equal(r.drawings, 78); assert.deepEqual(r.bad, []); assert.deepEqual(r.ids, [], 'no name twice in one print'); assert.ok(r.camera, 'the reader’s own map place is kept');
  assert.ok(r.chron > 190 && r.now && r.end === 3, JSON.stringify([r.chron, r.now, r.end]));
  const [a, b] = r.poster.box, unit = a[2] / (297 - 20); assert.ok(near(a[0] + a[2] - b[0], 12 * unit, 1), 'overlap'); assert.ok(near(a[0], 0, 1));
  const lastTile = r.poster.box.at(-1); assert.ok(lastTile[0] + lastTile[2] >= 959 && lastTile[1] + lastTile[3] >= 540, 'the poster reaches the end of the drawing');
  ok('78 drawings, 50 prophecy pictures, maps, chronology and posters: whole, with their own names, map place kept');
  await context.close();
}

async function custom() {
  const { page, context } = await open(); await page.evaluate(HELP);
  await go(page, '#/print/custom');
  const count = () => page.locator('.cu-parts > li').count(), start = await count();
  await act(page, () => page.selectOption('[data-add]', 'verse')); assert.equal(await count(), start + 1);
  await act(page, () => page.fill('.cu-edit [data-p=ref]', 'Romans 5:8')); assert.match(await page.locator('.ps-view').innerText(), /while we were yet sinners/);
  await page.waitForTimeout(800); // one step for undo
  await act(page, () => page.click('[data-act=cut]')); assert.equal(await count(), start);
  await act(page, () => page.click('[data-act=undo]')); assert.equal(await count(), start + 1); assert.match(await page.locator('.ps-view').innerText(), /yet sinners/);
  await act(page, () => page.click('[data-act=undo]')); await act(page, () => page.click('[data-act=undo]')); assert.equal(await count(), start);
  await act(page, () => page.click('[data-act=redo]')); assert.equal(await count(), start + 1);
  ok('custom page: add, change, remove, undo and redo');
  // A picture of the device, with a script in its name and words: shown as words, never run.
  await act(page, () => page.selectOption('[data-add]', 'photo'));
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await act(page, () => page.setInputFiles('[data-photo]', { name: 'p.png', mimeType: 'image/png', buffer: png })); assert.equal(await page.locator('.ps-view .cu-photo').count() > 0, true);
  await act(page, () => page.selectOption('[data-add]', 'text')); await act(page, () => page.fill('.cu-edit [data-p=text]', '<img src=x onerror="window.bad=1"> & words'));
  assert.equal(await page.evaluate(() => window.bad), undefined); assert.match(await page.locator('.ps-view').innerText(), /<img src=x/);
  page.once('dialog', d => d.accept('Test page')); await page.click('[data-act=save]');
  const before = await count(); await act(page, () => page.selectOption('[data-start]', { label: 'Empty page' })); assert.equal(await count(), 1);
  await act(page, () => page.selectOption('[data-start]', { label: 'Test page' })); assert.equal(await count(), before);
  await page.reload(); await ready(page); assert.equal(await count(), before, 'kept on the device'); await page.evaluate(HELP);
  const bad = await page.evaluate(async () => { const out = []; for (const [name, s] of Object.entries(PrintCustom.STARTERS)) for (const design of ['olive', 'ink']) for (const copies of ['1', '2', '4']) { const m = await PrintCustom.compose({ ...s, lang: 'en', design, copies, two: true }), cut = cutOff(m.sheets.join(''), '.pg-in', '.b'); if (cut.length || m.error) out.push([name, design, copies, cut[0], m.error]); } return out; });
  assert.deepEqual(bad, []); ok('saved pages, a picture of the device and every starting page, one to four on a sheet');
  await context.close();
}

async function paper() {
  const { page, context } = await open();
  // What reaches the printer: the right paper, the right number of pages, no blank page at the end.
  for (const [hash, key, set, w, h, n] of [['#/print/charts/drawing:49', 'fot-print-charts', { color: 'ink' }, 297, 210, 1], ['#/print/booklets/salvation', 'fot-print-booklets', {}, 297, 210, 6], ['#/print/charts/chart:end', 'fot-print-charts', { mode: 'poster', across: 2, paper: 'a3' }, 420, 297, 2], ['#/print/handouts/lesson%3A12', 'fot-print-handouts', { length: 'two', paper: 'letter' }, 215.9, 279.4, 2]]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify({ ...v, lang: 'en', appLang: 'en' })), [key, set]);
    await go(page, hash); await page.evaluate(() => { dispatchEvent(new Event('beforeprint')); });
    assert.deepEqual(await page.evaluate(() => [...document.getElementById('ps-print').innerHTML.matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]).filter(id => !document.getElementById(id)?.closest('#ps-print'))), [], 'cut-outs and shading come from the paper, not from the hidden preview');
    const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1'), boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/g)].map(m => [m[1] * 25.4 / 72, m[2] * 25.4 / 72]);
    assert.equal(boxes.length, n, `${hash}: pages`); for (const [a, b] of boxes) assert.ok(near(a, w) && near(b, h), `${hash}: ${a} x ${b}`);
    await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  }
  ok('PDF: right paper size and number of pages for a booklet, an A3 poster and a Letter handout');
  // Opened and left again and again: no printing layer, bench or listener stays behind.
  const cdp = await context.newCDPSession(page), heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const { metrics } = await cdp.send('Performance.getMetrics'); const at = n => metrics.find(m => m.name === n).value; return { mb: at('JSHeapUsedSize') / 1e6, nodes: at('Nodes'), listeners: at('JSEventListeners') }; };
  await cdp.send('Performance.enable');
  const round = async () => { for (const hash of ['#/print/handouts/lesson%3A12', '#/print/booklets/salvation', '#/print/cards', '#/print/charts/drawing:5', '#/print/custom']) await go(page, hash); await page.evaluate(() => { location.hash = '#/print'; }); await page.waitForFunction(() => !!document.querySelector('.ps-section')); };
  await page.evaluate(() => { location.hash = '#/print'; }); await page.waitForSelector('.ps-section');
  await round(); await round(); const a = await heap(); for (let i = 0; i < 6; i++) await round(); const b = await heap();
  assert.equal(await page.evaluate(() => document.querySelectorAll('#ps-bench, #ps-print, #ps-page').length), 0);
  // One page (about 2,700 nodes) may still wait for the browser's own cleaning. Thirty kept pages would be far above this.
  assert.ok(b.listeners - a.listeners <= 30 && b.nodes - a.nodes < 6000 && b.mb - a.mb < 10, JSON.stringify([a, b]));
  ok(`30 more openings: ${(b.mb - a.mb).toFixed(1)} MB, ${b.nodes - a.nodes} nodes, ${b.listeners - a.listeners} listeners more`);
  await context.close();
}

try { await Promise.all([handouts(), charts()]); await Promise.all([booklets(), cards()]); await Promise.all([custom(), paper()]); await shelf(); assert.deepEqual(outside, [], 'nothing is asked from the internet'); } finally { await browser.close(); }
