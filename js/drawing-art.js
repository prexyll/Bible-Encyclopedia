// The redrawn Bible drawings (owner-approved standard, v260). js/visuals.js shows them; the words of the page and all links
// come from data/visuals.js. fot-live.html uses this file too, so nothing here may depend on the app being there.
// Same canvas as js/visuals.js (960×540). Words use the theme colours; art colours are variables, so ink saving changes
// only the variables and never needs a second picture. Measured parts are worked out from the cubits in the KJV text.
const FOTDrawingArt = (() => {
  const HEX = { sky1: '#8fb7cf', sky2: '#f3e3b8', night1: '#141a33', night2: '#3d4270', hill1: '#8fa37a', hill2: '#6f8a58', land: '#7d9a5c', land2: '#5c7a44', sand: '#dcc08a', sand2: '#b9985f', earth: '#8b6b45',
    water: '#4f8fae', water2: '#2f6480', foam: '#cfe6ee', wood: '#a06a3a', wood2: '#7a4c27', wood3: '#c08a52', pitch: '#33251b', dark: '#1d1712', gold: '#dcb348', gold2: '#a87c1f', gold3: '#f6e09a', brass: '#b87c3c', brass2: '#7f5122',
    silver: '#cfd5da', silver2: '#8c969e', iron: '#737c84', iron2: '#474e55', clay: '#b4694a', linen: '#f4ecd6', linen2: '#cbbd98', blue: '#3f6fa3', purple: '#75487f', scarlet: '#b23a34', skin: '#c9976a', skin2: '#a87850', hair: '#3b281c',
    leaf: '#4d7a3c', leaf2: '#345a2a', leaf3: '#7ba358', fruit: '#c9483a', light: '#fff4c9', flame: '#ec8d34', flame2: '#f8cf5c', stone: '#b9b2a3', stone2: '#837c6e', line: '#2a2118', robe: '#4c7a86', robe2: '#8a5a3c' };
  const C = Object.fromEntries(Object.entries(HEX).map(([k, v]) => [k, `var(--d-${k},${v})`]));
  const K = { bg: 'var(--bg,#1e2417)', ink: 'var(--ink,#f3ead0)', gold: 'var(--gold,#e0b64f)', mut: 'var(--mut,#b9b08f)', panel: 'var(--panel,#2a3020)', line: 'var(--line,#4b5236)' };
  const e = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const r = n => Math.round(n * 10) / 10;
  const P = (d, fill = 'none', stroke = C.line, sw = 1, x = '') => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${x}/>`;
  const R = (x, y, w, h, fill, stroke = C.line, sw = 1, x2 = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''} ${x2}/>`;
  const O = (x, y, a, b, fill, stroke = C.line, sw = 1, x2 = '') => `<ellipse cx="${r(x)}" cy="${r(y)}" rx="${r(a)}" ry="${r(b)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''} ${x2}/>`;
  const G = (x, y, s, inner, flip) => `<g transform="translate(${r(x)} ${r(y)}) scale(${flip ? -s : s} ${s})">${inner}</g>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const T = (x, y, s, size = 14, o = {}) => `<text x="${r(x)}" y="${r(y)}" font-size="${size}" text-anchor="${o.a || 'middle'}" fill="${o.f || K.ink}"${o.b ? ' font-weight="700"' : ''}${o.i ? ' font-style="italic"' : ''}${o.halo ? ` stroke="${o.halo}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round"` : ''}>${e(s)}</text>`;
  const wide = (s, size, b) => [...s].reduce((n, c) => n + (/[ .,:;'’!|ijlt()-]/.test(c) ? .29 : /[MWmw—]/.test(c) ? .82 : /[A-Z0-9]/.test(c) ? .58 : .49), 0) * size * (b ? 1.06 : 1);
  function wrap(s, max, size, b) { const out = []; let l = ''; for (const w of String(s).split(' ')) { if (l && wide(l + ' ' + w, size, b) > max) { out.push(l); l = w; } else l += (l ? ' ' : '') + w; } return [...out, l]; }
  // What kind of statement each label makes. The letter works without colour, so it also prints in ink saving.
  const KIND = { B: ['The Bible says it', '#e0b64f', '#1e1a10'], R: ['Worked out or reconstructed', '#7fb0c6', '#10202a'], T: ['Teaching view', '#c79bd0', '#25122a'], A: ['Artist’s picture', '#cfc7b2', '#25221a'] };
  const mark = (x, y, k) => `<g class="ld"><circle cx="${r(x)}" cy="${r(y)}" r="8.5" fill="var(--k-${k},${KIND[k][1]})" stroke="${K.line}"/><text x="${r(x)}" y="${r(y + 4.3)}" font-size="12" font-weight="700" text-anchor="middle" fill="var(--k-t,${KIND[k][2]})">${k}</text></g>`;
  // A label: kind, title, words, reference. Returns the drawing; the height is in note.h.
  function note(x, y, w, k, title, body, ref, o = {}) {
    let at = y, out = mark(x + 9, y - 5, k);
    for (const l of wrap(title, w - 24, 15.5, true)) { out += T(x + 24, at, l, 15.5, { a: 'start', b: 1 }); at += 18; }
    if (body) for (const l of wrap(body, w - (o.flush ? 0 : 24), 14)) { out += T(x + 24, at - 1, l, 14, { a: 'start' }); at += 16.5; }
    if (ref) for (const l of wrap(ref, w - 24, 14)) { out += T(x + 24, at - 1, l, 14, { a: 'start', f: K.gold }); at += 16.5; }
    note.h = at - y; return out;
  }
  const lead = (x1, y1, x2, y2) => `<g class="ld">` + P(`M${r(x1)},${r(y1)}L${r(x2)},${r(y2)}`, 'none', K.gold, 1.3) + `<circle cx="${r(x2)}" cy="${r(y2)}" r="3.2" fill="${K.gold}" stroke="${C.line}" stroke-width=".8"/></g>`;
  function dim(x1, y1, x2, y2, label, o = {}) {
    const v = x1 === x2, t = 5;
    return P(v ? `M${x1 - t},${y1}h${2 * t}M${x1 - t},${y2}h${2 * t}M${x1},${y1}V${y2}` : `M${x1},${y1 - t}v${2 * t}M${x2},${y1 - t}v${2 * t}M${x1},${y1}H${x2}`, 'none', K.gold, 1.4) +
      (label ? v ? T(x1 + (o.left ? -9 : 9), (y1 + y2) / 2 + 5, label, 14, { b: 1, a: o.left ? 'end' : 'start' }) : T((x1 + x2) / 2, y1 + (o.above ? -7 : 18), label, 14, { b: 1 }) : '');
  }
  let uid = '';
  const lin = (id, a, b, h) => `<linearGradient id="${uid}${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" style="stop-color:${a}"/><stop offset="1" style="stop-color:${b}"/></linearGradient>`;
  const rad = (id, a, b, o = 0) => `<radialGradient id="${uid}${id}"><stop offset="0" style="stop-color:${a}"/><stop offset="1" style="stop-color:${b};stop-opacity:${o}"/></radialGradient>`;
  const clip = (id, x, y, w, h, rx = 10) => `<clipPath id="${uid}${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>`;
  const url = id => `url(#${uid}${id})`;
  const scene = (id, x, y, w, h, inner, rx = 10) => `<defs>${clip(id, x, y, w, h, rx)}</defs><g clip-path="${url(id)}">${inner}</g>` + R(x, y, w, h, 'none', K.gold, 1.4, `rx="${rx}"`);
  function sheet(n, title, art, kinds, foot) {
    let x = 480 - kinds.reduce((s, k) => s + 34 + wide(KIND[k][0], 14), 0) / 2 + 6;
    const key = kinds.map(k => { const s = mark(x, 501, k) + T(x + 14, 506, KIND[k][0], 14, { a: 'start', f: K.mut }); x += 34 + wide(KIND[k][0], 14); return s; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" role="img" aria-label="${e(title)}" font-family="var(--fot-font,'FOT Sans',Arial,sans-serif)" data-drawing="${n}"><title>${e(title)}</title><rect width="960" height="540" fill="${K.bg}"/>${T(480, 35, title, 27, { b: 1, f: K.gold })}${art}${key}${T(480, 529, foot, 14, { f: K.mut })}</svg>`;
  }

  // ---------- shared pieces ----------
  const tree = (x, y, s, fruit, trunk = C.wood2) => G(x, y, s, O(0, 1, 30, 5, C.leaf2, null, 0, 'opacity=".45"') + P('M-6,0C-3,-18 -5,-30 -9,-42L-2,-36L1,-52L5,-36L12,-44C7,-28 4,-16 8,0Z', trunk) +
    [[-22, -58, 21], [20, -60, 22], [0, -82, 25], [-10, -50, 17], [14, -46, 16]].map(([a, b, q], i) => O(a, b, q, q * .86, i % 2 ? C.leaf : C.leaf2, null)).join('') + [[-26, -66, 11], [12, -72, 13], [-6, -92, 12]].map(([a, b, q]) => O(a, b, q, q * .7, C.leaf3, null, 0, 'opacity=".8"')).join('') +
    (fruit ? [[-24, -50], [-10, -66], [8, -54], [24, -66], [2, -88], [-14, -84], [16, -82]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="${fruit}" stroke="${C.line}" stroke-width=".6"/>`).join('') : ''));
  const bush = (x, y, s) => G(x, y, s, O(0, -6, 16, 9, C.leaf2, null) + O(-6, -10, 9, 7, C.leaf, null) + O(7, -11, 8, 6, C.leaf3, null));
  const hills = (y, a, fill, o = 1) => P(`M-10,${y}${a.map(([cx, cy, x, yy]) => `Q${cx},${cy} ${x},${yy}`).join('')}V560H-10Z`, fill, null, 0, `opacity="${o}"`);
  let rid = 0;
  const rays = (x, y, len, n, o = .35) => { const id = uid + 'r' + ++rid; return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${len}"><stop offset=".2" style="stop-color:${C.light}"/><stop offset="1" style="stop-color:${C.light};stop-opacity:0"/></radialGradient><g opacity="${o}">${rep(n, i => { const a = i / n * 6.283, b = a + .13; return P(`M${r(x)},${r(y)}L${r(x + len * Math.cos(a))},${r(y + len * Math.sin(a))}L${r(x + len * Math.cos(b))},${r(y + len * Math.sin(b))}Z`, `url(#${id})`, null); })}</g>`; };
  // Stars spread without rows.
  const stars = (n, w, h) => { let q = 7; const next = () => (q = q * 16807 % 2147483647) / 2147483647; next(); next(); return rep(n, i => { const x = next() * w, y = next() * h; return `<circle cx="${r(x)}" cy="${r(y)}" r="${1 + i % 3 * .5}" fill="${C.light}"/>`; }); };
  const flame = (x, y, s) => G(x, y, s, P('M0,0C-9,-2 -11,-12 -4,-20C-4,-14 0,-14 0,-19C-1,-26 3,-30 6,-34C5,-25 12,-19 10,-9C9,-3 5,0 0,0Z', C.flame, null) + P('M0,-1C-5,-3 -5,-9 -1,-14C0,-10 4,-12 4,-16C7,-10 6,-3 0,-1Z', C.flame2, null));
  // A plain robed person, 100 units tall, standing on (0,0).
  function person(x, y, s, o = {}) {
    const robe = o.robe || C.robe, skin = o.skin || C.skin, pose = o.pose || 'down';
    const arm = { down: ['M-13,-76C-20,-66 -22,-52 -19,-42L-12,-43C-13,-54 -10,-62 -8,-66Z', -15.5, -39], up: ['M-12,-77C-22,-84 -26,-98 -27,-108L-20,-110C-18,-98 -12,-90 -6,-84Z', -23.5, -113], fwd: ['M-12,-76C-20,-72 -30,-66 -38,-64L-37,-56C-26,-58 -14,-60 -8,-62Z', -41, -60] };
    const side = (k, f) => { const [d, hx, hy] = arm[k]; return `<g${f ? ' transform="scale(-1 1)"' : ''}>${O(hx, hy, 3.6, 4.2, skin, C.line, .7)}${P(d, robe, C.line, .9)}</g>`; };
    const [l, q] = Array.isArray(pose) ? pose : [pose, pose];
    return G(x, y, s, O(-6, -1, 6, 2.6, C.skin2, C.line, .7) + O(6, -1, 6, 2.6, C.skin2, C.line, .7) + P('M-12,-78C-6,-82 6,-82 12,-78C15,-60 16,-24 19,-3C8,1 -8,1 -19,-3C-16,-24 -15,-60 -12,-78Z', robe) + P('M-6,-40C-7,-26 -9,-14 -10,-3M4,-40C5,-26 5,-14 5,-2M11,-38C12,-26 13,-14 14,-4', 'none', C.line, .7, 'opacity=".45"') +
      P('M-14.4,-50C-6,-47 6,-47 14.4,-50L14.8,-45C6,-42 -6,-42 -14.8,-45Z', o.sash || C.gold2, C.line, .6) + side(l) + side(q, 1) + P('M-4,-82h8v6q-4,4 -8,0Z', C.skin2, null) + O(0, -90, 7.6, 9, skin, C.line, .8) +
      P(o.woman ? 'M-9,-74C-13,-92 -8,-101 0,-101C8,-101 13,-92 9,-74C8,-84 8,-92 2,-95C-4,-95 -8,-90 -9,-74Z' : 'M-8,-88C-10,-98 -5,-101 0,-101C6,-101 10,-97 8,-88C7,-94 4,-96 0,-96C-4,-96 -7,-94 -8,-88Z', C.hair, null) +
      (o.beard ? P('M-6.6,-88C-6,-78 6,-78 6.6,-88C4,-84 -4,-84 -6.6,-88Z', C.hair, null) : '') + `<circle cx="-2.7" cy="-90" r=".9" fill="${C.line}"/><circle cx="2.7" cy="-90" r=".9" fill="${C.line}"/>`, o.flip);
  }
  const bird = (x, y, s = 1) => P(`M${x - 9 * s},${y - 3 * s}q${5 * s},${-4 * s} ${9 * s},${3 * s}q${4 * s},${-7 * s} ${9 * s},${-3 * s}`, 'none', C.line, 1.8);

  // ---------- wings, and the veil with its woven cherubims ----------
  // A wing is drawn once in a picture (defs) and used as often as needed, so every wing of a figure has the same feathers and the same colour.
  // It starts at 0,0, points right and is 128 long; its feathers hang down. A wing that covers is the same wing, turned.
  const feather = (x, y, deg, len, w) => { const a = deg * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), at = (u, v) => `${r(x + u * c - v * q)},${r(y + u * q + v * c)}`; return `M${at(0, -w * .3)}C${at(len * .4, -w * .62)} ${at(len * .9, -w * .6)} ${at(len, 0)}C${at(len * .88, w * .55)} ${at(len * .4, w * .62)} ${at(0, w * .3)}Z`; };
  const shaft = (x, y, deg, len) => { const a = deg * Math.PI / 180; return `M${r(x + len * .3 * Math.cos(a))},${r(y + len * .3 * Math.sin(a))}L${r(x + len * .9 * Math.cos(a))},${r(y + len * .9 * Math.sin(a))}`; };
  const wingDefs = id => { const a = [...Array.from({ length: 7 }, (_, i) => [4 + i * 6, 2 - i * 2.2, 108 - i * 5, 30 + i * 2.6, 9]), ...Array.from({ length: 9 }, (_, i) => [45 + i * 3.4, -12 + i * .9, 74 - i * 8.6, 46 + i * 1.9, 9.4])], row = (n, len, w, up) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [4 + t * 58, 3 - Math.sin(t * 2.6) * 17 - up, 104 - t * 70, len * (1 + t * .15), w]; }), b = [...row(15, 24, 8.4, 0).reverse(), ...row(15, 13, 7.4, 1).reverse()]; const line = 'stroke="var(--wl,' + C.line + ')" stroke-linejoin="round"';
    return `<defs><g id="${id}wing" fill="currentColor"><g ${line} stroke-width="1.1">${a.map(f => `<path d="${feather(...f)}"/>`).join('')}</g><path d="${a.map(f => shaft(...f)).join('')}" fill="none" ${line} stroke-width=".7" opacity=".45"/><g ${line} stroke-width="1">${b.map(f => `<path d="${feather(...f)}"/>`).join('')}<path d="M-4,9C0,-10 20,-25 44,-24C62,-23 76,-14 86,-1C74,-8 60,-12 46,-11.5C28,-11 14,-3 9,10Z"/></g></g></defs>`; };
  // A wing that folds: the arm follows a curve, and the feathers (the same ones) turn from the first angle to the last along it.
  const foldedWing = (id, [p0, p1, p2, p3], n, from, turn, len) => {
    const on = t => [0, 1].map(k => (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t * t * p2[k] + t ** 3 * p3[k]), mix = ([a, b], t) => a + (b - a) * t;
    const row = (m, k, w) => Array.from({ length: m }, (_, i) => { const t = i / (m - 1), [x, y] = on(mix(from, t)); return [x, y, mix(turn, t), mix(len, t) * k, w]; }), a = row(n, 1, 9.4), b = [...row(n + 1, .52, 8.8), ...row(n + 2, .3, 7.8)], edge = q => Array.from({ length: 21 }, (_, i) => { const t = i / 20, [x, y] = on(t), [u, v] = on(Math.min(1, t + .01)), [a, b] = on(Math.max(0, t - .01)), l = Math.hypot(u - a, v - b), w = q * (.8 + 6 * Math.sin(3.14 * (t * .9 + .05))); return `${r(x + (v - b) / l * w)},${r(y - (u - a) / l * w)}`; }),
      arm = `M${edge(1).join('L')}L${edge(-1).reverse().join('L')}Z`;
    const line = `stroke="${C.line}" stroke-linejoin="round" stroke-linecap="round"`, set = (l, sw) => `<g ${line} stroke-width="${sw}">${l.map(f => `<path d="${feather(...f)}"/>`).join('')}</g>`;
    return `<g id="${id}" fill="currentColor">${set(a, 1.1)}<path d="${a.map(f => shaft(...f)).join('')}" fill="none" ${line} stroke-width=".7" opacity=".45"/>${set(b, 1)}<path d="${arm}" ${line} stroke-width="1.1"/></g>`;
  };
  const wing = (id, x, y, deg, s, color, left) => `<use href="#${id}wing" class="wing"${color ? ` style="color:${color}"` : ''} transform="translate(${r(x)} ${r(y)}) scale(${left ? -r3(s) : r3(s)} ${r3(s)}) rotate(${deg})"/>`, r3 = v => Math.round(v * 1000) / 1000;
  // The approved cherub (owner, 2026-12-31) of the veil and of Eden: two large wings stretched up and two down over the body, as Ezekiel 1:11
  // describes, and the face of a man. Exodus 26 and Genesis 3 do not tell this, so it is marked as the artist's.
  function cherub(id, { line = C.line, face = C.line, robe = C.linen2 } = {}) {
    const up = wing(id, 7, -30, -54, .5) + wing(id, -7, -30, -54, .5, 0, 1), down = wing(id, 17, -28, 78, .56) + wing(id, -17, -28, 78, .56, 0, 1);
    return `<g style="color:${C.linen};--wl:${line}">${up}` + P('M-13,-31C-6,-37 6,-37 13,-31C15,-8 14,18 17,48H-17C-14,18 -15,-8 -13,-31Z', robe, line, 1.6) + P('M-6,-20L-8,44M0,-24V44M6,-20L8,44', 'none', C.linen, 1.4) + down +
      // The head of a man: short hair above the ears, strong brows, a square jaw, a solemn mouth; the eyes at half its height.
      P('M-5.4,-42V-33.6Q0,-30 5.4,-33.6V-42Z', C.linen, line, .8) + P('M-9.2,-51.6C-11.8,-53 -12,-46.4 -9,-45.6ZM9.2,-51.6C11.8,-53 12,-46.4 9,-45.6Z', C.linen, line, .7) + P('M-9.4,-53C-9.4,-60 -5.6,-62 0,-62C5.6,-62 9.4,-60 9.4,-53L9.1,-44.6L7.4,-39.6L3.4,-36.2H-3.4L-7.4,-39.6L-9.1,-44.6Z', C.linen, line, 1, 'data-part="face"') +
      P('M-9.5,-50.6C-11.4,-60 -7,-65.6 0,-65.6C7,-65.6 11.4,-60 9.5,-50.6L8.6,-51.4C8.8,-54 8.4,-55.8 7.4,-57.2Q5.4,-56.8 4.2,-58Q2.2,-57 0,-58.2Q-2.2,-57 -4.2,-58Q-5.4,-56.8 -7.4,-57.2C-8.4,-55.8 -8.8,-54 -8.6,-51.4Z', robe, line, .9, 'data-part="hair"') + P('M-7.8,-59Q-7,-62.4 -4.4,-63M-4,-59.6Q-3.6,-62 -1.6,-63.2M0,-59.8V-62.6M4,-59.6Q3.6,-62 1.6,-63.2M7.8,-59Q7,-62.4 4.4,-63', 'none', line, .55) +
      P('M-6.7,-52.4Q-4.4,-53.9 -1.9,-53.1M6.7,-52.4Q4.4,-53.9 1.9,-53.1', 'none', face, 1.1) + P('M-1.2,-51.8L-1.7,-46.6Q0,-45.4 1.7,-46.6M-2.8,-42.6Q0,-42.2 2.8,-42.6M-1.4,-41Q0,-40.6 1.4,-41', 'none', face, .65) + P('M-6.6,-43.4L-5.6,-41.2M6.6,-43.4L5.6,-41.2', 'none', line, .5) + [-4, 4].map(a => P(`M${a - 2},-49.9Q${a},-51.7 ${a + 2},-49.9Q${a},-48.9 ${a - 2},-49.9Z`, C.light, face, .6, 'data-part="eye"') + `<circle cx="${a}" cy="-50.2" r=".85" fill="${face}"/>`).join('') + '</g>';
  }
  // The veil (Exodus 26:31-33): blue, purple, scarlet and fine linen, four pillars of gold on silver sockets. The cherubims are of the cloth
  // itself: thread colour, no dark outline, crossed by the weave and the folds, and behind the pillars. Their number, look and wings are not told.
  function veil(id, x, y, w, h, o = {}) {
    const TH = `var(--thread,${C.linen2})`, edge = `var(--thread,${C.stone2})`, face = `var(--thread,${C.wood2})`, rows = o.rows || 2, bay = w / 3, sc = Math.min(bay / 126, h / rows / 124);
    const woven = cherub(id, { line: edge, face });
    const cloth = [C.blue, C.purple, C.scarlet].map((c, i) => R(x + i * bay, y, bay, h, c, null)).join('') + [0, 1, 2, 3].map(i => R(x + i * bay - (i === 3 ? 9 : i ? 4.5 : 0), y, 9, h, C.linen, null)).join('') + [y + 5, y + h - 15].map(b => R(x, b, w, 10, C.linen, null) + P(`M${x},${b + 5}${rep(Math.round(w / 8), () => 'l4,-3.4l4,3.4')}`, 'none', C.purple, 1.6)).join('');
    const figures = rep(rows * 3, i => G(x + (i % 3 + .5) * bay, y + 15 + (h - 30) * ((i / 3 | 0) + .5) / rows + 18 * sc, sc, `<use href="#${id}cherub"/>`));
    const weave = `<path d="${rep(Math.floor(h / 3), i => `M${r(x)},${r(y + 1.5 + i * 3)}h${r(w)}`)}" stroke="${C.line}" stroke-width=".8" opacity=".2"/>`;
    const folds = rep(9, i => { const a = x + (i + .5) * w / 9, d = w / 30; return P(`M${r(a)},${y}C${r(a + d)},${y + h * .35} ${r(a - d)},${y + h * .65} ${r(a)},${y + h}h${r(d * 1.5)}C${r(a + d)},${y + h * .65} ${r(a + d * 2.4)},${y + h * .35} ${r(a + d * 1.5)},${y}Z`, C.line, null, 0, 'opacity=".17"'); });
    return `${wingDefs(id)}<defs><g id="${id}cherub">${woven}</g><clipPath id="${id}veil"><rect x="${r(x)}" y="${y}" width="${r(w)}" height="${h}"/></clipPath></defs><g class="veil" clip-path="url(#${id}veil)">${cloth}${figures}${weave}${folds}</g>`;
  }

  // ---------- 15 Noah's Ark ----------
  function ark() {
    uid = 'd15'; const L = 300, W = 50, H = 30, s = 1.95, X = 46, Y = 207;
    const p = (x, y, z) => `${r(X + x * s + y * .62)},${r(Y - z * s - y * .5)}`; // the near side is a true side view, 10 to 1
    const poly = (pts, fill, x) => P('M' + pts.map(q => p(...q)).join('L') + 'Z', fill, C.line, 1, x);
    const planks = rep(9, i => P(`M${p(0, 0, 3 + i * 3)}L${p(L, 0, 3 + i * 3)}`, 'none', C.wood2, .7, 'opacity=".75"')) + rep(24, i => P(`M${p(6 + i * 12.5, 0, (i * 3) % 9 * 3)}v${-3 * s}`, 'none', C.wood2, .7, 'opacity=".7"'));
    const pair = (x, y, q, d, f = C.earth) => G(x, y, q, P(d, f, C.line, .8)) + G(x - 17 * q, y + 2, q, P(d, f, C.line, .8));
    const beast = 'M-9,0V-6C-11,-11 -8,-13 -3,-13H5L8,-17L13,-15L12,-11L9,-10L8,0H5V-6H-4V0Z', eleph = 'M-13,0V-9C-13,-18 -6,-20 2,-20C6,-24 14,-22 15,-15C16,-9 18,-5 16,-1C13,-3 13,-8 12,-10L9,-9V0H4V-7H-7V0Z', gir = 'M-8,0V-12L4,-14L9,-34L15,-33L14,-30H11L8,-10V0H5V-9H-5V0Z';
    const ext = `<defs>${lin('sky', C.sky1, C.sky2)}${lin('hull', C.wood3, C.wood)}${lin('gr', C.sand, C.sand2)}</defs>` + R(30, 54, 660, 184, url('sky'), null) + hills(150, [[90, 96, 210, 140], [330, 108, 470, 142], [600, 92, 720, 138]], C.hill1, .8) + hills(176, [[160, 150, 340, 176], [540, 148, 720, 172]], C.hill2, .9) + R(30, 200, 660, 50, url('gr'), null) +
      poly([[0, 0, H], [L, 0, H], [L, W / 2, H + 5], [0, W / 2, H + 5]], C.wood2) + poly([[L, 0, 0], [L, W, 0], [L, W, H], [L, W / 2, H + 5], [L, 0, H]], C.wood2) + poly([[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]], url('hull')) + planks +
      poly([[2, 0, H - 2.2], [L - 2, 0, H - 2.2], [L - 2, 0, H - .8], [2, 0, H - .8]], C.pitch) + rep(29, i => P(`M${p(10 + i * 10, 0, H - 2.2)}v${-1.4 * s}`, 'none', C.wood3, 2)) +
      poly([[196, 0, 0], [212, 0, 0], [212, 0, 13], [196, 0, 13]], C.pitch) + P(`M${p(196, 0, 0)}L${p(212, 0, 0)}l-22,22h-34Z`, C.wood3) +
      pair(392, 229, .82, eleph, C.stone2) + pair(346, 228, .8, gir, C.sand2) + pair(306, 230, .72, beast, C.wood2) + pair(270, 231, .62, beast, C.linen2) + person(452, 231, .1 * 1.0, { robe: C.scarlet }) + person(462, 231, .1, { robe: C.blue }) + person(472, 232, .1) + bird(150, 82) + bird(180, 92, .8) + bird(560, 78) + bird(584, 88, .8);
    // Opened side, 2 units to a cubit: 600 by 60.
    const x = 46, y = 288, k = 2, cut = R(x, y, L * k, H * k, C.wood3) + P(`M${x - 4},${y}L${x + 8},${y - 7}H${x + 592}L${x + 604},${y}Z`, C.wood2) + R(x + 4, y + 1.6, 592, 2.6, C.pitch, null) +
      [0, 1, 2].map(f => R(x + 3, y + 5 + f * 18.6, 594, 16, C.dark, null) + rep(22, i => i === 0 || (f === 2 && (i === 15 || i === 16)) ? '' : R(x + 74 + i * 24, y + 5 + f * 18.6, 2.4, 16, C.wood, null)) + rep(21, i => { const cx = x + 87 + i * 24, b = y + 20.6 + f * 18.6; return i === 14 || i === 15 || i === 16 ? '' : (i + f) % 4 === 0 ? P(`M${cx - 6},${b}v-7q6,-4 12,0v7Z`, C.sand2, null) : (i + f) % 4 === 2 ? G(cx, b, .62, P(f === 2 ? eleph : beast, f ? C.stone : C.linen2, null)) : O(cx - 3, b - 4, 3, 4, C.clay, null) + O(cx + 4, b - 4, 3, 4, C.clay, null); }) + T(x + 9, y + 17.6 + f * 18.6, ['Third', 'Second', 'Lower'][f], 14, { a: 'start', b: 1, f: 'var(--on-dark,#f5ecd8)' })).join('') + R(x + 392, y + 42, 32, 17, C.sand, C.line);
    const views = dim(x, 360, x + 600, 360, '') + R(240, 351, 212, 19, K.bg, null) + T(x + 300, 365, 'Length 300 cubits', 15, { b: 1 }) + dim(662, y, 662, y + 60, '30') +
      R(x, 398, 300, 50, C.wood, C.line) + P(`M${x},423H${x + 300}`, 'none', C.wood2, 2) + rep(11, i => P(`M${x + 25 * (i + 1)},398v50`, 'none', C.wood2, .7)) + dim(x + 312, 398, x + 312, 448, '50') + T(x + 150, 466, 'From above: length 6 times the breadth', 14) +
      P('M428,398L478,389L528,398Z', C.wood2) + R(428, 398, 100, 60, C.wood3) + [1, 2].map(f => R(428, 398 + f * 20 - 1.5, 100, 3, C.wood2, null)).join('') + R(433, 400.5, 90, 2.6, C.pitch, null) + T(478, 477, 'The end: 50 wide', 14) + dim(538, 398, 538, 458, '30') +
      T(642, 412, '10 : 1', 20, { b: 1, f: K.gold }) + T(642, 429, 'length to height', 14) + T(642, 458, '6 : 1', 20, { b: 1, f: K.gold }) + T(642, 475, 'length to breadth', 14);
    let ny = 70, side = '';
    for (const a of [['B', 'The size', '300 by 50 by 30 cubits. At 18 inches a cubit: about 450 by 75 by 45 feet', 'Genesis 6:15'], ['B', 'Gopher wood and pitch', 'Rooms inside; pitched within and without', 'Genesis 6:14'], ['B', 'Three stories, a door in the side, a window', 'Lower, second and third', 'Genesis 6:16; 8:6'], ['R', 'Window under the roof', '“In a cubit shalt thou finish it above”: this is one way to read it'], ['A', 'Not told in Scripture', 'The outline and roof, where the door stood, how the rooms lay, the ramp'], ['B', 'Noah and seven others', 'Two of every kind; clean beasts by sevens', '1 Peter 3:20; Genesis 7:2-3']]) { side += note(706, ny, 246, ...a); ny += note.h + 9.5; }
    return sheet(15, 'Noah’s Ark', scene('c', 30, 54, 660, 184, ext) + T(46, 257, 'Above: the near side is drawn to scale.', 14, { a: 'start', f: K.mut }) + T(46, 275, 'Below: the side opened, to scale, with three stories and rooms', 14.5, { a: 'start', b: 1 }) + cut + views + side, ['B', 'R', 'A'], 'A cubit was the length of a forearm, about 18 inches. Scripture gives the sizes, not the outline.');
  }

  // ---------- 10 The Garden of Eden ----------
  function eden() {
    uid = 'd10';
    const river = (d, w) => P(d, 'none', C.water2, w + 3) + P(d, 'none', C.water, w) + P(d, 'none', C.foam, w * .1, 'opacity=".55"');
    const guard = (x, y) => O(x, y - 44, 40, 56, url('glow'), null) + G(x, y - 31, .64, `<use href="#d10cherub"/>`);
    const a = `<defs>${lin('sky', C.sky1, C.sky2)}${rad('glow', C.light, C.light)}${lin('gd', C.leaf3, C.land2)}</defs>` + R(20, 52, 920, 436, url('sky'), null) + hills(150, [[110, 70, 230, 140], [300, 96, 460, 146], [640, 60, 980, 150]], C.hill1) + hills(180, [[180, 130, 380, 172], [700, 120, 980, 176]], C.hill2) + R(20, 176, 920, 320, C.land, null) +
      O(470, 282, 292, 112, C.leaf2, null, 0, 'opacity=".55"') + O(470, 276, 284, 106, url('gd'), C.leaf2, 2) +
      river('M352,146C362,176 432,196 466,238C492,272 484,320 470,372', 19) + river('M470,366C430,396 250,394 110,470', 13) + river('M470,366C452,404 400,430 356,494', 13) + river('M470,366C500,404 556,430 600,494', 13) + river('M470,366C530,392 720,392 850,470', 13) +
      O(352, 143, 40, 15, C.hill2, null) + bush(336, 152, 1) + bush(368, 152, .8) + [[230, 262, .5], [274, 224, .5], [306, 206, .44], [640, 218, .46], [690, 248, .52], [596, 204, .42], [252, 318, .56], [330, 352, .56], [610, 356, .56], [676, 322, .56], [560, 200, .4]].map(q => tree(...q)).join('') + [[300, 300, 1], [360, 330, .9], [566, 338, 1], [640, 290, .9], [330, 262, .8], [520, 214, .8]].map(q => bush(...q)).join('') +
      tree(398, 296, 1.02, C.gold) + tree(570, 296, 1.02, C.fruit) +
      wingDefs('d10') + `<defs><g id="d10cherub">${cherub('d10', { robe: C.gold3 })}</g></defs>` + guard(792, 292) + guard(899, 304) + G(842, 268, 1, `<g transform="rotate(14)">${P('M-3,10L-5,-52L0,-64L5,-52L3,10Z', C.flame2, C.flame, 2) + R(-12, 10, 24, 5, C.gold) + R(-2.5, 15, 5, 14, C.wood2)}</g>` + flame(-9, -8, .7) + flame(9, -24, .8) + flame(-2, -48, .8));
    const tag = (x, y, w, k, t, ref) => `<g class="ld">` + R(x, y, w, 42, K.bg, K.gold, 1.2, 'rx="7"') + mark(x + 15, y + 14, k) + T(x + 28, y + 18, t, 14.5, { a: 'start', b: 1 }) + T(x + 28, y + 35, ref, 14, { a: 'start', f: K.gold }) + '</g>';
    return sheet(10, 'The Garden of Eden', scene('c', 20, 52, 920, 436, a) + tag(34, 62, 242, 'B', 'A river went out of Eden', 'Genesis 2:10') + lead(392, 132, 399, 184) + lead(578, 132, 571, 184) + tag(296, 90, 138, 'B', 'Tree of life', 'Genesis 2:9') + tag(446, 90, 266, 'B', 'Tree of knowledge of good and evil', 'Genesis 2:9, 17; 3:3') + tag(724, 90, 206, 'B', 'East: cherubims and sword', 'Genesis 3:24') + lead(842, 132, 842, 186) + `<g class="ld">${R(754, 322, 178, 24, K.bg, K.gold, 1.2, 'rx="7"')}${mark(768, 334, 'A')}${T(781, 339, 'Their look is not told', 14, { a: 'start' })}</g>` +
      tag(30, 436, 176, 'B', 'Pison (Havilah)', 'Genesis 2:11-12') + tag(248, 436, 180, 'B', 'Gihon (Ethiopia)', 'Genesis 2:13') + tag(520, 436, 158, 'B', 'Hiddekel', 'Genesis 2:14') + tag(764, 436, 158, 'B', 'Euphrates', 'Genesis 2:14'), ['B', 'A'], 'Not a map: positions and river courses are not known. The Flood may have changed the land.');
  }

  // ---------- 9 The Creation Week ----------
  function creation() {
    uid = 'd9'; const w = 214, h = 144, X = [24, 264, 504], Y = [78, 296];
    const defs = `<defs>${lin('sky', C.sky1, C.sky2)}${lin('night', C.night1, C.night2)}${lin('half', C.light, C.night1, 1)}${lin('sea', C.water, C.water2)}${rad('sun', C.light, C.flame2, 0)}</defs>`;
    const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
    const fish = (x, y, s, f, fl) => G(x, y, s, P('M-14,0C-6,-10 8,-9 15,0C8,9 -6,10 -14,0L-23,-8V8Z', f, C.line, .8) + `<circle cx="8" cy="-2" r="1.5" fill="${C.line}"/>`, fl);
    const art = [
      R(0, 0, w, h, url('half'), null) + O(48, 72, 80, 80, url('sun'), null) + rays(48, 72, 130, 16, .35) + P(`M0,118Q60,108 113,118T226,116V146H0Z`, C.night1, null, 0, 'opacity=".55"'),
      R(0, 0, w, h, C.sky1, null) + rep(3, i => O(38 + i * 74, 22 + (i % 2) * 8, 46, 17, C.linen, null) + O(64 + i * 72, 32, 36, 12, C.foam, null)) + R(0, 94, w, 60, url('sea'), null) + rep(4, i => P(`M${-10 + (i % 2) * 14},${106 + i * 11}${rep(9, () => 'q7,-5 14,0t14,0')}`, 'none', C.foam, 1.3, 'opacity=".7"')) + P('M113,50V84M113,50l-5,7M113,50l5,7M113,84l-5,-7M113,84l5,-7', 'none', C.line, 1.6),
      R(0, 0, w, h, url('sky'), null) + P('M0,84Q50,52 104,82T226,74V146H0Z', C.land, null) + P('M120,146C126,116 176,100 226,102V146Z', url('sea'), null) + tree(48, 116, .72, C.fruit) + tree(104, 104, .5) + bush(140, 106, .8) + rep(9, i => P(`M${10 + i * 12},${134 + i % 3 * 3}q2,-10 0,-16M${10 + i * 12},${134 + i % 3 * 3}q5,-7 6,-13`, 'none', C.leaf2, 1.5)),
      R(0, 0, w, h, url('night'), null) + O(58, 60, 58, 58, url('sun'), null) + `<circle cx="58" cy="60" r="23" fill="${C.flame2}"/>` + rays(58, 60, 58, 12, .4) + P('M176,38a25,25 0 1 0 14,44a21,21 0 1 1 -14,-44Z', C.linen, null) + stars(34, 224, 138),
      R(0, 0, w, h, url('sky'), null) + R(0, 66, w, 90, url('sea'), null) + P(`M-4,68${rep(9, () => 'q7,-5 14,0t14,0')}`, 'none', C.foam, 1.8) + bird(56, 26, 1.3) + bird(92, 40, 1) + bird(140, 22, 1.2) + bird(176, 42, .9) + P('M140,122C144,96 190,92 208,108L222,98L220,120L206,118C192,132 156,134 140,122Z', C.blue, C.line, 1) + `<circle cx="154" cy="113" r="1.8" fill="${C.light}"/>` + fish(48, 96, 1, C.flame) + fish(86, 122, .8, C.gold, 1) + fish(24, 126, .7, C.scarlet) + fish(108, 88, .6, C.silver),
      R(0, 0, w, h, url('sky'), null) + P('M0,78Q60,56 120,76T226,68V146H0Z', C.land, null) + tree(22, 104, .56) + tree(206, 100, .56) + G(56, 128, 1.15, P('M-16,0V-11C-20,-18 -14,-22 -6,-21H8L13,-28L21,-25L20,-18L14,-16L12,0H8V-10H-8V0Z', C.wood3, C.line, .9)) + G(164, 132, 1.1, P('M-15,0V-9C-18,-16 -12,-19 -5,-18H6C6,-28 22,-28 22,-17C22,-10 16,-8 12,-9V0H8V-8H-7V0Z', C.sand2, C.line, .9)) + G(106, 128, .84, [[-11, C.hair], [12, C.hair]].map(([x, f], i) => O(x, -52, 6.4, 7.4, C.skin) + P(i ? `M${x - 7},-42C${x - 12},-60 ${x + 12},-60 ${x + 7},-42C${x + 6},-54 ${x - 6},-54 ${x - 7},-42Z` : `M${x - 6.6},-51C${x - 8},-62 ${x + 8},-62 ${x + 6.6},-51C${x + 4},-57 ${x - 4},-57 ${x - 6.6},-51Z`, f, null) + P(`M${x - 8},-43h16l2,20h-20Z`, C.skin)).join('')) + bush(90, 142, 1.5) + bush(118, 142, 1.5) + bush(104, 146, 1.3),
    ];
    const say = [['Day 1', 'Light divided from darkness', 'Genesis 1:3-5'], ['Day 2', 'The firmament divides the waters', 'Genesis 1:6-8'], ['Day 3', 'Dry land, seas and plants', 'Genesis 1:9-13'], ['Day 4', 'Sun, moon and stars', 'Genesis 1:14-19'], ['Day 5', 'Sea creatures and birds', 'Genesis 1:20-23'], ['Day 6', 'Beasts, then man and woman', 'Genesis 1:24-31']];
    let out = defs + say.map(([d, t, ref], i) => { const x = X[i % 3], y = Y[i / 3 | 0]; return `<g transform="translate(${x} ${y})">${scene('p' + i, 0, 0, w, h, art[i])}</g>` + T(x + 2, y + h + 18, d, 16, { a: 'start', b: 1, f: K.gold }) + T(x + w, y + h + 18, ref, 14, { a: 'end', f: K.gold }) + T(x + 2, y + h + 36, t, 14.5, { a: 'start' }); }).join('');
    out += scene('p7', 744, 78, 192, 362, R(744, 78, 192, 362, url('sky'), null) + O(839, 214, 120, 120, url('sun'), null) + rays(839, 214, 210, 22, .4) + `<circle cx="839" cy="214" r="30" fill="${C.light}"/>` + hills(300, [[790, 262, 850, 296], [900, 268, 990, 292]], C.hill1) + hills(338, [[800, 306, 870, 340], [910, 320, 990, 334]], C.land) + tree(780, 396, .8, C.fruit) + tree(900, 402, .9) + bush(840, 414, 1.2) + bush(820, 422, 1)) + T(746, 458, 'Day 7', 16, { a: 'start', b: 1, f: K.gold }) + T(936, 458, 'Genesis 2:1-3', 14, { a: 'end', f: K.gold }) + T(746, 476, 'God rested and blessed the day', 14.5, { a: 'start' });
    const go = d => P(d, 'none', K.gold, 3), head = (x, y, a) => `<path d="M0,0L-11,-6.5V6.5Z" transform="translate(${x} ${y}) rotate(${a})" fill="${K.gold}"/>`;
    out += [[238, 150], [478, 150], [238, 368], [478, 368], [718, 368]].map(([x, y]) => go(`M${x + 3},${y}h11`) + head(x + 24, y, 0)).join('') + go('M611,268V281H131V285') + head(131, 295, 90);
    return sheet(9, 'The Creation Week', mark(34, 62, 'T') + T(48, 67, 'Days 1 to 3 make the places. Days 4 to 6, below them, fill the same places.', 14.5, { a: 'start' }) + out, ['B', 'T', 'A'], 'This app reads the days as six literal days, “the evening and the morning”. Other readings exist.');
  }

  // ---------- 5 The Seven Dispensations ----------
  function dispensations() {
    uid = 'd5'; const w = 122, gap = 9, x0 = 24.5, h = 210, y = 60;
    const arch = `M0,${h}V52C0,16 28,0 61,0C94,0 122,16 122,52V${h}Z`;
    const altar = (x, yy) => P(`M${x - 24},${yy}l4,-26h40l4,26Z`, C.stone) + P(`M${x - 20},${yy - 13}h42M${x - 8},${yy - 26}v13M${x + 8},${yy - 13}v13`, 'none', C.stone2, 1.2);
    const art = [
      R(0, 0, w, h, url('day'), null) + rays(61, 70, 120, 14, .35) + P('M0,160Q60,138 122,158V210H0Z', C.land, null) + tree(61, 182, 1.15, C.fruit) + bush(16, 190, 1) + bush(106, 190, 1),
      R(0, 0, w, h, url('dusk'), null) + P('M0,162Q60,150 122,164V210H0Z', C.earth, null) + altar(61, 186) + flame(52, 162, 1.1) + flame(66, 162, 1.4) + P('M60,112C52,96 72,88 60,70C54,58 70,50 64,36', 'none', C.linen2, 6, 'opacity=".5"') + G(28, 198, .5, person(0, 0, 1, { robe: C.robe2, pose: 'up' })),
      R(0, 0, w, h, url('day'), null) + [C.scarlet, C.flame, C.gold, C.leaf, C.blue, C.purple].map((c, i) => P(`M${-6 + i * 6},150A${67 - i * 6},${84 - i * 6} 0 0 1 ${128 - i * 6},150`, 'none', c, 6)).join('') + P('M0,150Q60,132 122,150V210H0Z', C.hill2, null) + P('M61,112V178M34,122H88M44,184H78M61,178l-9,6h18Z', 'none', C.gold, 4) + [34, 88].map(x => P(`M${x},122l-12,28h24Z`, 'none', C.gold, 1.5) + P(`M${x - 14},150h28q-14,15 -28,0Z`, C.gold)).join(''),
      R(0, 0, w, h, url('night'), null) + stars(34, 120, 128) + P('M0,158Q60,142 122,160V210H0Z', C.sand2, null) + P('M52,192L84,136L118,192Z', C.linen) + P('M84,136L78,192H92Z', C.dark, null) + P('M84,136L66,192M84,136L104,192', 'none', C.linen2, 1.4) + person(28, 200, .58, { robe: C.scarlet, beard: 1, pose: ['up', 'down'] }),
      R(0, 0, w, h, url('dusk'), null) + P('M0,172L34,96L52,112L70,72L96,118L122,100V210H0Z', C.stone2, null) + O(66, 60, 50, 17, C.night2, null) + O(40, 70, 32, 12, C.iron2, null) + P('M74,74l-10,16h9l-9,18', 'none', C.flame2, 3) + [[38, 0], [64, 0]].map(([a]) => P(`M${a},186V146q0,-12 12,-12t12,12v40Z`, C.stone) + rep(4, i => P(`M${a + 5},${150 + i * 9}h14`, 'none', C.stone2, 1.6))).join('') + P('M0,184Q60,176 122,186V210H0Z', C.earth, null),
      R(0, 0, w, h, url('day'), null) + rays(61, 84, 130, 18, .5) + P('M0,170Q61,120 122,170V210H0Z', C.land2, null) + R(57, 50, 8, 98, C.wood2) + R(35, 74, 52, 8, C.wood2) + G(26, 204, .42, person(0, 0, 1, { robe: C.blue, pose: 'up' })) + G(61, 206, .42, person(0, 0, 1, { robe: C.scarlet, pose: 'up' })) + G(97, 204, .42, person(0, 0, 1, { robe: C.gold, sash: C.wood2, pose: 'up' })),
      R(0, 0, w, h, url('gold'), null) + rays(61, 72, 140, 18, .5) + P('M27,86V56l17,15l17,-25l17,25l17,-15v30Z', C.gold) + [44, 61, 78].map(x => `<circle cx="${x}" cy="79" r="3" fill="${C.scarlet}"/>`).join('') + P('M0,176Q61,140 122,176V210H0Z', C.land, null) + R(20, 134, 82, 36, C.linen) + rep(6, i => R(26 + i * 13, 122, 8, 12, C.linen)) + P('M52,170v-16q9,-12 18,0v16Z', C.gold2) + R(16, 116, 14, 54, C.linen) + R(92, 116, 14, 54, C.linen),
    ];
    const say = [['Innocence', 'Eden', 'One command', 'Genesis 2:16-17'], ['Conscience', 'Fall to Flood', 'Know good and evil', 'Genesis 3:22'], ['Human Government', 'After the Flood', 'Rule justly', 'Genesis 9:6'], ['Promise', 'Abraham', 'Land, seed, blessing', 'Genesis 12:1-3'], ['Law', 'Sinai to the Cross', 'Obey God’s law', 'Exodus 19:5-8'], ['Grace', 'Now', 'Believe on Christ', 'Acts 16:31'], ['Kingdom', 'To come', 'Christ reigns', 'Revelation 20:4-6']];
    let out = `<defs>${lin('day', C.sky1, C.sky2)}${lin('dusk', C.night2, C.flame)}${lin('night', C.night1, C.night2)}${lin('gold', C.gold3, C.flame2)}<clipPath id="${uid}a"><path d="${arch}"/></clipPath></defs>`;
    const ly = 292;
    out += P(`M24,${ly}H806`, 'none', K.gold, 4) + P(`M806,${ly}H936`, 'none', K.gold, 4, 'stroke-dasharray="9 7"');
    say.forEach(([name, when, rule, ref], i) => {
      const x = x0 + i * (w + gap), c = x + w / 2, two = wrap(name, w, 16.5, true); let q = 344;
      out += `<g transform="translate(${r(x)} ${y})"><g clip-path="${url('a')}">${art[i]}</g>${P(arch, 'none', K.gold, i === 6 ? 2 : 1.6, i === 6 ? 'stroke-dasharray="7 5"' : '')}</g>` + `<circle cx="${r(c)}" cy="${ly}" r="13" fill="${i === 5 ? K.ink : K.gold}" stroke="${K.bg}" stroke-width="3"/>` + T(c, ly + 5.5, i + 1, 15, { b: 1, f: K.bg }) + T(c, 324, when, 14, { b: 1, f: K.gold });
      for (const l of two) { out += T(c, q + 2, l, 16.5, { b: 1 }); q += 19; }
      if (two.length < 2) q += 0; for (const l of wrap(rule, w, 14.5)) { out += T(c, q + 2, l, 14.5); q += 18; }
      out += T(c, q + 3, ref, 14, { f: K.gold });
    });
    out += R(24, 424, 912, 58, K.panel, K.line, 1, 'rx="8"') + mark(42, 443, 'B') + T(56, 448, 'In every age people are saved by grace through faith.', 15, { a: 'start', b: 1 }) + T(424, 448, 'Romans 4:1-8; Hebrews 11:4-7', 14, { a: 'start', f: K.gold }) + mark(42, 467, 'T') + T(56, 472, 'The seven ages are an outline drawn from Scripture. The Bible does not number them. No date is given for the Kingdom.', 14.5, { a: 'start' });
    return sheet(5, 'The Seven Dispensations', out, ['B', 'T', 'A'], 'Biblical Truth — Rightly Divided (2 Timothy 2:15). No length is given for Innocence.');
  }

  // ---------- 20 The Romans Road (a flowchart, drawn as a road) ----------
  function romansRoad() {
    uid = 'd20'; const d = 'M-10,470C120,474 150,430 236,408C330,384 372,412 470,372C560,336 540,300 630,276C730,250 772,262 838,204C868,178 880,160 890,132';
    const stops = [[96, 462], [292, 398], [504, 356], [676, 266], [854, 190]];
    const say = [['All have sinned', 'Everyone needs God’s salvation', 'Romans 3:10; Romans 3:23', 28, 262], ['The penalty', 'Death is the wage; life is God’s gift', 'Romans 6:23', 214, 192], ['Christ died', 'While we were yet sinners', 'Romans 5:8', 400, 128], ['Believe and confess', 'From the heart', 'Romans 10:9-10', 586, 72], ['Call on Him', 'He will save', 'Romans 10:13', 736, 296]];
    const cross = G(890, 134, 1, rays(0, -34, 70, 18, .8) + R(-3.5, -70, 7, 70, C.wood2) + R(-20, -54, 40, 7, C.wood2));
    const land = R(20, 52, 920, 432, url('sky'), null) + hills(270, [[160, 200, 330, 262], [520, 180, 700, 210], [860, 140, 980, 170]], C.hill1) + hills(330, [[180, 290, 420, 320], [640, 230, 980, 210]], C.hill2) + hills(400, [[240, 360, 520, 344], [760, 280, 980, 250]], C.land) +
      cross + P(d, 'none', C.sand2, 42) + P(d, 'none', C.sand, 34) + P(d, 'none', C.linen, 2.5, 'stroke-dasharray="14 12"') + tree(720, 430, .9) + tree(640, 462, .7) + tree(560, 446, .55) + bush(470, 456, 1.1) + bush(780, 456, 1.3) + bush(380, 470, 1) + tree(20 + 30, 402, .5);
    const cards = say.map(([t, b, ref, x, y], i) => { const w = 176, [sx, sy] = stops[i], body = wrap(b, w - 24, 15.5), refs = ref.split('; '), h = 40 + body.length * 19 + refs.length * 18 + 8, low = i === 4, cx = Math.max(x + 14, Math.min(x + w - 14, sx)); let q = y + 27, out = P(low ? `M${cx},${y}L${sx},${sy + 15}` : `M${cx},${y + h}L${sx},${sy - 15}`, 'none', K.gold, 2.5) + R(x, y, w, h, K.bg, K.gold, 1.5, 'rx="9"') + T(x + 12, q, t, 18, { a: 'start', b: 1, f: K.gold }); q += 22; for (const l of body) { out += T(x + 12, q, l, 15.5, { a: 'start' }); q += 19; } for (const l of refs) { out += T(x + 12, q, l, 15, { a: 'start', b: 1, f: K.gold }); q += 18; } return `<g class="ld">${out}</g>`; }).join('');
    const nums = stops.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="${C.scarlet}" stroke="${C.linen}" stroke-width="3"/><g class="num">${T(x, y + 6.5, i + 1, 19, { b: 1, f: '#fff' })}</g>`).join('');
    return sheet(20, 'The Romans Road', `<defs>${lin('sky', C.sky1, C.sky2)}</defs>` + scene('c', 20, 52, 920, 432, land + cards + nums), ['B', 'A'], 'Read each verse aloud with the person and ask them what it says.');
  }

  // ---------- 18 Abraham's Family (a family tree) ----------
  function abraham() {
    uid = 'd18'; const N = { terah: [480, 88, 'Terah', 'father of three'], nahor: [150, 184, 'Nahor', 'Genesis 11:26'], abram: [480, 184, 'Abraham', 'husband of Sarah', 1], haran: [810, 184, 'Haran', 'died in Ur'], ishmael: [150, 286, 'Ishmael', 'son of Hagar'], isaac: [430, 286, 'Isaac', 'son of Sarah', 1], six: [630, 286, 'Six sons', 'of Keturah'], lot: [810, 286, 'Lot', 'son of Haran'], esau: [280, 382, 'Esau', 'Edom'], jacob: [520, 382, 'Jacob', 'named Israel', 1], sons: [520, 462, 'Twelve sons', 'the tribes', 1] };
    const w = 166, h = 52, link = (a, b) => { const p = N[a], q = N[b], on = p[4] && q[4] || a === 'terah' && b === 'abram', my = (p[1] + q[1]) / 2, x = Math.sign(q[0] - p[0]) * 12; const D = p[0] === q[0] ? `M${p[0]},${p[1] + 26}V${q[1] - 26}` : `M${p[0]},${p[1] + 26}V${my - 12}Q${p[0]},${my} ${p[0] + x},${my}H${q[0] - x}Q${q[0]},${my} ${q[0]},${my + 12}V${q[1] - 26}`; return [on, P(D, 'none', on ? K.gold : K.mut, on ? 5 : 2)]; };
    const L = ['terah-nahor', 'terah-haran', 'haran-lot', 'abram-ishmael', 'abram-six', 'isaac-esau', 'terah-abram', 'abram-isaac', 'isaac-jacob', 'jacob-sons'].map(x => link(...x.split('-'))).sort((a, b) => !!a[0] - !!b[0]).map(x => x[1]).join('');
    const icon = { abram: g => tent(g), sons: g => rep(12, i => `<circle cx="${-13 + i % 4 * 8.5}" cy="${-9 + (i / 4 | 0) * 9}" r="3.1" fill="${C.line}"/>`) }, tent = () => P('M-15,12L0,-14L15,12Z', C.linen) + P('M0,-14L-4,12H4Z', C.dark, null);
    const nodes = Object.entries(N).map(([k, [x, y, n, sub, on]]) => { const ic = icon[k]; return R(x - w / 2, y - h / 2, w, h, on ? `var(--k-B,${KIND.B[1]})` : K.panel, on ? K.gold : K.mut, on ? 2 : 1.3, 'rx="26"') + (ic ? G(x - w / 2 + 29, y + 1, 1, ic()) : '') + T(x + (ic ? 18 : 0), y - 2, n, 18, { b: 1, f: on ? `var(--k-t,#1e1a10)` : K.ink }) + T(x + (ic ? 18 : 0), y + 17, sub, 14.5, { f: on ? `var(--k-t,#1e1a10)` : /\d:/.test(sub) ? K.gold : K.ink }); }).join('');
    const key = P('M660,440h44', 'none', K.gold, 5) + T(714, 445, 'The line of the promise', 15, { a: 'start', b: 1 }) + T(714, 464, 'Genesis 17:19; 28:13-15', 14, { a: 'start', f: K.gold }) + P('M660,386h44', 'none', K.mut, 2) + T(714, 391, 'Other sons of the family', 15, { a: 'start' });
    return sheet(18, 'Abraham’s Family', L + nodes + key, ['B'], 'The promise passes through Isaac and Jacob, whose twelve sons head the tribes of Israel.');
  }

  // ---------- 6 The Bible Covenants ----------
  function covenants() {
    uid = 'd6'; const w = 218, h = 204, bow = [C.scarlet, C.flame, C.gold, C.leaf, C.blue, C.purple].map((c, i) => P(`M${-52 + i * 5.5},24A${52 - i * 5.5},${52 - i * 5.5} 0 0 1 ${52 - i * 5.5},24`, 'none', c, 5.5)).join('');
    const tab = a => P(`M${a},26V-14q0,-12 14,-12t14,12V26Z`, C.stone) + rep(4, i => P(`M${a + 6},${-10 + i * 8}h16`, 'none', C.stone2, 1.8));
    const I = [[['sky1', 'sky2'], P('M-120,30Q0,8 120,30V60H-120Z', C.land, null) + tree(0, 34, .72, C.fruit)], [['night2', 'flame'], P('M-120,26Q0,14 120,26V60H-120Z', C.earth, null) + P('M-44,30C-30,8 -14,34 0,14C12,-2 26,12 38,-4', 'none', C.leaf, 8) + O(41, -7, 9, 6, C.leaf) + `<circle cx="44" cy="-9" r="1.6" fill="${C.line}"/>` + rays(-30, -14, 50, 12, .8) + `<circle cx="-30" cy="-14" r="6" fill="${C.light}"/>`], [['sky1', 'sky2'], P('M-120,26Q0,10 120,26V60H-120Z', C.water, null) + bow], [['night1', 'night2'], `<g transform="translate(-112 -40)">${stars(38, 224, 58)}</g>` + P('M-120,30Q0,14 120,30V60H-120Z', C.sand2, null) + P('M-24,32L0,-8L24,32Z', C.linen) + P('M0,-8L-6,32H6Z', C.dark, null)], [['night2', 'flame'], P('M-120,40L-60,-14L-34,14L0,-34L38,14L66,-10L120,40Z', C.stone2, null) + tab(-30) + tab(2)], [['sky1', 'sky2'], P('M-120,22Q-50,-12 0,12T120,4V60H-120Z', C.hill2, null) + P('M-120,34Q0,14 120,34V60H-120Z', C.land, null) + tree(-60, 34, .42) + tree(66, 32, .42) + rep(5, i => P(`M${-24 + i * 12},34v-22q0,-6 -4,-10M${-24 + i * 12},14q4,-4 5,-11M${-24 + i * 12},12v-11`, 'none', C.gold, 2.6))], [['night2', 'flame2'], rays(0, -4, 80, 18, .7) + P('M-36,24V-14l18,14L0,-26L18,0l18,-14V24Z', C.gold) + [-18, 0, 18].map(x => `<circle cx="${x}" cy="15" r="4" fill="${C.scarlet}"/>`).join('')], [['sky2', 'flame2'], rays(0, -8, 80, 18, .7) + P('M-20,-24H20C20,2 10,8 4,10V24H14V29H-14V24H-4V10C-10,8 -20,2 -20,-24Z', C.gold) + O(0, -24, 20, 5, C.scarlet)]];
    const D = [['Edenic', 'Dominion and one command', 'Genesis 1:28; 2:16-17'], ['Adamic', 'Curse, and the promised Seed', 'Genesis 3:15-19'], ['Noahic', 'No more flood; the rainbow', 'Genesis 9:11-13'], ['Abrahamic', 'Seed, land and blessing to all', 'Genesis 12:1-3; 15:18'], ['Mosaic', 'The law given to Israel', 'Exodus 19:5; 24:7-8'], ['Land', 'Israel gathered back to the land', 'Deuteronomy 30:3-5'], ['Davidic', 'A house, throne and kingdom', '2 Samuel 7:12-16'], ['New', 'Sins forgiven, the law in the heart', 'Jeremiah 31:31-34; Luke 22:20']];
    const out = D.map(([n, b, ref], i) => { const x = 24 + i % 4 * 231.3, y = 58 + (i / 4 | 0) * 216, c = x + w / 2; let q = y + 146; const rows = wrap(b, w - 18, 15); return `<defs>${lin('s' + i, C[I[i][0][0]], C[I[i][0][1]])}<clipPath id="${uid}c${i}"><path d="M${x},${y + 106}V${y + 10}q0,-10 10,-10h${w - 20}q10,0 10,10V${y + 106}Z"/></clipPath></defs>` + R(x, y, w, h, K.panel, K.line, 1, 'rx="10"') + `<g clip-path="${url('c' + i)}">${R(x, y, w, 106, url('s' + i), null)}<g transform="translate(${r(c)} ${y + 53}) scale(1.13)">${I[i][1]}</g></g>` + R(x, y + 104, w, 3, K.gold, null) + T(c, y + 127, n, 19, { b: 1, f: K.gold }) + rows.map(l => { const o = T(c, q, l, 15); q += 17.5; return o; }).join('') + (wide(ref, 14.5, 1) > w - 14 ? ref.split('; ') : [ref]).map(l => { const o = T(c, q + 1, l, 14.5, { b: 1, f: K.gold }); q += 16.5; return o; }).join(''); }).join('');
    return sheet(6, 'The Bible Covenants', out, ['B', 'A'], 'Several names are theological; Scripture does not call every one a covenant. Some depend only on God, others also call for obedience.');
  }

  // ---------- 58 The Tabernacle, to scale ----------
  function tabernacle() {
    uid = 'd58'; const s = 4.8, X = 30, Y = 82, q = n => n * s; // north is up, so the gate, on the east, is at the right
    const east = X + q(100), mid = Y + q(25), tx = X + q(20), ty = mid - q(5);
    const post = (x, y) => `<circle cx="${r(x)}" cy="${r(y)}" r="2.6" fill="${C.brass}" stroke="${C.line}" stroke-width=".6"/>`;
    let out = `<defs>${lin('sand', C.sand, C.sand2)}${lin('au', C.gold3, C.gold)}</defs>` + R(X, Y, q(100), q(50), url('sand'), null) + R(X, Y, q(100), q(50), 'none', C.linen, 5) + R(X, Y, q(100), q(50), 'none', C.line, .8) + rep(21, i => post(X + q(i * 5), Y) + post(X + q(i * 5), Y + q(50))) + rep(9, i => post(X, Y + q(5 + i * 5)) + (i < 9 ? post(east, Y + q(5 + i * 5)) : ''));
    out += [C.blue, C.purple, C.scarlet, C.linen].map((c, i) => R(east - 4.5, mid - q(10) + i * q(5), 9, q(5), c, C.line, .6)).join('');
    out += R(tx, ty, q(30), q(10), C.wood2) + R(tx + 2, ty + 2, q(10) - 2, q(10) - 4, C.purple, null) + R(tx + q(10), ty + 2, q(20) - 2, q(10) - 4, C.gold, null);
    const ax = X + q(72), lx = X + q(59.5);
    out += R(ax, mid - q(2.5), q(5), q(5), C.brass) + rep(4, i => R(ax + (i % 2 ? q(5) - 3 : -3), mid - q(2.5) + (i > 1 ? q(5) - 3 : -3), 6, 6, C.brass2)) + flame(ax + q(2.5), mid + 9, .75) + O(lx, mid, 8.5, 8.5, C.brass) + O(lx, mid, 5.5, 5.5, C.water, null);
    const num = (x, y, n) => `<circle cx="${r(x)}" cy="${r(y)}" r="10" fill="${K.bg}" stroke="${K.gold}" stroke-width="1.5"/><g class="num">${T(x, y + 5, n, 14, { b: 1 })}</g>`;
    out += P(`M${east + 2},${mid}H${ax + q(5) + 9}`, 'none', C.scarlet, 2.4, 'stroke-dasharray="6 5"') + num(east - 16, mid - 14, 1) + num(ax + q(2.5), mid - 28, 2) + num(lx, mid - 24, 3) + dim(X, Y + q(50) + 14, east, Y + q(50) + 14, '100 cubits') + P(`M${X + 12},${Y + 5}v${q(50) - 10}M${X + 7},${Y + 5}h10M${X + 7},${Y + q(50) - 5}h10`, 'none', C.line, 1.4) + T(X + 20, mid + 5, '50 cubits', 14, { a: 'start', b: 1, f: C.line }) + T(X + q(50), Y + 24, 'The court: fine linen five cubits high', 14.5, { b: 1, f: C.line });
    // The tent, larger: 13 units to a cubit, 30 by 10.
    const k = 12.6, ix = 546, iy = 126, b = n => n * k;
    out += P(`M${tx + q(30)},${ty}L${ix},${iy}M${tx + q(30)},${ty + q(10)}L${ix},${iy + b(10)}`, 'none', K.gold, 1, 'stroke-dasharray="4 5"') + T(ix + b(15), iy - 30, 'The tent, larger', 15.5, { b: 1, f: K.gold }) + R(ix - 5, iy - 5, b(30) + 10, b(10) + 10, C.gold2) + R(ix, iy, b(10), b(10), C.night2, null) + R(ix + b(10), iy, b(20), b(10), C.sand, null) +
      R(ix + b(10) - 4, iy, 8, b(10), C.purple) + rep(4, i => `<circle cx="${ix + b(10)}" cy="${iy + 12 + i * (b(10) - 24) / 3}" r="3.8" fill="${C.gold}" stroke="${C.line}"/>`) + R(ix + b(30), iy, 6, b(10), C.blue) + rep(5, i => `<circle cx="${ix + b(30) + 3}" cy="${iy + 8 + i * (b(10) - 16) / 4}" r="3.6" fill="${C.gold}" stroke="${C.line}"/>`) +
      R(ix + b(4.25), iy + b(3.75), b(1.5), b(2.5), C.gold) + P(`M${ix + b(4.45)},${iy + b(4.2)}h${b(1.1)}M${ix + b(4.45)},${iy + b(5.8)}h${b(1.1)}`, 'none', C.gold2, 4) +
      R(ix + b(12), iy + b(4.5), b(1), b(1), C.gold) + R(ix + b(20), iy + b(.8), b(2), b(1), C.gold) + rep(12, i => O(ix + b(20.22) + (i % 6) * 3.95, iy + b(1.05) + (i > 5 ? 6 : 0), 1.7, 2.2, C.wood3, C.line, .4)) + P(`M${ix + b(19.6)},${iy + b(8.7)}h${b(2.8)}`, 'none', C.gold2, 4) + rep(7, i => `<circle cx="${ix + b(19.6) + i * b(2.8) / 6}" cy="${iy + b(8.7)}" r="3" fill="${C.flame2}" stroke="${C.line}" stroke-width=".7"/>`) +
      [0, 1].map(e => G(ix + b(5), iy + b(e ? 6.25 : 3.75), 1, `<g transform="rotate(${e ? 180 : 0})">${P('M-8,1C-10,6 -8,11 -3,14C-3,9 -2,5 0,3C2,5 3,9 3,14C8,11 10,6 8,1Z', C.gold3, C.line, .7)}${O(0, 2.4, 2.4, 2.4, C.gold2, C.line, .5)}</g>`)).join('') +
      wingDefs('d58') + G(888 - 480 * .17, 361 - 430 * .17, .17, arkArt('d58', url('au'))) + num(836, 345, 8) + num(ix + b(24), iy + b(1.6), 4) + num(ix + b(24), iy + b(8.4), 5) + num(ix + b(14.4), iy + b(5), 6) + num(ix + b(10), iy + b(10) + 16, 7) + num(ix + b(7.4), iy + b(5), 8) + T(ix + b(5), iy + 20, 'Most Holy', 14, { b: 1, f: C.linen }) + T(ix + b(15.6), iy + 20, 'Holy', 14, { b: 1, f: C.line }) + dim(ix + b(10) + 14, iy + b(10) + 16, ix + b(30), iy + b(10) + 16, '20 cubits') + dim(ix, iy + b(10) + 16, ix + b(10) - 14, iy + b(10) + 16, '10') +
      P(`M906,70V100M906,70l-5,8M906,70l5,8`, 'none', K.gold, 2) + T(906, 64, 'N', 14, { b: 1 }) + T(ix + 7, iy + b(10) + 58, 'Lengths inside the tent are worked out from its', 14, { a: 'start', f: K.mut }) + T(ix + 7, iy + b(10) + 74, 'boards and curtains (Exodus 26:1-33).', 14, { a: 'start', f: K.mut });
    const it = [['Gate', 'On the east; 20 cubits wide', 'Exodus 27:13-16'], ['Altar', '5 by 5, and 3 high; brass', 'Exodus 27:1-2'], ['Laver', 'Between the altar and the tent', 'Exodus 30:18-21'], ['Table', 'North side; twelve cakes', 'Exodus 26:35; Lev. 24:5-6'], ['Lampstand', 'South side; seven lamps', 'Exodus 26:35; 25:31-37'], ['Incense altar', '1 by 1, and 2 high; gold', 'Exodus 30:1-6'], ['Veil', 'Divides holy from most holy', 'Exodus 26:31-33'], ['Ark', '2½ by 1½ by 1½', 'Exodus 25:10-22']];
    out += it.map(([t, w, ref], i) => { const x = 30 + (i % 4) * 230, y = 378 + (i / 4 | 0) * 60; return num(x + 10, y - 5, i + 1) + T(x + 27, y, t, 15.5, { a: 'start', b: 1 }) + T(x + 27, y + 18, w, 14, { a: 'start' }) + T(x + 27, y + 35, ref, 14, { a: 'start', f: K.gold }); }).join('');
    return sheet(58, 'The Way In: the Tabernacle and Its Furniture', T(X, 66, 'Seen from above, to scale. The priest came in from the east.', 14.5, { a: 'start' })  + out + mark(536, iy + b(10) + 53, 'R'), ['B', 'R', 'A'], 'Not told: where in the court the tent and altar stood, and the size and shape of the laver.');
  }

  // The ark (Exodus 25:10-20): 104 units to a cubit, 2½ long and 1½ high. d is the name of the wing, au the fill of the gold.
  const ARK = { cx: 480, w: 260, h: 156, x: 350, y: 268 };
  function arkArt(d, au) {
    const { cx, w, h, x, y } = ARK;
    // The cherubims (Exodus 25:18-20; 37:7-9): one on each end and of one piece with the mercy seat, wings stretched on high over it, faces one to
    // another and toward the mercy seat. Whether the wings touched is not told: they are drawn apart. Their look is the artist's.
    // Each has two wings here, both of one colour: Exodus says "their wings" and gives no number.
    const cher = f => `<g data-cherub="${f ? 2 : 1}" transform="translate(${cx} 0)${f ? ' scale(-1 1)' : ''}">` + wing(d, -98, 202, -66, .9, C.gold3) + wing(d, -101, 206, -41, .86, C.gold3) + P(`M-100,196C-114,202 -124,228 -127,${y - 6}H-70C-71,240 -72,214 -82,200C-88,192 -94,192 -100,196Z`, C.gold, C.line, 1.2) +
      P(`M-110,222C-116,234 -118,246 -118,${y - 9}M-99,218C-103,234 -105,246 -105,${y - 9}M-88,226C-90,236 -92,248 -92,${y - 9}`, 'none', C.gold2, 1.3) +
      G(-79, 186, 1.12, `<g transform="rotate(30)">${P('M-6,17C-5,12 -7,9 -9,6C-13,-2 -12,-13 -3,-16C4,-18 10,-14 11,-7C11,-5.6 11,-4.6 11.2,-3.8L14,1.4C14.4,2.4 13.6,2.8 12.4,3L12.8,5L11.8,6L12.2,7.6C12.4,9 11.6,9.8 10,9.8C7,9.8 5,10.4 4,12L5,18Z', C.gold3, C.line, .9) + P('M-6,18C-6,12 -9,9 -11,4C-15,-4 -13,-15 -4,-18C3,-20 10,-17 11.4,-9C7,-12 3,-11 1,-7C0,-4 1,-1 -1,2C-3,6 -2,12 -4,19Z', C.gold2, C.line, .7) + P('M-9,-6C-6,-12 0,-15 6,-14M-9,1C-8,-4 -5,-8 -1,-9', 'none', C.gold, .8) + P('M6.6,-3.6q2.4,-1 4,0M7,-1q1.8,1.2 3.6,.3M9.4,6.2q1.4,.5 2.6,.1', 'none', C.line, .9)}</g>`) + '</g>';
    return cher() + cher(1) + R(x, y - 9, w, 10, C.gold, C.line, 1, 'data-part="mercy-seat"') + [-126.4, 72.6].map(a => R(cx + a, y - 11, 53.8, 4, C.gold, null)).join('') + R(x, y, w, h, au, C.line, 1, 'data-part="ark"') + R(x + 12, y + 26, w - 24, h - 44, 'none', C.gold2, 1.6) + R(x - 4, y, w + 8, 9, C.gold2) + rep(27, i => `<circle cx="${r(x + 1 + i * 9.9)}" cy="${y + 4.5}" r="2.9" fill="${C.gold3}"/>`) + [x + 14, x + w - 14].map(a => O(a, y + h - 20, 9, 9, 'none', C.gold2, 4)).join('') + R(x - 78, y + h - 25, w + 156, 9, C.gold, C.line, 1, 'rx="4"') + [x + 14, x + w - 14].map(a => P(`M${a - 5},${y + h - 27}q5,-6 10,0v13q-5,6 -10,0Z`, C.gold2, C.line, .8)).join('') + [x + 5, x + w - 21].map(a => R(a, y + h, 16, 6, C.gold2)).join('');
  }

  // ---------- 61 The Most Holy Place ----------
  function mostHoly() {
    uid = 'd61'; const { cx, w, h, x, y } = ARK;
    const vx = 34, hung = veil('d61v', vx + 4, 84, 188, 282, { rows: 3 }) + R(vx, 80, 196, 6, C.gold) + [0, 62.7, 125.3, 188].map(a => R(vx + a, 72, 8, 296, C.gold) + R(vx + a - 3, 368, 14, 9, C.silver)).join('');
    let out = `<defs>${lin('au', C.gold3, C.gold)}${rad('glow', C.light, C.light)}</defs>` + wingDefs('d61') + O(cx, 214, 190, 150, url('glow'), null) + arkArt('d61', url('au')) + hung + dim(x, y + h + 24, x + w, y + h + 24, '2½ cubits long') + dim(x + w + 92, y, x + w + 92, y + h, '1½') + `<g class="ld">${T(262, 208, 'From above', 14, { a: 'start', f: K.mut }) + R(262, 216, 60, 36, url('au'), C.line, 1) + T(262, 270, '1½ cubits', 14, { a: 'start', b: 1 }) + T(262, 287, 'wide', 14, { a: 'start', b: 1 })}</g>`;
    out += note(34, 400, 208, 'B', 'The veil', 'Blue, purple, scarlet and fine linen, with cherubims; four pillars, silver sockets', 'Exodus 26:31-33');
    let ny = 78; for (const a of [['B', 'Mercy seat of pure gold', 'As long and broad as the ark', 'Exodus 25:17'], ['B', 'Two cherubims of gold', 'One on each end, wings over the mercy seat, faces one to another and toward it', 'Exodus 25:18-20'], ['B', 'The ark', 'Shittim wood overlaid with gold; a crown of gold round about; four rings; the staves stay in', 'Exodus 25:10-15'], ['B', 'Within the ark', 'The tables of the covenant, the golden pot that had manna, Aaron’s rod', 'Exodus 25:16; Hebrews 9:4']]) { out += note(722, ny, 224, ...a); ny += note.h + 9; }
    const g = 742; out += [g, g + 26].map(a => P(`M${a},478v-26q0,-9 10.5,-9t10.5,9v26Z`, C.stone) + P(`M${a + 5},456h11M${a + 5},463h11M${a + 5},470h11`, 'none', C.stone2, 1.4)).join('') + P(`M${g + 72},478c-12,-6 -10,-20 -4,-24v-7h16v7c6,4 8,18 -4,24Z`, C.gold) + P(`M${g + 116},479L${g + 156},446`, 'none', C.wood2, 5) + [[128, 466], [140, 456], [150, 447]].map(([a, b]) => O(g + a, b - 5, 4.5, 3.4, C.linen) + O(g + a + 7, b + 4, 4, 2.6, C.leaf)).join('');
    out += note(247, 78, 122, 'B', 'Once a year', 'Only the high priest entered, with blood', 'Hebrews 9:7');
    out += mark(43, 497, 'A') + `<g class="ld">${T(58, 502, 'Four wings on the veil: artist’s picture', 14, { a: 'start' })}</g>`;
    return sheet(61, 'The Most Holy Place', out + mark(388, 478, 'A') + T(402, 483, 'The look of the cherubims is not told', 14, { a: 'start' }), ['B', 'A'], 'The ark: 2½ cubits long, 1½ wide and 1½ high, drawn to measure. “There I will meet with thee” (Exodus 25:22).');
  }

  // ---------- 33 The Whole Armour of God ----------
  function armour() {
    uid = 'd33'; const cx = 480;
    const leg = f => `<g${f ? ' transform="translate(960 0) scale(-1 1)"' : ''}>${P('M446,318C440,346 442,366 446,384C442,404 444,428 449,448L468,448C470,424 470,404 467,384C472,362 476,340 477,318Z', C.skin) + P('M447,384C441,404 444,428 448,444L468,444C471,424 471,404 467,384C460,390 453,390 447,384Z', url('st')) + P('M457,392V440', 'none', C.silver2, 1.2) + P('M446,446L470,446L471,460C462,465 440,466 428,463C428,456 438,452 446,446Z', C.wood2) + P('M449,448L468,458M468,448L447,458', 'none', C.wood3, 1.8)}</g>`;
    const fig = O(cx, 464, 96, 9, C.dark, null, 0, 'opacity=".4"') + P('M446,176C420,196 412,300 424,420C450,434 512,434 536,420C548,300 540,196 514,176Z', C.scarlet) + P('M430,220C424,290 426,360 432,420M530,220C536,290 534,360 528,420', 'none', C.line, 1, 'opacity=".5"') + leg() + leg(1) +
      P('M440,286H520L528,332C500,341 460,341 432,332Z', C.scarlet) + rep(7, i => P(`M${441 + i * 11.3},284l${-3 + i * .9},44q5,5 10,0l${1 + i * .3},-44Z`, C.wood2, C.line, .8) + `<circle cx="${445 + i * 11.5}" cy="318" r="1.8" fill="${C.gold}"/>`) +
      P('M441,184C424,190 418,206 416,224L405,262L420,268L436,230Z', C.skin) + P('M519,184C536,190 543,206 546,224L556,252L541,260L526,230Z', C.skin) +
      P('M441,180C452,174 468,180 480,180C492,180 508,174 519,180L526,214C524,240 520,260 520,284H440C440,260 436,240 434,214Z', url('st')) + P('M480,182V282M444,216C456,230 472,228 480,218C488,228 504,230 516,216M452,248h56M450,264h60', 'none', C.silver2, 1.6) +
      P('M441,180C430,184 424,196 424,206C434,204 444,206 450,212L456,180Z', url('st')) + P('M519,180C530,184 536,196 536,206C526,204 516,206 510,212L504,180Z', url('st')) +
      R(437, 276, 86, 13, C.wood2, C.line, 1, 'rx="3"') + R(471, 273, 18, 19, C.gold, C.line, 1, 'rx="3"') +
      P('M470,166h20v14q-10,8 -20,0Z', C.skin2) + O(cx, 146, 18, 23, C.skin) + P('M464,152C466,172 494,172 496,152C490,162 470,162 464,152Z', C.hair, null) + `<circle cx="473" cy="146" r="1.9" fill="${C.line}"/><circle cx="487" cy="146" r="1.9" fill="${C.line}"/>` + P('M480,147v7M475,158h10', 'none', C.line, 1.2) +
      P('M480,102C452,102 454,132 456,142L464,143C466,136 494,136 496,143L504,142C506,132 508,102 480,102Z', url('st')) + P('M458,142C456,156 459,166 465,171L468,146ZM502,142C504,156 501,166 495,171L492,146Z', url('st')) + P('M454,140C466,133 494,133 506,140', 'none', C.gold, 3) + P('M474,104C470,84 490,84 486,104Z', C.scarlet) + P('M452,116C456,82 504,82 508,116C498,98 462,98 452,116Z', C.scarlet) +
      // shield on his left arm (our right), sword in his right hand
      P('M534,212C556,202 586,202 608,212C612,262 612,316 608,366C586,376 556,376 534,366C530,316 530,262 534,212Z', C.scarlet) + P('M540,218C560,210 582,210 602,218C606,264 606,314 602,360C582,368 560,368 540,360C536,314 536,264 540,218Z', 'none', C.gold, 3) + `<circle cx="571" cy="289" r="17" fill="${C.gold}" stroke="${C.line}"/><circle cx="571" cy="289" r="7" fill="${C.gold3}" stroke="${C.gold2}"/>` + P('M571,222V268M571,310V356M546,289H552M590,289H596', 'none', C.gold, 3) +
      P('M398,246V130L407,108L416,130V246Z', url('st')) + P('M407,124V242', 'none', C.silver2, 2.6) + R(386, 244, 42, 9, C.gold, C.line, 1, 'rx="3.5"') + R(400, 252, 14, 20, C.wood2) + O(407, 275, 8.5, 5.5, C.gold) + P('M398,256q9,-4 18,0v12q-9,5 -18,0Z', C.skin) +
      [[640, 250, -14], [646, 360, -8]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M-30,0H34', 'none', C.wood2, 3) + P('M34,0l12,-5M34,0l12,5', 'none', C.linen2, 2)}</g>` + flame(x - 28, y + 14 - a * .4, .7)).join('');
    const L = [[6, 34, 82, 'Sword of the Spirit', 'Which is the word of God', 'Ephesians 6:17'], [1, 34, 214, 'Loins girt about with truth', 'The belt', 'Ephesians 6:14'], [3, 34, 316, 'Feet shod', 'With the preparation of the gospel of peace', 'Ephesians 6:15'], [5, 700, 82, 'Helmet of salvation', '', 'Ephesians 6:17'], [2, 700, 176, 'Breastplate of righteousness', '', 'Ephesians 6:14'], [4, 700, 306, 'Shield of faith', 'To quench all the fiery darts of the wicked', 'Ephesians 6:16']];
    const n = (x, y, k) => `<circle cx="${x}" cy="${y}" r="13" fill="${K.gold}"/>` + T(x, y + 5.5, k, 15, { b: 1, f: K.bg });
    let out = `<defs>${lin('st', C.silver, C.silver2)}${rad('g', C.light, C.light)}</defs>` + O(cx, 268, 215, 205, url('g'), null, 0, 'opacity=".22"');
    // Each line ends in a dot on its own piece and passes beside everything else: under the sword's handle to the belt, over the shoulder guard to
    // the breastplate. The dot has a rim in the colour of the page, so that it is seen on the steel in every theme and on paper.
    const lines = [[6, 'M226,83L407,142'], [1, 'M262,236L318,286L442,286'], [3, 'M270,326L438,456'], [5, 'M684,82L498,122'], [2, 'M684,172L512,162L497,194'], [4, 'M684,308L588,332']];
    const line = ([k, d]) => { const [x, y] = d.split('L').pop().split(','); return `<g class="ld" data-n="${k}">${P(d, 'none', K.gold, 1.6)}<circle cx="${x}" cy="${y}" r="4" fill="${K.gold}" stroke="${K.bg}" stroke-width="1.3"/></g>`; };
    out += fig + lines.map(line).join('') + L.map(([k, x, y, t, b, ref]) => { let at = y + 5, s = n(x + 13, y, k); for (const l of wrap(t, 206, 17, true)) { s += T(x + 34, at, l, 17, { a: 'start', b: 1 }); at += 20; } if (b) for (const l of wrap(b, 200, 14.5)) { s += T(x + 34, at, l, 14.5, { a: 'start' }); at += 18; } return s + T(x + 34, at, ref, 14, { a: 'start', f: K.gold }); }).join('');
    out += R(24, 474 - 74, 330, 80, K.panel, K.line, 1, 'rx="8"') + mark(42, 420, 'B') + T(56, 425, 'Praying always', 17, { a: 'start', b: 1 }) + T(56, 445, 'And watching, in the Spirit. This is not a', 14.5, { a: 'start' }) + T(56, 463, 'piece of armour.  Ephesians 6:18', 14.5, { a: 'start' }) + R(660, 400, 276, 80, K.panel, K.line, 1, 'rx="8"') + mark(678, 420, 'A') + T(692, 425, 'The figure is a picture', 15.5, { a: 'start', b: 1 }) + T(692, 445, 'Paul names the pieces. He does not', 14, { a: 'start' }) + T(692, 463, 'tell their shape or colour.', 14, { a: 'start' });
    return sheet(33, 'The Whole Armour of God', out, ['B', 'A'], 'The numbers follow Paul’s order. “Put on the whole armour of God” (Ephesians 6:11).');
  }

  // ---------- 50 Baptism by Immersion ----------
  function baptism() {
    uid = 'd50'; const w = 294, h = 258, y = 56;
    const wave = (yy, o = .8) => P(`M-6,${yy}${rep(8, () => 'q10,-6 20,0t20,0')}`, 'none', C.foam, 2, `opacity="${o}"`);
    const back = R(0, 0, w, h, url('sky'), null) + `<g transform="translate(0 0)">${P('M0,118Q60,72 130,108T294,92V260H0Z', C.hill1, null) + P('M0,138Q90,112 180,134T294,126V260H0Z', C.hill2, null)}</g>` + tree(26, 150, .66) + tree(268, 146, .72) + bush(62, 152, .8) + bush(232, 148, .7) + R(0, 148, w, 120, url('sea'), null);
    const over = R(0, 172, w, 100, C.water, null, 0, 'opacity=".62"') + wave(172) + wave(196, .45) + wave(222, .35) + wave(244, .3);
    const robe = { robe: C.linen, sash: C.linen2 }, min = { robe: C.robe, beard: 1 };
    const A = [
      person(118, 246, 1.36, { ...min, pose: ['down', 'fwd'] }) + person(196, 244, 1.3, { ...robe, pose: 'down' }) + over,
      person(150, 246, 1.36, { ...min, pose: ['down', 'down'] }) + `<g transform="translate(66 208) rotate(-84) scale(1.22 -1.22)">${person(0, 0, 1, { ...robe })}</g>` + over + P('M126,152C122,170 118,184 116,196M176,152C180,170 176,184 172,196', 'none', C.robe, 13) + O(116, 200, 6, 5, C.skin) + O(172, 200, 6, 5, C.skin) + O(150, 172, 76, 8, 'none', C.foam, 2) + O(150, 172, 102, 13, 'none', C.foam, 1.4),
      rays(200, 90, 150, 20, .55) + person(116, 246, 1.36, { ...min, pose: ['down', 'fwd'] }) + person(200, 236, 1.32, { ...robe, pose: 'up' }) + over + rep(8, i => `<circle cx="${160 + (i * 29) % 84}" cy="${146 + (i * 17) % 24}" r="${1.8 + i % 2}" fill="${C.foam}"/>`),
    ];
    const cross = R(-3, -44, 6, 44, C.wood2) + R(-16, -34, 32, 6, C.wood2) + P('M-26,0Q0,-12 26,0Z', C.land2, null);
    const tomb = open => P('M-30,0C-30,-30 -14,-42 2,-42C20,-42 32,-26 32,0Z', C.stone) + P('M-13,0V-14C-13,-26 13,-26 13,-14V0Z', open ? C.light : C.dark) + O(open ? 28 : 0, -12, 13, 13, C.stone2);
    const say = [['1. He has believed', 'One who has trusted Christ comes to be baptized', 'Acts 2:41; Acts 8:36-38', 'Christ died for our sins', cross], ['2. Buried with Him', 'Under the water: His death and burial', 'Romans 6:3-4', 'He was buried', tomb(0)], ['3. Raised to walk', 'In newness of life', 'Romans 6:4; Colossians 2:12', 'He rose again the third day', tomb(1)]];
    let out = `<defs>${lin('sky', C.sky1, C.sky2)}${lin('sea', C.water, C.water2)}</defs>`;
    say.forEach(([t, b, ref, g, icon], i) => { const x = 24 + i * 309; out += `<g transform="translate(${x} ${y})">${scene('p' + i, 0, 0, w, h, back + A[i])}</g>` + T(x + w / 2, 340, t, 18, { b: 1, f: K.gold }); let q = 361; for (const l of wrap(b, w - 6, 15)) { out += T(x + w / 2, q, l, 15); q += 18; } out += T(x + w / 2, 397, ref, 14, { f: K.gold }) + G(x + 34, 476, 1, icon) + T(x + 82, 452, g, 15.5, { a: 'start', b: 1 }) + T(x + 82, 471, '1 Corinthians 15:' + (i ? 4 : 3), 14, { a: 'start', f: K.gold }); });
    out += P('M24,412H936', 'none', K.line, 1) + R(376, 402, 208, 20, K.bg, null) + T(480, 417, 'What the water pictures', 14.5, { i: 1, f: K.mut });
    return sheet(50, 'Baptism by Immersion', out, ['B', 'T', 'A'].slice(0, 0).concat(['B', 'T', 'A']), 'Teaching view: baptism is by immersion and follows salvation. It pictures the gospel; it does not save.');
  }

  // ---------- 69 Daniel's Four Kingdoms ----------
  function kingdoms() {
    uid = 'd69'; const cx = 176;
    const half = f => `<g${f ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : ''}>${P('M150,146C128,148 118,160 116,178L108,232L106,268L118,270L126,234L136,196Z', url('ag')) + O(112, 276, 7, 9, C.silver) +
      P('M142,298C138,318 138,336 143,352L172,352L175,298Z', url('br')) + P('M143,352C138,380 142,410 147,430H170C173,404 173,378 172,352Z', url('fe')) + P('M156,360V424', 'none', C.iron2, 1.4)}</g>`;
    const feet = f => `<g${f ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : ''}>${P('M147,430H170L171,452H122C122,444 138,440 147,430Z', url('fe')) + P('M147,430L158,430L150,441L161,452H142L136,441Z', C.clay, null) + P('M122,452C122,446 128,444 132,442L130,452Z', C.clay, null)}</g>`;
    const statue = O(cx, 456, 86, 9, C.dark, null, 0, 'opacity=".45"') + half() + half(1) + feet() + feet(1) + P('M150,146C160,140 192,140 202,146C212,170 208,196 204,222H148C144,196 140,170 150,146Z', url('ag')) + P('M176,150V220M152,184C162,194 172,192 176,186C180,192 190,194 200,184M156,204h40', 'none', C.silver2, 1.5) +
      P('M148,222H204C206,240 206,252 208,262H144C146,252 146,240 148,222Z', url('br')) + P('M142,262H210L214,316C200,324 152,324 138,316Z', url('br')) + rep(6, i => P(`M${150 + i * 10.4},264l${-4 + i * 1.6},54`, 'none', C.brass2, 1.3)) + R(141, 258, 70, 8, C.brass2) +
      P('M168,132h16v12q-8,6 -16,0Z', C.gold) + O(cx, 112, 20, 25, url('au')) + P('M155,110C152,80 200,80 197,110C192,96 160,96 155,110Z', C.gold2) + P('M160,120C162,146 190,146 192,120C186,130 166,130 160,120Z', C.gold2) + P('M155,96l4,-16l8,9l9,-14l9,14l8,-9l4,16Z', C.gold3) + `<circle cx="168" cy="110" r="2" fill="${C.line}"/><circle cx="184" cy="110" r="2" fill="${C.line}"/>`;
    const stone = P('M262,420L282,398L310,396L330,414L326,440L300,452L272,446Z', url('sn')) + P('M282,398L290,418L262,420M290,418L326,440M290,418L310,396M290,418L272,446', 'none', C.stone2, 1.3) + P('M378,330C352,346 336,364 322,388M322,388l1,-13M322,388l12,-5', 'none', C.scarlet, 3, 'stroke-dasharray="9 6"') + P('M258,424l-14,-8M256,436h-16M260,446l-12,8', 'none', C.flame2, 3);
    const sky = R(24, 54, 382, 430, url('sky'), null) + rays(372, 196, 150, 24, .5) + P('M226,470C270,420 292,372 318,306L340,262L362,214L380,232L410,206V470Z', C.hill1, null) + P('M340,262L362,214L380,232L410,206V262L386,250L366,276L352,256Z', C.linen, null, 0, 'opacity=".75"') + P('M362,214C366,280 352,340 330,400M390,252C388,320 384,380 372,440', 'none', C.hill2, 2, 'opacity=".7"') + P('M20,446Q200,426 410,448V490H20Z', C.sand2, null);
    const rows = [['Head of fine gold', 'Babylon', '605 to 539 BC', 'Daniel 2:32, 37-38', 'au', 112, 'B'], ['Breast and arms of silver', 'Media and Persia', '539 to 331 BC', 'Daniel 2:32, 39; 5:28; 8:20', 'ag', 186, 'B'], ['Belly and thighs of brass', 'Greece', '331 to about 146 BC', 'Daniel 2:32, 39; 8:20-21', 'br', 268, 'B'], ['Legs of iron', 'Rome', 'about 146 BC to AD 476', 'Daniel 2:33, 40', 'fe', 390, 'T'], ['Feet of iron and clay', 'Ten kings', 'still to come: no date', 'Daniel 2:33, 41-44; 7:24', 'cl', 441, 'T'], ['A stone cut out without hands', 'The kingdom of God', 'still to come: it shall never be destroyed', 'Daniel 2:34-35, 44-45', 'sn', 424, 'B']];
    let out = `<defs>${lin('sky', C.night2, C.sky2)}${lin('au', C.gold3, C.gold)}${lin('ag', C.silver, C.silver2)}${lin('br', C.brass, C.brass2)}${lin('fe', C.iron, C.iron2)}${lin('cl', C.clay, C.iron)}${lin('sn', C.linen, C.stone)}</defs>` + scene('c', 24, 54, 382, 430, sky + statue + stone);
    rows.forEach(([part, name, when, ref, g, ty, k], i) => { const y = 54 + i * 72.4; const fx = [198, 204, 212, 206, 226, 326][i]; out += P(`M${fx},${ty}L418,${r(y + 34)}`, 'none', K.gold, 1.3, i > 3 ? 'stroke-dasharray="5 4"' : '') + `<circle cx="${fx}" cy="${ty}" r="3.2" fill="${K.gold}" stroke="${C.line}"/>` + R(418, y, 518, 66, K.panel, K.line, 1, `rx="8"${i > 3 ? ' stroke-dasharray="6 5"' : ''}`) + `<rect x="418" y="${r(y)}" width="16" height="66" rx="6" fill="${url(g)}" stroke="${C.line}"/>` + mark(452, y + 20, k) + T(468, y + 26, name, 19, { a: 'start', b: 1 }) + T(924, y + 25, when, 14.5, { a: 'end', b: 1, f: K.gold }) + T(468, y + 50, part, 15, { a: 'start' }) + T(924, y + 50, ref, 14, { a: 'end', f: K.gold }); });
    return sheet(69, 'Daniel’s Four Kingdoms', out, ['B', 'T', 'A'], 'Daniel names Babylon, Media, Persia and Greece; that the fourth is Rome is interpretation. The years are from history.');
  }

  // Thumbnails reuse the same drawing: a window on its picture, with the small words left out.
  const VIEW = { 18: '336 60 292 164', 5: '416 58 392 214', 6: '486 57 192 108', 9: '266 298 213 120', 10: '200 150 740 300', 15: '330 88 364 152', 20: '270 52 670 432', 33: '360 78 300 200', 50: '640 54 298 262', 58: '548 88 388 212', 61: '290 80 400 350', 69: '24 60 384 300' };
  // On an upright phone the whole picture is shown without its small words; the page puts the words under it.
  const PHONE = { 5: '20 56 920 222', 6: '20 54 920 112', 9: '20 72 920 370', 10: '20 54 920 434', 15: '24 60 656 184', 20: '20 52 920 434', 33: '300 76 380 404', 50: '20 54 920 266', 58: '24 78 912 286', 61: '270 64 440 400', 69: '24 54 384 430' };
  // Every copy has its own names (ids). A shared name takes its colours from the first copy on the page, and has none when that one is hidden:
  // on a phone the steel of drawing 33 (sword, helmet, breastplate) was gone in full screen (v261).
  let copies = 0;
  const own = html => { const k = `c${++copies}-d`; return html.replace(/id="d(?=\d)/g, `id="${k}`).replace(/(url\(|href=")#d(?=\d)/g, `$1#${k}`); };
  const cut = (id, box, more = '') => box ? own(all[id]()).replace(/viewBox="[^"]*"/, `viewBox="${box}" ${more}class="th-art"`) : '';
  const thumb = id => cut(id, VIEW[id], 'preserveAspectRatio="xMidYMid slice" '), phone = id => cut(id, PHONE[id]);
  const all = { 5: dispensations, 6: covenants, 9: creation, 10: eden, 15: ark, 18: abraham, 20: romansRoad, 33: armour, 50: baptism, 58: tabernacle, 61: mostHoly, 69: kingdoms };
  // Ink saving: white paper, pale fills, dark lines. Only the variables change.
  const pale = hex => { const [a, b, c] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), l = .3 * a + .59 * b + .11 * c, v = Math.round(255 - (255 - l) * .28).toString(16).padStart(2, '0'); return `#${v}${v}${v}`; };
  const INK = { '--bg': '#ffffff', '--ink': '#111111', '--gold': '#222222', '--mut': '#333333', '--panel': '#ffffff', '--line': '#999999', '--k-B': '#ffffff', '--k-R': '#ffffff', '--k-T': '#ffffff', '--k-A': '#ffffff', '--k-t': '#111111', ...Object.fromEntries(Object.entries(HEX).filter(([k]) => !['line', 'pitch', 'dark'].includes(k)).map(([k, v]) => ['--d-' + k, pale(v)])), '--d-linen': '#ffffff', '--d-light': '#ffffff', '--d-pitch': '#555555', '--d-dark': '#dddddd', '--d-hair': '#777777', '--d-line': '#111111', '--on-dark': '#111111', '--lab': '#111111', '--lab-e': '#ffffff', '--thread': '#666666' };
  const inkStyle = Object.entries(INK).map(([k, v]) => `${k}:${v}`).join(';');
  // Any finished picture for ink saving: colours of the app's own drawing kit (js/art.js) are written into the picture itself.
  const ink = s => s.replace(/var\(--d-[0-9a-f]{6},(#[0-9a-f]{6})\)/gi, (_, h) => pale(h));
  // What a picture shows and its verses do not tell; said under the drawing, on the phone and in the explanation (v261).
  const VEIL = 'The four wings of the cherubims on the veil are the artist’s; Exodus gives no number.', artist = { 10: 'The four wings and the look of the cherubims are the artist’s; Genesis does not describe them.', 60: VEIL, 61: VEIL };
  return { artist, ids: Object.keys(all).map(Number), svg: id => own(all[id]()), thumb, phone, inkStyle, ink, pale, kit: { C, K, P, R, O, G, T, rep, wide, wrap, tree, bush, flame, person, bird, rays, stars, r, e, mark, sheet, lead, wing, wingDefs, foldedWing, veil, arkArt } };
})();
if (typeof module !== 'undefined') module.exports = FOTDrawingArt;
