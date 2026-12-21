// KJV+ with Strong's numbers, Hebrew/Greek/Aramaic dictionary, and Webster 1828. Files load only when needed.
const W_DATA = { plus: {}, strongs: {}, webster: {} }, W_WAIT = {};
function BE_PLUS(b, d) { W_DATA.plus[b] = d; } function BE_STRONG(k, d) { W_DATA.strongs[k] = d; } function BE_WEB(k, d) { W_DATA.webster[k] = d; }
function loadWords(dir, k) {
  if (W_DATA[dir][k]) return Promise.resolve(W_DATA[dir][k]); const id = `${dir}/${k}`;
  return W_WAIT[id] ||= new Promise((ok, bad) => {
    const s = document.createElement('script'), fail = () => { s.remove(); delete W_WAIT[id]; bad(new Error(`Could not load ${id}`)); };
    s.src = `data/${id}.js`; s.onload = () => { s.remove(); W_DATA[dir][k] ? ok(W_DATA[dir][k]) : fail(); }; s.onerror = fail; document.head.append(s);
  });
}
// One entry: word, sound, how to say it, kind of word, Strong's meaning, longer meaning lines, KJV words, verses
const strongNo = s => { const m = /^\s*([hg])\s*0*(\d{1,4})\s*$/i.exec(s || ''); return m ? m[1].toUpperCase() + m[2] : ''; };
const strongEntry = n => {
  n = strongNo(n);
  if (!n || +n.slice(1) < 1 || +n.slice(1) > (n[0] === 'H' ? 8674 : 5624)) return Promise.resolve();
  return loadWords('strongs', n[0] + Math.floor(n.slice(1) / 500)).then(d => { const e = d[n.slice(1)]; return e && { n, word: e[0], tr: e[1], say: e[2], pos: e[3], def: e[4], more: e[5], kjv: e[6], at: e[7] }; });
};
const VERSE_START = BIBLE_BOOKS.flatMap(b => b.counts.map((n, i) => [b.id, i + 1, n])).reduce((a, [b, c, n]) => { a.list.push([a.sum, b, c]); a.sum += n; return a; }, { sum: 0, list: [] });
const verseAt = i => { const L = VERSE_START.list; let a = 0, z = L.length - 1; while (a < z) { const m = (a + z + 1) >> 1; L[m][0] <= i ? a = m : z = m - 1; } const [s, b, c] = L[a], v = i - s + 1; return { b, c, v, c2: c, v2: v }; };
const usedAt = e => { let i = 0; return e.at ? e.at.split(' ').map(x => verseAt(i += parseInt(x, 36))) : []; };
const strongLinks = s => esc(s).replace(/\b([HG])(\d{1,4})\b/g, '<a href="#/words/$1$2" data-s="$1$2">$1$2</a>');
const strongLanguage = e => e.n[0] === 'G' ? 'Greek' : /\(Chaldee\)/i.test(e.def) ? 'Aramaic' : 'Hebrew';
const wordLanguageCode = name => ({Hebrew:'he', Greek:'el', Aramaic:'arc'})[name];
const languageBadge = name => `<span class="dictionary-language dictionary-${name.toLowerCase()}">${name}</span>`;
const strongHtml = (e, big) => `<div class="sdef"><p class="sw"><b lang="${wordLanguageCode(strongLanguage(e))}" dir="auto">${esc(e.word)}</b> <span>${esc(e.tr)}</span> <a href="#/words/${e.n}">${e.n}</a></p>
  <p class="hint">${languageBadge(strongLanguage(e))}${e.pos ? ` · ${esc(e.pos)}` : ''}${e.say ? ` · Pronunciation: ${esc(e.say)}` : ''}</p><p><b>Strong's:</b> ${strongLinks(e.def)}</p>
  ${e.more.length ? `<p><b>${e.n[0] === 'H' ? 'Brown-Driver-Briggs' : 'Thayer'}:</b></p><ul class="smore">${e.more.map(([d, t]) => `<li style="margin-left:${d * 18}px">${strongLinks(t)}</li>`).join('')}</ul>` : ''}
  ${e.kjv.length ? `<p><b>In the KJV:</b> ${e.kjv.map(([w, n]) => `${esc(w)} (${n.toLocaleString('en')})`).join(', ')}</p>` : ''}
  ${big ? '' : `<p><a class="btn" href="#/words/${e.n}">${usedAt(e).length.toLocaleString('en')} verses with this word</a></p>`}</div>`;
// Webster 1828. Old verb endings are removed when the word itself has no entry.
const webForms = w => { w = w.toLowerCase().replace(/[’']s?$/, '').trim(); const o = [w], add = (r, ...to) => { if (r.test(w)) to.forEach(x => o.push(w.replace(r, x))); }; add(/ies$|ied$|ieth$|iest$/, 'y'); add(/eth$|est$|ed$|ing$|es$|en$/, '', 'e'); add(/(.)\1(eth|est|ed|ing)$/, '$1'); add(/s$/, ''); add(/ly$/, ''); const odd = { men: 'man', women: 'woman', children: 'child', begat: 'beget', begotten: 'beget', spake: 'speak', saith: 'say', said: 'say', came: 'come', went: 'go', gave: 'give', hath: 'have', made: 'make', brought: 'bring', saw: 'see', knew: 'know', took: 'take' }[w]; if (odd) o.splice(1, 0, odd); return [...new Set(o)].filter(x => x.length > 1); };
async function webster(w) {
  const ix = await loadWords('webster', 'index'), out = [];
  for (const f of webForms(w)) {
    let a = 0, z = ix.length - 1; while (a < z) { const m = (a + z + 1) >> 1; ix[m] <= f ? a = m : z = m - 1; }
    const e = (await loadWords('webster', a)).filter(x => x[0].toLowerCase() === f); out.push(...e); if (out.reduce((n, x) => n + x[1].length, 0) > 160) break; // a short entry such as Loved also shows Love
  } return out;
}
const webHtml = es => es.map(([w, t]) => `<div class="web"><h3>${esc(w)}</h3>${t.split('\n').map(p => `<p>${linkify(p)}</p>`).join('')}</div>`).join('');
// A KJV+ verse: each word with a number can be tapped. Words in italics were added by the translators.
function plusHtml(t, L, nums = true) {
  let it = false; const ital = s => { let o = it ? '<i>' : ''; for (const ch of esc(s)) { if (ch === '[') { o += '<i>'; it = true; } else if (ch === ']') { o += '</i>'; it = false; } else o += ch; } return o + (it ? '</i>' : ''); };
  return t.replace(/([^{}]*)((?:\{\d+\})+)|([^{}]+)$/g, (all, s, n, end) => {
    if (end !== undefined) return ital(end); const ns = n.match(/\d+/g).map(x => L + x), [, pre, w] = /^([\s,.;:?!()]*)(.*)$/.exec(s);
    const clean = w.replace(/[[\]]/g, '').trim(); return `${ital(pre)}<a class="sn" href="#/words/${ns[0]}" data-s="${ns}" data-w="${esc(clean)}">${ital(w)}${nums ? `<sub>${ns.map(x => x.slice(1)).join(' ')}</sub>` : clean ? '' : '·'}</a>`;
  });
}
const loadPlus = b => loadWords('plus', b);
const plusVerse = (d, b, c, v) => plusHtml(d[c - 1]?.[v - 1] || '', b < 40 ? 'H' : 'G');
async function strongPanel(ns, word = '') {
  const es = (await Promise.all(ns.map(strongEntry))).filter(Boolean), en = word.replace(/[^A-Za-z’' -]/g, ' ').trim().split(/\s+/).pop() || '';
  openPanel(`<h2>${esc(word || ns.join(', '))}</h2>${es.map(e => strongHtml(e)).join('')}${en.length > 1 ? `<h2>Webster 1828: ${esc(en)}</h2><div id="pweb"><p class="hint">${t('loading')}</p></div>` : ''}`);
  const box = $('#pweb'); if (!box) return; const w = await webster(en).catch(() => null);
  box.innerHTML = w?.length ? webHtml(w) : `<p class="hint">${w ? 'Webster 1828 has no entry for this word.' : 'The dictionary could not be loaded.'}</p>`;
}
document.addEventListener('click', e => { const a = e.target.closest?.('[data-s]'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); strongPanel(a.dataset.s.split(','), a.dataset.w).catch(() => toast('The dictionary could not be loaded')); });

function viewWordDetail(el, [a = '']) {
  const n = strongNo(a); let live = true;
  el.innerHTML = `<div class="page">${LessonView.crumb('#/words', 'Dictionary')}<h1>Strong's Dictionary</h1><form id="wf" class="row"><input id="wq" type="search" value="${esc(n)}" aria-label="Dictionary search"><button class="btn main">${t('search')}</button></form><div id="wr"><p>${t('loading')}</p></div></div>`;
  $('#wf').onsubmit = event => { event.preventDefault(); location.hash = dictionaryRoute($('#wq').value.trim(), 'all'); };
  const R = $('#wr'), fail = () => { if (live) R.innerHTML = '<p>The dictionary could not be loaded. Open it once while you are online.</p>'; };
  strongEntry(n).then(e => {
    if (!live) return; if (!e) { R.innerHTML = `<p>${n} has no entry in Strong's dictionary. Hebrew goes from H1 to H8674, Greek from G1 to G5624.</p>`; return; }
    const at = usedAt(e); let shown = 0; R.innerHTML = `${strongHtml(e, true)}<h2>${at.length.toLocaleString('en')} verses with this word</h2><ul class="xl" id="wl"></ul><button class="btn" id="wm">Show more</button>`;
    const more = () => { const li = document.createElement('div'); li.innerHTML = at.slice(shown, shown += 30).map(r => `<li>${refLink(r)}<div data-verse="${refData(r)}"></div></li>`).join(''); const add = [...li.children]; $('#wl').append(...add); add.forEach(fillVerses); $('#wm').hidden = shown >= at.length; };
    $('#wm').onclick = more; more();
  }).catch(fail);
  return () => { live = false; };
}

// The complete search index is requested only by dictionary browsing/search.
let dictionaryIndex, dictionaryWait;
function BE_DICTIONARY_INDEX(rows) { dictionaryIndex = rows; }
function loadDictionaryIndex() {
  if (dictionaryIndex) return Promise.resolve(dictionaryIndex);
  return dictionaryWait ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => { script.remove(); dictionaryWait = null; reject(new Error('Dictionary index unavailable')); };
    script.src = 'js/generated/dictionary-index.js?v=' + (document.querySelector('script[src*="js/words.js"]')?.src.match(/[?&]v=(\d+)/)?.[1] || '135');
    script.onerror = fail;
    script.onload = () => { script.remove(); dictionaryIndex ? resolve(dictionaryIndex) : fail(); };
    document.head.append(script);
  });
}
const dictionaryNormalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const dictionaryMatches = (row, query, language) => {
  if (language !== 'all' && row[5].toLowerCase() !== language) return false;
  const number = strongNo(query);
  const digits = /^0*(\d{1,4})$/.exec(query.trim());
  if (digits) return row[0].slice(1) === String(Number(digits[1]));
  return number ? row[0] === number : !query || row[6].includes(dictionaryNormalize(query));
};
const dictionaryPage = (rows, query, language, requested) => {
  const matches = rows.filter(row => dictionaryMatches(row, query, language));
  const pages = Math.max(1, Math.ceil(matches.length / 50));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(requested)) || 1));
  return {total: matches.length, pages, page, rows: matches.slice((page - 1) * 50, page * 50)};
};
const dictionaryRoute = (query, language, page = 1) => query
  ? `#/words/find/${encodeURIComponent(query)}/${language}/${page}`
  : `#/words/browse/${language}/${page}`;

function viewWords(el, [a = '', b = '', c = '', d = '']) {
  if (strongNo(a)) return viewWordDetail(el, [a]);
  const query = a === 'find' ? b.trim() : '';
  const selected = a === 'find' ? c : a === 'browse' ? b : 'all';
  const language = ['hebrew', 'greek', 'aramaic'].includes(selected) ? selected : 'all';
  const requested = a === 'find' ? d : c;
  let live = true;
  el.innerHTML = `<div class="page dictionary-page">${LessonView.crumb('#/study', 'Study')}<h1>Hebrew, Greek and Aramaic Dictionary</h1>
    <p class="lead">Browse all 14,197 Strong's entries. Search an original word, transliteration, definition, KJV translated word, or Strong's number.</p>
    <form id="wf" class="row"><input id="wq" type="search" value="${esc(query)}" placeholder="Word, meaning, H0430 or G0026" aria-label="Dictionary search"><button class="btn main">${t('search')}</button></form>
    <label for="dictionary-language">Language </label><select id="dictionary-language">${[['all','All languages'],['hebrew','Hebrew'],['greek','Greek'],['aramaic','Aramaic']].map(([value, label]) => `<option value="${value}"${language === value ? ' selected' : ''}>${label}</option>`).join('')}</select>
    <p class="hint">Aramaic entries retain the source's historical “Chaldee” label in their definitions. Etymology alone does not change a Greek entry's language.</p>
    <div id="wr" aria-live="polite"><p>${t('loading')}</p></div>
    <section id="dictionary-webster"${query ? '' : ' hidden'}><h2>Webster 1828</h2><div id="dictionary-webster-results">${t('loading')}</div></section></div>`;
  const go = (page = 1) => { location.hash = dictionaryRoute($('#wq').value.trim(), $('#dictionary-language').value, page); };
  $('#wf').onsubmit = event => { event.preventDefault(); go(); };
  $('#dictionary-language').onchange = () => go();
  const results = $('#wr');
  const render = () => loadDictionaryIndex().then(rows => {
    if (!live) return;
    const result = dictionaryPage(rows, query, language, requested);
    const start = result.total ? (result.page - 1) * 50 + 1 : 0;
    results.innerHTML = `<p role="status" id="dictionary-total">${result.total.toLocaleString('en')} matching entries · ${start}–${Math.min(result.page * 50, result.total)}</p>
      <nav class="dictionary-pagination" aria-label="Dictionary pages"><button class="btn" id="dictionary-prev"${result.page === 1 ? ' disabled' : ''}>Previous</button>
      <label>Page <select id="dictionary-page" aria-label="Dictionary page">${Array.from({length:result.pages}, (_, i) => `<option value="${i+1}"${i+1 === result.page ? ' selected' : ''}>${i+1}</option>`).join('')}</select> of ${result.pages}</label>
      <button class="btn" id="dictionary-next"${result.page === result.pages ? ' disabled' : ''}>Next</button></nav>
      <div id="dictionary-entries">${result.rows.map(row => `<a class="srow" href="#/words/${row[0]}"><b lang="${wordLanguageCode(row[5])}" dir="auto">${esc(row[1])}</b><span>${esc(row[2])} <small>${row[0]}</small></span>${languageBadge(row[5])}<em>${esc(row[3]) || 'Open full definition'}</em><small>${row[4].toLocaleString('en')} verses</small></a>`).join('') || '<p>No matching entries. Try another word or language.</p>'}</div>`;
    const openPage = page => { location.hash = dictionaryRoute(query, language, page); };
    $('#dictionary-prev').onclick = () => openPage(result.page - 1);
    $('#dictionary-next').onclick = () => openPage(result.page + 1);
    $('#dictionary-page').onchange = event => openPage(event.target.value);
  }).catch(() => {
    if (!live) return;
    results.innerHTML = '<p>The dictionary index could not be loaded. Keep the complete portable app together, or open this dictionary online before using it offline.</p><button class="btn" id="dictionary-retry">Retry</button>';
    $('#dictionary-retry').onclick = render;
  });
  render();
  if (query) {
    const box = $('#dictionary-webster-results');
    webster(query).then(entries => { if (live) box.innerHTML = entries.length ? webHtml(entries) : '<p>Webster 1828 has no entry for this word.</p>'; }, () => { if (live) box.textContent = 'Webster 1828 could not be loaded.'; });
  }
  return () => { live = false; };
}
