// Private Bible Notes. The owner imports his own file; it stays in this browser and is never part of the public app.
const PrivateNotes = (() => {
  const HOME = '#/study/notes', SIZE = 50, FIRST = 5;
  let data = null, asked = null;
  const store = (mode, act) => new Promise((ok, bad) => {
    const open = indexedDB.open('fot-private-notes', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('notes');
    open.onerror = () => bad(open.error);
    open.onsuccess = () => { const db = open.result, tx = db.transaction('notes', mode), r = act(tx.objectStore('notes')); tx.oncomplete = () => { db.close(); ok(r.result); }; tx.onerror = tx.onabort = () => { db.close(); bad(tx.error); }; };
  });
  const load = () => asked ||= store('readonly', s => s.get('bible-notes')).then(x => { data = x ? validate(x) : null; mark(); }).catch(() => { data = null; });
  // Remembers only that notes exist here, so that the Bible does not load this part for other readers.
  const mark = () => { try { data ? localStorage.setItem('fot-private-notes', '1') : localStorage.removeItem('fot-private-notes'); } catch { /* the notes still work on their own page */ } };
  function validate(x) {
    const text = v => typeof v === 'string';
    if (x?.format !== 'fot-private-notes' || x.version !== 1 || !text(x.title) || !Array.isArray(x.pages) || !x.pages.length || !Array.isArray(x.topics)) throw new Error('This is not a private Bible Notes file.');
    x.pages.forEach((p, i) => { if (p.n !== i + 1 || !Array.isArray(p.lines) || !p.lines.every(l => Array.isArray(l) && Number.isInteger(l[0]) && [0, 1, 2].includes(l[1]) && text(l[2])) || (p.review != null && !text(p.review)) || (p.image != null && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.image))) throw new Error('Page ' + (i + 1) + ' of the file is damaged.'); });
    if (x.links != null && !(Array.isArray(x.links) && x.links.every(l => Array.isArray(l) && l.length === 6 && l.every(n => Number.isInteger(n) && n >= 0) && x.pages[l[0] - 1] && l[1] <= x.pages[l[0] - 1].lines.length && BIBLE_BOOKS[l[2] - 1] && l[3] <= BIBLE_BOOKS[l[2] - 1].counts.length))) throw new Error('The Bible links of the file are damaged.');
    if (!x.topics.every(t => text(t.t) && x.pages[t.n - 1])) throw new Error('The topic list is damaged.');
    return x;
  }
  const label = '<p class="hint">Private study notes of the owner, shown as written. They are not the teaching of this app. Test every statement by the King James Bible.</p>';
  function importView(el) {
    el.innerHTML = `<div class="page">${LessonView.crumb('#/study', 'Study')}<h1>Bible Notes</h1><p class="lead">This page shows your complete private notes. Choose the private Bible Notes file once on each device.</p><p><label class="btn main" for="pn-file">Choose Bible Notes file</label> <input id="pn-file" type="file" accept=".json,application/json"></p><p id="pn-status" class="hint" role="status" aria-live="polite">The file stays in this browser. It is not uploaded and is not part of the public app.</p></div>`;
    $('#pn-file', el).onchange = async e => {
      const status = $('#pn-status', el), file = e.target.files[0]; if (!file) return; status.textContent = 'Reading the file…';
      try {
        const next = validate(JSON.parse(await file.text())); data = next; mark();
        try { await store('readwrite', s => s.put(next, 'bible-notes')); } catch { toast('The notes are open, but this browser could not save them.'); }
        if (location.hash.startsWith(HOME)) route();
      } catch (x) { status.textContent = x instanceof SyntaxError ? 'This is not a private Bible Notes file.' : x.message; }
    };
  }
  const plain = p => p.lines.map(l => l[2]).join(' ');
  function indexView(el) {
    const last = history.state?.privateNotes || { q: '', page: 0 }; let page = last.page;
    el.innerHTML = `<div class="page wide">${LessonView.crumb('#/study', 'Study')}<h1>${esc(data.title)}</h1><p class="lead">${data.pages.length} pages and ${data.topics.length} topics. Nothing was removed.</p>${data.links ? '<p>These notes are also in the Bible. Open a chapter to see its notes under the text, or tap a verse.</p>' : '<p class="viewbox">This is an older notes file. To see the notes in the Bible, remove it below and choose the new file.</p>'}${label}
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
    $('#pn-remove', el).onclick = async () => { if (!confirm('Remove the private notes from this device? You can import the file again.')) return; try { await store('readwrite', s => s.delete('bible-notes')); data = null; mark(); route(); } catch { toast('The notes could not be removed.'); } };
    draw();
  }
  function pageView(el, p) {
    const link = n => data.pages[n - 1] && { href: `${HOME}/${n}`, label: n < p.n ? '← Page ' + n : 'Page ' + n + ' →' };
    const line = ([indent, style, text]) => style === 2 ? `<h2>${esc(text)}</h2>` : `<p class="pn-line" style="--in:${indent}">${style ? '<b>' : ''}${linkify(text)}${style ? '</b>' : ''}</p>`;
    const review = p.review ? `<div class="viewbox"><h2>Review of this page</h2>${p.review.split(/(?= (?:Rejected|Uncertain): )/).map(x => `<p>${linkify(x.trim())}</p>`).join('')}</div>` : '<p class="hint">This page has not been reviewed yet.</p>';
    el.innerHTML = `<div class="page">${LessonView.crumb(HOME, 'Bible Notes')}<h1>${esc(data.title)}: page ${p.n}</h1>${label}${review}<div class="pn-text">${p.lines.map(line).join('')}</div>${p.image ? `<h2>Picture of this page</h2><img class="pn-image" src="${p.image}" alt="Page ${p.n} with its drawing or table. The words are in the text above.">` : ''}${LessonView.navigation(link(p.n - 1), link(p.n + 1))}</div>`;
  }
  // ---- Notes beside the Bible. A place is [page, line, book, chapter, verse, last verse]; line 0 comes from the page review. ----
  const ready = () => data ? Promise.resolve() : load();
  const title = p => p.title || data.topics.findLast(t => t.n <= p.n)?.t || data.title;
  // The line with the reference, the line it belongs to, and the lines that continue it.
  function excerpt(p, at) {
    const show = new Set();
    for (const n of at) {
      let i = n - 1, a = i; const L = p.lines; show.add(i);
      while (a > 0 && i - a < 3 && L[a][0] > 0 && L[a][1] !== 2) { a--; show.add(a); if (L[a][0] < L[i][0]) break; }
      for (let z = i + 1; z < L.length && z - i <= 4 && L[z][1] !== 2; z++) show.add(z);
    }
    const s = [...show].sort((a, b) => a - b), least = Math.min(...s.map(i => p.lines[i][0]));
    return s.map((i, k) => `${k && i > s[k - 1] + 1 ? '<p class="pn-line">…</p>' : ''}<p class="pn-line" style="--in:${p.lines[i][0] - least}">${p.lines[i][1] ? '<b>' : ''}${linkify(p.lines[i][2])}${p.lines[i][1] ? '</b>' : ''}</p>`).join('');
  }
  const group = links => { const m = new Map(); links.forEach(l => { m.has(l[0]) || m.set(l[0], new Set()); if (l[1]) m.get(l[0]).add(l[1]); }); return [...m].sort((a, b) => !a[1].size - !b[1].size || a[0] - b[0]); };
  const pages = n => `${n} ${n === 1 ? 'page' : 'pages'}`;
  function article([n, at]) {
    const p = data.pages[n - 1];
    return `<article class="pn-note"><h4><a href="${HOME}/${n}">Page ${n}: ${esc(title(p))}</a></h4>${at.size ? excerpt(p, [...at].slice(0, 6)) : '<p class="hint">This page teaches on this passage. Open the page to read it.</p>'}</article>`;
  }
  // Long lists open in steps, so that a phone never draws hundreds of notes at once.
  function fill(box, list) {
    let n = 0;
    const more = document.createElement('button'); more.type = 'button'; more.className = 'btn';
    const add = () => { more.insertAdjacentHTML('beforebegin', list.slice(n, n + FIRST).map(article).join('')); n += FIRST; more.hidden = n >= list.length; more.textContent = `Show more (${list.length - n})`; };
    box.append(more); more.onclick = add; add();
  }
  function part(box, name, list) {
    const d = document.createElement('details'); d.className = 'pn-part'; d.innerHTML = `<summary>${esc(name)} (${pages(list.length)})</summary>`;
    d.addEventListener('toggle', () => { if (d.open && !d.dataset.done) { d.dataset.done = 1; fill(d, list); } });
    box.append(d);
  }
  const owner = '<p class="hint">Your private notes, shown as written. Test every statement by the King James Bible.</p>';
  let jump = false;
  const goChapter = () => { jump = false; const box = $('#pn-chapter'), bar = $('.bbar'); if (!box) return; box.style.scrollMarginTop = (bar ? (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight : 60) + 10 + 'px'; box.scrollIntoView({ block: 'start' }); };
  function verse(box, r) {
    return ready().then(() => {
      if (!box.isConnected || !data?.links) return;
      const last = r.c2 === r.c ? r.v2 : r.v, all = data.links.filter(l => l[2] === r.b), list = group(all.filter(l => l[3] === r.c && l[4] && l[4] <= last && l[5] >= r.v));
      const chapter = group(all.filter(l => l[3] === r.c)).length; if (!chapter) return;
      box.className = 'verse-section'; box.innerHTML = `<h3>Bible Notes (${pages(list.length)})</h3>${list.length ? owner : '<p class="hint">No page names this verse.</p>'}<div></div><p><a class="btn" href="#/bible/${r.b}/${r.c}" data-pn-chapter>All notes on ${esc(bookName(r.b))} ${r.c} (${pages(chapter)})</a></p>`;
      if (list.length) fill($('div', box), list);
      $('[data-pn-chapter]', box).onclick = e => { closePanel(); if (e.currentTarget.getAttribute('href') === location.hash && $('#pn-chapter h2')) { e.preventDefault(); goChapter(); } else jump = true; };
    });
  }
  function chapter(box, b, c) {
    return ready().then(() => {
      if (!box.isConnected || !data?.links) return;
      const all = data.links.filter(l => l[2] === b), here = all.filter(l => l[3] === c), whole = group(here.filter(l => !l[4])), book = group(all.filter(l => !l[3]));
      const other = BIBLE_BOOKS[b - 1].counts.map((_, i) => [i + 1, group(all.filter(l => l[3] === i + 1)).length]).filter(x => x[1]);
      box.className = 'section-panel'; box.innerHTML = `<h2>Bible Notes: ${esc(bookName(b))} ${c}</h2>${here.length || book.length ? owner : '<p class="hint">Your notes do not name this chapter.</p>'}<div></div>`;
      const list = $('div', box);
      if (whole.length) part(list, 'The whole chapter', whole);
      const count = new Map(); here.filter(l => l[4]).forEach(l => { for (let v = l[4]; v <= l[5]; v++) { count.has(v) || count.set(v, new Set()); count.get(v).add(l[0]); } });
      count.forEach((set, v) => $(`#text #v${v} span`)?.insertAdjacentHTML('beforeend', ` <small class="xn" title="Your Bible Notes: ${pages(set.size)}">✎${set.size}</small>`));
      const verses = new Map(); here.filter(l => l[4]).forEach(l => { const k = l[4] + (l[5] > l[4] ? '-' + l[5] : ''); verses.has(k) || verses.set(k, []); verses.get(k).push(l); });
      [...verses].sort((x, y) => parseInt(x[0]) - parseInt(y[0]) || x[1][0][5] - y[1][0][5]).forEach(([k, l]) => part(list, `Verse ${k}`, group(l)));
      if (book.length) part(list, `The book of ${bookName(b)}`, book);
      if (other.length > 1) box.insertAdjacentHTML('beforeend', `<h3>Notes in other chapters of ${esc(bookName(b))}</h3><p>${other.filter(x => x[0] !== c).map(([n, k]) => `<a class="chip" href="#/bible/${b}/${n}">${n} <small>(${k})</small></a>`).join('')}</p>`);
      if (jump) goChapter();
    });
  }
  function view(el, [n]) {
    const page = location.hash;
    el.innerHTML = `<div class="page"><p class="hint" role="status">${t('loading')}</p></div>`;
    ready().then(() => { if (location.hash !== page) return; if (!data) return importView(el); const p = data.pages[n - 1]; p ? pageView(el, p) : indexView(el); document.title = `${$('h1', el).textContent} · Foundation of Truth`; });
  }
  return Object.freeze({ view, validate, verse, chapter });
})();
