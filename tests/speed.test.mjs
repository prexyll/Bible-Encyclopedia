// Run: node --test tests/speed.test.mjs   (rules: SPEED.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const LIMIT_KB = 340; // download size of the first page. Do not raise this to pass: load the new part later.
const html = read('index.html'), later = html.match(/<template id="later">([\s\S]*?)<\/template>/)[1], first = html.replace(later, '');
const names = s => [...s.matchAll(/(?:src|href)="((?:js|css|data)\/[^"?]+)/g)].map(m => m[1]);
const kb = f => zlib.gzipSync(read(f)).length / 1024;
test('the first page stays small', () => {
  const list = names(first).map(f => [f, kb(f)]).sort((a, b) => b[1] - a[1]), sum = list.reduce((a, x) => a + x[1], 0);
  console.log(`first page: ${Math.round(sum)} KB of ${LIMIT_KB} KB`);
  assert.ok(sum <= LIMIT_KB, `The first page is ${Math.round(sum)} KB. Biggest: ${list.slice(0, 5).map(([f, n]) => `${f} ${Math.round(n)} KB`).join(', ')}. See SPEED.md.`);
});
test('files loaded later match the list in js/core.js', () => {
  const groups = new Function('return ' + read('js/core.js').match(/const LATER = (\{.*\});/)[1])();
  // Tagalog and Cebuano words of a group, loaded with it in that language only (v257).
  const translated = new Function('return ' + read('js/core.js').match(/const TRANSLATED = (\{.*\});/)[1])();
  for (const g of Object.keys(translated)) assert.ok(groups[g], g);
  const own = Object.values(translated).flatMap(f => ['tl', 'ceb'].map(l => `${f}.${l}.js`));
  // Lessons the administrator has written in Tagalog or Cebuano: a file is listed only when there is one (v267).
  const lessons = Object.values(new Function('return ' + read('js/core.js').match(/const LESSON_WORDS = (\{.*\});/)[1])()).flatMap(f => ['tl', 'ceb'].map(l => `${f}.${l}.js`));
  const listed = names(later).filter(f => !lessons.includes(f));
  assert.deepEqual([...Object.values(groups).flat(), ...own].filter((f, i, all) => all.indexOf(f) === i).sort(), listed.sort());
  for (const f of names(later)) assert.ok(!names(first).includes(f), `${f} is also on the first page`);
});
test('sw.js saves every app file for offline use', () => {
  const core = new Function('self', 'caches', read('sw.js') + ';return CORE')({ addEventListener() {} }, {});
  for (const f of names(html)) assert.ok(core.includes(f), `${f} is missing from CORE in sw.js`);
  for (const f of core) assert.ok(f === './' || fs.existsSync(new URL('../' + f, import.meta.url)), `${f} does not exist`);
});
test('About waits for the cross references that it counts', () => {
  if (/bookLinks\(\)/.test(read('js/study.js'))) assert.match(read('js/main.js'), /const NEEDS = \{[^\n]*about: \(\) => \['links'\]/);
});
