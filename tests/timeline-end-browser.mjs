// The end of the story must be on the Timeline's opening screen: look first, touch nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,serve,frame,launchOptions} from './browser-support.mjs';

const STEPS = [
  ['Millennial Kingdom', 'Revelation 20:4–6'],
  ['Satan Released', 'Revelation 20:7'],
  ['Final Gog and Magog Rebellion', 'Revelation 20:8–9'],
  ['Great White Throne Judgment', 'Revelation 20:11–15'],
  ['New Heaven and New Earth', 'Revelation 21:1'],
];
const SIZES = {projector:[1920,1080],desktop:[1366,768],tabletWide:[1024,768],tablet:[768,1024],phone:[390,844],phoneShort:[360,640],phoneWide:[844,390]};
const browser = await chromium.launch(launchOptions), server = await serve(root), errors = [];
await fs.mkdir(output, {recursive:true});
try {
  for (const [name,[width,height]] of Object.entries(SIZES)) for (const theme of ['classic','olive','navy','burgundy','white']) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100});
    await context.addInitScript(t => localStorage.setItem('be-theme', t), theme);
    const page = await context.newPage(), where = name + ' ' + theme;
    page.on('pageerror', e => errors.push(where + ': ' + e.message));
    await page.goto(server.url + '#/time'); await page.locator('#endstrip').waitFor(); await frame(page);
    const open = await page.evaluate(() => [...document.querySelectorAll('#endstrip li')].map(li => {
      const a = li.getBoundingClientRect(), list = li.parentElement;
      return {name: li.querySelector('button').textContent, ref: li.querySelector('a.ref').textContent, gog: li.classList.contains('gog'),
        inside: a.left >= -1 && a.right <= innerWidth + 1 && a.top >= 0 && a.bottom <= innerHeight, slides: list.scrollWidth > list.clientWidth + 1};
    }));
    assert.deepEqual(open.map(o => [o.name, o.ref]), STEPS, where + ': the five steps in order');
    // A short phone shows one sliding line; the rebellion is the part that starts in view.
    for (const o of open) if (o.gog || !o.slides) assert.ok(o.inside, where + ': not on the opening screen: ' + o.name);
    await page.screenshot({path:path.join(output, `timeline-end-${name}-${theme}.png`)});

    await page.locator('#endstrip li.gog button').click(); await page.waitForTimeout(1300);
    const shown = await page.evaluate(() => {
      const g = document.querySelector('#stage [data-act="ke:1"]'); if (!g) return null;
      const a = g.querySelector('rect').getBoundingClientRect(), t = g.querySelector('text').getBoundingClientRect(), r = document.querySelector('#rows').getBoundingClientRect();
      return {label:g.textContent, marked:g.classList.contains('on'), inside: a.left >= r.left - 1 && a.right <= r.right + 1 && a.top >= r.top - 1 && a.bottom <= r.bottom + 1 && t.right <= a.right + 1};
    });
    assert.ok(shown, where + ': the chart has no rebellion after a tap');
    assert.match(shown.label, /^Final Gog and Magog Rebellion — Rev(elation)? 20:8–9$/, where);
    assert.ok(shown.marked && shown.inside, where + ': the rebellion is not in view and marked ' + JSON.stringify(shown));
    await page.screenshot({path:path.join(output, `timeline-end-${name}-${theme}-tapped.png`)});
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log('Timeline end of story: ' + Object.keys(SIZES).length + ' sizes x 5 themes passed');
} finally { await browser.close(); await server.close(); }
