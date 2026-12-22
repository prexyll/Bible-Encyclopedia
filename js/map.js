// The Bible map: one event at a time, with the old name and the name today. The coast is drawn by hand in data/places.js.
const mapPlace = s => PLACES[PLACE_SAME[s] || s];
const SURE = { sure: 'Known place', likely: 'Likely place', debated: 'Not certain', region: 'Wide area' };
const mapHistory = () => HISTORY.filter(e => mapPlace(e.place.split(',')[0].trim())).map(e => ({ e, y: evYear(e) })).sort((a, b) => a.y - b.y).map(({ e, y }) => ({ id: e.id, g: PHASES.findIndex(p => y < p[2]), get t() { return e.title; }, y: fy(y), r: e.refs, p: e.place.split(',').map(s => s.trim()).filter(mapPlace), j: false, x: e.text, src: e.source }));
// Straight-line distance in km between two places. Roads and sea ways were longer.
const kmOf = (a, b) => { const r = Math.PI / 180, h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const kmText = k => `${(k < 20 ? Math.max(1, Math.round(k)) : k < 1000 ? Math.round(k / 5) * 5 : Math.round(k / 10) * 10).toLocaleString('en')} km`;
const MAP_CAM = { x: 35, y: 0, k: 20 };
const mercY = lat => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
function viewMap(el, [tab, id], options = {}) {
  const mapPlace = s => options.places?.[s] || PLACES[PLACE_SAME[s] || s];
  const hist = tab === 'history', list = options.events || (hist ? mapHistory() : MAP_EVENTS.map((e, i) => ({ ...e, id: String(i + 1), t: ceb2(e) })));
  let cur = Math.max(0, list.findIndex(e => e.id === id)), W = 0, H = 0, raf = 0, anim = 0;
  let modern = true; try { modern = localStorage.getItem('be-map-modern') !== 'off'; } catch {}
  const head = e => options.title || (hist ? PHASES[e.g][0] : `${e.g + 1}. ${BSTORY[e.g].t}`);
  el.innerHTML = `<div class="mapp"><h1>${esc(options.title || ceb('Bible map'))}</h1>
    <div class="mtop">${options.back ? `<a class="btn" href="${esc(options.back)}">Back to lesson</a>` : `<div class="seg" role="group" aria-label="Which events"><a href="#/map" ${hist ? '' : 'aria-current="true"'}>${ceb('Genesis to Revelation')}</a><a href="#/map/history" ${hist ? 'aria-current="true"' : ''}>${ceb('All history')}</a></div>`}
      <select id="msel" aria-label="Choose an event">${[...new Set(list.map(e => e.g))].map(g => `<optgroup label="${esc(head(list.find(e => e.g === g)))}">${list.map((e, i) => e.g === g ? `<option value="${i}">${esc(e.t)} (${esc(e.y)})</option>` : '').join('')}</optgroup>`).join('')}</select><label class="mmod"><input type="checkbox" id="mmod" ${modern ? 'checked' : ''}> ${ceb('Modern names')}</label></div>
    <div class="mgrid"><div class="mbox"><svg id="msvg" role="img" aria-label="Map"></svg><div class="seg mzoom"><button id="mo" aria-label="Zoom out">−</button><button id="mi" aria-label="Zoom in">+</button></div></div>
      <section id="minfo" aria-live="polite"></section></div>
    <p class="hint">The map is a simple drawing made for this app. The coasts and rivers are approximate, but each place stands at its real latitude and longitude. Country names are today's common names. Some borders are disputed, so no borders are drawn.</p></div>`;
  const svg = $('#msvg', el), box = $('.mbox', el), info = $('#minfo', el), C = MAP_CAM;
  const curve = (p, shut) => { // a soft line through every point
    const q = p.map(([a, b]) => [a, mercY(b)]), n = q.length, at = i => shut ? q[(i + n) % n] : q[Math.max(0, Math.min(n - 1, i))], f = v => v.toFixed(3); let d = `M${f(q[0][0])},${f(q[0][1])}`;
    for (let i = 0; i < (shut ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), g = (u, v) => { const D = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, m = Math.min(D / 7, L / 3) / D; return [(v[0] - u[0]) * m, (v[1] - u[1]) * m]; }, s = g(a, c), t = g(b, e); d += `C${f(b[0] + s[0])},${f(b[1] + s[1])} ${f(c[0] - t[0])},${f(c[1] - t[1])} ${f(c[0])},${f(c[1])}`; }
    return d + (shut ? 'Z' : '');
  }, poly = p => curve(p, true);
  const base = `<path class="mland" d="${COAST.land.map(poly).join('')}"/><path class="mwater" d="${COAST.water.map(poly).join('')}"/>${COAST.rivers.map(r => `<path class="mriver${r.big ? ' big' : ''}" d="${curve(r.p)}"/>`).join('')}`;
  const X = lon => (lon - C.x) * C.k + W / 2, Y = lat => (mercY(lat) - C.y) * C.k + H / 2;
  svg.innerHTML = `<g id="mbase">${base}</g><g id="mtop"></g>`;
  const places = e => e.p.map(mapPlace).map((p, i) => ({ ...p, i }));
  function paint() {
    if (!W) return; const e = list[cur], P = places(e).map(p => ({ ...p, px: X(p.lon), py: Y(p.lat) })), o = [], boxes = [], legs = [];
    $('#mbase', svg).setAttribute('transform', `translate(${W / 2 - C.x * C.k} ${H / 2 - C.y * C.k}) scale(${C.k})`);
    const free = b => !boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const inside = b => b[0] > 2 && b[2] < W - 2 && b[1] > 2 && b[3] < H - 2;
    P.forEach(p => boxes.push([p.px - 11, p.py - 11, p.px + 11, p.py + 11])); boxes.push([W - 92, H - 50, W, H]);
    if (e.j) P.slice(1).forEach((b, i) => { const a = P[i], dx = b.px - a.px, dy = b.py - a.py, L = Math.hypot(dx, dy); if (L < 26) return; legs.push({ i, L, k: kmOf(a, b) }); const c = Math.min(30, L * .14), mx = (a.px + b.px) / 2 - dy / L * c, my = (a.py + b.py) / 2 + dx / L * c, t = 13 / L; Object.assign(legs.at(-1), { x: (a.px + b.px) / 4 + mx / 2, y: (a.py + b.py) / 4 + my / 2 }); o.push(`<path class="mway" ${L > 60 ? 'marker-end="url(#marr)"' : ''} d="M${a.px + dx * t},${a.py + dy * t} Q${mx},${my} ${b.px - dx * t * 1.15},${b.py - dy * t * 1.15}"/>`); });
    // Every place gets its name: beside the dot when there is room, else farther out with a short line back to it.
    const label = p => {
      const a = p.n, today = `${ceb('Today')}: ${p.now}`;
      for (const b of modern ? [today, ''] : ['']) {
        const w = Math.max(a.length * 8.5, b.length * 6.7) + 10, h = b ? 34 : 20;
        for (const d of [0, 22, 48, 80, 120]) {
          const s = d * .7;
          for (const [x, y] of [[p.px + 14 + d, p.py - h / 2], [p.px - 14 - d - w, p.py - h / 2], [p.px - w / 2, p.py - 14 - d - h], [p.px - w / 2, p.py + 14 + d], [p.px + 12 + s, p.py + 8 + s], [p.px + 12 + s, p.py - 8 - h - s], [p.px - 12 - s - w, p.py + 8 + s], [p.px - 12 - s - w, p.py - 8 - h - s]]) {
            const q = [x, y, x + w, y + h]; if (!free(q) || !inside(q)) continue; boxes.push(q);
            const line = d ? `<line class="mlead" x1="${p.px}" y1="${p.py}" x2="${Math.max(x, Math.min(x + w, p.px))}" y2="${Math.max(y, Math.min(y + h, p.py))}"/>` : '';
            return `<g class="mlab">${line}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${x + 5}" y="${y + 14}" class="mo">${esc(a)}</text>${b ? `<text x="${x + 5}" y="${y + 29}" class="mn">${esc(b)}</text>` : ''}</g>`;
          }
        }
      } return '';
    };
    const num = P.length > 1, marks = P.map(p => `<g class="mdot ${p.sure}" data-p="${p.i}">${p.sure === 'debated' || p.sure === 'region' ? `<circle class="ring" cx="${p.px}" cy="${p.py}" r="${Math.max(17, Math.min(60, C.k * (p.sure === 'region' ? 1.2 : .25)))}"/>` : ''}<circle cx="${p.px}" cy="${p.py}" r="${num ? 10 : 8}"/>${num ? `<text x="${p.px}" y="${p.py + 4.5}" text-anchor="middle">${p.i + 1}</text>` : ''}</g>`);
    const near = p => P.filter(q => Math.hypot(q.px - p.px, q.py - p.py) < 110).length, labs = P.filter((p, i) => P.findIndex(q => q.n === p.n) === i).sort((a, b) => near(b) - near(a)).map(label), far = [], kms = legs.filter(g => g.L > 60).map(g => { const s = kmText(g.k), w = s.length * 7.2 + 8, q = [g.x - w / 2, g.y - 9, g.x + w / 2, g.y + 9]; if (!inside(q) || !free(q)) return ''; boxes.push(q); return `<g class="mkm"><rect x="${q[0]}" y="${q[1]}" width="${w}" height="18" rx="9"/><text x="${g.x}" y="${g.y + 4.5}" text-anchor="middle">${s}</text></g>`; });
    const small = (n, lon, lat, cls, f) => { const w = n.length * f, x = X(lon) - w / 2, y = Y(lat) - 8, q = [x, y, x + w, y + 14]; if (inside(q) && free(q)) { boxes.push(q); far.push(`<text x="${x + w / 2}" y="${y + 11}" text-anchor="middle" class="${cls}">${esc(n)}</text>`); } };
    COAST.seas.forEach(([n, lon, lat, a, b]) => C.k >= a && C.k <= b && small(n, lon, lat, 'msea', 7.2)); if (C.k > 3) COAST.lands.forEach(([n, lon, lat]) => small(n, lon, lat, 'mctry', 7.6));
    if (C.k > 14) COAST.rivers.forEach(r => { const m = r.p[Math.floor(r.p.length * .6)]; if (r.n) small(r.n, m[0], m[1], 'msea', 7.2); });
    $('#mtop', svg).innerHTML = `<defs><marker id="marr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10Z" fill="#8e2f2a"/></marker></defs>${far.join('')}${o.join('')}${kms.join('')}${marks.join('')}${labs.join('')}`;
  }
  const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  const holy = p => p.lon > 34 && p.lon < 36.2 && p.lat > 29.4 && p.lat < 33.8;
  const goal = e => {
    const P = places(e); if (!P.length) return { x: 20, y: mercY(25), k: Math.max(W / 330, 1.2) };
    const xs = P.map(p => p.lon), ys = P.map(p => mercY(p.lat)), min = P.every(holy) ? 2.1 : P.some(p => p.sure === 'region') ? 26 : 9, w = Math.max(min, Math.max(...xs) - Math.min(...xs)), h = Math.max(min * .7, Math.max(...ys) - Math.min(...ys)), m = Math.min(W * .2, 130);
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, k: Math.min((W - 2 * m) / w, (H - Math.min(110, H * .34)) / h) };
  };
  function fly(g, ms = 700) {
    cancelAnimationFrame(anim); g.k = Math.max(1, Math.min(900, g.k)); const a = { ...C }, s = performance.now(); if (calm()) ms = 0;
    const go = now => { const p = ms ? Math.min(1, (now - s) / ms) : 1, f = 1 - (1 - p) ** 3; C.k = a.k * (g.k / a.k) ** f; const q = Math.abs(1 / g.k - 1 / a.k) > 1e-9 ? (1 / C.k - 1 / a.k) / (1 / g.k - 1 / a.k) : f; C.x = a.x + (g.x - a.x) * q; C.y = a.y + (g.y - a.y) * q; paint(); if (p < 1 && el.isConnected) anim = requestAnimationFrame(go); };
    if (ms) anim = requestAnimationFrame(go); else go(s);
  }
  function show(i, ms) {
    cur = i; const e = list[i], P = places(e), legs = e.j ? P.slice(1).map((b, n) => kmOf(P[n], b)) : []; $('#msel', el).value = i;
    if (!options.events) history.replaceState(null, '', `#/map/${hist ? 'history' : 'bible'}/${e.id}`);
    info.innerHTML = `<div class="row between"><button class="btn" data-go="${i - 1}" ${i ? '' : 'disabled'}>‹ ${t('prev')}</button><span class="hint">${i + 1} / ${list.length}</span><button class="btn main" data-go="${i + 1}" ${i < list.length - 1 ? '' : 'disabled'}>${t('next')} ›</button></div>
      <p class="meta">${esc(head(e))}</p><h2>${esc(e.t)}</h2><p class="my">${esc(e.y)}</p><p>${linkify(e.x)}</p>
      ${P.length ? `<ol class="mpl">${P.map(p => `<li>${p.i && legs.length ? `<p class="leg">↓ ${ceb('about')} ${kmText(legs[p.i - 1])}</p>` : ''}<button data-p="${p.i}"><b>${esc(p.n)}</b><span><i>${ceb('Today')}:</i> ${esc([p.now, p.near, p.land !== 'region' && p.land !== p.now && p.land].filter(Boolean).join(', '))}</span><em class="${p.sure}">${SURE[p.sure]}</em></button></li>`).join('')}</ol>${legs.length ? `<p class="mtot"><b>${ceb('Whole journey')}: ${ceb('about')} ${kmText(legs.reduce((a, b) => a + b, 0))}</b><br><span class="hint">Measured in a straight line from place to place. The real way by road or sea was longer.${P.some(p => p.sure === 'debated') ? ' One place or more is not certain, so the km is not certain.' : ''}</span></p>` : ''}` : ''}
      ${e.r ? `<p>${refLinks(e.r)}</p>` : ''}${e.src ? `<p class="hint">Source: ${esc(e.src)}</p>` : ''}`;
    fly(goal(e), ms);
  }
  el.onclick = ev => { const g = ev.target.closest('[data-go]'), p = ev.target.closest('[data-p]'); if (g && !g.disabled) { show(+g.dataset.go); } else if (p && moved < 6) { const q = places(list[cur])[p.dataset.p]; fly({ x: q.lon, y: mercY(q.lat), k: holy(q) ? 330 : q.sure === 'region' ? 18 : 60 }); } };
  $('#msel', el).onchange = ev => show(+ev.target.value);
  $('#mmod', el).onchange = ev => { modern = ev.target.checked; try { localStorage.setItem('be-map-modern', modern ? 'on' : 'off'); } catch {} paint(); };
  const zoom = f => fly({ x: C.x, y: C.y, k: C.k * f }, 250); $('#mi', el).onclick = () => zoom(1.7); $('#mo', el).onclick = () => zoom(1 / 1.7);
  const ptr = new Map(); let moved = 0, dist = 0;
  svg.onpointerdown = ev => { cancelAnimationFrame(anim); ptr.set(ev.pointerId, ev); if (ptr.size === 1) moved = 0; else { const [a, b] = [...ptr.values()]; dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } };
  svg.onpointermove = ev => {
    const o = ptr.get(ev.pointerId); if (!o) return; const dx = ev.clientX - o.clientX, dy = ev.clientY - o.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) try { svg.setPointerCapture(ev.pointerId); } catch {}
    ptr.set(ev.pointerId, ev); C.x -= dx / C.k / ptr.size; C.y -= dy / C.k / ptr.size;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); C.k = Math.max(1, Math.min(900, C.k * d / (dist || d))); dist = d; } draw();
  };
  svg.onpointerup = svg.onpointercancel = ev => ptr.delete(ev.pointerId);
  const ro = new ResizeObserver(() => { const first = !W, w = box.clientWidth, h = box.clientHeight; if (w === W && h === H) return; W = w; H = h; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); if (first) show(cur, 0); else fly(goal(list[cur]), 0); });
  ro.observe(box);
  // Session-only camera adapter. Normal map rendering and interaction stay unchanged.
  const releaseTeaching = typeof Teaching !== 'undefined' && teachingDesktopAvailable() ? Teaching.registerStateAdapter('map', {
    capture: () => ({cur,camera:{...C},hash:options.hash || `#/map/${hist ? 'history' : 'bible'}/${list[cur].id}`}),
    restore: state => { show(state.cur,0); fly(state.camera,0); }
  }) : () => {};
  return () => { releaseTeaching(); ro.disconnect(); cancelAnimationFrame(anim); el.onclick = null; };
}
const ceb2 = e => LANG === 'ceb' ? e.c : e.t;
