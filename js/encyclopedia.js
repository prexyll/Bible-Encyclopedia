// Biblical and Theological Glossary, People and Places profiles, and the drawing connections.
// The list and links come from data/encyclopedia-index.js; the long text is in data/encyclopedia-{terms,people,places}.js.
// Both are generated from the SQLite master (tools/fot_encyclopedia.py). The 28 earlier terms stay in data/terms.js
// and the timeline names stay in data/history.js; nothing is copied.
const Encyclopedia = (() => {
  const data = () => ENCYCLOPEDIA;
  const BASIS = { scripture: 'Bible', interpretation: 'Interpretation', history: 'History', tradition: 'Tradition', uncertain: 'Not certain' };
  const basis = b => `<span class="basis basis-${b}">${BASIS[b]}</span>`;
  const catTitle = (scope, code) => (data().categories[scope].find(c => c[0] === code) || ['', code])[1];
  const catsOf = (kind, name) => data().assign[kind][name] || [];
  const catChips = (kind, name) => {
    const scope = kind === 'term' ? 'term' : 'name', list = catsOf(kind, name);
    return list.length ? `<p class="enc-cats">${list.map(c => `<span class="enc-cat">${esc(catTitle(scope, c))}</span>`).join('')}</p>` : '';
  };
  const entry = (kind, key, by = 'slug') => data().entries[kind].find(x => x[by] === key);
  const detail = (kind, id) => (kind === 'term' ? (typeof ENCYCLOPEDIA_TERMS === 'undefined' ? null : ENCYCLOPEDIA_TERMS)
    : kind === 'person' ? (typeof ENCYCLOPEDIA_PEOPLE === 'undefined' ? null : ENCYCLOPEDIA_PEOPLE)
    : (typeof ENCYCLOPEDIA_PLACES === 'undefined' ? null : ENCYCLOPEDIA_PLACES))?.[id];

  // ---------- Terms ----------
  // Every term: the 28 earlier ones, then any new one that has a written entry.
  function terms() {
    const written = new Map(data().entries.term.map(e => [e.slug, e]));
    const list = TERMS.map(x => { const id = slug(x.t), e = written.get(id); written.delete(id); return { slug: id, t: x.t, d: e ? e.d : x.d, old: x, e }; });
    for (const e of written.values()) list.push({ slug: e.slug, t: e.t, d: e.d, e });
    return list.sort((a, b) => a.t.localeCompare(b.t));
  }
  const termNamed = title => terms().find(x => x.t === title);
  const termChip = title => { const x = termNamed(title); return x ? `<a class="chip" href="#/study/term/${x.slug}">${esc(x.t)}</a>` : `<span class="chip enc-later">${esc(title)}</span>`; };

  const state = { q: '', cat: '', letter: '' };
  function termList(el) {
    const all = terms(), cats = data().categories.term.filter(([code]) => all.some(x => catsOf('term', x.t).includes(code)));
    const letters = new Set(all.map(x => x.t[0].toUpperCase()));
    LessonView.mount(el, `<h1>Terms</h1>${langNote()}<p class="hint">Biblical and theological terms. ${all.length} terms.</p>
      <section class="section-panel name-directory" aria-label="Terms directory">
        <div class="name-controls enc-controls">
          <label>Search<input id="term-search" type="search" placeholder="Search a term or its meaning" autocomplete="off"></label>
          <label>Category<select id="term-cat"><option value="">All categories</option>${cats.map(([code, title]) => `<option value="${code}">${esc(title)}</option>`).join('')}</select></label>
        </div>
        <div class="enc-az" id="term-az" role="group" aria-label="First letter"><button type="button" data-letter="">All</button>${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => `<button type="button" data-letter="${c}" ${letters.has(c) ? '' : 'disabled'}>${c}</button>`).join('')}</div>
        <p id="term-count" class="hint" role="status" aria-live="polite"></p>
        <div id="term-results" class="cards"></div>
      </section>`, LessonView.crumb('#/study', 'Study'));
    const search = $('#term-search', el), cat = $('#term-cat', el), az = $('#term-az', el), results = $('#term-results', el), count = $('#term-count', el);
    search.value = state.q; cat.value = state.cat;
    const render = () => {
      const q = state.q.trim().toLocaleLowerCase();
      const found = all.filter(x => (!state.letter || x.t[0].toUpperCase() === state.letter)
        && (!state.cat || catsOf('term', x.t).includes(state.cat))
        && (!q || `${x.t} ${x.d} ${x.old ? x.old.x : ''}`.toLocaleLowerCase().includes(q)));
      count.textContent = found.length === all.length ? `${all.length} terms` : found.length ? `Showing ${found.length} of ${all.length} terms` : 'No matching terms';
      results.innerHTML = found.map(x => `<a class="card" href="#/study/term/${x.slug}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span></a>`).join('');
      $$('[data-letter]', az).forEach(b => b.setAttribute('aria-pressed', b.dataset.letter === state.letter));
    };
    search.oninput = () => { state.q = search.value; render(); };
    cat.onchange = () => { state.cat = cat.value; render(); };
    az.onclick = e => { const b = e.target.closest('[data-letter]'); if (b && !b.disabled) { state.letter = b.dataset.letter; render(); } };
    render();
  }

  // ---------- Written entries ----------
  const quotes = (refs, max) => LessonView.passages(refs.map(parseRef).filter(Boolean), { max });
  const wordCard = ([id, lemma, translit, ref, english, meaning]) => `<div class="word"><b lang="${id[0] === 'H' ? 'he' : 'el'}">${esc(lemma)}</b><span>${esc(translit)}</span><a href="#/words/${id}">${id}</a>
    <p><b class="enc-eng">“${esc(english)}”</b> ${linkify(`(${ref})`)} ${esc(meaning)}</p></div>`;
  function block([type, body]) {
    if (type === 'p') return `<p>${linkify(body)}</p>`;
    if (type === 'ul' || type === 'ol') return `<${type}>${body.map(x => `<li>${linkify(x)}</li>`).join('')}</${type}>`;
    if (type === 'refs') return `<p class="enc-refs"><span class="hint">Read:</span> ${body.map(x => { const r = parseRef(x); return r ? refLink(r) : esc(x); }).join(' ')}</p>`;
    if (type === 'words') return body.map(wordCard).join('');
    const [head, ...rows] = body;
    return `<div class="tblw"><table class="ltbl"><thead><tr>${head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${linkify(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const sections = d => d.sections.map(s => `<section class="enc-sec" data-field="${esc(s.f)}"><h2>${esc(s.h)} ${basis(s.basis)}</h2>${s.blocks.map(block).join('')}</section>`).join('');
  const group = (title, html) => html ? `<section class="enc-sec"><h2>${title}</h2><div>${html}</div></section>` : '';
  const linked = (d, type) => d.links.filter(l => l[0] === type).map(l => l[1]);
  const theologyChips = list => typeof THEOLOGY === 'undefined' ? '' : list.map(n => theoById(n)).filter(Boolean).map(theoChip).join('');
  const lessonChips = list => list.map(n => LESSONS.find(l => l[0] === +n)).filter(Boolean).map(lChip).join('');
  const prophecyChips = list => list.map(pById).filter(Boolean).map(pChip).join('');
  const eventChips = list => list.map(id => HISTORY.find(e => e.id === id)).filter(Boolean).map(e => `<a class="chip" href="#/time" data-ev="${e.id}">${esc(e.title)}</a>`).join('');
  const mapChips = list => list.map(id => `<a class="chip" href="#/map/bible/${encodeURIComponent(id)}" data-map-title="${esc(id)}">Bible map</a>`).join('');
  // Map titles come from the map's own list, which loads after the page.
  function nameMaps(root) {
    const links = $$('[data-map-title]', root);
    if (!links.length) return;
    loadLater(['atlas']).then(() => {
      const list = new Map(Atlas.list().map(e => [e.id, e.t]));
      for (const a of links) if (list.has(a.dataset.mapTitle)) a.textContent = 'Map: ' + list.get(a.dataset.mapTitle);
    }).catch(() => {});
  }
  const studyChips = list => list.map(id => `<a class="chip" href="#/study/comparative/${encodeURIComponent(id)}" data-study="${esc(id)}">Comparative study</a>`).join('');
  // Study titles come from the Comparative Religion file, which loads after the page.
  function nameStudies(root) {
    const links = $$('[data-study]', root);
    if (!links.length) return;
    loadLater(['comparative']).then(() => {
      for (const a of links) a.textContent = FOT_COMPARATIVE.studies.find(x => x.slug === a.dataset.study)?.title || a.textContent;
    }).catch(() => {});
  }
  const wireTime = root => $$('[data-ev]', root).forEach(a => a.onclick = () => { TL.goto = 'ev:' + a.dataset.ev; });

  // ---------- Drawings, from the one central record ----------
  const drawingIds = (type, target) => Object.entries(data().drawings).filter(([, links]) => links.some(([k, v]) => k === type && v === target)).map(([n]) => +n);
  const thumbs = ids => ids.length ? `<div class="fot-gallery">${ids.map(id => FOTVisuals.get(id)).filter(Boolean).map(v =>
    `<a href="#/study/visuals/${v.id}">${FOTVisuals.svg(v.id).replace(/<a [^>]*>|<\/a>/g, '')}<span>${esc(v.title)}</span><small class="hint">${esc(v.label || '')}</small></a>`).join('')}</div>` : '';
  const drawingSection = ids => typeof FOTVisuals === 'undefined' || !ids.length ? '' : group(ids.length > 1 ? 'Drawings' : 'Drawing', thumbs(ids));

  // The links of one drawing, shown on its own page.
  function drawingLinks(v) {
    const links = data().drawings[v.id] || [], of = type => links.filter(l => l[0] === type).map(l => l[1]);
    const names = type => of(type).map(n => `<a class="chip" href="#/study/name/${encodeURIComponent(n)}">${esc(n)}</a>`).join('');
    return group('Biblical terms', of('term').map(termChip).join('')) + group('People', names('person')) + group('Places', names('place'))
      + group('Prophecy', of('prophecy').map(pById).filter(Boolean).map(pChip).join('')) + group('Timeline', eventChips(of('event'))) + group('Bible maps', mapChips(of('map')));
  }

  let verseIndex;
  // Which drawings and written entries name this verse.
  function atVerse(b, c, v) {
    verseIndex ||= {
      drawings: FOTVisuals.all().map(x => ({ id: x.id, refs: x.all.map(parseRef).filter(Boolean) })),
      entries: ['term', 'person', 'place'].flatMap(kind => data().entries[kind].map(e => ({ kind, e, refs: e.refs.map(parseRef).filter(Boolean) }))),
    };
    const hit = x => x.refs.some(r => covers(r, b, c, v));
    return { drawings: verseIndex.drawings.filter(hit).map(x => x.id), entries: verseIndex.entries.filter(hit) };
  }

  // ---------- Connections the other way: from a lesson, word, map or prophecy back to the entries ----------
  // Worked out from the entries themselves, so there is no second list to keep.
  const KINDS = ['term', 'person', 'place'];
  const every = () => KINDS.flatMap(kind => data().entries[kind].map(e => ({ kind, e })));
  let backLinks;
  function backIndex_() {
    if (backLinks) return backLinks;
    backLinks = new Map();
    const add = (key, x) => { if (!backLinks.has(key)) backLinks.set(key, new Set()); backLinks.get(key).add(x); };
    for (const x of every()) {
      const d = detail(x.kind, x.e.slug);
      if (!d) continue;
      for (const [type, target] of d.links) add(type + ':' + target, x);
      // A number given beside a name's meaning, such as “(H3389)”.
      for (const fact of d.facts || []) for (const m of String(fact[1]).matchAll(/\(([HG]\d+)\)/g)) add('word:' + m[1], x);
      for (const s of d.sections) for (const [type, body] of s.blocks) if (type === 'words') for (const w of body) add('word:' + w[0], x);
    }
    // The earlier terms keep their Strong's numbers in data/terms.js.
    for (const x of every()) if (x.kind === 'term') for (const n of TERMS.find(y => slug(y.t) === x.e.slug)?.w || []) add('word:' + n, x);
    return backLinks;
  }
  const linking = (type, target) => [...(backIndex_().get(type + ':' + target) || [])];
  // Entries whose main Scripture is in one book of the Bible.
  const inBook = b => every().filter(x => x.e.refs.some(r => parseRef(r)?.b === +b));
  function fromMap(id) {
    const event = Atlas.list().find(e => String(e.id) === String(id)), places = new Set(event?.p || []);
    const here = every().filter(x => x.kind === 'place' && x.e.m?.some(p => places.has(p)));
    return [...new Set([...here, ...linking('map', id)])];
  }
  // The people and places a Gospel Chronology event names in its own record ({who, at, title}).
  function fromGospel({ who = '', at = '', title = '' }) {
    const people = data().entries.person, places = data().entries.place, found = [];
    const person = name => { const e = people.find(x => x.n === name || x.t === name || x.a?.includes(name)); if (e) found.push({ kind: 'person', e }); };
    const names = who.split(/[,;]/).map(x => x.trim().replace(/^(A|An|The) /, '')).filter(Boolean);
    const circle = /\b(Peter|James|beloved)\b/.test(who) || /not against us/.test(title);
    for (const name of names) {
      if (name === 'John') person(circle ? 'John' : 'John the Baptist');
      else if (name === 'James') person(/John|Peter/.test(who) ? 'James' : 'James (brother of the Lord)');
      else if (name === 'Mary') person(/Martha|Lazarus/.test(who) ? 'Mary of Bethany' : 'Mary');
      else if (name === 'Joseph') person(/Arimath/.test(title) ? 'Joseph of Arimathaea' : 'Joseph of Nazareth');
      else if (name === 'Simon') { if (!/anoint/i.test(title)) person('Peter'); }
      else if (name === 'Herod') person(/wise men|Egypt/i.test(title) ? 'Herod the Great' : 'Herod Antipas');
      else person({ Judas: 'Judas Iscariot', Pilate: 'Pontius Pilate', Centurion: '' }[name] ?? name);
    }
    for (const e of places) {
      const forms = [e.n, ...(e.a || [])].map(x => x.replace(/ \(.*/, ''));
      if (forms.some(x => new RegExp('\\b' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(at))) found.push({ kind: 'place', e });
    }
    return [...new Map(found.map(x => [x.kind + x.e.slug, x])).values()];
  }
  const entryChip = ({ kind, e }) => kind === 'term' ? `<a class="chip" href="#/study/term/${e.slug}">${esc(e.t)}</a>` : `<a class="chip" href="#/study/name/${encodeURIComponent(e.n)}">${esc(e.t)}</a>`;
  // Related entries, grouped; a long group shows the first forty and opens for the rest.
  function entryGroups(all) {
    const found = [...new Map(all.map(x => [x.kind + ':' + x.e.slug, x])).values()];
    return [['person', 'People'], ['place', 'Places'], ['term', 'Biblical terms']].map(([kind, title]) => {
      const list = found.filter(x => x.kind === kind).sort((a, b) => a.e.t.localeCompare(b.e.t));
      if (!list.length) return '';
      const rest = list.slice(40);
      return `<section class="verse-section"><h3>${title} (${list.length})</h3><div>${list.slice(0, 40).map(entryChip).join('')}</div>${rest.length ? `<details><summary>Show ${rest.length} more</summary><div>${rest.map(entryChip).join('')}</div></details>` : ''}</section>`;
    }).join('');
  }

  // Fill a waiting box: a verse, a prophecy, a timeline or map event, a lesson, a word, a book or a Gospel event.
  function connect(box, kind, id) {
    const list = (title, html) => html ? `<section class="verse-section"><h3>${title}</h3><div>${html}</div></section>` : '';
    if (kind === 'verse') {
      const found = atVerse(id.b, id.c, id.v);
      const shown = new Set(termsAt(id.b, id.c, id.v).map(x => x.t));
      const newTerms = found.entries.filter(x => x.kind === 'term' && !shown.has(x.e.t)).map(x => x.e.t);
      const names = found.entries.filter(x => x.kind !== 'term').map(x => `<a class="chip" href="#/study/name/${encodeURIComponent(x.e.n)}">${esc(x.e.t)}</a>`).join('');
      box.innerHTML = list(`Drawings (${found.drawings.length})`, thumbs(found.drawings)) + list('More terms', newTerms.map(termChip).join('')) + list('People and places', names);
      return;
    }
    const ids = ['map', 'prophecy', 'event'].includes(kind) ? drawingIds(kind, id) : [];
    const found = kind === 'survey' ? inBook(id) : kind === 'gospel' ? fromGospel(id) : kind === 'map' ? fromMap(id) : linking(kind, id);
    const groups = entryGroups(found);
    box.innerHTML = (ids.length ? `<h3>${ids.length > 1 ? 'Drawings' : 'Drawing'}</h3>${thumbs(ids)}` : '') + (groups ? `<h2>Related in the encyclopedia</h2>${groups}` : '');
  }

  // ---------- Term page ----------
  // Returns false when the term has no written entry, so the earlier term page is shown.
  function termPage(el, id) {
    const e = entry('term', id), d = e && detail('term', id);
    if (!d) return false;
    const old = TERMS.find(x => slug(x.t) === id), all = terms(), i = all.findIndex(x => x.slug === id);
    const related = linked(d, 'term');
    LessonView.mount(el, `<h1>${esc(e.t)}</h1>${catChips('term', e.n)}<p class="lead">${esc(e.d)}</p>${langNote()}
      ${old?.p ? `<div class="one">${pThumb(pById(old.p))}</div>` : ''}
      <h2>Main Scripture</h2>${quotes(e.refs, 8)}
      ${old ? `<p class="enc-refs"><span class="hint">Key verses:</span> ${refLinks(old.r)}</p>` : ''}
      ${sections(d)}
      ${old?.v ? `<div class="viewbox"><h2>Other views</h2><p>The teaching above is Biblical Truth — Rightly Divided.</p><p>${esc(old.v)}</p></div>` : ''}
      ${group('Related terms', related.map(termChip).join(''))}
      ${group('Theology lessons', theologyChips(linked(d, 'theology')))}
      ${group('Comparative Religion', studyChips(linked(d, 'comparative')))}
      ${group(t('lessons'), lessonChips([...new Set([...linked(d, 'lesson'), ...(old?.l || []).map(String)])]))}
      ${group(t('prophecy'), linked(d, 'prophecy').map(pById).filter(Boolean).map(pChip).join(''))}
      ${drawingSection(drawingIds('term', e.n))}
      ${LessonView.navigation(all[i - 1] && { href: '#/study/term/' + all[i - 1].slug, label: '← ' + all[i - 1].t }, all[i + 1] && { href: '#/study/term/' + all[i + 1].slug, label: all[i + 1].t + ' →' })}`,
    LessonView.crumb('#/study/term', 'Terms'));
    nameStudies(el);
    return true;
  }
  // Added below an earlier term page that has no written entry yet.
  const termExtras = x => `<!--encyclopedia-->${catChips('term', x.t)}${drawingSection(drawingIds('term', x.t))}<!--/encyclopedia-->`;

  // ---------- People and places ----------
  // The timeline names, with the new written people and places added. One record for each name.
  function directory(names) {
    const list = new Map(names.map(x => [x.n, { n: x.n, k: x.k, ev: x.ev }]));
    const entries = ['person', 'place'].flatMap(kind => data().entries[kind].map(e => [kind, e]));
    const own = new Set(entries.map(([, e]) => e.n));
    for (const [kind, e] of entries) {
      const x = list.get(e.n) || { n: e.n, k: kind, ev: [] };
      x.written = e; list.set(e.n, x);
    }
    // One person under two spellings in the timeline is one profile; the old address still opens it.
    for (const [, e] of entries) for (const other of e.a || []) {
      const x = list.get(e.n), old = list.get(other);
      if (!old || old === x || own.has(other)) continue;
      x.ev = [...x.ev, ...old.ev.filter(v => !x.ev.includes(v))];
      x.also = [...(x.also || []), other];
      list.delete(other);
    }
    return [...list.values()].sort((a, b) => label(a).localeCompare(label(b)));
  }
  // The name shown: two people who share a name carry different labels.
  const label = x => x.written?.t || x.n;
  const findName = (all, n) => { const i = all.findIndex(x => x.n === n); return i < 0 ? all.findIndex(x => x.also?.includes(n)) : i; };
  // Where a place is today and the journeys that pass it, read from the Bible map's own records.
  function placeWhere(root) {
    const box = $('[data-places]', root);
    if (!box) return;
    loadLater(['atlas']).then(() => {
      const list = Atlas.list(), ids = box.dataset.places.split(' ');
      const rows = ids.map(mapPlace).filter(Boolean).map(p => `<li><b>${esc(p.n)}</b>: ${esc([p.now, p.near, p.land].filter(Boolean).join(', '))} <span class="basis basis-${p.sure === 'sure' ? 'history' : 'uncertain'}">${esc({ sure: 'Location certain', likely: 'Location likely', debated: 'Location debated', region: 'A region' }[p.sure] || p.sure)}</span></li>`).join('');
      const seen = list.filter(e => e.p.some(p => ids.includes(p)));
      box.innerHTML = `${rows ? `<h2>On the map</h2><ul class="enc-where">${rows}</ul><p class="hint">From the Bible map’s own records.</p>` : ''}${group('Bible map and journeys', seen.slice(0, 40).map(e => `<a class="chip" href="#/map/bible/${encodeURIComponent(e.id)}">${esc(e.t)}</a>`).join('') + (seen.length > 40 ? `<span class="hint">and ${seen.length - 40} more on the map</span>` : ''))}`;
    }).catch(() => {});
  }
  const nameChip = (all, n) => { const i = findName(all, n); return i < 0 ? `<span class="chip enc-later">${esc(n)}</span>` : `<a class="chip" href="#/study/name/${encodeURIComponent(all[i].n)}">${esc(label(all[i]))}</a>`; };
  const around = (all, i) => LessonView.navigation(all[i - 1] && { href: '#/study/name/' + encodeURIComponent(all[i - 1].n), label: '← ' + label(all[i - 1]) }, all[i + 1] && { href: '#/study/name/' + encodeURIComponent(all[i + 1].n), label: label(all[i + 1]) + ' →' });

  // Returns false when there is no written profile.
  function namePage(el, name, names) {
    const all = directory(names), i = findName(all, name), x = all[i];
    const e = x?.written, d = e && detail(x.k, e.slug);
    if (!d) return false;
    const events = [...new Set([...linked(d, 'event'), ...x.ev.sort((a, b) => a.year - b.year).map(v => v.id)])];
    const prophecies = [...new Set([...linked(d, 'prophecy'), ...x.ev.map(v => v.prophecy).filter(Boolean)])];
    LessonView.mount(el, `<h1>${esc(e.t)}</h1><p class="meta">${x.k === 'person' ? 'Person' : 'Place'}</p>${catChips(x.k, x.n)}<p class="lead">${esc(e.d)}</p>${langNote()}
      <div class="tblw"><table class="ltbl enc-facts"><tbody>${d.facts.map(([label, value, b]) => `<tr><th>${esc(label)}</th><td>${linkify(value)} ${basis(b)}</td></tr>`).join('')}</tbody></table></div>
      ${x.also?.length || e.a?.length ? `<p class="hint">Also called: ${esc([...new Set([...(e.a || []), ...(x.also || [])])].join(', '))}</p>` : ''}
      ${e.refs.length ? `<h2>Main Scripture</h2>${quotes(e.refs, 8)}` : ''}
      ${sections(d)}
      ${e.m ? `<div data-places="${esc(e.m.join(' '))}"></div>` : ''}
      ${group('Related people', linked(d, 'person').map(n => nameChip(all, n)).join(''))}
      ${group(x.k === 'person' ? 'Places' : 'Related places', linked(d, 'place').map(n => nameChip(all, n)).join(''))}
      ${group('On the timeline', eventChips(events))}
      ${group('Bible maps and journeys', mapChips(linked(d, 'map')))}
      ${group(t('prophecy'), prophecyChips(prophecies))}
      ${group('Biblical terms', linked(d, 'term').map(termChip).join(''))}
      ${group('Theology lessons', theologyChips(linked(d, 'theology')))}
      ${group(t('lessons'), lessonChips(linked(d, 'lesson')))}
      ${group('Comparative Religion', studyChips(linked(d, 'comparative')))}
      ${drawingSection(drawingIds(x.k, x.n))}
      <p><a class="btn" href="#/search/${encodeURIComponent(x.n.replace(/ \(.*/, ''))}">Search the Bible for ${esc(x.n.replace(/ \(.*/, ''))}</a></p>
      ${around(all, i)}`, LessonView.crumb('#/study/name', 'People and places'));
    wireTime(el); nameMaps(el); nameStudies(el); placeWhere(el);
    return true;
  }
  // Added below a name that has only its timeline events.
  function nameExtras(x, names) {
    const all = directory(names);
    return catChips(x.k, x.n) + drawingSection(drawingIds(x.k, x.n)) + around(all, all.findIndex(y => y.n === x.n));
  }

  // ---------- Search ----------
  // New written terms, people and places for the global search. The 28 earlier terms are listed there already.
  function search(hit) {
    const known = new Set(TERMS.map(x => x.t));
    return {
      terms: data().entries.term.filter(e => !known.has(e.t) && hit(e.t, e.d, (e.a || []).join(' '))).map(e => `<a class="chip" href="#/study/term/${e.slug}">${esc(e.t)}</a>`),
      names: ['person', 'place'].flatMap(kind => data().entries[kind]).filter(e => hit(e.t, e.n, e.d, (e.a || []).join(' '))).map(e => `<a class="chip" href="#/study/name/${encodeURIComponent(e.n)}">${esc(e.t)}</a>`),
    };
  }

  if (typeof document !== 'undefined' && document.head) {
    const style = document.createElement('style');
    style.textContent = `
.enc-controls{grid-template-columns:minmax(220px,2fr) minmax(180px,1fr)}
.enc-controls.four{grid-template-columns:minmax(200px,2fr) repeat(3,minmax(130px,1fr))}
.enc-az{display:flex;flex-wrap:wrap;gap:4px;margin:12px 0 4px}
.enc-az button{min-width:34px;min-height:34px;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font:inherit;font-size:.9rem;cursor:pointer}
.enc-az button[aria-pressed="true"]{background:var(--gold);color:var(--bg);border-color:var(--gold);font-weight:700}
.enc-az button:disabled{opacity:.35;cursor:default}
.enc-cats{display:flex;flex-wrap:wrap;gap:6px;margin:.2em 0 .8em}
.enc-cat{font-size:.8rem;border:1px solid var(--line);border-radius:4px;padding:1px 8px;color:var(--mut)}
.basis{display:inline-block;font-size:.72rem;font-weight:600;letter-spacing:.02em;border:1px solid var(--line);border-radius:4px;padding:0 7px;color:var(--mut);vertical-align:middle;white-space:nowrap}
.basis-scripture{color:var(--gold);border-color:var(--gold)}
.enc-sec h2{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}
.enc-sec li{margin:.25em 0}
.enc-eng{font-size:1rem!important}
.enc-facts th{width:11em;vertical-align:top}
.enc-later{opacity:.65;border-style:dashed}
.enc-sec .fot-gallery,.verse-section .fot-gallery{margin-top:.4em}
.verse-section .fot-gallery{grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))}
.fot-gallery small{display:block;padding:0 4px 4px}
@media(max-width:650px){.enc-controls,.enc-controls.four{grid-template-columns:repeat(2,minmax(0,1fr))}.enc-controls label:first-child{grid-column:1/-1}.enc-facts th{width:7.5em}}`;
    document.head.append(style);
  }
  return Object.freeze({ data, terms, termList, termPage, termExtras, directory, label, namePage, nameExtras, search, connect, drawingLinks, catsOf, catTitle, nameMaps });
})();
