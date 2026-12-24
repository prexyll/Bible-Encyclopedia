// The Teaching Library tab of the Presentation Control Center: search, filters, pages and the section list.
// Choosing only changes Preview. It never touches Live Output.
const FOTLibraryView = (() => {
  const PAGE = 30;
  // show(request, title) builds the Preview; say(text) writes the notice line.
  function mount(body, { data, memory, show, say, lang }) {
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const button = (text, action, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
    const left = el('div', 'fot-column fot-lib-list'), chosen = el('div', 'fot-column fot-lib-chosen');
    const search = el('input', 'fot-lib-search');
    search.type = 'search'; search.autocomplete = 'off'; search.placeholder = 'Search title, topic or verse (John 3:16)';
    search.setAttribute('aria-label', 'Search the Teaching Library by title, topic, category or Scripture reference');
    const category = el('select'), subcategory = el('select');
    category.setAttribute('aria-label', 'Category'); subcategory.setAttribute('aria-label', 'Subcategory');
    const filters = el('div', 'fot-row fot-lib-filters'); filters.append(search, category, subcategory);
    const results = el('div', 'fot-results'); results.setAttribute('role', 'listbox'); results.setAttribute('aria-label', 'Teaching items');
    const count = el('span', 'fot-hint'); count.setAttribute('role', 'status');
    const previous = button('‹ Prev', () => turn(-1)), next = button('Next ›', () => turn(1));
    previous.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
    const pager = el('div', 'fot-row fot-lib-pager'); pager.append(count, previous, next);
    left.append(filters, results, pager);
    chosen.append(el('p', 'fot-hint', 'Choose an item. It goes to Preview only; the screen changes when you press Go Live.'));
    body.append(left, chosen);

    let index = null, found = [], active = -1, revision = 0;
    const state = memory.library ||= { q: '', cat: -1, sub: -1, page: 0 };
    const titleOf = x => (lang() === 'ceb' && x.ceb) || (lang() === 'tl' && x.tl) || x.title;
    const pages = () => Math.max(1, Math.ceil(found.length / PAGE));

    function fillFilters() {
      const tally = new Map();
      for (const row of index.items) tally.set(row[1], (tally.get(row[1]) || 0) + 1);
      category.replaceChildren(new Option(`All categories (${index.items.length})`, '-1'),
        ...FOTLibrary.CATEGORIES.map((name, i) => new Option(`${name} (${tally.get(i) || 0})`, String(i))));
      category.value = String(state.cat);
      subcategory.replaceChildren(new Option('All subcategories', '-1'), ...(state.cat < 0 ? [] : index.subs[state.cat].map((name, i) => new Option(name, String(i)))));
      subcategory.value = String(state.sub);
      subcategory.disabled = state.cat < 0;
    }
    function row(x, at) {
      const b = button('', () => open(x.id), 'fot-result');
      b.dataset.id = x.id; b.setAttribute('role', 'option'); b.tabIndex = at === Math.max(0, active) ? 0 : -1;
      b.setAttribute('aria-selected', String(x.id === state.id));
      const name = el('b', '', titleOf(x));
      b.title = titleOf(x);
      b.append(name, el('small', '', index.subs[x.cat][x.sub]), el('span', 'fot-kind', FOTLibrary.label(x.id)));
      return b;
    }
    function draw() {
      state.page = Math.max(0, Math.min(state.page, pages() - 1));
      const shown = found.slice(state.page * PAGE, (state.page + 1) * PAGE);
      results.replaceChildren(...shown.map(row));
      if (!shown.length) results.append(el('p', 'fot-hint', 'Nothing found. Try another word, or a verse such as Romans 8:1.'));
      count.textContent = `${found.length} item${found.length === 1 ? '' : 's'} · page ${state.page + 1} of ${pages()}`;
      previous.disabled = state.page === 0;
      next.disabled = state.page >= pages() - 1;
      results.scrollTop = 0;
    }
    const filter = () => {
      found = FOTLibrary.search(index, state);
      active = -1;
      draw();
    };
    function turn(delta) { state.page += delta; active = -1; draw(); }
    const options = () => [...results.querySelectorAll('.fot-result')];
    // Arrow keys move the highlight, going on to the next page at the end of one.
    function move(delta, focus) {
      let at = active + delta;
      if (at >= options().length) { if (state.page >= pages() - 1) return; state.page++; draw(); at = 0; }
      else if (at < 0) { if (!state.page) { at = 0; } else { state.page--; draw(); at = PAGE - 1; } }
      active = at;
      options().forEach((b, i) => { b.tabIndex = i === at ? 0 : -1; b.classList.toggle('fot-active', i === at); });
      const target = options()[at];
      if (!target) return;
      target.scrollIntoView({ block: 'nearest' });
      if (focus) target.focus();
    }
    search.oninput = () => { state.q = search.value; state.page = 0; if (index) filter(); };
    search.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Enter') { e.preventDefault(); const b = options()[Math.max(0, active)]; if (b) b.click(); }
      else if (e.key === 'Escape' && search.value) { e.preventDefault(); search.value = ''; search.oninput(); }
    };
    // Only Up and Down are taken here. Left and Right still step Preview, and Page Up and Down the Live slides.
    results.onkeydown = e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault(); e.stopPropagation();
      const at = options().indexOf(document.activeElement);
      if (at >= 0) active = at;
      move(e.key === 'ArrowDown' ? 1 : -1, true);
    };
    category.onchange = () => { state.cat = Number(category.value); state.sub = -1; state.page = 0; fillFilters(); filter(); };
    subcategory.onchange = () => { state.sub = Number(subcategory.value); state.page = 0; filter(); };

    // The chosen item: its sections, each of which can be left out.
    async function open(id, sections, preview = true) {
      const turnNo = ++revision;
      state.id = id;
      for (const b of options()) b.setAttribute('aria-selected', String(b.dataset.id === id));
      chosen.replaceChildren(el('p', 'fot-hint', 'Opening…'));
      let doc;
      try { doc = await FOTLibrary.doc(id); }
      catch (error) {
        // Offline on the installed app, a Bible book is there only after it has been opened once.
        const why = /Could not load (KJV|ADB|BUGNA)\//.test(error.message) ? 'A Bible book it quotes is not saved on this device yet. Connect once and open it, then it works offline.' : error.message;
        if (turnNo === revision) chosen.replaceChildren(el('p', 'fot-hint', 'This item could not be opened: ' + why));
        return;
      }
      // Another item or tab was chosen while this one was loading.
      if (turnNo !== revision || !chosen.isConnected) return;
      if (!doc) return chosen.replaceChildren(el('p', 'fot-hint', 'This item is no longer available.'));
      const boxes = [];
      const apply = () => {
        const picked = boxes.map((b, i) => b.checked ? i : -1).filter(i => i >= 0);
        state.sections = picked.length === boxes.length ? undefined : picked;
        show({ type: 'lesson', id, ...(picked.length === boxes.length ? {} : { sections: picked }) }, doc.title);
      };
      const all = on => { boxes.forEach(b => { b.checked = on; }); apply(); };
      const head = el('div', 'fot-lib-head');
      head.append(el('span', 'fot-kind', FOTLibrary.label(id)), el('b', '', doc.title));
      const tools = el('div', 'fot-row'); tools.append(button('All sections', () => all(true)), button('None', () => all(false)));
      const list = el('div', 'fot-sections');
      list.append(...doc.sections.map((s, i) => {
        const label = el('label'), check = el('input'); check.type = 'checkbox'; check.checked = !sections || sections.includes(i);
        check.onchange = apply; boxes.push(check);
        label.append(check, el('span', '', s.heading + (s.art || s.visual ? ' (drawing)' : s.rows ? ' (table)' : '')));
        return label;
      }));
      state.sections = sections;
      chosen.replaceChildren(head, el('p', 'fot-hint', 'Teaching notes are written in English. Scripture follows the language: KJV, Ang Dating Biblia or Bugna.'), tools, list);
      if (preview) apply();
    }

    count.textContent = 'Loading the library…';
    loadLater(['library']).then(() => {
      if (!body.isConnected || !left.isConnected) return;
      index = FOT_LIBRARY;
      const wanted = data?.id || state.id;
      // Editing a schedule item: show its page of the whole list. No filter is left on to hide the next search.
      if (data?.id) Object.assign(state, { q: '', cat: -1, sub: -1 });
      search.value = state.q;
      fillFilters(); filter();
      if (data?.id) { const at = found.findIndex(x => x.id === data.id); if (at >= 0) { state.page = Math.floor(at / PAGE); draw(); } }
      // The Preview is set by whoever opened this tab, so only the section list is restored here.
      if (wanted && index.items.some(x => x[0] === wanted)) open(wanted, data ? data.sections : state.sections, false);
    }).catch(error => { count.textContent = ''; say('The Teaching Library could not load: ' + error.message); });
  }
  return Object.freeze({ mount, PAGE });
})();
