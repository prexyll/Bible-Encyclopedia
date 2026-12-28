// The Bible text itself. A source database error that once reached readers must not come back.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const books = ed => Array.from({ length: 66 }, (_, i) => {
  const s = fs.readFileSync(new URL(`../data/bible/${ed}/${i + 1}.js`, import.meta.url), 'utf8');
  return JSON.parse(s.slice(s.indexOf('[['), s.lastIndexOf(']') + 1));
});

test('Cebuano John 6:9 has its words separated', () => {
  assert.ok(books('BUGNA')[42][5][8].startsWith('May usa dinhi ka bata nga lalake nga adunay lima ka tinapay nga cebada'));
});

test('no Bible verse has a run of words joined into one', () => {
  // The longest real word is Mahershalalhashbaz and its Cebuano and Tagalog forms; 28 letters or more is a joined run.
  for (const ed of ['KJV', 'ADB', 'BUGNA']) books(ed).forEach((chapters, b) => chapters.forEach((verses, c) => verses.forEach((text, v) => {
    const long = text.match(/\p{L}{28,}/u);
    assert.equal(long, null, `${ed} book ${b + 1} ${c + 1}:${v + 1}: ${long && long[0]}`);
  })));
});
