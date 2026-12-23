// Hymns in Excel: template, import with a check before adding, and export. One "Excel Tools" button and popup,
// used by Hymnal and Presentation.
// Imported hymns go to FOTHymnVault: memory only, cleared by Lock or by closing the app. The Excel reader and writer
// (js/fot-office.js) is loaded only when one of these buttons is used.
const FOTHymnSheet = (() => {
  const COLUMNS = ['Hymn Number', 'Title', 'Language', 'Author', 'Composer', 'Category', 'Part Type', 'Part Number', 'Line Number', 'Lyrics Line'];
  const OPTIONAL = new Set(['Author', 'Composer', 'Category']);
  const [NUMBER, TITLE, LANGUAGE, AUTHOR, COMPOSER, CATEGORY, TYPE, PART, LINE, WORDS] = COLUMNS.map((x, i) => i);
  const LANGUAGES = { english: 'en', en: 'en', cebuano: 'ceb', 'cebuano / bisaya': 'ceb', bisaya: 'ceb', ceb: 'ceb' };
  const NAMES = { en: 'English', ceb: 'Cebuano' };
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
      if (!language) wrong(item, 'Language must be English or Cebuano.');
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
    ['Hymn Number: English like E001, Cebuano like 25. A number already in the app is skipped, never replaced.'],
    ['Language: English or Cebuano. Title: the same on every row of a hymn. Author, Composer and Category are optional.'],
    ['Part Type: Verse or Chorus. Part Number: verse 1, verse 2 and so on; a chorus is 1.'],
    ['Line Number: starts again at 1 for every part. To sing the chorus again, write its lines again.'],
    ['Lyrics Line: the words of one line, exactly as they should show. Delete the example hymns before you import.']];
  function sample() {
    const hymn = (language, number, title, words) => ({ language, number, title, author: '', composer: '', category: 'Praise',
      parts: [['verse', 'Verse 1', words + ' verse one, line one\n' + words + ' verse one, line two'], ['chorus', 'Chorus', words + ' chorus line'], ['verse', 'Verse 2', words + ' verse two, line one'], ['chorus', 'Chorus', words + ' chorus line']]
        .map(([kind, label, text]) => ({ kind, label, text })) });
    return rows([hymn('en', 'E901', 'Example English Hymn', 'Example'), hymn('ceb', '901', 'Pananglitan nga Awit', 'Pananglitan')]);
  }
  const sheets = (table, help) => [{ name: 'Hymns', widths: [14, 30, 12, 18, 18, 14, 11, 12, 12, 60], rows: table, choices: { C: ['English', 'Cebuano'], G: ['Verse', 'Chorus', 'Other'] } },
    ...(help ? [{ name: 'Instructions', widths: [100], rows: help }] : [])];

  // ---------- the button and its popup ----------
  // Returns the element to place next to the search box. ctx: { say(text) }
  function mount(host, { say }) {
    const doc = host.ownerDocument;
    const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const button = (text, action) => { const b = el('button', 'btn', text); b.type = 'button'; b.onclick = action; return b; };
    const vault = FOTHymnVault;
    const root = el('span', 'fot-hymn-sheet');
    const dialog = el('dialog', 'fot-sheet-dialog'); dialog.setAttribute('aria-labelledby', 'fot-sheet-title');
    const head = el('div', 'fot-sheet-head'), title = el('h2', '', 'Excel Tools'); title.id = 'fot-sheet-title';
    const bar = el('div', 'fot-sheet-menu'), area = el('div', 'fot-sheet-area');
    const input = el('input'); input.type = 'file'; input.accept = '.xlsx'; input.hidden = true; input.setAttribute('aria-label', 'Choose a hymn Excel file');
    const office = async () => { await loadLater(['office']); return FOTOffice; };
    const tell = text => { say(text); note.textContent = text; };
    const note = el('p', 'fot-sheet-note'); note.setAttribute('role', 'status');

    async function save(name, table, help) {
      const bytes = await (await office()).workbook(sheets(table, help));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), a = el('a');
      a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    const english = () => [
      ...(typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : []).map(h => ({ language: 'en', number: h.number, title: h.title, author: h.author, composer: h.composer, category: h.category,
        parts: FOTContent.hymnParts(h).map(p => ({ kind: p.kind, text: p.text })) })),
      ...vault.added('en')];
    const cebuano = () => vault.records().map(r => ({ language: 'ceb', author: r.author, composer: r.composer, category: r.category, ...FOTContent.privateHymn(r) }));
    const taken = () => new Set([...english().map(h => 'en:' + h.number), ...vault.records().map(r => 'ceb:' + r.number)]);

    function review(items, fileName) {
      const { ready, skipped, errors } = check(items, taken());
      const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
      const summary = el('p', 'fot-sheet-count', `${fileName}: ${count(ready.length, 'hymn')} ready to import · ${skipped.length} skipped · ${count(errors.length, 'row')} with errors`);
      area.replaceChildren(el('h3', '', 'Import preview'), summary);
      if (ready.length) area.append(...ready.slice(0, 30).map(h => {
        const d = el('details'), words = el('div', 'fot-sheet-words'); words.translate = false;
        for (const p of h.parts) words.append(el('b', '', p.label), el('p', '', p.text));
        d.append(el('summary', '', `${h.number} · ${h.title} (${NAMES[h.language]})`), words); return d;
      }), ...(ready.length > 30 ? [el('p', '', `…and ${ready.length - 30} more.`)] : []));
      if (skipped.length) area.append(el('p', '', `Skipped, already in the app (the original is kept): ${skipped.slice(0, 20).map(h => h.number).join(', ')}${skipped.length > 20 ? '…' : ''}`));
      const fields = [];
      if (errors.length) {
        area.append(el('p', 'fot-sheet-bad', 'Correct the rows below and press Check again, or fix the file in Excel and import it again. A hymn with a wrong row is not imported.'));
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
      if (errors.length) actions.append(button('Check again', () => { for (const [item, i, box] of fields) if (box.value !== item.values[i].replace(/\n/g, '')) item.values[i] = box.value; review(items, fileName); }));
      const add = button(`Import ${count(ready.length, 'hymn')}`, () => {
        dialog.close();
        const message = `Imported ${count(ready.length, 'hymn')}; skipped ${skipped.length}; ${count(errors.length, 'row')} with errors. Kept until you close the app or press Lock.`;
        vault.add(ready);
        tell(message);
      });
      add.disabled = !ready.length;
      actions.append(add, button('Cancel', () => { area.replaceChildren(); tell('Import cancelled. Nothing was added.'); }));
      area.append(actions);
    }
    input.onchange = async () => {
      const file = input.files[0]; input.value = '';
      if (!file) return;
      tell('Reading ' + file.name + '…');
      try { review(table(await (await office()).readSheet(file)), file.name); tell('Check the import preview, then confirm.'); }
      catch (error) { area.replaceChildren(); tell('Import failed: ' + error.message); }
    };

    function exportChoices() {
      const which = el('select'); which.setAttribute('aria-label', 'Hymns to export');
      const has = cebuano().length > 0;
      which.append(new Option('English hymns', 'en'), new Option(has ? 'Imported Cebuano hymns (private)' : 'Imported Cebuano hymns (locked)', 'ceb'), new Option('All available hymns', 'all'));
      which.options[1].disabled = !has;
      area.replaceChildren(el('h3', '', 'Export to Excel'), which, button('Export', async () => {
        const choice = which.value, secret = choice === 'en' ? [] : cebuano();
        if (choice === 'ceb' && !secret.length) return tell('Unlock or import the Cebuano hymns first.');
        // Asked every time: the file is readable by anyone who gets it.
        if (secret.length && !confirm(`The Excel file is NOT encrypted. Anyone who opens it can read all ${secret.length} private Cebuano hymns.\n\nExport them anyway?`)) return tell('Export cancelled. No file was made.');
        const list = [...(choice === 'ceb' ? [] : english()), ...secret];
        try {
          await save(secret.length ? (choice === 'ceb' ? 'fot-hymns-cebuano-PRIVATE.xlsx' : 'fot-hymns-all-PRIVATE.xlsx') : 'fot-hymns-english.xlsx', rows(list));
          area.replaceChildren(); tell(`Exported ${list.length} hymns to your downloads.`);
        } catch (error) { tell('Export failed: ' + error.message); }
      }), button('Cancel', () => area.replaceChildren()));
    }

    bar.append(
      button('Download Excel Template (.xlsx)', async () => { try { await save('fot-hymn-template.xlsx', sample(), HELP); tell('Template saved to your downloads.'); } catch (error) { tell(error.message); } }),
      button('Import Hymns from Excel (.xlsx)', () => input.click()),
      button('Export Hymns to Excel (.xlsx)', exportChoices));
    // Closing the popup drops a waiting preview, so no hymn words stay behind it.
    const reset = () => { area.replaceChildren(); note.textContent = ''; };
    const close = button('×', () => dialog.close()); close.className = 'fot-sheet-close'; close.setAttribute('aria-label', 'Close Excel Tools');
    head.append(title, close);
    dialog.append(head, bar, input, area, note);
    dialog.addEventListener('close', reset);
    const open = button('Excel Tools', () => { reset(); dialog.showModal(); }); open.setAttribute('aria-haspopup', 'dialog');
    root.append(open, dialog);
    // Lock also removes any hymn words waiting in this panel.
    const stop = vault.subscribe(reason => {
      if (!root.isConnected) return stop();
      if (reason === 'user' || reason === 'leave') { if (dialog.open) dialog.close(); reset(); }
    });
    return root;
  }
  return Object.freeze({ COLUMNS, hymnNumber, table, check, rows, sample, mount });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnSheet;
