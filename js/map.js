// The Bible map: one event at a time, with the old name and the name today. js/atlas.js draws the land.
const mapPlace = s => PLACES[PLACE_SAME[s] || s];
const SURE = { sure: 'Known place', likely: 'Likely place', debated: 'Uncertain', region: 'Wide area' };
const mapHistory = () => HISTORY.filter(e => mapPlace(e.place.split(',')[0].trim())).map(e => ({ e, y: evYear(e) })).sort((a, b) => a.y - b.y).map(({ e, y }) => ({ id: e.id, g: PHASES.findIndex(p => y < p[2]), get t() { return e.title; }, y: fy(y), r: e.refs, p: e.place.split(',').map(s => s.trim()).filter(mapPlace), j: false, x: e.text, src: e.source }));
// Straight-line distance in km between two places. Roads and sea ways were longer.
const kmOf = (a, b) => { const r = Math.PI / 180, h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const kmText = k => `${(k < 20 ? Math.max(1, Math.round(k)) : k < 1000 ? Math.round(k / 5) * 5 : Math.round(k / 10) * 10).toLocaleString('en')} km`;
const MAP_CAM = { x: 35, y: 0, k: 20 };
const doubt = p => p.sure === 'debated' || p.sure === 'region';
const latOf = y => Math.atan(Math.sinh(-y * Math.PI / 180)) * 180 / Math.PI;
const mercY = lat => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
function viewMap(el, [tab, id], options = {}) {
  if (tab === 'tribes') return Tribes.page(el, id); // Joshua 13–21 (js/tribes.js)
  const mapPlace = s => options.places?.[s] || PLACES[PLACE_SAME[s] || s];
  // The atlas adds the study events, corrections and the 40-year journey. Without it, the plain events still work.
  const hist = tab === 'history', wild = tab === 'wilderness' && typeof MAP_WILD !== 'undefined' && typeof Atlas !== 'undefined';
  const list = options.events || (hist ? mapHistory() : wild ? Atlas.wild() : typeof Atlas !== 'undefined' ? Atlas.list() : MAP_EVENTS.map((e, i) => ({ ...e, id: String(i + 1), t: ceb2(e) })));
  let cur = Math.max(0, list.findIndex(e => e.id === id)), W = 0, H = 0, raf = 0, anim = 0;
  let modern = true; try { modern = localStorage.getItem('be-map-modern') !== 'off'; } catch {}
  const head = e => options.title || (hist ? PHASES[e.g][0] : wild ? 'The 40-year wilderness journey' : `${e.g + 1}. ${BSTORY[e.g].t}`);
  const base = hist ? 'history' : wild ? 'wilderness' : 'bible';
  el.innerHTML = `<div class="mapp"><h1>${esc(options.title || ceb('Bible map'))}</h1>
    <div class="mtop">${options.back ? LessonView.crumb(options.back, 'lesson') : `<div class="seg" role="group" aria-label="Which events"><a href="#/map" ${hist || wild ? '' : 'aria-current="true"'}>${ceb('Genesis to Revelation')}</a><a href="#/map/wilderness" ${wild ? 'aria-current="true"' : ''}>${ceb('40-year journey')}</a><a href="#/map/history" ${hist ? 'aria-current="true"' : ''}>${ceb('All history')}</a><a href="#/map/tribes">${{ tl: '12 lipi', ceb: '12 ka banay' }[LANG] || '12 tribes'}</a></div>`}
      <select id="msel" aria-label="Choose an event">${[...new Set(list.map(e => e.g))].map(g => `<optgroup label="${esc(head(list.find(e => e.g === g)))}">${list.map((e, i) => e.g === g ? `<option value="${i}">${esc(e.t)} (${esc(e.y)})</option>` : '').join('')}</optgroup>`).join('')}</select><label class="mmod"><input type="checkbox" id="mmod" ${modern ? 'checked' : ''}> ${ceb('Modern names')}</label></div>
    <div class="mgrid"><div class="mbox"><svg id="msvg" role="img" aria-label="Map"></svg><div class="seg mzoom"><button id="mo" aria-label="Zoom out">−</button><button id="mi" aria-label="Zoom in">+</button></div></div>
      <section id="minfo" aria-live="polite"></section></div>
    <p class="hint">Coasts, rivers and heights are from Natural Earth and public elevation data; place checks use OpenBible.info (CC-BY). Today's shores and rivers differ from Bible times. No borders are drawn.</p></div>`;
  const svg = $('#msvg', el), box = $('.mbox', el), info = $('#minfo', el), C = MAP_CAM;
  const X = lon => (lon - C.x) * C.k + W / 2, Y = lat => (mercY(lat) - C.y) * C.k + H / 2;
  svg.innerHTML = `<g id="mbase"></g><g id="mtop"></g>`;
  const atlas = () => typeof Atlas !== 'undefined';
  // The map route loads the drawing before this page is built; other pages that show a map load it here.
  const drawLand = () => { $('#mbase', svg).innerHTML = Atlas.base(); Atlas.extras(el, box); };
  if (atlas()) drawLand(); else loadLater(['atlas']).then(() => { if (!el.isConnected) return; drawLand(); if (W) show(cur, 0); }).catch(() => { info.insertAdjacentHTML('afterbegin', '<p class="hint">The map drawing could not be loaded.</p>'); });
  const places = e => e.p.map(mapPlace).map((p, i) => ({ ...p, i }));
  function paint() {
    if (!W) return; const e = list[cur], P = places(e).map(p => ({ ...p, px: X(p.lon), py: Y(p.lat) })), o = [], boxes = [], legs = [];
    const over = atlas() ? Atlas.over(e, X, Y) : [];
    $('#mbase', svg).setAttribute('transform', `translate(${W / 2 - C.x * C.k} ${H / 2 - C.y * C.k}) scale(${C.k})`);
    if (atlas()) Atlas.view(svg, C.x - W / 2 / C.k, C.x + W / 2 / C.k, latOf(C.y - H / 2 / C.k), latOf(C.y + H / 2 / C.k), C.k);
    const free = b => !boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const inside = b => b[0] > 2 && b[2] < W - 2 && b[1] > 2 && b[3] < H - 2;
    // At a water crossing the line runs from one bank to the other, and the number stands above the water.
    over.forEach(c => { const p = P[c.at]; p.px = (c.a[0] + c.b[0]) / 2; p.py = c.a[1] - 34; p.cross = c; });
    P.forEach(p => boxes.push([p.px - 11, p.py - 11, p.px + 11, p.py + 11])); boxes.push([W - 140, H - 50, W, H]);
    const stops = e.j ? P.flatMap(p => p.cross ? [{ ...p, px: p.cross.a[0], py: p.cross.a[1], bank: 1 }, { ...p, px: p.cross.b[0], py: p.cross.b[1], bank: 2 }] : [p]) : [];
    stops.slice(1).forEach((b, i) => { const a = stops[i], dx = b.px - a.px, dy = b.py - a.py, L = Math.hypot(dx, dy); if (L < 26 || b.bank === 2) return; const c = Math.min(30, L * .14), mx = (a.px + b.px) / 2 - dy / L * c, my = (a.py + b.py) / 2 + dx / L * c, t = a.bank ? 0 : 13 / L, u = b.bank ? 0 : 13 / L * 1.15; if (!e.nokm && !a.bank && !b.bank) legs.push({ i, L, k: kmOf(a, b), x: (a.px + b.px) / 4 + mx / 2, y: (a.py + b.py) / 4 + my / 2 }); const d = `M${a.px + dx * t},${a.py + dy * t} Q${mx},${my} ${b.px - dx * u},${b.py - dy * u}`; o.push(`<path class="mcase" d="${d}"/><path class="mway${e.nokm || doubt(a) || doubt(b) ? ' unsure' : ''}" ${L > 60 ? 'marker-end="url(#marr)"' : ''} d="${d}"/>`); });
    over.forEach(c => o.push(Atlas.crossing(c, boxes, free, inside)));
    // Every place gets its name: beside the dot when there is room, else farther out with a short line back to it.
    const label = p => {
      const a = p.n, today = `${ceb('Today')}: ${p.now}`, dense = P.length > 9 && (W < 600 || H < 420);
      // Close to the dot with today's name; if crowded, the Bible name alone before going farther away.
      for (const [b, d] of [[today, 0], [today, 22], ['', 0], ['', 22], ['', 48], ['', 80], ['', 120], ['', 160]]) {
          if (b && (!modern || dense)) continue;
          const w = Math.max(a.length * (dense ? 6.6 : 8.5), b.length * 6.7) + (dense ? 4 : 10), h = b ? 34 : dense ? 15 : 20, s = d * .7;
          for (const [x, y] of [[p.px + 14 + d, p.py - h / 2], [p.px - 14 - d - w, p.py - h / 2], [p.px - w / 2, p.py - 14 - d - h], [p.px - w / 2, p.py + 14 + d], [p.px + 12 + s, p.py + 8 + s], [p.px + 12 + s, p.py - 8 - h - s], [p.px - 12 - s - w, p.py + 8 + s], [p.px - 12 - s - w, p.py - 8 - h - s]]) {
            const q = [x, y, x + w, y + h]; if (!free(q) || !inside(q)) continue; boxes.push(q);
            const line = d ? `<line class="mlead" x1="${p.px}" y1="${p.py}" x2="${Math.max(x, Math.min(x + w, p.px))}" y2="${Math.max(y, Math.min(y + h, p.py))}"/>` : '';
            return `<g class="mlab${dense ? ' dense' : ''}">${line}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${x + (dense ? 2 : 5)}" y="${y + (dense ? 11.5 : 14)}" class="mo">${esc(a)}</text>${b ? `<text x="${x + 5}" y="${y + 29}" class="mn">${esc(b)}</text>` : ''}</g>`;
          }
      } return '';
    };
    const num = P.length > 1, marks = P.map(p => `<g class="mdot ${p.sure}" data-p="${p.i}">${p.cross ? `<line class="mlead" x1="${p.px}" y1="${p.py}" x2="${p.px}" y2="${p.py + 34}"/>` : p.sure === 'debated' || p.sure === 'region' ? `<circle class="ring" cx="${p.px}" cy="${p.py}" r="${Math.max(17, Math.min(60, C.k * (p.sure === 'region' ? 1.2 : .25)))}"/>` : ''}<circle cx="${p.px}" cy="${p.py}" r="${num ? 10 : 8}"/>${num ? `<text x="${p.px}" y="${p.py + 4.5}" text-anchor="middle">${e.n?.[p.i] ?? p.i + 1}</text>` : ''}</g>`);
    const near = p => P.filter(q => Math.hypot(q.px - p.px, q.py - p.py) < 110).length, labs = P.filter((p, i) => P.findIndex(q => q.n === p.n) === i && !(e.stops && P.length > 12 && W < 600 && i % 3)).sort((a, b) => near(b) - near(a)).map(label), far = [], kms = legs.filter(g => g.L > 60).map(g => { const s = kmText(g.k), w = s.length * 7.2 + 8, q = [g.x - w / 2, g.y - 9, g.x + w / 2, g.y + 9]; if (!inside(q) || !free(q)) return ''; boxes.push(q); return `<g class="mkm"><rect x="${q[0]}" y="${q[1]}" width="${w}" height="18" rx="9"/><text x="${g.x}" y="${g.y + 4.5}" text-anchor="middle">${s}</text></g>`; });
    const small = (n, lon, lat, cls, f) => { const w = n.length * f, x = X(lon) - w / 2, y = Y(lat) - 8, q = [x, y, x + w, y + 14]; if (inside(q) && free(q)) { boxes.push(q); far.push(`<text x="${x + w / 2}" y="${y + 11}" text-anchor="middle" class="${cls}">${esc(n)}</text>`); } };
    const back = atlas() ? Atlas.behind(e, X, Y, free, inside, boxes) : '';
    const alts = atlas() ? Atlas.alternates(P, X, Y, free, inside, boxes) : ''; if (atlas()) Atlas.names(small, C.k, e.g >= 12, modern);
    $('#mtop', svg).innerHTML = `<defs><marker id="marr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10Z" fill="#8e2f2a"/></marker></defs>${far.join('')}${o.join('')}${kms.join('')}${back}${alts}${atlas() ? Atlas.marks(e, P, X, Y, free, inside, boxes) : ''}${marks.join('')}${labs.join('')}`;
  }
  const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  const holy = p => p.lon > 34 && p.lon < 36.2 && p.lat > 29.4 && p.lat < 33.8;
  const goal = e => {
    const P = [...places(e), ...[...(e.over || []).flatMap(c => [c.a, c.b]), ...(e.toward ? [e.toward.to] : [])].map(([lon, lat]) => ({ lon, lat, sure: 'likely' }))]; if (!P.length) return { x: 20, y: mercY(25), k: Math.max(W / 330, 1.2) };
    const xs = P.map(p => p.lon), ys = P.map(p => mercY(p.lat)), min = e.z || (P.every(holy) ? 2.1 : P.some(p => p.sure === 'region') && !e.nokm ? 26 : 9), w = Math.max(min, Math.max(...xs) - Math.min(...xs)), h = Math.max(min * .7, Math.max(...ys) - Math.min(...ys)), m = Math.min(W * .2, 130);
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, k: Math.min((W - 2 * m) / w, (H - Math.min(110, H * .34)) / h) };
  };
  // The journey alone, or with its historical background (events that have one).
  let behind = false;
  const view = e => goal(behind ? { ...e, p: [...e.p, ...e.back.map(b => b.p)] } : e);
  function fly(g, ms = 700) {
    cancelAnimationFrame(anim); g.k = Math.max(1, Math.min(4000, g.k)); const a = { ...C }, s = performance.now(); if (calm()) ms = 0;
    const go = now => { const p = ms ? Math.min(1, (now - s) / ms) : 1, f = 1 - (1 - p) ** 3; C.k = a.k * (g.k / a.k) ** f; const q = Math.abs(1 / g.k - 1 / a.k) > 1e-9 ? (1 / C.k - 1 / a.k) / (1 / g.k - 1 / a.k) : f; C.x = a.x + (g.x - a.x) * q; C.y = a.y + (g.y - a.y) * q; paint(); if (p < 1 && el.isConnected) anim = requestAnimationFrame(go); };
    if (ms) anim = requestAnimationFrame(go); else go(s);
  }
  let at = location.hash;
  function show(i, ms) {
    cur = i; const e = list[i], P = places(e), legs = e.j && !e.nokm ? P.slice(1).map((b, n) => kmOf(P[n], b)) : []; $('#msel', el).value = i;
    if (!options.events && location.hash === at) { history.replaceState(null, '', `#/map/${base}/${e.id}`); at = location.hash; if (typeof renamed === 'function') renamed(); } // not when the reader has already asked for another page
    info.innerHTML = `<div class="row between"><button class="btn" data-go="${i - 1}" ${i ? '' : 'disabled'}>‹ ${t('prev')}</button><span class="hint">${i + 1} / ${list.length}</span><button class="btn main" data-go="${i + 1}" ${i < list.length - 1 ? '' : 'disabled'}>${t('next')} ›</button></div>
      <p class="meta">${esc(head(e))}</p><h2>${esc(e.t)}</h2><p class="my">${esc(e.y)}</p><p>${linkify(e.x)}</p>
      ${e.stops ? Atlas.stops(e) : P.length ? `<ol class="mpl">${P.map(p => `<li>${p.i && legs.length ? `<p class="leg">↓ ${ceb('about')} ${kmText(legs[p.i - 1])}</p>` : ''}<button data-p="${p.i}"><b>${esc(p.n)}</b><span><i>${ceb('Today')}:</i> ${esc([p.now, p.near, p.land !== 'region' && p.land !== p.now && p.land].filter(Boolean).join(', '))}</span><em class="${p.sure}">${SURE[p.sure]}</em></button>${e.v?.[p.i] ? `<p class="malso">${refLinks(e.v[p.i])}</p>` : ''}${atlas() ? Atlas.also(p.id) : ''}</li>`).join('')}</ol>${legs.length ? `<p class="mtot"><b>${ceb('Whole journey')}: ${ceb('about')} ${kmText(legs.reduce((a, b) => a + b, 0))}</b><br><span class="hint">Measured in a straight line from place to place. The real way by road or sea was longer.${P.some(doubt) ? ' One place or more is not certain, so the km is not certain.' : ''}</span></p>` : ''}` : ''}
      ${atlas() ? Atlas.about(e) : ''}${e.r ? `<p>${refLinks(e.r)}</p>` : ''}${atlas() ? Atlas.lessons(e) : ''}${e.src ? `<p class="hint">Source: ${esc(e.src)}</p>` : ''}${atlas() ? Atlas.background(e) : ''}<div id="mcon"></div>`;
    if (atlas()) connectStudy($('#mcon', el), 'map', e.id);
    behind = false; fly(view(e), ms);
  }
  if (atlas() && !options.events) Atlas.search(el, list, show);
  el.onclick = ev => { const h = ev.target.closest('[data-back]'); if (h) { behind = !behind; h.setAttribute('aria-pressed', behind); h.textContent = behind ? 'Back to the journey' : `Show ${mapPlace(list[cur].back[0].p).n} on the map`; box.scrollIntoView({ block: 'nearest' }); return fly(view(list[cur])); } const c = ev.target.closest('[data-over]'); if (c) return Atlas.close(list[cur].over[c.dataset.over], W, fly); const g = ev.target.closest('[data-go]'), p = ev.target.closest('[data-p]'); if (g && !g.disabled) { show(+g.dataset.go); } else if (p && moved < 6) { const q = places(list[cur])[p.dataset.p]; fly({ x: q.lon, y: mercY(q.lat), k: holy(q) ? 330 : q.sure === 'region' ? 18 : 60 }); } };
  $('#msel', el).onchange = ev => show(+ev.target.value);
  $('#mmod', el).onchange = ev => { modern = ev.target.checked; try { localStorage.setItem('be-map-modern', modern ? 'on' : 'off'); } catch {} paint(); };
  const zoom = f => fly({ x: C.x, y: C.y, k: C.k * f }, 250); $('#mi', el).onclick = () => zoom(1.7); $('#mo', el).onclick = () => zoom(1 / 1.7);
  const ptr = new Map(); let moved = 0, dist = 0;
  svg.onpointerdown = ev => { cancelAnimationFrame(anim); ptr.set(ev.pointerId, ev); if (ptr.size === 1) moved = 0; else { const [a, b] = [...ptr.values()]; dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } };
  svg.onpointermove = ev => {
    const o = ptr.get(ev.pointerId); if (!o) return; const dx = ev.clientX - o.clientX, dy = ev.clientY - o.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) try { svg.setPointerCapture(ev.pointerId); } catch {}
    ptr.set(ev.pointerId, ev); C.x -= dx / C.k / ptr.size; C.y -= dy / C.k / ptr.size;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); C.k = Math.max(1, Math.min(4000, C.k * d / (dist || d))); dist = d; } draw();
  };
  svg.onpointerup = svg.onpointercancel = ev => ptr.delete(ev.pointerId);
  const ro = new ResizeObserver(() => { const first = !W, w = box.clientWidth, h = box.clientHeight; if (w === W && h === H) return; W = w; H = h; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); if (first) show(cur, 0); else fly(view(list[cur]), 0); });
  ro.observe(box);
  // Session-only camera adapter. Normal map rendering and interaction stay unchanged.
  const releaseTeaching = typeof Teaching !== 'undefined' && teachingDesktopAvailable() ? Teaching.registerStateAdapter('map', {
    capture: () => ({cur,camera:{...C},hash:options.hash || `#/map/${base}/${list[cur].id}`}),
    restore: state => { show(state.cur,0); fly(state.camera,0); }
  }) : () => {};
  return () => { releaseTeaching(); ro.disconnect(); cancelAnimationFrame(anim); el.onclick = null; };
}
const ceb2 = e => LANG === 'ceb' ? e.c : e.t;
