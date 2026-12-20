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
test('every origin gets a horizontal name beside its dot without overlapping other names', () => {
  for (const width of [320,390,844,1440]) {
    const items = Array.from({length:50},(_,i) => ({id:String(i),a:60 + i % 5 * 20,b:width-12,name:'Prophecy connection ' + i}));
    const placed = labels(items,60,width-12,125,null);
    assert.equal(placed.length,50);
    for (const p of placed) {
      assert.ok(p.box[0] >= 60 && p.box[1] <= width-12);
      assert.equal(p.dotX,p.a); assert.equal(p.dotY,p.y-4); assert.ok(p.box[2] > 125);
      assert.ok(p.x === p.a + 10 || p.box[1] === p.a - 10);
    }
    for (let i=0;i<placed.length;i++) for (const q of placed.slice(i+1)) {
      const p=placed[i]; assert.ok(!(p.box[0]<q.box[1] && q.box[0]<p.box[1] && p.box[2]<q.box[3] && q.box[2]<p.box[3]));
    }
  }
});
test('labels follow their actual origin during pan and zoom rather than the midpoint of the arc', () => {
  const item={id:'one',a:100,b:800,name:'A prophecy'};
  const before=labels([item],0,2000,125,null)[0];
  const longer=labels([{...item,b:1600}],0,2000,125,null)[0];
  assert.equal(before.x,longer.x); assert.equal(before.y,longer.y);
  const zoom=labels([{...item,a:200,b:1600}],0,4000,125,null)[0];
  assert.equal(zoom.x-before.x,100);
  assert.equal((zoom.x-80)-(zoom.dotX-80),10);
  assert.equal(labels([{...item,a:-20}],0,1000,125,null).length,0);
});
test('connection details keep KJV, source data, interpretation and no-date labels', () => {
  const source = read('js/connections.js'), timeline = read('js/timeline.js');
  assert.match(source, /data-ed="KJV"/);
  for (const field of ['p.sum', 'p.view', 'p.steps', 's.x', 's.r', 'linkWhen(a)', 'LINK_NAME[linkKind(a)]']) assert.ok(source.includes(field), field);
  assert.ok(timeline.includes('openPanel(prophecyConnectionPanel(p))'));
  assert.ok(timeline.includes('role="button" aria-label="${esc(pTitle(q))}'));
  assert.ok(!timeline.includes('<textPath'));
});

test('all six category checkboxes default on and independently hide and restore connections', () => {
  const {matches,categories}=new Function(read('js/connections.js')+';return {matches:connectionMatches,categories:CONNECTION_CATEGORIES};')();
  assert.equal(categories.size,6);
  for (const category of [...categories]) {
    assert.equal(matches({group:category}),true);
    categories.delete(category); assert.equal(matches({group:category}),false);
    for (const other of categories) assert.equal(matches({group:other}),true);
    categories.add(category); assert.equal(matches({group:category}),true);
  }
  for (const selector of ['connection-query','connection-status','connection-isolate','connection-reset','connection-count','connection-tools']) assert.ok(!read('js/connections.js').includes(selector));
});
test('notes and bookmark routes, buttons, icons and handlers are removed without changing preferences', () => {
  const files=['js/core.js','js/main.js','js/bible.js','js/study.js'];
  for (const file of files) assert.ok(!/viewNotes|notes\(\)|setNote|data-mark|data-note|data-savenote|noteschanged|be-notes|Notes and bookmark/.test(read(file)),file);
  assert.ok(!read('js/main.js').includes("'notes'"));
  assert.ok(read('js/main.js').includes("localStorage.setItem('be-lang'"));
  assert.ok(read('js/themes.js').includes("localStorage.setItem('be-theme'"));
});
test('Back uses the same single button at the right of the shared header', () => {
  const html = read('index.html'), header = html.slice(html.indexOf('<header'),html.indexOf('</header>'));
  assert.equal((html.match(/id="back"/g) || []).length,1);
  assert.ok(header.indexOf('id="back"') > header.indexOf('id="theme-picker"'));
  assert.ok(read('css/themes.css').includes('#top #back{order:20;margin-left:auto}'));
  assert.ok(read('js/main.js').includes("$('#back').onclick = () => { if (VISITED.length > 1) history.back(); };"));
});
