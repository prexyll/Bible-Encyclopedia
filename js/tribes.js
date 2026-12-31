// The Division of the Promised Land, #/map/tribes: the twelve tribes of Joshua 13–21 on the app's own land, rivers and
// heights (data/atlas.js). One drawing serves the screen, Print Studio and the slides. Words and points: data/tribes.js.
const Tribes = (() => {
  const T = x => x[{ en: 0, tl: 1, ceb: 2 }[LANG] || 0], W_ = k => T(TRIBES.words[k]);
  const merc = lat => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
  const pts = names => names.split(' ').map(n => TRIBES.at[n]);
  const d = (names, close) => 'M' + pts(names).map(([lon, lat]) => `${Math.round(lon * 1000)} ${Math.round(merc(lat) * 1000)}`).join('L') + (close ? 'Z' : '');
  const area = id => TRIBES.areas.find(a => a[0] === id), idOfArea = a => a[4] || a[0];
  const name = id => T(TRIBES.tribes[id][0]);
  const BOX = [34.1, 30.5, 36.75, 33.7]; // west, south, east, north of the whole map
  // The view that shows all of it in W × H pixels: k pixels per degree, and the middle.
  const fit = (W, H) => { const [w, s, e, n] = BOX; return { x: (w + e) / 2, y: (merc(s) + merc(n)) / 2, k: Math.min(W / (e - w), H / (merc(s) - merc(n))) }; };
  let copies = 0; // each drawing needs its own names for the clip and the stripes

  function svg(W, H, { view = fit(W, H), later = true, pick = '', sea = 'rgb(143,186,198)', paper = false } = {}) {
    const uid = 'tr' + ++copies, { k } = view, X = lon => (lon - view.x) * k + W / 2, Y = lat => (merc(lat) - view.y) * k + H / 2;
    const s = k / 1000, land = `<path d="${ATLAS.land}"`, line = 'vector-effect="non-scaling-stroke"';
    const fill = a => { const t = idOfArea(a), color = a[1], on = !pick || pick === t;
      return t === 'simeon'
        ? `<path data-tribe="simeon" d="${d(a[3], true)}" fill="url(#${uid}s)" fill-opacity="${on ? 1 : .35}" stroke="rgb(110,70,30)" stroke-width="${pick === t ? 3 : 1.4}" stroke-dasharray="3 3" ${line}/>`
        : `<path data-tribe="${t}" d="${d(a[3], true)}" fill="rgb(${color})" fill-opacity="${on ? .92 : .4}"/>`; };
    const lines = Object.entries(TRIBES.lines).map(([kind, list]) => list.map(l => `<path d="${d(l)}" fill="none" stroke="rgb(84,58,34)" stroke-width="${kind === 'r' ? 1.5 : 1.3}" stroke-dasharray="${kind === 'r' ? '7 4' : '1.5 4'}" stroke-linecap="round" ${line}/>`).join('')).join('');
    const picked = pick ? TRIBES.areas.filter(a => idOfArea(a) === pick).map(a => `<path d="${d(a[3], true)}" fill="none" stroke="rgb(92,22,18)" stroke-width="3" ${line}/>`).join('') : '';
    const hills = typeof ATLAS_HOLY === 'undefined' ? '' : ATLAS_HOLY.holy.map(h => `<path d="${h}" fill="rgb(116,86,44)" fill-opacity=".14" fill-rule="evenodd"/>`).join('') + `<path d="${ATLAS_HOLY.rift}" fill="rgb(96,112,56)" fill-opacity=".2" fill-rule="evenodd"/>`;
    const dan2 = later ? `<path data-tribe="dan" d="${d(TRIBES.dan2.outline, true)}" fill="url(#${uid}d)" stroke="rgb(58,44,110)" stroke-width="1.6" stroke-dasharray="4 3" ${line}/>` : '';
    const base = `<g transform="translate(${W / 2 - view.x * k} ${H / 2 - view.y * k}) scale(${s})">
      <defs><clipPath id="${uid}c">${land} clip-rule="evenodd"/></clipPath></defs>
      ${land} fill="none" stroke="rgb(234,246,246)" stroke-opacity=".5" stroke-width="7" ${line}/>${land} fill="rgb(230,217,178)" fill-rule="evenodd" stroke="rgb(125,108,69)" stroke-width="1" ${line}/>
      <g clip-path="url(#${uid}c)">${TRIBES.areas.map(fill).join('')}${hills}${lines}${dan2}${picked}</g>
      ${Object.values(ATLAS.rivers).map(r => `<path d="${r}" fill="none" stroke="rgb(52,112,142)" stroke-width="1.8" stroke-linecap="round" ${line}/>`).join('')}
      <path d="${ATLAS.lakes}" fill="${sea}" fill-rule="evenodd" stroke="rgb(63,114,136)" stroke-width=".9" ${line}/></g>`;

    // Names, most needed first. A name that would cover another one, or leave the picture, is left out (zoom in for it).
    const boxes = [], out = [], size = Math.max(11, Math.min(17, k * .075)), small = size - 1.5;
    const free = b => b[0] >= 1 && b[1] >= 1 && b[2] <= W - 1 && b[3] <= H - 1 && !boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const esc_ = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const write = (text, x, y, fs, style, tries, tip) => {
      const w = text.length * fs * (text === text.toUpperCase() ? .68 : .58) + 4, h = fs * 1.35 + 1;
      for (const [dx, dy] of tries(w, h)) {
        const b = [x + dx - w / 2, y + dy - h / 2, x + dx + w / 2, y + dy + h / 2];
        if (!free(b)) continue;
        boxes.push(b);
        const lead = Math.hypot(dx, dy) > h * 2.2 ? `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="rgb(84,58,34)" stroke-width="1"/>` : '';
        out.push(`${lead}<text x="${(x + dx).toFixed(1)}" y="${(y + dy + fs * .35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" ${style} paint-order="stroke" stroke="rgb(251,243,218)" stroke-width="3" stroke-linejoin="round"${tip ? ` data-tribe="${tip}"` : ''}>${esc_(text)}</text>`);
        return true;
      }
      return false;
    };
    const near = (w, h) => [[0, 0], [0, -h], [0, h], [-w * .35, 0], [w * .35, 0], [0, -2 * h], [0, 2 * h], [-w * .5, -h], [w * .5, h], [w * .5, -h], [-w * .5, h], [w * .5 + 24, 0], [-w * .5 - 24, 0], [0, 3 * h], [0, -3 * h], [w * .5 + 34, 2 * h], [-w * .5 - 34, -2 * h], [w * .5 + 40, -3 * h], [-w * .5 - 40, 3 * h]];
    const bold = 'fill="rgb(43,26,12)" font-weight="700"';
    for (const a of TRIBES.areas) write(name(idOfArea(a)).toUpperCase(), X(a[2][0]), Y(a[2][1]), size, bold, near, idOfArea(a));
    if (later) write(W_('danLater'), X(TRIBES.dan2.label[0]), Y(TRIBES.dan2.label[1]), small, 'fill="rgb(52,36,104)" font-weight="700"', near, 'dan');
    const beside_ = (w, h) => [...near(w, h), [-w / 2 - 14, 0], [w / 2 + 14, 0], [-w / 2 - 60, 0], [w / 2 + 60, 0], [-w / 2 - 14, -2 * h], [-w / 2 - 14, 2 * h]];
    // Where the whole name of a water has no room (a narrow phone), its name without the part in brackets is written.
    for (const [[lon, lat], words] of TRIBES.seas) [T(words), T(words).split(' (')[0]].some(n => write(n, X(lon), Y(lat), small, 'fill="rgb(18,58,77)" font-style="italic"', beside_));
    const beside = (w, h) => [[w / 2 + 6, 0], [-w / 2 - 6, 0], [0, -h / 2 - 6], [0, h / 2 + 6], [w / 2 + 6, -h], [-w / 2 - 6, -h], [w / 2 + 6, h], [-w / 2 - 6, h]];
    const cities = TRIBES.cities.filter(c => c[4] === 1 || k > (c[4] === 2 ? 110 : 190)).sort((a, b) => a[4] - b[4]);
    const dots = TRIBES.cities.map(([, lon, lat, refuge]) => { const x = X(lon), y = Y(lat); boxes.push([x - 3, y - 3, x + 3, y + 3]);
      return refuge ? `<path d="M${x} ${y - 6}l1.8 4.2 4.5 .4-3.4 3 1 4.4-3.9-2.4-3.9 2.4 1-4.4-3.4-3 4.5-.4z" fill="rgb(142,47,42)" stroke="rgb(251,243,218)" stroke-width=".8"/>` : `<circle cx="${x}" cy="${y}" r="3" fill="rgb(43,32,20)" stroke="rgb(251,243,218)" stroke-width="1"/>`; }).join('');
    for (const [n, lon, lat] of cities) write(n, X(lon), Y(lat), small, 'fill="rgb(43,32,20)"', beside);
    const hill = TRIBES.mountains.filter(m => m[3] === 1 || k > (m[3] === 2 ? 130 : 230)).map(([words, lon, lat]) => {
      const x = X(lon), y = Y(lat); write(T(words), x, y, small - .5, 'fill="rgb(92,74,40)" font-style="italic"', beside);
      return `<path d="M${x - 5} ${y + 4}l5-8 5 8z" fill="rgb(107,86,48)"/>`; }).join('');
    for (const [[lon, lat], words] of TRIBES.nations) write(T(words), X(lon), Y(lat), small, 'fill="rgb(110,63,34)" font-weight="700" letter-spacing=".04em"', near);
    const arrow = later ? `<path d="M${X(TRIBES.dan2.from[0])} ${Y(TRIBES.dan2.from[1])}Q${X(34.82)} ${Y(32.9)} ${X(35.53)} ${Y(33.22)}" fill="none" stroke="rgb(58,44,110)" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#${uid}a)"/>` : '';
    const defs = `<defs><pattern id="${uid}s" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="rgb(222,178,132)"/><rect width="3" height="7" fill="rgb(176,128,80)"/></pattern>
      <pattern id="${uid}d" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="rgb(181,166,218)"/><rect width="2" height="6" fill="rgb(120,100,170)"/></pattern>
      <marker id="${uid}a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10Z" fill="rgb(58,44,110)"/></marker></defs>`;
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="FOT Sans, Arial, sans-serif"${paper ? ` width="${W}" height="${H}"` : ''}>${defs}<rect width="${W}" height="${H}" fill="${sea}"/>${base}${arrow}${dots}${hill}${out.join('')}</svg>`;
  }

  // What Print Studio puts on paper.
  function sheet() {
    const say = (text, cls = '') => ({ tag: 'p', cls, text, split: true });
    return { title: W_('title'), svg: svg(1000, 1250), x: 0, y: 0, w: 1000, h: 1250, words: [
      say(`${W_('keyR')}: - - - · ${W_('keyU')}: · · · · · ★ ${W_('keyC')}`), say(W_('note')),
      { tag: 'h2', cls: 'lb', text: W_('allot'), keep: true }, say(Object.keys(TRIBES.tribes).map(id => `${name(id)}: ${TRIBES.tribes[id][1]}`).join(' · ')),
      { tag: 'h2', cls: 'lb', text: W_('levi'), keep: true }, say(W_('leviText')), { tag: 'h2', cls: 'lb', text: W_('joseph'), keep: true }, say(W_('josephText'))] };
  }

  const css = `.tmap.page{max-width:1180px}.tmap .tbar{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:8px 0}.tmap select,.tmap .tbar .btn{min-height:44px}
    .tmap .tbar label{display:flex;gap:8px;align-items:center;min-height:44px}
    .tmap .tbox{position:relative;height:max(520px,min(88vh,1000px));border:1px solid var(--line);border-radius:10px;overflow:hidden;touch-action:none;background:var(--map-sea,#8fbac6)}
    .tmap .tbox svg{display:block;width:100%;height:100%;cursor:grab;user-select:none}.tmap [data-tribe]{cursor:pointer}
    .tmap .tzoom{position:absolute;right:8px;bottom:8px;display:flex;gap:6px}.tmap .tzoom button{min-width:44px;min-height:44px;font-size:1.2rem;border-radius:8px;border:1px solid #6b5a35;background:#fbf3da;color:#2b2014}
    .tmap .tbox.tfull{position:fixed;inset:0;z-index:90;height:auto;border-radius:0}
    .tmap .tgrid{display:grid;gap:12px;grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);align-items:start}@media(max-width:760px){.tmap .tgrid{grid-template-columns:1fr}.tmap .tbox{height:70vh}}
    .tmap .tinfo{border:1px solid var(--line);border-radius:10px;padding:4px 14px 12px}.tmap .tinfo h3{font-size:.95rem;margin:12px 0 2px}.tmap .tinfo p{margin:4px 0}
    .tmap .tkey{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:.9rem;color:var(--mut);margin:8px 0}.tmap .tkey i{display:inline-block;width:26px;margin-right:6px;vertical-align:middle;border-top:2px dashed currentColor}
    .tmap .tkey i.u{border-top-style:dotted}.tmap .tkey i.s,.tmap .tkey i.d{height:12px;border:0;background:repeating-linear-gradient(45deg,#deb284 0 3px,#b08050 3px 6px)}.tmap .tkey i.d{background:repeating-linear-gradient(-45deg,#b5a6da 0 3px,#7864aa 3px 5px)}
    .tmap details{border:1px solid var(--line);border-radius:10px;padding:2px 14px;margin:10px 0}.tmap summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}`;

  function page(el, asked) {
    loadStyleText();
    let pick = Object.hasOwn(TRIBES.tribes, asked) ? asked : '', later = true, view = null, W = 0, H = 0;
    el.innerHTML = `<div class="tmap page"><p><a href="#/map">← ${esc(ceb('Bible map'))}</a></p><h1>${esc(W_('title'))}</h1><p class="hint">${esc(W_('part'))} · ${esc(W_('hint'))}</p>
      <div class="tbar"><select id="tsel" aria-label="${esc(W_('choose'))}"><option value="">${esc(W_('choose'))}</option>${Object.keys(TRIBES.tribes).map(id => `<option value="${id}">${esc(name(id))}</option>`).join('')}</select>
        <label><input type="checkbox" id="tlater" checked> ${esc(W_('later'))}</label><a class="btn" href="#/print/charts/tribes:map">⎙ ${esc(W_('print'))}</a></div>
      <div class="tgrid"><div class="tbox"><div id="tsvg" role="img" aria-label="${esc(W_('title'))}" style="height:100%"></div>
        <div class="tzoom"><button type="button" id="tfull" aria-label="${esc(W_('full'))}" aria-pressed="false">⛶</button><button type="button" id="mo" aria-label="${esc(W_('zoomOut'))}">−</button><button type="button" id="mi" aria-label="${esc(W_('zoomIn'))}">+</button><button type="button" id="tall" aria-label="${esc(W_('whole'))}">↺</button></div></div>
        <section class="tinfo" aria-live="polite"></section></div>
      <p class="tkey"><span><i></i>${esc(W_('keyR'))}</span><span><i class="u"></i>${esc(W_('keyU'))}</span><span><i class="s"></i>${esc(W_('keyS'))}</span><span><i class="d"></i>${esc(W_('keyD'))}</span><span>★ ${esc(W_('keyC'))}</span></p>
      <p class="hint">${esc(W_('note'))}</p>
      <details><summary>${esc(W_('levi'))}</summary><p>${linkify(W_('leviText'))}</p></details>
      <details><summary>${esc(W_('joseph'))}</summary><p>${linkify(W_('josephText'))}</p></details>
      <p class="hint">${esc(W_('source'))}</p></div>`;
    const box = $('.tbox', el), holder = $('#tsvg', el), info = $('.tinfo', el), select = $('#tsel', el);
    const draw = () => { if (!W) return; holder.innerHTML = svg(W, H, { view, later, pick, sea: getComputedStyle(box).backgroundColor }); };
    const about = () => {
      select.value = pick;
      const more = `<h3>${esc(W_('see'))}</h3><p>${TRIBES.more.map(([to, words]) => `<a class="btn" href="#/${to}">${esc(T(words))}</a>`).join(' ')}</p>`;
      if (!pick) { info.innerHTML = `<h2>${esc(W_('short'))}</h2><p>${linkify('Joshua 13:7; Joshua 14:1-5; Joshua 18:1-10; Joshua 19:51')}</p><h3>${esc(W_('lines'))}</h3><p>${esc(W_('note'))}</p>${more}`; return; }
      const [, ref, words, towns, levite] = TRIBES.tribes[pick];
      info.innerHTML = `<h2>${esc(name(pick))}</h2><h3>${esc(W_('allot'))}</h3><p>${refLinks(ref)}</p><p>${linkify(T(words))}</p><h3>${esc(W_('towns'))}</h3><p>${esc(towns)}</p><h3>${esc(W_('levite'))}</h3><p>${linkify(levite)}</p>${typeof Atlas === 'undefined' ? '' : Atlas.lessons({ r: ref })}${more}`;
    };
    const choose = id => { pick = id; history.replaceState(null, '', '#/map/tribes' + (id ? '/' + id : '')); renamed(); about(); draw(); };
    const zoom = (by, px = W / 2, py = H / 2) => {
      const whole = fit(W, H), k = Math.max(whole.k * .8, Math.min(whole.k * 8, view.k * by)), lon = view.x + (px - W / 2) / view.k, y = view.y + (py - H / 2) / view.k;
      view = { k, x: lon - (px - W / 2) / k, y: y - (py - H / 2) / k }; draw();
    };
    const full = on => { box.classList.toggle('tfull', on); $('#tfull', el).setAttribute('aria-pressed', on); };
    select.onchange = () => choose(select.value);
    $('#tlater', el).onchange = e => { later = e.target.checked; draw(); };
    $('#mi', el).onclick = () => zoom(1.4); $('#mo', el).onclick = () => zoom(1 / 1.4); $('#tall', el).onclick = () => { view = fit(W, H); draw(); };
    $('#tfull', el).onclick = () => full(!box.classList.contains('tfull'));
    // One finger or the mouse moves the map, two fingers zoom it; a touch that did not move chooses the tribe.
    const down = new Map(); let moved = 0, started = null, frame = 0;
    const later_ = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    const at = e => { const r = holder.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    holder.onpointerdown = e => { if (!down.size) { moved = 0; started = e.target.closest?.('[data-tribe]')?.dataset.tribe || ''; } down.set(e.pointerId, at(e)); try { holder.setPointerCapture(e.pointerId); } catch {} };
    holder.onpointermove = e => {
      const was = down.get(e.pointerId); if (!was) return;
      const now = at(e), other = [...down].find(([id]) => id !== e.pointerId)?.[1];
      moved += Math.hypot(now[0] - was[0], now[1] - was[1]); down.set(e.pointerId, now);
      if (other) { const a = Math.hypot(was[0] - other[0], was[1] - other[1]); if (a > 10) zoom(Math.hypot(now[0] - other[0], now[1] - other[1]) / a, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2); return; }
      if (moved < 6) return;
      view = { ...view, x: view.x - (now[0] - was[0]) / view.k, y: view.y - (now[1] - was[1]) / view.k }; later_();
    };
    holder.onpointerup = e => { const last = down.size === 1; down.delete(e.pointerId); if (last && moved < 6 && started) choose(started); };
    holder.onpointercancel = e => down.delete(e.pointerId);
    const key = e => { if (e.key === 'Escape') full(false); };
    addEventListener('keydown', key);
    const sized = new ResizeObserver(() => {
      const w = holder.clientWidth, h = holder.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      // A turned phone or full screen keeps the place and the closeness the reader had chosen.
      const close = view ? view.k / fit(W, H).k : 1; W = w; H = h; const whole = fit(W, H); view = view && close !== 1 ? { ...view, k: whole.k * close } : whole; draw();
    });
    sized.observe(holder); about();
    return () => { removeEventListener('keydown', key); sized.disconnect(); cancelAnimationFrame(frame); };
  }
  let styled = false;
  function loadStyleText() { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = css; document.head.append(s); }

  return Object.freeze({ page, svg, sheet, title: () => W_('title') });
})();
