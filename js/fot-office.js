// Word (.docx) and Excel (.xlsx) slides for Presentation, read and written on this computer with no library.
// Loaded only when a template or an import is asked for. Only words are read: macros, scripts, links and
// formulas are never run, and every word reaches the screen as plain text.
const FOTOffice = (() => {
  const MAX_FILE = 10 * 1024 * 1024, MAX_PART = 20 * 1024 * 1024, MAX_SLIDES = 200, MAX_TITLE = 200, MAX_BODY = 5000, MAX_TOTAL = 150000;
  const HEADERS = ['Slide Number', 'Title', 'Body', 'Background'];
  const utf8 = new TextEncoder();

  // ---------- zip ----------
  const u16 = (b, i) => b[i] | b[i + 1] << 8;
  const u32 = (b, i) => (u16(b, i) | u16(b, i + 2) << 16) >>> 0;
  const damaged = () => Error('This file is damaged or is not a real Office file.');
  function entries(bytes) {
    if (bytes[0] === 0xD0 && bytes[1] === 0xCF) throw Error('This file is password-protected or in the old Office format. Save it without a password as .docx or .xlsx.');
    let end = bytes.length - 22;
    while (end >= 0 && end > bytes.length - 66000 && u32(bytes, end) !== 0x06054b50) end--;
    if (u32(bytes, 0) !== 0x04034b50 || end < 0 || u32(bytes, end) !== 0x06054b50) throw damaged();
    const files = new Map();
    let at = u32(bytes, end + 16);
    if (u16(bytes, end + 10) > 2000) throw damaged();
    for (let n = u16(bytes, end + 10); n > 0; n--) {
      if (u32(bytes, at) !== 0x02014b50) throw damaged();
      const nameLength = u16(bytes, at + 28), name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
      files.set(name, { method: u16(bytes, at + 10), size: u32(bytes, at + 20), local: u32(bytes, at + 42) });
      at += 46 + nameLength + u16(bytes, at + 30) + u16(bytes, at + 32);
    }
    if ([...files.keys()].some(x => /vbaProject\.bin$/i.test(x))) throw Error('This file contains macros. Save it as a normal .docx or .xlsx without macros.');
    return files;
  }
  async function part(bytes, files, name) {
    const file = files.get(name);
    if (!file) return '';
    if (u32(bytes, file.local) !== 0x04034b50) throw damaged();
    const start = file.local + 30 + u16(bytes, file.local + 26) + u16(bytes, file.local + 28);
    let data = bytes.subarray(start, start + file.size);
    if (file.method === 8) {
      if (typeof DecompressionStream !== 'function') throw Error('This browser is too old to read Office files. Update it and try again.');
      const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), chunks = [];
      let length = 0;
      for (;;) {
        const { value, done } = await reader.read().catch(() => { throw damaged(); });
        if (done) break;
        // Counted while unpacking, so a tiny file cannot fill the memory.
        if ((length += value.length) > MAX_PART) { reader.cancel(); throw Error('This file is too large inside. Use fewer pages or rows.'); }
        chunks.push(value);
      }
      data = new Uint8Array(await new Blob(chunks).arrayBuffer());
    } else if (file.method !== 0) throw damaged();
    if (data.length > MAX_PART) throw Error('This file is too large inside. Use fewer pages or rows.');
    return new TextDecoder().decode(data);
  }

  // ---------- XML: just enough to walk the tags and their words ----------
  const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, e) => {
    if (e[0] !== '#') return ENTITIES[e] ?? all;
    const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return code <= 0x10FFFF ? String.fromCodePoint(code) : '';
  });
  const local = name => name.slice(name.indexOf(':') + 1);
  function walk(xml, { open, close, text }) {
    if (/<!DOCTYPE/i.test(xml)) throw damaged();
    const token = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
    for (let m; (m = token.exec(xml));) {
      if (m[1] !== undefined) text?.(m[1]);
      else if (m[6] !== undefined) text?.(decode(m[6]));
      else if (m[3] !== undefined) {
        const name = local(m[3]);
        if (m[2]) { close?.(name); continue; }
        const attributes = {};
        for (const a of m[4].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attributes[local(a[1])] = decode(a[2] ?? a[3]);
        open?.(name, attributes);
        if (m[5]) close?.(name);
      }
    }
  }

  function limit(slides) {
    if (!slides.length) throw Error('No slides were found in this file. Download the template to see the layout.');
    if (slides.length > MAX_SLIDES) throw Error(`This file makes ${slides.length} slides. The most is ${MAX_SLIDES}.`);
    let total = 0;
    slides.forEach((s, i) => {
      if (s.title.length > MAX_TITLE) throw Error(`Slide ${i + 1}: the title is longer than ${MAX_TITLE} letters.`);
      if (s.body.length > MAX_BODY) throw Error(`Slide ${i + 1}: the body is longer than ${MAX_BODY} letters. Add a slide break.`);
      total += s.title.length + s.body.length;
    });
    if (total > MAX_TOTAL) throw Error('This file has too much text for one schedule item. Split it into two files.');
    return slides;
  }

  // ---------- Word: Heading 1 is a slide title; a page break or a line of --- starts another slide ----------
  async function word(bytes, files) {
    const document = await part(bytes, files, 'word/document.xml');
    if (!document) throw Error('This is not a Word document.');
    const headings = new Set(['Heading1']);
    let style = '';
    walk(await part(bytes, files, 'word/styles.xml'), { open(name, a) {
      if (name === 'style') style = a.styleId;
      if (name === 'name' && /^heading 1$/i.test(a.val)) headings.add(style);
    } });
    const paragraphs = [], stack = [];
    let inText = false, skipped = 0;
    const now = () => stack[stack.length - 1];
    walk(document, {
      open(name, a) {
        if (name === 'Fallback') skipped++; // a second copy of a text box, for old programs
        if (skipped) return;
        if (name === 'p') return stack.push({ text: '', heading: false });
        const p = now();
        if (!p) return;
        if (name === 'pStyle') p.heading = headings.has(a.val);
        else if (name === 'pageBreakBefore' && !/^(0|false|off)$/.test(a.val || '')) p.text = '\f' + p.text;
        else if (name === 't') inText = true;
        else if (name === 'tab' && a.pos === undefined) p.text += ' '; // a tab with a position is only a setting
        else if (name === 'br' || name === 'cr') p.text += a.type === 'page' ? '\f' : '\n';
        else if (name === 'noBreakHyphen') p.text += '-';
      },
      close(name) {
        if (name === 'Fallback') { skipped--; return; }
        if (skipped) return;
        if (name === 't') inText = false;
        if (name === 'p' && stack.length) paragraphs.push(stack.pop());
      },
      text(words) { if (inText && !skipped && now()) now().text += words; },
    });

    const slides = [];
    let title = '', lines = [], own = false;
    const finish = () => {
      const body = lines.join('\n').replace(/^\s*\n|\n\s*$/g, '').trimEnd();
      if (body || own) slides.push({ title, body });
      lines = []; own = false;
    };
    for (const p of paragraphs) {
      p.text.split('\f').forEach((piece, i) => {
        if (i) finish(); // the next slide keeps the title
        const words = piece.trim();
        if (/^-{3,}$|^—-?$/.test(words)) finish();
        else if (p.heading && words) { finish(); title = words.replace(/\s*\n\s*/g, ' '); own = true; }
        else if (words || lines.length) lines.push(piece);
      });
    }
    finish();
    return limit(slides);
  }

  // ---------- Excel: first sheet, one row for each slide ----------
  const column = ref => [...(/^[A-Z]+/.exec(ref || '')?.[0] || '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
  async function sheetRows(bytes, files) {
    const workbook = await part(bytes, files, 'xl/workbook.xml');
    if (!workbook) throw Error('This is not an Excel workbook.');
    let first = '';
    walk(workbook, { open(name, a) { if (name === 'sheet' && !first) first = a.id; } });
    let target = 'worksheets/sheet1.xml';
    walk(await part(bytes, files, 'xl/_rels/workbook.xml.rels'), { open(name, a) { if (name === 'Relationship' && a.Id === first) target = a.Target; } });
    const sheet = await part(bytes, files, target.startsWith('/') ? target.slice(1) : 'xl/' + target);
    if (!sheet) throw Error('The first sheet of this workbook could not be read.');

    // Shared strings. The small reading guides over Asian letters (rPh) are not part of the words.
    const shared = [];
    let value = null, reading = false, guide = 0;
    walk(await part(bytes, files, 'xl/sharedStrings.xml'), {
      open(name) { if (name === 'si') value = ''; else if (name === 'rPh') guide++; else if (name === 't') reading = true; },
      close(name) { if (name === 'si') shared.push(value); else if (name === 'rPh') guide--; else if (name === 't') reading = false; },
      text(words) { if (reading && !guide) value += words; },
    });
    const rows = [];
    let row = null, cell = null, next = 0;
    reading = false; guide = 0;
    walk(sheet, {
      open(name, a) {
        if (name === 'row') { row = { number: Number(a.r) || rows.length + 1, cells: [] }; next = 0; }
        else if (name === 'c' && row) { cell = { at: a.r ? column(a.r) : next, type: a.t, value: '' }; if (!(cell.at >= 0 && cell.at < 16384)) throw damaged(); }
        else if (name === 'rPh') guide++;
        else if (cell && (name === 'v' || name === 't')) reading = true; // the formula itself (f) is never read
      },
      close(name) {
        if (name === 'v' || name === 't') reading = false;
        else if (name === 'rPh') guide--;
        else if (name === 'c' && cell) {
          row.cells[cell.at] = cell.type === 's' ? shared[Number(cell.value)] ?? '' : cell.value;
          next = cell.at + 1; cell = null;
        } else if (name === 'row' && row) { rows.push(row); row = null; }
      },
      text(words) { if (reading && !guide) cell.value += words; },
    });

    // Excel writes some characters as _xHHHH_. Line breaks inside a cell are kept as they are.
    const unescape = s => String(s ?? '').replace(/_x000D_/g, '').replace(/_x([0-9A-F]{4})_/g, (all, hex) => String.fromCharCode(parseInt(hex, 16))).replace(/\r\n?/g, '\n');
    for (const r of rows) r.cells = Array.from(r.cells, unescape);
    return rows;
  }
  async function excel(bytes, files, backgrounds) {
    const rows = await sheetRows(bytes, files), clean = s => String(s ?? '').trim();
    const filled = rows.filter(r => r.cells.some(x => clean(x)));
    if (!filled.length) throw Error('The first sheet is empty.');
    const heads = Array.from(filled[0].cells, x => clean(x).toLowerCase());
    const at = Object.fromEntries(HEADERS.map(h => [h, heads.indexOf(h.toLowerCase())]));
    const missing = HEADERS.slice(0, 3).filter(h => at[h] < 0);
    if (missing.length) throw Error(`The first row needs these column names: ${missing.join(', ')}. Download the Excel template to see them.`);

    const slides = [], problems = [], used = new Set();
    for (const r of filled.slice(1)) {
      const get = h => at[h] < 0 ? '' : clean(r.cells[at[h]]);
      const number = get('Slide Number'), title = get('Title').replace(/\s*\n\s*/g, ' '), body = get('Body'), chosen = get('Background').toLowerCase();
      const background = chosen && backgrounds.find(([id, label]) => id === chosen || label.toLowerCase() === chosen);
      const n = Number(number);
      if (!number) problems.push(`Row ${r.number}: add a Slide Number.`);
      else if (!Number.isInteger(n) || n < 1) problems.push(`Row ${r.number}: the Slide Number must be 1, 2, 3 and so on.`);
      else if (used.has(n)) problems.push(`Row ${r.number}: Slide Number ${n} is used twice.`);
      if (!title && !body) problems.push(`Row ${r.number}: add a Title or a Body.`);
      if (chosen && !background) problems.push(`Row ${r.number}: unknown Background. Use one of: ${backgrounds.map(b => b[1]).join(', ')}.`);
      used.add(n);
      slides.push({ n, title, body, ...(background ? { background: background[0] } : {}) });
    }
    if (problems.length) throw Error(problems.slice(0, 3).join(' ') + (problems.length > 3 ? ` (${problems.length - 3} more.)` : ''));
    return limit(slides.sort((a, b) => a.n - b.n).map(({ n, ...slide }) => slide));
  }

  // The first sheet of an .xlsx as rows of text, for the hymn import.
  async function readSheet(file) {
    if (/\.(xlsm|xltm)$/i.test(file.name || '')) throw Error('Files with macros are not accepted. Save it as .xlsx.');
    if (!/\.xlsx$/i.test(file.name || '')) throw Error('Choose an Excel (.xlsx) file.');
    if (file.size > MAX_FILE) throw Error('This file is larger than 10 MB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    return sheetRows(bytes, entries(bytes));
  }
  async function read(file, backgrounds = []) {
    const kind = /\.([^.]+)$/.exec(file.name || '')?.[1].toLowerCase();
    if (/^(docm|xlsm|dotm|xltm)$/.test(kind)) throw Error('Files with macros are not accepted. Save it as .docx or .xlsx.');
    if (kind === 'doc' || kind === 'xls') throw Error(`This is the old .${kind} format. In Office, use Save As and choose .${kind}x.`);
    if (kind !== 'docx' && kind !== 'xlsx') throw Error('Choose a Word (.docx) or Excel (.xlsx) file.');
    if (file.size > MAX_FILE) throw Error('This file is larger than 10 MB. Remove pictures and try again.');
    const bytes = new Uint8Array(await file.arrayBuffer()), files = entries(bytes);
    return kind === 'docx' ? word(bytes, files) : excel(bytes, files, backgrounds);
  }

  // ---------- templates, made here so that they need no download from the internet ----------
  const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = data => (data.reduce((c, byte) => crcTable[(c ^ byte) & 255] ^ c >>> 8, 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0;
  const encode = content => utf8.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + content);
  // Large exports are compressed, so that they can be imported again.
  async function compressed(files) {
    if (typeof CompressionStream !== 'function') return zip(files);
    const packed = {};
    for (const [path, content] of Object.entries(files)) {
      const data = encode(content);
      packed[path] = { data, small: new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()) };
    }
    return zip(files, packed);
  }
  function zip(files, packed) {
    const le = (size, value) => Array.from({ length: size }, (_, i) => value >>> 8 * i & 255);
    const out = [], directory = [];
    let offset = 0;
    for (const [path, content] of Object.entries(files)) {
      const name = utf8.encode(path), data = packed ? packed[path].data : encode(content), stored = packed ? packed[path].small : data;
      const common = [...le(2, 20), ...le(2, 0), ...le(2, packed ? 8 : 0), ...le(2, 0), ...le(2, 0x21), ...le(4, crc(data)), ...le(4, stored.length), ...le(4, data.length), ...le(2, name.length), ...le(2, 0)];
      const header = Uint8Array.from([...le(4, 0x04034b50), ...common]);
      directory.push(Uint8Array.from([...le(4, 0x02014b50), ...le(2, 20), ...common, ...le(2, 0), ...le(2, 0), ...le(2, 0), ...le(4, 0), ...le(4, offset)]), name);
      out.push(header, name, stored);
      offset += header.length + name.length + stored.length;
    }
    const size = directory.reduce((n, x) => n + x.length, 0), count = Object.keys(files).length;
    const all = [...out, ...directory, Uint8Array.from([...le(4, 0x06054b50), ...le(4, 0), ...le(2, count), ...le(2, count), ...le(4, size), ...le(4, offset), ...le(2, 0)])];
    const result = new Uint8Array(all.reduce((n, x) => n + x.length, 0));
    all.reduce((at, x) => { result.set(x, at); return at + x.length; }, 0);
    return result;
  }
  // Control characters are not allowed in XML; text that looks like an Excel _xHHHH_ code is protected.
  const xml = s => String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/_(?=x[0-9A-F]{4}_)/g, '_x005F_').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const types = parts => `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${parts.map(([name, type]) => `<Override PartName="/${name}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/>`).join('')}</Types>`;
  const rels = list => `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/>`).join('')}</Relationships>`;

  const SAMPLE = [
    { title: 'Welcome', body: 'Replace these words with your own.\nEach line stays a line on the screen.' },
    { title: 'How this template works', body: 'Each slide title uses the Heading 1 style.\nThe words under it are the slide body.\nA page break, or a line with only three dashes, starts another slide.\nDelete these example slides before you import.' },
  ];
  function wordTemplate() {
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const p = (text, heading) => `<w:p>${heading ? '<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' : ''}<w:r><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;
    const style = (id, name, extra, size) => `<w:style w:type="paragraph" w:styleId="${id}"${id === 'Normal' ? ' w:default="1"' : ''}><w:name w:val="${name}"/>${extra}<w:rPr>${id === 'Normal' ? '' : '<w:b/>'}<w:sz w:val="${size}"/></w:rPr></w:style>`;
    return zip({
      '[Content_Types].xml': types([['word/document.xml', 'wordprocessingml.document.main'], ['word/styles.xml', 'wordprocessingml.styles']]),
      '_rels/.rels': rels([['officeDocument', 'word/document.xml']]),
      'word/_rels/document.xml.rels': rels([['styles', 'styles.xml']]),
      'word/styles.xml': `<w:styles xmlns:w="${W}">${style('Normal', 'Normal', '', 24)}${style('Heading1', 'heading 1', '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr>', 32)}</w:styles>`,
      'word/document.xml': `<w:document xmlns:w="${W}"><w:body>${SAMPLE.map(s => p(s.title, true) + s.body.split('\n').map(line => p(line)).join('')).join('')}<w:sectPr/></w:body></w:document>`,
    });
  }
  // sheets: [{ name, widths, rows, choices?: { column letter: [allowed words] } }]. Words are stored as text, never as formulas.
  function book(sheets) {
    const S = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const sheet = ({ widths, rows, choices = {} }) => `<worksheet xmlns="${S}"><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((cells, r) => `<row r="${r + 1}">${cells.map((v, c) => {
      const ref = String.fromCharCode(65 + c) + (r + 1), s = r ? 1 : 2;
      return typeof v === 'number' ? `<c r="${ref}" s="${s}"><v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
    }).join('')}</row>`).join('')}</sheetData>${Object.keys(choices).length ? `<dataValidations count="${Object.keys(choices).length}">${Object.entries(choices).map(([col, list]) => `<dataValidation type="list" allowBlank="1" sqref="${col}2:${col}2000"><formula1>"${xml(list.join(','))}"</formula1></dataValidation>`).join('')}</dataValidations>` : ''}</worksheet>`;
    return {
      '[Content_Types].xml': types([['xl/workbook.xml', 'spreadsheetml.sheet.main'], ['xl/styles.xml', 'spreadsheetml.styles'], ...sheets.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, 'spreadsheetml.worksheet'])]),
      '_rels/.rels': rels([['officeDocument', 'xl/workbook.xml']]),
      'xl/workbook.xml': `<workbook xmlns="${S}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((x, i) => `<sheet name="${xml(x.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': rels([...sheets.map((x, i) => ['worksheet', `worksheets/sheet${i + 1}.xml`]), ['styles', 'styles.xml']]),
      'xl/styles.xml': `<styleSheet xmlns="${S}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf numFmtId="49" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`,
      ...Object.fromEntries(sheets.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(x)])),
    };
  }
  const workbook = sheets => compressed(book(sheets));
  function excelTemplate(backgrounds = []) {
    const help = [['How to fill in the Slides sheet'], ['Slide Number: 1, 2, 3 and so on. It sets the order.'], ['Title: the slide title. Body: the slide words. Press Alt+Enter for a new line.'],
      ['Background (optional): leave empty to use the one chosen in Preview, or type one of these names:'], ...backgrounds.map(b => [b[1]]), ['Only the first sheet is read. Delete the example rows before you import.']];
    return zip(book([
      { name: 'Slides', widths: [14, 30, 70, 22], rows: [HEADERS, [1, SAMPLE[0].title, SAMPLE[0].body, ''], [2, 'Second slide', 'The Background column is optional.', backgrounds[1]?.[1] || '']] },
      { name: 'Instructions', widths: [95], rows: help },
    ]));
  }
  return Object.freeze({ read, readSheet, wordTemplate, excelTemplate, workbook, HEADERS });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTOffice;
