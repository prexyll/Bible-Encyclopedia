// Bible Survey names a Writer for all 66 books, or says that the book does not; God is the divine Author.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const SURVEY = new Function(read('data/survey.js') + ';return SURVEY')();
const NOTES = new Function(execFileSync('git', ['show', 'a4791d5:data/survey.js'], { encoding: 'utf8' }) + ';return SURVEY')();
const BOOKS = new Function(read('data/books.js') + ';return BIBLE_BOOKS')().map(b => b.KJV);
const of = name => SURVEY[BOOKS.indexOf(name)].writer;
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
test('every one of the 66 books has a Writer entry, and nothing else in the survey changed', () => {
  assert.equal(SURVEY.filter(b => b.writer?.name && b.writer.basis && ['named', 'traditional', 'unidentified'].includes(b.writer.kind)).length, 66);
  assert.deepEqual(SURVEY.map(({ writer, ...rest }) => rest), NOTES);
  for (const { writer: w } of SURVEY) {
    assert.equal(w.kind === 'traditional', w.name.startsWith('Traditionally '), w.name);
    assert.equal(w.kind === 'unidentified', w.name === 'Not explicitly identified', w.name);
    if (w.kind === 'named') assert.ok(w.refs, w.name);
  }
});
test('Paul’s letters name Paul, not the person written to', () => {
  const letters = BOOKS.slice(BOOKS.indexOf('Romans'), BOOKS.indexOf('Philemon') + 1);
  assert.equal(letters.length, 13);
  for (const book of letters) assert.equal(of(book).name, 'Paul', book);
  for (const [book, to] of [['1 Timothy', 'Timothy'], ['2 Timothy', 'Timothy'], ['Titus', 'Titus'], ['Philemon', 'Philemon']]) assert.ok(of(book).basis.includes('He wrote it to ' + to), book);
  assert.equal(of('Hebrews').name, 'Not explicitly identified'); assert.match(of('Hebrews').basis, /Paul/);
  assert.equal(of('Luke').name, 'Traditionally Luke'); assert.match(of('Luke').basis, /Theophilus, who is not the writer/);
});
test('General Epistles and Minor Prophets', () => {
  assert.deepEqual(['James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude'].map(b => of(b).name),
    ['James', 'Peter', 'Simon Peter', ...Array(3).fill('Traditionally John the apostle'), 'Jude']);
  for (const book of BOOKS.slice(BOOKS.indexOf('Hosea'), BOOKS.indexOf('Malachi') + 1)) {
    assert.equal(of(book).name, book === 'Jonah' ? 'Traditionally Jonah' : book, book);
    assert.ok(of(book).refs.startsWith(book + ' 1:1'), book);
  }
});
test('the survey begins by naming God as the divine Author', () => {
  const code = read('js/survey.js');
  assert.ok(code.includes('God is the divine Author of all Scripture. He used human writers who were moved by the Holy Ghost.'));
  assert.ok(code.includes("refLinks('2 Timothy 3:16; 2 Peter 1:21')"));
});
