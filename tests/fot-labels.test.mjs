import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const files = dir => fs.readdirSync(new URL('../' + dir, import.meta.url), {withFileTypes: true}).filter(e => e.isFile()).map(e => dir + '/' + e.name);
test('the app presents its own view as Biblical Truth — Rightly Divided', () => {
  const old = /(Fundamental )?Baptist (application|view\b|evaluation|position|interpretation|teaching view)|Fundamental Baptist (understanding|teaching|theology)|Our Baptist Teaching/;
  for (const f of [...files('js'), ...files('data'), ...files('db'), 'index.html']) assert.doesNotMatch(read(f).replaceAll('(a Baptist evaluation)', ''), old, f); // a cited publication keeps its title
});
test('lesson and study pages give sources as plain text, with no external links', () => {
  for (const name of ['bc-ad-lessons', 'bible-history-lessons', 'church-history', 'comparative-studies', 'trail', 'survey'])
    assert.doesNotMatch(read('js/' + name + '.js'), /target=.{0,3}_blank|href="https?:|href="'\s*\+\s*esc\([^)]*url|CHRISTIAN_URL/, name);
});
