import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const document = { documentElement: null, addEventListener() {} };
const THEMES = new Function('document', 'localStorage', read('js/themes.js') + '; return THEMES;')(document, { getItem: () => null });
const rgb = h => h.slice(1).match(/../g).map(x => parseInt(x, 16)), mix = (a, b, o) => a.map((x, i) => x * o + b[i] * (1 - o));
const lum = c => c.map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((n, x, i) => n + x * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
const groups = ['messiah', 'nations', 'daniel', 'church', 'revelation', 'end'];
test('all five themes define the six prophecy line colours; dark keeps the original ones', () => {
  assert.equal(Object.keys(THEMES).length, 5);
  assert.deepEqual(groups.map(g => THEMES.classic['pr-' + g]), ['#f4dd94', '#e88a35', '#7fb3d0', '#b6cf86', '#e08a7c', '#c9a4dc']);
  assert.deepEqual([THEMES.classic['pr-line'], THEMES.classic['pr-tail'], THEMES.classic['pr-dim']], [.65, .38, .28]);
  for (const theme of Object.values(THEMES)) assert.equal(new Set(groups.map(g => theme['pr-' + g])).size, 6, theme.name);
});
test('lines, names and dots stand out from the chart in every theme', () => {
  for (const [id, theme] of Object.entries(THEMES)) {
    // The chart background, plain and with the era shading. Classic Dark keeps its approved original opacity.
    const base = rgb(id === 'classic' ? '#252c1c' : theme.panel), shade = theme.scheme === 'dark' ? [255, 255, 255] : [0, 0, 0];
    for (const bg of [base, mix(shade, base, .045)]) for (const g of [...groups, 'given', 'lesson']) {
      const c = rgb(theme['pr-' + g]);
      assert.ok(contrast(mix(c, bg, groups.includes(g) ? theme['pr-line'] : 1), bg) >= (id === 'classic' ? 2.5 : 3), `${theme.name}: ${g} line`);
      assert.ok(contrast(c, bg) >= 4.5 || !groups.includes(g), `${theme.name}: ${g} name`);
      if (theme.scheme === 'light') assert.ok(contrast(mix(c, bg, theme['pr-tail']), bg) >= 2.5, `${theme.name}: ${g} dashed part`);
    }
    // End Times chart: its six coloured zones are drawn at 45% over the page.
    for (const z of [...read('js/prophecy.js').matchAll(/\[\d+, \d+, '[^']+', '(#\w{6})'\]/g)].map(m => rgb(m[1]))) for (const k of ['heaven', 'river', 'trib'])
      assert.ok(contrast(rgb(theme['pr-' + k]), mix(z, rgb(theme.bg), .45)) >= 3, `${theme.name}: ${k} on the End Times chart`);
  }
});
test('the chart code and styles use the shared variables, not fixed line colours', () => {
  assert.doesNotMatch(read('js/timeline.js').match(/const GCOL = .*|const LINK_COL = .*/g).join(''), /#[0-9a-f]{6}/i);
  const css = read('css/app.css');
  for (const rule of ['.arc path{fill:none;stroke-width:1.5;opacity:var(--pr-line)}', '.arc.dim{opacity:var(--pr-dim)}', 'stroke:var(--pr-heaven)', '.escroll .river{stroke:var(--pr-river)', '.trib{stroke:var(--pr-trib)']) assert.ok(css.includes(rule), rule);
});
