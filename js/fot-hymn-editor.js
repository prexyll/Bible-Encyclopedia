// Add and edit a song of My Songs: paste the whole song, look at how it was divided, save. Used by Hymnal and by Presentation.
const FOTHymnEditor = (() => {
  const songs = typeof FOTMySongs !== 'undefined' ? FOTMySongs : require('./fot-my-songs.js');
  const { SECTIONS } = songs;

  function normalize(record) {
    if (!record || typeof record !== 'object') throw Error('Invalid song');
    const spoken = songs.language(record.languageName || record.language), language = spoken.code;
    const title = String(record.title || '').trim();
    if (!title || title.length > 200) throw Error('Enter a song title (up to 200 characters).');
    let parts = record.parts;
    if (!parts) {
      parts = (record.verses || []).map(text => ({ kind: 'verse', text }));
      if (record.chorus) parts.push({ kind: 'chorus', text: record.chorus });
      if (!parts.length && (record.raw_body || record.body)) parts = [{ kind: 'verse', text: record.raw_body || record.body }];
    }
    if (!Array.isArray(parts) || parts.length > 200) throw Error('Invalid song sections');
    parts = parts.map(p => {
      if (!p || !Object.hasOwn(SECTIONS, p.kind) || typeof p.text !== 'string' || !p.text.trim()) throw Error('Each section needs words.');
      return Object.freeze({ kind: p.kind, text: p.text, ...(p.kind === 'other' && p.name ? { name: String(p.name).slice(0, 40) } : {}) });
    });
    if (!parts.length || parts.reduce((n, p) => n + p.text.length, 0) > 49000) throw Error('Enter the words of the song (up to 49,000 characters).');
    const word = (key, most = 300) => String(record[key] ?? '').trim().slice(0, most);
    return Object.freeze({ title, language, ...(language === 'und' && spoken.name ? { languageName: spoken.name } : {}), number: word('number', 24), author: word('author'), composer: word('composer'), ...(word('category') ? { category: word('category', 120) } : {}), copyright: word('copyright', 600), parts: Object.freeze(parts) });
  }
  function importJSON(text) {
    const data = JSON.parse(text);
    if (data?.format === 'fot-ceb-hymns') throw Error('The Cebuano hymnal is already in the app. Open it with an activation password; no file is needed.');
    const records = Array.isArray(data) ? data : Array.isArray(data?.songs) ? data.songs : Array.isArray(data?.hymns) ? data.hymns : [data];
    if (records.length > 2000) throw Error('This file has more than 2,000 songs. Divide it into smaller files.');
    return records.map(normalize);
  }
  function move(parts, from, to) {
    if (![from, to].every(i => Number.isInteger(i) && i >= 0 && i < parts.length)) throw Error('Invalid part position');
    const out = [...parts]; out.splice(to, 0, ...out.splice(from, 1)); return out;
  }

  // ---------- reading a pasted song ----------
  const VERSE = 'verse|stanza|berso|bersikulo|taludtod|estropa|verso|estrofa|strofa|strophe|couplet|vers|куплет|bait|v',
    CHORUS = 'chorus|coro|koro|korus|cho|припев|副歌|후렴', REFRAIN = 'refrain|estribilyo|estribillo|refrão|refrein|ref', BRIDGE = 'bridge|tulay|puente|ponte|pont', ENDING = 'ending|katapusan|pagtatapos|final|coda|outro|tag',
    OTHER = 'pre-?chorus|pre-?coro|intro|interlude';
  // A heading alone on its line, or followed by words after a colon: "Verse 2", "[Chorus]", "Coro (2x):", "Chorus: O come".
  const HEADING = new RegExp(`^[\\[(*]*\\s*(?:(${VERSE})\\.?\\s*(\\d{1,2})?|(${CHORUS}|${REFRAIN}|${BRIDGE}|${ENDING})\\.?\\s*\\d?|(${OTHER})\\.?\\s*\\d?)\\s*(\\((?:x\\s*\\d+|\\d+\\s*x|[^)]{1,40})\\))?\\s*[\\])*]*\\s*(?:([:.\\u2013\\u2014-]+)\\s*(.*))?$`, 'i');
  const NUMBERED = /^[[(]?(\d{1,2})[\])]?\s*(?:[.):]\s*|\s+(?=\D)|$)(.*)$/;
  const CREDIT = /^(words(?: (?:and|&) music)?|lyrics|text|author|written|titik|sinulat|composer|music|tune|musika)(?: by)?\s*[:–-]?\s+?(?=\S)(.+)$/i, CREDIT_MARK = /^(?:words|lyrics|text|author|written|titik|composer|music|tune|musika)(?: (?:and|&) music)?(?:\s+by\b|\s*:)/i;
  const RIGHTS = /^(?:©|\(c\)|copyright|public domain|used by permission|all rights)/i;
  const KIND = [[CHORUS, 'chorus'], [REFRAIN, 'refrain'], [BRIDGE, 'bridge'], [ENDING, 'ending']].map(([words, kind]) => [new RegExp(`^(?:${words})$`, 'i'), kind]);
  function heading(line) {
    const m = HEADING.exec(line);
    // Any other name alone between square brackets is a section with that name: "[Response]".
    const own = !m && /^\[\s*([^[\]]{1,40}?)\s*\]\s*:?$/.exec(line);
    if (own && !/^\d+$/.test(own[1])) return { kind: 'other', name: own[1], text: '' };
    if (!m || (m[1] && /^v$/i.test(m[1]) && !m[2])) return null;
    // "Chorus of angels": a word that is only the start of a lyric line is not a heading. After a dot or dash, neither.
    if (m[7] && !/:/.test(m[6])) return null;
    return { kind: m[1] ? 'verse' : m[3] ? KIND.find(([test]) => test.test(m[3]))[1] : 'other', name: m[4] ? m[4][0].toUpperCase() + m[4].slice(1).toLowerCase() : '', text: (m[7] || '').trim() };
  }
  function read(pasted) {
    const notes = [], hymn = { number: '', title: '', author: '', composer: '', copyright: '', parts: [], notes };
    let lines = String(pasted ?? '').replace(/\r\n?|\u2028|\u2029|\v/g, '\n').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/[\t\u00a0]/g, ' ').split('\n').map(x => x.trim());
    // Author and copyright lines leave the lyrics.
    lines = lines.filter(line => {
      if (CREDIT_MARK.test(line) && line.length < 160) {
        const m = CREDIT.exec(line.replace(/\s*:\s*/, ': ').replace(/^(\S+(?: (?:and|&) \S+)?)(?: by)?:/, '$1:')), who = (m ? m[2] : '').replace(/^by\s+/i, '').trim();
        if (who) { const key = /^(composer|music|tune|musika)/i.test(line) ? 'composer' : 'author'; hymn[key] = [hymn[key], who].filter(Boolean).join('; '); return false; }
      }
      if (RIGHTS.test(line)) { hymn.copyright = [hymn.copyright, line].filter(Boolean).join(' '); return false; }
      return true;
    });
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines.at(-1)) lines.pop();
    if (!lines.length) return hymn;

    // ----- number and title -----
    const mark = line => heading(line) || (NUMBERED.test(line) && !/^\d{1,2}\s+\d/.test(line) ? { kind: 'verse' } : null);
    const next = lines.findIndex((x, i) => i && x), after = next > 0 ? lines[next] : '';
    const named = /^(?:hymn|himno|awit|song|no|number)?\.?\s*(?:no\.?|number|#)?\s*#?\s*([a-z]{0,2}-?\d{1,4}[a-z]?)\s*(?:[.:)·–—-]+\s*|\s+|$)(.*)$/i.exec(lines[0]);
    const alone = next > 1 || next < 0 || Boolean(mark(after)); // a first line that stands by itself
    const firstBlock = lines.findIndex(x => !x), others = [];
    for (let i = firstBlock, n = 0; i >= 0 && i <= lines.length; i++) { if (lines[i] && !heading(lines[i])) n++; else if (n) { others.push(n); n = 0; } }
    const take = text => { lines.splice(0, 1); hymn.title = text; };
    // One or two lines that read like names, straight before the verse with number 1, are who wrote it: "John Newton, 1779".
    const names = from => {
      const end = lines.indexOf('', from), then = end < 0 ? '' : lines.slice(end).find(Boolean) || '', found = lines.slice(from, end < 0 ? from : end);
      return found.length && found.length < 3 && mark(then)?.kind === 'verse' && /^\D{0,12}1(?!\d)/.test(then)
        && found.every(x => x.length < 80 && !mark(x) && !/[,;:!?]$/.test(x) && /\p{Lu}/u.test(x) && x.split(/[\s,()–-]+/).every(w => w.length < 4 || !/^\p{Ll}/u.test(w))) ? found : [];
    };
    const credited = names(1).length > 0;
    if (named && !heading(lines[0]) && !(/^\d{1,2}[.)]?\s/.test(lines[0]) && !alone) && (/\d{3}|[a-z]/i.test(named[1]) || /^(hymn|himno|awit|song|no|number|#)/i.test(lines[0]) || alone)) {
      hymn.number = named[1].toUpperCase().replace(/^(\d+)([A-Z])$/, (_, n, a) => n + a.toLowerCase());
      if (named[2]) take(named[2]);
      else { lines.splice(0, 1); while (lines.length && !lines[0]) lines.shift(); if (lines.length && !mark(lines[0])) take(lines[0]); }
    } else if (!mark(lines[0])) {
      // Written straight above the first verse, a title makes that verse one line longer than the others.
      if (alone || credited || (others.length && firstBlock > 1 && firstBlock - 1 === others[0])) take(lines[0]);
      else { hymn.title = lines[0].replace(/[,;:.!?]+$/, ''); notes.push('No separate title was found, so the first line is used. Change it if it is wrong.'); }
    }
    if (hymn.title) {
      const from = Math.max(0, lines.findIndex(Boolean)), who = names(from);
      if (who.length) { lines.splice(0, from + who.length); hymn.author = [hymn.author, ...who.map(x => x.replace(/^by\s+/i, ''))].filter(Boolean).join('; '); notes.push(`“${who.join(', ')}” was taken as the author. Change it if it is wrong.`); }
    }
    hymn.title = hymn.title.replace(/^["“”'‘]+|["“”'’]+$/g, '').trim();
    if (/^(.{2,}?)\s*[([](?:no\.?|#)?\s*(\d{1,4})[)\]]$/i.test(hymn.title) && !hymn.number) { const m = /^(.{2,}?)\s*[([](?:no\.?|#)?\s*(\d{1,4})[)\]]$/i.exec(hymn.title); hymn.title = m[1]; hymn.number = m[2]; }

    // ----- verses and choruses -----
    // Some pages put an empty line after every line. Then only headings, numbers and wider gaps divide the hymn.
    const runs = lines.join('\n').split(/\n{2,}/).filter(Boolean), marked = lines.filter(x => mark(x)).length;
    const wide = runs.length > 5 && runs.filter(x => !x.includes('\n')).length >= runs.length * .8 && (marked > 1 || /\n{3,}/.test(lines.join('\n')));
    let part = null, gap = 0;
    const parts = [], start = (kind, name = '', headed = false) => parts.push(part = { kind, name, lines: [], headed });
    for (const line of lines) {
      if (!line) { gap++; continue; }
      const head = heading(line), numbered = !head && NUMBERED.exec(line);
      if (head) { start(head.kind, head.name, true); if (head.text) part.lines.push(head.text); }
      else if (numbered && (numbered[2] === '' || /^[[(]?\d{1,2}[\])]?\s*[.):]/.test(line) || gap || !part)) { start('verse', '', true); if (numbered[2]) part.lines.push(numbered[2]); }
      else {
        if (!part || (gap >= (wide ? 2 : 1) && part.lines.length)) start('verse');
        part.lines.push(line);
      }
      gap = 0;
    }
    // "Chorus" (or "Bridge" and so on) with no words under it means: sing it again.
    const first = p => p.kind !== 'verse' && parts.find(x => x.kind === p.kind && x.name === p.name && x.lines.length);
    const chorus = parts.find(p => p.kind === 'chorus' && p.lines.length);
    for (const p of parts) {
      const text = p.lines.join('\n');
      if (!text && first(p)) hymn.parts.push({ kind: p.kind, text: first(p).lines.join('\n'), ...(p.name ? { name: p.name } : {}) });
      else if (!text) continue;
      else if (!p.headed && chorus && text === chorus.lines.join('\n')) hymn.parts.push({ kind: 'chorus', text });
      else hymn.parts.push({ kind: p.kind, text, ...(p.name ? { name: p.name } : {}) });
    }
    if (/\(\s*(?:x\s*\d|\d+\s*x)/i.test(lines.filter(heading).join())) notes.push('A note such as “(2x)” is left out. Use Repeat to sing a part again.');
    if (!hymn.parts.length) notes.push('No verses were found.');
    else if (!hymn.title) { hymn.title = hymn.parts[0].text.split('\n')[0].replace(/[,;:.!?]+$/, '').slice(0, 200); notes.push('No title was found, so the first line is used. Change it if it is wrong.'); }
    return hymn;
  }
  // A text file with several songs has a line of dashes, equal signs or stars between them.
  const readMany = text => String(text).replace(/\r\n?/g, '\n').split(/\n\s*(?:-{3,}|={3,}|\*{3,}|_{3,})\s*\n|\f/).filter(x => x.trim()).map(read);

  // ---------- the window ----------
  // actions: { say, schedule(song), present(song), saved(song) }. hymn: the song to change; without it, a new one.
  function open({ hymn = null, language = '', actions = {} } = {}) {
    loadStyle('fot-hymnal');
    document.querySelector('.fot-hymn-dialog')?.close();
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const button = (text, action, cls = 'btn') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
    const labelled = (text, control, cls = '') => { const l = el('label', cls); l.append(el('span', '', text), control); return l; };
    const input = (value, most) => { const i = el('input'); i.value = value || ''; i.maxLength = most; i.autocomplete = 'off'; return i; };
    const mine = hymn?.id || '', dialog = el('dialog', 'fot-hymn-dialog'), heads = el('h2', '', mine ? 'Edit Song' : 'Add Song');
    heads.id = 'fot-hymn-dialog-title'; dialog.setAttribute('aria-labelledby', heads.id);
    const top = el('header'), close = button('×', () => leave(), 'fot-sheet-close'); close.setAttribute('aria-label', 'Close'); top.append(heads, close);

    const paste = el('textarea', 'fot-hymn-paste'); paste.rows = 7; paste.spellcheck = false;
    paste.placeholder = 'Amazing Grace\n\n1. Amazing grace! how sweet the sound…\n\nChorus:\n…';
    const pasteBox = labelled('Paste the whole song here', paste, 'fot-hymn-field'), again = button('Read the pasted text again', () => { touched = false; readPaste(); });
    const number = input(hymn?.number, 24), title = input(hymn?.title, 200), lang = input(hymn ? songs.languageOf(hymn) : songs.language(language).name, 40), all = el('datalist');
    all.id = 'fot-song-languages'; lang.setAttribute('list', all.id); lang.placeholder = 'Any language'; all.append(...Object.values(songs.LANGUAGES).map(name => { const o = el('option'); o.value = name; return o; }));
    const author = input(hymn?.author, 300), composer = input(hymn?.composer, 300), copyright = input(hymn?.copyright, 600);
    const names = el('div', 'fot-hymn-names'); names.append(labelled('Song title', title), labelled('Language', lang, 'fot-hymn-mid'), labelled('Number (optional)', number, 'fot-hymn-short'), all);
    const more = el('details'), credits = el('div', 'fot-hymn-names'); credits.append(labelled('Author', author), labelled('Composer', composer), labelled('Copyright', copyright));
    more.append(el('summary', '', 'Author and copyright (optional)'), credits); more.open = Boolean(hymn?.author || hymn?.copyright || hymn?.composer);
    const note = el('p', 'fot-hymn-status'); note.setAttribute('role', 'status');
    paste.dir = title.dir = 'auto';
    const list = el('div', 'fot-hymn-parts'), same = el('div', 'fot-hymn-same'); same.setAttribute('role', 'alert');
    const body = el('div', 'fot-hymn-body');
    let parts = (hymn?.parts || []).map(p => ({ ...p })), touched = Boolean(parts.length), changed = false, timer = 0;
    const edit = () => { touched = changed = true; same.replaceChildren(); again.hidden = !paste.value.trim(); };
    for (const i of [number, title, lang, author, composer, copyright]) i.addEventListener('input', () => { changed = true; same.replaceChildren(); });

    function draw(focus) {
      const labels = songs.named(parts);
      list.replaceChildren(...parts.map((part, i) => {
        const box = el('section', 'fot-hymn-edit'), row = el('div', 'fot-hymn-edit-head'), kind = el('select'), words = el('textarea');
        const name = labels[i].label || SECTIONS.other;
        for (const [value, text] of Object.entries(SECTIONS)) kind.append(new Option(value === 'verse' && part.kind === 'verse' ? name : text, value));
        kind.value = part.kind; kind.setAttribute('aria-label', `Kind of section ${i + 1}`);
        kind.onchange = () => { part.kind = kind.value; edit(); draw(); if (part.kind === 'other') list.children[i].querySelector('input')?.focus(); };
        const own = part.kind === 'other' ? input(part.name, 40) : null;
        if (own) { own.placeholder = 'Name of this section'; own.setAttribute('aria-label', `Name of section ${i + 1}`); own.oninput = () => { part.name = own.value.trim(); edit(); }; }
        words.dir = 'auto';
        words.value = part.text; words.rows = Math.min(8, Math.max(2, part.text.split('\n').length)); words.setAttribute('aria-label', name + ' words');
        words.oninput = () => { part.text = words.value; edit(); };
        const small = (text, label, action, off) => { const b = button(text, action); b.setAttribute('aria-label', `${label}: ${name}`); b.title = label; b.disabled = Boolean(off); return b; };
        row.append(kind, ...(own ? [own] : []), small('↑', 'Move up', () => { parts = move(parts, i, i - 1); edit(); draw(); }, !i), small('↓', 'Move down', () => { parts = move(parts, i, i + 1); edit(); draw(); }, i === parts.length - 1),
          small('Repeat', 'Sing again at the end', () => { parts.push({ ...part }); edit(); draw(parts.length - 1); }), small('Delete', 'Delete', () => { parts.splice(i, 1); edit(); draw(); }));
        box.append(row, words); return box;
      }));
      tools.hidden = false;
      every.hidden = parts.filter(p => p.kind === 'chorus').length !== 1 || parts.filter(p => p.kind === 'verse').length < 2;
      if (focus !== undefined) list.children[focus]?.querySelector('input, textarea')?.focus();
    }
    const every = button('Repeat the chorus after every verse', () => {
      const chorus = parts.find(p => p.kind === 'chorus'), rest = parts.filter(p => p !== chorus);
      parts = rest.flatMap(p => p.kind === 'verse' ? [p, { ...chorus }] : [p]); edit(); draw();
    });
    const plus = kind => { parts.push({ kind, text: '' }); edit(); draw(parts.length - 1); };
    const tools = el('div', 'fot-hymn-actions'); tools.append(...Object.entries(SECTIONS).map(([kind, text]) => button('+ ' + text, () => plus(kind))), every);

    function readPaste() {
      if (!paste.value.trim()) return;
      const found = read(paste.value);
      for (const [box, value] of [[number, found.number], [title, found.title], [author, found.author], [composer, found.composer], [copyright, found.copyright]]) if (value) box.value = value;
      if (found.author || found.copyright || found.composer) more.open = true;
      parts = found.parts; touched = false; changed = true; again.hidden = true; same.replaceChildren(); draw();
      const count = (kind, one, many) => { const n = parts.filter(p => p.kind === kind).length; return n ? `${n} ${n === 1 ? one : many}` : ''; };
      note.textContent = ['Found: ' + ([found.title && `title “${found.title}”`, found.number && 'number ' + found.number, count('verse', 'verse', 'verses'), count('chorus', 'chorus', 'choruses'), count('refrain', 'refrain', 'refrains'), count('bridge', 'bridge', 'bridges'), count('ending', 'ending', 'endings'), count('other', 'other section', 'other sections')].filter(Boolean).join(', ') || 'nothing yet') + '.', 'Check it below and change what you need.', ...found.notes].join(' ');
    }
    paste.oninput = () => { clearTimeout(timer); changed = true; if (touched) again.hidden = false; else timer = setTimeout(readPaste, 250); };
    again.hidden = true;

    const now = () => normalize({ number: number.value, title: title.value, language: lang.value, languageName: lang.value, author: author.value, composer: composer.value, copyright: copyright.value, category: hymn?.category, parts: parts.filter(p => p.text.trim()) });
    let busy = false;
    // then: what happens with the saved song. as: the id to write to; '' makes a new one.
    async function save(then, as = mine, sure = false) {
      if (busy) return;
      clearTimeout(timer); if (!touched && paste.value.trim() && !parts.length) readPaste();
      let ready;
      try { ready = now(); } catch (error) { note.textContent = error.message; (title.value.trim() ? list.querySelector('textarea') || paste : title).focus(); return; }
      if (!sure) {
        const found = FOTMySongs.alike({ ...ready, id: as });
        if (found.length) return ask(found, then, as);
      }
      busy = true;
      try {
        const saved = await FOTMySongs.save({ ...ready, id: as });
        changed = false; dialog.close();
        actions.saved?.(saved);
        if (then) await then(saved); else actions.say?.(`“${saved.title}” is saved in My Songs.`);
      } catch (error) { if (dialog.open) note.textContent = error.message; else actions.say?.(error.message); }
      busy = false;
    }
    function ask(found, then, as) {
      const { hymn: old, mine: own, by } = found[0], name = [old.number, old.title].filter(Boolean).join(' · ');
      same.replaceChildren(el('p', '', `${own ? 'My Songs' : 'The official hymnal'} already has a song with this ${by}: ${name}.${found.length > 1 ? ` And ${found.length - 1} more.` : ''} ${own ? 'Nothing is replaced unless you choose it.' : 'The official hymn stays as it is.'}`),
        button('Keep both', () => save(then, as, true)), ...(own ? [button(`Replace “${old.title}”`, async () => { const from = mine; await save(then, old.id, true); if (from && from !== old.id && !dialog.open) await FOTMySongs.remove(from); })] : []),
        button('Go back and change it', () => { same.replaceChildren(); number.focus(); }));
      same.scrollIntoView({ block: 'nearest' }); same.querySelector('button').focus();
    }
    const foot = el('footer');
    foot.append(button('Save to My Songs', () => save(), 'btn main'), ...(actions.schedule ? [button('Save and Add to Presentation Schedule', () => save(actions.schedule))] : []), ...(actions.present ? [button('Present Now', () => save(actions.present))] : []),
      ...(mine ? [button('Duplicate Song', () => duplicate(hymn, actions)), button('Delete Song', () => erase(hymn, actions))] : []));
    function leave() { if (!changed || confirm('Close without saving this song?')) dialog.close(); }
    dialog.addEventListener('cancel', e => { e.preventDefault(); leave(); });
    const gone = () => { changed = false; dialog.close(); };
    addEventListener('hashchange', gone);
    dialog.addEventListener('close', () => { clearTimeout(timer); removeEventListener('hashchange', gone); dialog.remove(); });
    if (!mine) body.append(pasteBox);
    body.append(again, note, names, more, list, tools);
    dialog.append(top, body, same, foot);
    document.body.append(dialog); tools.hidden = true; if (parts.length) draw(); else every.hidden = true;
    dialog.showModal();
    (mine ? title : paste).focus();
    return dialog;
  }
  // Both work on My Songs only; an official hymn is copied into it and stays as it is.
  async function duplicate(hymn, actions = {}) {
    try {
      const { id, created, updated, ...rest } = hymn, copy = await FOTMySongs.save({ ...rest, title: `${hymn.title} (copy)`.slice(0, 200) });
      document.querySelector('.fot-hymn-dialog')?.close();
      actions.saved?.(copy); open({ hymn: copy, actions }); actions.say?.(`A copy is in My Songs: “${copy.title}”.`);
    } catch (error) { actions.say?.(error.message); }
  }
  async function erase(hymn, actions = {}) {
    if (!confirm(`Delete “${hymn.title}” from My Songs? This cannot be undone.`)) return false;
    try { await FOTMySongs.remove(hymn.id); document.querySelector('.fot-hymn-dialog')?.close(); actions.deleted?.(hymn); actions.say?.(`“${hymn.title}” was deleted from My Songs.`); return true; }
    catch (error) { actions.say?.(error.message); return false; }
  }
  // A schedule item that shows one of this person's songs. It carries the words, so a saved schedule still works elsewhere.
  function scheduleItem(hymn) {
    const plain = JSON.parse(JSON.stringify(normalize(hymn)));
    return { type: 'manual-hymn', language: hymn.language, title: [hymn.number, hymn.title].filter(Boolean).join(' · ').slice(0, 200), body: plain.parts.map(p => p.text).join('\n\n'), hymn: plain, data: { type: 'hymn', collection: hymn.language, hymn: plain, mine: hymn.id } };
  }
  return Object.freeze({ normalize, importJSON, move, read, readMany, open, duplicate, erase, scheduleItem });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnEditor;
