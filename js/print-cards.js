// Print Studio, Scripture Cards: #/print/cards. The verses come from the installed Bibles; data/print-sets.js only names them.
const PrintCards = (() => {
  const P = PrintPages, B = PrintBase, L = PrintLayout, KEY = 'fot-print-cards', LIST = PRINT_SETS.cards;
  const SIZES = [['card', 'Business card (90 × 55 mm)', 90, 55], ['wallet', 'Wallet card (85 × 54 mm)', 85, 54], ['a7', 'Large card, A7 (105 × 74 mm)', 105, 74], ['a6', 'Postcard, A6 (148 × 105 mm)', 148, 105], ['tall', 'Tall card (62 × 95 mm)', 62, 95], ['mark', 'Bookmark (48 × 145 mm)', 48, 145], ['custom', 'My own size', 90, 55]];
  const STYLES = [['words', 'Words only'], ['small', 'Small picture'], ['band', 'Picture across the card']];
  const BACKS = [['none', 'Front only'], ['ref', 'Reference only'], ['church', 'Church details'], ['picture', 'Picture'], ['notes', 'Lines for writing'], ['other', 'The same verse in another language'], ['memory', 'Memory card: reference in front, verse behind']];
  const DEFAULTS = { lang: '', appLang: '', group: 'salvation', picked: 'John 3:16;John 5:24;Romans 3:23;Romans 5:8;Romans 6:23;Romans 10:9;Ephesians 2:8-9;Acts 16:31;Titus 3:5;John 14:6', design: 'olive', style: 'small', size: 'card', w: 90, h: 55, back: 'none', second: 'tl', paper: 'a4', orient: 'auto', margin: 8, gap: 0, guide: 'lines', fill: true, duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0 };
  const picks = s => s.picked.split(';').filter(Boolean);
  const artOf = ref => (LIST.find(g => g.refs.includes(ref)) || LIST[0]).art;
  const LEAST = 6.5;

  // The largest letters with which the words fit the card.
  function fit(html, w, h, most) {
    const bench = B.benchEl(); bench.innerHTML = html(most);
    const box = bench.querySelector('.cd-words'), face = bench.firstElementChild, ok = size => { face.style.fontSize = size.toFixed(2) + 'pt'; return box.firstElementChild.offsetHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth; };
    let low = 5, high = most;
    if (ok(high)) return high;
    for (let i = 0; i < 7; i++) { const mid = Math.round((low + high) * 50) / 100; if (ok(mid)) low = mid; else high = mid; }
    return Math.floor(low * 100) / 100;
  }
  function face(s, w, h, inner, art, size, style) {
    const pad = Math.min(5, Math.max(3, Math.min(w, h) * .07)), tall = h > w * 1.2;
    const pic = style === 'band' ? P.picture(art, tall ? w - 2 * pad : (w - 2 * pad) * .34, tall ? h * .3 : h - 2 * pad) : style === 'small' ? `<div class="cd-mark" style="width:${(Math.min(w, h) * .24).toFixed(1)}mm">${PrintArt.own(PrintArt.mark(art))}</div>` : '';
    return `<div class="pf pg cd t-${s.design} ${tall ? 'tall' : ''}" style="width:${w.toFixed(3)}mm;height:${h.toFixed(3)}mm;font-size:${size.toFixed(2)}pt"><div class="pf-paper"></div><div class="cd-in" style="inset:${pad}mm">${pic}<div class="cd-words"><div class="cd-mid">${inner}</div></div></div></div>`;
  }
  const fitted = (s, w, h, inner, art, style, most) => { const size = fit(z => face(s, w, h, inner, art, z, style), w, h, most); return { size, html: face(s, w, h, inner, art, size, style) }; };

  async function compose(s, current = () => true) {
    const refs = picks(s), ed = LANG_ED[s.lang], two = LANG_ED[s.second], D = PrintDocs, T = PRINT_SETS.labels[s.lang];
    if (!refs.length) return { error: 'Choose at least one verse.' };
    await Promise.all([D.loadRefs(refs, ed), s.back === 'other' ? D.loadRefs(refs, two) : 0]);
    if (!current()) return null;
    const [, , w0, h0] = SIZES.find(x => x[0] === s.size), [w, h] = s.size === 'custom' ? [s.w, s.h] : [w0, h0];
    const plan = o => L.sheet({ mode: 'size', format: 'single', tractW: w, tractH: h, paper: s.paper, orient: o, margin: s.margin, gap: s.gap });
    const layout = s.orient === 'auto' ? ['portrait', 'landscape'].map(plan).reduce((a, b) => b.count > a.count ? b : a) : plan(s.orient);
    if (layout.error) return { error: layout.error.replace('tract', 'card').replace('tracts', 'cards') };
    const most = Math.min(20, Math.max(9, Math.sqrt(w * h) * .19)), verse = (ref, edition) => `<blockquote class="v" lang="${ED_LANG[edition]}">${esc(D.wordsOf(ref, edition))}</blockquote><p class="cd-ref">${esc(D.nameOf(ref, edition))} <small>${esc(ED_SHORT[edition])}</small></p>`;
    const alone = ref => `<div class="cd-big">${esc(D.nameOf(ref, ed))}</div>`, church = P.churchHTML(s.lang), small = [], long = [];
    const cards = refs.map(ref => {
      const art = artOf(ref), read = (edition, style) => { const f = fitted(s, w, h, verse(ref, edition), art, style, most); if (f.size < LEAST) small.push(D.nameOf(ref, edition)); return f.html; };
      const plain = (inner, style = 'words', top = most) => fitted(s, w, h, inner, art, style, top).html;
      const front = s.back === 'memory' ? plain(alone(ref), s.style, most * 1.3) : read(ed, s.style);
      const back = { none: () => '', ref: () => plain(alone(ref), 'words', most * 1.3), memory: () => read(ed, 'words'), other: () => read(two, 'words'), church: () => plain(church || '<p class="cover-by">Foundation of Truth · Biblical Truth — Rightly Divided</p>', 'words', 12),
        picture: () => `<div class="pf pg cd t-${s.design}" style="width:${w}mm;height:${h}mm"><div class="pf-paper"></div><div class="cd-in" style="inset:3.5mm">${P.picture(art, w - 7, h - 7)}</div></div>`,
        notes: () => face(s, w, h, `<div class="wl">${'<i></i>'.repeat(Math.max(2, Math.floor((h - 12) / 7.2)))}</div>`, art, 11.5, 'words') }[s.back]();
      if (!D.wordsOf(ref, ed)) long.push(ref);
      return { front, back };
    });
    const per = layout.count, wanted = s.fill ? Math.ceil(cards.length / per) * per : cards.length, all = Array.from({ length: wanted }, (_, i) => cards[i % cards.length]), sheets = [], names = [], axis = L.flipAxis(layout.W, layout.H, s.duplex);
    const lines = L.guides(layout, s.guide);
    for (let i = 0, n = 1; i < all.length; i += per, n++) {
      const part = all.slice(i, i + per), at = c => ({ x: c.x, y: c.y, w, h });
      if (s.sides !== 'back' || s.back === 'none') { sheets.push(P.sheetHTML(layout.W, layout.H, part.map((c, j) => ({ ...at(layout.cells[j]), html: c.front })), lines, [0, 0], 'front', s.guide)); names.push(s.back === 'none' ? `Sheet ${n}` : `Sheet ${n}, front`); }
      if (s.back !== 'none' && s.sides !== 'front') { sheets.push(P.sheetHTML(layout.W, layout.H, part.map((c, j) => ({ ...L.backCell(at(layout.cells[j]), layout.W, layout.H, axis), html: c.back })), [], [s.nudgeX, s.nudgeY], 'back')); names.push(`Sheet ${n}, back`); }
    }
    const warn = [], other = s.orient === 'auto' ? 0 : plan(s.orient === 'portrait' ? 'landscape' : 'portrait').count;
    if (small.length) warn.push(`The letters are very small on ${small.length === 1 ? 'this card' : 'these cards'}: ${esc([...new Set(small)].slice(0, 6).join(', '))}. Use a larger card, or “Words only”.`);
    if (long.length) warn.push(`Not found in this Bible: ${esc(long.join(', '))}.`);
    if (other > per) warn.push(`The other paper direction fits ${other} cards on a sheet.`);
    return { sheets, names, W: layout.W, H: layout.H, warn, cards: cards.length, per, small: small.length, note: `<b>${cards.length} verse${cards.length === 1 ? '' : 's'}</b> · ${per} cards on a sheet · ${Math.ceil(wanted / per)} sheet${wanted > per ? 's' : ''}` };
  }

  // Words are looked for in the chosen Bible only.
  let found = [], asked = '';
  async function find(query, lang) {
    const typed = FOTBibleSearch.reference(query, { parse: parseRef, books: BIBLE_BOOKS });
    if (typed) { const r = typed.ref; return r.v ? [refName(r, 'KJV')] : []; }
    const words = FOTBibleSearch.normalize(query).split(' ').filter(Boolean), out = [], ed = LANG_ED[lang];
    if (words.join('').length < 3) return [];
    for (const book of BIBLE_BOOKS) (await loadBook(ed, book.id)).forEach((ch, c) => ch.forEach((text, v) => { if (out.length < 200) { const plain = ` ${FOTBibleSearch.normalize(text)} `; if (words.every(w => plain.includes(' ' + w))) out.push([plain.includes(words.join(' ')) ? 0 : 1, refName({ b: book.id, c: c + 1, v: v + 1, c2: c + 1, v2: v + 1 }, 'KJV')]); } }));
    return out.sort((a, b) => a[0] - b[0]).slice(0, 40).map(x => x[1]);
  }

  function view(el) {
    const row = (ref, s, act, sign) => `<li><span>${esc(PrintDocs.nameOf(ref, LANG_ED[s.lang]))}</span><button type="button" class="btn" data-act="${act}" data-ref="${esc(ref)}" aria-label="${sign === '+' ? 'Add' : 'Remove'} ${esc(ref)}">${sign}</button></li>`;
    const results = s => found.length ? `<ul class="ps-list ps-picks">${found.filter(r => !picks(s).includes(r)).map(r => row(r, s, 'add', '+')).join('')}</ul>` : asked ? '<p class="hint">Nothing was found. Try a reference such as John 3:16, or fewer words.</p>' : '';
    return P.studio(el, {
      title: 'Scripture Cards', back: ['#/print', 'Print Studio'], key: KEY, defaults: DEFAULTS, redraw: ['group', 'lang'],
      lead: 'Choose verses, a card size and a design. The cards are placed on the paper for you.',
      when: s => ({ custom: s.size === 'custom', second: s.back === 'other', back: s.back !== 'none' }),
      fix(s) { if (s.appLang !== LANG || !s.lang) { s.lang = LANG; s.appLang = LANG; } if (s.second === s.lang) s.second = s.lang === 'tl' ? 'en' : 'tl'; if (!SIZES.some(x => x[0] === s.size)) s.size = 'card'; if (!LIST.some(g => g.slug === s.group)) s.group = LIST[0].slug; },
      controls(s, f) {
        const g = LIST.find(x => x.slug === s.group), mine = picks(s);
        return B.group('Verses', `${f.language(s)}${f.select(s, 'group', 'Subject', LIST.map(x => [x.slug, x.title[s.lang]]))}
            <div class="ps-two"><button type="button" class="btn" data-act="only">Use these ${g.refs.length} verses</button><button type="button" class="btn" data-act="all">Add them all</button></div>
            <ul class="ps-list ps-picks">${g.refs.filter(r => !mine.includes(r)).map(r => row(r, s, 'add', '+')).join('')}</ul>
            <label>Find any verse<input type="search" id="pc-q" value="${esc(asked)}" placeholder="John 3:16, or words"></label><button type="button" class="btn" data-act="find">Find</button><div id="pc-found">${results(s)}</div>`)
          + B.group(`Your cards (${mine.length})`, `<ul class="ps-list ps-picks">${mine.map(r => row(r, s, 'drop', '×')).join('')}</ul>${mine.length ? '<button type="button" class="btn" data-act="none">Remove all</button>' : '<p class="hint">Add a verse above.</p>'}`)
          + B.group('Card', `${f.select(s, 'size', 'Size', SIZES)}<div class="ps-pair" data-when="custom">${f.number(s, 'w', 'Width (mm)', 40, 200)}${f.number(s, 'h', 'Height (mm)', 40, 280)}</div>${f.select(s, 'style', 'Front', STYLES)}${f.select(s, 'back', 'Back', BACKS)}<div data-when="second">${f.select(s, 'second', 'Language on the back', Object.entries(B.LANG_NAMES).filter(([k]) => k !== s.lang))}</div>${f.design(s)}`)
          + B.group('Paper and cutting', `${f.paper(s, ['a4', 'a3', 'letter', 'legal'])}${f.select(s, 'orient', 'Paper direction', [['auto', 'The one that fits more cards'], ['portrait', 'Upright'], ['landscape', 'Sideways']])}${f.select(s, 'guide', 'Cutting guides', [['lines', 'Lines'], ['marks', 'Small marks in the margin'], ['none', 'None']])}<div class="ps-pair">${f.number(s, 'margin', 'Margin (mm)', 3, 30)}${f.number(s, 'gap', 'Space between (mm)', 0, 20)}</div>${f.check(s, 'fill', 'Fill the last sheet with more copies')}<div data-when="back">${f.duplex(s)}</div>`, false);
      },
      build: compose,
      act(act, b, api) {
        const s = api.s, mine = picks(s), g = LIST.find(x => x.slug === s.group), put = list => api.set({ picked: [...new Set(list)].slice(0, 120).join(';') });
        if (act === 'add') put([...mine, b.dataset.ref]);
        else if (act === 'drop') put(mine.filter(r => r !== b.dataset.ref));
        else if (act === 'none') put([]);
        else if (act === 'only') put(g.refs);
        else if (act === 'all') put([...mine, ...g.refs]);
        else if (act === 'find') {
          asked = $('#pc-q', el).value.trim(); if (!asked) return;
          $('#pc-found', el).innerHTML = `<p class="hint">${t('loading')}</p>`;
          find(asked, s.lang).then(list => { found = list; const at = $('#pc-found', el); if (at) at.innerHTML = results(api.s); }, () => toast('The Bible could not be searched. Open this page once with internet.'));
        }
      },
    });
  }
  return Object.freeze({ view, compose, find, DEFAULTS, SIZES });
})();
