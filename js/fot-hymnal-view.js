// FOT hymnal browser for one collection: search, category, sort, pages and a full-lyrics reader.
// Text is only ever set with textContent. Hymn words are never translated.
const FOTHymnalView = (() => {
  const PER_PAGE = 25;

  // Every sung part in order, labelled. Public records use parts+order; private ones arrive already labelled.
  function lyrics(hymn) {
    let verse = 0;
    if (hymn.lines) return hymn.lines;
    if (hymn.order?.length) return hymn.order.map(i => {
      const [kind, text] = hymn.parts[i];
      return { label: kind === 'c' ? 'Chorus' : 'Verse ' + (++verse), kind: kind === 'c' ? 'chorus' : 'verse', text };
    });
    const list = (hymn.verses || []).map(text => ({ label: 'Verse ' + (++verse), kind: 'verse', text }));
    if (hymn.chorus) list.push({ label: 'Chorus', kind: 'chorus', text: hymn.chorus });
    return list;
  }
  const plain = s => String(s ?? '').normalize('NFC').toLocaleLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{M}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();

  // In a list of both collections, English comes first, then Cebuano, each in its own number order.
  const byLanguage = (a, b) => Number(a.language === 'ceb') - Number(b.language === 'ceb');
  const key = h => h.mine || h.language + ':' + h.number; // mine: the id of a song in My Songs
  let current = null; // the hymn that is open, for presenting it from a phone
  function select(hymns, { q = '', category = '', sort = 'number' } = {}) {
    const needle = plain(q), numeric = /^[a-z]?\d+$/i.test(String(q).trim());
    const digits = s => Number(String(s).replace(/\D/g, ''));
    const letter = /^[a-z]/i.exec(String(q).trim())?.[0].toLowerCase(); // "E5" is English only; "5" finds both
    const found = hymns.filter(h => {
      if (category && h.category !== category) return false;
      if (!needle) return true;
      // A typed number means a hymn number, not a word inside the lyrics.
      if (numeric) return (digits(h.number) === digits(q) && (!letter || h.number.toLowerCase().startsWith(letter))) || h.number.toLowerCase() === needle;
      return plain(h.title).includes(needle) || lyrics(h).some(p => plain(p.text).includes(needle));
    });
    return found.sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) || a.number.localeCompare(b.number, undefined, { numeric: true })
      : byLanguage(a, b) || a.number.localeCompare(b.number, undefined, { numeric: true }));
  }

  function mount(target, hymns, { state = {}, doc = document, extra, tools: toolsFor, noun = 'hymn' } = {}) {
    const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const button = (text, action, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
    const option = (value, text) => { const o = el('option', '', text); o.value = value; return o; };
    state.q ||= ''; state.category ||= ''; state.sort ||= 'number'; state.page ||= 0;

    const root = el('section', 'fot-hymnal-view'), listing = el('div'), reader = el('article', 'fot-hymn-reader');
    const search = el('input'); search.type = 'search'; search.value = state.q; search.placeholder = 'Search number, title or words'; search.setAttribute('aria-label', 'Search hymns');
    const category = el('select'); category.setAttribute('aria-label', 'Category');
    const categories = [...new Set(hymns.map(h => h.category).filter(Boolean))].sort();
    category.append(option('', 'All categories'), ...categories.map(c => option(c, c)));
    category.value = categories.includes(state.category) ? state.category : ''; category.hidden = !categories.length;
    const sort = el('select'); sort.setAttribute('aria-label', 'Sort hymns');
    sort.append(option('number', 'Sort by number'), option('title', 'Sort by title A–Z')); sort.value = state.sort;
    const tools = el('div', 'fot-hymn-tools'); tools.append(search, category, sort);
    if (extra) tools.append(extra);
    const count = el('p', 'fot-hymn-count'); count.setAttribute('role', 'status');
    const list = el('ul', 'fot-hymn-list');
    const pager = el('nav', 'fot-hymn-pager'); pager.setAttribute('aria-label', noun === 'song' ? 'Song pages' : 'Hymn pages');
    listing.append(tools, count, list, pager);
    root.append(listing, reader); target.append(root);

    let matches = [];
    const mixed = new Set(hymns.map(h => h.language)).size > 1;
    const redraw = () => {
      matches = select(hymns, state);
      const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
      state.page = Math.max(0, Math.min(state.page, pages - 1));
      count.textContent = `${matches.length} ${noun}${matches.length === 1 ? '' : 's'}`;
      list.replaceChildren(...matches.slice(state.page * PER_PAGE, (state.page + 1) * PER_PAGE).map(h => {
        const item = el('li'), open = button('', () => show(h), 'fot-hymn-row');
        const words = el('span', 'fot-hymn-name');
        words.append(el('b', '', h.title), el('small', '', [h.mine && 'My Songs', h.mine ? FOTMySongs.languageOf(h) : mixed && (h.language === 'ceb' ? 'Cebuano' : 'English'), h.author, h.year || '', h.category].filter(Boolean).join(' · ')));
        open.append(el('span', 'fot-hymn-number', h.number), words);
        item.append(open); return item;
      }));
      const back = button('← Previous page', () => { state.page--; redraw(); }), more = button('Next page →', () => { state.page++; redraw(); });
      back.disabled = state.page === 0; more.disabled = state.page >= pages - 1;
      pager.replaceChildren(back, el('span', '', `Page ${state.page + 1} of ${pages}`), more);
      pager.hidden = pages < 2;
    };

    function references(hymn) {
      const line = el('p', 'fot-hymn-refs', 'KJV references: ');
      for (const [i, text] of hymn.refs.split(';').map(x => x.trim()).filter(Boolean).entries()) {
        const ref = typeof parseRef === 'function' ? parseRef(text) : null;
        const link = el(ref ? 'a' : 'span', 'ref', text);
        if (ref) { link.href = refUrl(ref); link.dataset.ref = refData(ref); }
        if (i) line.append('; ');
        line.append(link);
      }
      if (hymn.refsBy) line.append(el('small', '', ` (chosen by: ${hymn.refsBy})`));
      return line;
    }
    function show(hymn, scroll = true) {
      state.open = hymn ? key(hymn) : ''; current = hymn || null;
      listing.hidden = Boolean(hymn); reader.hidden = !hymn;
      reader.replaceChildren();
      if (!hymn) return redraw();
      const at = matches.findIndex(h => key(h) === key(hymn));
      const bar = el('div', 'fot-hymn-actions');
      const previous = button('← Previous', () => show(matches[at - 1])), next = button('Next →', () => show(matches[at + 1]));
      previous.disabled = at <= 0; next.disabled = at < 0 || at >= matches.length - 1;
      bar.append(button(`Back to ${noun} list`, () => show(null)), previous, next);
      const parts = lyrics(hymn);
      const heading = el('h2', '', [hymn.number, hymn.title].filter(Boolean).join(' · ')); heading.tabIndex = -1; heading.translate = false;
      reader.append(bar, heading);
      const own = toolsFor?.(hymn) || [];
      if (own.length) { const row = el('div', 'fot-hymn-actions'); row.append(...own); reader.append(row); }
      const meta = [hymn.author, hymn.year || '', hymn.category].filter(Boolean).join(' · ');
      if (meta) reader.append(el('p', 'fot-hymn-meta', meta));
      if (hymn.refs) reader.append(references(hymn));
      const words = el('div', 'fot-hymn-words'); words.translate = false; words.lang = hymn.language || 'en'; if (hymn.mine) heading.dir = words.dir = 'auto';
      for (const part of parts) {
        const section = el('section', 'fot-hymn-part fot-hymn-' + part.kind);
        if (part.label) section.append(el('h3', '', part.label));
        section.append(el('p', '', part.text));
        words.append(section);
      }
      if (!parts.length) words.append(el('p', '', 'Lyrics are not available.'));
      reader.append(words);
      if (hymn.copyright) reader.append(el('p', 'fot-hymn-source', hymn.copyright));
      if (hymn.source) {
        const about = el('details', 'fot-hymn-source');
        about.append(el('summary', '', 'Text source and rights'), el('p', '', hymn.source),
          el('p', '', [hymn.rights === 'public-domain' ? 'Public domain.' : hymn.rights, hymn.textCheck].filter(Boolean).join(' ')));
        reader.append(about);
      }
      if (scroll) heading.focus?.();
    }

    search.oninput = () => { state.q = search.value; state.page = 0; redraw(); };
    category.onchange = () => { state.category = category.value; state.page = 0; redraw(); };
    sort.onchange = () => { state.sort = sort.value; state.page = 0; redraw(); };
    redraw();
    show(hymns.find(h => key(h) === state.open) || null, false);
    return { element: root, dispose() { root.remove(); current = null; } };
  }
  return Object.freeze({ mount, opened: () => current, lyrics, select, PER_PAGE });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnalView;
