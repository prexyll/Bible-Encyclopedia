// KJV+ with Strong's numbers, the full Hebrew and Greek dictionary, and Webster 1828. Files load only when needed.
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
const strongEntry = n => loadWords('strongs', n[0] + Math.floor(n.slice(1) / 500)).then(d => { const e = d[n.slice(1)]; return e && { n, word: e[0], tr: e[1], say: e[2], pos: e[3], def: e[4], more: e[5], kjv: e[6], at: e[7] }; });
const VERSE_START = BIBLE_BOOKS.flatMap(b => b.counts.map((n, i) => [b.id, i + 1, n])).reduce((a, [b, c, n]) => { a.list.push([a.sum, b, c]); a.sum += n; return a; }, { sum: 0, list: [] });
const verseAt = i => { const L = VERSE_START.list; let a = 0, z = L.length - 1; while (a < z) { const m = (a + z + 1) >> 1; L[m][0] <= i ? a = m : z = m - 1; } const [s, b, c] = L[a], v = i - s + 1; return { b, c, v, c2: c, v2: v }; };
const usedAt = e => { let i = 0; return e.at ? e.at.split(' ').map(x => verseAt(i += parseInt(x, 36))) : []; };
const strongLinks = s => esc(s).replace(/\b([HG])(\d{1,4})\b/g, '<a href="#/words/$1$2" data-s="$1$2">$1$2</a>');
const strongHtml = (e, big) => `<div class="sdef"><p class="sw"><b lang="${e.n[0] === 'H' ? 'he' : 'el'}" dir="auto">${esc(e.word)}</b> <span>${esc(e.tr)}</span> <a href="#/words/${e.n}">${e.n}</a></p>
  <p class="hint">${e.n[0] === 'H' ? 'Hebrew' : 'Greek'}${e.pos ? `, ${esc(e.pos.toLowerCase())}` : ''}. Say: ${esc(e.say)}</p><p><b>Strong's:</b> ${strongLinks(e.def.split(' KJV:')[0])}</p>
  ${e.more.length ? `<p><b>${e.n[0] === 'H' ? 'Brown-Driver-Briggs' : 'Thayer'}:</b></p><ul class="smore">${e.more.map(([d, t]) => `<li style="margin-left:${d * 18}px">${strongLinks(t)}</li>`).join('')}</ul>` : ''}
  ${e.kjv.length ? `<p><b>In the KJV:</b> ${e.kjv.slice(0, big ? 10 : 6).map(([w, n]) => `${esc(w)} (${n.toLocaleString('en')})`).join(', ')}</p>` : ''}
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

function viewWords(el, [a = '', b = '']) {
  const n = strongNo(a), q = a === 'find' ? b.trim() : ''; let live = true;
  el.innerHTML = `<div class="page"><h1>${ceb('Word dictionaries')}</h1><form id="wf" class="row"><input id="wq" type="search" value="${esc(n || q)}" placeholder="English word, or H430, or G26" aria-label="Word or Strong's number"><button class="btn main">${t('search')}</button></form><div id="wr">${n || q ? `<p>${t('loading')}</p>` : `
    <p class="lead">The full Strong's dictionary of Hebrew and Greek, and Noah Webster's English dictionary of 1828.</p><p>Type an English word such as ${['grace', 'charity', 'repent', 'baptize'].map(w => `<a class="chip" href="#/words/find/${w}">${w}</a>`).join('')} or a number such as ${['H430', 'H3068', 'G26', 'G3056'].map(w => `<a class="chip" href="#/words/${w}">${w}</a>`).join('')}</p>
    <p>You can also open the <a href="#/bible" id="wplus">Bible in KJV+</a> and tap any word.</p>${langNote()}`}</div></div>`;
  $('#wf').onsubmit = e => { e.preventDefault(); const v = $('#wq').value.trim(); if (v) location.hash = strongNo(v) ? `#/words/${strongNo(v)}` : `#/words/find/${encodeURIComponent(v)}`; };
  const pl = $('#wplus'); if (pl) pl.onclick = () => { store.set('be-plus', true); store.set('be-compare', false); };
  const R = $('#wr'), fail = () => { if (live) R.innerHTML = '<p>The dictionary could not be loaded. Open it once while you are online.</p>'; };
  if (n) strongEntry(n).then(e => {
    if (!live) return; if (!e) { R.innerHTML = `<p>${n} has no entry in Strong's dictionary. Hebrew goes from H1 to H8674, Greek from G1 to G5624.</p>`; return; }
    const at = usedAt(e); let shown = 0; R.innerHTML = `${strongHtml(e, true)}<h2>${at.length.toLocaleString('en')} verses with this word</h2><ul class="xl" id="wl"></ul><button class="btn" id="wm">Show more</button>`;
    const more = () => { const li = document.createElement('div'); li.innerHTML = at.slice(shown, shown += 30).map(r => `<li>${refLink(r)}<div data-verse="${refData(r)}"></div></li>`).join(''); const add = [...li.children]; $('#wl').append(...add); add.forEach(fillVerses); $('#wm').hidden = shown >= at.length; };
    $('#wm').onclick = more; more();
  }).catch(fail);
  if (q) Promise.all([loadWords('strongs', 'find'), webster(q).catch(() => null)]).then(([f, w]) => {
    if (!live) return; const k = q.toLowerCase(), has = new RegExp(`(^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`), bare = s => s.normalize('NFD').replace(/[^\p{L}]/gu, '').toLowerCase();
    const hits = f.filter(x => has.test(x[3]) || x[1] === q || bare(x[2]) === bare(q)).sort((x, y) => y[4] - x[4]);
    const box = (L, h) => { const r = hits.filter(x => x[0][0] === L); return r.length ? `<h2>${h} (${r.length})</h2><div>${r.slice(0, 40).map(x => `<a class="srow" href="#/words/${x[0]}"><b lang="${L === 'H' ? 'he' : 'el'}">${esc(x[1])}</b><span>${esc(x[2])} <small>${x[0]}</small></span><em>${esc(x[3])}</em><small>${x[4].toLocaleString('en')} verses</small></a>`).join('')}</div>` : ''; };
    R.innerHTML = `<h2>Webster 1828</h2>${w?.length ? webHtml(w) : `<p>${w ? `Webster 1828 has no entry for “${esc(q)}”.` : 'Webster could not be loaded.'}</p>`}${box('H', 'Hebrew words behind it')}${box('G', 'Greek words behind it')}${hits.length ? '' : `<p>No Hebrew or Greek word is commonly translated “${esc(q)}” in the KJV.</p>`}`;
  }).catch(fail);
  return () => { live = false; };
}
