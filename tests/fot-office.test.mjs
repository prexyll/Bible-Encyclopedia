import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const FOTOffice = require('../js/fot-office.js');
const {BACKGROUNDS} = require('../js/fot-slides.js');
const file = (name, bytes) => ({name, size: bytes.length, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)});
// A compressed zip, as Word and Excel save it.
function zip(files) {
  const out = [], dir = [];
  let offset = 0;
  for (const [path, text] of Object.entries(files)) {
    const name = Buffer.from(path), data = zlib.deflateRawSync(Buffer.from(text));
    const head = Buffer.alloc(30); head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(8, 8); head.writeUInt32LE(data.length, 18); head.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46); entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(name.length, 28); entry.writeUInt32LE(offset, 42);
    out.push(head, name, data); dir.push(entry, name); offset += 30 + name.length + data.length;
  }
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...out, ...dir, end]);
}
const docx = (body, styles = '') => file('a.docx', zip({'word/document.xml': `<w:document xmlns:w="x"><w:body>${body}</w:body></w:document>`, 'word/styles.xml': `<w:styles xmlns:w="x">${styles}</w:styles>`}));
const p = (text, style) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;
const xlsx = (rows, extra = {}) => file('a.xlsx', zip({
  'xl/workbook.xml': '<workbook><sheets><sheet name="S" sheetId="1" r:id="rId9"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId9" Target="worksheets/sheet7.xml"/></Relationships>',
  'xl/worksheets/sheet7.xml': `<worksheet><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => v === null ? '' : `<c r="${'ABCD'[c]}${i + 1}" t="inlineStr"><is><t>${v}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`,
  ...extra,
}));
const HEAD = ['Slide Number', 'Title', 'Body', 'Background'];

test('both templates import as they are', async () => {
  const word = await FOTOffice.read(file('t.docx', FOTOffice.wordTemplate()), BACKGROUNDS);
  assert.deepEqual(word.map(s => s.title), ['Welcome', 'How this template works']);
  assert.equal(word[0].body, 'Replace these words with your own.\nEach line stays a line on the screen.');
  const excel = await FOTOffice.read(file('t.xlsx', FOTOffice.excelTemplate(BACKGROUNDS)), BACKGROUNDS);
  assert.deepEqual(excel.map(s => [s.title, s.background]), [['Welcome', undefined], ['Second slide', 'olive']]);
  assert.equal(excel[0].body, word[0].body);
});
test('Word: headings, line breaks, page breaks, dashes and translated style names', async () => {
  const slides = await FOTOffice.read(docx(
    p('Before any title') + p('First &amp; only &#x2014; ok', 'Titre1') + p('one') + '<w:p><w:r><w:t>two</w:t><w:br/><w:t>three</w:t></w:r></w:p>' + p('') + p('four')
    + '<w:p><w:r><w:br w:type="page"/><w:t>after the break</w:t></w:r></w:p>' + p('---') + p('after the dashes')
    + '<w:p><w:r><w:instrText>MACRO x</w:instrText><w:delText>removed</w:delText></w:r></w:p>',
    '<w:style w:styleId="Titre1"><w:name w:val="heading 1"/></w:style>'));
  assert.deepEqual(slides, [
    {title: '', body: 'Before any title'},
    {title: 'First & only — ok', body: 'one\ntwo\nthree\n\nfour'},
    {title: 'First & only — ok', body: 'after the break'},
    {title: 'First & only — ok', body: 'after the dashes'},
  ]);
});
test('Excel: order by Slide Number, shared strings, saved formula results only', async () => {
  const slides = await FOTOffice.read(xlsx([HEAD, ['2', 'B', 'second', 'Parchment / Cream'], [null, null, null], ['1', 'A', 'line one\nline two', '']]), BACKGROUNDS);
  assert.deepEqual(slides, [{title: 'A', body: 'line one\nline two'}, {title: 'B', body: 'second', background: 'parchment'}]);
  const shared = await FOTOffice.read(file('s.xlsx', zip({
    'xl/workbook.xml': '<workbook><sheets><sheet r:id="rId1"/></sheets></workbook>',
    'xl/sharedStrings.xml': '<sst><si><t>Slide Number</t></si><si><t>Title</t></si><si><t>Body</t></si><si><r><t>Ri</t></r><r><t>ch</t></r><rPh><t>no</t></rPh></si></sst>',
    'xl/worksheets/sheet1.xml': '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row><row r="2"><c r="A2"><v>1</v></c><c r="B2" t="s"><v>3</v></c><c r="C2" t="str"><f>cmd|"/c calc"!A1</f><v>saved result</v></c></row></sheetData></worksheet>',
  })));
  assert.deepEqual(shared, [{title: 'Rich', body: 'saved result'}]);
});
test('helpful errors, and no macros', async () => {
  const fails = (input, message) => assert.rejects(FOTOffice.read(input, BACKGROUNDS), message);
  await fails(file('a.docm', Buffer.from('x')), /macros/);
  await fails(file('a.doc', Buffer.from('x')), /Save As/);
  await fails(file('a.pdf', Buffer.from('x')), /Word \(\.docx\) or Excel/);
  await fails(file('a.docx', Buffer.from('not a zip file at all, only text')), /damaged|not a real/);
  await fails(file('a.docx', Buffer.from([0xD0, 0xCF, 0x11, 0xE0, ...Array(40).fill(0)])), /password-protected/);
  await fails(file('a.docx', zip({'word/document.xml': '<w:document/>', 'word/vbaProject.bin': 'x'})), /macros/);
  await fails(file('a.docx', zip({'word/document.xml': '<!DOCTYPE d [<!ENTITY a "b">]><d/>'})), /damaged/);
  await fails(file('a.docx', zip({'word/document.xml': ' '.repeat(21 * 1024 * 1024)})), /too large inside/);
  await fails(docx(''), /No slides/);
  await fails(docx(p('x'.repeat(5001))), /longer than 5000/);
  await fails(xlsx([['Title', 'Body']]), /column names: Slide Number/);
  await fails(xlsx([HEAD, ['one', 'A', 'b'], ['2', '', ''], ['3', 'C', 'd', 'purple'], ['3', 'D', 'e']]), /Row 2: the Slide Number.*Row 3: add a Title.*Row 4: unknown Background.*\(1 more\.\)/);
});
test('the reader is loaded only on use and works offline', () => {
  const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  assert.ok(read('index.html').split('<template id="later">')[1].includes('js/fot-office.js'));
  assert.match(read('js/core.js'), /office: \['js\/fot-office\.js'\]/);
  assert.match(read('sw.js'), /'fot-office'/);
  assert.doesNotMatch(read('js/fot-office.js'), /fetch\(|eval\(|innerHTML|new Function|localStorage/);
});
