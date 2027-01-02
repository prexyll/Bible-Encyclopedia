// Many songs at once: import from Excel, CSV, text or JSON with a check before adding, and export. One "Import / Export"
// button and popup, used by Hymnal and Presentation. One song needs none of this: Add Song takes pasted words.
// Imported songs are saved in My Songs (js/fot-my-songs.js), in any language. The Excel reader and writer
// (js/fot-office.js) is loaded only when it is used.
const FOTHymnSheet = (() => {
  const songs = typeof FOTMySongs !== 'undefined' ? FOTMySongs : require('./fot-my-songs.js');
  const COLUMNS = ['Song Number', 'Title', 'Language', 'Author', 'Composer', 'Category', 'Part Type', 'Part Number', 'Line Number', 'Lyrics Line'];
  const ALSO = { 'Song Number': ['hymn number', 'number'] }, OPTIONAL = new Set(['Song Number', 'Language', 'Author', 'Composer', 'Category', 'Part Number']);
  const [NUMBER, TITLE, LANGUAGE, AUTHOR, COMPOSER, CATEGORY, TYPE, PART, LINE, WORDS] = COLUMNS.map((x, i) => i);
  const MAX_ROWS = 30000;

  // A number is optional. "e7" and "007" are written the way the hymnals write them; any other number stays as typed.
  function songNumber(text) {
    const t = String(text).trim(), e = /^e-?0*(\d{1,4})$/i.exec(t), n = /^0*(\d{1,4})([a-z]?)$/i.exec(t);
    return e && +e[1] ? 'E' + e[1].padStart(3, '0') : n && +n[1] ? n[1] + n[2].toLowerCase() : t.slice(0, 24);
  }
  const whole = text => /^\s*[1-9]\d{0,3}(\.0+)?\s*$/.test(text) ? Number(text) : 0;

  // Sheet rows → [{ row, values[10] }] in the order of COLUMNS.
  function table(rows) {
    const filled = rows.filter(r => r.cells.some(x => String(x).trim()));
    if (!filled.length) throw Error('The first sheet is empty.');
    const heads = filled[0].cells.map(x => String(x).trim().toLowerCase());
    const at = COLUMNS.map(name => [name.toLowerCase(), ...(ALSO[name] || [])].map(x => heads.indexOf(x)).find(i => i >= 0) ?? -1);
    const missing = COLUMNS.filter((name, i) => at[i] < 0 && !OPTIONAL.has(name));
    if (missing.length) throw Error(`The first row needs these column names: ${missing.join(', ')}. Download the Excel template to see them.`);
    if (filled.length === 1) throw Error('There are no song rows under the column names.');
    if (filled.length > MAX_ROWS) throw Error('This file has too many rows. Split it into smaller files.');
    return filled.slice(1).map(r => ({ row: r.number, values: at.map(i => i < 0 ? '' : String(r.cells[i] ?? '')) }));
  }

  // Groups rows into songs. A song with any wrong row is held back whole, so that no song arrives half.
  // A row without number and title belongs to the song above it. Without a number, the title tells songs apart.
  function check(items) {
    const errors = new Map(), list = new Map(), held = new Set();
    let song = null;
    const wrong = (item, message) => { errors.set(item, [...(errors.get(item) || []), message]); if (song) held.add(song); };
    for (const item of items) {
      const v = item.values, number = songNumber(v[NUMBER]), title = v[TITLE].trim();
      const spoken = v[LANGUAGE].trim() ? songs.language(v[LANGUAGE]) : null;
      if (number || title) {
        const same = song && (number ? song.number === number : song.title === title) && (!spoken || (spoken.code === song.language && spoken.name === song.languageName));
        if (!same) {
          const language = spoken || { code: 'und', name: '' }, key = [language.code, language.name, number ? '#' + number : title].join(':'), before = list.get(key);
          if (before) { song = before; wrong(item, `${number ? `Song Number ${number}` : `“${title}”`} is used twice: it also starts at row ${before.first.row}.`); }
          else list.set(key, song = { key, language: language.code, languageName: language.name, number, title, author: '', composer: '', category: '', parts: [], line: 0, first: item });
        }
      }
      if (!song) { wrong(item, 'Write a Title.'); continue; }
      if (title && !song.title) song.title = title;
      if (title && title !== song.title) wrong(item, `Song ${number} has two different titles. Is the number used twice?`);
      if (title.length > 200) wrong(item, 'The title is longer than 200 letters.');
      for (const [field, column] of [['author', AUTHOR], ['composer', COMPOSER], ['category', CATEGORY]]) song[field] ||= v[column].trim().slice(0, 120);
      // Verse, Chorus, Refrain, Bridge, Ending; any other word is the name of a section of its own.
      const typed = v[TYPE].trim(), known = Object.keys(songs.SECTIONS).find(k => k === typed.toLowerCase()), kind = typed && (known || 'other'), name = kind === 'other' && !known ? typed : '';
      const part = whole(v[PART]) || (kind !== 'verse' && !v[PART].trim() ? 1 : 0), line = whole(v[LINE]);
      if (!kind) wrong(item, 'Part Type must be Verse, Chorus, Refrain, Bridge, Ending or the name of a section.');
      if (typed.length > 40) wrong(item, 'This Part Type is longer than 40 letters.');
      if (kind && !part) wrong(item, 'Part Number must be 1, 2, 3 and so on.');
      if (!line) wrong(item, 'Line Number must be 1, 2, 3 and so on.');
      if (v[WORDS].length > 1000) wrong(item, 'This lyric line is longer than 1,000 letters.');
      if (!kind || !part || !line) continue;
      // Line 1 starts a part, so a chorus can be sung twice in a row. Other lines must follow in order.
      const last = song.parts[song.parts.length - 1], same = last && last.kind === kind && last.name === name && last.part === part;
      if (line === 1) song.parts.push({ kind, name, part, lines: [v[WORDS]], at: item });
      else if (same && line === song.line + 1) last.lines.push(v[WORDS]);
      else wrong(item, `Line Number ${line} is out of order. ${same ? `Line ${song.line + 1} was expected.` : 'A new part starts at line 1.'}`);
      song.line = line;
    }
    for (song of list.values()) {
      if (!song.title) wrong(song.first, `Song ${song.number} needs a Title.`);
      for (const part of song.parts) if (!part.lines.some(x => x.trim())) wrong(part.at, 'This section has no words.');
      if (song.parts.length > 200 || song.parts.reduce((n, p) => n + p.lines.join('\n').length, 0) > 49000) wrong(song.first, `“${song.title}” is too long.`);
    }
    const ready = [...list.values()].filter(s => !held.has(s) && s.parts.length).map(s => Object.freeze({ language: s.language, ...(s.language === 'und' && s.languageName ? { languageName: s.languageName } : {}), number: s.number, title: s.title, author: s.author, composer: s.composer, category: s.category,
      parts: Object.freeze(songs.named(s.parts.map(p => ({ kind: p.kind, text: p.lines.join('\n'), ...(p.name ? { name: p.name } : {}) }))).map(Object.freeze)) }));
    return { ready, errors: items.filter(x => errors.has(x)).map(item => ({ item, messages: errors.get(item) })) };
  }

  // Songs → sheet rows, one lyric line each, in the order they are sung.
  // list: [{ language, languageName, number, title, author, composer, category, parts: [{ kind, name, label, text }] }]
  function rows(list) {
    const out = [COLUMNS];
    for (const h of list) {
      const counts = {};
      let verse = 0;
      for (const p of h.parts) {
        // The Cebuano hymnal labels its parts itself ("Stanza 2", "Part 1"); only a song of My Songs has named sections.
        const given = Number(/\d+/.exec(p.label || '')?.[0]) || 0, type = p.kind === 'other' ? p.name || 'Other' : songs.SECTIONS[p.kind];
        const part = p.kind === 'verse' ? verse = given || verse + 1 : p.kind === 'other' ? counts[type] = (counts[type] || 0) + 1 : 1;
        p.text.split('\n').forEach((words, i) => out.push([h.number || '', h.title, songs.languageOf(h), h.author || '', h.composer || '', h.category || '', type, part, i + 1, words]));
      }
    }
    return out;
  }

  const HELP = [['How to fill in the Songs sheet: one row for each lyric line, in the order it is sung.'],
    ['Song Number: optional. Title: the same on every row of a song. When a number or title is already in the app, you are asked what to do.'],
    ['Language: any language, for example English, Tagalog, Ilocano or Spanish. Author, Composer and Category are optional.'],
    ['Part Type: Verse, Chorus, Refrain, Bridge or Ending. Any other word becomes a section with that name. Part Number: verse 1, verse 2 and so on; other sections can be left empty.'],
    ['Line Number: starts again at 1 for every part. To sing the chorus again, write its lines again.'],
    ['Lyrics Line: the words of one line, exactly as they should show. Delete the example songs before you import.']];
  function sample() {
    const song = (language, number, title, words) => ({ language, number, title, author: '', composer: '', category: 'Praise',
      parts: [['verse', words + ' verse one, line one\n' + words + ' verse one, line two'], ['chorus', words + ' chorus line'], ['verse', words + ' verse two, line one'], ['bridge', words + ' bridge line'], ['chorus', words + ' chorus line']]
        .map(([kind, text]) => ({ kind, text })) });
    return rows([song('en', '901', 'Example English Song', 'Example'), song('ilo', '', 'Example Ilocano Song', 'Example')]);
  }
  const sheets = (table, help) => [{ name: 'Songs', widths: [14, 30, 16, 18, 18, 14, 12, 12, 12, 60], rows: table, choices: { G: ['Verse', 'Chorus', 'Refrain', 'Bridge', 'Ending'] } },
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
    const input = el('input'); input.type = 'file'; input.accept = '.xlsx,.csv,.txt,.json'; input.hidden = true; input.setAttribute('aria-label', 'Choose a song file');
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
    const mine = () => FOTMySongs.all();

    // found: { ready, errors } of a sheet, or { ready } of a text or JSON file. Nothing is saved before Import is pressed.
    function review({ ready, errors = [] }, fileName, items) {
      const choices = new Map(), books = FOTMySongs.official(), known = new Map(), seen = new Map();
      for (const h of ready) {
        const like = FOTMySongs.alike(h, books), twin = seen.get(h.title.toLowerCase());
        if (like.length) known.set(h, like[0]); else if (twin) known.set(h, { hymn: twin, by: 'title', file: true });
        seen.set(h.title.toLowerCase(), h);
      }
      const summary = el('p', 'fot-sheet-count'), add = button('', importNow);
      const chosen = () => ready.filter(h => !known.has(h) || choices.get(h) !== 'skip');
      function total() {
        const n = chosen().length;
        summary.textContent = `${fileName}: ${count(n, 'song')} ready to import · ${ready.length - n} skipped · ${count(errors.length, 'row')} with errors`;
        add.textContent = `Import ${count(n, 'song')}`; add.disabled = !n;
      }
      area.replaceChildren(el('h3', '', 'Import preview'), summary);
      if (known.size) {
        const ask = (label, own, action) => { const s = el('select'); s.setAttribute('aria-label', label); s.append(new Option('Skip', 'skip'), ...(own ? [new Option('Replace mine', 'replace')] : []), new Option('Keep both', 'both')); s.onchange = () => action(s.value); return s; };
        const list = el('ul', 'fot-sheet-same'), boxes = [];
        for (const [h, { hymn: old, mine: own, by, file }] of [...known].slice(0, 100)) {
          choices.set(h, 'skip');
          const line = el('li'), box = ask(`What to do with ${h.title}`, own, v => { choices.set(h, v); total(); });
          boxes.push([h, box, own]);
          line.append(el('span', '', `${[h.number, h.title].filter(Boolean).join(' · ')}: same ${by} as ${[old.number, old.title].filter(Boolean).join(' · ')} (${file ? 'in this file' : own ? 'My Songs' : 'official hymnal'})`), box); list.append(line);
        }
        for (const h of [...known.keys()].slice(100)) choices.set(h, 'skip');
        const all = ask('What to do with all of them', true, v => { for (const h of known.keys()) choices.set(h, v === 'replace' && !known.get(h).mine ? 'skip' : v); for (const [h, box] of boxes) box.value = choices.get(h); total(); });
        const line = el('label', 'fot-sheet-row'); line.append(el('span', '', 'For all of them:'), all);
        area.append(el('p', 'fot-sheet-bad', `${count(known.size, 'song')} already in the app. An official hymn is never replaced.`), line, list);
      }
      if (ready.length) area.append(...ready.slice(0, 30).map(h => {
        const d = el('details'), words = el('div', 'fot-sheet-words'); words.translate = false;
        for (const p of songs.named(h.parts)) words.append(el('b', '', p.label), el('p', '', p.text));
        d.append(el('summary', '', `${[h.number, h.title].filter(Boolean).join(' · ')} (${songs.languageOf(h) || 'language not given'})`), words); return d;
      }), ...(ready.length > 30 ? [el('p', '', `… and ${ready.length - 30} more.`)] : []));
      const fields = [];
      if (errors.length) {
        area.append(el('p', 'fot-sheet-bad', 'Correct the rows below and press Check again, or fix the file and import it again. A song with a wrong row is not imported.'));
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
          await FOTMySongs.saveAll(list.map(h => ({ ...h, parts: h.parts.map(({ kind, text, name }) => ({ kind, text, name })), id: choices.get(h) === 'replace' ? known.get(h).hymn.id : undefined })));
          dialog.close();
          tell(`Imported ${count(list.length, 'song')} into My Songs; skipped ${ready.length - list.length}; ${count(errors.length, 'row')} with errors. They stay until you delete them.`);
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
          if (!found.length) throw Error('No songs were found in this file.');
          review({ ready: found }, file.name);
        }
        tell('Check the import preview, then confirm.');
      } catch (error) { area.replaceChildren(); tell('Import failed: ' + error.message); }
    };

    function exportChoices() {
      const which = el('select'); which.setAttribute('aria-label', 'Hymns to export');
      const has = cebuano().length > 0, own = mine().length;
      which.append(new Option('English hymns', 'en'), new Option(has ? 'Cebuano hymns (private)' : 'Cebuano hymns (not activated)', 'ceb'), new Option(`My Songs (${own})`, 'mine'), new Option('All available hymns', 'all'));
      which.options[1].disabled = !has; which.options[2].disabled = !own;
      area.replaceChildren(el('h3', '', 'Export to Excel'), which, button('Export', async () => {
        const choice = which.value, secret = choice === 'ceb' || choice === 'all' ? cebuano() : [];
        // Asked every time: the file is readable by anyone who gets it.
        if (secret.length && !confirm(`The Excel file is NOT encrypted. Anyone who opens it can read all ${secret.length} private Cebuano hymns.\n\nExport them anyway?`)) return tell('Export cancelled. No file was made.');
        const list = [...(choice === 'en' || choice === 'all' ? english() : []), ...secret, ...(choice === 'mine' || choice === 'all' ? mine() : [])];
        try {
          await save(secret.length ? (choice === 'ceb' ? 'fot-hymns-cebuano-PRIVATE.xlsx' : 'fot-hymns-all-PRIVATE.xlsx') : choice === 'mine' ? 'fot-my-songs.xlsx' : 'fot-hymns-english.xlsx', rows(list));
          area.replaceChildren(); tell(`Exported ${list.length} hymns to your downloads.`);
        } catch (error) { tell('Export failed: ' + error.message); }
      }), button('Cancel', () => area.replaceChildren()));
    }

    const copy = button('Save a Copy of My Songs (.json)', () => { download('fot-my-songs.json', [FOTMySongs.backup()], 'application/json'); tell(`A copy of ${count(mine().length, 'song')} is in your downloads. Import it on another device, or here if this browser is cleared.`); });
    bar.append(
      button('Import Songs from a File (Excel, CSV, TXT, JSON)', () => input.click()),
      button('Download Excel Template (.xlsx)', async () => { try { await save('fot-song-template.xlsx', sample(), HELP); tell('Template saved to your downloads.'); } catch (error) { tell(error.message); } }),
      button('Export Hymns to Excel (.xlsx)', exportChoices), copy);
    // Closing the popup drops a waiting preview, so no hymn words stay behind it.
    const reset = () => { area.replaceChildren(); note.textContent = ''; copy.disabled = !mine().length; };
    const close = button('×', () => dialog.close()); close.className = 'fot-sheet-close'; close.setAttribute('aria-label', 'Close Import / Export');
    head.append(title, close);
    dialog.append(head, el('p', 'hint', 'For many songs at once, in any language. To add one song, use Add Song and paste its words. In a text file, put a line of --- between songs.'), bar, input, area, note);
    dialog.addEventListener('close', reset);
    const open = button('Import / Export', () => { reset(); dialog.showModal(); }); open.setAttribute('aria-haspopup', 'dialog');
    root.append(open, dialog);
    return root;
  }
  return Object.freeze({ COLUMNS, songNumber, table, check, rows, sample, csv, mount });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnSheet;
