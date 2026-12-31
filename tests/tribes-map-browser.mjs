// The twelve tribes map (#/map/tribes, Joshua 13–21): every territory is there, no name covers another on any screen or in
// any language, a tribe can be chosen, Dan's later home is kept apart from the first, and it prints and links as it should.
// Run:  node tests/tribes-map-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async (lang, width, height, theme) => {
  const context = await browser.newContext({viewport: {width, height}, offline: true}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  await page.addInitScript(([l, t]) => { localStorage.setItem('be-lang', l); if (t) localStorage.setItem('be-theme', t); }, [lang, theme]);
  await page.goto(app + '#/map/tribes');
  await page.locator('#tsvg text').first().waitFor({timeout: 60000});
  return page;
};
const seen = page => page.evaluate(() => {
  const names = [...document.querySelectorAll('#tsvg text')].map(x => [x.textContent, x.getBoundingClientRect()]), over = [];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const a = names[i][1], b = names[j][1];
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) over.push(names[i][0] + ' / ' + names[j][0]);
  }
  return {over, names: names.map(x => x[0]), tribes: [...new Set([...document.querySelectorAll('#tsvg path[data-tribe]')].map(x => x.dataset.tribe))].sort(), wide: document.documentElement.scrollWidth - innerWidth};
});

try {
  const TWELVE = 'asher benjamin dan ephraim gad issachar judah manasseh naphtali reuben simeon zebulun'.split(' ');
  const WORDS = {en: ['JUDAH', 'ZEBULUN', 'Sea of Chinnereth (Galilee)', 'Salt Sea (Dead Sea)'], tl: ['JUDA', 'ZABULON', 'Dagat ng Cinnereth (Galilea)', 'Dagat na Alat'], ceb: ['JUDA', 'ZABULON', 'Dagat sa Cinnereth (Galilea)', 'Dagat nga Maasgad']};
  for (const [width, height] of [[390, 844], [844, 390], [820, 1180], [1366, 900]]) for (const lang of ['en', 'tl', 'ceb']) {
    const page = await open(lang, width, height), map = await seen(page), at = `${lang} ${width}`;
    assert.deepEqual(map.tribes, TWELVE, at + ': the twelve territories');
    assert.deepEqual(map.over, [], at + ': names cover each other');
    assert.equal(map.names.filter(n => /^MANAS/.test(n)).length, 2, at + ': Manasseh east and west');
    for (const word of [...WORDS[lang], 'Jordan', 'Jerusalem', 'Shiloh', 'Jericho']) assert.ok(map.names.some(n => n === word || n === word.split(' (')[0]), `${at}: ${word} is not named`);
    assert.ok(map.wide <= 0, at + ': the page is wider than the screen');
    await page.context().close();
  }
  for (const theme of ['classic', 'olive', 'navy', 'burgundy', 'white']) {
    const page = await open('en', 1366, 900, theme);
    assert.deepEqual((await seen(page)).tribes, TWELVE, theme);
    await page.context().close();
  }
  const page = await open('en', 1366, 900), info = page.locator('.tinfo');
  const box = await page.locator('#tsvg text[data-tribe="judah"]').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await info.getByRole('heading', {name: 'Judah'}).waitFor();
  assert.match(await info.innerText(), /Joshua 15:1-63[\s\S]*Hebron, Libnah/);
  assert.match(page.url(), /#\/map\/tribes\/judah$/);
  // Each tribe has its words, and the Levite towns named are the 48 of Joshua 21 (Judah's nine are Simeon's too).
  let levite = 0;
  for (const id of await page.locator('#tsel option[value]:not([value=""])').evaluateAll(all => all.map(x => x.value))) {
    await page.locator('#tsel').selectOption(id);
    await info.getByRole('heading', {level: 2}).waitFor();
    if (id !== 'simeon') levite += await page.evaluate(t => TRIBES.tribes[t][4].replace(/\(.*?\)|West:|East:/g, '').split(/[,.]/).filter(x => x.trim()).length, id);
  }
  assert.equal(levite, 48, 'the Levite cities');
  assert.ok((await seen(page)).names.includes('Dan (later)'));
  await page.locator('#tlater').uncheck();
  assert.ok(!(await seen(page)).names.includes('Dan (later)'), 'the later home of Dan can be put away');
  // Zooming keeps names apart and survives full screen.
  await page.locator('#mi').click(); await page.locator('#mi').click();
  assert.deepEqual((await seen(page)).over, [], 'zoomed');
  const size = () => page.locator('#tsvg text[data-tribe="judah"]').evaluate(x => +x.getAttribute('font-size'));
  const before = await size();
  await page.locator('#tfull').click();
  await page.waitForFunction(() => document.querySelector('#tsvg svg').viewBox.baseVal.width === innerWidth || document.querySelector('.tbox.tfull'));
  assert.ok(await size() >= before, 'full screen kept the zoom');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.tbox.tfull').count(), 0);
  // On paper, and from the Joshua part of the Timeline.
  await page.locator('a[href="#/print/charts/tribes:map"]').click();
  await page.locator('.pc-pic svg').first().waitFor({timeout: 60000});
  await page.goto(app + '#/time'); await page.locator('#chart g.ev').first().waitFor();
  await page.evaluate(() => storyPanel(5));
  await page.locator('#panel a[href="#/map/tribes"]').click();
  await page.locator('#tsvg text').first().waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS  Twelve tribes map: territories, names, choosing, Dan, zoom, print and Timeline link');
} finally { await browser.close(); }
