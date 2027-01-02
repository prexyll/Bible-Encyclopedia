// Many hymns at once: import from Excel, CSV, text or JSON with a check before adding, and export. One "Import / Export"
// button and popup, used by Hymnal and Presentation. One hymn needs none of this: Add Hymn takes pasted words.
// Imported hymns are saved in My Hymnal (js/fot-my-hymns.js). The Excel reader and writer (js/fot-office.js) is loaded
// only when it is used.
const FOTHymnSheet = (() => {
  const COLUMNS = ['Hymn Number', 'Title', 'Language', 'Author', 'Composer', 'Category', 'Part Type', 'Part Number', 'Line Number', 'Lyrics Line'];
  const OPTIONAL = new Set(['Author', 'Composer', 'Category']);
  const [NUMBER, TITLE, LANGUAGE, AUTHOR, COMPOSER, CATEGORY, TYPE, PART, LINE, WORDS] = COLUMNS.map((x, i) => i);
  const LANGUAGES = { english: 'en', en: 'en', cebuano: 'ceb', 'cebuano / bisaya': 'ceb', bisaya: 'ceb', ceb: 'ceb', tagalog: 'tl', tl: 'tl', filipino: 'tl' };
  const NAMES = { en: 'English', ceb: 'Cebuano', tl: 'Tagalog' };
  const KINDS = { verse: 'verse', chorus: 'chorus', other: 'other' };
  const MAX_ROWS = 30000;

  // English numbers look like E001; Cebuano numbers like 1, 25 or 25a. "E7" and "007" are written the usual way.
  function hymnNumber(text, language) {
    const t = String(text).trim();
    if (language === 'en') { const m = /^e-?0*(\d{1,4})$/i.exec(t); return m && +m[1] ? 'E' + m[1].padStart(3, '0') : null; }
    const m = /^0*(\d{1,4})([a-z]?)$/i.exec(t);
    return m && +m[1] ? m[1] + m[2].toLowerCase() : null;
  }
  const whole = text => /^\s*[1-9]\d{0,3}(\.0+)?\s*$/.test(text) ? Number(text) : 0;

  // Sheet rows → [{ row, values[10] }] in the order of COLUMNS.
  function table(rows) {
    const filled = rows.filter(r => r.cells.some(x => String(x).trim()));
    if (!filled.length) throw Error('The first sheet is empty.');
    const heads = filled[0].cells.map(x => String(x).trim().toLowerCase());
    const at = COLUMNS.map(name => heads.indexOf(name.toLowerCase()));
    const missing = COLUMNS.filter((name, i) => at[i] < 0 && !OPTIONAL.has(name));
    if (missing.length) throw Error(`The first row needs these column names: ${missing.join(', ')}. Download the Excel template to see them.`);
    if (filled.length === 1) throw Error('There are no hymn rows under the column names.');
    if (filled.length > MAX_ROWS) throw Error('This file has too many rows. Split it into smaller files.');
    return filled.slice(1).map(r => ({ row: r.number, values: at.map(i => i < 0 ? '' : String(r.cells[i] ?? '')) }));
  }

  // Groups rows into hymns. A hymn with any wrong row is held back whole, so that no hymn arrives half.
  // taken: a Set of "en:E001" and "ceb:5" already available.
  function check(items, taken = new Set()) {
    const errors = new Map(), hymns = new Map(), held = new Set();
    let previous = null;
    const wrong = (item, message) => errors.set(item, [...(errors.get(item) || []), message]);
    for (const item of items) {
      const v = item.values, language = LANGUAGES[v[LANGUAGE].trim().toLowerCase()];
      const number = language ? hymnNumber(v[NUMBER], language) : null;
      if (!language) wrong(item, 'Language must be English, Tagalog or Cebuano.');
      else if (!number) wrong(item, language === 'en' ? 'Hymn Number must look like E001.' : 'Hymn Number must be a number such as 25.');
      // It may be a lost line of the hymn above it, so that one waits too.
      if (!number) { if (previous) held.add(previous); continue; }
      const key = language + ':' + number, title = v[TITLE].trim();
      let hymn = hymns.get(key);
      if (!hymn) hymns.set(key, hymn = { key, language, number, title, author: '', composer: '', category: '', parts: [], line: 0, first: item });
      else if (previous !== key) wrong(item, `Hymn Number ${number} is used twice: it also starts at row ${hymn.first.row}.`);
      previous = key;
      if (title && !hymn.title) hymn.title = title;
      if (title && title !== hymn.title) wrong(item, `Hymn ${number} has two different titles. Is the number used twice?`);
      if (title.length > 200) wrong(item, 'The title is longer than 200 letters.');
      for (const [field, column] of [['author', AUTHOR], ['composer', COMPOSER], ['category', CATEGORY]]) hymn[field] ||= v[column].trim().slice(0, 120);
      const kind = KINDS[v[TYPE].trim().toLowerCase()], part = whole(v[PART]) || (kind === 'chorus' && !v[PART].trim() ? 1 : 0), line = whole(v[LINE]);
      if (!kind) wrong(item, 'Part Type must be Verse or Chorus.');
      if (!part) wrong(item, 'Part Number must be 1, 2, 3 and so on.');
      if (!line) wrong(item, 'Line Number must be 1, 2, 3 and so on.');
      if (v[WORDS].length > 1000) wrong(item, 'This lyric line is longer than 1,000 letters.');
      if (!kind || !part || !line) continue;
      // Line 1 starts a part, so a chorus can be sung twice in a row. Other lines must follow in order.
      const last = hymn.parts[hymn.parts.length - 1], same = last && last.kind === kind && last.part === part;
      if (line === 1) hymn.parts.push({ kind, part, lines: [v[WORDS]], at: item });
      else if (same && line === hymn.line + 1) last.lines.push(v[WORDS]);
      else wrong(item, `Line Number ${line} is out of order. ${same ? `Line ${hymn.line + 1} was expected.` : 'A new part starts at line 1.'}`);
      hymn.line = line;
    }
    const ready = [], skipped = [];
    for (const hymn of hymns.values()) {
      if (!hymn.title) wrong(hymn.first, `Hymn ${hymn.number} needs a Title.`);
      for (const part of hymn.parts) if (!part.lines.some(x => x.trim())) wrong(part.at, 'This verse or chorus has no words.');
      if (hymn.parts.length > 200 || hymn.parts.reduce((n, p) => n + p.lines.join('\n').length, 0) > 49000) wrong(hymn.first, `Hymn ${hymn.number} is too long.`);
    }
    const bad = new Set([...errors.keys()].map(item => { const l = LANGUAGES[item.values[LANGUAGE].trim().toLowerCase()]; return l && l + ':' + hymnNumber(item.values[NUMBER], l); }));
    for (const hymn of hymns.values()) {
      if (bad.has(hymn.key) || held.has(hymn.key) || !hymn.parts.length) continue;
      if (taken.has(hymn.key)) { skipped.push({ number: hymn.number, language: hymn.language, title: hymn.title }); continue; }
      let other = 0;
      ready.push(Object.freeze({ language: hymn.language, number: hymn.number, title: hymn.title, author: hymn.author, composer: hymn.composer, category: hymn.category,
        parts: Object.freeze(hymn.parts.map(p => Object.freeze({ kind: p.kind, text: p.lines.join('\n'),
          label: p.kind === 'chorus' ? 'Chorus' : p.kind === 'verse' ? 'Verse ' + p.part : 'Part ' + (++other) }))) }));
    }
    return { ready, skipped, errors: items.filter(x => errors.has(x)).map(item => ({ item, messages: errors.get(item) })) };
  }

  // Hymns → sheet rows, one lyric line each, in the order they are sung.
  // hymns: [{ language, number, title, author, composer, category, parts: [{ kind, label, text }] }]
  function rows(hymns) {
    const out = [COLUMNS];
    for (const h of hymns) {
      let verse = 0, other = 0;
      for (const p of h.parts) {
        const given = Number(/\d+/.exec(p.label || '')?.[0]) || 0;
        const [type, part] = p.kind === 'chorus' ? ['Chorus', 1] : p.kind === 'verse' ? ['Verse', verse = given || verse + 1] : ['Other', ++other];
        p.text.split('\n').forEach((words, i) => out.push([h.number, h.title, NAMES[h.language], h.author || '', h.composer || '', h.category || '', type, part, i + 1, words]));
      }
    }
    return out;
  }

  const HELP = [['How to fill in the Hymns sheet: one row for each lyric line, in the order it is sung.'],
    ['Hymn Number: English like E001, Tagalog and Cebuano like 25. When a number or title is already in the app, you are asked what to do.'],
    ['Language: English, Tagalog or Cebuano. Title: the same on every row of a hymn. Author, Composer and Category are optional.'],
    ['Part Type: Verse or Chorus. Part Number: verse 1, verse 2 and so on; a chorus is 1.'],
    ['Line Number: starts again at 1 for every part. To sing the chorus again, write its lines again.'],
    ['Lyrics Line: the words of one line, exactly as they should show. Delete the example hymns before you import.']];
  function sample() {
    const hymn = (language, number, title, words) => ({ language, number, title, author: '', composer: '', category: 'Praise',
      parts: [['verse', 'Verse 1', words + ' verse one, line one\n' + words + ' verse one, line two'], ['chorus', 'Chorus', words + ' chorus line'], ['verse', 'Verse 2', words + ' verse two, line one'], ['chorus', 'Chorus', words + ' chorus line']]
        .map(([kind, label, text]) => ({ kind, label, text })) });
    return rows([hymn('en', 'E901', 'Example English Hymn', 'Example'), hymn('ceb', '901', 'Pananglitan nga Awit', 'Pananglitan')]);
  }
  const sheets = (table, help) => [{ name: 'Hymns', widths: [14, 30, 12, 18, 18, 14, 11, 12, 12, 60], rows: table, choices: { C: ['English', 'Tagalog', 'Cebuano'], G: ['Verse', 'Chorus', 'Other'] } },
    ...(help ? [{ name: 'Instructions', widths: [100], rows: help }] : [])];

  // Comma (or semicolon, or tab) separated text → the same rows as an Excel sheet.
  function csv(text) {
    const clean = String(text).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'), first = clean.split('\n', 1)[0];
    const mark = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0], out = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i <= clean.length; i++) {
      const c = clean[i];
      if (quoted) { if (c === undefined) break; if (c !== '"') cell += c; else if (clean[i + 1] === '"') { cell += c; i++; } else quoted = false; }
      else if (c === '"' && !cell) quoted = true;
      else if (c === mark) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === undefined) { row.push(cell); out.push({ number: out.length + 1, cells: row }); row = []; cell = ''; }
      else cell += c;
    }
    if (quoted) throw Error('A quotation mark in this CSV file is not closed.');
    return out;
  }

  // ---------- the button and its popup ----------
  // Returns the element to place next to the search box. ctx: { say(text) }
  function mount(host, { say }) {
    const doc = host.ownerDocument;
    const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const button = (text, action) => { const b = el('button', 'btn', text); b.type = 'button'; b.onclick = action; return b; };
    const vault = FOTHymnVault;
    const root = el('span', 'fot-hymn-sheet');
    const dialog = el('dialog', 'fot-sheet-dialog'); dialog.setAttribute('aria-labelledby', 'fot-sheet-title');
    const head = el('div', 'fot-sheet-head'), title = el('h2', '', 'Import / Export'); title.id = 'fot-sheet-title';
    const bar = el('div', 'fot-sheet-menu'), area = el('div', 'fot-sheet-area');
    const input = el('input'); input.type = 'file'; input.accept = '.xlsx,.csv,.txt,.json'; input.hidden = true; input.setAttribute('aria-label', 'Choose a hymn file');
    const office = async () => { await loadLater(['office']); return FOTOffice; };
    const tell = text => { say(text); note.textContent = text; };
    const note = el('p', 'fot-sheet-note'); note.setAttribute('role', 'status');
    const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

    function download(name, parts, type) {
      const url = URL.createObjectURL(new Blob(parts, { type })), a = el('a');
      a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    const save = async (name, table, help) => download(name, [await (await office()).workbook(sheets(table, help))], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    const english = () => (typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : []).map(h => ({ language: 'en', number: h.number, title: h.title, author: h.author, composer: h.composer, category: h.category,
      parts: FOTContent.hymnParts(h).map(p => ({ kind: p.kind, text: p.text })) }));
    const cebuano = () => vault.records().map(r => ({ language: 'ceb', author: r.author, composer: r.composer, category: r.category, ...FOTContent.privateHymn(r) }));
    const mine = () => FOTMyHymns.all();

    // found: { ready, errors } of a sheet, or { ready } of a text or JSON file. Nothing is saved before Import is pressed.
    function review({ ready, errors = [] }, fileName, items) {
      const choices = new Map(), books = FOTMyHymns.official(), known = new Map(), seen = new Map();
      for (const h of ready) {
        const like = FOTMyHymns.alike(h, books), twin = seen.get(h.title.toLowerCase());
        if (like.length) known.set(h, like[0]); else if (twin) known.set(h, { hymn: twin, by: 'title', file: true });
        seen.set(h.title.toLowerCase(), h);
      }
      const summary = el('p', 'fot-sheet-count'), add = button('', importNow);
      const chosen = () => ready.filter(h => !known.has(h) || choices.get(h) !== 'skip');
      function total() {
        const n = chosen().length;
        summary.textContent = `${fileName}: ${count(n, 'hymn')} ready to import · ${ready.length - n} skipped · ${count(errors.length, 'row')} with errors`;
        add.textContent = `Import ${count(n, 'hymn')}`; add.disabled = !n;
      }
      area.replaceChildren(el('h3', '', 'Import preview'), summary);
      if (known.size) {
        const ask = (label, own, action) => { const s = el('select'); s.setAttribute('aria-label', label); s.append(new Option('Skip', 'skip'), ...(own ? [new Option('Replace mine', 'replace')] : []), new Option('Keep both', 'both')); s.onchange = () => action(s.value); return s; };
        const list = el('ul', 'fot-sheet-same'), boxes = [];
        for (const [h, { hymn: old, mine: own, by, file }] of [...known].slice(0, 100)) {
          choices.set(h, 'skip');
          const line = el('li'), box = ask(`What to do with ${h.title}`, own, v => { choices.set(h, v); total(); });
          boxes.push([h, box, own]);
          line.append(el('span', '', `${[h.number, h.title].filter(Boolean).join(' · ')}: same ${by} as ${[old.number, old.title].filter(Boolean).join(' · ')} (${file ? 'in this file' : own ? 'My Hymnal' : 'official hymnal'})`), box); list.append(line);
        }
        for (const h of [...known.keys()].slice(100)) choices.set(h, 'skip');
        const all = ask('What to do with all of them', true, v => { for (const h of known.keys()) choices.set(h, v === 'replace' && !known.get(h).mine ? 'skip' : v); for (const [h, box] of boxes) box.value = choices.get(h); total(); });
        const line = el('label', 'fot-sheet-row'); line.append(el('span', '', 'For all of them:'), all);
        area.append(el('p', 'fot-sheet-bad', `${count(known.size, 'hymn')} already in the app. An official hymn is never replaced.`), line, list);
      }
      if (ready.length) area.append(...ready.slice(0, 30).map(h => {
        const d = el('details'), words = el('div', 'fot-sheet-words'); words.translate = false;
        for (const p of h.parts) words.append(el('b', '', p.label || p.name || (p.kind === 'chorus' ? 'Chorus' : p.kind === 'verse' ? 'Verse' : '')), el('p', '', p.text));
        d.append(el('summary', '', `${[h.number, h.title].filter(Boolean).join(' · ')} (${NAMES[h.language]})`), words); return d;
      }), ...(ready.length > 30 ? [el('p', '', `… and ${ready.length - 30} more.`)] : []));
      const fields = [];
      if (errors.length) {
        area.append(el('p', 'fot-sheet-bad', 'Correct the rows below and press Check again, or fix the file and import it again. A hymn with a wrong row is not imported.'));
        for (const { item, messages } of errors.slice(0, 25)) {
          const set = el('fieldset'); set.append(el('legend', '', `Row ${item.row}`), el('p', 'fot-sheet-bad', messages.join(' ')));
          COLUMNS.forEach((name, i) => {
            const label = el('label', '', name), box = el('input'); box.value = item.values[i]; box.autocomplete = 'off'; box.setAttribute('aria-label', `Row ${item.row} ${name}`);
            label.append(box); set.append(label); fields.push([item, i, box]);
          });
          area.append(set);
        }
        if (errors.length > 25) area.append(el('p', '', `Only the first 25 of ${errors.length} rows are shown.`));
      }
      const actions = el('div', 'fot-sheet-row');
      if (errors.length) actions.append(button('Check again', () => { for (const [item, i, box] of fields) if (box.value !== item.values[i].replace(/\n/g, '')) item.values[i] = box.value; review(check(items), fileName, items); }));
      async function importNow() {
        const list = chosen(); add.disabled = true;
        try {
          await FOTMyHymns.saveAll(list.map(h => ({ ...h, parts: h.parts.map(({ kind, text, name, label }) => ({ kind, text, ...(kind === 'other' ? { name: name || label } : {}) })), id: choices.get(h) === 'replace' ? known.get(h).hymn.id : undefined })));
          dialog.close();
          tell(`Imported ${count(list.length, 'hymn')} into My Hymnal; skipped ${ready.length - list.length}; ${count(errors.length, 'row')} with errors. They stay until you delete them.`);
        } catch (error) { add.disabled = false; tell('Import failed: ' + error.message); }
      }
      actions.append(add, button('Cancel', () => { area.replaceChildren(); tell('Import cancelled. Nothing was added.'); }));
      total(); area.append(actions);
    }
    input.onchange = async () => {
      const file = input.files[0]; input.value = '';
      if (!file) return;
      tell('Reading ' + file.name + '…');
      try {
        const kind = file.name.split('.').pop().toLowerCase();
        if (file.size > 10 * 1024 * 1024) throw Error('This file is larger than 10 MB.');
        if (kind === 'xlsx' || kind === 'csv') { const items = table(kind === 'csv' ? csv(await file.text()) : await (await office()).readSheet(file)); review(check(items), file.name, items); }
        else {
          await loadLater(['hymnEditor']);
          const found = kind === 'json' ? FOTHymnEditor.importJSON(await file.text()) : FOTHymnEditor.readMany(await file.text()).map(FOTHymnEditor.normalize);
          if (!found.length) throw Error('No hymns were found in this file.');
          review({ ready: found }, file.name);
        }
        tell('Check the import preview, then confirm.');
      } catch (error) { area.replaceChildren(); tell('Import failed: ' + error.message); }
    };

    function exportChoices() {
      const which = el('select'); which.setAttribute('aria-label', 'Hymns to export');
      const has = cebuano().length > 0, own = mine().length;
      which.append(new Option('English hymns', 'en'), new Option(has ? 'Cebuano hymns (private)' : 'Cebuano hymns (not activated)', 'ceb'), new Option(`My Hymnal (${own})`, 'mine'), new Option('All available hymns', 'all'));
      which.options[1].disabled = !has; which.options[2].disabled = !own;
      area.replaceChildren(el('h3', '', 'Export to Excel'), which, button('Export', async () => {
        const choice = which.value, secret = choice === 'ceb' || choice === 'all' ? cebuano() : [];
        // Asked every time: the file is readable by anyone who gets it.
        if (secret.length && !confirm(`The Excel file is NOT encrypted. Anyone who opens it can read all ${secret.length} private Cebuano hymns.\n\nExport them anyway?`)) return tell('Export cancelled. No file was made.');
        const list = [...(choice === 'en' || choice === 'all' ? english() : []), ...secret, ...(choice === 'mine' || choice === 'all' ? mine() : [])];
        try {
          await save(secret.length ? (choice === 'ceb' ? 'fot-hymns-cebuano-PRIVATE.xlsx' : 'fot-hymns-all-PRIVATE.xlsx') : choice === 'mine' ? 'fot-my-hymnal.xlsx' : 'fot-hymns-english.xlsx', rows(list));
          area.replaceChildren(); tell(`Exported ${list.length} hymns to your downloads.`);
        } catch (error) { tell('Export failed: ' + error.message); }
      }), button('Cancel', () => area.replaceChildren()));
    }

    const copy = button('Save a Copy of My Hymnal (.json)', () => { download('fot-my-hymnal.json', [FOTMyHymns.backup()], 'application/json'); tell(`A copy of ${count(mine().length, 'hymn')} is in your downloads. Import it on another device, or here if this browser is cleared.`); });
    bar.append(
      button('Import Hymns from a File (Excel, CSV, TXT, JSON)', () => input.click()),
      button('Download Excel Template (.xlsx)', async () => { try { await save('fot-hymn-template.xlsx', sample(), HELP); tell('Template saved to your downloads.'); } catch (error) { tell(error.message); } }),
      button('Export Hymns to Excel (.xlsx)', exportChoices), copy);
    // Closing the popup drops a waiting preview, so no hymn words stay behind it.
    const reset = () => { area.replaceChildren(); note.textContent = ''; copy.disabled = !mine().length; };
    const close = button('×', () => dialog.close()); close.className = 'fot-sheet-close'; close.setAttribute('aria-label', 'Close Import / Export');
    head.append(title, close);
    dialog.append(head, el('p', 'hint', 'For many hymns at once. To add one hymn, use Add Hymn and paste its words. In a text file, put a line of --- between hymns.'), bar, input, area, note);
    dialog.addEventListener('close', reset);
    const open = button('Import / Export', () => { reset(); dialog.showModal(); }); open.setAttribute('aria-haspopup', 'dialog');
    root.append(open, dialog);
    return root;
  }
  return Object.freeze({ COLUMNS, hymnNumber, table, check, rows, sample, csv, mount });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnSheet;
