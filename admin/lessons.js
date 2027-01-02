// The Master Lesson Editor: one lesson, one form, one Save. Reading, Teaching, Presentation, Mobile and Print are made by
// the app from the same lesson, so there is nothing to edit for them.
const Lessons = (() => {
  const { h, $, $$, api, say, ask, sure, when, clock, many, pages } = Panel, { clone } = Fields;
  const LANGUAGES = [['en', 'English'], ['tl', 'Tagalog'], ['ceb', 'Cebuano']], STATE = { draft: 'draft', reviewed: 'checked', old: 'must be checked again' };
  let kinds = null, groups = {}, remembered = { kind: 'lesson', q: '', group: '' };
  const list = async () => { const out = await api('listing'); kinds = out.kinds; groups = out.groups; return out.lessons; };
  const groupList = () => Object.entries(groups);
  const ONES = new Set(['road', 'five', 'standards']);
  const href = (kind, item, language = 'en') => `#/${kind === 'hymn' ? 'hymns' : 'lessons'}/${kind}/${encodeURIComponent(item || 'new')}${language === 'en' ? '' : '/' + language}`;

  // ---------- the list ----------
  async function overview(box, only) {
    const now = await api('status');
    if (!now.master.ready) {
      box.replaceChildren(h('div.page', h('h1', only ? 'English hymns' : 'Lessons'), h('div.viewbox', h('p', now.master.text), h('p', h('a.btn.main', { href: '#/settings' }, 'Open Settings')))));
      return;
    }
    const data = await list(), waiting = now.drafts.filter(d => only ? d.kind === 'hymn' : d.kind !== 'hymn');
    const at = only ? { kind: 'hymn', q: '', group: '' } : remembered, schema = () => kinds[at.kind];
    const rows = h('ul.rows'), count = h('p.hint', { role: 'status' }), group = h('select', { 'aria-label': 'Group', onchange: () => { at.group = group.value; draw(); } });
    const q = h('input', { type: 'search', placeholder: 'Search a title or number', value: at.q, 'aria-label': 'Search', oninput: () => { at.q = q.value; draw(); } });
    const kind = h('select', { 'aria-label': 'Kind of lesson', onchange: () => { at.kind = kind.value; at.group = ''; fill(); draw(); } },
      ...Object.entries(kinds).filter(([k]) => k !== 'hymn').map(([k, x]) => h('option', { value: k }, ONES.has(k) ? `${x.label}: ${{ road: 'roads', five: 'Five Things', standards: 'Three Standards' }[k]}` : x.label)));
    kind.value = at.kind;
    const add = h('a.btn.main', {}, '+ Add');
    function fill() {
      const names = [...new Set(data[at.kind].map(x => x[2]).filter(Boolean))];
      group.replaceChildren(h('option', { value: '' }, 'All groups'), ...names.map(x => h('option', { value: x }, x))); group.hidden = names.length < 2; group.value = at.group;
      add.hidden = !schema().add; add.href = href(at.kind, ''); add.textContent = `+ Add a ${schema().one}`;
    }
    function draw() {
      const words = at.q.toLowerCase().split(/\s+/).filter(Boolean);
      const found = data[at.kind].filter(([item, title, g]) => (!at.group || g === at.group) && words.every(w => `${item} ${title} ${g}`.toLowerCase().includes(w)));
      count.textContent = many(found.length, schema().one);
      rows.replaceChildren(...found.map(([item, title, g, w]) => h('li', h('a.row', { href: href(at.kind, item) }, h('b.no', /^[A-Z]?\d+$/.test(item) ? item : ''), h('span', h('b', Words.plain(title)), h('small', g || '')),
        ...Object.entries(w).map(([l, s]) => h(`span.state.is-${s}`, `${{ tl: 'Tagalog', ceb: 'Cebuano' }[l]}: ${STATE[s]}`)), waiting.some(d => d.kind === at.kind && d.item === item) ? h('span.state.is-open', 'unsaved changes') : null))));
    }
    fill(); draw();
    box.replaceChildren(h('div.page', h('div.headrow', h('h1', only ? 'English hymns' : 'Lessons'), add),
      h('p.hint', only ? 'The official English hymnal. Only hymns in the public domain belong in it.' : 'Open a lesson, correct it, and press Save. Everybody sees the change after you publish it.'),
      waiting.length ? h('div.viewbox', h('h2', 'Unsaved changes'), h('ul.rows', ...waiting.map(d => h('li', h('a.row', { href: href(d.kind, d.item, d.language) }, h('b.no', ''), h('span', h('b', Words.plain(d.title) || 'No title yet'), h('small', `${kinds[d.kind].one}${d.language === 'en' ? '' : ', ' + { tl: 'Tagalog', ceb: 'Cebuano' }[d.language]} · ${when(d.at)}`))))))) : null,
      h('div.finder', only ? null : kind, group, q), count, rows));
    if (at.q) q.focus();
  }

  // ---------- one lesson ----------
  const SCHEMA_MORE = {
    // The app has slides and a handout only for the notes that name their sources (js/fot-content.js).
    note: r => r.sources?.length ? {} : { slides: '', print: '' },
    history: r => ({ open: `${{ 12: 'missionary-history', 13: 'philippine-history' }[r.module] || 'church-history'}/{id}` }),
  };
  async function edit(box, kind, item, language) {
    if (!kinds) await list();
    if (item === 'new') item = '';
    let now = await api('open', { kind, item, language });
    const schema = kinds[kind], title = schema.title;
    const empty = () => kind === 'hymn' ? { number: '', title: '', author: '', year: 1900, category: '', refs: '', source: '', rightsNote: '', textCheck: '', parts: [['v', '']], order: [0] } : [0, '', groupList()[0]?.[0] || '', 0, 0, [], [], '', [['', '', [], []]]];
    if (!now.record) now.record = empty();
    let saved = JSON.stringify(now.record), record = now.draft ? now.draft.record : clone(now.record), base = now.base;
    const old = now.draft && now.draft.base !== (now.base || ''), translated = Boolean(schema.words) || kind === 'topic';
    let status = now.status || 'draft', past = [JSON.stringify(record)], at = 0, lastPlace = '', timer = 0, keeping = Promise.resolve(), left = false;

    const state = h('p.save-state', { role: 'status' }), undo = h('button.btn', { type: 'button', title: 'Undo (Ctrl+Z)', onclick: () => step(-1) }, '↶ Undo'), redo = h('button.btn', { type: 'button', title: 'Redo (Ctrl+Y)', onclick: () => step(1) }, '↷ Redo');
    const save = h('button.btn.main', { type: 'button', onclick: () => saveNow() }, 'Save'), cancel = h('button.btn', { type: 'button', onclick: () => cancelNow() }, 'Cancel');
    const note = h('input', { type: 'text', placeholder: 'What did you change? (not needed)', 'aria-label': 'What did you change?', maxLength: 300 });
    const still = h('input', { type: 'checkbox' }), others = Object.entries(now.words || {}).filter(([, s]) => s !== 'old');
    const stillRow = language === 'en' && others.length ? h('label.still', still, ` A small correction: the ${others.map(([l]) => ({ tl: 'Tagalog', ceb: 'Cebuano' })[l]).join(' and ')} words are still right`) : null;
    const checked = language === 'en' ? null : h('select', { 'aria-label': 'State of the translation', onchange: () => { status = checked.value; look(); preview.soon(); } }, h('option', { value: 'draft' }, 'Draft translation'), h('option', { value: 'reviewed' }, 'Checked translation'));
    if (checked) checked.value = status;
    const form = h('div.le-form'), view = h('div.le-view'), tabs = h('div.seg.le-tabs', { role: 'group', 'aria-label': 'Edit or preview' }, ...['Edit', 'Preview'].map((x, i) => h('button', { type: 'button', 'aria-pressed': String(!i), onclick: e => { whole.classList.toggle('see', Boolean(i)); $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); } }, x)));
    const banner = now.draft ? h('div.banner', { role: 'status' }, h('p', `These are your unsaved changes from ${when(now.draft.at)}.` + (old ? ' The lesson was saved again after that, so compare before you save.' : '')), h('button.btn', { type: 'button', onclick: async () => { await api('draft', { kind, item, language, record: null }); record = JSON.parse(saved); past = [saved]; at = 0; banner.remove(); show(); } }, 'Throw them away')) : null;
    const stale = now.words?.[language] === 'old' ? h('div.banner', h('p', 'The English changed after this translation. Compare each part, then save: until then the app shows the English.')) : null;
    const languages = translated && item ? h('div.seg', { role: 'group', 'aria-label': 'Language of the lesson' }, ...LANGUAGES.map(([l, name]) => h('a', { href: href(kind, item, l), 'aria-pressed': String(l === language), ...(now.words?.[l] ? { title: STATE[now.words[l]] } : {}) }, name))) : null;
    const whole = h(`div.le${language === 'en' ? '' : '.le-local'}`, h('div.le-top', h('div.le-name', h('a', { href: kind === 'hymn' ? '#/hymns' : '#/lessons' }, '← All'), h('h1'), languages, checked), h('div.le-tools', undo, redo, tabs, item && !schemaNew() ? h('button.btn', { type: 'button', onclick: () => pastOf() }, 'History') : null, schema.delete && item && language === 'en' ? h('button.btn', { type: 'button', onclick: () => removeNow() }, 'Delete') : null, cancel, save, h('a.btn', { href: '#/publish' }, 'Publish…')), h('div.le-foot', state, note, stillRow)),
      h('div.le-body', h('div.le-left', banner, stale, form), view));
    box.replaceChildren(whole);
    function schemaNew() { return false; }

    const spec = () => ({ kind, item, language, record, english: now.english, status, words: schema.words ? WORD_FILES[schema.words] : '', open: schema.open, slides: schema.slides, print: schema.print, ...(SCHEMA_MORE[kind]?.(now.english || record) || {}) });
    const preview = Preview.mount(view, { spec, views: ['reading', kind !== 'hymn' && 'teaching', (kind === 'hymn' || spec().slides) && 'slides', 'mobile', 'print'].filter(Boolean) });
    const fields = Fields.form(form, { schema, language, english: now.english, groups: groupList(), record, onchange(next, place) {
      record = next; const text = JSON.stringify(record);
      if (text === past[at]) return;
      // Words typed in one place are one step back.
      if (place && place === lastPlace && at === past.length - 1 && at > 0) past[at] = text; else { past = past.slice(Math.max(0, at - 199), at + 1); past.push(text); at = past.length - 1; }
      lastPlace = place; clearTimeout(pause); pause = setTimeout(() => { lastPlace = ''; }, 2500);
      look(); keep(); preview.soon();
    } });
    let pause = 0;
    const dirty = () => JSON.stringify(record) !== saved || (language !== 'en' && status !== (now.status || 'draft')) || Boolean(now.new);
    function look(text) {
      $('h1', whole).textContent = Words.plain(record[title] || '') || `New ${schema.one}`;
      undo.disabled = at === 0; redo.disabled = at === past.length - 1; save.disabled = !dirty(); cancel.textContent = dirty() ? 'Cancel' : 'Close';
      if (text !== undefined) state.textContent = text; else if (!dirty()) state.textContent = item ? 'No unsaved changes.' : '';
    }
    function keep() {
      clearTimeout(timer); look('Keeping a draft…');
      timer = setTimeout(() => { keeping = keeping.then(async () => { if (left) return; const out = await api('draft', { kind, item, language, base, record: dirty() ? record : null }); look(dirty() ? `Draft kept at ${clock(out.at)}. Not saved yet.` : undefined); }).catch(e => look('The draft could not be kept: ' + e.message)); }, 900);
    }
    function show() { fields.set(record); look(); preview.soon(); }
    function step(by) { const to = at + by; if (to < 0 || to >= past.length) return; at = to; lastPlace = ''; record = JSON.parse(past[at]); show(); keep(); }
    async function saveNow() {
      if (save.disabled) return;
      document.activeElement?.blur?.(); await new Promise(ok => setTimeout(ok)); clearTimeout(timer); await keeping;
      save.disabled = true; look('Saving…'); save.disabled = true;
      try {
        const out = await api('save', { kind, item, language, record, base, note: note.value, wordsStillRight: still.checked, status });
        record = clone(out.record); saved = JSON.stringify(record); base = out.base; now = { ...now, new: false, status }; past.push(saved); at = past.length - 1; lastPlace = ''; note.value = ''; banner?.remove(); stale?.remove(); fields.wrong([]);
        if (!item) { left = true; location.hash = href(kind, out.item); return say(`Saved as number ${out.item}.`); }
        show(); look(`Saved at ${clock(new Date())} in the master. All five views use it. It is not public until you publish.`);
        say('Saved.' + (out.old_words?.length ? ` The ${out.old_words.map(l => ({ tl: 'Tagalog', ceb: 'Cebuano' })[l]).join(' and ')} translation must be checked again.` : ''));
      } catch (error) {
        const rest = fields.wrong(error.problems || []);
        look('Not saved. ' + (error.problems?.length ? [...rest, error.problems.length > rest.length ? 'Look at the marked places.' : ''].filter(Boolean).join(' ') : error.message)); save.disabled = false;
      }
    }
    async function cancelNow() {
      if (dirty() && JSON.stringify(record) !== saved && !await sure('Throw away the unsaved changes?', 'The lesson stays as it was last saved.', 'Throw away')) return;
      left = true; clearTimeout(timer); await keeping; await api('draft', { kind, item, language, record: null }); location.hash = kind === 'hymn' ? '#/hymns' : '#/lessons';
    }
    async function removeNow() {
      if (!await sure(`Delete “${Words.plain(record[title])}”?`, ['It leaves the app when you publish. The text stays in History, and you can put it back from there.', 'Its number is never used for another.'], 'Delete')) return;
      try { await api('delete', { kind, item, base }); left = true; await api('draft', { kind, item, language, record: null }); say('Deleted. You can put it back from History.'); location.hash = kind === 'hymn' ? '#/hymns' : '#/lessons'; } catch (error) { ask({ title: 'It stays', body: [h('p', error.message)], ok: '', cancel: 'Close' }); }
    }
    async function pastOf() {
      if (dirty() && JSON.stringify(record) !== saved) return say('Save or cancel your changes first.');
      const done = await versions(kind, item, language); if (done) { left = true; Panel.open(); }
    }
    const key = e => {
      if (!(e.ctrlKey || e.metaKey) || document.querySelector('dialog[open]')) return;
      const k = e.key.toLowerCase();
      if (k === 's') { e.preventDefault(); saveNow(); } else if (k === 'z' && !e.shiftKey) { e.preventDefault(); step(-1); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); step(1); }
    };
    addEventListener('keydown', key);
    look(now.draft ? `Draft from ${when(now.draft.at)}. Not saved yet.` : undefined);
    return async () => { removeEventListener('keydown', key); preview.end(); clearTimeout(timer); if (!left && JSON.stringify(record) !== saved) { await keeping; await api('draft', { kind, item, language, base, record }).catch(() => {}); } };
  }
  // The start of the file name of the translated lessons (LESSON_WORDS in js/core.js).
  const WORD_FILES = { lessons: 'lessons', theology: 'theology', discipleship: 'discipleship', jesus: 'jesus-lessons', related: 'related-studies', bibleHistory: 'bible-history-lessons', bcAd: 'bc-ad-lessons', calendarLessons: 'calendar-lessons' };

  // ---------- earlier versions ----------
  // The lesson as lines of words, to show what one version changed.
  function flat(schema, record) {
    const out = [], say_ = (label, v) => { if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return; for (const line of String(Array.isArray(v) ? v.map(x => Array.isArray(x) ? x.join(' | ') : x).join('\n') : v).split('\n')) out.push(`${label}: ${Words.plain(line)}`); };
    const walk = (fields, r, before) => { for (const f of fields) { const v = r?.[f.key]; if (f.type === 'items') (v || []).forEach((x, i) => walk(f.item.fields, x, `${before}${f.item.name} ${i + 1} · `)); else if (f.type === 'blocks') (v || []).forEach(b => say_(before + { heading: 'Heading', text: 'Paragraph', list: 'List', table: 'Table', passage: 'Bible passage' }[b[0]] || b[0], /^[[]/.test(b[2]) ? JSON.parse(b[2]) : b[2].replaceAll('|', '; '))); else if (f.type === 'hymn') record.order.forEach(i => say_(record.parts[i][0] === 'c' ? 'Chorus' : 'Verse', record.parts[i][1])); else say_(before + f.label, v); } };
    walk(schema.fields, record, ''); return out;
  }
  function difference(a, b) {
    const n = a.length, m = b.length, t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), out = [];
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    for (let i = 0, j = 0; i < n || j < m;) if (i < n && j < m && a[i] === b[j]) { i++; j++; } else if (i < n && (j >= m || t[i + 1][j] >= t[i][j + 1])) out.push(['-', a[i++]]); else out.push(['+', b[j++]]);
    return out;
  }
  const ACTION = { edit: 'Changed', add: 'Added', delete: 'Deleted', restore: 'Put back' };
  async function versions(kind, item, language) {
    if (!kinds) await list();
    const all = (await api('history', kind ? { kind, item } : {})).history.filter(r => !language || r.language === language);
    const rows = h('ul.rows.versions'), box = h('div.changes', h('p.hint', 'Choose a change to see it.'));
    let done = null;
    async function look(r, li) {
      $$('.on', rows).forEach(x => x.classList.remove('on')); li.classList.add('on');
      const schema = kinds[r.kind], [a, b] = await Promise.all([r.hasBefore ? api('revision', { id: r.id }) : null, r.hasAfter ? api('revision', { id: r.id, side: 'after' }) : null]);
      const lines = difference(a ? flat(schema, a.record) : [], b ? flat(schema, b.record) : []);
      const back = (side, text) => h('button.btn', { type: 'button', onclick: async () => {
        try { await api('restore', { id: r.id, side }); done = true; say('The earlier text is back in the master. Publish to show it to everybody.'); Panel.closeWindow?.(true); if (!kind) Panel.open(); } catch (error) { say(error.message, true); }
      } }, text);
      box.replaceChildren(...[h('h3', `${ACTION[r.action]} ${when(r.at)}`), r.note ? h('p', r.note) : null, ...lines.slice(0, 120).map(([s, t]) => h(s === '-' ? 'p.gone' : 'p.came', h('b', { 'aria-label': s === '-' ? 'Before' : 'After' }, s === '-' ? '− ' : '+ '), t)), lines.length ? null : h('p', 'The words are the same.'),
        h('div.tools', r.hasBefore ? back('before', 'Put back the text before this change') : null, r.hasAfter && r !== all.find(x => x.kind === r.kind && x.item === r.item && x.language === r.language) ? back('after', 'Put back the text of this version') : null)].flat().filter(Boolean));
    }
    rows.append(...all.map(r => { const li = h('li', h('button.row', { type: 'button', onclick: () => look(r, li).catch(e => say(e.message)) }, h('span', h('b', kind ? `${ACTION[r.action]} ${when(r.at)}` : Words.plain(r.title)), h('small', [kind ? '' : `${ACTION[r.action]} · ${kinds[r.kind].one} ${/^[A-Z]?\d+$/.test(r.item) ? r.item : ''} · ${when(r.at)}`, r.language === 'en' ? '' : { tl: 'Tagalog', ceb: 'Cebuano' }[r.language], r.note].filter(Boolean).join(' · '))))); return li; }));
    const body = all.length ? [h('div.twoside', rows, box)] : [h('p', 'No change was saved here yet.')];
    if (!kind) return body;
    await ask({ title: 'History', wide: true, body, ok: '', cancel: 'Close' });
    return done;
  }

  pages.lessons = (box, [kind, item, language = 'en']) => kind ? edit(box, kind, item, language) : overview(box, false);
  pages.hymns = (box, [kind, item]) => kind ? edit(box, 'hymn', item, 'en') : overview(box, true);
  pages.history = async box => { const body = await versions(); box.replaceChildren(h('div.page.wide', h('h1', 'History'), h('p.hint', 'Every saved change, newest first. Nothing here is ever lost: putting an earlier text back is a new change.'), ...[].concat(body))); };
  return { href, groups: groupList };
})();
