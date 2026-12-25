// Bible Survey says "Writer" for the human writers of all 66 books; God is the divine Author.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const SURVEY = new Function(read('data/survey.js') + ';return SURVEY')();
const LABEL = new Function(read('js/survey.js').match(/const SURVEY_LABEL = \{.*\};/)[0] + 'return SURVEY_LABEL')();

test('no survey label reads "Author" on any of the 66 books', () => {
  assert.equal(SURVEY.length, 66);
  for (const [i, book] of SURVEY.entries())
    for (const [key] of book.rows) assert.doesNotMatch(LABEL[key] || key, /author/i, `book ${i + 1}: ${key}`);
  assert.equal(LABEL.Author, 'Writer'); assert.equal(LABEL.Authors, 'Writers');
});
test('the writers named in the notes, and their uncertainty, are unchanged', () => {
  const writer = i => SURVEY[i - 1].rows.find(([k]) => k === 'Author' || k === 'Authors')?.[1];
  assert.equal(writer(1), 'Moses'); assert.equal(writer(7), 'unknown, maybe Samuel'); assert.equal(writer(9), 'unknown');
  assert.equal(writer(17), 'unknown, Mordecai perhaps?'); assert.equal(writer(58), 'Unknown, probably Paul'); assert.match(writer(19), /^David/);
  // These books have no writer line in the notes, and none was made up.
  const none = SURVEY.map((_, i) => i + 1).filter(i => !writer(i));
  assert.deepEqual(none, [...Array.from({ length: 12 }, (_, i) => 28 + i), ...Array.from({ length: 13 }, (_, i) => 45 + i), ...Array.from({ length: 7 }, (_, i) => 59 + i)]);
});
test('the survey begins by naming God as the divine Author', () => {
  const code = read('js/survey.js');
  assert.ok(code.includes('God is the divine Author of all Scripture. He used human writers who were moved by the Holy Ghost.'));
  assert.ok(code.includes("refLinks('2 Timothy 3:16; 2 Peter 1:21')"));
});
