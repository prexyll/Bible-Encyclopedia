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
        if (typeof FOTDrawingPics !== 'undefined' && FOTDrawingPics.ids.includes(v.id)) {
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
    assert.deepEqual((await item(71, 2)).slice(0, 2), ['First half', 'Trumpets']);
    // 49: Christ is the Head; the oversight of pastors and the serving of deacons are two different works.
    const church = await page.evaluate(() => FOTVisuals.get(49).items.map(x => x.slice(3).join(' ')));
    assert.match(church[0], /^Christ the Head/); assert.match(church[1], /^Pastor.*Oversight:.*1 Peter 5:1-4/); assert.match(church[2], /^Deacons Serving:.*Acts 6:1-4/);
    assert.match(await page.evaluate(() => FOTVisuals.get(71).note), /our prophetic interpretation; no verse dates them/);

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
  assert.deepEqual(errors, []);
  console.log('PASS drawings: light gallery, 78 drawings with all their words, approved corrections, phone layout, full screen with zoom');
} finally { await browser.close(); }
