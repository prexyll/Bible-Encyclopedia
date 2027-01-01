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
  // paths: "1 / 2 3 4 / 5 6" starts at box 1 and parts into two ways. aside: a box that is not one of the steps.
  function ways(v) {
    const [[first], ...cols] = v.paths.split('/').map(g => g.trim().split(/\s+/).map(n => v.items[n - 1])), w = (912 - 60 * (cols.length - 1)) / cols.length, top = TOP + 78;
    const put = ([title, body, ref], x, y, w, h, stroke) => rect(x, y, w, h, { stroke }) + block(x, y, w, h, { title, body, ref, size: 18 });
    return put(first, 260, TOP, 440, 70) + cols.map((col, c) => {
      const x = 24 + c * (w + 60), h = (BOTTOM - top - 30) / col.length - 20, stroke = ['#6f9a4e', '#b4694a'][c];
      return path(`M480,${TOP + 70}V${TOP + 84}H${x + w / 2}`) + col.map((item, i) => { const y = top + 30 + i * (h + 20) ; return arrow(x + w / 2, i ? y - 20 : TOP + 84, x + w / 2, y - 2) + put(item, x, y, w, h, stroke); }).join('');
    }).join('');
  }
  const flow = v => v.paths ? ways(v) : grid(v.items, ([title, body, ref], x, y, w, h, q) => {
    const yy = y + (q.h - h) / 2, next = q.at + 2 === +v.aside;
    if (q.at + 1 === +v.aside) return rect(x, yy, w, h, { dash: true, stroke: 'var(--mut)' }) + block(x, yy, w, h, { title, body, ref });
    let out = rect(x, yy, w, h) + circle(x + 18, yy + 2, 13) + text(x + 18, yy + 7, q.at + 1, 15, { bold: true }) + block(x, yy + 12, w, h - 14, { title, body, ref });
    if (next) return out;
    if (q.k < q.n - 1) out += arrow(x + w + 3, yy + h / 2, x + w + q.gapX - 4, yy + h / 2);
    else if (q.row < q.rows - 1) {
      const below = split(v.items.length)[q.row + 1], to = (W - (below * (w + q.gapX) - q.gapX)) / 2 + w / 2; // the next row may be shorter
      out += path(`M${x + w / 2},${yy + h}v${q.gapY / 2}H${r(to)}`) + arrow(to, yy + h + q.gapY / 2, to, yy + h + q.gapY - 2);
    }
    return out;
  }, 26);
  const cards = v => grid(v.items, ([title, body, ref], x, y, w, h, q) => rect(x, y + (q.h - h) / 2, w, h) + block(x, y + (q.h - h) / 2, w, h, { title, body, ref }), 14);

  const refCell = (v, c) => c !== '' && refsOf(c).every(q => v.all.includes(q));
  // The first column names the point and the others stand side by side (Israel and the Church).
  const compares = v => v.cols[0] === '' || v.cols[0] === 'Point';
  function table(v) {
    const n = v.cols.length, first = n > 2 ? .2 : .5, widths = v.cols.map((_, i) => 912 * (n > 2 ? (i ? (1 - first) / (n - 1) : first) : 1 / n));
    const x = i => 24 + widths.slice(0, i).reduce((a, b) => a + b, 0), head = 38;
    // Taller rows for longer text.
    const need = v.items.map(row => Math.max(...row.map((c, i) => wrap(c, widths[i] - 16, 16).length))), total = need.reduce((a, b) => a + b + .6, 0);
    const side = i => compares(v) && i ? ['#5b93b8', '#6f9a4e', '#b98a4a'][i - 1] : '';
    let y = TOP + head, out = v.cols.map((c, i) => rect(x(i), TOP, widths[i], head, { fill: 'var(--p2)', stroke: 'none', rx: 0 }) + rect(x(i), TOP + head - 3, widths[i], 3, { fill: side(i) || 'var(--gold)', stroke: 'none', rx: 0 }) + block(x(i), TOP, widths[i], head - 2, { title: c, size: 17 })).join('');
    v.items.forEach((row, k) => {
      const h = (BOTTOM - TOP - head) * (need[k] + .6) / total;
      out += row.map((c, i) => {
        const isRef = refCell(v, c);
        return rect(x(i), y, widths[i], h, { rx: 0, stroke: 'none', fill: k % 2 ? 'var(--panel)' : 'var(--bg)' }) + (side(i) ? rect(x(i), y, 3, h, { fill: side(i), stroke: 'none', rx: 0 }) : '') + rect(x(i), y + h - 1, widths[i], 1, { fill: 'var(--line)', stroke: 'none', rx: 0 }) + block(x(i), y, widths[i], h, isRef ? { ref: c } : i ? { body: c } : { title: c, size: 17 });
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

  const artist = v => typeof FOTDrawingArt !== 'undefined' && FOTDrawingArt.artist[v.id] ? ' ' + e(FOTDrawingArt.artist[v.id]) : '';
  const LAYOUT = { flow, cards, table, line: timeline, tree, scene, art: v => (typeof FOTVisualArt !== 'undefined' ? FOTVisualArt[v.art] : null)?.(v, { text, block, rect, path, circle, arrow, TOP, BOTTOM }) || '' };

  // Who draws it: the first redrawn pictures, the pictures made from the drawing's own words, or the plain layouts below.
  const first = id => typeof FOTDrawingArt !== 'undefined' && FOTDrawingArt.ids.includes(+id), later = id => typeof FOTDrawingPics !== 'undefined' && FOTDrawingPics.ids.includes(+id);
  const redrawn = id => first(id) || later(id);
  const small = (id, how) => first(id) ? FOTDrawingArt[how](+id) : later(id) ? FOTDrawingPics[how](byId(id)) : '';
  // Drawing 71 is the Tribulation chart (js/tribulation.js), drawn in the reader's language.
  const chart = v => v.art === 'tribulation' && typeof Trib !== 'undefined';
  // One picture, for slides, Live Output, full screen and wide pages.
  function svg(id) {
    const v = byId(id);
    if (!v) return '';
    if (chart(v)) return Trib.overview();
    if (first(id)) return FOTDrawingArt.svg(+id);
    if (later(id)) return FOTDrawingPics.svg(v);
    const note = wrap(v.note || '', 900, 15), label = v.label || '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(v.title)}" font-family="inherit"><desc>${e(label)}. ${e(v.note || '')}</desc>
      <rect width="${W}" height="${H}" rx="14" fill="var(--bg)"/>${block(20, 8, 920, 52, { title: v.title, size: 27, color: 'var(--gold)' })}
      ${LAYOUT[v.type](v)}
      ${text(480, 501, label, 15, { bold: true, fill: 'var(--gold)' })}${note.slice(0, 2).map((l, i) => text(480, 518 + i * 16, l, note.length > 1 ? 13.5 : 15, { fill: 'var(--mut)' })).join('')}</svg>`;
  }
  const refHtml = s => typeof refLinks === 'function' ? refLinks(s) : e(s);
  // A table on a page is a real table: it can be read aloud, copied, enlarged and turned for a phone.
  function tableHtml(v) {
    const num = v.cols.map((_, i) => v.items.every(row => /^\d+$/.test(row[i]))), ref = v.cols.map((_, i) => v.items.every(row => refCell(v, row[i])));
    const at = i => num[i] ? ' class="n"' : ref[i] ? ' class="r"' : '', cell = c => refCell(v, c) ? `<span class="bt-ref">${refHtml(c)}</span>` : e(c);
    return `<div class="bt${compares(v) ? ' cmp' : ''}"><div class="bt-in"><h3>${e(v.title)}</h3><table><thead><tr>${v.cols.map((c, i) => `<th scope="col"${at(i)}>${e(c)}</th>`).join('')}</tr></thead><tbody>${v.items.map(row => `<tr>${row.map((c, i) => i ? `<td${at(i)}>${cell(c)}</td>` : `<th scope="row"${at(i)}>${cell(c)}</th>`).join('')}</tr>`).join('')}</tbody></table><p class="bt-note"><b>${e(v.label)}</b><span>${e(v.note)}</span></p></div></div>`;
  }
  // On an upright phone the words of a drawing stand under its picture, in letters of the page's own size.
  function words(v) {
    const line = v.type === 'line', last = (v.paths || '').split('/').map(g => +g.trim().split(/\s+/).at(-1)); // no arrow from one way to the other
    return `<ol class="fv-words ${v.type}${v.paths ? ' ways' : ''}">${v.items.map((item, i) => {
      const [when, title, body, ref, kind] = line ? item : ['', ...v.type === 'tree' ? item.slice(3) : item];
      const cls = [kind === 'future' && 'future', (last.includes(i + 1) || i + 2 === +v.aside) && 'end', i + 1 === +v.aside && 'aside'].filter(Boolean).join(' ');
      const pic = later(v.id) ? FOTDrawingPics.pic(v, i) : '';
      return `<li${cls || pic ? ` class="${cls}${pic ? ' has-pic' : ''}"` : ''}>${pic}${when ? `<em>${e(when)}</em>` : ''}<b>${e(title)}</b>${body ? `<span>${refCell(v, body) ? refHtml(body) : e(body)}</span>` : ''}${ref ? `<span class="refs">${refHtml(ref)}</span>` : ''}</li>`;
    }).join('')}</ol><p class="fv-note"><b>${e(v.label)}</b> ${e(v.note)}${artist(v)}</p>`;
  }
  function figure(id) {
    const v = byId(id);
    if (!v) return '';
    if (chart(v)) return `<figure class="fot-visual k-art has-phone" data-visual="${v.id}"><div class="fv-wide">${Trib.overview()}</div><div class="fv-phone">${Trib.phone()}${words(v)}</div><figcaption class="fot-visual-cap"><p>${refHtml(v.all.join('; '))}</p><p class="row"><button type="button" class="btn" data-fv-open="${v.id}">Full screen and zoom</button><a class="chip" href="#/study/visuals/${v.id}">Open this drawing</a></p></figcaption></figure>`;
    const phone = v.type === 'tree' && v.items[0].length < 6 || v.type === 'table' ? '' : `<div class="fv-phone">${later(id) && FOTDrawingPics.pic(v, 0) ? '' : redrawn(id) ? small(id, 'phone') : v.type === 'art' || v.type === 'scene' ? svg(id).replace(/<a [^>]*>|<\/a>/g, '') : ''}${words(v)}</div>`;
    return `<figure class="fot-visual k-${v.type}${phone ? ' has-phone' : ''}" data-visual="${v.id}">${v.type === 'table' ? tableHtml(v) : `<div class="fv-wide">${svg(v.id)}</div>${phone}`}<figcaption class="fot-visual-cap"><p>${refHtml(v.all.join('; '))}</p><p class="row"><button type="button" class="btn" data-fv-open="${v.id}">Full screen and zoom</button><a class="chip" href="#/study/visuals/${v.id}">Open this drawing</a></p></figcaption></figure>`;
  }

  // ---------- Gallery: each picture is drawn only when it comes near the screen ----------
  const KIND = { art: 'Illustration', scene: 'Illustration', flow: 'Flowchart', line: 'Time chart', tree: 'Family tree', table: 'Table', cards: 'Chart' };
  const tableThumb = v => `<span class="tt" style="--n:${Math.min(3, v.cols.length)}">${v.cols.slice(0, 3).map(c => `<b>${e(c)}</b>`).join('')}${v.items.slice(0, 4).map(row => row.slice(0, 3).map((c, i) => `<span${i ? '' : ' class="h"'}>${e(c)}</span>`).join('')).join('')}</span>`;
  const thumb = id => { const v = byId(id); return v.type === 'table' ? tableThumb(v) : small(id, 'thumb') || svg(id).replace(/<a [^>]*>|<\/a>/g, ''); };
  const drawThumb = box => { if (!box.firstChild) box.innerHTML = thumb(box.dataset.fvThumb); };
  const waitingThumbs = () => document.querySelectorAll('[data-fv-thumb]:empty');
  let near = null, asked = false;
  function wake() {
    asked = false;
    if (typeof IntersectionObserver === 'undefined') return void waitingThumbs().forEach(drawThumb);
    near ||= new IntersectionObserver(list => { for (const x of list) if (x.isIntersecting) { near.unobserve(x.target); drawThumb(x.target); } }, { rootMargin: '300px' });
    waitingThumbs().forEach(box => near.observe(box));
  }
  const card = (v, small = KIND[v.type]) => {
    if (!asked) { asked = true; setTimeout(wake, 0); } // the page puts the text in place first
    return `<a href="#/study/visuals/${v.id}"><span class="tc-p${redrawn(v.id) && v.type !== 'table' ? ' cut' : ''}" data-fv-thumb="${v.id}" aria-hidden="true"></span><span class="tc-n">${e(v.title)}<small>${e(small)}</small></span></a>`;
  };

  // ---------- Full screen with zoom ----------
  function open(id) {
    const v = byId(id), box = document.createElement('dialog');
    if (!v || !box.showModal) return;
    let ours = false, zoom = 1, least = 1;
    box.className = 'fv-view'; box.setAttribute('aria-label', v.title);
    box.innerHTML = `<div class="fv-bar"><b>${e(v.title)}</b><button type="button" data-z="out" aria-label="Smaller">−</button><output aria-live="polite"></output><button type="button" data-z="in" aria-label="Larger">+</button><button type="button" data-z="fit">Whole picture</button><button type="button" data-z="close">Close</button></div><div class="fv-stage" tabindex="0"><div class="fv-page">${v.type === 'table' ? tableHtml(v) : svg(id)}</div></div>`;
    const stage = box.querySelector('.fv-stage'), page = box.querySelector('.fv-page'), out = box.querySelector('output');
    const base = () => v.type === 'table' ? Math.min(stage.clientWidth, 1500) : Math.min(stage.clientWidth, stage.clientHeight * 16 / 9);
    // Zooms around a point of the stage, so that what is under the fingers stays there.
    function set(z, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
      const was = page.offsetWidth || 1, px = (stage.scrollLeft + x - page.offsetLeft) / was, py = (stage.scrollTop + y - page.offsetTop) / was;
      zoom = Math.max(1, Math.min(8, z)); page.style.width = Math.round(base() * zoom) + 'px';
      const now = page.offsetWidth;
      stage.scrollLeft = px * now + page.offsetLeft - x; stage.scrollTop = py * now + page.offsetTop - y;
      out.textContent = Math.round(zoom * 100) + '%';
    }
    const close = () => box.open && box.close();
    const changed = () => { if (ours && !document.fullscreenElement) close(); else set(zoom); };
    const resized = () => set(zoom);
    box.onclick = ev => {
      if (ev.target.closest('a')) return close();
      const z = ev.target.closest('[data-z]')?.dataset.z;
      if (z === 'close') close(); else if (z) set(z === 'in' ? zoom * 1.3 : z === 'out' ? zoom / 1.3 : 1);
    };
    box.onkeydown = ev => { const z = { '+': zoom * 1.3, '=': zoom * 1.3, '-': zoom / 1.3, 0: 1 }[ev.key]; if (z) { ev.preventDefault(); set(z); } ev.stopPropagation(); };
    stage.addEventListener('wheel', ev => { if (!ev.ctrlKey) return; ev.preventDefault(); const at = stage.getBoundingClientRect(); set(zoom * Math.exp(-ev.deltaY / 300), ev.clientX - at.left, ev.clientY - at.top); }, { passive: false });
    let apart = 0, from = 1;
    const span = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    stage.addEventListener('touchstart', ev => { if (ev.touches.length === 2) { apart = span(ev.touches); from = zoom; } }, { passive: true });
    stage.addEventListener('touchmove', ev => { if (ev.touches.length !== 2 || !apart) return; ev.preventDefault(); const at = stage.getBoundingClientRect(), t = ev.touches; set(from * span(t) / apart, (t[0].clientX + t[1].clientX) / 2 - at.left, (t[0].clientY + t[1].clientY) / 2 - at.top); }, { passive: false });
    box.onclose = () => {
      removeEventListener('hashchange', close); removeEventListener('resize', resized); document.removeEventListener('fullscreenchange', changed);
      if (ours && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      box.remove();
    };
    addEventListener('hashchange', close); addEventListener('resize', resized); document.addEventListener('fullscreenchange', changed);
    document.body.append(box); box.showModal();
    // On an upright phone the whole picture is too small to read: begin at a size whose letters can be read.
    least = v.type === 'table' ? 1 : Math.max(1, Math.min(4, 860 / base()));
    page.style.width = base() + 'px'; set(least); stage.scrollLeft = stage.scrollTop = 0; stage.focus();
    // Teaching Mode may be in full screen already; then leaving this view must not end it.
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => { if (box.open) ours = true; else document.exitFullscreen().catch(() => {}); }, () => {});
  }
  // kind: "lesson" or "theology"; key: its number (or daniel, five-things).
  const linked = (kind, key) => data().filter(v => (v[kind] || []).map(String).includes(String(key)));
  const section = (kind, key) => { const list = linked(kind, key); return list.length ? `<section class="fot-visuals"><h2>${list.length > 1 ? 'Drawings' : 'Drawing'}</h2>${list.map(v => figure(v.id)).join('')}</section>` : ''; };
  // The drawing's own words as readable text, with each passage as a link.
  function explain(v) {
    if (chart(v)) return Trib.html();
    const passages = x => typeof parseRef === 'function' && String(x).split(';').every(r => parseRef(r.trim()));
    const show = x => passages(x) ? refLinks(x) : typeof linkify === 'function' ? linkify(x) : e(x);
    let body;
    if (v.type === 'table') return ''; // the table above already has all its words, references and notes as text
    else {
      // A family tree item begins with its key and position; a time line item ends with past, present or future.
      const parts = item => (v.type === 'tree' ? item.slice(3) : item).filter(x => x && !/^(past|present|future)$/.test(x));
      body = `<ul>${v.items.map(item => { const [first, ...rest] = parts(item); return `<li><b>${show(first)}</b>${rest.map(x => ' — ' + show(x)).join('')}</li>`; }).join('')}</ul>`;
    }
    return `<section class="enc-sec fv-explain"><h2>Explanation</h2>${v.label ? `<p><b>${e(v.label)}</b></p>` : ''}${body}${v.note ? `<p>${show(v.note)}${artist(v)}</p>` : ''}</section>`;
  }
  // #/study/visuals shows every drawing; #/study/visuals/12 shows one, with its lessons.
  const GROUPS = [[1, 'Rightly Dividing and Interpretation'], [9, 'Genesis and Early History'], [19, 'The Gospel, Salvation and Eternity'], [29, 'Satan and Spiritual Warfare'], [38, 'The Life of Christ'], [48, 'The Church and Doctrine'], [58, 'Tabernacle and Worship'], [68, 'Prophecy'], [78, 'Angels and Heavenly Beings']];
  function page(id) {
    const crumb = typeof LessonView !== 'undefined' ? (byId(id) ? LessonView.crumb('#/study/visuals', 'Drawings') : LessonView.crumb('#/study', 'Study')) : '';
    const v = byId(id);
    if (!v) return `${crumb}<h1>Bible drawings</h1><p class="lead">${data().length} teaching drawings. Each one says whether it shows the Bible text, an interpretation or an illustration.</p>` +
      GROUPS.map(([from, name], i) => `<h2>${e(name)}</h2><div class="fot-gallery">${data().filter(x => x.id >= from && x.id < (GROUPS[i + 1]?.[0] || 1e4)).map(x => card(x)).join('')}</div>`).join('');
    const links = (v.lesson || []).map(n => [n === 'daniel' ? 'daniel-9-seventy-weeks' : n === 'five-things' ? 'five-things-to-know-to-be-saved' : n, typeof LESSONS !== 'undefined' && LESSONS.find(l => l[0] === +n)?.[1] || (n === 'daniel' ? 'Daniel 9: the Seventy Weeks' : n === 'five-things' ? 'Five Things People Need to Know' : 'Lesson ' + n)])
      .map(([to, name]) => `<a class="chip" href="#/study/lesson/${to}">${e(name)}</a>`).join('') + (v.theology || []).map(n => `<a class="chip" href="#/study/theo/${n}">Theology ${n}</a>`).join('');
    return `${crumb}<h1>${e(v.title)}</h1>${figure(v.id).replace(/<a class="chip" href="#\/study\/visuals\/\d+">Open this drawing<\/a>/, '')}${explain(v)}${links ? `<h2>Used in</h2><div class="row">${links}</div>` : ''}${typeof Encyclopedia !== 'undefined' ? Encyclopedia.drawingLinks(v) : ''}
      <p class="row">${byId(v.id - 1) ? `<a class="btn" href="#/study/visuals/${v.id - 1}">← Previous drawing</a> ` : ''}${byId(v.id + 1) ? `<a class="btn" href="#/study/visuals/${v.id + 1}">Next drawing →</a> ` : ''}<a class="btn" href="#/print/charts/drawing:${v.id}">Print this drawing</a></p>`;
  }
  if (typeof document !== 'undefined' && document.head) {
    document.addEventListener('click', ev => { const b = ev.target.closest?.('[data-fv-open]'); if (b) open(b.dataset.fvOpen); });
    addEventListener('beforeprint', () => waitingThumbs().forEach(drawThumb));
    const style = document.createElement('style');
    style.textContent = `

.fot-visual{margin:.8rem 0 1.5rem}
.fv-wide>svg{display:block;width:100%;height:auto;max-height:calc(100vh - 40px);border:1px solid var(--line);border-radius:14px}
.fot-visual a.ref:hover text,.fot-visual a.ref:focus text,.fv-view a.ref:hover text{text-decoration:underline}
.fv-phone{display:none}
.fot-visual .bt{border:1px solid var(--line);border-radius:14px;overflow:clip}
.fv-words{list-style:none;margin:.8rem 0;padding:0;counter-reset:w;display:grid;gap:26px}
.fv-words>li{position:relative;padding:.7em .8em .7em 1em;border-left:4px solid var(--gold);background:var(--panel);border-radius:0 10px 10px 0}
.fv-words b,.fv-words em,.fv-words>li>span{display:block}.fv-words em{font-style:normal;font-weight:700;color:var(--gold)}
.fv-words .refs{margin-top:.35em}.fv-words .future{border-left-style:dashed}
.fv-words.flow>li{counter-increment:w;padding-left:3em}.fv-words.flow>li:before{content:counter(w);position:absolute;left:.7em;top:.65em;width:1.7em;height:1.7em;line-height:1.7em;text-align:center;border-radius:50%;background:var(--gold);color:var(--bg);font-weight:700}
.fv-words.flow>.aside{border-left-style:dashed}.fv-words.flow>.aside:before,.fv-words.ways>li:before{display:none!important}.fv-words.flow>.aside,.fv-words.ways>li{padding-left:1em}
.fv-words.flow>li:not(:last-child):not(.end):after{content:"";position:absolute;left:50%;bottom:-19px;border:9px solid transparent;border-top-color:var(--gold);border-bottom:0}
.fv-words:not(.flow){gap:10px}.fv-words>.has-pic{display:block;min-height:74px;padding-left:88px!important}.fv-words .th-pic{position:absolute;left:10px;top:9px;width:68px;height:68px}.fv-words.flow>.has-pic:before{left:6px!important;top:6px!important;width:1.5em!important;height:1.5em!important;line-height:1.5em!important;font-size:.85em;z-index:1;box-shadow:0 0 0 2px var(--bg)}.fv-note{color:var(--mut)}
@media screen and (max-width:700px){
  .has-phone .fv-wide,.has-phone~.fv-explain{display:none}.fv-phone{display:block}
  .fv-phone>svg{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:12px}.fv-phone>svg.th-art .ld,.fv-phone>svg.th-art text{display:none}.fv-phone>svg.th-art .num text{display:block}
  .k-tree .fv-wide{overflow-x:auto}.k-tree .fv-wide>svg{min-width:860px;max-height:none}
}
.bt{margin:0;container-type:inline-size;background:var(--bg);color:var(--ink);font-family:var(--fot-font,"FOT Sans",Arial,sans-serif)}
.bt-in{font-size:16px;font-size:clamp(15.5px,2.05cqw,60px);line-height:1.35;padding:1em 1.4em;box-sizing:border-box}
.bt h3{margin:0 0 .5em;text-align:center;font-size:1.5em;line-height:1.2;color:var(--gold)}
.bt table{border-collapse:separate;border-spacing:0;width:100%}
.bt th,.bt td{padding:.42em .8em;text-align:left;vertical-align:middle;border-bottom:1px solid var(--line)}
.bt thead th{background:var(--p2);font-size:1.06em;border-bottom:3px solid var(--gold);vertical-align:bottom}
.bt thead th:first-child{border-top-left-radius:.5em}.bt thead th:last-child{border-top-right-radius:.5em}
.bt tbody tr:nth-child(even)>*{background:var(--panel)}.bt tbody tr:last-child>*{border-bottom:2px solid var(--gold)}
.bt .n{text-align:right;font-variant-numeric:tabular-nums;padding-right:2.6em}
.bt-ref{font-weight:700}.bt-ref a{white-space:nowrap;display:inline-block}
.bt-note{text-align:center;margin:.7em 0 0;font-size:.9em}.bt-note b,.bt-note span{display:block}.bt-note span{color:var(--mut)}
.bt.cmp{--a:#5b93b8;--b:#6f9a4e;--c:#b98a4a}.bt.cmp thead th,.bt.cmp tbody td{text-align:center}.bt.cmp tbody td{text-wrap:balance}
.bt.cmp th:first-child{width:17%}.bt.cmp thead th:first-child{background:none;border-bottom-color:var(--line)}
.bt.cmp thead th:nth-child(2){border-bottom-color:var(--a);background:rgba(91,147,184,.3)}.bt.cmp thead th:nth-child(3){border-bottom-color:var(--b);background:rgba(111,154,78,.3)}.bt.cmp thead th:nth-child(4){border-bottom-color:var(--c);background:rgba(185,138,74,.3)}
.bt.cmp tbody td:nth-child(2){background:rgba(91,147,184,.1);border-left:3px solid var(--a)}.bt.cmp tbody td:nth-child(3){background:rgba(111,154,78,.1);border-left:3px solid var(--b)}.bt.cmp tbody td:nth-child(4){background:rgba(185,138,74,.1);border-left:3px solid var(--c)}
@container (max-width:560px){
  .bt-in{padding:.8em .6em}.bt h3{font-size:1.3em}.bt th,.bt td{padding:.45em .4em}.bt .n{padding-right:.8em}
  .bt.cmp table,.bt.cmp tbody{display:block}.bt.cmp tr{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
  .bt.cmp thead{display:block}.bt.cmp thead th:first-child{display:none}
  .bt.cmp tbody th:first-child{grid-row:1;grid-column:1/-1;width:auto;text-align:center;background:var(--p2)}.bt.cmp tbody td{grid-row:2;border-bottom:0}
}
.fot-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:16px}
.fot-gallery>a{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel);color:var(--ink);text-decoration:none}
.fot-gallery>a:hover,.fot-gallery>a:focus-visible{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}
.tc-p{display:block;aspect-ratio:16/9;overflow:hidden;background:var(--bg)}.tc-p svg{display:block;width:100%;height:100%}
.tc-p.cut .ld,.tc-p.cut text{display:none}.tc-p.cut .num text{display:block}
.tc-n{padding:9px 12px 11px;font-weight:700;line-height:1.25}.tc-n small{display:block;font-weight:400;color:var(--mut);margin-top:2px}
.tt{display:grid;grid-template-columns:repeat(var(--n),1fr);height:100%;font-size:13.5px;line-height:1.2}
.tt>*{padding:5px 8px;border-bottom:1px solid var(--line);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;align-content:center}.tt b{background:var(--p2);color:var(--gold);border-bottom:2px solid var(--gold)}.tt .h{font-weight:700}
.fv-view{width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:var(--bg);color:var(--ink)}
.fv-view[open]{display:flex;flex-direction:column}
.fv-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line);background:var(--panel)}.fv-bar b{flex:1 1 180px}.fv-bar output{min-width:3.4em;text-align:center}
.fv-bar button{min-width:44px;min-height:44px;padding:0 14px;font:inherit;color:var(--ink);background:var(--p2);border:1px solid var(--gold);border-radius:8px;cursor:pointer}
.fv-stage{flex:1;min-height:0;overflow:auto;display:flex;touch-action:pan-x pan-y;overscroll-behavior:contain}.fv-page{margin:auto;flex:none}.fv-page>svg{display:block;width:100%;height:auto}
@media print{.fv-bar,.fot-visual [data-fv-open]{display:none!important}.fot-visual{break-inside:avoid}}
#presentation-paper .fot-visual-cap{display:none!important}
.fot-visual-slide .lb{font-family:var(--fot-font);font-weight:700;fill:#fffdf4;stroke:#1b1f14;stroke-width:4px;paint-order:stroke;stroke-linejoin:round}
.fot-visual-slide .lb.dk{fill:#2a2f1d;stroke:#fff6dc}`;
    document.head.append(style);
  }
  return Object.freeze({ svg, figure, card, open, section, page, linked, get: byId, all: data });
})();
