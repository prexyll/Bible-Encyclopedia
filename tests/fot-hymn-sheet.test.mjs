import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const FOTOffice = require('../js/fot-office.js');
const Sheet = require('../js/fot-hymn-sheet.js');
const plain = x => JSON.parse(JSON.stringify(x));
const file = bytes => ({name: 'h.xlsx', size: bytes.length, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)});
const hymn = (language, number, title, parts) => ({language, number, title, author: 'A', composer: '', category: 'Worship', parts: parts.map(([kind, label, text]) => ({kind, label, text}))});
const HYMNS = [
  hymn('en', 'E901', 'Repeated chorus', [['verse', 'Verse 1', '  Indented line\nsecond "line" & <more>\n\nafter a blank line'], ['chorus', 'Chorus', '=SUM(A1) is only words'], ['chorus', 'Chorus', '=SUM(A1) is only words'],
    ['verse', 'Verse 2', 'x '.repeat(300) + '\n_x0041_ stays'], ['chorus', 'Chorus', '=SUM(A1) is only words']]),
  hymn('ceb', '25', 'Awit', [['verse', 'Verse 1', '1. Unang linya,\nikaduha'], ['chorus', 'Chorus', 'Koro:\nlinya'], ['other', 'Part 1', 'Katapusan']]),
];
const words = hymns => plain(hymns.map(h => [h.language, h.number, h.title, h.parts.map(p => [p.kind, p.text])]));
const rows = list => Sheet.table(list.map((cells, i) => ({number: i + 1, cells})));
const row = (number, language, type, part, line, text, title = 'T') => [number, title, language, '', '', '', type, String(part), String(line), text];

test('export then import keeps every line, blank line and repeated chorus in order', async () => {
  const bytes = await FOTOffice.workbook([{name: 'Hymns', widths: [10], rows: Sheet.rows(HYMNS)}]);
  const got = Sheet.check(Sheet.table(await FOTOffice.readSheet(file(bytes))));
  assert.deepEqual(got.errors, []);
  assert.deepEqual(words(got.ready), words(HYMNS));
});
test('the template holds two example hymns that import cleanly', () => {
  const got = Sheet.check(rows(Sheet.sample().map(r => r.map(String))));
  assert.deepEqual(got.ready.map(h => [h.number, h.parts.length]), [['E901', 4], ['901', 4]]);
});
test('numbers are written the usual way; hymns already present are skipped, never replaced', () => {
  assert.equal(Sheet.hymnNumber('e7', 'en'), 'E007'); assert.equal(Sheet.hymnNumber('E-012', 'en'), 'E012');
  assert.equal(Sheet.hymnNumber('007', 'ceb'), '7'); assert.equal(Sheet.hymnNumber('7', 'en'), null); assert.equal(Sheet.hymnNumber('E7', 'ceb'), null);
  const got = Sheet.check(rows([Sheet.COLUMNS, row('E001', 'English', 'Verse', 1, 1, 'a'), row('5', 'Cebuano', 'Verse', 1, 1, 'b')]), new Set(['en:E001']));
  assert.deepEqual(got.skipped.map(h => h.number), ['E001']); assert.deepEqual(got.ready.map(h => h.number), ['5']);
});
test('a wrong row holds its whole hymn back, and can be corrected', () => {
  const items = rows([Sheet.COLUMNS, row('E900', 'English', 'Verse', 1, 1, 'a'), row('E900', 'English', 'Verse', 1, 3, 'c'), row('2', 'Cebuano', 'Verse', 1, 1, 'ok')]);
  let got = Sheet.check(items);
  assert.deepEqual(got.ready.map(h => h.number), ['2']);
  assert.match(got.errors[0].messages[0], /Line 2 was expected/);
  got.errors[0].item.values[8] = '2';
  got = Sheet.check(items);
  assert.equal(got.errors.length, 0); assert.equal(got.ready[0].parts[0].text, 'a\nc');
});
test('duplicates, bad values and missing columns are reported', () => {
  const bad = list => Sheet.check(rows([Sheet.COLUMNS, ...list])).errors.map(e => e.messages.join(' ')).join(' | ');
  assert.match(bad([row('1', 'Cebuano', 'Verse', 1, 1, 'a'), row('2', 'Cebuano', 'Verse', 1, 1, 'b'), row('1', 'Cebuano', 'Verse', 1, 1, 'c')]), /used twice/);
  assert.match(bad([row('1', 'Cebuano', 'Verse', 1, 1, 'a', 'One'), row('1', 'Cebuano', 'Verse', 2, 1, 'b', 'Two')]), /two different titles/);
  assert.match(bad([row('1', 'Latin', 'Verse', 1, 1, 'a')]), /English or Cebuano/);
  assert.match(bad([row('1', 'Cebuano', 'Bridge', 0, 'x', 'a')]), /Verse or Chorus.*Part Number.*Line Number/);
  // A row that cannot be placed may be the end of the hymn above, so that hymn waits.
  assert.equal(Sheet.check(rows([Sheet.COLUMNS, row('1', 'Cebuano', 'Verse', 1, 1, 'a'), row('??', 'Cebuano', 'Verse', 1, 2, 'b')])).ready.length, 0);
  assert.throws(() => rows([['Title', 'Language'], ['x', 'English']]), /Hymn Number.*Lyrics Line/);
  assert.throws(() => rows([Sheet.COLUMNS]), /no hymn rows/);
});
test('imported hymns stay in memory, and the password package wins on a shared number', async () => {
  const records = Array.from({length: 254}, (_, i) => ({language: 'ceb', number: String(i + 1), title: 'P' + (i + 1), raw_body: 'x'}));
  globalThis.FOTHymnCrypto = {decrypt: async () => records};
  const vault = require('../js/fot-hymn-vault.js'), heard = [];
  vault.subscribe(reason => heard.push(reason));
  vault.add([{language: 'ceb', number: '5', title: 'Mine', parts: []}, {language: 'ceb', number: '900', title: 'New', parts: []}, {language: 'en', number: 'E901', title: 'En', parts: []}]);
  assert.equal(vault.unlocked, false); assert.equal(vault.holding, true); assert.equal(vault.records().length, 2);
  await vault.unlock({size: 1, text: async () => '{"format":"fot-ceb-hymns"}'}, 'secret');
  assert.equal(vault.records().length, 255); assert.equal(vault.find('5').title, 'P5'); assert.equal(vault.find('900').title, 'New'); assert.equal(vault.added('en').length, 1);
  vault.lock('user');
  assert.equal(vault.holding, false); assert.equal(vault.records().length, 0); assert.equal(vault.added('en').length, 0);
  assert.deepEqual(heard, ['add', 'unlock', 'user']);
  for (const f of ['js/fot-hymn-sheet.js', 'js/fot-hymn-vault.js']) assert.doesNotMatch(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /localStorage|sessionStorage|indexedDB|console\./, f);
});
