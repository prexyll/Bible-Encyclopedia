// The Tribulation chart (owner approved, 2027-01-01): the Rapture, then seven years; seven seals across them, seven
// trumpets from the middle ending with the seventh seal, and seven vials at the end within the seventh trumpet. It is
// Bible Drawing 71, so it opens full screen, presents and prints like the other drawings. Words: data/tribulation.js.
// The pictures are the parts of the prophecy drawings (js/scenes.js). Also loaded by fot-live.html.
const Trib = (() => {
  const lang = () => { if (typeof LANG !== 'undefined') return LANG; try { return localStorage.getItem('be-lang') || 'en'; } catch { return 'en'; } };
  const L = () => ({ tl: 1, ceb: 2 })[lang()] || 0;
  const W = key => TRIBULATION.words[key][L()];
  const J = series => TRIBULATION.judgments[series].map(([name, body, ref]) => ({ name: name[L()], body: body[L()], ref }));
  const notes = kind => TRIBULATION.notes[kind].map(n => n[L()]);
  const esc_ = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // A reference in the reader's language ("Apocalipsis 6:1-2").
  const local = ref => { const ed = { tl: 'ADB', ceb: 'BUGNA' }[lang()]; return ed ? ref.replace(/^Revelation/, typeof bookName === 'function' ? bookName(66, ed) : ed === 'ADB' ? 'Pahayag' : 'Bugna') : ref; };
  const SERIES = ['seals', 'trumpets', 'vials'], ONE = { seals: 'seal', trumpets: 'trumpet', vials: 'vial' };
  const HUE = { seals: '#c4503c', trumpets: '#b8860b', vials: '#9a5cb8' };
  const DEEP = { seals: '#a83a28', trumpets: '#7d5a00', vials: '#7d3f9c' }; // the same colours, dark enough under white letters

  // ---------- the 21 pictures ----------
  const SEAL_VIEW = [[7, 262, 211, 185], [207, 274, 211, 173], [393, 277, 211, 170], [601, 254, 211, 193], [49, 50, 161, 176], [326, 70, 164, 141], [603, 82, 134, 99]].map(v => v.join(' '));
  const TRUMPET_VIEW = ['20 255 96 175', '122 278 104 154', '250 232 84 200', '326 255 112 178', '460 262 102 172', '576 256 106 178', '670 280 130 150'];
  const VIAL_VIEW = ['30 322 66 112', '122 345 106 88', '243 286 92 148', '338 286 124 150', '462 288 102 144', '574 336 102 98', '690 282 96 152'];
  const drawn = {};
  let copies = 0;
  function picture(series, i, at = '') {
    if (typeof SCENES === 'undefined' || typeof DOMParser === 'undefined') return '';
    const made = drawn[series] ||= (() => {
      const doc = new DOMParser().parseFromString(`<div>${Art.svg(SCENES[series]())}</div>`, 'text/html'), svg = doc.querySelector('svg');
      return { defs: [...svg.querySelectorAll('defs')].map(x => x.outerHTML).join(''), parts: [...svg.querySelectorAll('g.part')].map(g => { g.querySelectorAll('text').forEach(x => x.remove()); g.removeAttribute('class'); g.removeAttribute('style'); g.removeAttribute('data-p'); return g.outerHTML; }) };
    })();
    // Every copy has names of its own, so a hidden copy can never take the colours away from a shown one.
    const own = 't' + ++copies, body = (made.defs + made.parts[i]).replace(/\bid="([^"]+)"/g, `id="${own}$1"`).replace(/url\(#/g, `url(#${own}`).replace(/href="#/g, `href="#${own}`);
    const view = ({ seals: SEAL_VIEW, trumpets: TRUMPET_VIEW, vials: VIAL_VIEW })[series][i];
    return `<svg ${at} viewBox="${view}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`;
  }

  // ---------- drawing helpers ----------
  const width = (s, size) => [...s].reduce((n, c) => n + (/[ .,:;'’!|ijlt()-]/.test(c) ? .3 : /[MWmw—]/.test(c) ? .85 : /[A-Z0-9]/.test(c) ? .62 : .52), 0) * size;
  function wrap(text, max, size, bold = false) {
    if (bold) max /= 1.09; // bold letters are wider
    const out = [''];
    for (const word of String(text).split(' ')) { const next = out.at(-1) ? `${out.at(-1)} ${word}` : word; if (out.at(-1) && width(next, size) > max) out.push(word); else out[out.length - 1] = next; }
    return out.map(l => l.replace(/\u00a0/g, ' '));
  }
  const text = (x, y, s, size, { fill = 'var(--ink)', anchor = 'middle', bold = false } = {}) => `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${esc_(s)}</text>`;
  // Wrapped to a width and, if it would need more lines than it may have, set smaller.
  let least = 9; // in a picture 960 wide no letter is smaller than 14, as in the other Bible Drawings
  function para(x, y, s, max, size, o = {}, most = 9) {
    let lines = wrap(s, max, size, o.bold);
    while ((lines.length > most || lines.some(l => width(l, size) > (o.bold ? max / 1.09 : max))) && size > least) lines = wrap(s, max, size -= .5, o.bold);
    return lines.map((l, i) => text(x, y + i * size * 1.2, l, size, o)).join('');
  }
  const line = (x1, y1, x2, y2, stroke = 'var(--ink)', w = 2, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" ${more}/>`;
  const rect = (x, y, w, h, fill, stroke = 'none', more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" ${more}/>`;
  const sheetOf = (w, h, inner, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc_(title)}" font-family="inherit"><rect width="${w}" height="${h}" rx="14" fill="var(--bg)"/>${inner}</svg>`;

  const tag = (series, x, y, w, size) => { const lines = wrap(W(series), w - 10, size), h = lines.length * size * 1.2 + 8; return rect(x, y, w, h, DEEP[series]) + lines.map((l, i) => text(x + w / 2, y + size + 2 + i * size * 1.2, l, size, { bold: true, fill: '#fff' })).join(''); };

  // ---------- the whole seven years, 960 × 540 ----------
  // Also the slide on a projector: no letter under 16 (21 on a screen 720 high), the names 17 and more.
  function overview() {
    least = 16;
    const x0 = 78, x1 = 826, half = (x0 + x1) / 2, sw = (x1 - x0) / 7, tw = (x1 - half) / 7, base = 282, seals = J('seals'), side = x1 + 12, sideW = 116;
    let o = para(480, 33, W('title'), 936, 29, { bold: true, fill: 'var(--gold)' }, 1);
    // The Rapture, before the seven years.
    o += `<path d="M26 ${base}V134H8L37 92L66 134H48V${base}Z" fill="var(--panel)" stroke="var(--gold)" stroke-width="2"/>` + `<text transform="translate(43 206) rotate(-90)" font-size="18" font-weight="700" text-anchor="middle" fill="var(--ink)">${esc_(W('rapture'))}</text>`;
    o += rect(x0, 46, half - x0 - 3, 46, 'var(--panel)') + para((x0 + half) / 2, 76, W('first'), half - x0 - 12, 22, { bold: true }, 1);
    o += rect(half + 3, 46, x1 - half - 3, 46, 'var(--panel)', 'var(--gold)') + para((half + x1) / 2, 66, W('final'), x1 - half - 14, 20, { bold: true }, 1) + para((half + x1) / 2, 86, W('great'), x1 - half - 14, 18, { bold: true }, 1);
    // Seven seals; the names stand low in the arcs, where they are wide.
    seals.forEach((s, i) => { const a = x0 + sw * i, c = a + sw / 2;
      o += `<path d="M${a} ${base}C${a} ${base - 220} ${a + sw} ${base - 220} ${a + sw} ${base}" fill="${HUE.seals}" fill-opacity=".13" stroke="${HUE.seals}" stroke-width="3" stroke-dasharray="9 4"/>` + text(c, 158, String(i + 1), 30, { bold: true }) + para(c, 200, s.name, sw - 20, 17.5, {}, 3); });
    o += line(half, 262, half, base, 'var(--ink)', 2, 'stroke-dasharray="6 5"') + tag('seals', side, 146, sideW, 18);
    // Trumpets: from the middle, ending with the seventh seal.
    J('trumpets').forEach((_, i) => { const a = half + tw * i; o += `<path d="M${a} ${base}C${a + 3} ${base + 64} ${a + tw - 3} ${base + 64} ${a + tw} ${base}" fill="${HUE.trumpets}" fill-opacity=".16" stroke="${HUE.trumpets}" stroke-width="3" stroke-dasharray="7 4"/>` + text(a + tw / 2, base + 31, String(i + 1), 22, { bold: true }); });
    o += tag('trumpets', side, base + 24, sideW, 18);
    // Vials: at the end, within the seventh trumpet, drawn larger so they can be numbered.
    const vw = 42, vx = x1 - vw * 7, vy = base + 88;
    o += `<path d="M${x1 - tw} ${base + 50}L${vx} ${vy - 6}M${x1} ${base + 50}V${vy - 6}" fill="none" stroke="${HUE.vials}" stroke-width="2" stroke-dasharray="3 5"/>`;
    J('vials').forEach((_, i) => { const a = vx + vw * i; o += `<path d="M${a} ${vy}C${a + 3} ${vy + 48} ${a + vw - 3} ${vy + 48} ${a + vw} ${vy}" fill="${HUE.vials}" fill-opacity=".18" stroke="${HUE.vials}" stroke-width="3"/>` + text(a + vw / 2, vy + 25, String(i + 1), 21, { bold: true }); });
    o += line(vx, vy, x1, vy, HUE.vials, 3) + tag('vials', side, vy, sideW, 18);
    o += line(x0, base, x1, base, 'var(--ink)', 4);
    const dot = x => `<circle cx="${x}" cy="${base}" r="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>`;
    // The first half: the two witnesses through it, the covenant, and the sealing before sea and trees are hurt.
    const left = half - x0 - 14, at = ref => ` (${local(ref).replace(/ /g, '\u00a0')})`; // a reference is never divided
    o += line(x0, base + 15, half - 5, base + 15, 'var(--gold)', 7) + para(x0 + 4, base + 41, W('witnesses') + at('Revelation 11:3-12'), left, 18, { anchor: 'start', bold: true }, 2);
    o += para(x0 + 4, base + 94, W('covenant') + at('Daniel 9:27'), left, 18, { anchor: 'start' }, 2) + para(x0 + 4, base + 147, W('sealed') + at('Revelation 7:1-8'), left, 18, { anchor: 'start' }, 2);
    // The middle of the week: a line down from it to its words.
    o += line(half, base + 8, half, base + 182, 'var(--ink)', 2) + para(half + 9, base + 157, W('abomination') + at(`Daniel 9:27; ${lang() === 'en' ? 'Matthew' : 'Mateo'} 24:15-16`).replace(';\u00a0', '; '), 950 - half, 18, { anchor: 'start', bold: true }, 2);
    // The great multitude: between seals 6 and 7, with no time of its own. One line, above the arcs.
    const m = x0 + sw * 6;
    o += line(m, 116, m, base - 14, 'var(--ink)', 1.5) + `<path d="M${m} ${base - 4}l7 -11h-14z" fill="var(--ink)"/>` + para(952, 110, W('multitude'), 860, 17, { anchor: 'end' }, 1);
    o += dot(x0) + dot(half) + `<circle cx="${x1}" cy="${base}" r="8" fill="var(--ink)"/>` + para(side + 2, base - 44, W('returns'), sideW, 18, { anchor: 'start', bold: true }, 2) + para(side + 2, base + 6, local('Revelation 19'), sideW, 16, { anchor: 'start' }, 1);
    o += line(x0, 486, x1, 486, 'var(--gold)', 3) + line(x0, 476, x0, 487, 'var(--gold)', 3) + line(x1, 476, x1, 487, 'var(--gold)', 3) + rect(half - 66, 473, 132, 26, 'var(--bg)') + text(half, 493, W('years'), 22, { bold: true });
    o += para(480, 516, W('label'), 944, 16.5, {}, 2);
    return sheetOf(960, 540, o, W('title'));
  }

  // The same seven years from top to bottom, for an upright phone: seals on the left, trumpets and vials on the right.
  function phone() {
    least = 9;
    const y0 = 100, step = 112, half = y0 + step * 3.5, y1 = y0 + step * 7, ty = (y1 - half) / 7, seals = J('seals');
    let o = para(180, 22, W('title'), 340, 16, { bold: true, fill: 'var(--gold)' }, 3) + rect(110, 64, 140, 24, 'var(--panel)', 'var(--gold)') + text(180, 81, `↑ ${W('rapture')}`, 13, { bold: true });
    seals.forEach((s, i) => { const y = y0 + step * i; o += rect(8, y + 2, 150, step - 4, 'var(--panel)', HUE.seals, 'stroke-width="2"') + text(83, y + 26, `${W('seal')} ${i + 1}`, 15, { bold: true, fill: HUE.seals }) + para(83, y + 46, s.name, 138, 14, {}, 3) + text(83, y + step - 12, local(s.ref), 11, { fill: 'var(--mut)' }); });
    o += line(170, y0, 170, y1, 'var(--ink)', 3) + line(160, half, 352, half, 'var(--ink)', 2, 'stroke-dasharray="6 5"');
    o += rect(184, y0 + 2, 168, 28, 'var(--panel)') + text(268, y0 + 21, W('first'), 14, { bold: true });
    o += para(268, y0 + 60, W('covenant'), 160, 13, {}, 2) + para(268, y0 + 110, W('witnesses'), 160, 14, { bold: true }, 3) + text(268, y0 + 162, local('Revelation 11:3-12'), 11, { fill: 'var(--mut)' }) + para(268, y0 + 210, W('sealed'), 160, 13, {}, 2) + text(268, y0 + 245, local('Revelation 7:1-8'), 11, { fill: 'var(--mut)' });
    o += rect(184, half - 70, 168, 64, 'var(--bg)', 'var(--gold)') + para(268, half - 52, W('abomination'), 158, 12, { bold: true }, 4);
    o += rect(184, half + 6, 168, 28, 'var(--panel)', 'var(--gold)') + para(268, half + 25, W('final'), 160, 14, { bold: true }, 1);
    J('trumpets').forEach((s, i) => { const y = half + 40 + (y1 - half - 40) / 7 * i, h = (y1 - half - 40) / 7; o += rect(184, y + 1, i === 6 ? 74 : 168, h - 2, 'var(--panel)', HUE.trumpets) + para(i === 6 ? 221 : 268, y + 15, `${i + 1}. ${s.name}`, i === 6 ? 68 : 158, 12, {}, 2); });
    const h = (y1 - half - 40) / 7;
    o += rect(262, y1 - h + 1, 90, h - 2, HUE.vials, 'none', 'fill-opacity=".25"') + para(307, y1 - h + 15, W('vials'), 84, 11, { bold: true }, 3);
    const m = y0 + step * 6;
    o += `<path d="M170 ${m}l10 -6v12z" fill="var(--ink)"/>` + para(8, y1 + 22, `▲ ${W('multitude')}`, 340, 12.5, { anchor: 'start' }, 2) + para(180, y1 + 62, `● ${W('returns')} — ${local('Revelation 19')}`, 340, 14, { bold: true }, 1);
    o += para(180, y1 + 88, W('label'), 344, 12, { fill: 'var(--mut)' }, 5);
    return sheetOf(360, y1 + 160, o, W('title'));
  }

  // ---------- one series on paper, 960 × 596: four pictures and three ----------
  function panel(series) {
    least = 14;
    let o = para(480, 34, W(series), 920, 26, { bold: true }, 1) + para(480, 60, local(W(series + 'Where')), 930, 16, {}, 1);
    J(series).forEach((s, i) => {
      const w = 228, x = i < 4 ? 12 + i * 236 : 130 + (i - 4) * 236, y = i < 4 ? 82 : 336, h = 248;
      o += rect(x, y, w, h, 'var(--panel)', HUE[series], 'stroke-width="2"') + rect(x + 34, y + 6, w - 40, 76, '#c9d3e4') + picture(series, i, `x="${x + 34}" y="${y + 6}" width="${w - 40}" height="76"`);
      o += `<circle cx="${x + 18}" cy="${y + 20}" r="13" fill="${DEEP[series]}"/>` + text(x + 18, y + 25, String(i + 1), 15, { bold: true, fill: '#fff' });
      // A long name takes a second line, and the description starts below it.
      const more = (wrap(s.name, w - 10, 17, true).length - 1) * 20;
      o += para(x + w / 2, y + 101, s.name, w - 10, 17, { bold: true }, 2) + para(x + w / 2, y + 122 + more, s.body, w - 12, 16, {}, more ? 4 : 5) + text(x + w / 2, y + h - 8, local(s.ref), 15, { bold: true });
    });
    return sheetOf(960, 596, o, W(series));
  }
  // ---------- for a projector: two judgments to a slide, in large letters ----------
  function pair(series, from) {
    least = 20;
    const some = J(series).slice(from, from + 2);
    let o = '';
    some.forEach((s, k) => {
      const w = 464, x = some.length > 1 ? 10 + k * 476 : 248, i = from + k;
      o += rect(x, 8, w, 486, 'var(--panel)', HUE[series], 'stroke-width="3"') + rect(x + 60, 18, w - 76, 178, '#c9d3e4') + picture(series, i, `x="${x + 60}" y="18" width="${w - 76}" height="178"`);
      o += `<circle cx="${x + 32}" cy="44" r="23" fill="${DEEP[series]}"/>` + text(x + 32, 54, String(i + 1), 28, { bold: true, fill: '#fff' });
      const more = (wrap(s.name, w - 24, 34, true).length - 1) * 41;
      o += para(x + w / 2, 232, s.name, w - 24, 34, { bold: true }, 2) + para(x + w / 2, 278 + more, s.body, w - 24, 31, {}, more ? 4 : 5) + text(x + w / 2, 480, local(s.ref), 26, { bold: true });
    });
    return sheetOf(960, 552, o + para(480, 520, local(W(series + 'Where')), 940, 20, {}, 2), W(series));
  }
  const slides = () => SERIES.flatMap(series => [0, 2, 4, 6].map(from => ({ title: `${W(series)} · ${from < 6 ? `${from + 1}–${from + 2}` : 7}`, svg: pair(series, from) })));

  const NOTE = [['statedH', 'stated'], ['readH', 'read'], ['witnessH', 'flight'], ['rev8H', 'rev8'], ['rev11H', 'rev11']];
  const noteList = () => NOTE.map(([head, kind]) => ({ head: local(W(head)), lines: notes(kind), kind }));

  // ---------- on the page, under the chart: every judgment as text with its picture, readable at any size ----------
  function html() {
    const links = ref => typeof refLinks === 'function' && L() === 0 ? refLinks(ref) : esc_(local(ref));
    return `<div class="trib-list">${SERIES.map(series => `<section class="enc-sec" data-series="${series}" style="--hue:${HUE[series]}"><h2>${esc_(W(series))}</h2><p class="trib-where">${esc_(local(W(series + 'Where')))}</p><ol>${J(series).map((s, i) =>
      `<li><span class="trib-pic">${picture(series, i)}</span><b>${esc_(W(ONE[series]))} ${i + 1}. ${esc_(s.name)}</b><i hidden>: </i><span>${esc_(s.body)}</span> <span class="refs">${links(s.ref)}</span></li>`).join('')}</ol></section>`).join('')}
      ${noteList().map(n => `<section class="enc-sec" data-note="${n.kind}"><h2>${esc_(n.head)}</h2><ul>${n.lines.map(x => `<li>${esc_(x)}</li>`).join('')}</ul></section>`).join('')}
      ${L() ? `<p class="meta">${esc_(W('translation'))}</p>` : ''}</div>`;
  }
  if (typeof document !== 'undefined' && document.head) {
    const style = document.createElement('style');
    style.textContent = `.trib-list ol{list-style:none;margin:.6rem 0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.trib-list ol>li{display:flex;flex-direction:column;gap:.25em;padding:10px;border:2px solid var(--hue);border-radius:12px;background:var(--panel)}
.trib-where{font-size:.9em;color:var(--mut)}
.trib-pic{display:block;height:150px;border-radius:8px;background:#c9d3e4}.trib-pic svg{display:block;width:100%;height:100%}`;
    document.head.append(style);
  }
  return { overview, phone, panel, slides, html, notes: noteList, word: W, judgments: J, local };
})();
