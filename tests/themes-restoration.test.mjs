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
test('five themes use Classic Dark by default and restore only valid saved choices', () => {
  const app = themeApp(null);
  assert.equal(Object.keys(app.THEMES).length, 5);
  assert.equal(app.root.dataset.theme, 'classic');
  assert.equal(app.values['--bg'], '#1e2417');
  for (const id of Object.keys(app.THEMES)) { app.applyTheme(id, true); assert.equal(app.savedTheme(), id); assert.equal(app.root.dataset.theme, id); }
  assert.equal(themeApp('invalid').root.dataset.theme, 'classic');
  assert.equal(themeApp('navy').root.dataset.theme, 'navy');
  assert.doesNotThrow(() => themeApp(null, true).applyTheme('classic', true));
});
test('every theme has readable body, secondary text and action colours', () => {
  const lum = hex => hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((n, x, i) => n + x * [.2126, .7152, .0722][i], 0);
  for (const theme of Object.values(themeApp(null).THEMES)) for (const foreground of ['ink', 'mut', 'gold']) for (const background of ['bg', 'panel', 'p2']) {
    const a = lum(theme[foreground]), b = lum(theme[background]);
    assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, theme.name + ': ' + foreground + '/' + background);
  }
});
test('personal notes and bookmarks have no routes, controls, storage access or listeners', () => {
  for (const file of ['js/core.js','js/main.js','js/bible.js','js/study.js']) {
    assert.ok(!/viewNotes|notes\(\)|setNote|data-mark|data-note|data-savenote|noteschanged|be-notes|Notes and bookmark/.test(read(file)), file);
  }
});
test('Back retains v87 navigation and appears after the adjacent language and theme selectors', () => {
  const html=read('index.html');
  assert.equal((html.match(/id="back"/g)||[]).length,1);
  assert.ok(html.indexOf('id="theme-picker"')>html.indexOf('id="langs"'));
  assert.ok(html.indexOf('id="back"')>html.indexOf('id="theme-picker"'));
  assert.ok(read('js/main.js').includes("$('#back').onclick = () => { if (VISITED.length > 1) history.back(); };"));
});
