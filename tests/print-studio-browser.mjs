// The Print Studio in a real browser: every tract, language and format fits; preview and paper match; back sides
// line up; PDF page sizes are right; church details stay on the device; themes, phones and offline use.
// Run from the repository folder: node tests/print-studio-browser.mjs   (needs Playwright and Chromium)
// Set JSQR_MODULE to the path of the "jsqr" package to also read the printed QR code back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import https from 'node:https';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium, root, output, fileURL, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const errors = [], outside = [];
const ok = text => console.log('PASS', text);
const TRACTS = ['five-things', 'three-requirements', 'romans-road'], LANGS = ['en', 'tl', 'ceb'], EDITIONS = ['full', 'compact', 'card'];
const BASE = { lang: 'en', back: '', design: 'olive', format: 'double', paper: 'a4', customW: 210, customH: 330, orient: 'portrait', mode: 'count', count: 4, cols: 2, rows: 2, tractW: 90, tractH: 140, margin: 8, gap: 0, bleed: 0, guides: 'marks', edition: 'compact', duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0, wanted: 100, appLang: 'en' };

async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => { window.printed = []; window.print = () => window.printed.push(document.querySelectorAll('#ps-print .sheet').length); });
  context.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1')) outside.push(r.url()); });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return { context, page };
}
const ready = page => page.waitForFunction(() => document.querySelector('.ps-editor')?.dataset.ready === 'yes', null, { timeout: 40000 });
const change = async (page, act) => { await page.evaluate(() => { document.querySelector('.ps-editor').dataset.ready = ''; }); await act(); await ready(page); };
const visit = async (page, slug, base = fileURL(root)) => { await page.goto(`${base}#/print/tracts/${slug}`); await ready(page); };

// Lays the finished sheets out on the page and measures them.
const sheets = (page, slug, settings) => page.evaluate(async ({ slug, settings }) => {
  const made = await PrintStudio.compose(slug, settings);
  if (made.error) return { error: made.error };
  document.getElementById('ps-test')?.remove();
  const host = document.createElement('div'); host.id = 'ps-test'; host.style.cssText = 'position:absolute;left:0;top:0'; document.body.append(host);
  host.innerHTML = PrintStudio.allSheets(made).join('');
  const over = [...host.querySelectorAll('.pf-in, .pf-col')].filter(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1).length;
  // Where each piece sits, measured from the sheet's own corner, in millimetres.
  const spots = [...host.querySelectorAll('.sheet')].map(sheet => {
    const at = sheet.getBoundingClientRect(), mm = at.width / made.layout.W;
    return [...sheet.querySelectorAll('.cell')].map(cell => { const r = cell.getBoundingClientRect(); return [(r.left - at.left) / mm, (r.top - at.top) / mm, r.width / mm, r.height / mm]; });
  });
  host.remove();
  return { over, spots, size: made.size, level: made.level, W: made.layout.W, H: made.layout.H, count: made.layout.count };
}, { slug, settings });

try {
  const { page, context } = await open();
  await visit(page, 'five-things');

  // The layouts each format is meant for must be comfortable to read (6.5 is the warning limit).
  const meant = { full: [['trifold', 1, 'landscape', 8], ['booklet', 2, 'portrait', 8], ['bifold', 1, 'portrait', 8], ['double', 2, 'portrait', 6.5]],
    compact: [['double', 2, 'portrait', 8], ['double', 4, 'portrait', 6.5], ['single', 2, 'portrait', 6], ['bifold', 2, 'portrait', 8], ['booklet', 2, 'portrait', 8], ['trifold', 1, 'landscape', 8]],
    card: [['double', 4, 'portrait', 7.5], ['double', 6, 'portrait', 6.5], ['single', 2, 'portrait', 7]] };
  for (const slug of TRACTS) for (const lang of LANGS) for (const edition of EDITIONS) for (const [format, count, orient, least] of meant[edition]) {
    const r = await sheets(page, slug, { ...BASE, lang, edition, format, count, orient }), name = `${slug} ${lang} ${edition} ${format} ${count}`;
    assert.equal(r.error, undefined, name);
    assert.equal(r.over, 0, `${name}: text is cut off`);
    assert.equal(r.spots[0].length, count);
    assert.ok(r.size >= least, `${name}: ${r.size} pt`);
  }
  ok('three tracts, three languages, three formats: the suggested layouts fit and are readable');

  // All twenty tracts, in every language, format and design, at the usual layout of the format.
  const all = await page.evaluate(async ({ BASE, LANGS }) => {
    const usual = { full: ['trifold', 1, 'landscape', 8], compact: ['double', 4, 'portrait', 6.5], card: ['double', 6, 'portrait', 6.5] }, bad = [];
    const stage = document.createElement('div'); stage.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden'; document.body.append(stage);
    let count = 0;
    for (const { slug } of PRINT_TRACTS.library) for (const lang of LANGS) for (const [edition, [format, n, orient, least]] of Object.entries(usual)) for (const [design] of PRINT_TRACTS.designs) {
      const made = await PrintStudio.compose(slug, { ...BASE, design, lang, edition, format, count: n, orient }), name = `${slug} ${lang} ${edition} ${design}`;
      count++;
      if (made.error || made.size < least) { bad.push(`${name}: ${made.error || made.size}`); continue; }
      stage.innerHTML = PrintStudio.allSheets(made).join('');
      if ([...stage.querySelectorAll('.pf-in, .pf-col')].some(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1)) bad.push(`${name}: text is cut off`);
      const faces = document.createElement('div'); faces.innerHTML = made.faces.join('');
      const want = PrintStudio.scriptureOf(slug, edition, lang), words = faces.textContent;
      if (faces.querySelectorAll('blockquote.v').length !== want.printed.length || [...want.printed, ...want.named].some(v => !words.includes(v))) bad.push(`${name}: a verse is missing`);
      // Scripture, and only Scripture, is in the italic verse serif beside a rule; its reference is bold and upright.
      const note = stage.querySelector('.pf-in p:not(.also)'), plain = parseFloat(getComputedStyle(note).fontSize);
      for (const q of stage.querySelectorAll('blockquote.v')) {
        const c = getComputedStyle(q), ref = getComputedStyle(q.querySelector('cite'));
        if (!c.fontFamily.includes('FOT Print Verse') || c.fontStyle !== 'italic' || c.fontWeight !== '500' || parseFloat(c.lineHeight) / parseFloat(c.fontSize) < 1.22
          || parseFloat(c.borderLeftWidth) < .5 || ref.fontStyle !== 'normal' || ref.fontWeight !== '700') { bad.push(`${name}: verse style ${c.fontFamily} ${c.fontStyle} ${c.borderLeftWidth}`); break; }
        // Taller letters than the explanations: Source Serif stands .475 of its size, EB Garamond .4, FOT Sans .486.
        if (parseFloat(c.fontSize) * .475 < plain * (/Serif/.test(getComputedStyle(note).fontFamily) ? .4 : .486) * 1.06) { bad.push(`${name}: the verse is not larger`); break; }
      }
      // The footer words keep clear of the writing line above them.
      for (const rule of stage.querySelectorAll('.ch-rule')) if (rule.nextElementSibling && rule.nextElementSibling.getBoundingClientRect().top - rule.getBoundingClientRect().bottom < 1) { bad.push(`${name}: the footer touches the writing line`); break; }
      const slanted = [...stage.querySelectorAll('.pf *:not(blockquote.v):not(blockquote.v *)')].find(x => !(x instanceof SVGElement) && getComputedStyle(x).fontStyle !== 'normal');
      if (slanted) bad.push(`${name}: italic outside Scripture (${slanted.className})`);
    }
    stage.remove();
    return { count, bad };
  }, { BASE, LANGS });
  assert.deepEqual(all.bad, []);
  assert.equal(all.count, 900);
  assert.ok(await page.evaluate(() => [...document.fonts].some(f => f.family.includes('FOT Print Verse') && f.status === 'loaded')), 'the Scripture font loaded');
  ok('all twenty tracts, three languages, three formats and five designs fit, are readable, keep every verse and set Scripture apart');

  // The closing "See also" line reads exactly as the owner gave it, in every format.
  const closings = await page.evaluate(async ({ BASE, LANGS, EDITIONS }) => {
    const out = [];
    for (const lang of LANGS) for (const edition of EDITIONS) {
      const made = await PrintStudio.compose('five-things', { ...BASE, lang, edition, format: 'double', count: 2, orient: 'portrait' });
      const faces = document.createElement('div'); faces.innerHTML = made.faces.join('');
      const part = faces.querySelector('.u-next');
      out.push([lang, part.querySelector('h2').textContent, part.querySelector('.also').textContent, part.querySelectorAll('blockquote.v').length]);
    }
    return out;
  }, { BASE, LANGS, EDITIONS });
  const WANT = { en: ['After You Are Saved', 'See also: Acts 2:42 · 2 Timothy 3:16\u201317 · Hebrews 10:25'],
    tl: ['Pagkatapos Mong Maligtas', 'Basahin din: Mga Gawa 2:42 · II Timoteo 3:16\u201317 · Mga Hebreo 10:25'],
    ceb: ['Human Ikaw Maluwas', 'Tan-awa usab: Mga Buhat 2:42 · II Kang Timoteo 3:16\u201317 · Hebreohanon 10:25'] };
  assert.equal(closings.length, 9);
  for (const [lang, head, also, quotes] of closings) assert.deepEqual([head, also, quotes], [...WANT[lang], 0], lang);
  ok('the closing words and their verses read as written, in three languages and three formats');

  // The footer stays simple, and the closing words have no picture.
  const given = { en: ['Given to you by:', 'Read the Bible for yourself. Scripture: King James Version. · Biblical Truth — Rightly Divided'],
    tl: ['Ibinigay sa iyo ni:', 'Basahin mo mismo ang Biblia.'], ceb: ['Gihatag kanimo ni:', 'Basaha mismo ang Biblia.'] };
  for (const design of ['olive', 'illustrated', 'storybook', 'modern', 'ink']) for (const lang of LANGS) for (const [edition, format, orient, count] of [['full', 'trifold', 'landscape', 1], ['compact', 'double', 'portrait', 4], ['card', 'bifold', 'portrait', 2]]) {
    const seen = await page.evaluate(async s => {
      const made = await PrintStudio.compose('five-things', s), box = document.createElement('div'); box.innerHTML = made.faces.join('');
      const church = box.querySelector('.u-church'), next = box.querySelector('.u-next');
      return { parts: [...church.children].map(x => [x.className, x.textContent]), pictures: next.querySelectorAll('svg, img').length, extra: church.querySelectorAll('svg, img, figure').length };
    }, { ...BASE, lang, design, edition, format, orient, count });
    assert.deepEqual(seen.parts.map(x => x[0]), ['ch-given', 'ch-rule', 'ch-note'], `${design} ${lang} ${edition} footer`);
    assert.equal(seen.parts[0][1], given[lang][0]);
    assert.ok(seen.parts[2][1].startsWith(given[lang][1]) && seen.parts[2][1].endsWith('· Biblical Truth — Rightly Divided'), seen.parts[2][1]);
    assert.deepEqual([seen.pictures, seen.extra], [0, 0], `${design} ${lang} ${edition} pictures`);
  }
  ok('the simple footer is unchanged in all five designs and three languages, and the closing words have no picture');

  // However many are on a sheet, a tract carries the same verses and drawings, or no page is made at all.
  const contents = await page.evaluate(async ({ BASE, TRACTS, LANGS, EDITIONS }) => {
    const out = [];
    for (const slug of TRACTS) for (const lang of LANGS) for (const edition of EDITIONS) {
      const want = PrintStudio.scriptureOf(slug, edition, lang), seen = [];
      for (const count of [1, 2, 4, 6, 8, 9, 12]) {
        const made = await PrintStudio.compose(slug, { ...BASE, lang, edition, count });
        if (made.error) { seen.push({ count, error: made.error }); continue; }
        const host = document.createElement('div'); host.innerHTML = made.faces.join('');
        const texts = q => [...host.querySelectorAll(q)].map(x => x.textContent);
        seen.push({ count, size: made.size, written: texts('blockquote.v cite').sort(), named: texts('.also .refs').flatMap(x => x.split(' · ')).sort(),
          empty: texts('blockquote.v span').filter(x => x.trim().length < 10).length,
          cover: host.querySelectorAll('.u-cover .art-box svg.scene').length, marks: host.querySelectorAll('.mk svg').length });
      }
      out.push({ slug, lang, edition, written: want.printed.sort(), named: want.named.sort(), seen });
    }
    return out;
  }, { BASE, TRACTS, LANGS, EDITIONS });
  const art = {};
  for (const c of contents) for (const r of c.seen) {
    const name = `${c.slug} ${c.lang} ${c.edition} ${r.count} per sheet`;
    if (r.error) { assert.match(r.error, /nothing is left out/, name); continue; }
    assert.deepEqual(r.written, c.written, `${name}: verses written out`);
    assert.deepEqual(r.named, c.named, `${name}: verses named`);
    assert.equal(r.empty, 0, `${name}: an empty verse`);
    assert.equal(r.cover, 1, `${name}: the cover drawing`);
    // The same drawings in English, Tagalog and Cebuano.
    art[`${c.slug} ${c.edition}`] ??= r.marks;
    assert.equal(r.marks, art[`${c.slug} ${c.edition}`], `${name}: round drawings`);
  }
  assert.ok(contents.every(c => c.seen.filter(r => !r.error).length >= 4));
  ok('the number per sheet never changes the Scripture or the drawings');

  for (const edition of ['compact', 'card']) for (const count of edition === 'card' ? [6, 8] : [4]) for (const duplex of ['long', 'short']) for (const orient of ['portrait', 'landscape']) {
    const r = await sheets(page, 'romans-road', { ...BASE, edition, duplex, orient, count, gap: 4, margin: 10 });
    const [front, back] = r.spots, sideways = (orient === 'portrait') !== (duplex === 'long');
    front.forEach(([x, y, w, h], i) => {
      const [bx, by, bw, bh] = back[i];
      const [tx, ty] = sideways ? [bx, r.H - by - bh] : [r.W - bx - bw, by];
      assert.ok(Math.abs(tx - x) < .3 && Math.abs(ty - y) < .3 && Math.abs(bw - w) < .3 && Math.abs(bh - h) < .3, `${edition} ${duplex} ${orient} piece ${i}`);
    });
  }
  ok('each back lines up with its front, long and short edge, also for cards');

  // The real PDF, turned into pixels: cut marks stand at the tract edges and the backs sit behind the fronts.
  const havePoppler = (() => { try { execFileSync('pdftoppm', ['-v'], { stdio: 'ignore' }); return true; } catch { return false; } })();
  if (!havePoppler) console.log('SKIP printed-page check (needs pdftoppm)');
  else {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-marks-')), DPI = 127, px = mm => Math.round(mm * DPI / 25.4);
    const pages = async html => {
      await page.evaluate(html => {
        let style = document.getElementById('ps-page'); if (!style) { style = document.createElement('style'); style.id = 'ps-page'; document.head.append(style); }
        style.textContent = '@page{size:210mm 297mm;margin:0}';
        const host = document.createElement('div'); host.id = 'ps-print'; host.innerHTML = html; document.body.append(host); document.body.classList.add('ps-printing');
      }, html);
      fs.writeFileSync(path.join(work, 'p.pdf'), await page.pdf({ preferCSSPageSize: true, printBackground: true }));
      await page.evaluate(() => { document.getElementById('ps-print')?.remove(); document.body.classList.remove('ps-printing'); });
      execFileSync('pdftoppm', ['-gray', '-r', String(DPI), path.join(work, 'p.pdf'), path.join(work, 'p')]);
      return ['p-1.pgm', 'p-2.pgm'].map(name => {
        const raw = fs.readFileSync(path.join(work, name)), head = raw.subarray(0, 40).toString('latin1').match(/^P5\s+(\d+)\s+(\d+)\s+255\s/);
        const width = Number(head[1]), data = raw.subarray(head[0].length);
        // Is there a dark pixel within half a millimetre of this point?
        return { dark: (x, y) => [-2, -1, 0, 1, 2].some(dx => [-2, -1, 0, 1, 2].some(dy => data[(px(y) + dy) * width + px(x) + dx] < 170)) };
      });
    };
    const made = await page.evaluate(async s => {
      const made = await PrintStudio.compose('five-things', s);
      return { html: PrintStudio.allSheets(made).join(''), cells: made.layout.cells.map(c => [c.x, c.y, c.w, c.h]) };
    }, { ...BASE, edition: 'card', count: 6, margin: 12 });
    const [front, back] = await pages(made.html);
    for (const [x, y, w, h] of made.cells) {
      for (const edge of [x, x + w]) assert.ok(front.dark(edge, 8) && !front.dark(edge + 3, 8), `cut mark at ${edge.toFixed(1)} mm across`);
      for (const edge of [y, y + h]) assert.ok(front.dark(8, edge) && !front.dark(8, edge + 3), `cut mark at ${edge.toFixed(1)} mm down`);
    }
    assert.ok(!back.dark(made.cells[0][0], 8), 'no cut marks on the back');
    // The alignment sheet has an outline round every piece, front and back, mirrored on the long edge.
    await visit(page, 'five-things');
    await page.click('summary:has-text("Front and back")');
    await page.click('[data-act=test]');
    await page.waitForFunction(() => document.querySelector('#ps-print .cell.test'));
    const test = await page.evaluate(() => document.getElementById('ps-print').innerHTML);
    await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    const [f, k] = await pages(test);
    for (const [x, y, w, h] of [[8, 8, 97, 140.5], [105, 8, 97, 140.5], [8, 148.5, 97, 140.5], [105, 148.5, 97, 140.5]]) for (const sheet of [f, k])
      for (const [ex, ey] of [[x + .1, y + h / 4], [x + w - .1, y + h / 4], [x + w / 4, y + .1], [x + w / 4, y + h - .1]]) assert.ok(sheet.dark(ex, ey), `outline at ${ex}, ${ey}`);
    fs.rmSync(work, { recursive: true, force: true });
    await page.reload(); await ready(page);
    ok('printed pages: cut marks stand on the tract edges, and the backs sit behind the fronts');
  }

  for (const [settings, w, h] of [[{}, 210, 297], [{ paper: 'letter' }, 215.9, 279.4], [{ paper: 'a3', orient: 'landscape', count: 8 }, 420, 297], [{ paper: 'custom', customW: 210, customH: 330, count: 6 }, 210, 330]]) {
    const s = { ...BASE, ...settings };
    await page.evaluate(async ({ s }) => {
      const made = await PrintStudio.compose('five-things', s);
      let style = document.getElementById('ps-page'); if (!style) { style = document.createElement('style'); style.id = 'ps-page'; document.head.append(style); }
      style.textContent = `@page{size:${made.layout.W}mm ${made.layout.H}mm;margin:0}`;
      const host = document.createElement('div'); host.id = 'ps-print'; host.innerHTML = PrintStudio.allSheets(made).join(''); document.body.append(host); document.body.classList.add('ps-printing');
    }, { s });
    const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
    const boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/g)].map(m => [m[1] * 25.4 / 72, m[2] * 25.4 / 72]);
    assert.equal(boxes.length, 2, 'a front page and a back page');
    for (const [bw, bh] of boxes) assert.ok(Math.abs(bw - w) < .4 && Math.abs(bh - h) < .4, `${bw} x ${bh}, expected ${w} x ${h}`);
    await page.evaluate(() => { document.getElementById('ps-print')?.remove(); document.body.classList.remove('ps-printing'); });
  }
  ok('PDF page sizes match A4, Letter, A3 landscape and a custom size, two pages each');

  await visit(page, 'five-things');
  await page.click('[data-act=print]');
  await page.waitForFunction(() => window.printed.length);
  assert.equal(await page.evaluate(() => window.printed.at(-1)), 2);
  await page.click('summary:has-text("Front and back")');
  await page.click('[data-act=test]');
  await page.waitForFunction(() => window.printed.length === 2);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('#ps-print').count(), 0);
  ok('Print and the alignment test sheet build two sheets and clean up');

  await page.click('summary:has-text("Church and personal")');
  await change(page, async () => {
    await page.fill('[data-church=name]', 'Grace Bible Church');
    await page.fill('[data-church=invite]', '<b>Come</b> & "see"');
    await page.fill('[data-church=qr]', 'https://example.org/visit');
  });
  assert.equal(await page.locator('.ps-view .ch-invite').first().textContent(), '<b>Come</b> & "see"');
  assert.equal(await page.locator('.ps-view .ch-invite b').count(), 0);
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('fot-print-church')))).name, 'Grace Bible Church');
  if (process.env.JSQR_MODULE) {
    const jsQR = createRequire(path.join(root, 'x.js'))(process.env.JSQR_MODULE);
    const pixels = await page.evaluate(async () => {
      const svg = document.querySelector('.ps-view .u-church .qr').cloneNode(true); svg.setAttribute('width', 400); svg.setAttribute('height', 400); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(svg.outerHTML); await img.decode();
      const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return [...g.getImageData(0, 0, 400, 400).data];
    });
    assert.equal(jsQR(Uint8ClampedArray.from(pixels), 400, 400)?.data, 'https://example.org/visit');
    ok('the QR code on the tract reads back');
  }
  ok('church details are shown as plain text and saved on this device');

  // A card carries every church detail, at the card's own starting layout.
  await change(page, async () => {
    for (const [key, value] of Object.entries({ pastor: 'Pastor Sample', address: 'Sample Street', contact: '0900 000 0000', website: 'www.example.org', services: 'Sunday 9:00 AM' })) await page.fill(`[data-church=${key}]`, value);
    await page.selectOption('[data-set=edition]', 'card');
  });
  assert.equal(await page.inputValue('[data-set=per]'), '6');
  assert.equal(await page.inputValue('[data-set=format]'), 'double');
  assert.deepEqual(await page.locator('[data-set=format] option:disabled').evaluateAll(x => x.map(o => o.value)), ['trifold', 'booklet']);
  const branded = await page.locator('.ps-view .u-church').first().textContent();
  for (const words of ['Grace Bible Church', 'Pastor Sample', 'Sample Street', '0900 000 0000', 'www.example.org', 'Sunday 9:00 AM', 'see']) assert.ok(branded.includes(words), words);
  assert.equal(await page.locator('.ps-view .u-church .qr').count() > 0, true);
  assert.equal(await page.locator('.ps-warn.bad, .ps-banner').count(), 0);
  ok('a pocket card carries all the church details and is readable at 6 per sheet');

  // Larger print: the same card, folded, two on a sheet. Every verse stays and prints at least a third larger.
  const verses = async () => Number((await page.locator('.ps-status').textContent()).match(/Verses: ([\d.]+) pt/)[1]);
  const small = await verses(), wrote = await page.locator('.ps-scripture summary').textContent();
  assert.match(await page.locator('.ps-status').textContent(), /For older readers/);
  await change(page, () => page.check('[data-set=large]'));
  assert.equal(await page.inputValue('[data-set=format]'), 'bifold');
  assert.equal(await page.inputValue('[data-set=per]'), '2');
  assert.ok(await verses() >= small * 1.33 && await verses() >= 10, `verses ${small} to ${await verses()} pt`);
  assert.equal(await page.locator('.ps-scripture summary').textContent(), wrote);
  assert.equal(await page.locator('.ps-warn.bad, .ps-banner').count(), 0);
  await change(page, () => page.uncheck('[data-set=large]'));
  assert.equal(await page.inputValue('[data-set=format]'), 'double');
  assert.equal(await page.inputValue('[data-set=per]'), '6');
  ok('larger print folds the card, two per sheet, with every verse and much larger type');

  // Too many on a sheet: a red warning, a banner on the preview, and Print asks first. The verses stay.
  const listed = await page.locator('.ps-scripture summary').textContent();
  await change(page, () => page.selectOption('[data-set=per]', '12'));
  assert.match(await page.locator('.ps-warn.bad').textContent(), /Too small to read.*Nothing has been left out/);
  assert.equal(await page.locator('.ps-banner').count(), 1);
  assert.equal(await page.locator('.ps-scripture summary').textContent(), listed);
  const printedBefore = await page.evaluate(() => window.printed.length);
  page.once('dialog', d => d.dismiss());
  await page.click('[data-act=print]');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.printed.length), printedBefore);
  page.once('dialog', d => d.accept());
  await page.click('[data-act=print]');
  await page.waitForFunction(n => window.printed.length === n + 1, printedBefore);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await change(page, () => page.selectOption('[data-set=edition]', 'full'));
  assert.deepEqual([await page.inputValue('[data-set=format]'), await page.inputValue('[data-set=per]')], ['trifold', '1']);
  await change(page, () => page.selectOption('[data-set=edition]', 'compact'));
  assert.deepEqual([await page.inputValue('[data-set=format]'), await page.inputValue('[data-set=per]')], ['double', '4']);
  ok('unreadable layouts are warned about before printing; each format starts with its own layout');

  await page.click('summary:has-text("Saved print settings")');
  await page.fill('#ps-preset', 'Mine'); await page.click('[data-act=save-preset]');
  await change(page, () => page.selectOption('[data-set=per]', '8'));
  await change(page, () => page.click('[data-preset="0"]'));
  assert.equal(await page.inputValue('[data-set=per]'), '4');
  ok('print settings can be saved and restored');

  const colours = new Set();
  for (const theme of ['classic', 'olive', 'navy', 'burgundy', 'white']) {
    await page.evaluate(t => localStorage.setItem('be-theme', t), theme);
    await page.reload(); await ready(page);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    colours.add(await page.evaluate(() => { const f = document.querySelector('.ps-view .pf'); return [f, f.querySelector('.pf-paper'), f.querySelector('h1')].map(x => getComputedStyle(x).color + getComputedStyle(x).backgroundColor).join(); }));
    await page.screenshot({ path: path.join(output, `print-studio-${theme}.png`) });
  }
  assert.equal(colours.size, 1, 'the printed tract does not take the app theme');
  ok('five themes; the tract keeps its own colours');
  await context.close();

  for (const [name, width, height] of [['phone', 390, 844], ['phone-landscape', 844, 390], ['computer', 1366, 768]]) {
    const phone = await open({ viewport: { width, height } });
    for (const hash of ['#/print', '#/print/tracts', '#/print/tracts/five-things']) {
      await phone.page.goto(fileURL(root) + hash);
      if (hash.endsWith('five-things')) await ready(phone.page); else await phone.page.locator('.ps .art').first().waitFor();
      assert.ok(await phone.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${hash}: scrolls sideways`);
      await phone.page.screenshot({ path: path.join(output, `print-studio-${name}-${hash.split('/').at(-1)}.png`) });
    }
    await phone.context.close();
  }
  ok('phone, landscape phone and computer: nothing is wider than the screen');

  // The service worker only runs over https, so a throw-away local certificate is used (needs openssl).
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-print-'));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', path.join(work, 'key.pem'), '-out', path.join(work, 'cert.pem'), '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], { stdio: 'ignore' });
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
  let down = false;
  const server = https.createServer({ key: fs.readFileSync(path.join(work, 'key.pem')), cert: fs.readFileSync(path.join(work, 'cert.pem')) }, (req, res) => {
    if (down) return req.socket.destroy();
    const file = path.join(root, decodeURIComponent(new URL(req.url, 'https://localhost').pathname).replace(/\/$/, '/index.html'));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const site = `https://localhost:${server.address().port}/`;
  // Chromium only runs a service worker on a certificate it has been told to trust.
  const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(fs.readFileSync(path.join(work, 'cert.pem'))).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
  const secure = await chromium.launch({ ...launchOptions, args: ['--ignore-certificate-errors-spki-list=' + spki] });
  try {
    const context = await secure.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(site + 'index.html#/print/tracts/romans-road');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
    // As on a second visit: the worker now controls the page, so what the studio loads is saved.
    await page.reload(); await ready(page);
    assert.ok(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)));
    await page.locator('[data-offline]').filter({ hasText: 'without internet' }).waitFor({ timeout: 60000 });
    down = true;
    await context.setOffline(true);
    await page.reload(); await ready(page);
    for (const lang of LANGS) for (const edition of EDITIONS) {
      const r = await sheets(page, 'romans-road', { ...BASE, lang, edition });
      assert.deepEqual([r.error, r.over], [undefined, 0], `offline ${lang} ${edition}`);
    }
    await visit(page, 'five-things', site + 'index.html');
    ok('offline: after a visit the studio prints in all three languages with no server');
  } finally { await secure.close(); server.close(); fs.rmSync(work, { recursive: true, force: true }); }

  assert.deepEqual(outside, [], 'no request left the device');
  assert.deepEqual(errors, [], 'page errors');
  ok('no page errors and no outside requests');
} finally { await browser.close(); }
