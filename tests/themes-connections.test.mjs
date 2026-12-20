import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
function themeApp(saved, blocked = false) {
  const values = {}, root = { dataset: {}, style: { setProperty(k, v) { values[k] = v; } } };
  const document = { documentElement: root, querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {} };
  const storage = { getItem() { if (blocked) throw Error('blocked'); return saved; }, setItem(k, v) { if (blocked) throw Error('blocked'); saved = v; } };
  return { ...new Function('document', 'localStorage', read('js/themes.js') + '; return {THEMES,savedTheme,applyTheme};')(document, storage), root, values };
}
const labels = new Function(read('js/connections.js') + ';return connectionLabels;')();
test('five themes preserve the original default and restore only valid saved choices', () => {
  const app = themeApp(null);
  assert.equal(Object.keys(app.THEMES).length, 5);
  assert.equal(app.root.dataset.theme, 'classic');
  assert.equal(app.values['--bg'], '#1e2417');
  for (const id of Object.keys(app.THEMES)) { app.applyTheme(id, true); assert.equal(app.savedTheme(), id); assert.equal(app.root.dataset.theme, id); }
  assert.equal(themeApp('invalid').root.dataset.theme, 'classic');
  assert.equal(themeApp('navy').root.dataset.theme, 'navy');
  assert.doesNotThrow(() => themeApp(null, true).applyTheme('olive', true));
});
test('every theme has readable body, secondary text and action colours', () => {
  const lum = hex => hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((n, x, i) => n + x * [.2126, .7152, .0722][i], 0);
  for (const theme of Object.values(themeApp(null).THEMES)) for (const foreground of ['ink', 'mut', 'gold']) for (const background of ['bg', 'panel', 'p2']) {
    const a = lum(theme[foreground]), b = lum(theme[background]);
    assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, theme.name + ': ' + foreground + '/' + background);
  }
});
test('horizontal labels stay in the viewport and never overlap, including narrow phones', () => {
  for (const width of [320, 390, 844, 1440]) {
    const items = Array.from({ length: 50 }, (_, i) => ({ id: String(i), a: i * 4, b: width - i * 3, name: 'Prophecy connection ' + i }));
    const placed = labels(items, 60, width - 12, 125, '20');
    assert.ok(placed.some(p => p.id === '20'));
    for (const p of placed) { assert.ok(p.box[0] >= 60 && p.box[1] <= width - 12); assert.ok(!p.text.includes('undefined')); }
    for (let i = 0; i < placed.length; i++) for (const q of placed.slice(i + 1)) { const p = placed[i]; assert.ok(!(p.box[0] < q.box[1] && q.box[0] < p.box[1] && p.box[2] < q.box[3] && q.box[2] < p.box[3])); }
  }
});
test('zoom reveals labels and tiny/offscreen connections do not clutter the chart', () => {
  const small = [{ id: 'one', a: 0, b: 50, name: 'A long prophecy name' }];
  assert.equal(labels(small, 0, 600, 125, null).length, 0);
  assert.equal(labels([{ ...small[0], b: 500 }], 0, 600, 125, null).length, 1);
  assert.equal(labels([{ ...small[0], a: -200, b: -100 }], 0, 600, 125, null).length, 0);
});
test('connection details keep KJV, source data, interpretation and no-date labels', () => {
  const source = read('js/connections.js'), timeline = read('js/timeline.js');
  assert.match(source, /data-ed="KJV"/);
  for (const field of ['p.sum', 'p.view', 'p.steps', 's.x', 's.r', 'linkWhen(a)', 'LINK_NAME[linkKind(a)]']) assert.ok(source.includes(field), field);
  assert.ok(timeline.includes('openPanel(prophecyConnectionPanel(p))'));
  assert.ok(timeline.includes('role="button" aria-label="${esc(pTitle(q))}'));
  assert.ok(!timeline.includes('<textPath'));
});
