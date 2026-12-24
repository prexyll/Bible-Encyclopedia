// Still drawings for Teaching Library slides: Bible maps, timelines and flow charts.
// Everything is drawn from the app's own data. Nothing typed by the operator goes into these drawings.
const FOTLibraryArt = (() => {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const INK = '#2b2014';
  const svg = (w, h, label, inner) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  // Breaks words into lines of about `chars` letters.
  function wrap(text, chars, max = 3) {
    const lines = [''];
    for (const word of String(text).split(/\s+/)) {
      const last = lines[lines.length - 1];
      if (last && (last + ' ' + word).length > chars) lines.push(word); else lines[lines.length - 1] = last ? last + ' ' + word : word;
    }
    if (lines.length > max) lines.splice(max - 1, lines.length, lines.slice(max - 1).join(' ').slice(0, chars - 1) + '…');
    return lines;
  }
  const textLines = (lines, x, y, size, attrs = '') => lines.map((l, i) => `<text x="${x}" y="${y + i * size * 1.2}" font-size="${size}" ${attrs}>${esc(l)}</text>`).join('');

  // ---------- Bible maps ----------
  // Places: [{n, now, lat, lon, sure}]. The land is in thousandths of a degree (data/atlas.js).
  function map(event, places, { modern = true, title = '' } = {}) {
    const W = 1200, H = 600;
    const extra = [...(event.over || []).flatMap(c => [c.a, c.b]), ...(event.toward ? [event.toward.to] : [])];
    const lons = [...places.map(p => p.lon), ...extra.map(x => x[0])], ys = [...places.map(p => mercY(p.lat)), ...extra.map(x => mercY(x[1]))];
    const holy = p => p.lon > 34 && p.lon < 36.2 && p.lat > 29.4 && p.lat < 33.8;
    const least = event.z || (places.length && places.every(holy) ? 2.1 : places.some(p => p.sure === 'region') && !event.nokm ? 26 : 9);
    let cx = 35, cy = mercY(31), k = W / 60;
    if (lons.length) {
      const w = Math.max(least, Math.max(...lons) - Math.min(...lons)), h = Math.max(least * .5, Math.max(...ys) - Math.min(...ys));
      cx = (Math.min(...lons) + Math.max(...lons)) / 2; cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      k = Math.min((W - 320) / w, (H - 170) / h);
    }
    const X = lon => (lon - cx) * k + W / 2, Y = lat => (mercY(lat) - cy) * k + H / 2;
    const out = [`<rect x="${-W}" y="${-H}" width="${W * 3}" height="${H * 3}" fill="#8fbac6"/>`];
    const px = n => (n / k * 1000).toFixed(1); // a size on screen, in land units
    const land = (d, attrs) => `<path d="${d}" ${attrs}/>`;
    let ground = land(ATLAS.land, `fill="#e6d9b2" stroke="#7d6c45" stroke-width="${px(1)}" fill-rule="evenodd"`);
    const west = cx - W / 2 / k, east = cx + W / 2 / k;
    const near = k >= 45 && west > 30 && east < 39;
    if (near && typeof ATLAS_HOLY !== 'undefined') ground += ATLAS_HOLY.holy.map(d => land(d, 'fill="#8a6a36" fill-opacity=".16"')).join('') + land(ATLAS_HOLY.rift, 'fill="#6f7f3e" fill-opacity=".24"');
    else if (typeof ATLAS_HILLS !== 'undefined') ground += ATLAS_HILLS.map(d => land(d, 'fill="#8a6a36" fill-opacity=".16"')).join('');
    ground += Object.values(ATLAS.rivers).map(d => land(d, `fill="none" stroke="#3f7f9c" stroke-width="${px(2.4)}" stroke-linecap="round"`)).join('');
    ground += land(ATLAS.lakes, `fill="#8fbac6" stroke="#3f7288" stroke-width="${px(1)}" fill-rule="evenodd"`);
    out.push(`<g transform="translate(${(W / 2 - cx * k).toFixed(2)} ${(H / 2 - cy * k).toFixed(2)}) scale(${k})"><g transform="scale(.001)">${ground}</g></g>`);

    const boxes = [[W - 540, H - 28, W, H]]; // the credit line at the bottom
    const free = b => b[0] > 4 && b[2] < W - 4 && b[1] > 4 && b[3] < H - 4 && !boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const P = places.map(p => ({ ...p, px: X(p.lon), py: Y(p.lat) }));
    P.forEach(p => boxes.push([p.px - 16, p.py - 16, p.px + 16, p.py + 16]));
    const halo = 'paint-order="stroke" stroke="#fbf3da" stroke-width="5" stroke-linejoin="round"';
    const way = (d, unsure) => `<path d="${d}" fill="none" stroke="#fbf3da" stroke-width="8" stroke-opacity=".85" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8e2f2a" stroke-width="4"${unsure ? ' stroke-dasharray="11 9"' : ''}/>`;
    const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (d, t) => `${(x2 - d * Math.cos(a + t)).toFixed(1)},${(y2 - d * Math.sin(a + t)).toFixed(1)}`; return `<path d="M${x2},${y2} L${q(18, .45)} L${q(18, -.45)}Z" fill="#8e2f2a"/>`; };
    const unsure = p => p.sure === 'debated' || p.sure === 'region';
    const note = (text, x, y) => {
      const lines = wrap(text, 40, 2), w = Math.max(...lines.map(l => l.length)) * 9.4 + 12, h = lines.length * 21 + 4;
      for (const [dx, dy] of [[0, 0], [0, 30], [0, -40], [w / 2, 0], [-w / 2, 0], [0, 64], [0, -76]]) {
        const q = [x + dx - w / 2, y + dy - 18, x + dx + w / 2, y + dy - 18 + h];
        if (!free(q)) continue;
        boxes.push(q); out.push(textLines(lines, x + dx, y + dy, 17, `text-anchor="middle" font-weight="700" fill="#5c1512" ${halo}`)); return;
      }
    };
    // Lines show the order of the places, not the roads taken.
    if (event.j) for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], L = Math.hypot(b.px - a.px, b.py - a.py);
      if (L < 30) continue;
      const c = Math.min(34, L * .12), mx = (a.px + b.px) / 2 - (b.py - a.py) / L * c, my = (a.py + b.py) / 2 + (b.px - a.px) / L * c;
      const t = 15 / L, sx = a.px + (b.px - a.px) * t, sy = a.py + (b.py - a.py) * t, ex = b.px - (b.px - a.px) * t, ey = b.py - (b.py - a.py) * t;
      out.push(way(`M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`, event.nokm || unsure(a) || unsure(b)));
      if (L > 70) out.push(arrow(mx, my, ex, ey));
    }
    // A water crossing is an illustration: Scripture does not mark the exact spot.
    for (const c of event.over || []) {
      const x1 = X(c.a[0]), y1 = Y(c.a[1]), x2 = X(c.b[0]), y2 = Y(c.b[1]);
      out.push(`<path d="M${x1},${y1} L${x2},${y2}" stroke="#f4e2a8" stroke-width="16" fill="none"/>` + way(`M${x1},${y1} L${x2},${y2}`, true) + arrow(x1, y1, x2, y2));
      note(c.label, (x1 + x2) / 2, (y1 + y2) / 2 + 44);
    }
    if (event.toward && P[event.toward.from]) {
      const a = P[event.toward.from], x = X(event.toward.to[0]), y = Y(event.toward.to[1]);
      out.push(way(`M${a.px},${a.py} L${x},${y}`, true) + arrow(a.px, a.py, x, y));
      note(event.toward.label, x, y - 12);
    }
    for (const n of event.notes || []) {
      const a = P[n.at ?? n.leg], b = n.at === undefined ? P[n.leg + 1] : a;
      if (a && b) note(n.text, (a.px + b.px) / 2, (a.py + b.py) / 2 + 40);
    }
    // Markers, then names beside them where there is room.
    P.forEach((p, i) => {
      if (unsure(p)) out.push(`<circle cx="${p.px}" cy="${p.py}" r="${Math.max(24, Math.min(64, k * (p.sure === 'region' ? 1.2 : .25)))}" fill="none" stroke="#8e2f2a" stroke-width="2.5" stroke-dasharray="7 6"/>`);
      out.push(`<circle cx="${p.px}" cy="${p.py}" r="13" fill="#8e2f2a" stroke="#fbf3da" stroke-width="3"/>`);
      if (P.length > 1) out.push(`<text x="${p.px}" y="${p.py + 5}" font-size="15" text-anchor="middle" font-weight="700" fill="#fff">${esc(event.n?.[i] ?? i + 1)}</text>`);
    });
    const seen = new Set();
    for (const p of P) {
      if (seen.has(p.n)) continue;
      seen.add(p.n);
      const today = modern && p.now ? 'Today: ' + p.now : '';
      let placed = false;
      for (const [second, d] of [[today, 0], [today, 26], ['', 0], ['', 26], ['', 60], ['', 110]]) {
        const w = Math.max(p.n.length * 13, second.length * 9.2) + 10, h = second ? 46 : 26;
        for (const [x, y] of [[p.px + 18 + d, p.py - h / 2], [p.px - 18 - d - w, p.py - h / 2], [p.px - w / 2, p.py - 18 - d - h], [p.px - w / 2, p.py + 18 + d], [p.px + 14 + d, p.py + 12 + d], [p.px - 14 - d - w, p.py - 12 - d - h]]) {
          const q = [x, y, x + w, y + h];
          if (!free(q)) continue;
          boxes.push(q); placed = true;
          if (d) out.push(`<line x1="${p.px}" y1="${p.py}" x2="${Math.max(x, Math.min(x + w, p.px))}" y2="${Math.max(y, Math.min(y + h, p.py))}" stroke="#5a3a22" stroke-width="1.5"/>`);
          // The words lean toward their own marker, so a name never seems to belong to the next one.
          const [tx, anchor] = x + w <= p.px ? [x + w - 4, 'end'] : x >= p.px ? [x + 4, 'start'] : [x + w / 2, 'middle'];
          out.push(`<text x="${tx}" y="${y + 20}" text-anchor="${anchor}" font-size="23" font-weight="700" fill="${INK}" ${halo}>${esc(p.n)}</text>`);
          if (second) out.push(`<text x="${tx}" y="${y + 41}" text-anchor="${anchor}" font-size="17" fill="#57462a" ${halo}>${esc(second)}</text>`);
          break;
        }
        if (placed) break;
      }
    }
    // Seas and, for orientation, today's countries.
    const small = (text, lon, lat, size, attrs, w = text.length * size * .56) => {
      const x = X(lon), y = Y(lat), q = [x - w / 2, y - size, x + w / 2, y + 4];
      if (!free(q)) return;
      boxes.push(q); out.push(`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${attrs}>${esc(text)}</text>`);
    };
    if (typeof COAST !== 'undefined') {
      for (const [n, lon, lat, a, b] of COAST.seas) if (k >= a && k <= b) small(n, lon, lat, 18, 'fill="#123a4d" font-style="italic"');
      if (modern && k > 3) for (const [n, lon, lat] of COAST.lands) small(`${n} (today)`, lon, lat, 17, `fill="#6b6250" ${halo}`);
    }
    out.push(`<text x="${W - 12}" y="${H - 10}" font-size="13" text-anchor="end" fill="${INK}" ${halo}>Lines show order, not roads. Dashed: not certain. Natural Earth · OpenBible.info (CC-BY)</text>`);
    return svg(W, H, 'Map: ' + title, out.join(''));
  }

  // ---------- timeline: rows of {from, to, label, note}, one bar each ----------
  function timeline(rows, { label = 'Timeline', marks = [] } = {}) {
    const W = 1200, H = 620, left = 330, right = 40, top = 56;
    const all = rows.flatMap(r => [r.from, r.to ?? r.from]).filter(y => y !== null && y !== undefined);
    const lo = Math.min(...all), hi = Math.max(...all), span = Math.max(1, hi - lo);
    const X = y => left + (y - lo) / span * (W - left - right);
    const year = y => y < 0 ? `${-y} BC` : `AD ${Math.max(1, y)}`;
    const step = (H - top - 20) / Math.max(rows.length, 1), size = Math.min(22, Math.max(15, step * .5));
    const nice = [1, 5, 10, 25, 50, 100, 200, 500, 1000].find(s => span / s <= 8) || 1000;
    let out = `<rect width="${W}" height="${H}" rx="10" fill="#2a3120"/>`;
    for (let y = Math.ceil(lo / nice) * nice; y <= hi; y += nice) out += `<line x1="${X(y)}" y1="${top - 8}" x2="${X(y)}" y2="${H - 14}" stroke="#4a5436" stroke-width="1.5"/><text x="${X(y)}" y="${top - 18}" font-size="17" text-anchor="middle" fill="#c9c2a8">${year(y)}</text>`;
    rows.forEach((r, i) => {
      const y = top + i * step, a = X(r.from), b = X(r.to ?? r.from), mid = y + step / 2;
      let font = size, name = wrap(r.label, Math.floor((left - 30) / (font * .55)), 1);
      if (name[0] !== String(r.label)) { font = Math.min(size * .85, step * .42); name = wrap(r.label, Math.floor((left - 30) / (font * .52)), 2); }
      out += textLines(name, 16, mid + font * .35 - (name.length - 1) * font * .6, font, 'fill="#f6efdb" font-weight="700"');
      out += b - a < 8 ? `<circle cx="${a}" cy="${mid}" r="9" fill="${r.color || '#d9b85c'}"/>` : `<rect x="${a}" y="${mid - Math.min(14, step * .3)}" width="${b - a}" height="${Math.min(28, step * .6)}" rx="6" fill="${r.color || '#d9b85c'}"/>`;
      if (r.note) { const end = b + 14 + r.note.length * size * .5 > W - 8; out += `<text x="${end ? a - 14 : b + 14}" y="${mid + size * .32}" font-size="${size * .85}" text-anchor="${end ? 'end' : 'start'}" fill="#f6efdb">${esc(r.note)}</text>`; }
    });
    for (const [at, text] of marks) if (at >= lo && at <= hi) out += `<line x1="${X(at)}" y1="${top - 8}" x2="${X(at)}" y2="${H - 14}" stroke="#e88a35" stroke-width="3" stroke-dasharray="8 6"/><text x="${X(at) + 6}" y="${H - 16}" font-size="17" fill="#e88a35">${esc(text)}</text>`;
    return svg(W, H, label, out);
  }

  // ---------- flow chart: boxes of {title, note} joined by arrows, in rows of four ----------
  function flow(boxes, { label = 'Chart', number = true, from = 1 } = {}) {
    const cols = Math.min(4, boxes.length <= 4 ? boxes.length : boxes.length <= 6 ? 3 : 4), rows = Math.ceil(boxes.length / cols);
    const W = 1200, H = 620, gap = 34, w = (W - gap * (cols + 1)) / cols, h = Math.min(220, (H - gap * (rows + 1)) / rows);
    const top = (H - rows * h - (rows - 1) * gap) / 2;
    let out = `<rect width="${W}" height="${H}" rx="10" fill="#2a3120"/>`;
    boxes.forEach((b, i) => {
      const col = i % cols, row = Math.floor(i / cols), x = gap + col * (w + gap), y = top + row * (h + gap);
      const chars = Math.floor((w - 24) / 13), title = wrap((number ? i + from + '. ' : '') + b.title, chars, 3);
      const size = title.length > 2 || h < 160 ? 21 : 24;
      const room = Math.max(1, Math.floor((h - 28 - title.length * size * 1.2) / 23));
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#353e29" stroke="#d9b85c" stroke-width="2.5"/>` + textLines(title, x + w / 2, y + 34, size, 'text-anchor="middle" font-weight="700" fill="#d9b85c"');
      if (b.note) out += textLines(wrap(b.note, Math.floor((w - 20) / 9.6), room), x + w / 2, y + 34 + title.length * size * 1.2 + 6, 19, 'text-anchor="middle" fill="#f6efdb"');
      if (i < boxes.length - 1) {
        if (col < cols - 1) out += `<path d="M${x + w + 6},${y + h / 2} h${gap - 14} m-10,-8 l10,8 l-10,8" fill="none" stroke="#e88a35" stroke-width="4"/>`;
        else out += `<path d="M${x + w / 2},${y + h + 4} v${gap - 10} m-8,-9 l8,9 l8,-9" fill="none" stroke="#e88a35" stroke-width="4"/>`;
      }
    });
    return svg(W, H, label, out);
  }
  return Object.freeze({ map, timeline, flow, wrap });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTLibraryArt;
