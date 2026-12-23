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
    .mbox.mfull{position:fixed;inset:0;z-index:90;height:auto;min-height:0;border-radius:0}
    .mzoom button.afull{font-size:1rem}
    .mlegend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.85rem;color:var(--mut);margin:8px 0 0}
    .mlegend i{display:inline-block;width:22px;margin-right:6px;vertical-align:middle;border-top:3px solid #b3473f}
    .mlegend i.d{border-top-style:dashed}.mlegend i.h{height:10px;border:0;background:#8a6a3660}
    .malso,.mless{font-size:.9rem;color:var(--mut)}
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
