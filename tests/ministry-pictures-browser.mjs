// The ministry's pictures in the app: lesson pictures with their notes, portraits, picture cards in Matching and Bingo
// for ages 3–6, coloring sheets, missing files, unchecked languages, five themes and the sizes of phone and projector.
// Run:  node tests/ministry-pictures-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, root, output, fileURL, serve} from './browser-support.mjs';
import {play, leave} from './ministry-play.mjs';

const data = name => { const t = fs.readFileSync(path.join(root, `ministry/data/${name}.js`), 'utf8'); const head = `add(${JSON.stringify(name)},`; return JSON.parse(t.slice(t.indexOf(head) + head.length, t.lastIndexOf(')'))); };
const course = data('course'), art = data('art.en'), cards = data('cards.en'), coloring = data('coloring.en');
const files = [...new Set([...Object.values(art).flatMap(a => a.layers.map(l => l[0])), ...cards.map(c => c.file), ...Object.values(coloring).flat().map(c => c.file)])];
fs.mkdirSync(output, {recursive: true});
const site = await serve(root), app = site.url + 'index.html', browser = await chromium.launch(launchOptions);
const shot = (page, name) => page.screenshot({path: path.join(output, `ministry-${name}.png`)});
const open = async (hash, {lang = 'en', width = 390, height = 844, base = app, theme} = {}) => {
  const page = await browser.newPage({viewport: {width, height}});
  await page.addInitScript(([l, t]) => { localStorage.setItem('be-lang', l); if (t) localStorage.setItem('be-theme', t); }, [lang, theme]);
  await page.goto(base + hash);
  return page;
};
const go = async (page, hash) => { await page.evaluate(h => { location.hash = h; }, hash); };
const lessonReady = (page, title) => page.waitForFunction(t => document.querySelector('#view [data-tools]') && (!t || document.querySelector('#view h1').textContent === t), title);
const fits = async (page, where) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'nothing wider than the screen: ' + where);
const start = (page, game) => play(page, game);
const loaded = page => page.waitForFunction(() => [...document.querySelectorAll('#game-stage img')].every(i => i.complete && i.naturalWidth));

try {
  // Every file the lists name is there and is a picture the browser can draw.
  let page = await open('#/teach/children');
  const broken = await page.evaluate(async list => (await Promise.all(list.map(async f => { const i = new Image(); i.src = 'ministry/art/' + f; try { await i.decode(); return i.naturalWidth > 100 ? null : f; } catch { return f; } }))).filter(Boolean), files);
  assert.deepEqual(broken, []);
  console.log('PASS files:', files.length);

  // A. Every lesson with a picture shows it with its note, at every age. E. The button is on exactly the 33 lessons with a sheet.
  let shown = 0; const buttons = new Set();
  for (const age of ['LE', 'BA', 'RT']) for (const lesson of course.lessons) {
    if (!course.ready[`${age}-${lesson.id}`]) continue;
    await go(page, `#/teach/children/${age}/${lesson.id}`);
    const name = `${age}-${lesson.id}`;
    await page.waitForFunction(h => document.querySelector(`#view [data-tools] a[href="${h}"]`), `#/teach/children/${age}/games/${lesson.id}`);
    const got = await page.evaluate(() => ({pictures: [...document.querySelectorAll('#view svg[data-picture]')].map(s => ({alt: s.getAttribute('aria-label'), note: s.nextElementSibling?.matches('[data-picture-note]') ? s.nextElementSibling.textContent : '', refs: s.nextElementSibling?.querySelectorAll('a.ref').length})), coloring: !!document.querySelector('[data-tool="coloring"]')}));
    const want = Object.values(art).filter(a => a.lesson === lesson.id && a.ages.includes(age));
    assert.deepEqual(got.pictures.map(p => p.alt), want.map(a => a.alt), name);
    want.forEach((a, i) => { if (a.note) { assert.ok(got.pictures[i].note.length > 20 && !got.pictures[i].note.includes('['), name); assert.equal(got.pictures[i].refs, [...a.note.matchAll(/\[/g)].length, name + ': each Bible reference opens'); } });
    assert.equal(got.coloring, !!coloring[lesson.id], name);
    if (got.coloring) buttons.add(lesson.id);
    shown += want.length;
  }
  assert.equal(buttons.size, 124); assert.deepEqual([...buttons].sort(), course.coloring);
  console.log('PASS lessons:', shown, 'pictures in lessons of all ages; coloring button on', buttons.size);

  // The pictures approved last (2026-12-29) are the ones shown: in the lesson, and in "Show to the class".
  for (const [id, say] of [['T26', /brass armour/], ['J13', /five loaves/], ['T28', /sleeps at Gibeon/], ['F11', /wind moves the leaves/], ['R12', /asks for help/]]) {
    await go(page, `#/teach/children/RT/${id}`);
    await page.waitForFunction(h => document.querySelector(`#view [data-tools] a[href="${h}"]`), `#/teach/children/RT/games/${id}`);
    const seen = box => page.locator(`${box} svg[data-picture]`).first().evaluate(s => [s.getAttribute('aria-label'), s.querySelector('image').getAttribute('href')]);
    const right = ([alt, file]) => { assert.match(alt, say, id); assert.ok(file.includes(`SCN-${id}-ART.webp`), file); };
    right(await seen('#view')); await page.locator('#view svg[data-picture]').first().scrollIntoViewIfNeeded(); await shot(page, 'last-' + id);
    await page.setViewportSize({width: 1366, height: 768}); await page.locator('#view [data-tool="slides"]').click();
    await page.locator('#ministry-slides [data-show]').selectOption('picture'); await page.locator('#ministry-slides svg').waitFor(); await page.waitForLoadState('networkidle');
    right(await seen('#ministry-slides')); await shot(page, 'last-slide-' + id);
    await page.locator('#ministry-slides [data-show]').selectOption('text'); await page.keyboard.press('Escape'); await page.setViewportSize({width: 390, height: 844});
  }
  // Every light layer is drawn over each place it was made for, and changes how the place looks.
  const places = fs.readFileSync(path.join(root, 'docs/children-youth-ministry/graphics-production/backgrounds.csv'), 'utf8').split(/\r?\n/).map(l => [l.split(',')[0], l.match(/OBJ-LIGHT-[A-Z-]+/g) || [...l.split(',').at(-1).matchAll(/\b(MORNING|SUNSET|NIGHT|RAIN|LAMPLIGHT-[A-Z-]+)\b/g)].map(m => 'OBJ-LIGHT-' + m[1])]).filter(x => x[0].startsWith('BG-'));
  const lit = await page.evaluate(async list => {
    const load = async f => { const i = new Image(); i.src = `ministry/art/backgrounds/library/${f}`; await i.decode(); return i; }, out = [], kept = {};
    const look = (...images) => { const c = document.createElement('canvas'); c.width = 96; c.height = 64; const x = c.getContext('2d'); images.forEach(i => x.drawImage(i, 0, 0, 96, 64)); return x.getImageData(0, 0, 96, 64).data; };
    const sum = f => { let n = 0; for (let i = 0; i < 96 * 64 * 4; i++) if (i % 4 < 3) n += f(i); return n / (96 * 64 * 3); };
    for (const [place, lights] of list) { const day = await load(place + '.webp'); for (const l of lights) { const a = look(day), b = look(day, kept[l] ||= await load(l + '.svg')); out.push([place, l, sum(i => Math.abs(b[i] - a[i])), sum(i => b[i] - a[i])]); } }
    return out;
  }, places);
  assert.equal(new Set(lit.map(x => x[1])).size, 15);
  assert.deepEqual(lit.filter(([, l, change, brighter]) => change < 3 || (/NIGHT|RAIN|LAMPLIGHT/.test(l) && brighter > -8)), []);  // sunset warms the colours, the others darken
  console.log('PASS last approved pictures; light layers:', lit.length, 'views, smallest change', Math.min(...lit.map(x => x[2])).toFixed(1));
  await page.close();

  // The projector, a phone on its side, a phone and a computer; and the five themes.
  for (const [name, width, height] of [['phone', 390, 844], ['landscape', 844, 390], ['computer', 1366, 768], ['projector', 1920, 1080]]) {
    page = await open('#/teach/children/LE/J01', {width, height});
    const drawn = page.locator('#view svg[data-picture]'); await drawn.first().waitFor(); await page.waitForLoadState('networkidle');
    assert.equal(await drawn.count(), 2, 'the main picture and the shepherds in the field');
    for (const n of [1, 0]) {
      await drawn.nth(n).scrollIntoViewIfNeeded(); const box = await drawn.nth(n).boundingBox();
      assert.ok(box.width <= width && box.height <= height, name + ': the whole picture fits on the screen');
      assert.ok(Math.abs(box.width / box.height - 1.5) < 0.02, name + ': no empty bars beside the picture');
    }
    await fits(page, 'lesson ' + name); await shot(page, 'lesson-' + name);
    await go(page, '#/teach/children/LE/games'); await page.locator('#view [data-game="match"]').waitFor();
    for (const game of ['match', 'bingo']) {
      await start(page, game); await loaded(page); await fits(page, game + ' ' + name);
      const small = await page.locator(`#game-stage .gs-play img`).evaluateAll(x => Math.min(...x.map(i => i.getBoundingClientRect().width)));
      assert.ok(small >= 60, `${game} ${name}: a picture is ${small} wide`);
      await page.locator('#game-stage .gs-play').scrollIntoViewIfNeeded(); await shot(page, `${game}-${name}`);
      await leave(page);
    }
    await page.close();
  }
  for (const theme of await (async () => { page = await open('#/home'); const t = await page.evaluate(() => Object.keys(THEMES)); await page.close(); return t; })()) {
    page = await open('#/teach/children/LE/games', {theme}); await page.locator('#view [data-game="match"]').waitFor();
    await start(page, 'match'); await loaded(page);
    // The card has its own light ground, so a dark drawing is seen in a dark theme too.
    assert.ok(await page.locator('#game-stage .gs-play img').evaluateAll(x => x.every(i => getComputedStyle(i).backgroundColor === 'rgb(255, 248, 233)')), theme);
    await shot(page, 'theme-' + theme); await page.close();
  }
  console.log('PASS sizes and themes');

  // B. Who Am I? shows the portrait of the right answer, and only after the answer.
  page = await open('#/teach/children/LE/games'); await page.locator('#view [data-game="who"]').waitFor();
  let faces = 0;
  for (let rounds = 0; rounds < 3; rounds++) {
    await start(page, 'who');
    for (let n = 0; n < 5; n++) {
      assert.equal(await page.locator('#game-stage svg[data-picture]').count(), 0, 'no picture gives the answer away');
      await page.locator('#game-stage [data-pick="0"]').click();
      const face = page.locator('#game-stage svg[data-picture]');
      if (await face.count()) { const right = await page.locator('#game-stage [data-pick].right [data-fit]').innerText(); assert.ok((await face.getAttribute('aria-label')).includes(right.split(' ')[0]), right); faces++; if (faces === 1) await shot(page, 'who'); }
      await page.locator('#game-stage .gs-play [data-act=next]').click();
    }
    await leave(page);
  }
  assert.equal(faces, 15, 'every person of this age has a portrait');
  console.log('PASS Who Am I?');

  // C. Matching: a wrong pair is refused, right pairs finish the round.
  await start(page, 'match');
  const card = () => page.locator('#game-stage .gs-play'), left = card().locator('[data-side="0"]');
  assert.equal(await card().locator('[data-side="0"] img').count(), 3); assert.equal(await card().locator('[data-side="1"] img').count(), 0);
  const keys = await left.evaluateAll(x => x.map(b => b.dataset.pair));
  await left.first().click(); await card().locator(`[data-side="1"][data-pair="${keys[1]}"]`).click();
  assert.equal(await card().locator('[data-side][disabled]').count(), 0, 'a wrong pair stays open');
  for (const key of keys) {
    const alt = await card().locator(`[data-side="0"][data-pair="${key}"] img`).getAttribute('alt');
    assert.equal(await card().locator(`[data-side="1"][data-pair="${key}"] [data-fit]`).innerText(), alt, 'the picture and its own name');
    await card().locator(`[data-side="0"][data-pair="${key}"]`).click(); await card().locator(`[data-side="1"][data-pair="${key}"]`).click();
  }
  assert.equal(await card().locator('[data-side][disabled]').count(), 6); assert.equal(await card().locator('[data-side][disabled] img').count(), 3, 'a matched picture stays');
  await page.locator('#game-stage .gs-play [data-act=next]').click(); await leave(page);

  // D. Bingo: nine different pictures; the wrong one is refused; three in a line win.
  await start(page, 'bingo');
  assert.equal(new Set(await card().locator('[data-bingo] img').evaluateAll(x => x.map(i => i.src))).size, 9);
  const call = () => card().locator('[data-call]').innerText();
  const wrong = await call(); await card().locator('[data-bingo]').filter({hasNot: page.locator(`img[alt="${wrong}"]`)}).first().click();
  assert.equal(await card().locator('[data-bingo][aria-pressed="true"]').count(), 0);
  for (let i = 0; i < 9 && !await page.locator('#game-stage .gs-play [data-act=next]').count(); i++) await card().locator('[data-bingo]').filter({has: page.locator(`img[alt="${await call()}"]`)}).click();
  assert.ok(await page.locator('#game-stage .gs-play [data-act=next]').count(), 'a full line ends the game');
  assert.ok(await card().locator('[data-bingo][aria-pressed="true"] img').count() >= 3, 'a marked picture stays');
  await page.close();

  // Older ages, and languages a native reader has not checked, play with words and get no unchecked description.
  for (const [age, lang] of [['BA', 'en'], ['RT', 'en'], ['LE', 'tl'], ['LE', 'ceb']]) {
    page = await open(`#/teach/children/${age}/games`, {lang}); await page.locator('#view [data-game="match"]').waitFor();
    for (const game of ['match', 'bingo']) { await start(page, game); assert.equal(await card().locator('img').count(), 0, `${age} ${lang} ${game}`); await leave(page); }
    await page.close();
  }
  for (const lang of ['tl', 'ceb']) {
    const asked = [];
    page = await open('#/teach/children/BA/J02', {lang}); page.on('request', r => asked.push(r.url())); await page.reload();
    const note = page.locator('#view [data-picture-note]').first(); await note.waitFor();
    assert.equal(await note.getAttribute('lang'), 'en'); assert.equal(await page.locator('#view svg[data-picture]').first().getAttribute('lang'), 'en');
    assert.match(await note.innerText(), /does not say how many wise men/);
    assert.equal(await page.locator('[data-tool="coloring"]').innerText(), {tl: 'I-print ang pahinang kukulayan', ceb: 'I-print ang panid nga koloran'}[lang]);
    await go(page, '#/teach/children/RT/R02'); await page.locator('#view [data-tools] a[href$="/RT/games/R02"]').waitFor();
    assert.equal(await page.locator('[data-tool="coloring"], #view svg[data-picture]').count(), 0, 'R02 Purity has no artwork');
    assert.ok(asked.some(u => u.includes('art.en.js')) && !asked.some(u => /(art|cards|coloring)\.(tl|ceb)\.js/.test(u)));
    await page.close();
  }
  assert.ok(!fs.readdirSync(path.join(root, 'ministry/data')).some(f => /^(art|cards|coloring)\.(tl|ceb)\.js$/.test(f)), 'no unchecked translation is in the app');
  console.log('PASS Matching, Bingo, older ages and unchecked languages');

  // Files that do not come: the words are left, the game still works, and a lesson stays whole.
  page = await browser.newPage({viewport: {width: 390, height: 844}});
  await page.route(/ministry\/art\//, r => r.abort()); await page.goto(app + '#/teach/children/LE/games');
  await page.locator('#view [data-game="match"]').waitFor(); await start(page, 'match');
  await page.waitForFunction(() => !document.querySelector('#game-stage .gs-play img'));
  assert.ok((await card().locator('[data-side="0"]').allInnerTexts()).every(x => x.trim()), 'the words take the place of the pictures');
  for (const key of await card().locator('[data-side="0"]').evaluateAll(x => x.map(b => b.dataset.pair))) { await card().locator(`[data-side="0"][data-pair="${key}"]`).click(); await card().locator(`[data-side="1"][data-pair="${key}"]`).click(); }
  await page.locator('#game-stage .gs-play [data-act=next]').waitFor();
  await go(page, '#/teach/children/LE/J01'); await lessonReady(page);
  await page.waitForFunction(() => !document.querySelector('#view svg[data-picture]') && !document.querySelector('#view [data-picture-note]'));
  let told = ''; page.on('dialog', d => { told = d.message(); d.accept(); });
  await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
  await page.locator('[data-tool="coloring"]').click(); await page.waitForFunction(() => !document.querySelector('[data-tool="coloring"]').disabled);
  assert.match(told, /could not be loaded/); assert.equal(await page.evaluate(() => window.printed), 0, 'no empty sheet is printed');
  await page.close();
  page = await browser.newPage(); await page.route(/ministry\/data\/(cards|art)\./, r => r.abort()); await page.goto(app + '#/teach/children/LE/games');
  await page.locator('#view [data-game="match"]').waitFor(); await start(page, 'match');
  assert.equal(await card().locator('[data-side="0"]').count(), 3, 'without the list the word game is played'); await page.close();
  console.log('PASS missing files');

  // E. Every coloring sheet of a lesson prints on one A4 page of its own, sideways, with its drawing; from a folder opened by double click too.
  // All sheets in English; in the other languages the same drawings, for lessons with one, two and simpler sheets.
  for (const [base, lang] of [[app, 'en'], [fileURL(root), 'en'], [app, 'tl'], [app, 'ceb'], [fileURL(root), 'tl']]) {
    page = await open('#/teach/children/LE/J01', {base, lang}); await lessonReady(page);
    await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
    let n = 0;
    const all = course.coloring.flatMap(id => { const ages = ['LE', 'BA', 'RT'].filter(a => course.ready[`${a}-${id}`]); return ages.slice(0, coloring[id].some(x => x.ages) ? 2 : 1).map(age => [id, age]); }); // two ages where the youngest have a simpler sheet
    for (const [id, age] of base !== app ? [['J01', 'LE'], ['T26', 'LE']] : lang === 'en' ? all : [['J01', 'LE'], ['J13', 'BA'], ['J09', 'LE'], ['T12', 'BA'], ['T26', 'RT'], ['L07', 'RT'], ['F05', 'LE']]) {
      const lesson = course.lessons.find(x => x.id === id), mine = coloring[id].filter(x => !x.ages || x.ages.includes(age));
      await go(page, `#/teach/children/${age}/${id}`);
      await page.waitForFunction(h => document.querySelector(`#view [data-tools] a[href="${h}"]`), `#/teach/children/${age}/games/${id}`);
      await page.locator('[data-tool="coloring"]').click(); n++;
      await page.waitForFunction(k => window.printed === k, n);
      const sheet = page.locator('#ministry-print');
      assert.deepEqual(await sheet.locator('img').evaluateAll(l => l.map(i => i.complete && i.naturalWidth > 1400 && i.getAttribute('src').replace(/^.*ministry\/art\//, ''))), mine.map(x => x.file), id + ': the drawings have come before printing');
      assert.equal(await sheet.locator('h1').first().textContent(), await page.locator('#view h1').textContent(), id); assert.match(await sheet.textContent(), new RegExp(`${age}-${id}`)); // the lesson's own title and number
      assert.ok((await sheet.textContent()).includes(lesson.title[lang]), id); assert.equal(await sheet.locator('p[lang=en]').count(), mine.length, id + ': the note says it is English');
      const pdf = (await page.pdf({preferCSSPageSize: true})), text = pdf.toString('latin1');
      assert.equal([...text.matchAll(/\/Type\s*\/Page\b(?!s)/g)].length, mine.length, id + ': one page for each drawing');
      const [, w, h] = text.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/); assert.ok(Math.abs(w - 842) < 2 && Math.abs(h - 595) < 2, `${id}: A4 on its side, ${w}×${h}`);
      if (base === app && ['J01', 'J13'].includes(id)) fs.writeFileSync(path.join(output, `ministry-coloring-${id}${lang === 'en' ? '' : '-' + lang}.pdf`), pdf);
      await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    }
    await page.close();
    console.log('PASS coloring sheets:', n, lang, base.slice(0, 5));
  }
  // A reader who has gone to another page while the drawing comes is not interrupted by a print window.
  page = await browser.newPage(); let let_go; const held = new Promise(r => { let_go = r; });
  await page.route(/OBJ-COLORING-J01/, async r => { await held; await r.continue(); });
  await page.goto(app + '#/teach/children/LE/J01'); await lessonReady(page);
  await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
  const asked = page.waitForRequest(/OBJ-COLORING-J01\.webp/); await page.locator('[data-tool="coloring"]').click(); await asked;
  await go(page, '#/teach/children'); await page.locator('#view .mh-age[href="#/teach/children/LE"]').waitFor();
  const came = page.waitForResponse(/OBJ-COLORING-J01\.webp/); let_go(); await (await came).finished(); await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.printed), 0); assert.equal(await page.locator('#ministry-print').count(), 0);
  console.log('PASS leaving the page before the sheet has come');
} finally { await browser.close(); await site.close(); }
