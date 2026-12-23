// The verses of one Strong's number: a current verse, the full occurrence list, four editions in each.
// The list always comes from the KJV+ number tags; Tagalog and Cebuano show the same references.
// Highlighting follows the number tags in the KJV+ data, never the English spelling. Data is only read.
const WordVerses = (() => {
  const memory = {};                       // per number: what was open, kept while moving around the app
  const STEP = 30;
  // The panel starts in the Bible of the chosen language; English starts with the numbered KJV+.
  const own = () => ({ tl: 'adb', ceb: 'bugna' })[typeof LANG === 'string' ? LANG : 'en'] || 'plus';
  // King James text is never headed by a Tagalog or Cebuano book name; otherwise names follow the language.
  const named = mode => mode === 'adb' || mode === 'bugna' ? ED() : 'KJV';
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('fot-language', () => { for (const s of Object.values(memory)) s.currentMode = s.listMode = own(); });
  // [value, button, Bible files]. Only KJV text carries Strong's numbers.
  const EDITIONS_SHOWN = [['kjv', 'KJV', 'KJV'], ['plus', 'KJV+', 'KJV'], ['adb', 'Tagalog', 'ADB'], ['bugna', 'Cebuano', 'BUGNA']];
  const NOTE = "Tagalog and Cebuano have no Strong's numbers, so no word is highlighted.";

  // Only letters are counted, so the same positions fit the KJV text even where it differs in
  // apostrophes, hyphens (Beth-el), brackets or spacing.
  const letters = s => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

  // The words tagged with n, as letter positions in the KJV+ verse.
  function marked(plus, n, testament) {
    const ranges = [], re = /([^{}]*)((?:\{\d+\})+)/g;
    let all = '';
    for (const m of plus.matchAll(re)) {
      const before = all.length;
      all += letters(m[1]);
      if (all.length > before && m[2].match(/\d+/g).some(x => testament + x === n)) ranges.push([before, all.length]);
    }
    return { ranges, all: all + letters(plus.slice(plus.lastIndexOf('}') + 1)) };
  }

  // Plain KJV with the tagged words marked. Returns HTML; the words themselves are never changed.
  function kjvHtml(text, plus, n, testament) {
    const { ranges, all } = marked(plus, n, testament), own = letters(text);
    // The KJV+ data includes psalm titles, which the plain text leaves out.
    const shift = all === own ? 0 : all.includes(own) ? all.indexOf(own) : own.includes(all) ? -own.indexOf(all) : null;
    if (shift === null) return esc(text);
    const within = at => ranges.some(([a, z]) => at >= a && at < z);
    let at = shift, html = '', open = false;
    for (const ch of text) {
      const counts = /[\p{L}\p{N}]/u.test(ch);
      if (counts && !open && within(at)) { html += '<mark class="sn-hit">'; open = true; }
      if (counts && open && !within(at)) { html += '</mark>'; open = false; }
      html += esc(ch);
      if (counts) at++;
      if (open && !within(at)) { html += '</mark>'; open = false; }
    }
    return html + (open ? '</mark>' : '');
  }

  // A later choice wins: a slow book never overwrites what was chosen after it.
  async function fill(box, ref, mode, n) {
    const testament = ref.b < 40 ? 'H' : 'G', edition = EDITIONS_SHOWN.find(e => e[0] === mode) || EDITIONS_SHOWN[1], tagged = edition[2] === 'KJV';
    box.dataset.want = mode; box.translate = false;
    try {
      // A Bible edition and the KJV+ book load only when a verse of that book is shown in them.
      const [plusBook, book] = await Promise.all([tagged ? loadPlus(ref.b) : null, loadBook(edition[2], ref.b)]);
      if (box.dataset.want !== mode) return;
      const plus = plusBook?.[ref.c - 1]?.[ref.v - 1] || '', text = book[ref.c - 1]?.[ref.v - 1] || '';
      box.className = 'wv-' + mode + (mode === 'plus' ? ' plus' : '');
      box.lang = mode === 'adb' ? 'fil' : mode === 'bugna' ? 'ceb' : 'en';
      if (mode === 'plus') {
        box.innerHTML = plusHtml(plus, testament);
        for (const a of box.querySelectorAll('.sn')) if (a.dataset.s.split(',').includes(n)) a.classList.add('sn-hit');
      } else if (tagged) {
        const html = kjvHtml(text, plus, n, testament);
        const why = html.includes('<mark') ? '' : marked(plus, n, testament).ranges.length ? 'Not marked in this text. Choose KJV+ to see the word.' : 'No English word of its own in this verse.';
        box.innerHTML = html + (why ? ` <span class="hint">(${why})</span>` : '');
      } else box.innerHTML = text ? esc(text) : '<span class="hint">This edition has no text for this reference.</span>';
    } catch { if (box.dataset.want === mode) box.innerHTML = '<span class="hint">This Bible text could not be loaded.</span>'; }
  }

  function show(root, entry, refs) {
    if (!refs.length) return;
    loadStyle('word-verses');
    const n = entry.n, state = memory[n] ||= { current: 0, currentMode: own(), listMode: own(), shown: STEP };
    const make = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
    const button = (text, action) => { const b = make('button', 'btn', text); b.type = 'button'; b.onclick = action; return b; };
    // Four edition buttons for one part of the page. Choosing one never changes the reference.
    const modes = (label, key, changed) => {
      const group = make('span', 'wv-modes'); group.setAttribute('role', 'group'); group.setAttribute('aria-label', label);
      const both = EDITIONS_SHOWN.map(([value, text]) => {
        const b = button(text, () => { state[key] = value; paint(); changed(); }); b.dataset.mode = value; return b;
      });
      const paint = () => both.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === state[key])));
      const note = make('span', 'hint wv-note', NOTE);
      const tell = () => { note.hidden = state[key] !== 'adb' && state[key] !== 'bugna'; };
      paint(); tell(); group.append(...both);
      group.addEventListener('click', tell);
      const holder = make('div', 'wv-choose'); holder.append(group, note); return holder;
    };

    const current = make('section', 'wv-current'), currentHead = make('div', 'wv-head'), title = make('h3'), currentText = make('p');
    currentText.setAttribute('aria-live', 'polite');
    const drawCurrent = () => {
      const ref = refs[state.current];
      title.innerHTML = refLink(ref, refName(ref, named(state.currentMode)));
      return fill(currentText, ref, state.currentMode, n);
    };
    currentHead.append(title, modes('Current verse text', 'currentMode', drawCurrent));
    current.append(make('h2', '', 'Current Bible Verse'), currentHead, currentText);

    const listHead = make('div', 'wv-head'), list = make('ul', 'xl wv-list');
    const select = (i, row) => {
      state.current = i;
      list.querySelectorAll('li[aria-current]').forEach(x => x.removeAttribute('aria-current'));
      row.setAttribute('aria-current', 'true');
      drawCurrent();
      current.scrollIntoView({ block: 'nearest' });
    };
    const item = (ref, i) => {
      const li = make('li'), pick = make('button', 'ref wv-pick', refName(ref, named(state.listMode))), text = make('p');
      pick.type = 'button'; pick.translate = false;
      if (i === state.current) li.setAttribute('aria-current', 'true');
      // A Strong's number opens the dictionary; anywhere else on the row selects the verse.
      li.onclick = event => { if (!event.target.closest('a')) select(i, li); };
      li.append(pick, text); li.dataset.i = i;
      return li;
    };
    let drawn = 0;
    const more = count => {
      const rows = refs.slice(drawn, drawn + count).map((ref, k) => item(ref, drawn + k));
      list.append(...rows);
      rows.forEach(li => fill(li.lastChild, refs[li.dataset.i], state.listMode, n));
      drawn += rows.length; state.shown = Math.max(STEP, drawn);
      next.hidden = all.hidden = drawn >= refs.length;
    };
    const next = button('Show more', () => more(STEP)), all = button('Show all ' + refs.length.toLocaleString('en') + ' verses', () => more(refs.length));
    listHead.append(make('h2', '', refs.length.toLocaleString('en') + (refs.length === 1 ? ' verse with this word' : ' verses with this word')),
      modes('Occurrence list text', 'listMode', () => list.querySelectorAll('li').forEach(li => { li.firstChild.textContent = refName(refs[li.dataset.i], named(state.listMode)); fill(li.lastChild, refs[li.dataset.i], state.listMode, n); })));
    root.replaceChildren(current, listHead, list, next, all);
    drawCurrent(); more(state.shown);
  }
  return { show, marked, kjvHtml };
})();
