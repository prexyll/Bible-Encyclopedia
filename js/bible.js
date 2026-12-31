// Bible reader, word search, and the animated cross-reference maps.
function viewBible(el, [b, c, v]) {
  viewBible.stop?.(); // one chapter at a time: an earlier redraw still loading must never write into this one
  const last = store.get('be-last', { b: 43, c: 3 });
  b = Math.min(66, Math.max(1, +b || last.b)); const counts = BIBLE_BOOKS[b - 1].counts;
  c = Math.min(counts.length, Math.max(1, +c || (b === last.b ? last.c : 1))); v = +v || 0;
  store.set('be-last', { b, c });
  const cmp = store.get('be-compare', false), plus = !cmp && store.get('be-plus', false), RED = EDITIONS[store.get('be-ed', '')] ? store.get('be-ed') : ED(), eds = cmp ? Object.keys(EDITIONS) : [plus ? 'KJV' : RED]; // the reader can use another Bible than the app language
  const shown = cmp ? ED() : eds[0], chosen = shown !== ED() ? `<p class="note ed-override">${esc(chosenNote(shown))} <button class="btn" id="use-top">${esc(useTopText())}</button></p>` : '';
  const go = (b, c) => `#/bible/${b}/${c}`;
  const pv = c > 1 ? go(b, c - 1) : b > 1 ? go(b - 1, BIBLE_BOOKS[b - 2].counts.length) : '', nx = c < counts.length ? go(b, c + 1) : b < 66 ? go(b + 1, 1) : '';
  el.innerHTML = `<div class="page ${cmp ? 'wide' : ''}"><div class="bbar"><select id="bk" aria-label="Book" translate="no">${BIBLE_BOOKS.map(x => `<option value="${x.id}" ${x.id === b ? 'selected' : ''}>${esc(x[shown])}</option>`).join('')}</select>
    <select id="ch" aria-label="Chapter">${counts.map((_, i) => `<option ${i + 1 === c ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><button class="btn" id="all66" aria-expanded="false" aria-controls="grid66">All 66 books</button><div class="seg ebar" role="group" aria-label="Bible translation">${Object.keys(EDITIONS).map(e => `<button data-ed="${e}" aria-pressed="${!cmp && !plus && RED === e}" title="${EDITIONS[e]}">${{ KJV: 'KJV', ADB: 'Tagalog', BUGNA: 'Cebuano' }[e]}</button>`).join('')}<button id="plus" aria-pressed="${plus}">KJV+ Strong's</button><button id="cmp" aria-pressed="${cmp}">${t('compare')}</button></div></div><div id="grid66" hidden>${bookGrid('a', id => `href="#/bible/${id}/1"`, b)}</div>
    <h1 translate="no">${esc(bookName(b, shown))} ${c}</h1>${chosen}<div id="cnotes"></div><p><a href="#/survey/${b}">${ceb('About this book')}</a> · <a href="#/gospel">Gospel Chronology (Matthew–John and Acts)</a></p><p class="hint">${plus ? "King James with Strong's numbers. Tap a word for its Hebrew or Greek meaning. Tap the verse number" : `${cmp ? 'Three public-domain Bibles side by side.' : EDITIONS[RED]}. Tap a verse`} for its cross references and prophecy.${plus ? '' : ' A small number shows how many links a verse has.'}</p>
    <div id="text" translate="no" class="${cmp ? 'cmp' : plus ? 'plus' : ''}"><p>${t('loading')}</p></div>
    <div class="row between">${pv ? `<a class="btn" href="${pv}">← ${t('prev')}</a>` : '<span></span>'}${nx ? `<a class="btn" href="${nx}">${t('next')} →</a>` : ''}</div></div>`;
  if (typeof ReadingPlan !== 'undefined') ReadingPlan.reader(el, b, c);
  $('#bk').onchange = e => location.hash = go(e.target.value, 1); $('#ch').onchange = e => location.hash = go(b, e.target.value);
  $('#all66').onclick = e => { const g = $('#grid66'); g.hidden = !g.hidden; e.target.setAttribute('aria-expanded', !g.hidden); };
  $('#plus').onclick = () => { store.set('be-plus', true); store.set('be-compare', false); viewBible(el, [b, c, v]); };
  $('#cmp').onclick = () => { store.set('be-compare', !cmp); viewBible(el, [b, c, v]); };
  $$('[data-ed]', el).forEach(x => x.onclick = () => { store.set('be-ed', x.dataset.ed); store.set('be-plus', false); store.set('be-compare', false); viewBible(el, [b, c, v]); });
  if (chosen) $('#use-top').onclick = () => { store.set('be-ed', ''); store.set('be-plus', false); viewBible(el, [b, c, v]); };
  let live = true; viewBible.stop = () => { live = false; };
  // The words of the Bible first. The small link numbers, prophecy marks and study notes come from large files: they are added
  // when those arrive, without moving the verse that is being read (SPEED.md).
  const MARKS = ['links'];
  function marks() {
    if (!live || !laterReady(MARKS)) return;
    const view = $('#view'), top = view.getBoundingClientRect().top, read = view.scrollTop > 5 && $$('#text .vrow').find(x => x.getBoundingClientRect().bottom > top), was = read && read.getBoundingClientRect().top;
    if ($('#cnotes')) $('#cnotes').innerHTML = chapterNotes(b, c);
    if (!plus) $$('#text .vrow[data-ref]').forEach((row, i) => {
      const x = new Set([...crossOut(b, c, i + 1), ...(tskCache[b] ? tskOut(tskCache[b], c, i + 1).flatMap(g => g[1]) : [])].map(same)).size, p = propheciesAt(b, c, i + 1).length, words = row.firstElementChild;
      words.querySelectorAll('small').forEach(s => s.remove());
      words.insertAdjacentHTML('beforeend', `${x ? `<small class="xn" title="${x} cross references">${x}</small>` : ''}${p ? '<small class="pn" title="Has a prophecy drawing">◆</small>' : ''}`);
    });
    if (read) view.scrollTop += read.getBoundingClientRect().top - was;
  }
  Promise.all([plus ? loadPlus(b) : null, ...eds.map(e => loadBook(e, b))]).then(([pd, ...bs]) => {
    if (!live) return; const n = Math.max(...bs.map(x => x[c - 1]?.length || 0));
    $('#text').innerHTML = (cmp ? `<div class="vrow chead">${eds.map(e => `<b>${EDITIONS[e]}</b>`).join('')}</div>` : '') + Array.from({ length: n }, (_, i) => {
      const k = `${b}.${c}.${i + 1}`;
      if (plus) return `<div class="vrow${i + 1 === v ? ' target' : ''}" data-k="${k}" id="v${i + 1}"><button class="vn" data-ref="${k}.${c}.${i + 1}" aria-label="Verse ${i + 1}, cross references and prophecy">${i + 1}</button> <span lang="en">${plusVerse(pd, b, c, i + 1)}</span></div>`;
      return `<button class="vrow${i + 1 === v ? ' target' : ''}" data-ref="${k}.${c}.${i + 1}" id="v${i + 1}">${bs.map((bk, j) => `<span lang="${['en', 'fil', 'ceb'][Object.keys(EDITIONS).indexOf(eds[j])]}"><sup>${i + 1}</sup> ${esc(bk[c - 1][i] || '')}</span>`).join('')}</button>`;
    }).join('');
    if (laterReady(MARKS)) marks(); // here already: nothing is added later
    // One file after the other, so that another book chosen now does not wait behind them.
    if (!laterReady(MARKS) || !tskCache[b]) (async () => {
      const text = $('#text'); text.dataset.wait = ''; // a place kept for this page is set again when they are in (returnTo in js/main.js)
      if (!laterReady(MARKS)) await loadLater(MARKS).then(marks, () => {});
      if (live && !tskCache[b]) await loadTsk(b).then(marks, () => {});
      delete text.dataset.wait;
    })();
    if (v) $(`#v${v}`)?.scrollIntoView({ block: 'center' });
  }, () => {
    if (!live) return;
    $('#text').innerHTML = `<p>This book could not be loaded. ${location.protocol === 'file:' ? 'Check that the data folder is beside index.html.' : 'Check your internet connection and try again.'}</p><p><button class="btn" id="again">Try again</button></p>`;
    $('#again').onclick = () => viewBible(el, [b, c, v]);
  });
  return () => viewBible.stop(); // leaving stops the redraw running now, which a button may have started
}

// ---------- Search everything ----------
const SR = { range: 'all' };
// Every result of every kind can be reached. A list shows one page of them; Show more draws the next page, so a long list
// never lands on a slow phone at once. How far a list was opened is kept with the page, for the Back button.
const FOUND_WORDS = {
  en: { one: 'Showing {0} of {1} result', many: 'Showing {0} of {1} results', more: 'Show more', fewer: 'Show fewer' },
  tl: { one: 'Ipinapakita ang {0} sa {1} resulta', many: 'Ipinapakita ang {0} sa {1} resulta', more: 'Magpakita pa', fewer: 'Magpakita nang mas kaunti' },
  ceb: { one: 'Gipakita ang {0} sa {1} ka resulta', many: 'Gipakita ang {0} sa {1} ka resulta', more: 'Ipakita pa', fewer: 'Ipakita ang mas gamay' }
};
let FOUND = {};
const foundWords = () => FOUND_WORDS[LANG] || FOUND_WORDS.en;
// The place of one list: its items, the count and the two buttons. showFound() fills it. `item(i)` is one element.
function foundList(id, size, total, item, tag = 'div', attrs = '') {
  const w = foundWords();
  FOUND[id] = { size, total, item };
  return `<${tag} ${attrs} data-items="${id}"></${tag}><p class="found-foot" data-foot="${id}"><span class="hint" role="status"></span><button type="button" class="btn" data-more="${id}">${w.more}</button><button type="button" class="btn" data-fewer="${id}">${w.fewer}</button></p>`;
}
function showFound(page, id, want) {
  const f = FOUND[id], w = foundWords(), box = $(`[data-items="${id}"]`, page), foot = $(`[data-foot="${id}"]`, page);
  const shown = Math.min(f.total, Math.max(f.size, want || 0)), from = box.childElementCount;
  if (shown > from) box.insertAdjacentHTML('beforeend', Array.from({ length: shown - from }, (_, i) => f.item(from + i)).join(''));
  while (box.childElementCount > shown) box.lastElementChild.remove();
  $('span', foot).textContent = (f.total === 1 ? w.one : w.many).replace('{0}', shown.toLocaleString()).replace('{1}', f.total.toLocaleString());
  $('[data-more]', foot).hidden = shown >= f.total;
  $('[data-fewer]', foot).hidden = shown <= f.size;
}
const openedFound = id => history.state?.found?.[id];
const keepFound = (id, n) => { try { history.replaceState({ ...history.state, found: { ...history.state?.found, [id]: n } }, ''); } catch {} };
function foundClicks(page) {
  page.addEventListener('click', e => {
    const event = e.target.closest('[data-ev]');
    if (event) TL.goto = 'ev:' + event.dataset.ev;
    const b = e.target.closest('[data-more],[data-fewer]');
    if (!b) return;
    const more = !!b.dataset.more, id = b.dataset.more || b.dataset.fewer, f = FOUND[id], box = $(`[data-items="${id}"]`, page);
    showFound(page, id, more ? box.childElementCount + f.size : f.size);
    keepFound(id, box.childElementCount);
    // The button may be gone now: the other one takes the keyboard. After Show fewer the list's end comes back into view.
    if (b.hidden) $(`[data-foot="${id}"] [data-${more ? 'fewer' : 'more'}]`, page).focus({ preventScroll: true });
    if (!more) $(`[data-foot="${id}"]`, page).scrollIntoView({ block: 'nearest' });
  });
}
// Spelling help: the closest known names and title words for each word that nothing matches.
const WORDS = () => WORDS.all ||= (() => { const m = new Map(); const add = s => { for (const x of String(s).match(/[A-Za-z]{4,}/g) || []) if (!m.has(x.toLowerCase())) m.set(x.toLowerCase(), x); }; HISTORY.forEach(e => { add(e.people); add(e.place); add(e.title); }); TERMS.forEach(x => add(x.t)); PROPHECIES.forEach(p => add(p.en)); BIBLE_BOOKS.forEach(b => add(b.KJV)); return m; })();
const dist = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
function guess(q) {
  const out = new Set(), bare = s => s.replace(/(.)\1+/g, '$1').replace(/c?k|c/g, 'k');
  for (const w of q.split(/\s+/)) { if (w.length < 4 || [...WORDS().keys()].some(k => k.includes(w))) continue; const a = bare(w), max = a.length < 6 ? 1 : 2; [...WORDS()].map(([k, v]) => [dist(a, bare(k)), v]).filter(x => x[0] <= max).sort((x, y) => x[0] - y[0]).slice(0, 3).forEach(x => out.add(x[1])); }
  return [...out].slice(0, 5);
}
function viewSearch(el, [q = '']) {
  viewSearch.stop?.(); // one search at a time: an older one must never write into this page
  const w = q.toLowerCase().trim(), hit = (...s) => s.some(x => String(x).toLowerCase().includes(w)), sec = (h, a) => a.length ? `<h2>${h} (${a.length.toLocaleString()})</h2>${foundList('s' + Object.keys(FOUND).length, 30, a.length, i => a[i])}` : '';
  FOUND = {};
  if (!w) { el.innerHTML = `<div class="page"><h1>${t('search')}</h1><p>Type a word, a name or a verse in the search box.</p></div>`; return; }
  const strong = STRONGS.filter(s => hit(s[0], s[1], s[2], s[4]));
  const written = typeof Encyclopedia === 'undefined' ? { terms: [], names: [] } : Encyclopedia.search(hit);
  const found = `<p><a class="btn" href="#/words/find/${encodeURIComponent(q)}">Look up “${esc(q)}” in the dictionaries</a></p>` + sec(ceb('The Bible story'), BSTORY.map((h, i) => ({ h, i })).filter(({ h }) => hit(h.t, h.en, h.s, ...h.ev.map(e => e[1]))).map(({ h, i }) => `<a class="chip" href="#/story/${i + 1}">${i + 1}. ${esc(h.t)}</a>`)) + sec(ceb('History stories'), STORIES.filter(s => hit(s.t, s.en, s.d)).map(s => `<a class="chip" href="#/study/story/${s.id}">${esc(s.t)}</a>`)) + sec(t('prophecy'), PROPHECIES.filter(p => hit(p.en, p.tl, p.ceb, p.sum, ...p.steps.map(s => s.t + ' ' + s.x))).map(pChip)) +
    sec('Terms', [...TERMS.filter(x => hit(x.t, x.d, x.x)).map(x => `<a class="chip" href="#/study/term/${slug(x.t)}">${esc(x.t)}</a>`), ...written.terms]) + sec('People and places', written.names) +
    sec('History', HISTORY.filter(e => hit(e.title, e.en, e.text, e.people, e.place)).map(e => `<a class="chip" href="#/time" data-ev="${e.id}">${esc(e.title)}, ${fy(astro(histYear(e)))}</a>`)) +
    sec('Hebrew and Greek', strong.map(s => `<a class="chip" href="#/study/word/${s[0]}">${s[0]} ${s[1]} ${esc(s[2])}</a>`)) + sec(t('lessons'), [...(typeof TopicLessons === 'undefined' ? [] : TopicLessons.search(hit)), ...LESSONS.filter(l => hit(l[1])).map(lChip)]) + sec('Theology', THEOLOGY.filter(r => hit(r.t, r.def, THEO_CATS[r.c][0])).map(theoChip)) +
    sec('Related studies', (typeof RELATED_STUDIES === 'undefined' ? [] : RELATED_STUDIES).filter(s => hit(s.t, ...s.blocks.map(b => b[2]))).map(s => `<a class="chip" href="#/study/lesson/${s.id}">${esc(s.t)}</a>`));
  const tip = guess(w);
  el.innerHTML = `<div class="page"><h1>${t('search')}: ${esc(q)}</h1>${tip.length ? `<p>Did you mean ${tip.map(x => `<a class="chip" href="#/search/${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</p>` : ''}${found}<h2 id="bible-h">${t('bible')}: ${EDITIONS[ED()]}</h2>
    <div class="seg wrap" id="rg">${[['all', 'Whole Bible'], ['ot', 'Old Testament'], ['nt', 'New Testament']].map(([k, n]) => `<button data-r="${k}" aria-pressed="${SR.range === k}">${n}</button>`).join('')}</div><p class="hint" id="prog" aria-live="polite">${t('loading')}</p><div id="verses-found"><ul id="hits" class="xl"></ul></div></div>`;
  const page = $('.page', el);
  for (const id of Object.keys(FOUND)) showFound(page, id, openedFound(id));
  foundClicks(page);
  $('#rg').onclick = e => { if (e.target.dataset.r) { SR.range = e.target.dataset.r; keepFound('bible', 0); viewSearch(el, [q]); } };
  let live = true; viewSearch.stop = () => { live = false; };
  (async () => {
    const ed = ED(), ids = BIBLE_BOOKS.map(b => b.id).filter(i => SR.range === 'all' || (SR.range === 'ot') === (i < 40));
    // A few books at a time: a search that is left stops asking, so the next page does not wait behind all 66.
    const books = async edition => {
      const got = new Array(ids.length); let next = 0;
      await Promise.all(Array.from({ length: 8 }, async () => {
        for (let i; live && (i = next++) < ids.length;) got[i] = await loadBook(edition, ids[i]).then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason }));
      }));
      return got;
    };
    let bs = await books(ed), used = ed; if (!live) return;
    const rx = new RegExp(w.split(/\s+/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'gi'); let n = 0, kjv = '';
    // English words are not in the Tagalog or Cebuano text, so look in the King James Bible and say so.
    if (ed !== 'KJV' && !bs.some(x => x.value?.some(ch => ch.some(s => s.search(rx) >= 0)))) { kjv = `${t('none')} King James Bible (English): `; used = 'KJV'; $('#bible-h').textContent = `${t('bible')}: ${EDITIONS.KJV}`; bs = await books('KJV'); if (!live) return; }
    // Only where each verse is found is kept; a verse is prepared when it is shown.
    const hits = [], failed = bs.filter(x => x.status === 'rejected').length;
    bs.forEach((x, j) => x.value?.forEach((ch, c) => ch.forEach((s, v) => { if (s.search(rx) >= 0) hits.push([j, c, v]); })));
    n = hits.length;
    const verse = i => { const [j, c, v] = hits[i], s = bs[j].value[c][v], r = { b: ids[j], c: c + 1, v: v + 1, c2: c + 1, v2: v + 1 }; let h = '', at = 0; for (const m of s.matchAll(rx)) { h += esc(s.slice(at, m.index)) + `<mark>${esc(m[0])}</mark>`; at = m.index + m[0].length; } return `<li>${refLink(r, refName(r, used))}<p translate="no" lang="${ED_LANG[used]}">${h}${esc(s.slice(at))}</p></li>`; };
    $('#prog').textContent = `${n ? kjv : ''}${n ? `${n.toLocaleString()} verse${n === 1 ? '' : 's'}` : t('none')}${failed ? `. ${failed} books could not be loaded.` : ''}`;
    if (!n) return;
    $('#verses-found').innerHTML = foundList('bible', 150, n, verse, 'ul', 'id="hits" class="xl"');
    showFound(page, 'bible', openedFound('bible'));
  })();
  return () => viewSearch.stop(); // leaving stops the search running now, which a range button may have started
}

// ---------- Connection maps ----------
let trail = [], mapToken = 0;
// The verse box of both map pages. A chosen verse stays in it, with a × that returns to the examples.
const jumpForm = value => `<form class="bbar mapbar" id="jump"><span class="jq"><input id="jq" aria-label="Verse" placeholder="Type a verse, like Daniel 9:24" value="${esc(value)}">${value ? '<button type="button" id="jx" aria-label="Clear verse" title="Clear">×</button>' : ''}</span><button class="btn main">${t('map')}</button></form>`;
function wireJump() {
  $('#jump').onsubmit = e => { e.preventDefault(); const r = parseRef($('#jq').value); if (r?.v) location.hash = `#/links/${r.b}/${r.c}/${r.v}`; else toast('Type a book, chapter and verse, like John 3:16'); };
  if ($('#jx')) $('#jx').onclick = () => { location.hash = '#/links'; };
}
const near = (b, c, v) => { const n = BIBLE_BOOKS[b - 1].counts[c - 1], a = []; for (let i = 1; i <= n && a.length < 6; i++) for (const x of [v - i, v + i]) if (x > 0 && x <= n && (crossOut(b, c, x).length || crossBack(b, c, x).length)) a.push(x); return a.sort((p, q) => p - q).map(x => `<a class="chip" translate="no" href="#/links/${b}/${c}/${x}">${esc(refName({ b, c, v: x, c2: c, v2: x }))}</a>`).join('') || 'None in this chapter.'; };
function viewLinks(el, [b, c, v]) {
  b = +b; c = +c; v = +v;
  loadStyle('links-map');
  if (!(BIBLE_BOOKS[b - 1]?.counts[c - 1] >= v && v > 0)) return linkOverview(el);
  const token = ++mapToken; let off = null;
  if (!tskCache[b]) el.innerHTML = `<div class="page"><p>${t('loading')}</p></div>`;
  const go = a => { if (token === mapToken) off = verseMap(el, b, c, v, a); };
  allLinks(b, c, v).then(go, () => go({ out: crossOut(b, c, v), back: crossBack(b, c, v), groups: [], part: true }));
  return () => { mapToken++; off?.(); };
}
function verseMap(el, b, c, v, A) {
  const any = crossOut(b, c, v).length + crossBack(b, c, v).length > 0, short = any && store.get('be-links', 'all') === 'main';
  const me = { b, c, v, c2: c, v2: v }, k = `${b}/${c}/${v}`;
  trail = trail.includes(k) ? trail.slice(0, trail.indexOf(k) + 1) : [...trail.slice(-7), k];
  const out = short ? crossOut(b, c, v) : A.out, back = short ? crossBack(b, c, v) : A.back, side = [...propheciesAt(b, c, v).map(p => ({ t: pTitle(p), h: `#/prophecy/${p.id}`, c: 'pr' })), ...termsAt(b, c, v).map(x => ({ t: x.t, h: `#/study/term/${slug(x.t)}`, c: 'tm' })), ...lessonsAt(b, c, v).map(l => ({ t: `${l[0]}. ${l[1]}`, h: `#/study/lesson/${l[0]}`, c: 'ls' })), ...theoAt(b, c, v).map(r => ({ t: `Theology ${r.n}. ${r.t}`, h: `#/study/theo/${r.n}`, c: 'ls' }))].slice(0, 10);
  const url = r => `#/links/${r.b}/${r.c}/${r.v}`;
  el.innerHTML = `<div class="page wide mappage"><div class="maphead"><h1 translate="no">${esc(refName(me))}</h1><p class="crumbs"><a href="#/links">${t('links')}</a> ${trail.map(x => { const [B, C, V] = x.split('/').map(Number); return `<span>›</span> <a translate="no" href="#/links/${x}" ${x === k ? 'aria-current="true"' : ''}>${esc(refName({ b: B, c: C, v: V, c2: C, v2: V }))}</a>`; }).join(' ')}</p>${jumpForm(refName(me))}</div>
    <div class="lead" data-verse="${refData(me)}"></div>
    <div class="mapctl"><div class="seg wrap" id="lmode" role="group" aria-label="Which links"><button data-m="all" aria-pressed="${!short}">All links</button><button data-m="main" aria-pressed="${short}" ${any ? '' : 'disabled'}>MySword only</button></div>
    <div class="legend"><span><i style="background:#e0bd58"></i>Old Testament</span><span><i style="background:#7fb3d0"></i>New Testament</span><span><i style="background:#e08a7c"></i>Prophecy drawing</span><span><i style="background:#b6cf86"></i>Term or lesson</span></div></div>
    ${A.part ? '<p class="hint">The larger link set could not be loaded, so only MySword links are shown.</p>' : ''}
    <div id="map"></div>${out.length > 18 || back.length > 16 ? '<p class="hint">The map shows the strongest links: those also in MySword, or that point both ways. All are listed below.</p>' : ''}${!out.length && !back.length ? `<p>This verse has no cross references. These verses near it have some:</p><p>${near(b, c, v)}</p>` : ''}
    ${!short && A.groups.length ? `<h2>Links by the words of the verse</h2>${groupHtml(A.groups, url)}` : ''}
    <div class="two">${[[`This verse points to (${out.length})`, out], [`Verses that point here (${back.length})`, back]].map(([h, a]) => a.length ? `<section><h2>${h}</h2><ul class="xl">${a.slice(0, 25).map(r => `<li><a class="ref" translate="no" data-preview-ref="${refData(r)}" href="${url(r)}">${esc(refName(r))}</a><div data-verse="${refData(r)}"></div></li>`).join('')}</ul>${a.length > 25 ? `<details><summary>${a.length - 25} more</summary><p class="tg">${a.slice(25).map(r => `<a class="ref" translate="no" data-preview-ref="${refData(r)}" href="${url(r)}">${esc(refName(r))}</a>`).join(' ')}</p></details>` : ''}</section>` : '').join('')}</div>
    <div class="row"><a class="btn" href="${refUrl(me)}">${t('openBible')}</a></div></div>`;
  fillVerses(el);
  wireJump();
  let stop = () => {};
  $('#lmode').onclick = e => { const m = e.target.dataset.m; if (m) { store.set('be-links', m); stop(); stop = verseMap(el, b, c, v, A); } };
  const box = $('#map');
  const draw = () => {
    const W = box.clientWidth; if (!W) return; const small = W < 640, nw = small ? 104 : 178, cw = small ? 96 : 190, rh = 36, L = back.slice(0, 16), R = out.slice(0, 18), n = Math.max(L.length, R.length, 3), top = 16, H0 = n * rh + top, cy = top + n * rh / 2;
    const sideRows = Math.ceil(side.length / (small ? 1 : 4)), H = H0 + (side.length ? 54 + sideRows * 36 : 10), cx = W / 2, o = [], nodes = [];
    const nm = r => small ? `${CODES[r.b - 1].replace(/^(\d)/, '$1 ')} ${r.c}:${r.v}` : refName(r);
    const col = r => r.b < 40 ? '#e0bd58' : '#7fb3d0'; let d = 0;
    const put = (rs, right) => rs.forEach((r, i) => { const y = cy + (i - (rs.length - 1) / 2) * rh, x = right ? W - nw - 2 : 2, ex = right ? x : x + nw, sx = cx + (right ? cw / 2 : -cw / 2), m = (sx + ex) / 2; d++;
      o.push(`<path pathLength="1" class="lk" style="animation-delay:${d * 35}ms" d="M${right ? sx : ex},${right ? cy : y} C${m},${right ? cy : y} ${m},${right ? y : cy} ${right ? ex : sx},${right ? y : cy}" stroke="${col(r)}"/>`);
      nodes.push(`<a href="${url(r)}" data-preview-ref="${refData(r)}" class="nd" translate="no" style="animation-delay:${d * 35 + 200}ms"><rect x="${x}" y="${y - 14}" width="${nw}" height="28" rx="14" stroke="${col(r)}"/><text x="${x + nw / 2}" y="${y + 5}">${esc(nm(r))}</text></a>`); });
    put(L, false); put(R, true);
    side.forEach((s, i) => { const per = small ? 1 : 4, row = Math.floor(i / per), inRow = Math.min(per, side.length - row * per), w = small ? Math.min(W - 20, 300) : W / 4 - 12, x = cx + (i % per - (inRow - 1) / 2) * (w + 10), y = H0 + 50 + row * 36, cc = s.c === 'pr' ? '#e08a7c' : '#b6cf86', mx = Math.floor((w - 20) / 7);
      if (!row) o.push(`<path pathLength="1" class="lk" d="M${cx},${cy + 22} C${cx},${y - 50} ${x},${y - 60} ${x},${y - 14}" stroke="${cc}"/>`);
      nodes.push(`<a href="${s.h}" class="nd"><title>${esc(s.t)}</title><rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="6" stroke="${cc}"/><text x="${x}" y="${y + 5}">${esc(s.t.length > mx ? s.t.slice(0, mx - 1) + '…' : s.t)}</text></a>`); });
    box.innerHTML = `<svg width="${W}" height="${H}" role="group" aria-label="Connection map">${o.join('')}${nodes.join('')}<g class="hub" translate="no"><rect x="${cx - cw / 2}" y="${cy - 22}" width="${cw}" height="44" rx="22"/><text x="${cx}" y="${cy + 6}">${esc(nm(me))}</text></g>${small ? '' : `<text x="4" y="11" class="cap">${L.length ? 'Points here' : ''}</text><text x="${W - 4}" y="11" class="cap" text-anchor="end">${R.length ? 'Points to' : ''}</text>`}</svg>`;
  };
  let w0 = 0; const ro = new ResizeObserver(() => { if (box.clientWidth !== w0) { w0 = box.clientWidth; requestAnimationFrame(draw); } }); ro.observe(box);
  return () => { ro.disconnect(); stop(); };
}

const bookLinks = (() => { let m; return () => m ||= Object.entries(MYSWORD_XREFS).flatMap(([k, a]) => { const f = unkey(k); return a.map(x => ({ f, g: unkey(x) })); }); })();
function linkOverview(el) {
  const total = bookLinks().length, starts = new Float64Array(67), vn = BIBLE_BOOKS.map(b => b.counts.reduce((a, x) => a + x, 0)); vn.forEach((n, i) => starts[i + 1] = starts[i] + n);
  const pre = BIBLE_BOOKS.map(b => { let s = 0; return b.counts.map(x => (s += x) - x); }), pos = r => starts[r.b - 1] + pre[r.b - 1][r.c - 1] + r.v;
  el.innerHTML = `<div class="page wide mappage"><div class="maphead"><h1>How the whole Bible connects</h1>${jumpForm('')}</div><p class="lead">Each curve joins a verse to a verse it refers to: ${total.toLocaleString()} MySword links. Gold starts in the Old Testament and blue starts in the New. Open a verse to see its links from the larger Treasury of Scripture Knowledge too.</p>
    <canvas id="web" aria-label="Arcs joining Bible books" role="img"></canvas>
    <div class="row">${['John 1:1', 'John 3:16', 'Genesis 12:3', 'Daniel 7:13', 'Isaiah 53:5', 'Romans 5:12', 'Revelation 13:1'].map(s => { const r = parseRef(s); return `<a class="chip" translate="no" href="#/links/${r.b}/${r.c}/${r.v}">${esc(refName(r))}</a>`; }).join('')}</div>
    <div id="winfo"></div><h2>Show one book's links</h2><button class="btn" id="wall">Show all books</button><div id="wb">${bookGrid('button', id => `data-b="${id}"`)}</div></div>`;
  wireJump();
  const cv = $('#web'), g = cv.getContext('2d'), links = bookLinks(); let W = 0, H = 0, sel = 0, raf = 0;
  const X = p => 6 + p / starts[66] * (W - 12);
  const arc = (l, a) => { const x1 = X(pos(l.f)), x2 = X(pos(l.g)), m = (x1 + x2) / 2, r = Math.abs(x2 - x1) / 2; g.strokeStyle = l.f.b < 40 ? `rgba(224,189,88,${a})` : `rgba(127,179,208,${a})`; g.beginPath(); g.ellipse(m, H - 26, r, Math.min(r * .95, H - 34), 0, Math.PI, 0); g.stroke(); };
  function base() { g.clearRect(0, 0, W, H); BIBLE_BOOKS.forEach((b, i) => { const a = X(starts[i]), w = X(starts[i + 1]) - a; g.fillStyle = sel === b.id ? '#fffdf4' : i % 2 ? (i < 39 ? '#a98c3c' : '#5f8ba5') : (i < 39 ? '#d9b24c' : '#7fb3d0'); g.fillRect(a, H - 24, Math.max(1, w - .6), 9); const s = CODES[i]; g.font = '11px ' + getComputedStyle(document.documentElement).getPropertyValue('--fot-font'); if (w > g.measureText(s).width + 4 || sel === b.id) { g.fillStyle = sel === b.id ? '#fffdf4' : '#c9c2a8'; g.textAlign = 'center'; g.fillText(s, Math.max(16, Math.min(W - 16, a + w / 2)), H - 3); } }); }
  function play() {
    if (!cv.isConnected) return; // asked for just before the page was left
    cancelAnimationFrame(raf); base(); const set = sel ? links.filter(l => l.f.b === sel || l.g.b === sel) : links, al = sel ? Math.max(.12, Math.min(.5, 140 / set.length)) : .07; g.lineWidth = 1; let i = 0; const t0 = performance.now(), ms = calm() ? 1 : 2200;
    const go = () => { if (!cv.isConnected) return; for (const e = Math.min(set.length, Math.ceil(set.length * (performance.now() - t0 + 16) / ms)); i < e; i++) arc(set[i], al); if (i < set.length) raf = requestAnimationFrame(go); }; go(); info(set);
  }
  function info(set) {
    if (!sel) { $('#winfo').innerHTML = '<p class="hint">Tap a book on the bar, or choose one below, to see only its links.</p>'; return; }
    const n = {}, top = {}; for (const l of set) { const o = l.f.b === sel ? l.g : l.f, m = l.f.b === sel ? l.f : l.g; if (o.b !== sel) n[o.b] = (n[o.b] || 0) + 1; const k = `${m.c}:${m.v}`; top[k] = (top[k] || 0) + 1; }
    const s = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10);
    $('#winfo').innerHTML = `<h2>${esc(bookName(sel))}: ${set.length.toLocaleString()} links</h2><h3>Books most joined to it</h3>${s(n).map(([b, c]) => `<button class="chip" data-b="${b}">${esc(bookName(+b))} (${c})</button>`).join('')}<h3>Its most connected verses</h3>${s(top).map(([k, c]) => `<a class="chip" href="#/links/${sel}/${k.replace(':', '/')}">${esc(bookName(sel))} ${k} (${c})</a>`).join('')}`;
  }
  const pick = b => { sel = +b; $$('#wb button').forEach(x => x.toggleAttribute('aria-current', +x.dataset.b === sel)); play(); };
  $('#wb').onclick = e => { if (e.target.dataset.b) { pick(e.target.dataset.b); cv.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); } }; $('#wall').onclick = () => pick(0); $('#winfo').onclick = e => { if (e.target.dataset.b) pick(e.target.dataset.b); };
  cv.onclick = e => { const r = cv.getBoundingClientRect(); if ((e.clientY - r.top) * H / r.height < H - 60) return; const p = ((e.clientX - r.left) * W / r.width - 6) / (W - 12) * starts[66], i = BIBLE_BOOKS.findIndex((_, i) => p < starts[i + 1]); if (i >= 0) pick(sel === i + 1 ? 0 : i + 1); };
  const ro = new ResizeObserver(() => { const w = cv.clientWidth; if (w === W || !w) return; W = w; H = Math.min(440, Math.max(240, W * .48)); const d = devicePixelRatio || 1; cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0); requestAnimationFrame(play); }); ro.observe(cv);
  const fontReady = () => { if (cv.isConnected && W) play(); };
  document.addEventListener('fot-font-ready', fontReady);
  return () => { document.removeEventListener('fot-font-ready', fontReady); ro.disconnect(); cancelAnimationFrame(raf); };
}
