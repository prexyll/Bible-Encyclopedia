// The history line. Positions are computed in pixels at each zoom, so text never stretches.
const TL = { scale: 'era', k: 0, x: 0, sel: null, year: null }; // k = px per unit, x = unit at the left edge
const T0 = -4003, T1 = 2100, SPAN = T1 - T0;
const ERA_KEYS = ['Creation', 'Exodus', 'Kings', 'Exile', 'Silence', 'Jesus', 'Church', 'Canon', 'Dark Ages', 'Reformation', 'Future'];
const LAYERS = { arcs: 'Prophecy', books: 'Books', bible: 'Bible', jewish: 'Jewish', church: 'Church', father: 'Writers', martyr: 'Martyrs', canon: 'Our Bible', world: 'World', nations: 'Nations', spirit: 'Unseen world' };
const LCOL = { bible: '#e0bd58', jewish: '#7fb3d0', church: '#f0e3a0', father: '#c9a4dc', martyr: '#e08a7c', canon: '#b6cf86', world: '#c9bda8', books: '#f6efdb' };
const GCOL = { messiah: '#f4dd94', nations: '#e88a35', daniel: '#7fb3d0', church: '#b6cf86', revelation: '#e08a7c', end: '#c9a4dc' };
const toU = (y, s = TL.scale) => {
  if (s === 'true') return y - T0;
  const w = SPAN / PHASES.length; let i = PHASES.findIndex(p => y < p[2]); if (i < 0) i = PHASES.length - 1;
  return (i + (y - PHASES[i][1]) / (PHASES[i][2] - PHASES[i][1])) * w;
};
const toY = (u, s = TL.scale) => {
  if (s === 'true') return u + T0;
  const w = SPAN / PHASES.length, i = Math.max(0, Math.min(PHASES.length - 1, Math.floor(u / w)));
  return PHASES[i][1] + (u / w - i) * (PHASES[i][2] - PHASES[i][1]);
};
const evYear = e => { const c = crossYear(); if (c === 30) { if (e.id === 'cross' || e.id === 'pentecost') return 30; if (/baptized/.test(e.title)) return 26; } return astro(e.year); };
const certain = { exact: 'Known year', about: 'About this year', disputed: 'Date disputed' };

const ERA_BG = ['#7d9a8f', '#5b4a63', '#8fa79a', '#4d4560', '#1d2740', '#4a3f5c', '#1d2740', '#8fa79a', '#1d2740', '#8fa79a', '#5b4a63'];
const ERA_ART = (() => {
  const A = Art, sc = (sky, y, inner, g) => A.sky(sky) + A.ground(y, g?.[0], g?.[1]) + inner, r = [];
  r.push(() => sc('day', 380, A.sun(620, 110, 40) + A.tree(260, 420, 2.6, '#6b8741', { fruit: A.C.red }) + A.palm(560, 420, 2)));
  r.push(() => sc('dusk', 370, A.mountain(400, 390, 420, 290, '#8b6f4c') + A.glow(400, 100, 90) + A.palm(680, 430, 1.6), ['#c7a765', '#9a7b45']));
  r.push(() => sc('day', 380, A.temple(400, 400, 2.2) + A.crown(400, 60, 1.2)));
  r.push(() => sc('dusk', 380, A.city(400, 400, 2.4, '#5d7fb0', '#44639a') + A.lion(130, 430, 1.1)));
  r.push(() => sc('night', 380, A.stars(50, 300, 9) + A.scroll(400, 250, 1.9)));
  r.push(() => sc('dusk', 380, A.rays(400, 190, 230) + A.glow(400, 190, 190) + A.mountain(400, 440, 620, 120, '#59633a') + A.cross(400, 340, 1.35)));
  r.push(() => sc('night', 400, [160, 320, 480, 640].map(x => A.lampstand(x, 420, 1.8)).join('')));
  r.push(() => sc('day', 400, A.book(400, 260, 3)));
  r.push(() => sc('night', 380, A.stars(50, 300, 4) + A.mountain(240, 400, 420, 260, '#48506a', 1) + A.mountain(560, 400, 420, 200, '#39425c', 1) + A.flame(400, 430, 1.6)));
  r.push(() => sc('day', 390, A.globe(400, 230, 150) + A.book(400, 340, 1.6)));
  r.push(() => sc('dusk', 420, A.rays(400, 210, 320, 16) + A.glow(400, 210, 220) + A.city(400, 400, 2.4, '#f4dd94', '#d9b24c')));
  return r.map(f => { try { return f(); } catch { return ''; } });
})();

function viewTime(el) {
  const off = new Set(store.get('be-off2', []));
  el.innerHTML = `<h1 class="sr">Timeline from Genesis to Revelation</h1>
  <div class="tlbar"><div class="crumbs" id="crumbs"></div>
    <div class="tools"><div class="seg" role="group" aria-label="Scale"><button data-scale="era">Even eras</button><button data-scale="true">True years</button></div>
    <div class="seg" role="group" aria-label="Year of the Cross"><button data-cross="33">Cross AD 33</button><button data-cross="30">AD 30</button></div>
    <button class="btn" id="layb" aria-expanded="false" aria-controls="layers">Layers</button>
    <div class="seg"><button id="zo" aria-label="Zoom out">−</button><button id="zi" aria-label="Zoom in">+</button></div></div>
    <div id="layers" hidden>${Object.entries(LAYERS).map(([k, n]) => `<label><input type="checkbox" value="${k}" ${off.has(k) ? '' : 'checked'}>${n}</label>`).join('')}</div></div>
  <div id="stage" tabindex="0" role="group" aria-label="Timeline. Arrow keys move, plus and minus zoom."><svg id="head"></svg><div id="rows"><svg id="chart"></svg></div></div>
  <svg id="mini" aria-hidden="true"></svg>`;
  const stage = $('#stage'), head = $('#head'), chart = $('#chart'), mini = $('#mini'), rows = $('#rows');
  let W = 0, G = 0, lay = null, layK = 0, raf = 0, anim = 0;
  const minK = () => (W - G) / SPAN, maxK = () => TL.scale === 'true' ? 60 : 24;
  const clamp = () => { TL.k = Math.max(minK(), Math.min(maxK(), TL.k)); TL.x = Math.max(0, Math.min(SPAN - (W - G) / TL.k, TL.x)); };
  const X = y => G + (toU(y) - TL.x) * TL.k;
  const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  function size() { const full = W && TL.k <= minK() * 1.02; W = rows.clientWidth; G = W < 700 ? 58 : 92; if (!TL.k || full) TL.k = minK(); lay = null; clamp(); draw(); }

  // Pack labels into rows; what does not fit becomes one "+n" chip.
  function pack(items, max) {
    const ends = [], extra = [], placed = [];
    for (const it of items.sort((a, b) => a.x - b.x)) {
      let r = ends.findIndex(e => e < it.x); if (r < 0 && ends.length < max) r = ends.length;
      if (r >= 0) { ends[r] = it.x + it.w + 5; placed.push({ ...it, r }); continue; }
      const c = extra.at(-1); if (c && it.x - c.x < 44) c.list.push(it); else extra.push({ x: it.x, list: [it] });
    }
    return { placed, extra, rows: ends.length };
  }
  // Books never fold away: use full names when they fit, else short names, and slide a crowded chip right.
  function packBooks(total) {
    const sorted = BOOK_DATES.map((b, i) => ({ i, x: toU(b[1]) * TL.k, y: b[1], act: 'book:' + i, t: b[0] })).sort((a, b) => a.x - b.x || a.i - b.i);
    const attempt = (name, rows, lim) => {
      const ends = Array(rows).fill(-1e9), placed = [];
      for (const it of sorted) {
        const s = name(it), w = s.length * 6.9 + 17 + (s.match(/[mMNO]/g) || []).length * 3; let r = 0, x = Infinity;
        for (let j = 0; j < rows; j++) { const q = Math.max(it.x, ends[j] + 4); if (q < x - .5) { x = q; r = j; } }
        if (x - it.x > lim || x + w > total - 2) return null;
        ends[r] = x + w; placed.push({ ...it, x, w, s, r, dot: x - it.x < 2 ? 0 : -1 });
      }
      return { placed, extra: [], rows: Math.max(...placed.map(p => p.r)) + 1 };
    };
    const short = it => CODES[it.i].replace(/^(\d)/, '$1 ');
    for (let n = 4; n <= 7; n++) { const r = attempt(it => it.t, n, 60); if (r) return r; }
    for (let n = 5; n <= 14; n++) { const r = attempt(short, n, 70 + n * 14); if (r) return r; }
    return attempt(short, 27, 1e9) || attempt(short, 66, 1e9);
  }
  const TW = s => s.length * 6.7 + 20;
  function layout() {
    const k = TL.k, p = y => toU(y) * k, out = { lanes: [] }; let y = 8;
    const lane = (id, name, h, data) => { out.lanes.push({ id, name, y, h, ...data }); y += h + 8; };
    if (!off.has('arcs')) lane('arcs', LAYERS.arcs, 118, { arcs: PROPHECIES.filter(q => q.given != null).map(q => ({ q, a: p(astro(q.given)), b: p(q.done != null ? astro(q.done) : 2062), fut: q.done == null })) });
    const maxRows = W < 700 ? 2 : 4;
    const chips = (id, name, items, max) => { if (off.has(id)) return; const all = SPAN * k - 4, r = pack(items.map(i => { const w = Math.min(i.w, Math.max(120, all * .62)), n = w < i.w ? Math.floor((w - 20) / 6.7) : 99, x = Math.min(i.x, all - w); return { ...i, w, x, dot: i.x - x, s: i.t.length > n ? i.t.slice(0, n - 1) + '…' : i.t }; }), max); lane(id, name, r.rows * 27 + (r.extra.length ? 25 : 0), r); };
    if (!off.has('books')) { const r = packBooks(SPAN * k); lane('books', LAYERS.books, r.rows * 27, r); }
    for (const l of ['bible', 'jewish', 'church', 'father', 'martyr', 'canon', 'world']) chips(l, LAYERS[l], HISTORY.filter(e => e.layer === l).map(e => ({ x: p(evYear(e)), w: TW(e.title), t: e.title, act: 'ev:' + e.id, y: evYear(e), c: e.certainty })), W < 700 ? 3 : 4);
    const spirit = ['angels', 'satan', 'demons'];
    for (const kind of [...new Set(STREAMS.map(s => s[0]))]) {
      if (off.has(spirit.includes(kind) ? 'spirit' : 'nations')) continue;
      const ends = [], bars = STREAMS.map((s, i) => ({ s, i })).filter(o => o.s[0] === kind).map(({ s, i }) => { let r = ends.findIndex(e => e <= s[1]); if (r < 0) r = ends.length; ends[r] = s[2]; return { i, r, a: p(s[1]), b: p(s[2]), t: s[3], c: s[4] }; });
      lane('st-' + kind, kind[0].toUpperCase() + kind.slice(1), ends.length * 25 - 1, { bars }); y -= 4;
    }
    out.h = y + 6; return out;
  }
  function paint() {
    if (!el.isConnected || !W) return;
    if (!lay || layK !== TL.k) { lay = layout(); layK = TL.k; }
    const sx = TL.x * TL.k - G, vis = (a, b) => b - sx > G - 4 && a - sx < W, o = [], cx = X(crossYear());
    const H = Math.max(lay.h, rows.clientHeight); // whole column, so year lines reach the bottom
    chart.setAttribute('width', W); chart.setAttribute('height', H);
    // era shading and the Cross line
    PHASES.forEach((f, i) => { const a = Math.max(G, X(f[1])), b = Math.min(W, X(f[2])); if (b > a) o.push(`<rect x="${a}" width="${b - a}" height="${H}" fill="${i === 10 ? 'url(#fut)' : i % 2 ? '#fff' : '#000'}" opacity="${i === 10 ? 1 : .045}"/>`); });
    if (cx > G && cx < W) o.push(`<line x1="${cx}" x2="${cx}" y2="${H}" class="crossline"/>`);
    for (const L of lay.lanes) {
      o.push(`<g transform="translate(0 ${L.y})">`);
      if (L.arcs) for (const { q, a, b, fut } of [...L.arcs].sort((m, n) => (m.q.id === TL.sel) - (n.q.id === TL.sel))) {
        if (!vis(a, b)) continue; const A = a - sx, B = b - sx, h = Math.min(100, 22 + (B - A) * .22), on = q.id === TL.sel;
        o.push(`<g class="arc${on ? ' on' : ''}" data-act="pr:${q.id}"><title>${esc(pTitle(q))}</title><path class="hit" d="M${A},114 C${A},${114 - h * 1.33} ${B},${114 - h * 1.33} ${B},114"/><path d="M${A},114 C${A},${114 - h * 1.33} ${B},${114 - h * 1.33} ${B},114" stroke="${GCOL[q.group]}" ${fut ? 'stroke-dasharray="5 5"' : ''}/><circle cx="${A}" cy="114" r="3" fill="${GCOL[q.group]}"/><circle cx="${B}" cy="114" r="4" fill="${fut ? 'none' : GCOL[q.group]}" stroke="${GCOL[q.group]}"/></g>`);
      }
      const col = LCOL[L.id];
      if (L.placed) {
        for (const c of L.placed) if (vis(c.x, c.x + c.w)) { const x = c.x - sx; o.push(`<g class="ev${c.act === TL.sel ? ' on' : ''}" data-act="${c.act}" transform="translate(${x} ${c.r * 27})" tabindex="${x > G ? 0 : -1}" role="button" aria-label="${esc(c.t)}, ${fy(c.y)}"><rect width="${c.w}" height="23" rx="${L.id === 'books' ? 4 : 11}" style="--c:${col}" ${c.c === 'disputed' ? 'stroke-dasharray="4 3"' : ''}/><text x="${L.id === 'books' ? 8 : 10}" y="16">${esc(c.s)}</text>${c.dot < 0 ? '' : `<circle r="3" cx="${Math.min(c.dot, c.w)}" cy="${c.dot > 1 ? 23 : 11.5}" fill="${col}"/>`}</g>`); }
        for (const c of L.extra) if (vis(c.x, c.x + 34)) o.push(`<g class="more" data-act="list:${L.id}:${c.list.map(i => i.act.slice(i.act.indexOf(':') + 1)).join(',')}" transform="translate(${c.x - sx} ${L.rows * 27})" tabindex="0" role="button" aria-label="${c.list.length} more"><rect width="34" height="21" rx="10"/><text x="17" y="15" text-anchor="middle">+${c.list.length}</text></g>`);
      }
      if (L.bars) for (const b of L.bars) if (vis(b.a, b.b)) {
        const a = Math.max(G, b.a - sx), e = Math.min(W, b.b - sx), w = e - a, n = Math.floor((w - 12) / 6.6), s = STREAMS[b.i];
        const light = parseInt(b.c.slice(1, 3), 16) * .3 + parseInt(b.c.slice(3, 5), 16) * .59 + parseInt(b.c.slice(5), 16) * .11 > 125;
        o.push(`<g class="bar" data-act="st:${b.i}"><title>${esc(s[3])}, ${fy(s[1])} to ${s[2] > 2026 ? 'the future' : fy(s[2])}</title><rect x="${a}" y="${b.r * 25}" width="${Math.max(2, w)}" height="22" fill="${b.c}"/>${n > 3 ? `<text x="${a + 6}" y="${b.r * 25 + 15.5}" fill="${light ? '#1e2417' : '#fffdf4'}">${esc(b.t.length > n ? b.t.slice(0, n - 1) + '…' : b.t)}</text>` : ''}</g>`);
      }
      o.push('</g>');
    }
    if (TL.year != null) { const x = X(TL.year); if (x > G && x < W) o.push(`<line x1="${x}" x2="${x}" y2="${H}" class="readline"/>`); }
    o.push(`<rect width="${G}" height="${H}" class="gut"/>`, ...lay.lanes.map(L => `<text x="8" y="${L.y + 15}" class="ln">${W < 700 && L.name.length > 8 ? L.name.slice(0, 7) + '.' : L.name}</text>`));
    const focused = document.activeElement?.closest?.('#chart [data-act]')?.dataset.act;
    chart.innerHTML = `<defs><pattern id="fut" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#c9a94e" opacity=".07"/><rect width="4" height="10" fill="#c9a94e" opacity=".1"/></pattern></defs>${o.join('')}`;
    if (focused) $$('[data-act]', chart).find(n => n.dataset.act === focused)?.focus({ preventScroll: true });
    paintHead(cx); paintMini(); crumbs();
  }
  const eraHeight = () => innerHeight < 600 ? 44 : 84;
  let headKey = '';
  function paintHead(cx) {
    const EH = eraHeight(), H = EH + 24, key = [W, EH, TL.scale].join(); head.setAttribute('width', W); head.setAttribute('height', H);
    if (key !== headKey) { // pictures are built once, then only moved
      headKey = key;
      head.innerHTML = PHASES.map((f, i) => `<g class="era" data-era="${i}" role="button" tabindex="0" aria-label="Zoom to ${esc(f[0])}"><rect class="eb" fill="${ERA_BG[i]}"/><svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice">${ERA_ART[i]}</svg><rect class="shade"/><text class="en"></text></g>`).join('') + '<g id="ticks"></g>';
    }
    $$('.era', head).forEach((g, i) => {
      const a = X(PHASES[i][1]), b = X(PHASES[i][2]), va = Math.max(G, a), vb = Math.min(W, b), w = b - a, show = vb - va > 3;
      g.style.display = show ? '' : 'none'; if (!show) return;
      const s = $('svg', g), vw = vb - va; s.setAttribute('x', va); s.setAttribute('width', vw); s.setAttribute('height', EH); s.setAttribute('preserveAspectRatio', vw > EH * 2.4 ? 'xMidYMid meet' : 'xMidYMax slice');
      const bg = $('.eb', g); bg.setAttribute('x', va); bg.setAttribute('width', vw); bg.setAttribute('height', EH);
      const r = $('.shade', g); r.setAttribute('x', va); r.setAttribute('width', Math.max(0, vw - 1)); r.setAttribute('height', EH);
      const tx = $('.en', g), name = vw > f_w(PHASES[i][0]) ? PHASES[i][0] : vw > f_w(ERA_KEYS[i]) ? ERA_KEYS[i] : ''; tx.textContent = name; tx.setAttribute('x', va + 6); tx.setAttribute('y', EH - 8);
    });
    const tk = [], last = { x: G - 60 }, step = TL.scale === 'true' ? [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].filter(s => s * TL.k > 66).at(-1) || 1000 : 0;
    const put = y => { const x = X(y); if (x >= G && x < W - 40 && x - last.x > 58 && Math.abs(x - cx) > 62 && (x < X(2026) - 60 || W - X(2026) < 80)) { tk.push(`<line x1="${x}" x2="${x}" y1="${EH}" y2="${EH + 6}"/><text x="${x + 3}" y="${EH + 17}">${y > 2026 ? '' : fy(y)}</text>`); last.x = x; } };
    if (step) for (let h = Math.ceil((toY(TL.x) - 1) / step) * step; h <= 2026 && h < toY(TL.x + (W - G) / TL.k); h += step) put(h <= 0 ? h + 1 : h);
    else PHASES.forEach(([, a, b]) => { const px = X(b) - X(a), s = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].filter(s => s * px / (b - a) > 66).at(-1); put(a); if (s) for (let h = Math.ceil(a / s) * s; h < b - s * .3; h += s) put(h <= 0 ? h + 1 : h); });
    if (cx >= G && cx < W) tk.push(`<text x="${cx}" y="${EH + 17}" class="cx" text-anchor="middle">✝ AD ${crossYear()}</text>`);
    const fx = X(2026); if (fx >= G && W - fx > 80) tk.push(`<text x="${fx + 5}" y="${EH + 17}" class="cx">No dates set</text>`);
    tk.push(`<rect width="${G}" height="${H}" class="gut"/>`);
    $('#ticks').innerHTML = tk.join('');
  }
  const f_w = s => s.length * 8 + 10;
  function paintMini() {
    const w = mini.clientWidth, m = u => u / SPAN * w;
    mini.innerHTML = PHASES.map((f, i) => `<rect x="${m(toU(f[1]))}" width="${m(toU(f[2])) - m(toU(f[1])) - 1}" height="22" fill="${i === 10 ? '#c9a94e' : i % 2 ? '#55603f' : '#414a30'}"/>`).join('') +
      HISTORY.map(e => `<rect x="${m(toU(evYear(e)))}" y="5" width="1.5" height="12" fill="${LCOL[e.layer]}"/>`).join('') + `<rect class="cxm" x="${m(toU(crossYear())) - 1}" width="3" height="22"/><rect class="win" x="${m(TL.x)}" width="${Math.max(6, m((W - G) / TL.k))}" height="22" rx="3"/>`;
  }
  function crumbs() {
    const full = TL.k <= minK() * 1.02, mid = toY(TL.x + (W - G) / TL.k / 2), i = PHASES.findIndex(p => mid < p[2]);
    const h = `<button data-go="all">${t('all')}</button>${full ? '' : `<span>›</span><button data-go="${i}">${esc(PHASES[i][0])}</button>`}`;
    if ($('#crumbs').innerHTML !== h) $('#crumbs').innerHTML = h;
  }
  // camera
  function fly(k, x, ms = 550) {
    cancelAnimationFrame(anim); k = Math.max(minK(), Math.min(maxK(), k)); x = Math.max(0, Math.min(SPAN - (W - G) / k, x));
    if (calm()) ms = 0;
    const k0 = TL.k, v = (W - G) / 2, c0 = TL.x + v / k0, c1 = x + v / k, s = performance.now();
    const go = now => {
      const p = ms ? Math.min(1, (now - s) / ms) : 1, e = 1 - (1 - p) ** 3; TL.k = k0 * (k / k0) ** e;
      const q = Math.abs(1 / k - 1 / k0) > 1e-9 ? (1 / TL.k - 1 / k0) / (1 / k - 1 / k0) : e; // keeps the target steady
      TL.x = c0 + (c1 - c0) * q - v / TL.k; clamp(); paint(); if (p < 1) anim = requestAnimationFrame(go);
    };
    if (ms) anim = requestAnimationFrame(go); else go(s);
  }
  const range = (a, b, m = .04) => { const u0 = toU(a), u1 = toU(b), w = u1 - u0; fly((W - G) / (w * (1 + 2 * m)), u0 - w * m); };
  const zoom = (f, px = (W + G) / 2) => { const u = TL.x + (px - G) / TL.k, k = Math.max(minK(), Math.min(maxK(), TL.k * f)); fly(k, u - (px - G) / k, 260); };
  const center = y => fly(Math.max(TL.k, minK() * 6), toU(y) - (W - G) / 2 / Math.max(TL.k, minK() * 6));

  // details
  const act = a => {
    const i = a.indexOf(':'), kind = a.slice(0, i), id = a.slice(i + 1); TL.sel = kind === 'pr' ? id : a; TL.year = null;
    if (kind === 'ev') eventPanel(HISTORY.find(e => e.id === id));
    else if (kind === 'book') bookPanel(+id);
    else if (kind === 'st') streamPanel(STREAMS[+id]);
    else if (kind === 'pr') { const p = pById(id); openPanel(`<h2>${esc(pTitle(p))}</h2>${pThumb(p)}<p>${esc(p.sum)}</p>${timesOf(p)}<a class="btn main" href="#/prophecy/${id}">Open the drawing, step by step</a>`); }
    else if (kind === 'list') { const [l, ids] = id.split(':'); openPanel(`<h2>${LAYERS[l]}</h2><p class="hint">These are close together. Zoom in to spread them out.</p><ul class="plain">${ids.split(',').map(x => { const a = l === 'books' ? 'book:' + x : 'ev:' + x, e = l === 'books' ? { title: BOOK_DATES[x][0], y: BOOK_DATES[x][1] } : HISTORY.find(h => h.id === x); return `<li><button class="rowb" data-act="${a}"><b>${esc(e.title)}</b><span>${fy(e.y ?? evYear(e))}</span></button></li>`; }).join('')}</ul>`); }
    draw();
  };
  const readYear = y => {
    TL.year = y; TL.sel = null; const span = Math.max(3, Math.min(60, 40 / TL.k * (toY(TL.x + 1) - toY(TL.x) || 1)));
    if (y > 2026) { openPanel(`<h2>Future</h2><p>God has not told us the day. This side of the chart has no dates and no scale.</p><a class="btn main" href="#/end">${t('endtimes')}</a>`); return draw(); }
    const st = STREAMS.filter(s => s[1] <= y && s[2] >= y), ev = HISTORY.map(e => ({ e, d: Math.abs(evYear(e) - y) })).sort((a, b) => a.d - b.d).slice(0, 6), bk = BOOK_DATES.map((b, i) => ({ b, i })).filter(o => Math.abs(o.b[1] - y) <= Math.max(15, span));
    openPanel(`<h2>${fy(y)}</h2><p class="hint">${fromCross(y)}</p><h3>At the same time</h3>${st.map(s => `<button class="chip" style="border-color:${s[4]}" data-act="st:${STREAMS.indexOf(s)}">${esc(s[3])}</button>`).join('') || '<p>No stream on the chart.</p>'}
      <h3>Nearest events</h3><ul class="plain">${ev.sort((a, b) => evYear(a.e) - evYear(b.e)).map(({ e }) => `<li><button class="rowb" data-act="ev:${e.id}"><b>${esc(e.title)}</b><span>${fy(evYear(e))}</span></button></li>`).join('')}</ul>
      ${bk.length ? `<h3>Bible books written near this time</h3>${bk.map(o => `<button class="chip" data-act="book:${o.i}">${esc(o.b[0])}</button>`).join('')}` : ''}`); draw();
  };
  $('#panel').onclick = e => { const a = e.target.closest('[data-act]'); if (a) { act(a.dataset.act); const m = a.dataset.act.match(/^(ev|book):(.+)/); if (m) center(m[1] === 'ev' ? evYear(HISTORY.find(h => h.id === m[2])) : BOOK_DATES[m[2]][1]); } };

  // pointer: drag, pinch, tap
  const pts = new Map(); let moved = 0, pinch = 0, downAct = null, lastTap = 0;
  stage.onpointerdown = e => {
    if (e.button) return; cancelAnimationFrame(anim); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { moved = 0; downAct = e.target.closest('[data-act],[data-era]'); } if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; }
  };
  stage.onpointermove = e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x;
    if (pts.size === 1) { moved += Math.abs(dx); if (moved > 5) { if (!stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId); TL.x -= dx / TL.k; clamp(); draw(); } }
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), px = (a.x + b.x) / 2 - stage.getBoundingClientRect().left, u = TL.x + (px - G) / TL.k; if (pinch) TL.k *= d / pinch; pinch = d; TL.k = Math.max(minK(), Math.min(maxK(), TL.k)); TL.x = u - (px - G) / TL.k; clamp(); draw(); }
  };
  stage.onpointerup = e => {
    if (!pts.delete(e.pointerId) || moved > 5) return;
    const px = e.clientX - stage.getBoundingClientRect().left;
    if (downAct?.dataset.era) return range(PHASES[downAct.dataset.era][1], PHASES[downAct.dataset.era][2]);
    if (downAct) return act(downAct.dataset.act);
    if (px < G) return; const now = Date.now(); if (now - lastTap < 320) { lastTap = 0; return zoom(2.2, px); } lastTap = now;
    readYear(Math.round(toY(TL.x + (px - G) / TL.k)));
  };
  stage.onpointercancel = e => pts.delete(e.pointerId);
  const wheel = e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); const px = e.clientX - stage.getBoundingClientRect().left, u = TL.x + (px - G) / TL.k; TL.k *= Math.exp(-e.deltaY * .0022); TL.k = Math.max(minK(), Math.min(maxK(), TL.k)); TL.x = u - (px - G) / TL.k; clamp(); draw(); } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); TL.x += (e.deltaX || e.deltaY) / TL.k; clamp(); draw(); } };
  stage.addEventListener('wheel', wheel, { passive: false });
  stage.onkeydown = e => {
    const a = e.target.closest('[data-act],[data-era]'), s = (W - G) / TL.k * .15;
    if ((e.key === 'Enter' || e.key === ' ') && a) { e.preventDefault(); a.dataset.era ? range(PHASES[a.dataset.era][1], PHASES[a.dataset.era][2]) : act(a.dataset.act); }
    else if (e.key === 'ArrowLeft') fly(TL.k, TL.x - s, 200); else if (e.key === 'ArrowRight') fly(TL.k, TL.x + s, 200);
    else if (e.key === '+' || e.key === '=') zoom(1.6); else if (e.key === '-') zoom(1 / 1.6); else if (e.key === '0') range(T0, T1, 0);
  };
  const miniGo = e => { const r = mini.getBoundingClientRect(); cancelAnimationFrame(anim); TL.x = (e.clientX - r.left) / r.width * SPAN - (W - G) / TL.k / 2; clamp(); draw(); };
  mini.onpointerdown = e => { mini.setPointerCapture(e.pointerId); if (TL.k <= minK() * 1.02) TL.k = minK() * 5; miniGo(e); }; mini.onpointermove = e => { if (e.buttons) miniGo(e); };
  $('#zi').onclick = () => zoom(1.8); $('#zo').onclick = () => zoom(1 / 1.8);
  $('#crumbs').onclick = e => { const g = e.target.dataset.go; if (g === 'all') range(T0, T1, 0); else if (g) range(PHASES[g][1], PHASES[g][2]); };
  $('#layb').onclick = e => { const l = $('#layers'); l.hidden = !l.hidden; e.target.setAttribute('aria-expanded', !l.hidden); };
  $('#layers').onchange = e => { e.target.checked ? off.delete(e.target.value) : off.add(e.target.value); store.set('be-off2', [...off]); lay = null; draw(); };
  const press = () => { $$('[data-scale]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.scale === TL.scale)); $$('[data-cross]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.cross === crossYear())); };
  $('.tools', el).onclick = e => {
    const d = e.target.dataset;
    if (d.scale && d.scale !== TL.scale) { const mid = toY(TL.x + (W - G) / TL.k / 2), z = TL.k / minK(); TL.scale = d.scale; TL.k = minK() * z; TL.x = toU(mid) - (W - G) / TL.k / 2; lay = null; clamp(); draw(); }
    if (d.cross) { store.set('be-cross', +d.cross); lay = null; draw(); } press();
  };
  press();
  const unsel = () => { TL.sel = null; TL.year = null; draw(); };
  document.addEventListener('panelclosed', unsel);
  const ro = new ResizeObserver(size); ro.observe(stage); ro.observe(rows); size();
  if (TL.goto) { const g = TL.goto; TL.goto = null; setTimeout(() => { act(g); const m = g.match(/^(ev|book):(.+)/); if (m) center(m[1] === 'ev' ? evYear(HISTORY.find(h => h.id === m[2])) : BOOK_DATES[m[2]][1]); }, 50); }
  return () => { ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(anim); document.removeEventListener('panelclosed', unsel); $('#panel').onclick = null; };
}
const timesOf = p => `<p class="meta">${t('given')}: ${p.given != null ? 'about ' + fy(astro(p.given)) : 'see steps'}${p.done != null ? ` · ${t('done')}${p.status === 'partly' ? ' in part' : ''}: ${fy(astro(p.done))}` : ''} · <span class="tag ${p.status}">${t(p.status)}</span></p>`;
function eventPanel(e) {
  const p = e.prophecy && pById(e.prophecy), y = evYear(e), span = e.end_year ? ` to ${fy(astro(e.end_year))}` : '';
  openPanel(`<h2>${esc(e.title)}</h2><p class="meta">${fy(y)}${span} · ${certain[e.certainty]} · ${fromCross(y)}${['cross', 'pentecost'].includes(e.id) ? ` · ${crossYear() === 33 ? 'AD 30 is the other main date' : 'AD 33 is the app’s main date'}` : ''}</p>
    ${p ? pThumb(p) : ''}<p>${esc(e.text)}</p>${e.refs ? `<h3>Read</h3>${refList(e.refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="3"></div>`).join('')}` : ''}
    ${e.place || e.people ? `<h3>People and places</h3>${[...e.people.split(','), ...e.place.split(',')].map(s => s.trim()).filter(Boolean).map(s => `<a class="chip" href="#/study/name/${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}` : ''}
    ${STORIES.filter(s => s.ev.includes(e.id)).map(s => `<a class="btn" href="#/study/story/${s.id}/${e.id}">Story: ${esc(s.t)}</a>`).join(' ')}
    <h3>Source</h3><p class="hint">${esc(e.source)}</p><button class="btn" data-near="${y}">What else was happening?</button>`);
  $('[data-near]').onclick = () => { const st = STREAMS.filter(s => s[1] <= y && s[2] >= y); $('[data-near]').outerHTML = `<h3>At the same time</h3>${st.map(s => `<button class="chip" style="border-color:${s[4]}" data-act="st:${STREAMS.indexOf(s)}">${esc(s[3])}</button>`).join('')}`; };
}
function bookPanel(i) {
  const [name, y, about] = BOOK_DATES[i], id = bookId(name), les = BOOKLESSONS[name] || BOOKLESSONS[name.replace('Psalms', 'Psalm')] || [];
  const same = BOOK_DATES.map((b, j) => ({ b, j })).filter(o => o.j !== i && Math.abs(o.b[1] - y) <= 5), pr = prophecyRefs.filter(x => x.refs.some(q => q.r.b === id)).map(x => x.p);
  openPanel(`<h2>${esc(bookName(id))}</h2><p class="meta">Written about ${fy(y)}. Scholars differ on many book dates.</p><p>${esc(about)}.</p>
    <div class="row"><a class="btn main" href="#/bible/${id}/1">${t('openBible')}</a>${i ? `<button class="btn" data-act="book:${i - 1}">← ${esc(BOOK_DATES[i - 1][0])}</button>` : ''}${i < 65 ? `<button class="btn" data-act="book:${i + 1}">${esc(BOOK_DATES[i + 1][0])} →</button>` : ''}</div>
    ${pr.length ? `<h3>${t('prophecy')}</h3>${pr.map(pChip).join('')}` : ''}${same.length ? `<h3>Written near the same time</h3>${same.map(o => `<button class="chip" data-act="book:${o.j}">${esc(o.b[0])}</button>`).join('')}` : ''}
    ${les.length ? `<h3>${t('lessons')}</h3>${les.map(([n, title, c]) => `<a class="chip" href="#/study/lesson/${n}">#${n} ${esc(title)} (${c} verses)</a>`).join('')}` : ''}`);
}
function streamPanel(s) {
  const I = STREAM_INFO[s[5]], p = I.pr && pById(I.pr);
  openPanel(`<h2>${esc(s[3])}</h2><p class="meta">${fy(s[1])} to ${s[2] > 2026 ? 'the future' : s[2] === 2026 ? 'today' : fy(s[2])}</p>${p ? pThumb(p) : ''}<p>${linkify(I.d)}</p><h3>Bible</h3><p>${linkify(I.b)}</p><h3>History</h3><p>${linkify(I.h)}</p><h3>Prophecy</h3><p>${linkify(I.p)}</p>`);
}
