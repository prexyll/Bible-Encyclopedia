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
  hymn('ceb', '25', 'Awit', [['verse', 'Verse 1', '1. Unang linya,\nikaduha'], ['chorus', 'Chorus', 'Koro:\nlinya'], ['ending', 'Ending', 'Katapusan']]),
  {...hymn('und', '', 'Ivatan song', [['verse', 'Verse 1', 'a'], ['other', 'Response', 'b'], ['bridge', 'Bridge', 'c'], ['refrain', 'Refrain', 'd']]), languageName: 'Ivatan'},
];
HYMNS[2].parts[1].name = 'Response';
const words = hymns => plain(hymns.map(h => [h.language, h.number, h.title, h.language === 'und' ? h.languageName : '', h.parts.map(p => [p.kind, p.name || '', p.text])]));
const rows = list => Sheet.table(list.map((cells, i) => ({number: i + 1, cells})));
const row = (number, language, type, part, line, text, title = 'T') => [number, title, language, '', '', '', type, String(part), String(line), text];

test('export then import keeps every line, blank line and repeated chorus in order', async () => {
  const bytes = await FOTOffice.workbook([{name: 'Hymns', widths: [10], rows: Sheet.rows(HYMNS)}]);
  const got = Sheet.check(Sheet.table(await FOTOffice.readSheet(file(bytes))));
  assert.deepEqual(got.errors, []);
  assert.deepEqual(words(got.ready), words(HYMNS));
});
test('the template holds two example songs, one without a number, that import cleanly', () => {
  const got = Sheet.check(rows(Sheet.sample().map(r => r.map(String))));
  assert.deepEqual(got.ready.map(h => [h.number, h.parts.length]), [['901', 5], ['', 5]]);
});
test('a number is optional and written the usual way; the older column name still works', () => {
  assert.deepEqual(['e7', 'E-012', '007', '25A', 'Himno 3', ''].map(Sheet.songNumber), ['E007', 'E012', '7', '25a', 'Himno 3', '']);
  const got = Sheet.check(rows([Sheet.COLUMNS.map(x => x.replace('Song Number', 'Hymn Number')), row('', 'Ilocano', 'Verse', 1, 1, 'a', 'One'), row('', '', 'Bridge', '', 1, 'b', ''), row('', 'ilocano', 'Verse', 1, 1, 'c', 'Two')]));
  assert.deepEqual(got.errors, []);
  assert.deepEqual(got.ready.map(h => [h.language, h.number, h.title, h.parts.map(p => p.label)]), [['ilo', '', 'One', ['Verse 1', 'Bridge']], ['ilo', '', 'Two', ['Verse 1']]]);
});
test('any language and any section name is kept; without a language the song still comes in', () => {
  const got = Sheet.check(rows([Sheet.COLUMNS, row('1', 'Latin', 'Verse', 1, 1, 'a'), row('2', 'Ivatan', 'Response', '', 1, 'b'), row('3', '', 'Ending', '', 1, 'c')]));
  assert.deepEqual(got.errors, []);
  assert.deepEqual(got.ready.map(h => [h.language, h.languageName || '', h.parts[0].kind, h.parts[0].label]), [['la', '', 'verse', 'Verse 1'], ['und', 'Ivatan', 'other', 'Response'], ['und', '', 'ending', 'Ending']]);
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
  assert.match(bad([row('1', 'Cebuano', '', 0, 'x', 'a')]), /Part Type must be.*Line Number/);
  // A row that cannot be placed may be the end of the hymn above, so that song waits.
  assert.match(bad([row('', 'Cebuano', 'Verse', 0, 1, 'a')]), /Part Number/);
  assert.match(bad([row('', '', 'Verse', 1, 1, 'a', '')]), /Write a Title/);
  assert.equal(Sheet.check(rows([Sheet.COLUMNS, row('1', 'Cebuano', 'Verse', 1, 1, 'a'), row('', '', 'Verse', 1, 3, 'b', '')])).ready.length, 0);
  assert.throws(() => rows([['Title', 'Language'], ['x', 'English']]), /Part Type.*Lyrics Line/);
  assert.throws(() => rows([Sheet.COLUMNS]), /no song rows/);
});
test('CSV: quotes, commas, semicolons and empty cells are read like the same rows in Excel', () => {
  const made = Sheet.rows(HYMNS).map(r => r.map(x => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
  assert.deepEqual(words(Sheet.check(Sheet.table(Sheet.csv('\ufeff' + made))).ready), words(HYMNS));
  const plain = [Sheet.COLUMNS, row('5', 'Tagalog', 'Verse', 1, 1, 'a, b')].map(r => r.join(';')).join('\n');
  assert.deepEqual(Sheet.check(Sheet.table(Sheet.csv(plain))).ready.map(h => [h.language, h.number, h.parts[0].text]), [['tl', '5', 'a, b']]);
  assert.throws(() => Sheet.csv('"open'), /not closed/);
});
test('importing writes only to My Songs, and this file keeps no words itself', () => {
  assert.doesNotMatch(fs.readFileSync(new URL('../js/fot-hymn-sheet.js', import.meta.url), 'utf8'), /localStorage|sessionStorage|indexedDB|console\./);
});
