// The end of the story is drawn inside the Timeline's picture strip: Millennium, Satan released, the final Gog and
// Magog rebellion, the Great White Throne, Eternity. Every picture is checked where the reader sees it.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,serve,frame,launchOptions} from './browser-support.mjs';

const ORDER = ['Millennium · 1,000 years', 'Satan Released', 'Final Gog and Magog Rebellion', 'Great White Throne', 'Eternity'];
const PICTURES = [ // [what the picture opens, panel heading, verses]
  ['ke:0', 'Satan released', '20:7'],
  ['ke:1', 'Final Gog and Magog Rebellion', '20:8-9'],
  ['rv:7', 'The Great White Throne', '20:11-15'],
];
const SIZES = {projector:[1920,1080],desktop:[1366,768],tabletWide:[1024,768],tablet:[768,1024],phone:[390,844],phoneShort:[360,640],phoneWide:[844,390]};
const browser = await chromium.launch(launchOptions), server = await serve(root), errors = [];
await fs.mkdir(output, {recursive:true});

const picture = (page, sel) => page.evaluate(sel => {
  const g = document.querySelector(sel), box = g.querySelector('.eb').getBoundingClientRect(), head = document.querySelector('#head').getBoundingClientRect();
  const lines = [...g.querySelectorAll('.en tspan')], label = lines.length ? lines.map(t => t.textContent).join(' ') : g.querySelector('.en').textContent;
  return {shown: g.style.display !== 'none', left: box.left, right: box.right, top: box.top, width: box.width, headRight: head.right, label: label.replace(/\u00a0/g, ' '),
    inside: lines.every(t => { const r = t.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1; })};
}, sel);
// Swipe the picture strip sideways until this picture stands whole in the middle.
const era = act => `#head .era[data-act="${act}"]`;
const bring = (page, act) => bringSel(page, era(act));
async function bringSel(page, sel) {
  for (let i = 0; i < 40; i++) {
    const p = await picture(page, sel), view = await page.evaluate(() => { const r = document.querySelector('#rows').getBoundingClientRect(), gut = document.querySelector('#head #ticks > rect').getBoundingClientRect(); return {left: gut.right, right: r.right, y: document.querySelector('#head').getBoundingClientRect().top + 20}; });
    // Until it shows, step on by less than a screen, so a narrow screen never jumps past it.
    const step = (view.right - view.left) * .6, off = p.shown ? (p.left + p.right) / 2 - (view.left + view.right) / 2 : step;
    // A picture half off the screen is drawn narrower, so bring it to the middle, or to the end of the line.
    if (p.shown && (Math.abs(off) < 30 || await page.locator(off > 0 ? '#goR' : '#goL').isHidden())) return;
    await page.mouse.move((view.left + view.right) / 2, view.y);
    await page.mouse.wheel(Math.max(-step, Math.min(step, off)), 0);
    await page.waitForTimeout(120); await frame(page);
  }
}

try {
  for (const [name,[width,height]] of Object.entries(SIZES)) for (const theme of ['classic','olive','navy','burgundy','white']) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100});
    await context.addInitScript(t => { if (location.protocol !== 'about:') localStorage.setItem('be-theme', t); }, theme);
    const page = await context.newPage(), where = name + ' ' + theme;
    page.on('pageerror', e => errors.push(where + ': ' + e.message));
    const open = async () => { await page.goto('about:blank'); await page.goto(server.url + '#/time'); await page.locator('#head .era').first().waitFor(); await frame(page); };
    await open();

    // One continuous strip in the right order, and nothing new above it.
    const strip = await page.evaluate(() => ({
      names: [...document.querySelectorAll('#head .era > title')].map(t => t.textContent).slice(-5),
      above: [...document.querySelector('#tlwrap').parentElement.children].map(e => e.id || e.className),
    }));
    assert.deepEqual(strip.names, ORDER, where);
    assert.ok(!strip.above.includes('endstrip'), where + ': no button row above the Timeline');

    await bring(page, 'ke:1');
    const at = await picture(page, era('ke:1')), before = await picture(page, era('ke:0')), after = await picture(page, era('rv:7'));
    assert.ok(at.shown && at.width > 40 && at.right <= at.headRight + 1, where + ': the rebellion picture is not in view ' + JSON.stringify(at));
    if (before.shown && after.shown) { assert.ok(Math.abs(before.right - at.left) < 2 && Math.abs(at.right - after.left) < 2, where + ': the pictures must stand side by side'); }
    assert.equal(at.label, 'Final Gog and Magog Rebellion — Revelation 20:8–9', where);
    assert.ok(at.inside, where + ': the label spills out of its picture ' + JSON.stringify(at));
    await page.screenshot({path:path.join(output, `timeline-end-${name}-${theme}.png`)});

    for (const [act, heading, verses] of PICTURES) {
      await open(); await bring(page, act);
      const p = await picture(page, era(act));
      await page.mouse.click((p.left + p.right) / 2, p.top + 20); await page.waitForTimeout(250);
      const panel = await page.evaluate(() => { const n = document.querySelector('#panel'); return n.hidden ? null : {heading: n.querySelector('h2').textContent, ref: n.querySelector('a.ref').textContent, verse: n.querySelector('[data-verse]').textContent}; });
      assert.ok(panel, where + ': tapping ' + act + ' opened nothing');
      await page.waitForTimeout(500);
      const kept = await picture(page, era(act));
      assert.ok(kept.shown && kept.width >= p.width - 2, where + ': the panel cut off the tapped picture ' + act + ' ' + Math.round(kept.width) + ' of ' + Math.round(p.width));
      assert.equal(panel.heading, heading, where);
      assert.ok(panel.ref.endsWith(verses) && panel.verse.length > 20, where + ': no Scripture for ' + act + ' ' + JSON.stringify(panel));
    }
    await context.close();
  }
  // A tap on empty space under a future part opens that part's panel, to the last pixel of the line.
  const PARTS = [['Tribulation', 1], ['Armageddon', 2], ['Millennium', 3], ['Eternity', 4]];
  for (const [name,[width,height]] of Object.entries(SIZES)) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100});
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(name + ': ' + e.message));
    for (const [part, i] of PARTS) for (const edge of part === 'Eternity' ? [false, true] : [false]) {
      const where = name + ' under ' + part + (edge ? ', last pixel' : '');
      await page.goto('about:blank'); await page.goto(server.url + '#/time'); await page.locator('#head .era').first().waitFor(); await frame(page);
      await bringSel(page, `#head .era[data-era="${await page.evaluate(i => FUT + i, i)}"]`);
      const spot = await page.evaluate(([i, edge]) => {
        const box = document.querySelector(`#head .era[data-era="${FUT + i}"] .eb`).getBoundingClientRect(), rows = document.querySelector('#rows').getBoundingClientRect();
        for (const x of edge ? [box.right - 1] : [.5, .3, .7, .15, .85].map(f => box.left + box.width * f))
          for (let y = rows.bottom - 4; y > rows.top + 4; y -= 6) {
            const el = document.elementFromPoint(x, y);
            if (el?.closest('#rows') && !el.closest('[data-act],[data-era],button,a')) return {x, y};
          }
      }, [i, edge]);
      assert.ok(spot, where + ': no empty space to tap');
      await page.mouse.click(spot.x, spot.y);
      await page.locator('#panel h2').waitFor();
      assert.equal(await page.locator('#panel h2').textContent(), await page.evaluate(i => ENDS[i].t, i), where);
    }
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log('Timeline end of story: ' + Object.keys(SIZES).length + ' sizes x 5 themes passed');
} finally { await browser.close(); await server.close(); }
