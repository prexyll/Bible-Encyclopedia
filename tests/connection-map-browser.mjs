// Connection Map header from file://. Run: node tests/connection-map-browser.mjs [path-to-an-older-copy/index.html]
// With an older copy given, the drawn connections must be identical to it. Screenshots go to screenshots/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, REPO, ROOT } from './cdp-support.mjs';

const out = path.join(REPO, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const older = process.argv[2] ? pathToFileURL(path.resolve(process.argv[2])).href : '';
const browser = await launch({ width: 1366, height: 650 });
const page = browser.page;
const open = async (hash, root = ROOT) => {
  await page.goto(root + '#/about'); await page.goto(root + hash);
  for (let i = 0; i < 60 && !await page.eval(`!!document.querySelector('${hash === '#/links' ? '#web[width]' : '#map svg'}')`); i++) await browser.sleep(100);
};
const state = () => page.eval(`({ samples: [...document.querySelectorAll('#view .row a.chip')].length, value: document.querySelector('#jq')?.value, clear: !!document.querySelector('#jx') })`);
// Every node, curve and label of the drawing.
const drawing = () => page.eval(`[...document.querySelectorAll('#map svg a, #map svg path, #map svg text')].map(n => [n.tagName, n.getAttribute('href'), n.getAttribute('d'), n.getAttribute('stroke'), n.textContent].join(' '))`);
try {
  for (const [name, w, h, mobile] of [['desktop', 1920, 960], ['laptop', 1366, 650], ['portrait', 390, 800, true], ['landscape', 844, 390, true]]) {
    await page.size(w, h, !!mobile);
    await open('#/links');
    assert.deepEqual(await state(), { samples: 7, value: '', clear: false }, name + ' no selection');
    // The samples come after the whole drawing, and the search box stays short on a computer.
    const place = await page.eval(`(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(); return { below: r('#view .row a.chip').top >= r('#web').bottom, box: Math.round(r('#jq').width), beside: Math.abs(r('#jq').top - r('#jump>.btn').top) < 6 }})()`);
    assert.deepEqual([place.below, place.beside, mobile ? true : place.box >= 350 && place.box <= 450], [true, true, true], name + ' start ' + JSON.stringify(place));
    await page.shot(path.join(out, `map-${name}-start.png`));
    // Choosing a sample or typing a verse hides the samples and keeps the verse in the box.
    await page.eval(`document.querySelector('#jq').value = 'jn 3:16'; document.querySelector('#jump').requestSubmit(); 1`); await browser.sleep(1500);
    assert.deepEqual(await state(), { samples: 0, value: 'John 3:16', clear: true }, name + ' selected');
    const layout = await page.eval(`(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(), v=document.querySelector('#view'), box=r('#jq'), go=r('#jump>.btn'), x=r('#jx');
      return { oneRow: Math.abs(box.top - go.top) < 6, touch: Math.min(box.height, go.height, x.width, x.height) >= 40, sideways: v.scrollWidth - v.clientWidth,
        overlap: r('.mapctl').bottom > r('#map').top + 1, nodes: document.querySelectorAll('#map .nd').length }})()`);
    assert.deepEqual({ ...layout, nodes: layout.nodes > 5 }, { oneRow: true, touch: true, sideways: 0, overlap: false, nodes: true }, name);
    await page.shot(path.join(out, `map-${name}-verse.png`));
    await page.eval(`document.querySelector('#jx').click(); 1`); await browser.sleep(1200);
    assert.deepEqual(await state(), { samples: 7, value: '', clear: false }, name + ' cleared');
    // The map still responds: a node opens its preview, and the link set can be switched.
    await open('#/links/43/3/16');
    const before = (await drawing()).length;
    await page.eval(`document.querySelector('#lmode [data-m=main]').click(); 1`); await browser.sleep(600);
    assert.notEqual((await drawing()).length, before, name + ' MySword only');
    await page.eval(`document.querySelector('#lmode [data-m=all]').click(); 1`); await browser.sleep(600);
    assert.equal((await drawing()).length, before);
    await page.eval(`document.querySelector('#map .nd').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); 1`); await browser.sleep(800);
    assert.ok(await page.eval(`!document.querySelector('#panel').hidden || location.hash !== '#/links/43/3/16'`), name + ' node responds');
  }
  if (older) {
    await page.size(1366, 650);
    for (const hash of ['#/links/43/3/16', '#/links/1/1/1', '#/links/27/9/24', '#/links/66/13/1']) {
      await open(hash, older); const old = await drawing();
      await open(hash); assert.deepEqual(await drawing(), old, 'connections changed on ' + hash);
      console.log(hash, 'identical:', old.length, 'parts');
    }
  }
  assert.deepEqual(browser.errors, []);
  console.log('PASS Connection Map header (file://).');
} finally {
  await browser.close();
}
