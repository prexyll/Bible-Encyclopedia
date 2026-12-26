// Teaching drawings. One 960×540 SVG per drawing, so it scales the same in lessons, Teaching Mode, slides and Live Output.
// The words and links come from data/visuals.js (built from the SQLite master). Colours are the theme variables.
// Also loaded by fot-live.html, so nothing here may depend on the app being there.
const FOTVisuals = (() => {
  const data = () => typeof FOT_VISUALS !== 'undefined' ? FOT_VISUALS : [];
  const W = 960, H = 540, TOP = 70, BOTTOM = 482;
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r = n => Math.round(n * 10) / 10;
  const byId = id => data().find(v => v.id === +id);
  const refsOf = s => String(s || '').split(';').map(x => x.trim()).filter(Boolean);

  // ---------- text ----------
  const width = (s, size, bold) => [...s].reduce((n, c) => n + (/[ .,:;'’!|ijlt()-]/.test(c) ? .3 : /[MWmw—]/.test(c) ? .85 : /[A-Z0-9]/.test(c) ? .62 : .5), 0) * size * (bold ? 1.07 : 1);
  function wrap(text, max, size, bold) {
    const lines = [];
    for (const part of String(text).split('\\n')) {
      let line = '';
      for (const word of part.split(/\s+/).filter(Boolean)) {
        if (line && width(line + ' ' + word, size, bold) > max) { lines.push(line); line = word; } else line += (line ? ' ' : '') + word;
      }
      lines.push(line);
    }
    return lines;
  }
  const text = (x, y, s, size, o = {}) => `<text x="${r(x)}" y="${r(y)}" font-size="${size}" fill="${o.fill || 'var(--ink)'}" text-anchor="${o.anchor || 'middle'}"${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''}>${e(s)}</text>`;
  // A Bible reference in a drawing is a real link when the app can read it.
  function refLine(x, y, ref, size, anchor) {
    const t = `<text x="${r(x)}" y="${r(y)}" font-size="${size}" fill="var(--gold)" text-anchor="${anchor}">${e(ref)}</text>`;
    const p = typeof parseRef === 'function' ? parseRef(ref) : null;
    return p?.b && p.c ? `<a class="ref" data-ref="${p.b}.${p.c}.${p.v}.${p.c2}.${p.v2}" href="${refUrl(p)}">${t}</a>` : t;
  }
  // Fits a title, body text and references inside a box, using smaller letters only when needed.
  function block(x, y, w, h, { title = '', body = '', ref = '', anchor = 'middle', size = 19, color } = {}) {
    let lay;
    for (let s = size; ; s--) {
      const rows = [];
      if (title) for (const l of wrap(title, w - 14, s + 1, true)) rows.push({ l, s: s + 1, bold: true, fill: color });
      if (body) for (const l of wrap(body, w - 14, s - 2)) rows.push({ l, s: s - 2 });
      if (ref) for (const one of refsOf(ref)) for (const l of wrap(one, w - 14, s - 3)) rows.push({ l, s: s - 3, ref: one === l ? one : '', gold: true });
      const tall = rows.reduce((n, q) => n + q.s * 1.22, 0);
      lay = { rows, tall };
      if (tall <= h - 8 && rows.every(q => width(q.l, q.s, q.bold) <= w - 8) || s <= 13) break;
    }
    let at = y + Math.max(4, (h - lay.tall) / 2);
    const ax = anchor === 'start' ? x + 8 : x + w / 2;
    return lay.rows.map(q => {
      at += q.s * 1.22;
      const base = at - q.s * .3;
      return q.ref ? refLine(ax, base, q.ref, q.s, anchor) : text(ax, base, q.l, q.s, { bold: q.bold, fill: q.gold ? 'var(--gold)' : q.fill, anchor });
    }).join('');
  }
  const rect = (x, y, w, h, o = {}) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${o.rx ?? 10}" fill="${o.fill || 'var(--panel)'}" stroke="${o.stroke || 'var(--gold)'}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="7 5"' : ''}/>`;
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || 'var(--gold)'}" stroke-width="${o.sw || 2.5}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="7 6"' : ''}/>`;
  const circle = (x, y, rad, o = {}) => `<circle cx="${r(x)}" cy="${r(y)}" r="${rad}" fill="${o.fill || 'var(--p2)'}" stroke="${o.stroke || 'var(--gold)'}" stroke-width="${o.sw || 2}"/>`;
  function arrow(x1, y1, x2, y2, o = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1), head = [-1, 1].map(k => `${r(x2 - 11 * Math.cos(a + k * .45))},${r(y2 - 11 * Math.sin(a + k * .45))}`);
    return path(`M${r(x1)},${r(y1)}L${r(x2)},${r(y2)}`, o) + path(`M${head[0]}L${r(x2)},${r(y2)}L${head[1]}`, o);
  }

  // ---------- layouts ----------
  const split = n => n <= 4 ? [n] : n <= 10 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [Math.ceil(n / 3), Math.ceil((n - Math.ceil(n / 3)) / 2), Math.floor((n - Math.ceil(n / 3)) / 2)];
  function grid(items, draw, gapX) {
    const rows = split(items.length), cols = Math.max(...rows), gapY = 24, w = (912 - gapX * (cols - 1)) / cols, h = (BOTTOM - TOP - gapY * (rows.length - 1)) / rows.length;
    let i = 0;
    return rows.map((n, row) => {
      const left = (W - (n * w + (n - 1) * gapX)) / 2;
      return Array.from({ length: n }, (_, k) => { const at = i++; return draw(items[at], left + k * (w + gapX), TOP + row * (h + gapY), w, Math.min(h, 330), { at, k, n, row, rows: rows.length, gapX, gapY, h }); }).join('');
    }).join('');
  }
  // Each row of an item: title | explanation | references
  const flow = v => grid(v.items, ([title, body, ref], x, y, w, h, q) => {
    const yy = y + (q.h - h) / 2;
    let out = rect(x, yy, w, h) + circle(x + 18, yy + 2, 13) + text(x + 18, yy + 7, q.at + 1, 15, { bold: true }) + block(x, yy + 12, w, h - 14, { title, body, ref });
    if (q.k < q.n - 1) out += arrow(x + w + 3, yy + h / 2, x + w + q.gapX - 4, yy + h / 2);
    else if (q.row < q.rows - 1) out += path(`M${x + w / 2},${yy + h}v${q.gapY / 2}H48`) + arrow(48, yy + h + q.gapY / 2, 48, yy + h + q.gapY - 2);
    return out;
  }, 26);
  const cards = v => grid(v.items, ([title, body, ref], x, y, w, h, q) => rect(x, y + (q.h - h) / 2, w, h) + block(x, y + (q.h - h) / 2, w, h, { title, body, ref }), 14);

  function table(v) {
    const n = v.cols.length, first = n > 2 ? .2 : .5, widths = v.cols.map((_, i) => 912 * (n > 2 ? (i ? (1 - first) / (n - 1) : first) : 1 / n));
    const x = i => 24 + widths.slice(0, i).reduce((a, b) => a + b, 0), head = 38;
    // Taller rows for longer text.
    const need = v.items.map(row => Math.max(...row.map((c, i) => wrap(c, widths[i] - 16, 16).length))), total = need.reduce((a, b) => a + b + .6, 0);
    let y = TOP + head, out = v.cols.map((c, i) => rect(x(i), TOP, widths[i], head, { fill: 'var(--p2)', rx: 0 }) + block(x(i), TOP, widths[i], head, { title: c, size: 17 })).join('');
    v.items.forEach((row, k) => {
      const h = (BOTTOM - TOP - head) * (need[k] + .6) / total;
      out += row.map((c, i) => {
        const isRef = c !== '' && refsOf(c).every(q => v.all.includes(q));
        return rect(x(i), y, widths[i], h, { rx: 0, sw: 1, stroke: 'var(--line)' }) + block(x(i), y, widths[i], h, isRef ? { ref: c } : i ? { body: c } : { title: c, size: 17 });
      }).join('');
      y += h;
    });
    return out;
  }

  // when | title | explanation | references | past, present or future
  function timeline(v) {
    const n = v.items.length, w = 912 / n, mid = 276, tall = 152, tone = { past: 'var(--gold)', present: 'var(--ink)', future: 'var(--mut)' };
    return path(`M24,${mid}H936`, { sw: 4 }) + v.items.map(([when, title, body, ref, kind], i) => {
      const x = 24 + i * w, up = i % 2 === 0, slot = 912 / (up ? Math.ceil(n / 2) : Math.floor(n / 2)), bw = Math.min(slot - 10, 290), bx = 24 + slot * Math.floor(i / 2) + (slot - bw) / 2, by = up ? TOP : BOTTOM - tall;
      const lines = wrap(when, w - 8, 14, true);
      return path(`M${x + w / 2},${mid}V${up ? by + tall : by}`, { sw: 1.5, dash: kind === 'future' }) + circle(x + w / 2, mid, 10, { fill: tone[kind] || tone.past }) +
        lines.map((l, k) => text(x + w / 2, up ? mid + 27 + k * 16 : mid - 16 - (lines.length - 1 - k) * 16, l, 14, { bold: true, fill: 'var(--gold)' })).join('') + rect(bx, by, bw, tall, { dash: kind === 'future' }) + block(bx, by, bw, tall, { title, body, ref, size: 18 });
    }).join('');
  }

  // key | x | y (centres) | name | small line. links: "a-b" solid, "a~b" dashed (not stated in that way).
  function tree(v) {
    const nodes = new Map(v.items.map(([key, x, y, name, sub]) => [key, { x: +x, y: +y, name, sub }])), w = +v.width || 150, h = 58;
    return (v.links || '').split(/\s+/).filter(Boolean).map(l => {
      const [, a, kind, b] = l.match(/^(\w+)([-~])(\w+)$/), p = nodes.get(a), q = nodes.get(b), dash = kind === '~';
      if (p.y === q.y) return path(`M${p.x},${p.y}H${q.x}`, { dash });
      const my = (p.y + h / 2 + q.y - h / 2) / 2;
      return path(`M${p.x},${p.y + h / 2}V${my}H${q.x}V${q.y - h / 2}`, { dash });
    }).join('') + [...nodes.values()].map(p => rect(p.x - w / 2, p.y - h / 2, w, h) + block(p.x - w / 2, p.y - h / 2, w, h, { title: p.name, body: p.sub, size: 17 })).join('');
  }

  // An existing prophecy drawing from js/scenes.js, with a short key beside it.
  function scene(v) {
    const art = typeof SCENES !== 'undefined' && SCENES[v.scene] ? `<svg x="24" y="${TOP}" width="620" height="388" viewBox="0 0 800 500">${SCENES[v.scene]()}</svg>` : '';
    const h = (BOTTOM - TOP) / v.items.length;
    return art + v.items.map(([title, body, ref], i) => rect(658, TOP + i * h + 3, 280, h - 6) + block(658, TOP + i * h + 3, 280, h - 6, { title, body, ref, size: 17 })).join('');
  }

  const LAYOUT = { flow, cards, table, line: timeline, tree, scene, art: v => (typeof FOTVisualArt !== 'undefined' ? FOTVisualArt[v.art] : null)?.(v, { text, block, rect, path, circle, arrow, TOP, BOTTOM }) || '' };

  function svg(id) {
    const v = byId(id);
    if (!v) return '';
    const note = wrap(v.note || '', 900, 15), label = v.label || '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(v.title)}" font-family="inherit"><desc>${e(label)}. ${e(v.note || '')}</desc>
      <rect width="${W}" height="${H}" rx="14" fill="var(--bg)"/>${block(20, 8, 920, 52, { title: v.title, size: 27, color: 'var(--gold)' })}
      ${LAYOUT[v.type](v)}
      ${text(480, 501, label, 15, { bold: true, fill: 'var(--gold)' })}${note.slice(0, 2).map((l, i) => text(480, 518 + i * 16, l, note.length > 1 ? 13.5 : 15, { fill: 'var(--mut)' })).join('')}</svg>`;
  }
  function figure(id) {
    const v = byId(id);
    if (!v) return '';
    const links = typeof refLinks === 'function' ? refLinks(v.all.join('; ')) : e(v.all.join('; '));
    return `<figure class="fot-visual" data-visual="${v.id}">${svg(v.id)}<figcaption class="fot-visual-cap"><p>${links}</p><p><a class="chip" href="#/study/visuals/${v.id}">Open this drawing</a></p></figcaption></figure>`;
  }
  // kind: "lesson" or "theology"; key: its number (or daniel, five-things).
  const linked = (kind, key) => data().filter(v => (v[kind] || []).map(String).includes(String(key)));
  const section = (kind, key) => { const list = linked(kind, key); return list.length ? `<section class="fot-visuals"><h2>${list.length > 1 ? 'Drawings' : 'Drawing'}</h2>${list.map(v => figure(v.id)).join('')}</section>` : ''; };
  // The drawing's own words as readable text, with each passage as a link.
  function explain(v) {
    const passages = x => typeof parseRef === 'function' && String(x).split(';').every(r => parseRef(r.trim()));
    const show = x => passages(x) ? refLinks(x) : typeof linkify === 'function' ? linkify(x) : e(x);
    let body;
    if (v.type === 'table') {
      body = `<div class="tblw"><table class="ltbl"><thead><tr>${(v.cols || []).map(c => `<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${v.items.map(row => `<tr>${row.map((c, i) => i ? `<td>${show(c)}</td>` : `<th>${e(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    } else {
      // A family tree item begins with its key and position; a time line item ends with past, present or future.
      const parts = item => (v.type === 'tree' ? item.slice(3) : item).filter(x => x && !/^(past|present|future)$/.test(x));
      body = `<ul>${v.items.map(item => { const [first, ...rest] = parts(item); return `<li><b>${show(first)}</b>${rest.map(x => ' — ' + show(x)).join('')}</li>`; }).join('')}</ul>`;
    }
    return `<section class="enc-sec"><h2>Explanation</h2>${v.label ? `<p><b>${e(v.label)}</b></p>` : ''}${body}${v.note ? `<p>${show(v.note)}</p>` : ''}</section>`;
  }
  // #/study/visuals shows every drawing; #/study/visuals/12 shows one, with its lessons.
  const GROUPS = [[1, 'Rightly Dividing and Interpretation'], [9, 'Genesis and Early History'], [19, 'The Gospel, Salvation and Eternity'], [29, 'Satan and Spiritual Warfare'], [38, 'The Life of Christ'], [48, 'The Church and Doctrine'], [58, 'Tabernacle and Worship'], [68, 'Prophecy'], [78, 'Angels and Heavenly Beings']];
  function page(id) {
    const crumb = typeof LessonView !== 'undefined' ? (byId(id) ? LessonView.crumb('#/study/visuals', 'Drawings') : LessonView.crumb('#/study', 'Study')) : '';
    const v = byId(id);
    if (!v) return `${crumb}<h1>Bible drawings</h1><p class="lead">${data().length} teaching drawings. Each one says whether it shows the Bible text, an interpretation or an illustration.</p>` +
      GROUPS.map(([from, name], i) => `<h2>${e(name)}</h2><div class="fot-gallery">${data().filter(x => x.id >= from && x.id < (GROUPS[i + 1]?.[0] || 1e4)).map(x => `<a href="#/study/visuals/${x.id}">${svg(x.id).replace(/<a [^>]*>|<\/a>/g, '')}<span>${e(x.title)}</span></a>`).join('')}</div>`).join('');
    const links = (v.lesson || []).map(n => [n === 'daniel' ? 'daniel-9-seventy-weeks' : n === 'five-things' ? 'five-things-to-know-to-be-saved' : n, typeof LESSONS !== 'undefined' && LESSONS.find(l => l[0] === +n)?.[1] || (n === 'daniel' ? 'Daniel 9: the Seventy Weeks' : n === 'five-things' ? 'Five Things People Need to Know' : 'Lesson ' + n)])
      .map(([to, name]) => `<a class="chip" href="#/study/lesson/${to}">${e(name)}</a>`).join('') + (v.theology || []).map(n => `<a class="chip" href="#/study/theo/${n}">Theology ${n}</a>`).join('');
    return `${crumb}<h1>${e(v.title)}</h1>${figure(v.id).replace(/<p><a class="chip" href="#\/study\/visuals\/\d+">Open this drawing<\/a><\/p>/, '')}${explain(v)}${links ? `<h2>Used in</h2><div class="row">${links}</div>` : ''}${typeof Encyclopedia !== 'undefined' ? Encyclopedia.drawingLinks(v) : ''}
      <p class="row">${byId(v.id - 1) ? `<a class="btn" href="#/study/visuals/${v.id - 1}">← Previous drawing</a> ` : ''}${byId(v.id + 1) ? `<a class="btn" href="#/study/visuals/${v.id + 1}">Next drawing →</a>` : ''}</p>`;
  }
  if (typeof document !== 'undefined' && document.head) {
    const style = document.createElement('style');
    style.textContent = `
.fot-visual{margin:0 0 1.5rem}
.fot-visual>svg{display:block;width:100%;height:auto;max-height:calc(100vh - 40px);border:1px solid var(--line);border-radius:14px}
.fot-visual a.ref:hover text,.fot-visual a.ref:focus text{text-decoration:underline}
@media(max-width:700px){.fot-visual{overflow-x:auto}.fot-visual>svg{min-width:680px}.fot-visual-cap{position:sticky;left:0}}
.fot-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.fot-gallery>a{display:block;content-visibility:auto;contain-intrinsic-size:auto 190px;text-decoration:none;color:var(--ink)}
.fot-gallery svg{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:10px}
.fot-gallery span{display:block;padding:4px 2px}
#presentation-paper .fot-visual-cap{display:none!important}
.fot-visual-slide .lb{font-family:var(--fot-font);font-weight:700;fill:#fffdf4;stroke:#1b1f14;stroke-width:4px;paint-order:stroke;stroke-linejoin:round}
.fot-visual-slide .lb.dk{fill:#2a2f1d;stroke:#fff6dc}`;
    document.head.append(style);
  }
  return Object.freeze({ svg, figure, section, page, linked, get: byId, all: data });
})();
