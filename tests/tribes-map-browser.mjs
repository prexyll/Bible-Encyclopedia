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
// Everything drawn over the map, measured in the drawing's own units: no name may be touched by another name, a town
// or mountain mark, a pointer line or Dan's arrow; no mark may lie on another or be crossed by a line; every mark is named.
const check = svg => {
  const box = x => { const b = x.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; };
  const meets = (a, b, by) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > by && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > by;
  const names = [...svg.querySelectorAll('text')].map(x => ({ text: x.textContent, tribe: x.classList.contains('tn'), mark: x.hasAttribute('data-named'), box: box(x) }));
  // A name's box is taken at the height of its letters, without the room above and below them.
  for (const n of names) { const [, t, , b] = n.box, trim = (b - t) * .14; n.ink = [n.box[0], t + trim, n.box[2], b - trim]; }
  const marks = [...svg.querySelectorAll('.tm')].map(x => ({ text: x.dataset.mark, box: box(x) }));
  const lines = [...svg.querySelectorAll('.tl, .ta')].map(x => { const n = x.getTotalLength(); return { kind: x.getAttribute('class'), points: Array.from({ length: Math.ceil(n) + 1 }, (_, i) => x.getPointAtLength(Math.min(i, n))) }; });
  const on = (line, [l, t, r, b]) => line.points.some(p => p.x > l + 1 && p.x < r - 1 && p.y > t + 1 && p.y < b - 1);
  const faults = [];
  names.forEach((a, i) => { for (const b of names.slice(i + 1)) if (meets(a.ink, b.ink, 1)) faults.push(`${a.text} on ${b.text}`); });
  for (const n of names) {
    for (const m of marks) if (meets(n.ink, m.box, 1)) faults.push(`mark of ${m.text} on the name ${n.text}`);
    for (const l of lines) if (on(l, n.ink)) faults.push(`${l.kind === 'ta' ? "Dan's arrow" : 'a pointer line'} crosses ${n.text}`);
  }
  marks.forEach((a, i) => { for (const b of marks.slice(i + 1)) if (meets(a.box, b.box, 1)) faults.push(`marks of ${a.text} and ${b.text} on each other`);
    for (const l of lines) if (l.kind === 'tl' && Math.hypot(l.points[0].x - (a.box[0] + a.box[2]) / 2, l.points[0].y - (a.box[1] + a.box[3]) / 2) > 9 && on(l, a.box)) faults.push(`a pointer line crosses the mark of ${a.text}`);
    if (!names.some(n => n.mark && n.text === a.text)) faults.push(`the mark of ${a.text} has no name`); });
  return { faults, names: names.map(x => x.text), tribeNames: names.filter(x => x.tribe).length, lines: lines.filter(l => l.kind === 'tl').length };
};
const seen = async page => ({ ...await page.locator('#tsvg svg').evaluate(check), ...await page.evaluate(() => ({ tribes: [...new Set([...document.querySelectorAll('#tsvg path[data-tribe]')].map(x => x.dataset.tribe))].sort(), wide: document.documentElement.scrollWidth - innerWidth })) });

// The twelve shapes leave no unfilled hole between them (a gap that cannot be reached from outside the map's tribes).
const holes = () => {
  const polys = TRIBES.areas.map(a => a[3].split(' ').map(n => TRIBES.at[n])), step = .004, [w, s, e, n] = [34.3, 30.5, 36.8, 33.7];
  const cols = Math.round((e - w) / step), rows = Math.round((n - s) / step), cell = new Uint8Array(cols * rows);
  const inside = (x, y, poly) => poly.reduce((on, [ax, ay], i) => { const [bx, by] = poly[(i + poly.length - 1) % poly.length]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !on : on; }, false);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (polys.some(p => inside(w + (c + .5) * step, s + (r + .5) * step, p))) cell[r * cols + c] = 1;
  const flood = at => { const stack = [at]; let count = 0; cell[at] = 2; while (stack.length) { const i = stack.pop(), c = i % cols; count++; for (const j of [c && i - 1, c < cols - 1 && i + 1, i - cols, i + cols]) if (j !== false && j !== 0 && j >= 0 && j < cell.length && !cell[j]) { cell[j] = 2; stack.push(j); } } return count; };
  flood(0);
  const found = [];
  for (let i = 0; i < cell.length; i++) if (!cell[i]) { const x = w + (i % cols + .5) * step, y = s + (Math.floor(i / cols) + .5) * step, count = flood(i); if (count > 3) found.push([x.toFixed(2), y.toFixed(2), count]); }
  return found;
};

try {
  const TWELVE = 'asher benjamin dan ephraim gad issachar judah manasseh naphtali reuben simeon zebulun'.split(' ');
  const WORDS = {en: ['JUDAH', 'ZEBULUN', 'Sea of Chinnereth (Galilee)', 'Salt Sea (Dead Sea)'], tl: ['JUDA', 'ZABULON', 'Dagat ng Cinnereth (Galilea)', 'Dagat na Alat'], ceb: ['JUDA', 'ZABULON', 'Dagat sa Cinnereth (Galilea)', 'Dagat nga Maasgad']};
  for (const [width, height] of [[360, 640], [390, 844], [844, 390], [820, 1180], [1366, 900], [1920, 1080]]) for (const lang of ['en', 'tl', 'ceb']) {
    const page = await open(lang, width, height), map = await seen(page), at = `${lang} ${width}`;
    assert.deepEqual(map.tribes, TWELVE, at + ': the twelve territories');
    assert.deepEqual(map.faults, [], at);
    assert.equal(map.tribeNames, 14, at + ': twelve tribes, Manasseh twice, and the later Dan');
    // Zoomed in, and full screen, the same holds.
    for (let i = 0; i < 4; i++) { await page.locator('#mi').click(); assert.deepEqual((await seen(page)).faults, [], `${at} zoom ${i + 1}`); }
    await page.locator('#tall').click(); await page.locator('#tfull').click(); await page.waitForTimeout(250);
    assert.deepEqual((await seen(page)).faults, [], at + ' full screen');
    // Full screen shows the drawn heights to its right edge: no bare band.
    const east = await page.locator('#tsvg svg').evaluate(svg => { const { width } = svg.viewBox.baseVal, m = svg.querySelector('g[transform]').getAttribute('transform').match(/translate\(([-\d.]+) [-\d.]+\) scale\(([\d.]+)\)/); return (width - +m[1]) / +m[2] / 1000; });
    assert.ok(east <= 38.001, `${at}: the view runs past the drawn heights, to ${east.toFixed(2)}° east`);
    await page.keyboard.press('Escape');
    if (lang !== 'en') assert.ok(!/Joshua|Judges|Numbers/.test(await page.locator('.tmap').innerText()), at + ': English book names in the text');
    assert.equal(map.names.filter(n => /^MANAS/.test(n)).length, 2, at + ': Manasseh east and west');
    for (const word of [...WORDS[lang], 'Jordan', 'Jerusalem', 'Shiloh', 'Jericho']) assert.ok(map.names.some(n => n === word || n === word.split(' (')[0]), `${at}: ${word} is not named`);
    assert.ok(map.wide <= 0, at + ': the page is wider than the screen');
    if (width >= 1366) assert.ok(map.names.some(n => /Medit/.test(n)), at + ': the Mediterranean is not named as such');
    await page.context().close();
  }
  for (const theme of ['classic', 'olive', 'navy', 'burgundy', 'white']) {
    const page = await open('en', 1366, 900, theme);
    assert.deepEqual((await seen(page)).tribes, TWELVE, theme);
    await page.context().close();
  }
  // No verse reference stays in English in any tribe's panel.
  for (const lang of ['tl', 'ceb']) {
    const page = await open(lang, 1366, 900);
    for (const id of TWELVE) { await page.locator('#tsel').selectOption(id); assert.doesNotMatch(await page.locator('.tinfo').innerText(), /Joshua|Judges|West:|East:/, `${lang} ${id}`); }
    await page.context().close();
  }
  // One sheet on A4 and A3 in every language, with the same checks on the printed drawing.
  for (const lang of ['en', 'tl', 'ceb']) for (const paper of ['a4', 'a3']) {
    const page = await open(lang, 1400, 1000);
    await page.locator('a[href="#/print/charts/tribes:map"]').click();
    await page.locator('.pc-pic svg').first().waitFor({timeout: 60000});
    if (paper === 'a3') { await page.locator('select').filter({has: page.locator('option[value="a3"]')}).selectOption('a3'); await page.waitForTimeout(800); }
    await page.locator('.pc-pic svg').first().waitFor();
    assert.equal(await page.locator('.pc-pic').count(), 1);
    await page.waitForFunction(() => /· 1 page/.test(document.body.innerText), null, {timeout: 30000}).catch(async () => assert.fail(`${lang} ${paper}: not one page: ${(await page.locator('body').innerText()).match(/· \d+ pages?/)}`));
    const drawn = await page.locator('.pc-pic svg').first().evaluate(check), mm = await page.locator('.pc-pic').first().evaluate(x => parseFloat(x.style.width));
    assert.deepEqual(drawn.faults, [], `${lang} ${paper}: on paper`);
    assert.equal(drawn.tribeNames, 14);
    // The smallest names stay at least 6.5 points on the paper.
    const least = await page.locator('.pc-pic svg').first().evaluate(svg => Math.min(...[...svg.querySelectorAll('text')].map(x => +x.getAttribute('font-size'))) / svg.viewBox.baseVal.width);
    assert.ok(least * mm / .3528 >= 6.5, `${lang} ${paper}: letters of ${(least * mm / .3528).toFixed(1)} pt on a map ${mm.toFixed(0)} mm wide: ${await page.locator('.pc-pic svg').first().evaluate(svg => [...svg.querySelectorAll('text')].map(x => x.textContent + ' ' + x.getAttribute('font-size')).join(', '))}`);
    console.log(`  print ${lang} ${paper}: 1 page, map ${mm.toFixed(0)} mm wide, smallest name ${(least * mm / .3528).toFixed(1)} pt`);
    await page.context().close();
  }
  const page = await open('en', 1366, 900), info = page.locator('.tinfo');
  assert.deepEqual(await page.evaluate(holes), [], 'unfilled holes between the territories');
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
  assert.deepEqual((await seen(page)).faults, [], 'zoomed, later Dan hidden');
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
