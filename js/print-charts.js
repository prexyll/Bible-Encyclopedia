// Print Studio, Bible Maps and Charts: #/print/charts and #/print/charts/<kind>:<id>. The app's own maps, charts and drawings on
// paper: one page, or a poster of several sheets. Nothing is drawn again here; js/map.js, js/prophecy.js and js/visuals.js draw it.
const PrintCharts = (() => {
  const P = PrintPages, B = PrintBase, L = PrintLayout, KEY = 'fot-print-charts';
  const DEFAULTS = { kind: 'drawing', item: '1', find: '', color: 'color', mode: 'page', paper: 'a4', orient: 'auto', margin: 10, words: true, title: true, across: 2, overlap: 10, design: 'modern', sides: 'both', duplex: 'long', nudgeX: 0, nudgeY: 0 };
  const byYear = () => HISTORY.map(e => ({ e, y: evYear(e) })).sort((a, b) => a.y - b.y);
  // kind: [name, files, list() -> [id, title], make(id) -> {title, svg, w, h, words} or {title, blocks}]
  const KINDS = {
    drawing: ['Bible Drawings (78)', ['visuals'], () => FOTVisuals.all().map(v => [String(v.id), `${v.id}. ${v.title}`]), drawing],
    map: ['Bible maps, Genesis to Revelation', ['maps', 'atlas', 'atlasHoly', 'atlasHills', 'timeline'], () => Atlas.list().map(e => [e.id, e.t]), (id, shape) => map('bible', Atlas.list(), id, shape)],
    journey: ['Maps of the 40-year journey', ['maps', 'atlas', 'atlasHoly', 'atlasHills', 'mapWild', 'timeline'], () => Atlas.wild().map(e => [e.id, e.t]), (id, shape) => map('wilderness', Atlas.wild(), id, shape)],
    prophecy: ['Prophecy: Daniel, feasts, Revelation', ['timeline'], () => PROPHECIES.map(p => [p.id, p.en]), prophecy],
    tribes: ['The twelve tribes (Joshua 13–21)', ['maps', 'tribes'], () => [['map', Tribes.title()]], () => Tribes.sheet()],
    tribulation: ['The Tribulation: seals, trumpets and vials', ['visuals', 'timeline'], () => [['overview', 'The whole seven years'], ['seals', 'The seven seals'], ['trumpets', 'The seven trumpets'], ['vials', 'The seven vials']], tribulation],
    chart: ['Large charts', ['timeline'], () => [['end', 'End Times chart, from Babylon to eternity'], ['disp', 'The seven dispensations'], ['chron', 'Bible chronology, all events'], ...PHASES.map((p, i) => [`chron-${i}`, `Bible chronology: ${p[0]}`]).filter((_, i) => byYear().some(({ y }) => phaseOf(y) === i))], chart],
  };
  const phaseOf = y => PHASES.findIndex(p => y < p[2]);
  const names = refs => (Array.isArray(refs) ? refs : String(refs || '').split(';')).map(r => r.trim()).filter(Boolean).join(' · ');
  const say = (text, cls = '') => ({ tag: 'p', cls, text, split: true });

  // ---------- What is printed ----------
  function drawing(id) {
    const v = FOTVisuals.get(+id);
    if (!v) throw new Error('No such lesson');
    if (v.type === 'table') return { title: v.title, blocks: [{ id: 't', tag: 'table', rows: [v.cols, ...v.items] }, say(`${v.label}. ${v.note}`, 'gap'), ...(v.all.length ? [say(names(v.all), 'also')] : [])] };
    const svg = FOTVisuals.svg(v.id).replace(/<a [^>]*>|<\/a>/g, '');
    return { title: v.title, own: true, svg, ...sizeOf(svg), words: [] }; // its explanation and passages stand in the drawing itself
  }
  function prophecy(id) {
    const p = PROPHECIES.find(x => x.id === id);
    if (!p) throw new Error('No such lesson');
    const svg = Art.svg(SCENES[id]());
    return { title: p.en, svg, ...sizeOf(svg), words: [say(p.sum, 'ld'), ...p.steps.flatMap((s, i) => [{ tag: 'h2', text: s.t, num: i + 1, keep: true }, say(`${bothYears(s.w || '')}${s.w ? '. ' : ''}${s.x}`), say(names(s.r), 'also')])] };
  }
  // One picture to a sheet; the whole chart carries the notes that say what is Scripture and what is interpretation.
  function tribulation(id) {
    const svg = id === 'overview' ? Trib.overview() : Trib.panel(id);
    return { title: id === 'overview' ? Trib.word('title') : Trib.word(id), own: true, svg, ...sizeOf(svg),
      words: id === 'overview' ? Trib.notes().flatMap(n => [{ tag: 'h2', cls: 'lb', text: n.head, keep: true }, say(n.lines.join(' '))]) : [] };
  }
  const sizeOf = svg => { const [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number); return { x, y, w, h }; };
  function chart(id) {
    if (id === 'end') return endChart();
    if (id === 'disp') return { title: 'The Seven Dispensations', wide: true, blocks: [{ id: 't', tag: 'table', rows: [['Dispensation', ...DISPS[0].q.map(q => q[0])], ...DISPS.map((d, i) => [`${i + 1}. ${d.t}\n${d.when}`, ...d.q.map(q => `${q[1]} (${q[2]})`)])] }, say(DISP_VIEW, 'gap')] };
    const only = id === 'chron' ? -1 : +id.slice(6), list = byYear().filter(({ y }) => only < 0 || phaseOf(y) === only), blocks = [];
    let part = null;
    for (const { e, y } of list) {
      const n = phaseOf(y);
      if (n !== part) { part = n; blocks.push({ tag: 'h2', cls: 'pt', text: PHASES[n]?.[0] || '', keep: true }, { id: `t${n}`, tag: 'table', rows: [['Date', 'Event', 'Scripture']] }); }
      blocks.at(-1).rows.push([fy(y) + (e.certainty === 'disputed' ? ' *' : ''), `${e.title}. ${e.text}`, names(e.refs)]);
    }
    blocks.push(say('* The date is disputed. Dates before the kings of Israel are estimates, and Bible teachers do not all agree on them.', 'gap'));
    return { title: only < 0 ? 'Bible Chronology' : `Bible Chronology: ${PHASES[only][0]}`, blocks };
  }

  // A finished picture from a page of the app, with every colour and letter size written into it, so it can stand alone on paper.
  const KEEP = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor', 'paint-order', 'display', 'visibility', 'vector-effect', 'stop-color', 'stop-opacity', 'dominant-baseline'];
  const PLAIN = { 'fill-opacity': '1', 'stroke-width': '1px', 'stroke-opacity': '1', 'stroke-dasharray': 'none', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', opacity: '1', 'font-weight': '400', 'font-style': 'normal', 'letter-spacing': 'normal', 'text-anchor': 'start', 'paint-order': 'normal', display: 'inline', visibility: 'visible', 'vector-effect': 'none', 'stop-color': 'rgb(0, 0, 0)', 'stop-opacity': '1', 'dominant-baseline': 'auto', stroke: 'none' };
  function still(svg) {
    const copy = svg.cloneNode(true), from = [svg, ...svg.querySelectorAll('*')], to = [copy, ...copy.querySelectorAll('*')], root = document.documentElement, theme = root.dataset.theme;
    root.dataset.theme = 'white'; // read in one step, so the screen never shows it
    try {
      from.forEach((el, i) => {
        const now = getComputedStyle(el), at = to[i];
        const style = KEEP.filter(k => !['font-size', 'text-anchor', 'dominant-baseline'].includes(k) || /^t(ext|span)$/.test(el.localName)).map(k => [k, now.getPropertyValue(k)]).filter(([k, v]) => v && v !== PLAIN[k]).map(([k, v]) => `${k}:${v}`).join(';');
        for (const name of ['class', 'style', 'tabindex', 'role', 'aria-label', ...KEEP]) at.removeAttribute(name);
        if (now.display === 'none' || now.visibility === 'hidden') at.setAttribute('display', 'none'); else at.setAttribute('style', style);
      });
    } finally { if (theme === undefined) delete root.dataset.theme; else root.dataset.theme = theme; }
    copy.querySelectorAll('[display=none]').forEach(x => x.remove());
    return copy.outerHTML;
  }
  // Out of sight, but laid out, so the app's own page code can draw into it.
  function backstage(w, h) {
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:-20000px;top:0;width:${w}px;height:${h}px;${P.PAPER}`; host.setAttribute('aria-hidden', 'true');
    document.body.append(host); return host;
  }
  async function map(tab, list, id, shape = [1180, 760]) {
    const e = list.find(x => x.id === id);
    if (!e) throw new Error('No such lesson');
    const host = backstage(shape[0] + 40, shape[1]), camera = { ...MAP_CAM };
    let stop = null;
    try {
      stop = viewMap(host, [tab, id], { events: [e], title: e.t });
      const box = $('.mbox', host); box.style.cssText = `width:${shape[0]}px;height:${shape[1]}px;min-height:0`;
      for (let i = 0; i < 100 && !$('#mtop', host).firstChild; i++) await new Promise(r => setTimeout(r, 20));
      await new Promise(r => setTimeout(r, 60)); // the hills and small places follow the first picture
      const svg = $('#msvg', host), sea = getComputedStyle(box).backgroundColor, w = box.clientWidth, h = box.clientHeight;
      const html = still(svg).replace(/^<svg[^>]*>/, `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="FOT Sans, Arial, sans-serif"><rect width="${w}" height="${h}" fill="${sea}"/>`);
      const places = e.p.map(mapPlace).filter(Boolean);
      return { title: e.t, svg: html, x: 0, y: 0, w, h, words: [say(`${e.y[0].toUpperCase()}${e.y.slice(1)}. ${e.x}`), ...(e.r ? [say(names(e.r), 'also')] : []), ...(places.length ? [{ tag: 'h2', cls: 'lb', text: 'Places today', keep: true }, say(places.map((p, i) => `${i + 1}. ${p.n}: ${[p.now, p.land !== 'region' && p.land !== p.now && p.land].filter(Boolean).join(', ')}${p.sure === 'sure' ? '' : ` (${SURE[p.sure].toLowerCase()})`}`).join('\n'))] : []), say('Coasts, rivers and heights: Natural Earth and public elevation data. Today’s shores and rivers differ from Bible times.', 'sm')] };
    } finally { stop?.(); Object.assign(MAP_CAM, camera); host.remove(); }
  }
  function endChart() {
    const host = backstage(1200, 800);
    let stop = null;
    try {
      stop = viewEnd(host);
      const svg = $('.escroll svg', host), { w, h } = sizeOf(svg.outerHTML);
      const html = still(svg).replace(/^<svg[^>]*>/, `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="FOT Sans, Arial, sans-serif">`);
      // On single pages the chart goes on over three pages, cut between two periods.
      const at = i => 50 + i * 172;
      return { title: 'End Times Chart', svg: html, x: 0, y: 0, w, h, parts: [[0, at(8) + 34], [at(8) - 34, at(17) + 34], [at(17) - 34, w]], across: 4,
        words: [say('Order follows Biblical Truth — Rightly Divided, a pretribulation view. Other Christians order some events differently. Future steps have no dates, and spaces are not to scale.')] };
    } finally { stop?.(); host.remove(); }
  }

  // Ink saving for a picture whose colours are written in: white paper, pale fills, dark lines and letters.
  function ink(svg) {
    const tone = (r, g, b) => .3 * r + .59 * g + .11 * b, dark = c => { const v = c.match(/\d+(\.\d+)?/g).map(Number); return tone(...v) < 170; };
    const grey = v => `rgb(${v},${v},${v})`;
    return FOTDrawingArt.ink(svg).replace(/<(text|tspan)\b([^>]*)>/g, (all, tag, more) => `<${tag}${more.replace(/(?<![-\w])fill:\s*rgba?\([^)]*\)/, 'fill:#111').replace(/(?<![-\w])stroke:\s*rgba?\([^)]*\)/, 'stroke:#fff')}>`)
      .replace(/(?<![-\w])fill([:=]"?)\s*rgba?\(([^)]*)\)/g, (all, sign, c) => { const v = c.split(',').map(Number); return v[3] === 0 ? all : `fill${sign}${grey(Math.round(255 - (255 - tone(...v)) * .22))}`; })
      .replace(/(?<![-\w])stroke:\s*(rgba?\([^)]*\))/g, (all, c) => `stroke:${dark(c) ? '#333' : '#999'}`);
  }
  async function compose(s, current = () => true) {
    const kind = KINDS[s.kind];
    await loadLater([...new Set([...kind[1], 'visuals'])]);
    // A map is drawn to the shape of the paper, so it is as large as it can be.
    const upright = s.mode !== 'poster' && (s.orient === 'portrait' || s.orient === 'auto' && s.words);
    const item = await kind[3](s.item, upright ? s.words ? [1000, 1060] : [1000, 1340] : [1180, 760]);
    if (!current()) return null;
    const saving = s.color === 'ink', design = saving ? 'ink' : s.design, m = s.margin;
    const paperStyle = saving ? FOTDrawingArt.inkStyle : P.PAPER;
    const size = o => L.paperSize({ paper: s.paper, orient: o });
    const crumbs = 'Foundation of Truth · Biblical Truth — Rightly Divided', warn = [];
    if (item.svg && saving) item.svg = ink(item.svg);
    const picture = (box, w, h) => `<div class="pc-pic" style="width:${w.toFixed(2)}mm;height:${h.toFixed(2)}mm;${paperStyle}">${item.svg.replace(/viewBox="[^"]*"/, `viewBox="${box.map(n => +n.toFixed(2)).join(' ')}"`)}</div>`;
    const done = (pages, W, H, extra = {}) => {
      const sheets = pages.map((html, i) => P.fresh(P.sheetHTML(W, H, [{ x: 0, y: 0, w: W, h: H, html }], extra.lines?.[i] || [])));
      return { sheets, W, H, warn, wide: pages.length === 1, names: extra.names, kind: s.kind, item: item.title, note: `<b>${esc(item.title)}</b> · ${pages.length} ${extra.poster ? 'sheet' : 'page'}${pages.length > 1 ? 's' : ''}${extra.note || ''}` };
    };

    if (s.mode === 'poster' && item.svg) {
      const n = s.across, ov = s.overlap, band = s.title && !item.own ? Math.min(item.w * .045, item.h * .11) : 0, foot = Math.min(item.w * .014, item.h * .04), full = [item.x, item.y - band, item.w, item.h + band + foot];
      const plan = o => {
        const [W, H] = size(o), pw = W - 2 * m, ph = H - 2 * m, wide = n * pw - (n - 1) * ov, tall = wide * full[3] / full[2], rows = Math.max(1, Math.ceil((tall - ov) / (ph - ov) - 1e-6));
        return { W, H, pw, ph, wide, tall, rows, use: tall / (rows * ph - (rows - 1) * ov) };
      };
      const p = s.orient === 'auto' ? ['landscape', 'portrait'].map(plan).reduce((a, b) => b.use > a.use + .02 ? b : a) : plan(s.orient);
      if (p.pw < 40 || p.ph < 40) return { error: 'These margins leave no room on the paper.' };
      const k = full[2] / p.wide, top = (p.rows * p.ph - (p.rows - 1) * ov - p.tall) / 2, pages = [], names = [], lines = [];
      const cx = item.x + item.w / 2, words = `<rect x="${full[0]}" y="${full[1]}" width="${full[2]}" height="${full[3]}" fill="${saving ? '#fff' : '#fffefa'}"/>${band ? `<text x="${cx}" y="${item.y - band * .3}" text-anchor="middle" font-size="${Math.min(band * .62, item.w * .9 / item.title.length / .55)}" font-weight="700" fill="${saving ? '#111' : '#22261a'}">${esc(item.title)}</text>` : ''}<text x="${cx}" y="${item.y + item.h + foot * .75}" text-anchor="middle" font-size="${foot * .6}" fill="#444">${crumbs}</text>`;
      item.svg = item.svg.replace(/(<svg[^>]*>)/, `$1${words}`);
      for (let r = 0; r < p.rows; r++) for (let c = 0; c < n; c++) {
        const x = c * (p.pw - ov), y = r * (p.ph - ov) - top;
        pages.push(`<div class="pc-tile" style="left:${m}mm;top:${m}mm">${picture([full[0] + x * k, full[1] + y * k, p.pw * k, p.ph * k], p.pw, p.ph)}</div><p class="pc-note" style="left:${m}mm;right:${m}mm">Row ${r + 1}, sheet ${c + 1} of ${n}. ${c || r ? 'Cut along the marks and glue this sheet over the one before it.' : 'First sheet.'}</p>`);
        names.push(`Row ${r + 1}, sheet ${c + 1}`);
        // Marks in the margin: where the overlap ends on the left and at the top.
        lines.push([...(c ? [[m + ov, 1, m + ov, m - 1.5], [m + ov, p.H - m + 1.5, m + ov, p.H - 1]] : []), ...(r ? [[1, m + ov, m - 1.5, m + ov], [p.W - m + 1.5, m + ov, p.W - 1, m + ov]] : [])]);
      }
      return done(pages, p.W, p.H, { poster: true, names, lines, note: ` of paper · finished size ${Math.round(p.wide) / 10} × ${Math.round(p.tall) / 10} cm` });
    }

    if (item.blocks) { // tables stay tables, on as many pages as they need
      const [W, H] = size(s.orient === 'auto' ? item.wide ? 'landscape' : 'portrait' : s.orient), pad = [m, m, m + 5, m], width = W - 2 * m, tall = H - pad[0] - pad[2];
      const blocks = [{ tag: 'h1', text: item.title, keep: true }, ...item.blocks], rows = item.blocks.reduce((n, b) => n + (b.rows?.length || 0), 0);
      const big = s.paper === 'a3' ? 1.4 : 1, { size: pt, boxes } = P.fitPour(blocks, design, width, () => tall, rows < 26 ? 1 : 0, 9.5 * big);
      if (s.mode === 'poster') warn.push('This is a table. It is printed on pages, not as a poster. Choose A3 for larger letters.');
      if (boxes.over) warn.push('One row is taller than the page. Use larger paper or smaller margins.');
      return done(boxes.map((b, i) => P.pageHTML({ w: W, h: H, design, size: pt, pad, inner: b.join(''), foot: `<span>${crumbs}</span><span>${boxes.length > 1 ? `${i + 1} / ${boxes.length}` : ''}</span>` })), W, H, { note: ` · letters ${pt.toFixed(1)} pt` });
    }

    const parts = item.parts || [[item.x, item.x + item.w]], widest = Math.max(...parts.map(([a, b]) => b - a)), aspect = widest / item.h, words = s.words ? item.words : [], pt = s.paper === 'a3' ? 13 : 10;
    const room = o => { const [W, H] = size(o); return Math.min(W - 2 * m, (H - 2 * m - 20) * aspect); };
    const [W, H] = size(s.orient !== 'auto' ? s.orient : words.length && !item.parts ? 'portrait' : room('landscape') >= room('portrait') ? 'landscape' : 'portrait'), pad = [m, m, m + 5, m], width = W - 2 * m, tall = H - pad[0] - pad[2];
    const measure = list => { const bench = B.benchEl(); bench.innerHTML = `<div class="pf pg t-${design}" style="width:${width}mm;font-size:${pt * (['modern', 'ink'].includes(design) ? 1 : 1.1)}pt">${list.map(b => `<div class="bx">${P.blockHTML(b)}</div>`).join('')}</div>`; return bench.firstElementChild.getBoundingClientRect().height * 25.4 / 96; };
    const head = s.title && !item.own ? P.blockHTML({ tag: 'h1', text: item.title }) : '', headTall = head ? measure([{ tag: 'h1', text: item.title }]) : 0, under = words.length ? measure(words) + 3 : 0;
    const most = Math.min(width, (tall - headTall) * aspect), least = most * (item.least || .72); // the picture may give way a little to its words
    const space = (tall - headTall - under) * aspect, w = space >= least ? Math.min(most, space) : most, h = w / aspect, together = words.length && !item.parts && space >= least, inner = [];
    parts.forEach(([a, b], i) => {
      const pw = w * (b - a) / widest;
      inner.push(`${i ? '' : head}<div class="pc-mid" style="${together ? '' : `height:${(tall - (i ? 0 : headTall)).toFixed(2)}mm`}">${picture([a, item.y, b - a, item.h], pw, h)}</div>${together ? `<div class="pc-words">${words.map(P.blockHTML).join('')}</div>` : ''}`);
    });
    const own = item.parts && h + under <= tall; // the note of a long chart stands under its last part
    if (own) inner[inner.length - 1] = `${inner.at(-1).replace(/height:[\d.]+mm/, `height:${(tall - under).toFixed(2)}mm`)}<div class="pc-words">${words.map(P.blockHTML).join('')}</div>`;
    if (words.length && !together && !own) {
      inner.push(...P.pour(words, design, pt, width, () => tall).map(b => b.join('')));
    }
    const pages = inner.map((html, i) => P.pageHTML({ w: W, h: H, design, size: pt, pad, inner: html, foot: `<span>${crumbs}</span><span>${inner.length > 1 ? `${i + 1} / ${inner.length}` : ''}</span>` }));
    if (item.parts) warn.push('This chart is very long, so it goes on over three pages. Choose “Poster” to see it in one piece.');
    return done(pages, W, H);
  }

  function view(el, link) {
    const [kind, ...rest] = link.split(':'), asked = Object.hasOwn(KINDS, kind) && rest.length ? { kind, item: rest.join(':') } : null;
    if (asked) store.set(KEY, { ...DEFAULTS, ...store.get(KEY, {}), ...asked, find: '' });
    let ready = '';
    const list = s => {
      if (ready !== s.kind) return `<li class="hint">${t('loading')}</li>`;
      const words = s.find.trim().toLowerCase().split(/\s+/).filter(Boolean), all = KINDS[s.kind][2]().filter(x => words.every(w => x[1].toLowerCase().includes(w)));
      return all.map(([id, name]) => `<li><button type="button" class="btn${id === s.item ? ' main' : ''}" data-act="pick" data-id="${esc(id)}" aria-pressed="${id === s.item}">${esc(name)}</button></li>`).join('') || '<li class="hint">Nothing matches that search.</li>';
    };
    const fill = api => { const at = $('#pc-list', el); if (!at) return; at.innerHTML = list(api.s); const on = $('.main', at); if (on) at.scrollTop = on.offsetTop - at.offsetTop - 60; };
    return P.studio(el, {
      title: 'Bible Maps and Charts', back: ['#/print', 'Print Studio'], key: KEY, defaults: DEFAULTS, church: false, redraw: ['mode'],
      lead: 'Maps, charts and drawings of Foundation of Truth, ready for paper. Choose A4 or A3, one page or a poster of several sheets.',
      hint: 'For a poster choose Scale 100% too, or the sheets will not meet.',
      fix(s) { if (!Object.hasOwn(KINDS, s.kind)) s.kind = 'drawing'; s.across = Math.min(6, Math.max(1, Math.round(s.across))); },
      when: s => ({ poster: s.mode === 'poster', page: s.mode !== 'poster' }),
      controls: (s, f) => B.group('Choose', `${f.select(s, 'kind', 'Group', Object.entries(KINDS).map(([k, x]) => [k, x[0]]))}<label>Search<input type="search" id="pc-find" value="${esc(s.find)}" placeholder="Title"></label><ul class="ps-list" id="pc-list">${list(s)}</ul>`)
        + B.group('Paper', `${f.select(s, 'mode', 'Make', [['page', 'One page'], ['poster', 'Poster of several sheets']])}${f.paper(s, ['a4', 'a3', 'letter', 'legal'])}${f.select(s, 'orient', 'Paper direction', [['auto', 'The one that fits best'], ['portrait', 'Upright'], ['landscape', 'Sideways']])}${f.select(s, 'color', 'Colour', [['color', 'Full colour'], ['ink', 'Ink saving']])}
          <div class="ps-pair">${f.number(s, 'margin', 'Margin (mm)', 5, 30)}<div data-when="poster">${f.number(s, 'across', 'Sheets across', 1, 6)}</div></div><div data-when="poster">${f.number(s, 'overlap', 'Overlap for glue (mm)', 0, 25)}</div>
          ${f.check(s, 'title', 'Title')}<div data-when="page">${f.check(s, 'words', 'Explanation and verses')}</div>`),
      async build(s, current) { if (ready !== s.kind) { const kind = KINDS[s.kind]; await loadLater([...kind[1], 'visuals']); ready = s.kind; if (!kind[2]().some(x => x[0] === s.item)) s.item = kind[2]()[0][0]; if (current()) fill({ s }); } return compose(s, current); },
      changed(key, s) { if (key === 'kind') { s.item = ''; s.find = ''; ready = laterReady([...KINDS[s.kind][1], 'visuals']) ? s.kind : ''; if (ready) s.item = KINDS[s.kind][2]()[0][0]; } },
      input(x, api) { if (x.id === 'pc-find') { api.s.find = x.value; $('#pc-list', el).innerHTML = list(api.s); } },
      act(act, b, api) { if (act === 'pick') { api.s.item = b.dataset.id; const at = $('#pc-list', el).scrollTop; api.set({ item: b.dataset.id }, 0); $('#pc-list', el).scrollTop = at; } },
    });
  }
  return Object.freeze({ view, compose, KINDS, DEFAULTS });
})();
