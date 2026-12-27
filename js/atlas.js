// The atlas look of the Bible map. Loaded with data/atlas.js when a map first opens. Heights load only when shown.
const Atlas = (() => {
  const css = `
    .mbox{--atlas-land:var(--map-land,#e6d9b2);--atlas-sea:var(--map-sea,#8fbac6);--atlas-ink:#2b2014;background:var(--atlas-sea)}
    :root[data-theme=classic] .mbox{--atlas-land:#d9ca9d;--atlas-sea:#6f9aab}
    #msvg .ashore{fill:none;stroke:#eaf6f6;stroke-width:7;stroke-opacity:.45}
    #msvg .aland{fill:var(--atlas-land);stroke:#7d6c45;stroke-width:.9;fill-rule:evenodd}
    #msvg .ahill{fill:#8a6a36;fill-opacity:.16;stroke:none;fill-rule:evenodd}
    #msvg .arift{fill:#6f7f3e;fill-opacity:.24;stroke:none;fill-rule:evenodd}
    #msvg .alake{fill:var(--atlas-sea);stroke:#3f7288;stroke-width:.9;fill-rule:evenodd}
    #msvg .ariver{fill:none;stroke:#3f7f9c;stroke-width:1.6;stroke-linecap:round}
    #mtop .mway{stroke-dasharray:none;stroke-width:2.8}#mtop .mway.unsure{stroke-dasharray:7 6}
    #mtop .mcase{fill:none;stroke:#fbf3da;stroke-width:5.6;stroke-opacity:.85;stroke-linecap:round}
    #mtop .mlab rect{fill:none;stroke:none}
    #mtop .mlab text{paint-order:stroke;stroke:#fbf3da;stroke-width:3.6px;stroke-linejoin:round}
    #mtop .mlab .mo{fill:var(--atlas-ink)}#mtop .mlab .mn{fill:#57462a}
    #mtop .mlead{stroke:#5a3a22;stroke-width:1}
    #mtop text.msea,#mtop text.aregion,#mtop text.mctry,#mtop text.arange,#mtop text.ariv{paint-order:stroke;stroke:var(--atlas-land);stroke-width:2.5px;stroke-opacity:.7}
    #mtop text.msea{fill:#123a4d;stroke:none}
    #mtop text.ariv{fill:#1d5a75;font-size:12.5px;font-style:italic;font-weight:600}
    #mtop text.aregion{fill:#6e3f22;font-size:12.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
    #mtop text.arange{fill:#5c4a28;font-size:12px;font-style:italic}
    #mtop text.mctry{fill:#6b6250;font-size:11.5px;letter-spacing:0}
    #mtop .malt circle{fill:#fbf3da;stroke:#8e2f2a;stroke-width:2;stroke-dasharray:3 2}
    #mtop .malt text{fill:#6f1f1b;font-size:12px;font-style:italic;paint-order:stroke;stroke:#fbf3da;stroke-width:3px}
    #mtop .mback circle{fill:#fbf3da;fill-opacity:.7;stroke:#2f477f;stroke-width:2.5;stroke-dasharray:4 3}
    #mtop .mback text{fill:#21345f;font-size:12.5px;font-weight:700;paint-order:stroke;stroke:#fbf3da;stroke-width:3.6px;stroke-linejoin:round}
    .mbackground{border:2px dashed var(--line);border-radius:8px;padding:2px 12px;margin:12px 0}
    .mbackground .ref{margin-right:0}.mbackground h3{margin:10px 0 4px;font-size:1rem}.mbackground .btn{min-height:44px}
    .mbox.mfull{position:fixed;inset:0;z-index:90;height:auto;min-height:0;border-radius:0}
    .mzoom button.afull{font-size:1rem}
    .mlegend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.85rem;color:var(--mut);margin:8px 0 0}
    .mlegend i{display:inline-block;width:22px;margin-right:6px;vertical-align:middle;border-top:3px solid #b3473f}
    .mlegend i.d{border-top-style:dashed}.mlegend i.h{height:10px;border:0;background:#8a6a3660}
    .malso,.mless{font-size:.9rem;color:var(--mut)}
    #mtop .mdry{fill:none;stroke:#f4e2a8;stroke-width:13;stroke-linecap:butt}
    #mtop .mover{fill:none;stroke:#8e2f2a;stroke-width:3;stroke-dasharray:8 5}
    #mtop .mbank{fill:#fbf3da;stroke:#8e2f2a;stroke-width:2.5}
    #mtop .mheap{stroke:#0f5474;stroke-width:6;stroke-linecap:round}
    #mtop .mark rect{fill:#e8b94a;stroke:#5a3a0a;stroke-width:1.5}#mtop .mark path{stroke:#5a3a0a;stroke-width:2.5;fill:none}
    #mtop text.mnote{font-size:12.5px;font-weight:700;fill:#5c1512;paint-order:stroke;stroke:#fbf3da;stroke-width:3.6px}
    .mfind{margin:8px 0}.mfind input{width:100%}.mfind ul{list-style:none;margin:4px 0;padding:0;max-height:240px;overflow:auto}
    .mfind button{display:block;width:100%;text-align:left;margin:2px 0}
    .mstops{padding-left:0;list-style:none}.mstops li{margin:6px 0;font-size:.95rem}.mstops small{display:block;color:var(--mut)}
    .mstops button{all:unset;cursor:pointer;text-decoration:underline}
    #mtop .mlab.dense .mo{font-size:11.5px;stroke-width:3px}
    body.teaching #mtop .mlab .mo{font-size:17px}body.teaching #mtop .mlab .mn{font-size:14px}body.teaching #mtop text.aregion{font-size:15px}`;
  let styled = false;
  const addStyle = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = css; document.head.append(s); };

  // [name, longitude, latitude, smallest and largest view (pixels per degree), 'ot' or 'nt' or both, class]
  const names = [
    ['Jordan River', 35.57, 32.3, 45, 900, '', 'ariv'], ['Nile', 31.15, 27.6, 14, 900, '', 'ariv'],
    ['Euphrates', 40.3, 35.1, 12, 900, '', 'ariv'], ['Tigris', 43.6, 34.4, 12, 900, '', 'ariv'],
    ['Canaan', 35.02, 32.42, 40, 420, 'ot'], ['Philistia', 34.6, 31.62, 110, 900, 'ot'], ['Edom', 35.45, 30.35, 60, 900, 'ot'],
    ['Ammon', 36.15, 32.05, 90, 900, 'ot'], ['Shinar', 45.0, 31.9, 12, 90, 'ot'], ['Assyria', 42.7, 36.4, 12, 90, 'ot'],
    ['Mesopotamia', 41.0, 35.6, 8, 45, ''], ['Midian', 35.5, 28.0, 22, 900, 'ot'], ['Sinai wilderness', 33.7, 29.45, 30, 900, 'ot'],
    ['Negev', 34.75, 30.75, 70, 900, 'ot'], ['Arabian Desert', 40.5, 28.6, 9, 80, ''], ['Syrian Desert', 39.3, 33.0, 18, 110, ''],
    ['Persia', 53.0, 31.0, 8, 60, 'ot'],
    ['Galilee', 35.35, 32.93, 90, 900, 'nt'], ['Samaria', 35.22, 32.3, 110, 900, 'nt'], ['Judaea', 35.0, 31.45, 70, 900, 'nt'],
    ['Decapolis', 35.95, 32.62, 130, 900, 'nt'], ['Syria', 37.3, 35.1, 16, 80, 'nt'], ['Cilicia', 34.4, 37.15, 18, 90, 'nt'],
    ['Galatia', 33.0, 39.3, 18, 90, 'nt'], ['Phrygia', 30.6, 38.75, 24, 110, 'nt'], ['Asia', 28.6, 39.35, 22, 110, 'nt'],
    ['Macedonia', 22.4, 41.35, 16, 90, 'nt'], ['Achaia', 22.0, 38.2, 24, 110, 'nt'],
    ['Mount Hermon', 35.86, 33.42, 90, 900, '', 'arange'], ['Lebanon mountains', 36.0, 34.1, 45, 400, '', 'arange'],
    ['Taurus mountains', 33.2, 37.25, 18, 60, '', 'arange'], ['Zagros mountains', 48.0, 33.4, 9, 70, '', 'arange'],
  ];
  const esc_ = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  return {
    // Every event, with the study layer applied. The first 57 keep their numbers, so earlier links still work.
    list() {
      Object.assign(PLACES, MAP_STUDY.places);
      // The first events are written with the Cross in AD 33 and the study events with AD 30: both follow the choice.
      const list = MAP_EVENTS.map((e, i) => ({ ...e, ...MAP_STUDY.patch[i + 1], id: String(i + 1) })).map(e => ({ ...e, y: crossWords(e.y, 33) }));
      for (const e of MAP_STUDY.events) {
        // After its anchor and after everything already hung on that anchor.
        let at = list.findIndex(x => x.id === e.a);
        const under = new Set([e.a]);
        while (under.has(list[at + 1]?.a)) under.add(list[++at].id);
        list.splice(at + 1, 0, { ...e, y: crossWords(e.y, 30) });
      }
      return list.map(e => ({ ...e, t: LANG === 'ceb' ? e.c : e.t }));
    },
    // The Numbers 33 journey in parts. Only identified camps are placed; all of them are listed.
    wild() {
      Object.assign(PLACES, MAP_STUDY.places);
      return MAP_WILD.stages.map(s => {
        const stops = MAP_WILD.camps.filter(c => c.n >= s.from && c.n <= s.to), on = stops.filter(c => c.place);
        return { ...s, g: 0, t: LANG === 'ceb' ? s.c : s.t, stops, p: on.map(c => c.place), n: on.map(c => c.n), j: true, nokm: true };
      });
    },
    stops(e) {
      let at = 0;
      return `<ol class="mstops">${e.stops.map(c => {
        const p = c.place && mapPlace(c.place), ref = `Numbers 33:${c.v}`;
        return `<li><b>${c.n}.</b> ${p ? `<button data-p="${at++}">${esc_(c.name)}</button>` : esc_(c.name)} <small>${p ? SURE[p.sure] : 'Not identified: not on the map'} · ${refLinks(ref)}${c.note ? ` · ${linkify(c.note)}` : ''}</small></li>`;
      }).join('')}</ol><p class="hint">A dashed line shows only the order of the camps. It is not the road they walked.</p>`;
    },
    // Historical background: a place that helps explain an event but is no part of its journey. Never joined by a line.
    background: e => (e.back || []).map(b => {
      const p = mapPlace(b.p);
      return `<div class="mbackground"><p class="meta">Historical background · not part of the journey</p><h3>${esc_(b.label)}</h3><p>${linkify(b.x)}</p><p class="malso">Today: ${esc_(p.now)}, ${esc_(p.near)}, ${esc_(p.land)}. ${refLinks(b.r)}</p><p><button class="btn" data-back aria-pressed="false">Show ${esc_(p.n)} on the map</button></p></div>`;
    }).join(''),
    about: e => [...(e.toward ? [e.toward.label, e.toward.note] : []), ...(e.notes || []).map(n => n.text)].map(t => `<p class="malso">On the map: ${esc_(t)}.</p>`).join('') + (e.over || []).map((c, i) => `<p><button class="btn" data-over="${i}">Show the crossing close up</button></p><p class="malso">The straight line from the ${c.from} to the ${c.to} is an illustration. Scripture does not mark the exact spot.</p>`).join('') +
      (e.side || []).map(id => { const p = mapPlace(id); return `<p class="malso">Also in this account: ${esc_(p.n)}, ${esc_(p.near)} (${SURE[p.sure].toLowerCase()}).</p>`; }).join('') +
      (e.more || []).map(([href, text]) => `<p><a class="btn" href="${href}">${esc_(text)}</a></p>`).join(''),
    over: (e, X, Y) => (e.over || []).map(c => ({ ...c, a: [X(c.a[0]), Y(c.a[1])], b: [X(c.b[0]), Y(c.b[1])] })),
    // The dry way across: both banks, the direction of travel, and for the Jordan the ark and the waters held upstream.
    crossing(c, boxes, free, inside) {
      const [x1, y1] = c.a, [x2, y2] = c.b, L = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = `M${x1},${y1} L${x2},${y2}`;
      if (L < 8) return '';
      let out = `<g class="mcross"><path class="mdry" d="${d}"/><path class="mover" d="${d}" ${L > 50 ? 'marker-end="url(#marr)"' : ''}/><circle class="mbank" cx="${x1}" cy="${y1}" r="5"/><circle class="mbank" cx="${x2}" cy="${y2}" r="5"/>`;
      const note = (text, x, y) => {
        const w = text.length * 7.2, q = [x - w / 2, y - 12, x + w / 2, y + 4];
        if (!inside(q) || !free(q)) return false;
        boxes.push(q); out += `<text class="mnote" x="${x}" y="${y}" text-anchor="middle">${esc_(text)}</text>`; return true;
      };
      if (c.ark && L > 90) {
        out += `<path class="mheap" d="M${mx - 16},${my - 48} h32"/><g class="mark" transform="translate(${mx} ${my - 17})"><path d="M-15,6 H15"/><rect x="-9" y="-6" width="18" height="11" rx="2"/><path d="M-7,-6 Q-4,-12 0,-7 Q4,-12 7,-6"/></g>`;
        note('Waters stand up, far upstream', mx, my - 56);
        note('Priests with the ark', mx + 68, my - 16);
      }
      boxes.push([Math.min(x1, x2), my - 8, Math.max(x1, x2), my + 8]);
      if (L > 110) { note(c.from, x1, y1 + 24); note(c.to, x2, y2 + 24); }
      note(c.label, mx, my + 42) || note(c.label, mx, my + 60);
      return out + '</g>';
    },
    // The historical background place, when it is on the screen. It takes its room before the region names.
    behind(e, X, Y, free, inside, boxes) {
      let out = '';
      for (const b of e.back || []) {
        const p = mapPlace(b.p), x = X(p.lon), y = Y(p.lat), two = b.label.split(' — ');
        if (!inside([x - 9, y - 9, x + 9, y + 9])) continue;
        boxes.push([x - 9, y - 9, x + 9, y + 9]);
        // Two lines where there is room; on a narrow screen the second part is broken once more.
        let at = null, lines = two;
        for (const form of [two, [two[0], ...two[1].split(/ (?=\S+$)/)]]) {
          const w = Math.max(...form.map(l => l.length)) * 7.2 + 6, h = form.length * 16 + 2;
          at = [[x - w / 2, y + 11], [x + 10 - w, y + 11], [x - w / 2, y - 11 - h], [x + 10 - w, y - 11 - h], [x - 10, y + 11], [x - 13 - w, y - h / 2], [x + 13, y - h / 2]].map(([l, t]) => [l, t, l + w, t + h]).find(r => inside(r) && free(r));
          if (at) { lines = form; break; }
        }
        if (at) boxes.push(at);
        out += `<g class="mback"><circle cx="${x}" cy="${y}" r="9"/>${at ? lines.map((l, i) => `<text x="${(at[0] + at[2]) / 2}" y="${at[1] + 13 + i * 16}" text-anchor="middle">${esc_(l)}</text>`).join('') : ''}</g>`;
      }
      return out;
    },
    // Words about what happened on the way, and the direction of a voyage whose end is not known.
    marks(e, P, X, Y, free, inside, boxes) {
      let out = '';
      const note = (text, x, y) => {
        const w = text.length * 7.2;
        for (const [dx, dy] of [[0, 0], [w / 2, 0], [-w / 2, 0], [0, 18], [0, -44], [w / 2, -44], [-w / 2, -44], [0, 36], [0, -66], [0, 58]]) {
          const q = [x + dx - w / 2, y + dy - 12, x + dx + w / 2, y + dy + 4];
          if (!inside(q) || !free(q)) continue;
          boxes.push(q); out += `<text class="mnote" x="${x + dx}" y="${y + dy}" text-anchor="middle">${esc_(text)}</text>`; return;
        }
      };
      if (e.toward) {
        const t = e.toward, a = P[t.from], x = X(t.to[0]), y = Y(t.to[1]), d = `M${a.px},${a.py} L${x},${y}`;
        out += `<path class="mcase" d="${d}"/><path class="mway unsure" marker-end="url(#marr)" d="${d}"/>`;
        note(t.label, x, y - 12); note(t.note, (a.px + x) / 2, (a.py + y) / 2 + 24);
      }
      for (const n of e.notes || []) {
        const a = P[n.at ?? n.leg], b = n.at === undefined ? P[n.leg + 1] : a;
        note(n.text, (a.px + b.px) / 2, (a.py + b.py) / 2 + 30);
      }
      return out;
    },
    close: (c, W, fly) => fly({ x: (c.a[0] + c.b[0]) / 2, y: mercY(c.a[1]), k: W * .5 / Math.abs(c.b[0] - c.a[0]) }),
    // Search by event, place, person or verse.
    search(el, list, show) {
      const top = el.querySelector('.mtop');
      if (!top || el.querySelector('.mfind')) return;
      top.insertAdjacentHTML('afterend', '<div class="mfind"><input type="search" aria-label="Search the maps" placeholder="Search maps: event, place, person or verse"><ul></ul></div>');
      const box = el.querySelector('.mfind'), input = box.querySelector('input'), out = box.querySelector('ul');
      const range = r => r && [r.b, r.c * 1000 + (r.v || 0), (r.c2 || r.c) * 1000 + (r.v2 || r.v || 999)];
      input.oninput = () => {
        const q = input.value.trim().toLowerCase(), verse = /\d/.test(q) && range(parseRef(input.value.trim()));
        const hit = e => verse ? (e.r || '').split(';').map(x => range(parseRef(x.trim()))).some(r => r && r[0] === verse[0] && r[1] <= verse[2] && r[2] >= verse[1])
          : [e.t, e.x, e.r, ...(e.back || []).map(b => b.label), ...e.p.map(p => mapPlace(p)?.n), ...(e.stops || []).map(c => c.name)].join(' ').toLowerCase().includes(q);
        const found = q.length < 3 ? [] : list.map((e, i) => [e, i]).filter(([e]) => hit(e));
        out.innerHTML = found.slice(0, 40).map(([e, i]) => `<li><button class="btn" data-find="${i}">${esc_(e.t)} <small>${esc_(e.y)}</small></button></li>`).join('') || (q.length < 3 ? '' : '<li class="hint">Nothing found on the maps.</li>');
      };
      out.onclick = ev => { const b = ev.target.closest('[data-find]'); if (!b) return; input.value = ''; out.innerHTML = ''; show(+b.dataset.find); el.querySelector('.mbox').scrollIntoView({ block: 'nearest' }); };
    },
    base() {
      addStyle();
      const p = (cls, d) => `<path class="${cls}" d="${d}"/>`;
      return `<g transform="scale(.001)">${p('ashore', ATLAS.land)}${p('aland', ATLAS.land)}
        <g class="hw"></g><g class="hh"></g>
        ${Object.values(ATLAS.rivers).map(d => p('ariver', d)).join('')}${p('alake', ATLAS.lakes)}</g>`;
    },
    // The fine hills cover only the Holy Land and Sinai, so they are used when the whole view is inside them.
    view(svg, west, east, north, south, k) {
      const near = k >= 45 && west > 30 && east < 39 && north < 36 && south > 27, a = svg.querySelector('.hw'), b = svg.querySelector('.hh');
      if (!a) return;
      a.style.display = near ? 'none' : ''; b.style.display = near ? '' : 'none';
      const g = near ? b : a;
      if (g.dataset.asked) return;
      g.dataset.asked = 1;
      const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
      loadLater([near ? 'atlasHoly' : 'atlasHills']).then(() => {
        g.innerHTML = near ? ATLAS_HOLY.holy.map(d => path('ahill', d)).join('') + path('arift', ATLAS_HOLY.rift) : ATLAS_HILLS.map(d => path('ahill', d)).join('');
      }).catch(() => { delete g.dataset.asked; });
    },
    names(small, k, nt, modern) {
      for (const [n, lon, lat, a, b, era, cls = 'aregion'] of names) if (k >= a && k <= b && (!era || (era === 'nt') === nt)) small(n, lon, lat, cls, cls === 'aregion' ? 10 : 7);
      COAST.seas.forEach(([n, lon, lat, a, b]) => k >= a && k <= b && small(n, lon, lat, 'msea', 7.2));
      // Modern countries say "today", so that Jordan the country is not taken for Jordan the river.
      if (modern && k > 3 && innerWidth > 600) COAST.lands.forEach(([n, lon, lat]) => small(`${n} (today)`, lon, lat, 'mctry', 6.2));
    },
    // Other places that have been suggested for a disputed site, drawn as open markers.
    alternates(P, X, Y, free, inside, boxes) {
      return P.map(p => (ATLAS.alt[p.id] || []).map(([n, lon, lat]) => {
        const x = X(lon), y = Y(lat), w = n.length * 6.6 + 8;
        const q = [[x + 9, y - 8, x + 9 + w, y + 8], [x - 9 - w, y - 8, x - 9, y + 8], [x - w / 2, y + 8, x + w / 2, y + 24]].find(b => inside(b) && free(b));
        if (!inside([x - 6, y - 6, x + 6, y + 6])) return '';
        if (q) boxes.push(q);
        return `<g class="malt"><circle cx="${x}" cy="${y}" r="5"/>${q ? `<text x="${q[0] + 4}" y="${q[1] + 12}">${esc_(n)}?</text>` : ''}</g>`;
      }).join('')).join('');
    },
    also: id => ATLAS.alt[id] ? `<p class="malso">Also suggested: ${ATLAS.alt[id].map(a => esc_(a[0])).join(', ')}</p>` : '',
    // Lessons that quote a verse of this event.
    lessons(e) {
      if (typeof LESSONS === 'undefined' || !e.r) return '';
      const want = refList(e.r), from = r => r.c * 1000 + (r.v || 0), to = r => (r.c2 || r.c) * 1000 + (r.v2 || r.v || 999);
      const found = LESSONS.map(l => [l, l[6].map(x => parseRef(x)).filter(r => r && want.some(w => w.b === r.b && from(r) <= to(w) && to(r) >= from(w))).length])
        .filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 3);
      return found.length ? `<p class="mless">Lessons that use these verses: ${found.map(([l]) => `<a href="#/study/lesson/${l[0]}">${esc_(l[1])}</a>`).join('; ')}</p>` : '';
    },
    // A full-screen button and a key to the lines, added once to the map page.
    extras(el, box) {
      const zoom = el.querySelector('.mzoom'); if (!zoom || zoom.querySelector('.afull')) return;
      const b = document.createElement('button'), set = on => { box.classList.toggle('mfull', on); b.setAttribute('aria-pressed', on); };
      b.className = 'afull'; b.textContent = '⛶'; b.setAttribute('aria-label', 'Full screen map'); b.onclick = () => set(!box.classList.contains('mfull'));
      zoom.prepend(b);
      const esc = ev => { if (!box.isConnected) removeEventListener('keydown', esc); else if (ev.key === 'Escape') set(false); };
      addEventListener('keydown', esc);
      el.querySelector('.mgrid').insertAdjacentHTML('afterend', '<p class="mlegend"><span><i></i>Order of the places</span><span><i class="d"></i>A place on this line is not certain</span><span><i class="h"></i>Higher ground</span><span>Lines are not the roads taken. Region names mark general areas.</span></p>');
    },
  };
})();
