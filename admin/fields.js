// The form of a lesson. What each kind of lesson holds is described in admin/lesson-kinds.json; each part of it gets the
// right control here: words, Bible verses, tables, lists of parts. Every change gives the whole lesson back at once.
const Fields = (() => {
  const { h, $, $$, ask, say } = Panel;
  const clone = x => JSON.parse(JSON.stringify(x));

  // ---------- the Bible ----------
  const bible = {}, waiting = {};
  globalThis.BE_BOOK = (edition, book, chapters) => { bible[`${edition}/${book}`] = chapters; };
  const kjv = book => bible['KJV/' + book] ? Promise.resolve(bible['KJV/' + book]) : waiting[book] ||= new Promise((ok, no) => {
    document.head.append(h('script', { src: `/app/data/bible/KJV/${book}.js`, onload: () => ok(bible['KJV/' + book]), onerror: () => { delete waiting[book]; no(Error('The Bible text could not be opened.')); } }));
  });
  const bookOf = name => BIBLE_BOOKS.find(b => b.KJV.toLowerCase() === name.trim().toLowerCase().replace(/^psalm$/, 'psalms'));
  // 'Romans 3:10-12' → the words, or an Error that says what is wrong.
  async function verse(ref) {
    const m = /^(.+?) (\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?|-(\d+))?$/.exec(ref.trim()), book = m && bookOf(m[1]);
    if (!book) throw Error('Write a verse as John 3:16 or Romans 3:10-12.');
    const words = await kjv(book.id), c = +m[2], c2 = +(m[4] || m[6] || c), v = +(m[3] || 1), v2 = +(m[5] || m[3] || words[c2 - 1]?.length);
    if (!words[c - 1]?.[v - 1] || !words[c2 - 1]?.[v2 - 1] || c2 < c || (c === c2 && v2 < v)) throw Error(`${ref} is not in the King James Bible.`);
    const out = []; for (let n = c; n <= c2; n++) out.push(...words[n - 1].slice(n === c ? v - 1 : 0, n === c2 ? v2 : undefined).map((t, i) => `${(n === c ? v : 1) + i} ${t}`));
    return out.join(' ');
  }
  let last = { book: 43, chapter: 3 };
  // The window “Find a verse”: a book, a chapter, and the verses to choose from. Gives 'John 3:16-17'.
  function findVerse(now = '') {
    const m = /^(.+?) (\d+)(?::(\d+))?/.exec(now), known = m && bookOf(m[1]);
    if (known) last = { book: known.id, chapter: +m[2] };
    const typed = h('input', { type: 'text', value: now, placeholder: 'John 3:16', autocomplete: 'off', 'aria-label': 'Type the verse' });
    const book = h('select', { 'aria-label': 'Book' }, ...BIBLE_BOOKS.map(b => h('option', { value: b.id }, b.KJV))), chapter = h('select', { 'aria-label': 'Chapter' });
    const list = h('div.verses', { tabIndex: 0, role: 'group', 'aria-label': 'Verses: choose the first and the last' });
    let from = 0, to = 0;
    async function draw() {
      const b = BIBLE_BOOKS[+book.value - 1]; last = { book: b.id, chapter: Math.min(last.chapter, b.counts.length) };
      chapter.replaceChildren(...b.counts.map((_, i) => h('option', { value: i + 1 }, String(i + 1)))); chapter.value = last.chapter;
      list.replaceChildren(h('p.hint', 'Opening…'));
      const words = (await kjv(b.id))[last.chapter - 1];
      list.replaceChildren(...words.map((t, i) => h('button', { type: 'button', data: { v: i + 1 }, onclick: () => choose(i + 1) }, h('sup', String(i + 1)), ' ' + t)));
      mark();
    }
    const name = () => `${BIBLE_BOOKS[+book.value - 1].KJV.replace(/^Psalms$/, 'Psalm')} ${last.chapter}:${from}${to > from ? '-' + to : ''}`;
    function choose(v) { if (!from || to > from || v < from) from = to = v; else to = v; typed.value = name(); mark(); }
    function mark() { $$('[data-v]', list).forEach(b => b.classList.toggle('on', from && +b.dataset.v >= from && +b.dataset.v <= to)); }
    book.value = last.book; book.onchange = () => { last.chapter = 1; from = to = 0; draw(); }; chapter.onchange = () => { last.chapter = +chapter.value; from = to = 0; draw(); };
    if (m?.[3]) { from = +m[3]; to = +(/-(\d+)$/.exec(now)?.[1] || from); }
    draw().catch(e => list.replaceChildren(h('p.wrong', e.message)));
    return ask({ title: 'Find a verse', wide: true, ok: 'Use this verse', body: [h('div.row', book, chapter), h('p.hint', 'Touch the first verse, then the last one. Or type the verse yourself.'), list, Panel.field('Bible verse', typed)],
      go: async () => { const ref = typed.value.trim().replace(/\s+/g, ' ').replace(/[–—]/g, '-'); await verse(ref); return ref; } });
  }

  // ---------- one form ----------
  // The form shows `record` and changes it. options: { schema, language, english, groups, onchange(record, what) }.
  function form(box, options) {
    const { schema, language, english, onchange } = options, local = language !== 'en';
    let record = options.record;
    const get = path => path.reduce((x, k) => x?.[k], record), put = (path, value) => { const last = path.at(-1); get(path.slice(0, -1))[last] = value; };
    const beside = path => local ? path.reduce((x, k) => x?.[k], english) : undefined;
    // what: the place of the change. Words typed in one place make one step back; anything else makes its own.
    const typed = (path, value) => { put(path, value); onchange(record, path.join('.')); };
    const changed = (path, value) => { put(path, value); draw(); onchange(record, ''); };
    const at = path => ({ path: path.join('.') });
    const source = (path, text) => local && text ? h('p.english', { lang: 'en' }, h('small', 'English'), ' ', h('span', { innerHTML: Words.toHTML(text) })) : null;
    const wrap = (path, label, hint, ...inside) => h('div.fieldbox', { data: at(path) }, h('span.label', label, hint ? h('small', ' ' + hint) : null), ...inside, h('p.wrong', { hidden: true, role: 'alert' }));
    const button = (text, title, go, more = {}) => h('button.small', { type: 'button', title, 'aria-label': title, onclick: go, ...more }, text);

    function lineBox(path, f, { big = false, number = false } = {}) {
      const input = h(big ? 'input.big' : 'input', { type: number ? 'number' : 'text', value: get(path) ?? '', 'aria-label': f.label, lang: language === 'tl' ? 'fil' : language, autocomplete: 'off', ...(number ? { min: f.least, max: f.most } : {}) });
      input.oninput = () => typed(path, number ? Number(input.value) : input.value.replace(/\s+/g, ' ').trimStart());
      return input;
    }
    // Bible verses as small cards: touch one to change it.
    function refsBox(refs, save, { one = false } = {}) {
      const words = h('p.verse', { hidden: true });
      const look = ref => verse(ref).then(t => { words.textContent = `${ref} — ${t}`; }, e => { words.textContent = e.message; }).then(() => { words.hidden = false; });
      const add = h('input', { type: 'text', placeholder: one && refs.length ? '' : 'Type John 3:16', 'aria-label': 'Add a Bible verse', autocomplete: 'off', onkeydown: async e => {
        if (e.key !== 'Enter' && e.key !== ';') return;
        e.preventDefault(); await more(add.value);
      }, onblur: () => { if (add.value.trim()) more(add.value); } });
      async function more(text) {
        const list = text.split(';').map(x => x.trim().replace(/\s+/g, ' ').replace(/[–—]/g, '-')).filter(Boolean); if (!list.length) return;
        for (const ref of list) try { await verse(ref); } catch (e) { words.textContent = e.message; words.hidden = false; return; }
        add.value = ''; save(one ? [list[0]] : [...refs, ...list]);
      }
      return h('div.refs', ...refs.map((ref, i) => h('span.refchip', h('button', { type: 'button', title: 'Read or change this verse', onclick: async () => { const next = await findVerse(ref); if (next && next !== ref) save(refs.map((x, n) => n === i ? next : x)); }, onmouseenter: () => look(ref), onfocus: () => look(ref) }, ref),
        i ? button('‹', `Move ${ref} earlier`, () => { const list = [...refs]; list.splice(i - 1, 0, ...list.splice(i, 1)); save(list); }) : null, button('×', `Remove ${ref}`, () => save(refs.filter((_, n) => n !== i))))),
        ...(one && refs.length ? [] : [add, h('button.btn', { type: 'button', onclick: async () => { const ref = await findVerse(); if (ref) save(one ? [ref] : [...refs, ref]); } }, 'Find a verse')]), words);
    }
    const readOnly = (label, text) => h('p.fixed', h('small', label), ' ', text);

    function tableBox(path, rows, save, type) {
      if (!rows?.length) return local ? null : h('div', h('button.btn', { type: 'button', onclick: () => save([['', ''], ['', '']]) }, 'Add a table'));
      const wide = Math.max(...rows.map(r => r.length)), set = (i, j, value) => { rows[i][j] = value; type(rows); };
      const grid = h('table.grid', ...rows.map((r, i) => h('tr', ...Array.from({ length: wide }, (_, j) => h(i ? 'td' : 'th', (() => { const t = h('textarea', { rows: 1, value: r[j] ?? '', 'aria-label': `Row ${i + 1}, column ${j + 1}`, oninput: () => { set(i, j, t.value.replace(/\s*\n\s*/g, ' ')); grow(t); } }); return t; })())),
        local ? null : h('td.edge', button('×', `Remove row ${i + 1}`, () => save(rows.filter((_, n) => n !== i)))))));
      return h('div.gridbox', grid, local ? null : h('div.tools', button('+ Row', 'Add a row', () => save([...rows, Array(wide).fill('')])), button('+ Column', 'Add a column', () => save(rows.map(r => [...r, '']))),
        wide > 1 ? button('− Column', 'Remove the last column', () => save(rows.map(r => r.slice(0, -1)))) : null, button('Remove table', 'Remove the whole table', () => save([]))));
    }
    const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };

    // Parts that can be added, moved and removed.
    function moves(list, i, save, name) {
      const swap = to => { const next = [...list]; next.splice(to, 0, ...next.splice(i, 1)); save(next); };
      return h('span.moves', i ? button('↑', `Move ${name} up`, () => swap(i - 1)) : null, i < list.length - 1 ? button('↓', `Move ${name} down`, () => swap(i + 1)) : null,
        button('Remove', `Remove ${name}`, async () => { if (await Panel.sure(`Remove ${name}?`, 'You can take this back with Undo.', 'Remove')) save(list.filter((_, n) => n !== i)); }));
    }
    const titleOf = (f, part) => { const key = f.item.fields.find(x => x.type === 'line')?.key; return key === undefined ? '' : Words.plain(part[key] || ''); };

    function part(path, f) {
      if (local && (f.english || ['refs', 'ref', 'refline', 'url', 'choice', 'number'].includes(f.type))) {
        const value = get(path), text = Array.isArray(value) ? value.join('; ') : f.choices ? '' : value;
        return text && /^ref/.test(f.type) ? readOnly(f.label, text) : null;
      }
      const value = get(path), own = beside(path), hint = f.optional && !f.required ? '' : '';
      switch (f.type) {
        case 'line': return wrap(path, f.label, hint, source(path, own), lineBox(path, f, { big: path.length === 1 && f.key === schema.title }));
        case 'number': return wrap(path, f.label, '', lineBox(path, f, { number: true }));
        case 'url': return wrap(path, f.label, '(a web address)', lineBox(path, f));
        case 'rich': case 'text': return wrap(path, f.label, f.type === 'text' ? '' : '', source(path, own), Words.box({ value: value ?? '', label: f.label, one: f.type === 'rich', lang: language, path: path.join('.'), onchange: t => typed(path, t) }));
        case 'lines': return wrap(path, f.label, 'one on each line', source(path, own?.join('\n')), (() => { const t = h('textarea', { rows: Math.max(3, (value || []).length + 1), value: (value || []).join('\n'), 'aria-label': f.label, oninput: () => typed(path, t.value.split('\n').map(x => x.trim()).filter(Boolean)) }); return t; })());
        case 'refs': return wrap(path, f.label, '', refsBox(value || [], v => changed(path, v)));
        case 'refline': return wrap(path, f.label, '', refsBox((value || '').split(';').map(x => x.trim()).filter(Boolean), v => changed(path, v.join('; '))));
        case 'ref': return wrap(path, f.label, '', refsBox(value ? [value] : [], v => changed(path, v[0] || ''), { one: true }));
        case 'rows': { const box = tableBox(path, value, v => changed(path, v), v => typed(path, v)); return box && wrap(path, f.label, 'the first row is its heading', own?.length ? source(path, own.map(r => r.join(' | ')).join('\n')) : null, box); }
        case 'choice': { const list = Array.isArray(f.choices) ? f.choices : options.groups || [], number = list.some(([v]) => typeof v === 'number');
          const s = h('select', { 'aria-label': f.label, onchange: () => changed(path, number ? Number(s.value) : s.value) }, ...list.map(([v, name]) => h('option', { value: v }, name))); s.value = value; return wrap(path, f.label, '', s); }
        case 'hymn': return hymnBox(path, f);
        case 'blocks': return blocksBox(path, f);
        case 'items': {
          const list = value || [], name = f.item.name, free = !local && !f.fixed, blank = () => clone(f.item.blank);
          const save = v => changed(path, v), more = i => h('div.between', h('button.btn', { type: 'button', onclick: () => { save([...list.slice(0, i), blank(), ...list.slice(i)]); focus([...path, i]); } }, `+ ${name}`));
          return h('section.parts', { data: at(path) }, h('h2', f.label), h('p.wrong', { hidden: true, role: 'alert' }), ...list.flatMap((x, i) => [h('article.part', { data: at([...path, i]) },
            h('header', h('b', `${name} ${i + 1}`), h('span.name', titleOf(f, x)), free ? moves(list, i, save, `${name.toLowerCase()} ${i + 1}`) : null), h('p.wrong', { hidden: true, role: 'alert' }), ...f.item.fields.map(g => part([...path, i, g.key], g)), x.number !== undefined ? null : null),
            free && i < list.length - 1 ? h('div.between.quiet', button(`+ ${name} here`, `Add a ${name.toLowerCase()} between these`, () => { save([...list.slice(0, i + 1), blank(), ...list.slice(i + 1)]); focus([...path, i + 1]); })) : null]), free ? more(list.length) : null);
        }
        default: return null;
      }
    }

    // A lesson written as one run of headings, paragraphs, lists, tables and Scripture passages.
    const NAMES = { heading1: 'Large heading', heading2: 'Heading', heading3: 'Small heading', text: 'Paragraph', list: 'List', table: 'Table', passage: 'Bible passage', map: 'Map', link: 'Link' };
    const START = { heading1: ['heading', 1, ''], heading2: ['heading', 2, ''], heading3: ['heading', 3, ''], text: ['text', 0, ''], list: ['list', 0, '[""]'], table: ['table', 0, '[["",""],["",""]]'], passage: ['passage', 0, ''] };
    function blocksBox(path, f) {
      const list = get(path), save = v => changed(path, v), can = f.kinds.filter(k => START[k]);
      const adder = i => { const s = h('select', { 'aria-label': 'Add a part here', onchange: () => { const k = s.value; s.value = ''; if (k) { save([...list.slice(0, i), clone(START[k]), ...list.slice(i)]); focus([...path, i]); } } }, h('option', { value: '' }, '+ Add here…'), ...can.map(k => h('option', { value: k }, NAMES[k]))); return h('div.between.quiet', s); };
      return h('section.parts', { data: at(path) }, h('h2', f.label), h('p.wrong', { hidden: true, role: 'alert' }), ...list.flatMap((b, i) => {
        const here = [...path, i], [kind, level, body] = b, name = kind === 'heading' ? `heading${level}` : kind, own = beside(here)?.[2], label = NAMES[name], words = [...here, 2];
        const lines = v => { const all = v.split('\n').map(x => x.replace(/^(?:• |\d+\. )/, '').trim()).filter(Boolean); typed(words, JSON.stringify(all.length ? all : [''])); };
        const inside = kind === 'heading' ? lineBox(words, { label }) : kind === 'text' ? Words.box({ value: body, label, one: true, lang: language, path: words.join('.'), onchange: t => typed(words, t) })
          : kind === 'list' ? Words.box({ value: JSON.parse(body).map((x, n) => (level ? `${n + 1}. ` : '• ') + x).join('\n'), label, lang: language, path: words.join('.'), onchange: lines })
            : kind === 'table' ? tableBox(words, JSON.parse(body), v => v.length ? changed(words, JSON.stringify(v)) : save(list.filter((_, n) => n !== i)), v => typed(words, JSON.stringify(v)))
              : kind === 'passage' ? (local ? readOnly('Bible passage', body.split('|').join('; ')) : refsBox(body ? body.split('|') : [], v => changed(words, v.join('|')))) : readOnly(label, 'This part is made by the app. It can be moved or removed.');
        const english = own === undefined || kind === 'passage' || kind === 'map' || kind === 'link' ? null : source(here, kind === 'list' ? JSON.parse(own).map((x, n) => (level ? `${n + 1}. ` : '• ') + x).join('\n') : kind === 'table' ? JSON.parse(own).map(r => r.join(' | ')).join('\n') : own);
        return [local ? null : adder(i), h(`article.part.block.is-${name}`, { data: at(here) }, h('header', h('b', label), h('span.name'), local ? null : moves(list, i, save, label.toLowerCase())), english, inside, h('p.wrong', { hidden: true, role: 'alert' }))];
      }), local ? null : h('div.between', ...can.map(k => h('button.btn', { type: 'button', onclick: () => { save([...list, clone(START[k])]); focus([...path, list.length]); } }, '+ ' + NAMES[k]))));
    }

    // The verses and the chorus of a hymn, in the order they are sung. parts and order together are what the app keeps.
    function hymnBox(path, f) {
      const sung = record.order.map(i => [...record.parts[i]]), save = list => { record.parts = list; record.order = list.map((_, i) => i); draw(); onchange(record, ''); };
      let verse = 0;
      const paste = h('textarea', { rows: 5, placeholder: 'Paste the whole hymn here: title, verses and chorus.', 'aria-label': 'Paste the whole hymn' });
      return h('section.parts', { data: at(path) }, h('h2', f.label), h('p.hint', 'In the order they are sung. Add the chorus again where it is sung again.'), h('p.wrong', { hidden: true, role: 'alert' }),
        h('details', { open: !sung.some(p => p[1].trim()) }, h('summary', 'Paste a whole hymn'), paste, h('button.btn', { type: 'button', onclick: () => {
          const found = FOTHymnEditor.read(paste.value); if (!found.parts.length) return say('Paste the words first.');
          if (found.title && !record.title) record.title = found.title; if (found.author && !record.author) record.author = found.author;
          save(found.parts.map(p => [/^(chorus|refrain)$/.test(p.kind) ? 'c' : 'v', p.text]));
        } }, 'Divide into verses and chorus')),
        ...sung.map((p, i) => { const name = p[0] === 'c' ? 'Chorus' : `Verse ${++verse}`, t = h('textarea', { rows: p[1].split('\n').length + 1, value: p[1], 'aria-label': name, oninput: () => { sung[i][1] = t.value; record.parts = sung; record.order = sung.map((_, n) => n); onchange(record, `words.${i}`); } });
          const kind = h('select', { 'aria-label': `${name}: kind`, onchange: () => save(sung.map((x, n) => n === i ? [kind.value, x[1]] : x)) }, h('option', { value: 'v' }, 'Verse'), h('option', { value: 'c' }, 'Chorus')); kind.value = p[0];
          return h('article.part', { data: at([...path, i]) }, h('header', h('b', name), kind, h('span.name'), moves(sung, i, save, name.toLowerCase())), t); }),
        h('div.between', h('button.btn', { type: 'button', onclick: () => save([...sung, ['v', '']]) }, '+ Verse'), h('button.btn', { type: 'button', onclick: () => save([...sung, ['c', sung.find(p => p[0] === 'c')?.[1] || '']]) }, '+ Chorus')));
    }

    let wanted = null;
    const focus = path => { wanted = path.join('.'); settle(); };
    function settle() {
      if (!wanted) return;
      const el = box.querySelector(`[data-path="${wanted}"]`); if (!el) return;
      wanted = null; el.scrollIntoView({ block: 'center' }); el.querySelector('input,textarea,[contenteditable]')?.focus({ preventScroll: true });
    }
    function draw() {
      const top = box.scrollTop, seat = document.activeElement?.closest?.('[data-path]')?.dataset.path;
      box.replaceChildren(...schema.fields.map(f => part([f.key], f)).filter(Boolean));
      $$('textarea', box).forEach(t => { if (t.closest('.grid')) grow(t); });
      box.scrollTop = top; settle();
      if (seat && !box.contains(document.activeElement)) box.querySelector(`[data-path="${seat}"]`)?.querySelector('input,textarea,[contenteditable]')?.focus({ preventScroll: true });
    }
    // problems from the server: [[place, words]]. Each stands at its own field; the first one comes into sight.
    function wrong(problems) {
      $$('.wrong', box).forEach(p => { p.hidden = true; p.textContent = ''; }); $$('.bad', box).forEach(x => x.classList.remove('bad'));
      let first = null, rest = [];
      for (const [place, text] of problems) {
        let path = place, el = null;
        while (path && !(el = box.querySelector(`[data-path="${path}"]:is(.fieldbox,.part,.parts)`))) path = path.split('.').slice(0, -1).join('.');
        const note = el && $$('.wrong', el).find(p => p.closest('[data-path]') === el);
        if (!note) { rest.push(text); continue; }
        note.textContent = text; note.hidden = false; el.classList.add('bad'); first ||= el;
      }
      first?.scrollIntoView({ block: 'center' });
      return rest;
    }
    draw();
    return { draw, wrong, set(next) { record = next; draw(); }, get record() { return record; } };
  }
  return { form, findVerse, verse, clone };
})();
