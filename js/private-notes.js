// Private Bible Notes. The owner imports his own file; it stays in this browser and is never part of the public app.
const PrivateNotes = (() => {
  const HOME = '#/study/notes', SIZE = 50;
  let data = null, asked = null;
  const store = (mode, act) => new Promise((ok, bad) => {
    const open = indexedDB.open('fot-private-notes', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('notes');
    open.onerror = () => bad(open.error);
    open.onsuccess = () => { const db = open.result, tx = db.transaction('notes', mode), r = act(tx.objectStore('notes')); tx.oncomplete = () => { db.close(); ok(r.result); }; tx.onerror = tx.onabort = () => { db.close(); bad(tx.error); }; };
  });
  const load = () => asked ||= store('readonly', s => s.get('bible-notes')).then(x => { data = x ? validate(x) : null; }).catch(() => { data = null; });
  function validate(x) {
    const text = v => typeof v === 'string';
    if (x?.format !== 'fot-private-notes' || x.version !== 1 || !text(x.title) || !Array.isArray(x.pages) || !x.pages.length || !Array.isArray(x.topics)) throw new Error('This is not a private Bible Notes file.');
    x.pages.forEach((p, i) => { if (p.n !== i + 1 || !Array.isArray(p.lines) || !p.lines.every(l => Array.isArray(l) && Number.isInteger(l[0]) && [0, 1, 2].includes(l[1]) && text(l[2])) || (p.review != null && !text(p.review)) || (p.image != null && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.image))) throw new Error('Page ' + (i + 1) + ' of the file is damaged.'); });
    if (!x.topics.every(t => text(t.t) && x.pages[t.n - 1])) throw new Error('The topic list is damaged.');
    return x;
  }
  const label = '<p class="hint">Private study notes of the owner, shown as written. They are not the teaching of this app. Test every statement by the King James Bible.</p>';
  function importView(el) {
    el.innerHTML = `<div class="page">${LessonView.crumb('#/study', 'Study')}<h1>Bible Notes</h1><p class="lead">This page shows your complete private notes. Choose the private Bible Notes file once on each device.</p><p><label class="btn main" for="pn-file">Choose Bible Notes file</label> <input id="pn-file" type="file" accept=".json,application/json"></p><p id="pn-status" class="hint" role="status" aria-live="polite">The file stays in this browser. It is not uploaded and is not part of the public app.</p></div>`;
    $('#pn-file', el).onchange = async e => {
      const status = $('#pn-status', el), file = e.target.files[0]; if (!file) return; status.textContent = 'Reading the file…';
      try {
        const next = validate(JSON.parse(await file.text())); data = next;
        try { await store('readwrite', s => s.put(next, 'bible-notes')); } catch { toast('The notes are open, but this browser could not save them.'); }
        if (location.hash.startsWith(HOME)) route();
      } catch (x) { status.textContent = x instanceof SyntaxError ? 'This is not a private Bible Notes file.' : x.message; }
    };
  }
  const plain = p => p.lines.map(l => l[2]).join(' ');
  function indexView(el) {
    const last = history.state?.privateNotes || { q: '', page: 0 }; let page = last.page;
    el.innerHTML = `<div class="page wide">${LessonView.crumb('#/study', 'Study')}<h1>${esc(data.title)}</h1><p class="lead">${data.pages.length} pages and ${data.topics.length} topics. Nothing was removed.</p>${label}
      <section class="section-panel name-directory" aria-label="Find a note"><div class="name-controls"><label>Search all notes<input id="pn-q" type="search" placeholder="Word, topic or verse" autocomplete="off"></label><label>Go to page<input id="pn-n" type="number" min="1" max="${data.pages.length}" inputmode="numeric"></label></div><p id="pn-count" class="hint" role="status" aria-live="polite"></p></section>
      <div id="pn-list"></div><nav id="pn-pages" class="name-pages" aria-label="Result pages"></nav><p><button type="button" class="btn" id="pn-remove">Remove notes from this device</button></p></div>`;
    const q = $('#pn-q', el); q.value = last.q;
    const draw = () => {
      const w = q.value.trim().toLowerCase(), words = w.split(/\s+/).filter(Boolean);
      const list = w ? data.pages.filter(p => { const t = plain(p).toLowerCase(); return words.every(x => t.includes(x)); }).map(p => { const t = plain(p), at = Math.max(0, t.toLowerCase().indexOf(words[0]) - 50); return { href: `${HOME}/${p.n}`, label: 'Page ' + p.n, description: (at ? '…' : '') + t.slice(at, at + 150) + '…' }; })
        : data.topics.map(x => ({ href: `${HOME}/${x.n}`, label: x.t, description: 'Page ' + x.n }));
      const total = Math.max(1, Math.ceil(list.length / SIZE)); page = Math.max(0, Math.min(page, total - 1));
      $('#pn-count', el).textContent = `${list.length} ${w ? 'pages found' : 'topics'}`;
      $('#pn-list', el).innerHTML = list.length ? LessonView.linkPanel(w ? 'Search results' : 'Topics in page order', list.slice(page * SIZE, page * SIZE + SIZE)) : '<p class="hint">Try another word.</p>';
      $('#pn-pages', el).innerHTML = total > 1 ? `<button type="button" class="btn" data-page="-1" ${page ? '' : 'disabled'}>Previous</button><span>${page + 1} of ${total}</span><button type="button" class="btn" data-page="1" ${page < total - 1 ? '' : 'disabled'}>Next</button>` : '';
      history.replaceState({ ...history.state, privateNotes: { q: q.value, page } }, '');
    };
    q.oninput = () => { page = 0; draw(); };
    $('#pn-n', el).onchange = e => { if (data.pages[e.target.value - 1]) location.hash = `${HOME}/${+e.target.value}`; };
    $('#pn-pages', el).onclick = e => { const b = e.target.closest('[data-page]'); if (b && !b.disabled) { page += +b.dataset.page; draw(); $('#pn-count', el).scrollIntoView({ block: 'nearest' }); } };
    $('#pn-remove', el).onclick = async () => { if (!confirm('Remove the private notes from this device? You can import the file again.')) return; try { await store('readwrite', s => s.delete('bible-notes')); data = null; route(); } catch { toast('The notes could not be removed.'); } };
    draw();
  }
  function pageView(el, p) {
    const link = n => data.pages[n - 1] && { href: `${HOME}/${n}`, label: n < p.n ? '← Page ' + n : 'Page ' + n + ' →' };
    const line = ([indent, style, text]) => style === 2 ? `<h2>${esc(text)}</h2>` : `<p class="pn-line" style="--in:${indent}">${style ? '<b>' : ''}${linkify(text)}${style ? '</b>' : ''}</p>`;
    const review = p.review ? `<div class="viewbox"><h2>Review of this page</h2>${p.review.split(/(?= (?:Rejected|Uncertain): )/).map(x => `<p>${linkify(x.trim())}</p>`).join('')}</div>` : '<p class="hint">This page has not been reviewed yet.</p>';
    el.innerHTML = `<div class="page">${LessonView.crumb(HOME, 'Bible Notes')}<h1>${esc(data.title)}: page ${p.n}</h1>${label}${review}<div class="pn-text">${p.lines.map(line).join('')}</div>${p.image ? `<h2>Picture of this page</h2><img class="pn-image" src="${p.image}" alt="Page ${p.n} with its drawing or table. The words are in the text above.">` : ''}${LessonView.navigation(link(p.n - 1), link(p.n + 1))}</div>`;
  }
  function view(el, [n]) {
    const page = location.hash;
    el.innerHTML = `<div class="page"><p class="hint" role="status">${t('loading')}</p></div>`;
    (data ? Promise.resolve() : load()).then(() => { if (location.hash !== page) return; if (!data) return importView(el); const p = data.pages[n - 1]; p ? pageView(el, p) : indexView(el); document.title = `${$('h1', el).textContent} · Foundation of Truth`; });
  }
  return Object.freeze({ view, validate });
})();
