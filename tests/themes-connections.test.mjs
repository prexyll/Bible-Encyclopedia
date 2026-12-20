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
test('five themes use Olive & Parchment by default and restore only valid saved choices', () => {
  const app = themeApp(null);
  assert.equal(Object.keys(app.THEMES).length, 5);
  assert.equal(app.root.dataset.theme, 'olive');
  assert.equal(app.values['--bg'], '#F8F5ED');
  for (const id of Object.keys(app.THEMES)) { app.applyTheme(id, true); assert.equal(app.savedTheme(), id); assert.equal(app.root.dataset.theme, id); }
  assert.equal(themeApp('invalid').root.dataset.theme, 'olive');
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

test('connection filters compose search, category, status and isolation', () => {
  const matches = new Function(read('js/connections.js') + ';return connectionMatches;')();
  const prophecy = { id:'seed',en:'The promised seed',group:'messiah',status:'partly',key:['Genesis 3:15','Romans 16:20'],sum:'Promise',view:'Fundamental Baptist',steps:[{t:'A shadow',r:'Genesis 3:15',x:'Existing explanation',at:[{k:'shadow'}]}] };
  const base = { query:'',category:'',status:'',isolate:'' };
  assert.ok(matches(prophecy,{...base,query:'promised Genesis'}));
  assert.ok(matches(prophecy,{...base,status:'interpretive'}));
  assert.ok(matches(prophecy,{...base,category:'messiah',status:'partly',isolate:'seed'}));
  for (const filter of [{query:'unrelated'},{category:'church'},{status:'future'},{isolate:'other'}]) assert.equal(matches(prophecy,{...base,...filter}),false);
});
test('Back uses the same single button at the right of the shared header', () => {
  const html = read('index.html'), header = html.slice(html.indexOf('<header'),html.indexOf('</header>'));
  assert.equal((html.match(/id="back"/g) || []).length,1);
  assert.ok(header.indexOf('id="back"') > header.indexOf('id="theme-picker"'));
  assert.ok(read('css/themes.css').includes('#top #back{order:20;margin-left:auto}'));
  assert.ok(read('js/main.js').includes("$('#back').onclick = () => { if (VISITED.length > 1) history.back(); };"));
});
