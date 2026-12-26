// Print Studio: #/print, #/print/tracts, #/print/tracts/<slug>. Loaded only when opened (SPEED.md).
// Tract words come from data/print-tracts.js (the SQLite export), verses from the app's own Bibles, drawings from
// js/print-art.js, sheet geometry from js/print-layout.js. Printable pages are made only when asked for.
const PrintStudio = (() => {
  const L = PrintLayout, DATA = PRINT_TRACTS;
  const LANG_NAMES = { en: 'English — King James Version', tl: 'Tagalog — Ang Dating Biblia', ceb: 'Cebuano / Bisaya — Bugna' };
  const CATEGORY_NAMES = { salvation: 'Salvation', assurance: 'Assurance', 'christian-life': 'Christian life', eternity: 'Eternity', prophecy: 'Prophecy' };
  const SECTIONS = [['tracts', 'Gospel Tracts', 'Printable tracts in English, Tagalog and Cebuano', 'way'],
    ['', 'Bible Lesson Handouts', 'Lessons on one or two pages', 'light'], ['', 'New Believers Booklets', 'The first steps of a new believer', 'water'],
    ['', 'Scripture Cards', 'Memory verses to carry and give', 'gift'], ['', 'Bible Maps and Charts', 'Large sheets for teaching', 'road'], ['', 'Custom Print Layouts', 'Your own words and pictures', 'ways']];
  const DEFAULTS = { lang: 'en', back: '', design: 'olive', format: 'double', paper: 'a4', customW: 210, customH: 330, orient: 'portrait', mode: 'count', count: 4, cols: 2, rows: 2, tractW: 90, tractH: 140,
    margin: 8, gap: 0, bleed: 0, guides: 'marks', edition: 'compact', duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0, wanted: 100, appLang: '' };
  const CHURCH_FIELDS = [['name', 'Church name'], ['pastor', 'Pastor’s name'], ['address', 'Address'], ['contact', 'Contact number'], ['website', 'Website'], ['qr', 'QR code (web address or short message)'], ['services', 'Service schedule'], ['invite', 'Personal invitation']];
  const SETTINGS = 'fot-print-settings', CHURCH = 'fot-print-church', PRESETS = 'fot-print-presets';
  const MM = 96 / 25.4;
  // The three content formats. The format alone decides the words and the Scripture; the number on a sheet never does.
  // layout: the paper layout chosen with the format. per and single: how many on a sheet, front and back or one side.
  const EDITIONS = {
    full: { name: 'Full', layout: 'trifold', per: 2, single: 1, about: 'Every explanation, and every verse written out; the closing reading verses are named. Starts as a tri-fold.' },
    compact: { name: 'Compact', layout: 'double', per: 4, single: 2, about: 'Short lines, with the main verses written out. The front verse, closing verses and supporting verses are named by reference.' },
    card: { name: 'Pocket Gospel Card', layout: 'double', per: 6, single: 2, about: 'The Gospel in a few steps with its own key verses. One side, front and back, or folded for larger print.' },
  };
  const flat = format => format === 'single' || format === 'double';
  // A Pocket Gospel Card is not folded, except for larger print: front and back of a half sheet, folded once.
  const cardTakes = format => flat(format) || format === 'bifold';
  const largeCard = s => s.edition === 'card' && s.format === 'bifold' && s.mode === 'count' && s.count === L.FORMATS.bifold.per;
  // Folded formats have their own count.
  const perSheet = (edition, format) => format === 'double' ? EDITIONS[edition].per : format === 'single' ? EDITIONS[edition].single : L.FORMATS[format].per;

  function clean(o) {
    const s = Object.fromEntries(Object.entries(DEFAULTS).map(([k, d]) => [k, o && typeof o[k] === typeof d ? o[k] : d]));
    if (!EDITIONS[s.edition]) s.edition = DEFAULTS.edition;
    if (!L.FORMATS[s.format] || (s.edition === 'card' && !cardTakes(s.format))) s.format = 'double';
    return s;
  }
  let settings = clean(store.get(SETTINGS, {}));
  const church = () => store.get(CHURCH, {}) || {};
  const ready = () => DATA.library.filter(t => t.ready);

  // ---------- Loading ----------
  async function stylesReady() {
    loadStyle('print-studio');
    const link = document.querySelector('link[href^="css/print-studio.css"]');
    if (!link.sheet) await new Promise((ok, bad) => { link.addEventListener('load', ok, { once: true }); link.addEventListener('error', () => { link.remove(); bad(new Error('styles')); }, { once: true }); });
    if (document.fonts) await Promise.all(['400 16px "FOT Print Serif"', '700 16px "FOT Print Serif"', 'italic 500 16px "FOT Print Verse"', '400 16px "FOT Sans"', '700 16px "FOT Sans"'].map(f => document.fonts.load(f).catch(() => {})));
  }
  const blocksOf = (slug, edition) => DATA.tracts[slug][edition === 'card' ? 'card' : 'blocks'];
  const booksOf = (slug, lang) => [...new Set([...blocksOf(slug, 'full'), ...blocksOf(slug, 'card')].flatMap(b => b.refs.map(r => r[1])))].map(id => [LANG_ED[lang], id]);
  // Which verses of a part are written out and which are only named. The pages and the Scripture list both use this.
  function verses(block, edition) {
    const by = role => block.refs.filter(r => r[0] === role);
    // The closing words give the new believer verses to read. They are named, never written out, in every format.
    if (block.kind === 'next') return { main: [], answer: [], named: [...by('main'), ...by('more')] };
    if (edition === 'full') return { main: [...by('main'), ...by('more')], answer: by('answer'), named: [] };
    if (block.kind === 'cover') return { main: [], answer: [], named: [...by('main'), ...by('more')] };
    return { main: by('main'), answer: by('answer'), named: by('more') };
  }
  function scriptureOf(slug, edition, lang) {
    const parts = blocksOf(slug, edition).map(b => verses(b, edition));
    const kinds = blocksOf(slug, edition).map(b => b.kind);
    const names = (refs, kind) => refs.map(r => kind === 'next' ? closingName(lang, r) : verseName(LANG_ED[lang], r));
    return { printed: parts.flatMap(v => names([...v.main, ...v.answer])), named: parts.flatMap((v, i) => names(v.named, kinds[i])) };
  }
  const loadVerses = list => Promise.all(list.map(([ed, id]) => loadBook(ed, id)));
  const verseText = (ed, [, b, c, v, v2]) => bibleCache[`${ed}/${b}`][c - 1].slice(v - 1, v2).join(' ');
  const verseName = (ed, [, b, c, v, v2]) => refName({ b, c, v, c2: c, v2 }, ed);
  // The closing verses are written the way the owner gave them: their book names and a long dash in a range.
  const closingName = (lang, [, b, c, v, v2]) => `${DATA.labels[lang][`next-book-${b}`] || refName({ b, c, v: 0, c2: c, v2: 0 }, LANG_ED[lang]).replace(/ \d+$/, '')} ${c}:${v}${v2 > v ? '\u2013' + v2 : ''}`;

  // ---------- The parts of a tract ----------
  const wrap = (kind, html, style = '') => `<section class="u u-${kind}"${style ? ` style="${style}"` : ''}>${html}</section>`;
  const quote = (ed, ref) => `<blockquote class="v"><span lang="${ED_LANG[ed]}">${esc(verseText(ed, ref))}</span> <cite>${esc(verseName(ed, ref))}</cite></blockquote>`;
  // Verses that are only named say so, or a bare reference would read as the source of the quotation above it.
  const also = (ed, refs, lang, closing) => refs.length ? `<p class="also">${esc(DATA.labels[lang][closing ? 'also-next' : 'also'])}: <span class="refs">${refs.map(r => esc(closing ? closingName(lang, r) : verseName(ed, r))).join(' · ')}</span></p>` : '';
  const DIVIDER = `<svg class="divider" viewBox="0 0 120 14" aria-hidden="true"><path d="M8,7H46M74,7H112" class="d-line"/>${[-1, 1].map(side => [0, 1, 2].map(i => `<ellipse cx="${60 + side * (4 + i * 5)}" cy="${i % 2 ? 9.6 : 4.4}" rx="4.2" ry="1.7" transform="rotate(${side * (i % 2 ? 28 : -28)} ${60 + side * (4 + i * 5)} ${i % 2 ? 9.6 : 4.4})" class="d-leaf"/>`).join('')).join('')}<circle cx="60" cy="7" r="2.2" class="d-dot"/></svg>`;
  const picture = (html, cls = 'art-box', style = '') => `<div class="${cls}"${style ? ` style="${style}"` : ''}>${html}</div>`;

  function coverUnit(tract, block, lang, edition, panel, folded, tight) {
    const t = block[lang], ed = LANG_ED[lang], full = edition === 'full';
    const head = `<h1 class="t-title">${esc(t.head)}</h1>${DIVIDER}${t.brief ? `<p class="t-sub">${esc(t.brief)}</p>` : ''}`;
    const v = verses(block, edition), words = (full ? `<p class="t-lead">${esc(t.text)}</p>` : '') + v.main.map(r => quote(ed, r)).join('') + also(ed, v.named, lang);
    // The drawing keeps at least this height; spare room on the face makes it taller.
    const least = panel[1] * (folded ? (full ? .38 : .3) : full ? (tight ? .15 : .2) : edition === 'card' ? (tight ? .114 : .14) : tight ? .064 : .11);
    const most = (panel[0] - 2 * padOf(panel, edition)) / PrintArt.narrowest(tract.cover);
    return wrap('cover', `${picture(PrintArt.scene(tract.cover), 'art-box', `min-height:${Math.min(least, most).toFixed(1)}mm;max-height:${most.toFixed(1)}mm`)}<div class="cover-words">${head}${words}</div>`);
  }
  function partUnit(block, lang, edition, number, folded) {
    const t = block[lang], ed = LANG_ED[lang], full = edition === 'full', v = verses(block, edition);
    const marked = block.art && (edition === 'full' || (edition === 'compact' && folded)) ? picture(PrintArt.mark(block.art), 'mk') : '';
    const line = full ? t.text : t.brief;
    let html = `${marked}<h2>${number ? `<span class="num">${number}</span>` : ''}${esc(t.head)}</h2>${line ? `<p>${esc(line)}</p>` : ''}`;
    html += v.main.map(r => quote(ed, r)).join('') + also(ed, v.named, lang, block.kind === 'next');
    if (v.answer.length) html += `<div class="answer"><p><b>${esc(DATA.labels[lang].provides)}:</b> ${esc(full ? t.answer : t.abrief)}</p>${v.answer.map(r => quote(ed, r)).join('')}</div>`;
    return wrap(block.kind, html);
  }
  function churchUnit(lang, info) {
    const label = DATA.labels[lang], has = k => String(info[k] || '').trim();
    const line = (k, lead) => has(k) ? `<p class="ch-${k}">${lead ? `<b>${esc(lead)}:</b> ` : ''}${esc(has(k)).replace(/\n/g, '<br>')}</p>` : '';
    const logo = /^data:image\/png;base64,/.test(info.logo || '') ? `<img class="logo" alt="" src="${info.logo}">` : '';
    const code = has('qr') ? PrintQR.svg(has('qr')) : '';
    const any = logo || code || CHURCH_FIELDS.some(([k]) => has(k));
    // Logo beside the name, the details beside the code: the block stays low and leaves room for the Gospel.
    const head = logo || has('name') || has('invite') ? `<div class="ch-head">${logo}<div>${has('name') ? `<p class="ch-name">${esc(has('name'))}</p>` : ''}${line('invite')}</div></div>` : '';
    const lines = `${line('pastor', label.pastor)}${line('address')}${line('services', label.services)}${line('contact', label.contact)}${line('website', label.website)}`;
    const figure = code ? `<figure>${code}<figcaption>${esc(label.scan)}</figcaption></figure>` : '';
    const body = any
      ? `${has('invite') || has('name') || has('services') ? `<p class="ch-lead">${esc(label.invite)}</p>` : ''}${head}${lines || figure ? `<div class="ch-body">${lines ? `<div class="ch-lines">${lines}</div>` : ''}${figure}</div>` : ''}`
      : `<p class="ch-given">${esc(label['given-by'])}:</p><p class="ch-rule"></p>`;
    return wrap('church', `${body}<p class="ch-note">${esc(label['read-more'])}. ${esc(label.scripture)}. · Biblical Truth — Rightly Divided</p>`);
  }
  // Every part of one tract in one language and format, in reading order. The church block is always last.
  function units(slug, lang, edition, panel, folded, info, tight) {
    const tract = DATA.tracts[slug];
    let number = 0;
    const list = blocksOf(slug, edition).map(b => ({ kind: b.kind, art: b.art, html: b.kind === 'cover' ? coverUnit(tract, b, lang, edition, panel, folded, tight) : partUnit(b, lang, edition, b.kind === 'point' ? ++number : 0, folded) }));
    if (info) list.push({ kind: 'church', art: null, html: churchUnit(lang, info) });
    return list;
  }

  // ---------- Fitting the words to the tract ----------
  // Compact and Pocket Gospel Card keep a narrower inner margin than Full.
  const padOf = (panel, edition) => Math.min(11, Math.max(2.6, Math.min(panel[0], panel[1]) * (edition === 'full' ? .056 : .048)));
  const serifDesign = d => d === 'olive' || d === 'illustrated' || d === 'storybook';
  // The size is given as the body size of FOT Sans; the serif is set a little larger to read the same.
  const fontPt = (design, size) => size * (serifDesign(design) ? 1.1 : 1);
  const faceHTML = (design, panel, size, inner, extra = '', pad = padOf(panel)) => `<div class="pf t-${design}${extra}" style="width:${panel[0].toFixed(3)}mm;height:${panel[1].toFixed(3)}mm;font-size:${fontPt(design, size).toFixed(3)}pt"><div class="pf-paper"></div><div class="pf-in" style="inset:${pad.toFixed(2)}mm">${inner}</div></div>`;
  // A piece wider than it is tall holds its words in two columns, which read better and fit more.
  function columnsOf(panel, folded, edition) {
    const pad = padOf(panel, edition), count = !folded && panel[0] > panel[1] * 1.12 ? 2 : 1, gutter = count > 1 ? pad * 1.2 : 0;
    const width = (panel[0] - 2 * pad - gutter) / count;
    return { count, gutter, pad, width, one: [width + 2 * pad, panel[1]] };
  }
  let bench = null;
  function benchEl() {
    if (!bench?.isConnected) { bench = document.createElement('div'); bench.id = 'ps-bench'; bench.setAttribute('aria-hidden', 'true'); document.body.append(bench); }
    return bench;
  }
  const capacityOf = (panel, edition) => (panel[1] - 2 * padOf(panel, edition)) * MM;
  function measure(design, col, size, list) {
    const box = benchEl();
    box.innerHTML = faceHTML(design, col.one, size, list.map(u => u.html).join(''), ` measuring${col.cls}`, col.pad);
    const inner = box.querySelector('.pf-in'), gap = parseFloat(getComputedStyle(inner).fontSize) * .5;
    return { heights: [...inner.children].map(x => x.getBoundingClientRect().height + gap), gap };
  }
  // A wide drawing for spare room follows the subject of the part above it.
  const BAND = { gospel: 'tomb', respond: 'ways', assurance: 'fold', church: 'light' };
  const LIKE = { sin: 'scales', judgment: 'books', hell: 'destiny', holy: 'mercyseat', faith: 'stars', cross: 'golgotha', keep: 'fold', water: 'jordan', call: 'publican', death: 'sunrise' };
  const FILLERS = ['ways', 'tomb', 'gift', 'light'];
  // The closing words have no picture. They are set larger where their column has the room, and still smaller than
  // Scripture. A tight piece has no room to give.
  function closingColumn(design, col, size, group, capacity) {
    for (const cls of col.cls.includes(' tight') ? [] : ['roomy', 'roomier']) {
      const larger = group.map(u => u.kind === 'next' ? { ...u, html: u.html.replace('class="u u-next"', `class="u u-next ${cls === 'roomy' ? 'roomy' : 'roomy less'}"`) } : u);
      if (measure(design, col, size, larger).heights.reduce((a, b) => a + b, 0) <= capacity * .98) return larger.map(u => u.html).join('');
    }
    return group.map(u => u.html).join('');
  }
  // The parts of one column, with a wide drawing where much room is left over.
  function column(design, col, size, group, capacity, used) {
    if (group.some(u => u.kind === 'next')) return closingColumn(design, col, size, group, capacity);
    const heights = group.length ? measure(design, col, size, group).heights : [], spare = capacity - heights.reduce((a, b) => a + b, 0);
    let html = group.map(u => u.html).join('');
    if (group.some(u => u.kind === 'cover') || spare <= capacity * .2 || spare <= 24 * MM) return html;
    // Only full scenes are used here, never the round drawings; each at most once while others are left.
    const last = group.at(-1), choices = [...[...group].reverse().map(u => BAND[u.kind] || LIKE[u.art] || u.art).filter(Boolean), ...FILLERS];
    const wanted = choices.find(x => !used.includes(x)) || FILLERS[used.length % FILLERS.length];
    used.push(wanted);
    const band = picture(PrintArt.scene(wanted), 'filler art-box', `max-height:${(col.width / PrintArt.narrowest(wanted)).toFixed(1)}mm`);
    return last?.kind === 'church' ? group.slice(0, -1).map(u => u.html).join('') + band + last.html : html + band;
  }
  // Fills each face from its columns, in reading order.
  function faces(design, panel, col, size, groups, capacity, cover) {
    const out = [], used = [cover];
    for (let i = 0; i < groups.length; i += col.count) {
      const made = groups.slice(i, i + col.count).map(g => column(design, col, size, g, capacity, used));
      const inner = col.count > 1 ? made.map(html => `<div class="pf-col">${html}</div>`).join('') : made[0];
      const face = faceHTML(design, panel, size, inner, ` face-${i / col.count}${col.cls}`, col.pad);
      out.push(col.count > 1 ? face.replace('class="pf-in" style="', `class="pf-in cols" style="gap:${col.gutter.toFixed(2)}mm;`) : face);
    }
    return out;
  }
  // Shows the right part of each drawing for the shape its box has ended up with.
  function cropped(html) {
    const box = benchEl(); box.innerHTML = html.join('');
    box.querySelectorAll('.art-box > svg.scene').forEach(svg => {
      const { offsetWidth: w, offsetHeight: h } = svg.parentElement, key = svg.getAttribute('class').match(/ a-(\w+)/)?.[1];
      if (!w || !h) return;
      // A very wide, low box would cut the subject away: keep the height and narrow the picture instead.
      const widest = PrintArt.widest(key);
      if (w / h > widest) Object.assign(svg.parentElement.style, { width: `${(100 * h * widest / w).toFixed(1)}%`, marginLeft: 'auto', marginRight: 'auto' });
      svg.setAttribute('viewBox', PrintArt.viewBox(key, Math.min(w / h, widest)));
    });
    return [...box.children].map(x => x.outerHTML);
  }
  // The size of the Bible verses as they print, read from the finished faces on the bench.
  const versePoints = () => { const q = benchEl().querySelector('blockquote.v'); return q ? parseFloat(getComputedStyle(q).fontSize) * .75 : 0; };
  const overflows = html => { const box = benchEl(); box.innerHTML = html.join(''); return [...box.querySelectorAll('.pf-in, .pf-col')].some(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1); };

  // The largest text size at which every part fits its faces. 'bilingual' puts one language on each side.
  // Nothing is ever dropped to make a piece fit: the text gets smaller, and below 3 points no page is made.
  // A piece that would come out too small to read is set once more with closer spacing and a lower picture.
  // The words and verses are the same; only pieces that need it change.
  function fit(cfg, piece) {
    const open = fitAt(cfg, piece, false);
    if (open && open.size >= L.READ.tiny) return open;
    const close = fitAt(cfg, piece, true);
    return close && (!open || close.size > open.size) ? close : open;
  }
  function fitAt(cfg, piece, tight) {
    const panel = [Math.min(...piece.widths), piece.height];
    const { slug, design, format, edition } = cfg, f = L.FORMATS[format], folded = f.faces > 2, info = church();
    const bilingual = format === 'double' && cfg.back && cfg.back !== cfg.lang;
    // A card is small, so its title and spacing are smaller too.
    const col = { ...columnsOf(panel, folded, edition), cls: ` ed-${edition}${tight ? ' tight' : ''}` }, words = [col.width + 2 * col.pad, panel[1]];
    const sets = bilingual ? [units(slug, cfg.lang, edition, words, false, null, tight), units(slug, cfg.back, edition, words, false, info, tight)] : [units(slug, cfg.lang, edition, words, folded, info, tight)];
    const capacity = capacityOf(panel, edition);
    const spread = (set, columns, size, coverAlone) => {
      const { heights, gap } = measure(design, col, size, set);
      const { ratio, groups } = L.spreadUnits(heights, columns, capacity + gap, coverAlone);
      return { ratio, groups: groups.map(g => g.map(i => set[i])) };
    };
    const split = size => {
      if (!bilingual) return spread(sets[0], f.faces * col.count, size, folded);
      const sides = sets.map(set => spread(set, col.count, size, false));
      return { ratio: Math.max(...sides.map(x => x.ratio)), groups: sides.flatMap(x => x.groups) };
    };
    let low = 3, high = Math.min(20, Math.max(11, col.width / 6.6)), found = null;
    const top = split(high);
    if (top.ratio <= 1) { low = high; found = top; }
    else for (let i = 0; i < 11; i++) { const mid = (low + high) / 2, t = split(mid); if (t.ratio <= 1) { low = mid; found = t; } else high = mid; }
    if (!found) { const t = split(low); if (t.ratio > 1) return null; found = t; }
    let size = low;
    for (let tries = 0; tries < 8; tries++) {
      const out = faces(design, panel, col, size, found.groups, capacity + measure(design, col, size, sets[0].slice(0, 1)).gap, DATA.tracts[slug].cover);
      if (!overflows(out)) return { size, edition, faces: cropped(out), verse: versePoints(), bilingual };
      size *= .97; found = split(size);
    }
    return null;
  }
  // ---------- Sheets ----------
  // The finished faces for the settings, with the sheet layout. This is what the preview and the printer both use.
  async function compose(slug, s) {
    const layout = L.sheet(s), format = L.FORMATS[s.format];
    if (layout.error) return { layout, error: layout.error, s };
    await stylesReady();
    const bilingual = s.format === 'double' && s.back && s.back !== s.lang;
    await loadVerses([...booksOf(slug, s.lang), ...(bilingual ? booksOf(slug, s.back) : [])]);
    const widths = L.panels(s.format, layout.w, 'front');
    const result = fit({ ...s, slug }, { widths, height: layout.h });
    benchEl().innerHTML = '';
    if (!result) return { layout, error: `The whole ${EDITIONS[s.edition].name} format does not fit a piece this small, and nothing is left out to make it fit. Use fewer on the sheet, larger paper or a shorter format.`, s };
    return { slug, s: { ...s }, layout, format, ...result, narrow: Math.min(...widths) };
  }
  // A face made for the narrowest panel is widened, if needed, to the panel it sits in.
  const faceAt = (made, index, width) => PrintArt.own(made.faces[index].replace(/width:[\d.]+mm/, `width:${width.toFixed(3)}mm`));
  function pieceHTML(made, kind, side, cell, bleed) {
    const { s, format } = made, list = format.pieces[kind][side], widths = L.panels(s.format, cell.w, side);
    let x = 0;
    const under = bleed && (bleed.left || bleed.top || bleed.right || bleed.bottom) ? `<div class="bleed t-${s.design}" style="left:${-bleed.left}mm;top:${-bleed.top}mm;right:${-bleed.right}mm;bottom:${-bleed.bottom}mm"><div class="pf-paper"></div></div>` : '';
    return under + list.map((face, i) => { const html = `<div class="panel" style="left:${x.toFixed(3)}mm;width:${widths[i].toFixed(3)}mm">${faceAt(made, face, widths[i])}</div>`; x += widths[i]; return html; }).join('');
  }
  const linesSVG = (W, H, lines, cls) => lines.length ? `<svg class="marks ${cls}" viewBox="0 0 ${W} ${H}" style="width:${W}mm;height:${H}mm" aria-hidden="true">${lines.map(([x1, y1, x2, y2]) => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`).join('')}</svg>` : '';
  // Where each piece of one side goes, with its bleed. The back is mirrored so it lands behind its front.
  function places(layout, s, side) {
    const axis = L.flipAxis(layout.W, layout.H, s.duplex);
    return layout.cells.map(cell => {
      const bleed = L.bleeds(layout, cell, s.bleed);
      if (side === 'front') return { cell: { ...cell, turn: 0 }, bleed };
      return { cell: L.backCell(cell, layout.W, layout.H, axis), bleed: { ...bleed, left: bleed.right, right: bleed.left } };
    });
  }
  function sheetHTML(made, row, side) {
    const { layout, s, format } = made, back = side === 'back';
    const spots = places(layout, s, side);
    const pieces = spots.map(({ cell, bleed }, i) => `<div class="cell" data-piece="${i}" style="left:${cell.x.toFixed(3)}mm;top:${cell.y.toFixed(3)}mm;width:${cell.w.toFixed(3)}mm;height:${cell.h.toFixed(3)}mm${cell.turn ? ';transform:rotate(180deg)' : ''}">${pieceHTML(made, row[i], side, cell, bleed)}</div>`).join('');
    const cut = back ? [] : L.guides(layout, s.guides, s.bleed);
    const fold = spots.flatMap(({ cell }) => format.pieces[0].front.length > 1 ? L.folds(s.format, cell, side) : []);
    const shift = back && (s.nudgeX || s.nudgeY) ? ` style="transform:translate(${Number(s.nudgeX) || 0}mm,${Number(s.nudgeY) || 0}mm)"` : '';
    return `<div class="sheet ${side}" style="width:${layout.W}mm;height:${layout.H}mm"><div class="sheet-in"${shift}>${pieces}${linesSVG(layout.W, layout.H, cut, `cut ${s.guides}`)}${linesSVG(layout.W, layout.H, fold, 'fold')}</div></div>`;
  }
  const sidesOf = (made, choice) => { const all = made.format.pieces[0].back ? ['front', 'back'] : ['front']; return choice === 'front' || choice === 'back' ? all.filter(x => x === choice) : all; };
  function allSheets(made) {
    const plan = L.sheetPlan(made.s.format, made.layout.count);
    return plan.flatMap(row => sidesOf(made, made.s.sides).map(side => sheetHTML(made, row, side)));
  }

  // A sheet with outlines, centre marks and 100 mm rules on both sides, to check duplex alignment before a long run.
  function testSheets(made) {
    const { layout, s } = made, double = Boolean(made.format.pieces[0].back);
    return (double ? ['front', 'back'] : ['front']).map(side => {
      const inner = places(layout, s, side).map(({ cell }, i) => `<div class="cell test" style="left:${cell.x}mm;top:${cell.y}mm;width:${cell.w}mm;height:${cell.h}mm${cell.turn ? ';transform:rotate(180deg)' : ''}"><b>▲ ${side === 'front' ? 'FRONT' : 'BACK'} ${i + 1}</b><span>${cell.w.toFixed(1)} × ${cell.h.toFixed(1)} mm</span><i class="cross-h"></i><i class="cross-v"></i></div>`).join('');
      const length = Math.min(100, Math.floor((layout.W - 30) / 10) * 10);
      const ruler = `<div class="ruler" style="width:${length}mm"><span>This line is ${length} mm long. If it is not, set Scale to 100% in the print window.</span></div>`;
      const shift = side === 'back' && (s.nudgeX || s.nudgeY) ? ` style="transform:translate(${Number(s.nudgeX) || 0}mm,${Number(s.nudgeY) || 0}mm)"` : '';
      return `<div class="sheet ${side}" style="width:${layout.W}mm;height:${layout.H}mm"><div class="sheet-in"${shift}>${inner}${ruler}${linesSVG(layout.W, layout.H, L.guides(layout, 'marks', 0), 'cut marks')}</div></div>`;
    });
  }

  // ---------- Printing ----------
  function placeSheets(sheets, W, H) {
    let root = document.getElementById('ps-print');
    if (!root) { root = document.createElement('div'); root.id = 'ps-print'; document.body.append(root); }
    let page = document.getElementById('ps-page');
    if (!page) { page = document.createElement('style'); page.id = 'ps-page'; document.head.append(page); }
    page.textContent = `@page{size:${W}mm ${H}mm;margin:0}`;
    root.innerHTML = sheets.join('');
    document.body.classList.add('ps-printing');
    return root;
  }
  const clearSheets = () => { document.getElementById('ps-print')?.remove(); document.getElementById('ps-page')?.remove(); document.body.classList.remove('ps-printing'); };

  // ---------- Pages ----------
  const crumbs = (...links) => `<p class="crumbs">${links.map(([href, label]) => `<a class="btn" href="${href}">← ${label}</a>`).join(' ')}</p>`;
  async function hub(el) {
    el.innerHTML = `<div class="page wide ps"><h1>Print Studio</h1><p class="lead">Make your own Bible literature, ready for any printer, without internet.</p><div class="ps-hub">${SECTIONS.map(([to, name, about, art]) =>
      `<${to ? `a href="#/print/${to}"` : 'div'} class="ps-section${to ? '' : ' later'}"><span class="thumb-art t-olive">${PrintArt.own(PrintArt.scene(art))}</span><b>${name}</b><small>${about}</small>${to ? '' : '<em>Later phase</em>'}</${to ? 'a' : 'div'}>`).join('')}</div></div>`;
    stylesReady().catch(() => {});
  }
  function library(el) {
    let query = '', category = '';
    el.innerHTML = `<div class="page wide ps">${crumbs(['#/print', 'Print Studio'])}<h1>Gospel Tracts</h1>
      <div class="ps-filter"><label>Search <input type="search" id="ps-q" placeholder="Title or number"></label>
      <label>Language <select id="ps-lib-lang">${options(Object.entries(LANG_NAMES), settings.lang)}</select></label></div>
      <div class="ps-chips" role="group" aria-label="Category">${[['', 'All'], ...Object.entries(CATEGORY_NAMES)].map(([k, n]) => `<button type="button" class="btn" data-cat="${k}" aria-pressed="${k === category}">${n}</button>`).join('')}</div>
      <p class="hint" id="ps-count" role="status"></p><div class="ps-library"></div></div>`;
    const grid = $('.ps-library', el);
    const draw = () => {
      const words = query.trim().toLowerCase();
      const found = DATA.library.filter(t => (!category || t.cat === category) && (!words || String(t.n) === words || Object.values(t.title).some(x => x.toLowerCase().includes(words))));
      $('#ps-count', el).textContent = `${found.length} of ${DATA.library.length} tracts · ${found.filter(t => t.ready).length} ready to print`;
      grid.innerHTML = found.map(t => {
        const title = esc(t.title[settings.lang]), meta = `<small>${CATEGORY_NAMES[t.cat]}</small>`;
        return t.ready
          ? `<a class="ps-item" href="#/print/tracts/${t.slug}"><span class="thumb t-${settings.design}">${PrintArt.own(PrintArt.scene(DATA.tracts[t.slug].cover))}<span class="thumb-title" lang="${settings.lang === 'tl' ? 'fil' : settings.lang}">${title}</span></span><b>${t.n}. ${title}</b>${meta}</a>`
          : `<div class="ps-item later"><span class="thumb"><span class="thumb-no">${t.n}</span><span class="thumb-title">Coming later</span></span><b>${t.n}. ${title}</b>${meta}</div>`;
      }).join('') || '<p>No tract matches that search.</p>';
    };
    $('#ps-q', el).oninput = e => { query = e.target.value; draw(); };
    $('#ps-lib-lang', el).onchange = e => { settings.lang = e.target.value; store.set(SETTINGS, settings); draw(); };
    $('.ps-chips', el).onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; category = b.dataset.cat; $$('[data-cat]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); };
    draw();
    stylesReady().then(draw).catch(() => {});
  }

  const options = (list, chosen) => list.map(([v, n]) => `<option value="${esc(v)}"${String(v) === String(chosen) ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const select = (key, label, list) => `<label>${label}<select data-set="${key}">${options(list, settings[key])}</select></label>`;
  const numberBox = (key, label, min, max, step = 1) => `<label>${label}<input type="number" data-set="${key}" min="${min}" max="${max}" step="${step}" value="${settings[key]}" inputmode="decimal"></label>`;
  const group = (title, html, open = true) => `<details class="ps-group"${open ? ' open' : ''}><summary>${title}</summary><div>${html}</div></details>`;

  function controls(slug) {
    const info = church();
    return group('Content and language', `${select('edition', 'Content format', Object.entries(EDITIONS).map(([k, e]) => [k, e.name]))}
        <p class="hint" data-note="edition"></p>
        <label class="ps-check" data-when="card"><input type="checkbox" data-set="large"> Larger print (for older readers)</label>
        <p class="hint" data-when="large">A folded card, 2 on an A4 sheet, about 97 × 141 mm when closed. Print both sides, cut, then fold. No verse is left out.</p>
        ${select('lang', 'Language', Object.entries(LANG_NAMES))}
        <div data-when="double">${select('back', 'Back side in another language', [['', 'Same language on both sides'], ...Object.entries(LANG_NAMES)])}</div>`) +
      group('Design', `<div class="ps-designs" role="radiogroup" aria-label="Design">${DATA.designs.map(([id, name, note]) => `<label title="${esc(note)}"><input type="radio" name="design" data-set="design" value="${id}"${settings.design === id ? ' checked' : ''}><span class="thumb-art t-${id}">${PrintArt.own(PrintArt.scene(DATA.tracts[slug].cover))}</span><span>${esc(name)}</span></label>`).join('')}</div>`) +
      group('Paper and size', `${select('format', 'Format', Object.entries(L.FORMATS).map(([k, f]) => [k, f.name]))}
        ${select('paper', 'Paper', [...Object.entries(L.PAPERS).map(([k, [n, w, h]]) => [k, `${n} (${w} × ${h} mm)`]), ['custom', 'Custom size']])}
        <div class="ps-pair" data-when="custom">${numberBox('customW', 'Paper width (mm)', 50, 1200)}${numberBox('customH', 'Paper height (mm)', 50, 1200)}</div>
        ${select('orient', 'Orientation', [['portrait', 'Portrait (upright)'], ['landscape', 'Landscape (sideways)']])}
        <label>Tracts on one sheet<select data-set="per">${options([...L.COUNTS.map(n => [n, `${n} per sheet`]), ['grid', 'Rows and columns'], ['size', 'My own tract size']], settings.mode === 'count' ? settings.count : settings.mode)}</select></label>
        <div class="ps-pair" data-when="grid">${numberBox('cols', 'Columns', 1, 12)}${numberBox('rows', 'Rows', 1, 12)}</div>
        <div class="ps-pair" data-when="size">${numberBox('tractW', 'Tract width (mm)', 20, 1200)}${numberBox('tractH', 'Tract height (mm)', 20, 1200)}</div>
        <p class="hint" data-when="folded">For folded tracts, the size is the open sheet before folding.</p>`) +
      group('Margins and cutting', `<div class="ps-pair">${numberBox('margin', 'Margin (mm)', 0, 40, .5)}${numberBox('gap', 'Space between (mm)', 0, 40, .5)}</div>
        <div class="ps-pair">${numberBox('bleed', 'Bleed (mm)', 0, 5, .5)}${select('guides', 'Cutting guides', [['marks', 'Corner marks'], ['lines', 'Dashed lines'], ['none', 'None']])}</div>
        <p class="hint">Most home printers cannot print closer than about 5 mm to the edge. Bleed between tracts is limited to half the space between them.</p>`, false) +
      group('Front and back', `<div data-when="duplex">${select('duplex', 'Printer flips the paper on', [['long', 'Long edge'], ['short', 'Short edge']])}
        ${select('sides', 'Print', [['both', 'Both sides (automatic duplex)'], ['front', 'Front sides only (manual, step 1)'], ['back', 'Back sides only (manual, step 2)']])}
        <div class="ps-pair">${numberBox('nudgeX', 'Move back right (mm)', -10, 10, .5)}${numberBox('nudgeY', 'Move back down (mm)', -10, 10, .5)}</div>
        <p class="hint" data-note="manual"></p></div>
        <p class="hint" data-when="single">This format prints on one side only.</p>
        <button type="button" class="btn" data-act="test">Print alignment test sheet</button>`, false) +
      group('Church and personal details', `<p class="hint">All fields are optional. They are saved on this device only.</p>
        ${CHURCH_FIELDS.map(([k, n]) => k === 'services' || k === 'invite' || k === 'address' ? `<label>${n}<textarea rows="2" data-church="${k}" maxlength="240">${esc(info[k] || '')}</textarea></label>` : `<label>${n}<input type="text" data-church="${k}" maxlength="${k === 'qr' ? 200 : 100}" value="${esc(info[k] || '')}"></label>`).join('')}
        <label>Church logo<input type="file" data-logo accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
        <p class="ps-logo"></p><button type="button" class="btn" data-act="clear-church">Clear these details</button>`, false) +
      group('Saved print settings', `<label>Name<input type="text" id="ps-preset" maxlength="40" placeholder="Example: A4, four per sheet"></label>
        <button type="button" class="btn" data-act="save-preset">Save these settings</button><ul class="ps-presets"></ul>`, false);
  }

  function editor(el, slug) {
    const tract = DATA.library.find(t => t.slug === slug && t.ready);
    let made = null, ticket = 0, timer = 0, tab = 'one', alive = true;
    el.innerHTML = `<div class="page full ps ps-editor">${crumbs(['#/print/tracts', 'Gospel Tracts'])}<h1>${esc(tract.title[settings.lang])}</h1>
      <div class="ps-grid"><form class="ps-controls" onsubmit="return false">${controls(slug)}</form>
      <section class="ps-preview" aria-label="Preview">
        <div class="ps-actions"><button type="button" class="btn main" data-act="print" disabled>Print</button><button type="button" class="btn" data-act="pdf" disabled>Save as PDF</button>
          <label class="ps-wanted">Tracts needed <input type="number" data-set="wanted" min="1" max="100000" value="${settings.wanted}"></label></div>
        <div class="ps-status" role="status" aria-live="polite">Preparing…</div>
        <div class="ps-tabs" role="group" aria-label="Preview type"><button type="button" class="btn" data-tab="one" aria-pressed="true">One tract</button><button type="button" class="btn" data-tab="sheet" aria-pressed="false">Whole sheet</button></div>
        <div class="ps-view"></div>
        <p class="hint">In the print window choose the same paper size, Scale 100% (not “Fit to page”) and Margins: None. To save a PDF, choose “Save as PDF” as the printer.</p>
        <p class="hint" data-offline></p>
      </section></div></div>`;
    const view = $('.ps-view', el), status = $('.ps-status', el), form = $('.ps-controls', el);

    function toggle() {
      const f = L.FORMATS[settings.format], two = Boolean(f.pieces[0].back);
      const on = { double: settings.format === 'double', custom: settings.paper === 'custom', grid: settings.mode === 'grid', size: settings.mode === 'size', folded: f.pieces[0].front.length > 1, duplex: two, single: !two, card: settings.edition === 'card', large: largeCard(settings) };
      $$('[data-when]', el).forEach(x => { x.hidden = !on[x.dataset.when]; });
      $$('[data-set=format] option', el).forEach(o => { o.disabled = settings.edition === 'card' && !cardTakes(o.value); });
      $('[data-set=large]', el).checked = largeCard(settings);
      $('[data-note=edition]', el).textContent = EDITIONS[settings.edition].about;
      const axis = L.flipAxis(...L.paperSize(settings), settings.duplex);
      const note = $('[data-note=manual]', el);
      if (note) note.textContent = settings.sides === 'both' ? '' : `Manual printing: print the front sides, put the sheets back in the tray turned over on the ${settings.duplex} edge (${axis === 'x' ? 'left edge to right edge' : 'top edge to bottom edge'}), then print the back sides. Try one sheet first.`;
    }
    function presetList() {
      const all = store.get(PRESETS, []) || [];
      $('.ps-presets', el).innerHTML = all.map((p, i) => `<li><button type="button" class="btn" data-preset="${i}">${esc(p.name)}</button><button type="button" class="btn" data-drop="${i}" aria-label="Delete ${esc(p.name)}">×</button></li>`).join('');
    }
    function logoView() {
      const info = church();
      $('.ps-logo', el).innerHTML = /^data:image\/png/.test(info.logo || '') ? `<img src="${info.logo}" alt="Church logo"> <button type="button" class="btn" data-act="drop-logo">Remove logo</button>` : '';
    }

    function fitView() {
      $$('.ps-scale', view).forEach(box => {
        const inner = box.firstElementChild, room = box.parentElement.clientWidth || view.clientWidth;
        const w = inner.offsetWidth, h = inner.offsetHeight;
        if (!w) return;
        const scale = Math.min(room / w, tab === 'one' ? 1.6 : 1);
        inner.style.transform = `scale(${scale})`;
        box.style.width = `${w * scale}px`; box.style.height = `${h * scale}px`;
      });
    }
    const pointsOf = () => fontPt(made.s.design, made.size).toFixed(1);
    const unreadable = () => made.size < L.READ.tiny;
    function draw() {
      if (!made || made.error) { view.innerHTML = ''; return; }
      const framed = (html, label) => `<figure class="ps-shot"><figcaption>${label}</figcaption><div class="ps-scale">${html}</div></figure>`;
      const two = Boolean(made.format.pieces[0].back), folded = made.format.pieces[0].front.length > 1;
      const names = two ? (folded ? { front: 'Outside', back: 'Inside' } : { front: 'Front', back: 'Back' }) : { front: 'The tract' };
      const sides = two ? ['front', 'back'] : ['front'];
      if (tab === 'one') {
        const cell = made.layout.cells[0];
        view.innerHTML = `<div class="ps-one${folded ? ' wide' : ''}">${made.format.pieces.map((piece, kind) => sides.map(side => framed(
          `<div class="piece" style="width:${cell.w}mm;height:${cell.h}mm">${pieceHTML(made, kind, side, cell)}${linesSVG(cell.w, cell.h, folded ? L.folds(made.s.format, { x: 0, y: 0, w: cell.w, h: cell.h }, side) : [], 'fold')}</div>`,
          `${made.format.pieces.length > 1 ? `Sheet ${kind ? 'B' : 'A'} · ` : ''}${names[side]}${folded ? ` · pages ${piece[side].map(f => f + 1).join(', ')}` : ''}`)).join('')).join('')}</div>`;
      } else {
        const plan = L.sheetPlan(made.s.format, made.layout.count);
        view.innerHTML = `<div class="ps-sheets">${plan.map((row, i) => sides.map(side => framed(sheetHTML(made, row, side), `${plan.length > 1 ? `Sheet ${i + 1} · ` : ''}${names[side]}`)).join('')).join('')}</div>`;
      }
      if (unreadable()) view.insertAdjacentHTML('afterbegin', `<p class="ps-banner">Too small to read: ${pointsOf()} pt text.</p>`);
      fitView();
    }
    function report() {
      const buttons = $$('[data-act=print],[data-act=pdf]', el), test = $('[data-act=test]', el);
      if (!made || made.error) { buttons.forEach(b => { b.disabled = true; }); if (test) test.disabled = Boolean(made?.layout.error); status.innerHTML = `<p class="ps-warn bad">${esc(made?.error || 'This tract could not be prepared.')}</p>`; return; }
      const { layout, format, size, edition, s } = made, y = L.yieldOf(s.format, layout.count, s.wanted);
      const folded = format.pieces[0].front.length > 1;
      const finished = `${(folded ? made.narrow : layout.w).toFixed(0)} × ${layout.h.toFixed(0)} mm`;
      const open = folded ? ` (open: ${layout.w.toFixed(0)} × ${layout.h.toFixed(0)} mm)` : '';
      const per = format.pieces.length > 1 ? `${y.per} booklet${y.per === 1 ? '' : 's'} from ${y.sheets} sheet${y.sheets === 1 ? '' : 's'}` : `${layout.count} per sheet (${layout.cols} across × ${layout.rows} down)`;
      const remedy = `Use fewer on each sheet${edition === 'card' ? ' or larger paper' : ', larger paper or a shorter content format'}.`;
      const warn = unreadable() ? ['bad', `Too small to read: the text would be ${pointsOf()} pt. ${remedy} Nothing has been left out to make it fit.`]
        : size < L.READ.small ? ['', 'The text is small. Some people may find it hard to read.'] : null;
      const langs = [s.lang, ...(made.bilingual ? [s.back] : [])];
      const scripture = langs.map(lang => {
        const list = scriptureOf(slug, edition, lang);
        return `<p><b>Written out:</b> ${esc(list.printed.join(' · '))}</p>${list.named.length ? `<p><b>Named by reference:</b> ${esc(list.named.join(' · '))}</p>` : ''}`;
      }).join('');
      const counts = scriptureOf(slug, edition, s.lang);
      const edge = s.margin < 4 ? '<p class="ps-warn">Margins under 4 mm may be cut off by the printer.</p>' : '';
      const overBleed = s.bleed > 0 && s.gap < 2 * s.bleed && layout.count > 1 ? '<p class="hint">Bleed is applied on the outside only; add space between tracts for bleed on every edge.</p>' : '';
      status.innerHTML = `<p><b>Finished size:</b> ${finished}${open} · <b>${per}</b></p><p><b>Verses:</b> ${made.verse.toFixed(1)} pt · <b>Other text:</b> ${pointsOf()} pt · <b>Format:</b> ${EDITIONS[edition].name}${made.bilingual ? ' · two languages' : ''} · <b>For ${esc(s.wanted)} tracts:</b> set Copies to ${y.copies}${format.pieces[0].back && s.sides === 'both' ? ' with two-sided printing on' : ''}.</p>${warn ? `<p class="ps-warn ${warn[0]}">${warn[1]}</p>` : ''}${edition === 'card' && !largeCard(s) && made.verse < 10 ? '<p class="hint">For older readers, tick “Larger print”.</p>' : ''}${edge}${overBleed}<details class="ps-scripture"><summary>Scripture: ${counts.printed.length} passages written out${counts.named.length ? `, ${counts.named.length} named by reference` : ''}</summary>${scripture}</details>`;
      buttons.forEach(b => { b.disabled = false; }); if (test) test.disabled = false;
    }
    async function update() {
      const mine = ++ticket;
      toggle();
      try {
        const next = await compose(slug, { ...settings });
        if (mine !== ticket || !alive) return;
        made = next;
      } catch (error) {
        if (mine !== ticket || !alive) return;
        made = { layout: {}, error: 'The Bible text or a style file could not be loaded. Open this page once with internet, then try again.' };
      }
      report(); draw();
      el.querySelector('.ps-editor').dataset.ready = made.error ? 'error' : 'yes';
    }
    const later = (wait = 180) => { clearTimeout(timer); el.querySelector('.ps-editor').dataset.ready = ''; $$('[data-act=print],[data-act=pdf]', el).forEach(b => { b.disabled = true; }); timer = setTimeout(update, wait); };
    const save = () => store.set(SETTINGS, settings);

    function set(key, value, input) {
      const pickCount = () => {
        settings.mode = 'count'; settings.count = perSheet(settings.edition, settings.format);
        $('[data-set=per]', el).value = settings.count;
      };
      // A tri-fold needs the paper sideways; the other formats sit best upright.
      const pickFormat = format => {
        settings.format = format; settings.orient = format === 'trifold' ? 'landscape' : 'portrait';
        $('[data-set=format]', el).value = format; $('[data-set=orient]', el).value = settings.orient;
      };
      if (key === 'per') {
        if (value === 'grid' || value === 'size') settings.mode = value; else { settings.mode = 'count'; settings.count = Number(value); }
      } else if (key === 'format') {
        // Each format starts with the count that suits it.
        pickFormat(value); pickCount();
      } else if (key === 'large') {
        pickFormat(value ? 'bifold' : 'double'); pickCount();
      } else if (key === 'edition') {
        settings.edition = value;
        pickFormat(EDITIONS[value].layout); pickCount();
      } else settings[key] = input?.type === 'number' ? Number(input.value) : value;
      save(); later();
    }
    function onInput(e) {
      const t = e.target;
      if (t.dataset.set && t.type === 'number') { if (t.value !== '' && Number.isFinite(Number(t.value))) set(t.dataset.set, t.value, t); }
      else if (t.dataset.church) { const info = church(); info[t.dataset.church] = t.value; store.set(CHURCH, info); later(450); }
    }
    function onChange(e) {
      const t = e.target;
      if (t.dataset.set && t.type !== 'number') set(t.dataset.set, t.type === 'checkbox' ? t.checked : t.value, t);
      else if (t.matches('[data-logo]') && t.files[0]) readLogo(t.files[0]).then(logo => {
        const info = church(); info.logo = logo;
        if (store.set(CHURCH, info)) { logoView(); later(0); }
      }, () => toast('That picture could not be read.'));
    }
    function print(sheets) {
      placeSheets(sheets, made.layout.W, made.layout.H);
      const images = [...document.querySelectorAll('#ps-print img')].map(i => i.decode().catch(() => {}));
      return Promise.all(images).then(() => window.print());
    }
    el.querySelector('.ps-editor').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; $$('[data-tab]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); return; }
      const all = store.get(PRESETS, []) || [];
      if (b.dataset.preset) { const p = all[+b.dataset.preset]; if (p) { settings = clean(p.settings); save(); reopen(); toast(`Settings “${p.name}” restored`); } return; }
      if (b.dataset.drop) { all.splice(+b.dataset.drop, 1); store.set(PRESETS, all); presetList(); return; }
      const act = b.dataset.act;
      const agreed = () => !unreadable() || window.confirm(`The text would be ${pointsOf()} pt, too small to read. Print it anyway?`);
      if (act === 'print' && made && !made.error) { if (agreed()) print(allSheets(made)); }
      else if (act === 'pdf' && made && !made.error) { if (agreed()) { toast('Choose “Save as PDF” as the printer.'); print(allSheets(made)); } }
      else if (act === 'test' && made?.layout.cells?.length) print(testSheets({ ...made, layout: made.layout, s: { ...settings }, format: L.FORMATS[settings.format] }));
      else if (act === 'save-preset') {
        const name = $('#ps-preset', el).value.trim(); if (!name) { toast('Give the settings a name first.'); return; }
        const kept = all.filter(p => p.name !== name); kept.push({ name, settings: { ...settings } });
        if (store.set(PRESETS, kept.slice(-20))) { presetList(); toast('Settings saved on this device'); }
      } else if (act === 'clear-church') { if (window.confirm('Remove the church details and logo saved on this device?')) { try { localStorage.removeItem(CHURCH); } catch {} reopen(); } }
      else if (act === 'drop-logo') { const info = church(); delete info.logo; store.set(CHURCH, info); logoView(); later(0); }
    };
    form.addEventListener('input', onInput); form.addEventListener('change', onChange);
    $('.ps-actions', el).addEventListener('input', onInput);
    // The browser's own Print command prints the sheets too.
    const beforePrint = () => { if (made && !made.error && !document.getElementById('ps-print')) placeSheets(allSheets(made), made.layout.W, made.layout.H); };
    const afterPrint = () => clearSheets();
    addEventListener('beforeprint', beforePrint); addEventListener('afterprint', afterPrint);
    let resize = 0;
    const onResize = () => { cancelAnimationFrame(resize); resize = requestAnimationFrame(fitView); };
    addEventListener('resize', onResize);
    function reopen() { close(); close = editor(el, slug); }
    let close = () => { alive = false; clearTimeout(timer); removeEventListener('beforeprint', beforePrint); removeEventListener('afterprint', afterPrint); removeEventListener('resize', onResize); clearSheets(); benchEl().remove(); };

    presetList(); logoView(); toggle(); update();
    // Get the verses of every ready tract in the three languages, so printing also works later without internet.
    // A few books at a time, so a slow phone stays quick while they arrive.
    const note = $('[data-offline]', el);
    const wanted = [...new Map(ready().flatMap(t => Object.keys(LANG_NAMES).flatMap(lang => booksOf(t.slug, lang))).map(x => [x.join('/'), x])).values()];
    (async () => { for (let i = 0; i < wanted.length; i += 4) await loadVerses(wanted.slice(i, i + 4)); })()
      .then(() => {
        if (!alive) return;
        note.textContent = 'You can now print the ready tracts in all three languages without internet.';
        // In a web browser, keeping them for another day needs the app's offline download.
        if (location.protocol === 'https:') note.insertAdjacentHTML('beforeend', ' To be sure they are still there another day, use <a href="#/about/install">offline use</a>.');
      }, () => { if (alive) note.textContent = 'Some verses are not saved yet. Open this page with internet before printing offline.'; });
    return () => close();
  }

  // The logo is made small and kept as a PNG on this device. It is never sent anywhere.
  function readLogo(file) {
    return new Promise((ok, bad) => {
      if (file.size > 8e6) return bad(new Error('large'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        let side = 500, data = '';
        do {
          const w = img.naturalWidth || side, h = img.naturalHeight || side, k = Math.min(1, side / Math.max(w, h));
          const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          data = canvas.toDataURL('image/png'); side *= .7;
        } while (data.length > 300000 && side > 100);
        URL.revokeObjectURL(url); ok(data);
      };
      img.onerror = () => { URL.revokeObjectURL(url); bad(new Error('image')); };
      img.src = url;
    });
  }

  function view(el, [section, slug] = []) {
    if (settings.appLang !== LANG) { settings.lang = LANG; settings.appLang = LANG; if (settings.back === LANG) settings.back = ''; }
    loadStyle('print-studio');
    if (section === 'tracts' && DATA.tracts[slug]) return editor(el, slug);
    if (section === 'tracts') return library(el);
    return hub(el), null;
  }
  return Object.freeze({ EDITIONS, view, compose, sheetHTML, allSheets, scriptureOf });
})();
function viewPrintStudio(el, p) { return PrintStudio.view(el, p); }
