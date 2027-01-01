// The Bible Drawings (Study): a light gallery, real tables, words that can be read on an upright phone, and full screen with zoom.
// Run:  node tests/drawings-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async options => { const context = await browser.newContext(options), page = await context.newPage(); page.on('pageerror', e => errors.push(e.stack || e.message)); return {context, page}; };
const go = async (page, hash, selector) => { await page.goto(app + hash); await page.locator(selector).first().waitFor({state: 'attached'}); };
try {
  { // ---------- computer ----------
    const {context, page} = await open({viewport: {width: 1280, height: 900}});
    await go(page, '#/study/visuals', '.fot-gallery');
    await page.waitForFunction(() => document.querySelector('[data-fv-thumb]:not(:empty)'));
    const drawn = () => page.locator('[data-fv-thumb]:not(:empty)').count();
    assert.equal(await page.locator('[data-fv-thumb]').count(), 78);
    assert.ok(await drawn() < 30, 'the gallery drew ' + await drawn() + ' pictures at once');
    await page.evaluate(() => { document.querySelector('#view').scrollTop = 1e6; });
    await page.waitForFunction(() => document.querySelectorAll('[data-fv-thumb]')[77].firstChild);

    // Every drawing: no words outside the picture, no box over another drawing's name, and its phone form exists.
    const bad = await page.evaluate(() => {
      const out = [], box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:960px'; document.body.append(box);
      for (const v of FOTVisuals.all()) {
        box.innerHTML = FOTVisuals.svg(v.id);
        const svg = box.firstElementChild, all = svg.getBoundingClientRect();
        if (svg.localName !== 'svg') { out.push(v.id + ' is not one picture for the slides'); continue; }
        for (const t of svg.querySelectorAll('text')) { const r = t.getBoundingClientRect(); if (r.width && (r.left < all.left - 1 || r.right > all.right + 1 || r.bottom > all.bottom + 1)) out.push(`${v.id}: "${t.textContent}" leaves the picture`); }
        // Letters of at least 14 in a picture 960 wide, a small picture for every step, and no name shared with another copy.
        if (v.type !== 'table') for (const t of svg.querySelectorAll('text')) if (+t.getAttribute('font-size') < (t.closest('.ld') ? 12 : v.id === 68 ? 0 : 14)) out.push(`${v.id}: "${t.textContent}" has small letters`);
        if ([...FOTDrawingPics.ids, ...FOTDrawingArt.ids].includes(v.id)) {
          const again = document.createElement('div'); again.innerHTML = FOTVisuals.svg(v.id);
          const ids = [...svg.querySelectorAll('[id]')].map(x => x.id);
          if (new Set(ids).size !== ids.length || ids.some(id => again.querySelector('#' + CSS.escape(id)))) out.push(v.id + ' shares names with another copy');
          if (/undefined|NaN/.test(box.innerHTML)) out.push(v.id + ' has a broken number');
          if (/var\(--d-[0-9a-f]{6}/.test(FOTDrawingArt.ink(box.innerHTML))) out.push(v.id + ' keeps full colours in ink saving');
        }
        box.innerHTML = FOTVisuals.figure(v.id);
        const words = box.textContent;
        if (v.type === 'table' ? !box.querySelector('table th[scope]') : v.type !== 'tree' && !box.querySelector('.fv-words li')) out.push(v.id + ' has no readable words');
        for (const item of v.items) for (const c of v.type === 'tree' || v.type === 'line' ? [] : item) if (c && !v.all.some(q => c.includes(q)) && !words.includes(c)) out.push(`${v.id}: "${c}" is missing`);
      }
      box.remove(); return out;
    });
    assert.deepEqual(bad, []);

    // Approved corrections (owner, 2026-12-30).
    const item = (id, n) => page.evaluate(([id, n]) => FOTVisuals.get(id).items[n], [id, n]);
    assert.deepEqual((await page.evaluate(() => FOTVisuals.get(62).items.map(x => x[0]))).slice(0, 4), ['Washes', 'Two goats', 'For himself', 'Incense'], 'the order of Leviticus 16');
    // 71 (owner, 2027-01-01, replaces the order of 2026-12-30): the witnesses in the first half, the trumpets in the final half.
    assert.match((await item(71, 1)).join(' '), /^First 3½ years Seals begin; two witnesses prophesy/); assert.match((await item(71, 3)).join(' '), /^Final 3½ years .*trumpets/);
    // 49: Christ is the Head; the oversight of pastors and the serving of deacons are two different works.
    const church = await page.evaluate(() => FOTVisuals.get(49).items.map(x => x.slice(3).join(' ')));
    assert.match(church[0], /^Christ the Head/); assert.match(church[1], /^Pastor.*Oversight:.*1 Peter 5:1-4/); assert.match(church[2], /^Deacons Serving:.*Acts 6:1-4/);
    assert.match(await page.evaluate(() => FOTVisuals.get(71).note), /our prophetic interpretation/);

    // Full screen: opens, zooms, and gives the page back.
    await go(page, '#/study/visuals/15', '.fot-visual');
    await page.locator('[data-fv-open]').click();
    await page.locator('.fv-view[open]').waitFor();
    const size = () => page.evaluate(() => document.querySelector('.fv-page').offsetWidth);
    const before = await size(); await page.locator('[data-z="in"]').click();
    assert.ok(await size() > before * 1.2, 'the + button does not enlarge');
    assert.equal(await page.evaluate(() => presenting()), true, 'an update could reload the page under the full-screen view');
    await page.locator('[data-z="close"]').click();
    await page.waitForFunction(() => !document.querySelector('.fv-view') && !document.fullscreenElement);
    assert.equal(await page.evaluate(() => document.activeElement.matches('[data-fv-open]')), true, 'the keyboard lost its place');
    // A link in the view leaves it.
    await page.locator('[data-fv-open]').click(); await page.locator('.fv-view[open]').waitFor();
    await page.evaluate(() => { location.hash = '#/study/visuals/3'; });
    await page.waitForFunction(() => !document.querySelector('.fv-view') && document.querySelector('#view h1')?.textContent === 'Israel and the Church');
    await page.locator('.fot-visual .bt table').waitFor();
    // Printed, every waiting picture of the gallery is drawn.
    await go(page, '#/study/visuals', '.fot-gallery'); await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
    assert.equal(await drawn(), 78);
    await context.close();
  }
  { // ---------- upright phone, five themes ----------
    const {context, page} = await open({viewport: {width: 360, height: 740}, isMobile: true, hasTouch: true});
    for (const id of [2, 3, 5, 14, 15, 27, 37, 53, 58, 71, 76]) {
      await go(page, '#/study/visuals/' + id, '.fot-visual');
      const r = await page.evaluate(() => {
        const v = document.querySelector('#view'), shown = [...v.querySelectorAll('.fot-visual li *, .fot-visual td, .fot-visual th')].filter(x => x.offsetParent);
        return {side: v.scrollWidth - v.clientWidth, words: shown.length, least: Math.min(...shown.map(x => parseFloat(getComputedStyle(x).fontSize)))};
      });
      assert.ok(r.side <= 0, `drawing ${id} is wider than the phone by ${r.side}`);
      assert.ok(r.words > 4 && r.least >= 14.5, `drawing ${id}: ${r.words} words, smallest letters ${r.least}px`);
    }
    await page.locator('[data-fv-open]').click(); await page.locator('.fv-view[open]').waitFor();
    assert.ok(await page.evaluate(() => document.querySelector('.fv-page').offsetWidth) >= 850, 'the picture opens too small to read');
    await context.close();
  }
  { // ---------- drawing 33: every line ends in a dot on its own piece of armour, and crosses nothing (owner, 2026-12-31) ----------
    const look = selector => {
      const svg = [...document.querySelectorAll(selector)].find(s => s.querySelector('.ld[data-n]') && s.getClientRects().length), out = {steel: null, ends: {}, crossed: []};
      if (!svg) return 'the drawing is not shown';
      // Where each piece is, in the drawing's own numbers. The shapes themselves say which one a point is on.
      const lines = [...svg.querySelectorAll('.ld[data-n]')], art = [...svg.querySelectorAll('path,rect,ellipse,circle')].filter(x => !x.closest('.ld') && !x.closest('defs') && x.getAttribute('fill') !== 'none');
      const box = x => { const b = x.getBBox(); return [b.x, b.y, b.width, b.height].map(Math.round).join(); }, at = (x, y) => { const point = new DOMPoint(x, y); return art.filter(a => !a.closest('[transform]') && a.isPointInFill(point)).map(box); };
      const name = {'398,108,18,138': 'sword', '398,254,18,17': 'hand', '386,244,42,9': 'hilt', '399,270,17,11': 'handle', '437,276,86,13': 'belt', '434,177,92,107': 'breastplate', '504,180,32,32': 'shoulder', '424,180,32,32': 'shoulder', '455,102,50,41': 'helmet', '452,91,56,26': 'crest', '531,205,80,169': 'shield', '428,446,43,19': 'shoe', '24,400,330,80': 'box', '660,400,276,80': 'box'};
      const on = (x, y) => at(x, y).map(b => name[b]).filter(Boolean);
      if (new Set(art.map(box).map(b => name[b]).filter(Boolean)).size !== 12) return 'a piece of the armour was not found: ' + Object.entries(name).filter(([k]) => !art.map(box).includes(k)).join(' ; ');
      const words = [...svg.querySelectorAll('text')].map(t => t.getBBox());
      for (const l of lines) {
        const path = l.querySelector('path'), dot = l.querySelector('circle'), end = path.getPointAtLength(path.getTotalLength()), n = l.dataset.n, piece = on(+dot.getAttribute('cx'), +dot.getAttribute('cy')).pop();
        out.ends[n] = Math.hypot(end.x - dot.getAttribute('cx'), end.y - dot.getAttribute('cy')) < .1 && +dot.getAttribute('r') === 4 ? piece : 'no dot at the end';
        for (let i = 0; i < path.getTotalLength(); i++) { const p = path.getPointAtLength(i); for (const x of on(p.x, p.y)) if (x !== piece) out.crossed.push(`${n} crosses the ${x}`); if (words.some(w => p.x > w.x && p.x < w.x + w.width && p.y > w.y + 3 && p.y < w.y + w.height - 3)) out.crossed.push(`${n} crosses words`); }
      }
      out.crossed = [...new Set(out.crossed)];
      // The steel has its colour: its gradient belongs to this copy of the drawing, not to a hidden one.
      const blade = art.find(x => name[box(x)] === 'sword'), id = blade.getAttribute('fill').match(/#([^)]+)/)[1]; out.steel = svg.contains(document.getElementById(id));
      return out;
    };
    const right = {steel: true, ends: {1: 'belt', 2: 'breastplate', 3: 'shoe', 4: 'shield', 5: 'helmet', 6: 'sword'}, crossed: []};
    for (const small of [false, true]) {
      const {context, page} = await open(small ? {viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true} : {viewport: {width: 1366, height: 900}});
      await go(page, '#/study/visuals/33', '#view svg .ld');
      for (const theme of ['classic', 'white', 'olive', 'burgundy', 'navy']) {
        await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
        if (!small) assert.deepEqual(await page.evaluate(look, '#view svg'), right, theme);
        await page.locator('[data-fv-open]').click(); await page.locator('.fv-view[open] svg').waitFor();
        assert.deepEqual(await page.evaluate(look, '.fv-view[open] svg'), right, `full screen, ${small ? 'phone' : 'computer'}, ${theme}`);
        await page.locator('.fv-view [data-z=close]').click(); await page.locator('.fv-view[open]').waitFor({state: 'detached'});
      }
      if (!small) for (const color of ['color', 'ink']) {
        await page.evaluate(c => { localStorage.setItem('fot-print-charts', JSON.stringify({color: c})); location.hash = '#/study'; }, color); await page.waitForFunction(() => !document.querySelector('.ps-editor'));
        await page.evaluate(() => { location.hash = '#/print/charts/drawing:33'; }); await page.waitForFunction(() => document.querySelector('.ps-editor')?.dataset.ready === 'yes');
        assert.equal(await page.locator('[data-set=color]').inputValue(), color); await page.locator('.ps-scale svg .ld').first().waitFor({state: 'attached'});
        assert.deepEqual(await page.evaluate(look, '.ps-scale svg'), right, 'print, ' + color);
      }
      await context.close();
    }
  }
  { // ---------- drawing 61: Exodus 25:10-20 and 37:6-9 (owner, 2026-12-31) ----------
    const {context, page} = await open({viewport: {width: 1366, height: 900}}); await go(page, '#/study/visuals/61', '#view svg [data-cherub]');
    const m = await page.evaluate(() => {
      const svg = document.querySelector('#view svg'), k = 960 / svg.getBoundingClientRect().width, left = svg.getBoundingClientRect().left, box = x => { const r = x.getBoundingClientRect(); return {a: (r.left - left) * k, z: (r.right - left) * k, w: r.width * k, h: r.height * k}; };
      // The true ends of the feathers: points along every feather, as they stand on the page.
      const wing = u => { const at = u.getScreenCTM(), xs = [...document.getElementById(u.getAttribute('href').slice(1)).querySelectorAll('path')].flatMap(p => { const n = p.getTotalLength(); return Array.from({length: 60}, (_, i) => (p.getPointAtLength(n * i / 59).matrixTransform(at).x - left) * k); }); return {a: Math.min(...xs), z: Math.max(...xs)}; };
      const cherub = n => { const all = [...svg.querySelectorAll(`[data-cherub="${n}"] .wing`)].map(wing).concat([...svg.querySelectorAll(`[data-cherub="${n}"] path`)].map(box)), a = Math.min(...all.map(b => b.a)), z = Math.max(...all.map(b => b.z)); return {a, z, w: z - a}; };
      return {one: cherub(1), two: cherub(2),  wing: Math.min(...[...svg.querySelectorAll('[data-cherub="1"] .wing')].map(u => wing(u).a)), seat: box(svg.querySelector('[data-part=mercy-seat]')), ark: box(svg.querySelector('[data-part=ark]')), words: svg.textContent, note: [...svg.querySelectorAll('text')].filter(t => /priest|blood/.test(t.textContent)).map(box).reduce((most, b) => Math.max(most, b.z), 0)};
    });
    assert.ok(Math.abs((m.ark.w - 1) / (m.ark.h - 1) - 2.5 / 1.5) < .02, 'the ark is 2½ long and 1½ high'); assert.ok(Math.abs(m.seat.w - m.ark.w) < .5, 'the mercy seat is as long as the ark');
    assert.match(m.words, /2½ cubits long, 1½ wide and 1½ high/);
    assert.ok(m.one.a >= m.seat.a - 1 && m.one.a < m.seat.a + 6 && m.two.z <= m.seat.z + 1 && m.two.z > m.seat.z - 6, 'one cherub on each end: ' + JSON.stringify(m));
    assert.ok(m.two.a - m.one.z > 3, 'the wings are not shown as touching: Scripture does not say it'); assert.ok(m.one.w + m.two.w > m.seat.w * .85, 'the wings cover the mercy seat');
    // Each of the two shows two wings, and the wings are over the mercy seat. (Exodus gives no number, so nothing says "two wings".)
    assert.equal(await page.locator('#view svg').first().locator('[data-cherub="1"] .wing').count(), 2);
    assert.ok(m.note < m.wing - 2, 'the words stand clear of the wings: ' + JSON.stringify(m)); await context.close();
  }
  { // ---------- the heavenly beings: every wing can be counted (Isaiah 6:2; Ezekiel 1:6-11; Revelation 4:8; owner, 2026-12-31) ----------
    const {context, page} = await open({viewport: {width: 1366, height: 900}}); await go(page, '#/study/visuals/78', '#view svg [data-kind=seraph]');
    const m = await page.evaluate(() => {
      const mid = r => [(r.left + r.right) / 2, (r.top + r.bottom) / 2], svg = document.querySelector('#view svg'), wings = q => [...svg.querySelectorAll(q + ' .wing')].map(w => ({r: w.getBoundingClientRect(), c: getComputedStyle(w).color}));
      const side = q => { const all = wings(q), box = svg.querySelector(q).getBoundingClientRect(), y = all.map(w => mid(w.r)[1]).sort((a, b) => a - b); return {count: all.length, colours: new Set(all.map(w => w.c)).size, shown: all.every(w => w.r.width > 20 && w.r.height > 20), rows: y.filter((v, i) => !i || v - y[i - 1] > 8).length, inside: all.every(w => w.r.top > svg.getBoundingClientRect().top && w.r.left >= box.left - 1)}; };
      const eyes = q => [...svg.querySelectorAll(q + ' use')].filter(u => /eye$/.test(u.getAttribute('href'))).length, faces = q => [...svg.querySelectorAll(q + ' use')].map(u => (u.getAttribute('href').match(/(man|lion|ox|eagle|wheel)$/) || [])[1]).filter(Boolean).sort();
      return {seraph: side('[data-kind=seraph]'), ezekiel: side('[data-kind=ezekiel]'), faces: faces('[data-kind=ezekiel]'), beasts: ['lion', 'ox', 'man', 'eagle'].map(k => ({...side(`[data-being=${k}]`), face: faces(`[data-being=${k}]`).join(), eyes: eyes(`[data-being=${k}]`) > 8})), links: [...svg.querySelectorAll('use')].every(u => svg.contains(document.getElementById(u.getAttribute('href').slice(1)))), size: svg.outerHTML.length};
    });
    const wings = (count, rows) => ({count, colours: 1, shown: true, rows, inside: true});
    assert.deepEqual(m.seraph, wings(6, 3)); assert.deepEqual(m.ezekiel, wings(4, 2)); assert.deepEqual(m.faces, ['eagle', 'lion', 'man', 'ox', 'wheel']);
    assert.deepEqual(m.beasts, ['lion', 'ox', 'man', 'eagle'].map(face => ({...wings(6, 3), face, eyes: true}))); assert.ok(m.links, 'a wing is taken from another copy'); assert.ok(m.size < 60000, 'the drawing is ' + m.size);
    // The veil: one woven figure with four wings, cut to the cloth and crossed by its weave; the four wings are named as the artist's.
    const VEIL = 'The four wings of the cherubims on the veil are the artist’s; Exodus gives no number.', woven = [];
    for (const [id, figures] of [[60, 6], [61, 9]]) {
      await go(page, '#/study/visuals/' + id, '#view svg .veil');
      woven.push(await page.evaluate(() => { const v = document.querySelector('#view svg .veil'), f = document.querySelector('#view svg [id$=cherub]'); return {wings: f.querySelectorAll('.wing').length, on: v.querySelectorAll('use[href$=cherub]').length, cut: /url/.test(v.getAttribute('clip-path')), over: v.lastElementChild.tagName, art: f.innerHTML.replace(/#[^"]*wing/g, '')}; }));
      assert.equal(woven.at(-1).on, figures); assert.ok((await page.locator('#view').textContent()).includes(VEIL), 'the words about the veil in ' + id);
    }
    // Eden shows the same figure, two of them, clear of the sword and of each other; the drawing says that their look is not told.
    await go(page, '#/study/visuals/10', '#view svg use[href$=cherub]');
    const eden = await page.evaluate(() => { const svg = document.querySelector('#view svg'), k = 960 / svg.getBoundingClientRect().width, all = [...svg.querySelectorAll('use[href$=cherub]')].map(u => u.getBoundingClientRect()).sort((a, b) => a.left - b.left); return {wings: svg.querySelector('[id$=cherub]').querySelectorAll('.wing').length, count: all.length, apart: (all[1].left - all[0].right) * k, high: Math.min(...all.map(r => r.height * k)), words: svg.textContent.includes('Their look is not told')}; });
    assert.ok(eden.wings === 4 && eden.count === 2 && eden.apart > 14 && eden.high > 80 && eden.words, JSON.stringify(eden));
    assert.deepEqual([woven[0].wings, woven[0].cut, woven[0].over], [4, true, 'path']); assert.equal(woven[0].art, woven[1].art, 'the same cherub on both veils');
    // Its face has natural proportions (it was too long, owner 2026-12-31): about 1.4 times as high as wide, two level eyes at half the height of the head.
    const face = await page.evaluate(() => { const f = document.querySelector('#view svg [id$=cherub]'), b = f.querySelector('[data-part=face]').getBBox(), eyes = [...f.querySelectorAll('[data-part=eye]')].map(x => x.getBBox()); return {ratio: b.height / b.width, eyes: eyes.map(q => (q.y + q.height / 2 - b.y) / b.height), sides: eyes.map(q => (q.x + q.width / 2 - b.x) / b.width), hair: (h => (h.y + h.height - b.y) / b.height)(f.querySelector('[data-part=hair]').getBBox())}; });
    assert.ok(face.hair < .5, 'short hair, not below the eyes: ' + face.hair);
    assert.ok(face.ratio > 1.25 && face.ratio < 1.5, 'the face is ' + face.ratio); assert.ok(face.eyes.length === 2 && face.eyes.every(y => y > .4 && y < .52) && Math.abs(face.sides[0] + face.sides[1] - 1) < .01, JSON.stringify(face));
    await context.close();
    const phone = await open({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}); await go(phone.page, '#/study/visuals/78', '#view svg.th-art [data-kind=beasts]');
    assert.ok(await phone.page.evaluate(() => [...document.querySelectorAll('#view svg.th-art [data-kind=ezekiel] .wing')].every(w => w.getBoundingClientRect().height > 60)), 'the wings are large on a phone');
    await go(phone.page, '#/study/visuals/61', '#view svg.th-art'); assert.ok((await phone.page.locator('#view').innerText()).includes(VEIL)); await phone.context.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS drawings: light gallery, 78 drawings with all their words, approved corrections, phone layout, full screen with zoom');
} finally { await browser.close(); }
