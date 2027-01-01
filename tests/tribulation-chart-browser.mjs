// The Tribulation chart (Bible Drawing 71): twenty-one judgments with pictures in three languages, no name on another or
// under the dashed middle, a phone layout, print pages and slides, and no name running past the end of the seven years on
// the Timeline. Run:  node tests/tribulation-chart-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async (lang, width, height, hash, theme = '') => {
  const context = await browser.newContext({viewport: {width, height}, offline: true}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  await page.addInitScript(([l, t]) => { localStorage.setItem('be-lang', l); localStorage.setItem('be-new', '0'); if (t) localStorage.setItem('be-theme', t); }, [lang, theme]);
  await page.goto(/\.html/.test(hash) ? app.replace(/index\.html$/, '') + hash : app + hash);
  return page;
};
// Names in a picture may not lie on each other, nor be crossed by the dashed line of the middle.
const faults = svg => {
  const boxes = [...svg.querySelectorAll('text')].filter(t => !t.getAttribute('transform')).map(t => { const b = t.getBBox(); return {text: t.textContent, l: b.x, r: b.x + b.width, t: b.y + b.height * .16, b: b.y + b.height * .84, w: b.x + b.width, x: b.x}; });
  const out = [], [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
  boxes.forEach((a, i) => { if (a.l < -1 || a.r > W + 1 || a.b > H + 1) out.push(`${a.text} outside`); for (const b of boxes.slice(i + 1)) if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) out.push(`${a.text} on ${b.text}`); });
  for (const line of svg.querySelectorAll('line[stroke-dasharray="6 5"]')) { const x = +line.getAttribute('x1'), top = Math.min(+line.getAttribute('y1'), +line.getAttribute('y2')), bottom = Math.max(+line.getAttribute('y1'), +line.getAttribute('y2'));
    if (x === +line.getAttribute('x2')) for (const a of boxes) if (x > a.l + 1 && x < a.r - 1 && a.t < bottom && a.b > top) out.push(`the middle line crosses ${a.text}`); }
  // Readable letters, as in every Bible Drawing: at least 14 in a picture 960 wide.
  // The whole chart and the projector slides: at least 16 (21 on a screen 720 high).
  const least = H === 596 ? 14 : 16;
  if (W === 960) for (const t of svg.querySelectorAll('text')) if (!t.closest('svg svg') && +t.getAttribute('font-size') < least) out.push(`${t.textContent} has small letters`);
  // A heading stays inside its box, and nothing leaves the card it stands in.
  for (const rect of svg.querySelectorAll('rect[rx="8"]')) { if (rect.closest('svg svg')) continue; const q = rect.getBBox();
    for (const a of boxes) if (a.t < q.y + q.height && a.b > q.y && a.l < q.x + q.width && a.r > q.x && (a.l < q.x - .5 || a.r > q.x + q.width + .5 || a.b > q.y + q.height + .5 || a.t < q.y - .5)) out.push(`${a.text} crosses the edge of its box`); }
  // A seal's name stays between the two sides of its arc.
  for (const arc of svg.querySelectorAll('path[stroke-dasharray="9 4"]')) { const q = arc.getBBox(), P = (x, y) => Object.assign(svg.createSVGPoint(), {x, y});
    for (const a of boxes) if (a.l + a.r > 2 * q.x && a.l + a.r < 2 * (q.x + q.width) && a.t > q.y && a.b < q.y + q.height) for (const x of [a.l, a.r]) if (!arc.isPointInFill(P(x, a.t))) out.push(`${a.text} crosses its arc`); }
  return out;
};
try {
  for (const [lang, width, height, theme] of [['en', 1280, 800, ''], ['tl', 390, 844, 'dark'], ['ceb', 900, 700, 'white']]) {
    const page = await open(lang, width, height, '#/study/visuals/71', theme);
    await page.locator('.trib-list ol>li .trib-pic svg').first().waitFor({state: 'attached', timeout: 60000});
    assert.equal(await page.locator('.trib-list ol>li').count(), 21, lang);
    const empty = await page.locator('.trib-pic svg').evaluateAll(all => all.filter(s => { const b = s.getBBox(), [x, y, w, h] = s.getAttribute('viewBox').split(' ').map(Number); return !(b.width && b.height && b.x < x + w && b.x + b.width > x && b.y < y + h && b.y + b.height > y); }).length);
    assert.equal(empty, 0, `${lang}: a picture is empty`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang}: the page scrolls sideways`);
    const shown = page.locator(width < 700 ? '.fv-phone>svg' : '.fv-wide>svg');
    assert.deepEqual(await shown.evaluate(faults), [], `${lang} ${width}: the chart`);
    // The midpoint names both passages: the break of the covenant, and the command to flee.
    assert.match(await page.locator('.fv-wide>svg').evaluate(s => [...s.querySelectorAll('text')].map(t => t.textContent).join(' ')), lang === 'en' ? /\(Daniel 9:27;\s*Matthew\s+24:15-16\)/ : /\(Daniel 9:27;\s*Mateo\s+24:15-16\)/, lang);
    // The three series on paper, and two judgments to a slide for a projector, in letters of 20 and more.
    const sheets = await page.evaluate(() => ['seals', 'trumpets', 'vials'].map(s => Trib.panel(s)));
    const slides = await page.evaluate(() => Trib.slides().map(p => p.svg));
    assert.equal(slides.length, 12);
    for (const svg of [...sheets, ...slides]) {
      await page.evaluate(s => { const d = document.createElement('div'); d.id = 'probe'; d.innerHTML = s; document.body.append(d); }, svg);
      assert.deepEqual(await page.locator('#probe svg').first().evaluate(faults), [], `${lang}: a series page`);
      if (slides.includes(svg)) assert.deepEqual(await page.locator('#probe svg').first().evaluate(v => [...v.querySelectorAll('text')].filter(t => !t.closest('svg svg') && +t.getAttribute('font-size') < 20).map(t => t.textContent)), [], `${lang}: small letters on a slide`);
      await page.evaluate(() => document.getElementById('probe').remove());
    }
    if (lang === 'en') {
      await page.getByRole('button', {name: 'Full screen and zoom'}).click();
      await page.locator('.fv-view svg').first().waitFor();
    }
    await page.context().close();
  }
  // Print Studio: the whole chart and each series, one sheet each or the chart with its notes.
  const print = await open('en', 1280, 900, '#/print/charts/tribulation:overview');
  await print.locator('.pc-pic svg').first().waitFor({timeout: 60000});
  assert.match(await print.locator('.pc-pic').first().textContent(), /Two witnesses/);
  for (const name of ['The seven seals', 'The seven trumpets', 'The seven vials']) {
    await print.getByRole('button', {name, exact: true}).click();
    await print.waitForFunction(n => document.querySelector('.pc-pic')?.textContent.includes(n.replace('The seven ', '').replace(/^./, c => c.toUpperCase())), name);
    assert.equal(await print.locator('.pc-pic').count(), 1, name);
  }
  // Present Lesson teaches the twenty-one judgments and the notes, not headings alone.
  const lesson = await open('tl', 1366, 768, '#/study/visuals/71');
  await lesson.locator('.trib-list ol>li').first().waitFor({state: 'attached', timeout: 60000});
  await lesson.locator('#present-launch').click();
  await lesson.waitForFunction(() => /\/ ?\d+/.test(document.querySelector('#presentation-count')?.textContent || ''));
  let said = '';
  for (let i = 0; i < 80; i++) { said += ' ' + await lesson.locator('#presentation-paper').innerText(); const next = lesson.locator('[data-present-next]'); if (await next.isDisabled()) break; await next.click(); await lesson.waitForTimeout(80); }
  const taught = await lesson.evaluate(() => [...['seals', 'trumpets', 'vials'].flatMap(s => Trib.judgments(s).map(j => j.body)), ...Trib.notes().flatMap(n => n.lines)]);
  const flat = s => s.replace(/\s+/g, '');
  assert.deepEqual(taught.filter(line => !flat(said).includes(flat(line).slice(0, 25))), [], 'missing from Present Lesson');
  // Present Chart shows the chart itself: the whole seven years, then the judgments, each picture filling its slide.
  for (const [lang, width, height] of [['en', 1280, 720], ['ceb', 1920, 1080]]) {
    const show = await open(lang, width, height, '#/study/visuals/71');
    await show.locator('#present-chart').click();
    await show.waitForFunction(() => /\d+ \/ \d+/.test(document.querySelector('#presentation-count')?.textContent || ''));
    assert.equal(await show.locator('#presentation-count').textContent(), '1 / 13');
    for (let i = 0; i < 13; i++) {
      const at = await show.locator('#presentation-paper').evaluate(p => { const art = p.querySelector('.presentation-art svg'), box = art?.getBoundingClientRect();
        return art && {scrolls: p.scrollHeight > p.clientHeight + 1, height: box.height, letters: Math.min(...[...art.querySelectorAll('text')].filter(t => !t.closest('svg svg')).map(t => +t.getAttribute('font-size'))) * art.getScreenCTM().a}; });
      assert.ok(at && !at.scrolls && at.height > height * .6, `${lang}: chart slide ${i + 1} ${JSON.stringify(at)}`);
      if (i) assert.ok(at.letters >= height / 40, `${lang}: letters on chart slide ${i + 1} are ${at.letters} px`);
      const next = show.locator('[data-present-next]');
      if (i < 12) await next.click(); else assert.ok(await next.isDisabled());
    }
    await show.keyboard.press('Escape');
    await show.evaluate(() => { location.hash = '#/study/visuals/1'; });
    await show.waitForFunction(() => !document.querySelector('.trib-list') && !document.querySelector('#present-chart'));
    await show.context().close();
  }
  // The Live window has no app around it: the chart it draws is still in the chosen language.
  for (const [lang, title] of [['tl', 'Kapighatian'], ['ceb', 'Kagul-anan']]) {
    const live = await open(lang, 1280, 720, 'fot-live.html');
    await live.waitForFunction(() => typeof Trib !== 'undefined');
    assert.match(await live.evaluate(() => FOTVisuals.svg(71)), new RegExp(title), lang + ': the Live chart');
    await live.context().close();
  }
  // The Timeline, close on the seven years: every name ends inside them.
  const time = await open('en', 1600, 1700, '#/time');
  await time.waitForFunction(() => typeof TL !== 'undefined' && TL.k > 0, null, {timeout: 60000});
  await time.evaluate(() => { location.hash = '#/study'; const p = PHASES[FUT + 1]; TL.k = 1450 / (toU(p[2]) - toU(p[1])); TL.x = toU(p[1]) - 20 / TL.k; setTimeout(() => { location.hash = '#/time'; }, 200); });
  await time.locator('g.trb.tp').first().waitFor({timeout: 30000});
  const over = await time.evaluate(() => {
    const end = Math.max(...[...document.querySelectorAll('g.trb .tb')].map(r => r.getBoundingClientRect().right));
    return [...document.querySelectorAll('g.trb text')].filter(t => t.getBoundingClientRect().right > end + 2).map(t => t.textContent);
  });
  assert.deepEqual(over, [], 'names past the end of the seven years');
  assert.equal(await time.locator('g.trb.tp').count(), 7);
  assert.equal(await time.locator('g.trb.sl').count(), 7);
  assert.equal(await time.locator('g.trb.bw').count(), 7);
  // The way to the chart from the prophecy pages and the End Times page.
  for (const hash of ['#/prophecy/witnesses', '#/prophecy/seals', '#/end']) {
    const page = await open('en', 1200, 800, hash);
    await page.locator('a.trib-link[href="#/study/visuals/71"]').first().waitFor({timeout: 60000});
    await page.context().close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS Tribulation chart: 21 judgments in three languages, phone, full screen, print and Timeline');
} finally { await browser.close(); }
