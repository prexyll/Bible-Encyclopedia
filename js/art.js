// Drawing kit: every function returns SVG text. Original art, no outside images.
// Feet/base of a figure sits on (x, y); s is the scale; flip faces left.
const Art = (() => {
  const C = { gold:'#d9b24c', gold2:'#f4dd94', cream:'#f6efdb', white:'#fffdf4', ink:'#2a2f1d', olive:'#7d8c4f', olive2:'#4f5b34',
    red:'#b5483c', blood:'#8e2f2a', silver:'#c6cbce', bronze:'#b5793a', iron:'#6d7378', clay:'#b0714f', stone:'#b3a98e', stone2:'#8b8169',
    brown:'#6f4b2c', sand:'#d9c28d', water:'#4d87a0', deep:'#24485a', purple:'#6e4a7e', skin:'#c99a6f', night:'#1b2233', fire:'#e88a35' };
  let uid = 0;
  const r1 = n => Math.round(n * 10) / 10;
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const G = (x, y, s, inner, o = {}) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${o.flip ? -s : s} ${s})${o.rot ? ` rotate(${o.rot})` : ''}"${o.cls ? ` class="${o.cls}"` : ''}>${inner}</g>`;
  const P = (n, ...inner) => `<g class="part" data-p="${n}">${inner.join('')}</g>`;
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const circ = (x, y, r, fill, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const label = (x, y, t, size = 22, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${o.a || 'middle'}" class="lb${o.dark ? ' dk' : ''}"${o.c ? ` style="fill:${o.c}"` : ''}>${t}</text>`;

  const SKY = { day:['#8fbccb','#f3e6c3'], dawn:['#414a73','#eeb06c'], night:['#10162a','#34406a'], fire:['#2c1013','#bd5730'], glory:['#f5d77f','#fffaf0'],
    storm:['#23262f','#6b6a68'], heaven:['#cfe2e6','#fff6dc'], dusk:['#2d2a4a','#a0617a'], room:['#3b2b23','#6b4c36'] };
  const sky = k => { const id = 'k' + ++uid, [a, b] = SKY[k]; return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${rect(0, 0, 800, 500, `url(#${id})`)}`; };
  const ground = (y = 400, c = C.olive, c2 = C.olive2) => path(`M0,${y} C180,${y - 24} 320,${y + 14} 480,${y - 6} C620,${y - 22} 720,${y + 6} 800,${y - 8} V500 H0Z`, c) + path(`M0,${y + 46} C220,${y + 26} 420,${y + 62} 800,${y + 34} V500 H0Z`, c2, 'opacity=".55"');
  const sea = (y = 360, c = C.water, c2 = C.deep) => rect(0, y, 800, 500 - y, c) + rep(5, i => line(`M${-60 + i * 30},${y + 14 + i * 28} ` + rep(9, () => 'q25,-14 50,0 t50,0 '), i % 2 ? c2 : '#ffffff', 3, `opacity="${i % 2 ? .5 : .28}" class="wave w${i % 2}"`));
  const glow = (x, y, r, c = C.gold2, o = .9) => { const id = 'g' + ++uid; return `<defs><radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>` + circ(x, y, r, `url(#${id})`, 'class="glow"'); };
  const rays = (x, y, r, n = 12, c = C.gold2, o = .45) => `<g class="spin" style="transform-origin:${x}px ${y}px" opacity="${o}">` + rep(n, i => { const a = i / n * 6.283, b = a + 3.1416 / n; return path(`M${x},${y}L${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))}L${r1(x + r * Math.cos(b))},${r1(y + r * Math.sin(b))}Z`, c); }) + '</g>';
  const star = (x, y, r, c = C.gold2, n = 5, cls = '') => path('M' + Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? r * .42 : r; return r1(x + k * Math.cos(a)) + ',' + r1(y + k * Math.sin(a)); }).join('L') + 'Z', c, cls && `class="${cls}"`);
  const stars = (n, h = 260, seed = 7) => { const q = rnd(seed); return rep(n, i => circ(q() * 800, q() * h, r1(1 + q() * 1.8), C.cream, i % 4 ? 'opacity=".7"' : 'class="tw"')); };
  const sun = (x, y, r = 34, c = C.gold2) => glow(x, y, r * 2.6, c) + circ(x, y, r, c);
  const moon = (x, y, r = 24, c = C.cream) => path(`M${x},${y - r} A${r},${r} 0 1 1 ${x},${y + r} A${r * .75},${r} 0 1 0 ${x},${y - r}Z`, c);
  const cloud = (x, y, s = 1, c = C.white, o = .92) => G(x, y, s, `<g fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="70" ry="20"/><circle cx="-32" cy="-12" r="20"/><circle cx="0" cy="-22" r="28"/><circle cx="32" cy="-10" r="20"/></g>`, { cls: '' });
  const mountain = (x, y, w, h, c = C.stone2, snow) => path(`M${x - w / 2},${y} L${x - w * .12},${y - h * .86} L${x},${y - h} L${x + w * .14},${y - h * .8} L${x + w / 2},${y}Z`, c) + path(`M${x},${y - h} L${x + w * .14},${y - h * .8} L${x + w / 2},${y} L${x + w * .08},${y} L${x - w * .03},${y - h * .5}Z`, '#000', 'opacity=".16"') + (snow ? path(`M${x - w * .06},${y - h * .93} L${x},${y - h} L${x + w * .07},${y - h * .9} L${x + w * .02},${y - h * .84} L${x - w * .02},${y - h * .88}Z`, '#fff') : '');
  const flame = (x, y, s = 1, c = C.fire) => G(x, y, s, `<g class="fk">${path('M0,0 C-22,-4 -24,-28 -10,-44 C-8,-34 -2,-34 -2,-42 C-4,-58 4,-68 10,-78 C8,-56 26,-44 22,-20 C20,-6 10,0 0,0Z', c)}${path('M1,-3 C-10,-6 -10,-20 -2,-30 C2,-22 6,-28 6,-36 C14,-24 14,-6 1,-3Z', C.gold2)}</g>`);
  const fires = (x, y, w, n, s = 1) => rep(n, i => flame(x + w * i / Math.max(1, n - 1), y + (i % 2) * 5, s * (.8 + (i * 37 % 5) / 10)));

  // ---- people ----
  function person(x, y, s = 1, o = {}) {
    const robe = o.robe || C.cream, skin = o.skin || C.skin, dk = 'rgba(0,0,0,.18)';
    const pose = { down:[[-15, -42], [15, -42]], up:[[-24, -98], [24, -98]], out:[[-36, -66], [36, -66]], pray:[[2, -56], [4, -56]], point:[[-15, -42], [36, -76]], hold:[[16, -50], [20, -54]], one:[[-15, -42], [20, -104]] }[o.arms || 'down'];
    const arm = ([ax, ay], sx) => line(`M${sx},-66 Q${(sx + ax) / 2 + (ax > 0 ? 4 : -4)},${(-66 + ay) / 2 + 5} ${ax},${ay}`, robe, 8) + line(`M${sx},-66 Q${(sx + ax) / 2 + (ax > 0 ? 4 : -4)},${(-66 + ay) / 2 + 5} ${ax},${ay}`, 'rgba(0,0,0,.12)', 8) + circ(ax, ay, 4, skin);
    return G(x, y, s, [
      o.glow ? glow(0, -55, 95, C.gold2, .95) : '',
      o.wings ? wings(0, -62, o.ws || 1, o.wings === true ? C.white : o.wings) : '',
      arm(pose[0], -8),
      path('M-18,0 C-18,-28 -13,-60 -10,-70 C-5,-75 5,-75 10,-70 C13,-60 18,-28 18,0Z', robe),
      path('M4,-72 C8,-72 10,-70 10,-70 C13,-60 18,-28 18,0 L6,0 C9,-30 8,-56 4,-72Z', dk),
      o.sash ? path('M-13,-44 L13,-44 L14,-37 L-14,-37Z', o.sash) : '',
      arm(pose[1], 8),
      circ(0, -83, 10, skin),
      o.bald ? '' : path('M-11,-80 C-13,-97 13,-97 11,-80 C8,-88 2,-90 -4,-89 C-9,-87 -10,-84 -11,-80Z', o.hair || '#3f2c1e'),
      o.veil ? path('M-12,-70 C-15,-98 15,-98 12,-70 C10,-86 6,-91 0,-91 C-6,-91 -10,-86 -12,-70Z', o.veil) : '',
      o.beard ? path('M-8,-81 C-7,-68 7,-68 8,-81 C4,-77 -4,-77 -8,-81Z', o.hair || '#3f2c1e') : '',
      o.halo ? `<circle cx="0" cy="-84" r="17" fill="none" stroke="${C.gold}" stroke-width="2.5"/>` : '',
      o.crown ? crown(0, -91, .42, o.crown === true ? C.gold : o.crown) : '',
      o.flame ? flame(0, -98, .32) : '',
    ].join(''), { flip: o.flip, rot: o.rot, cls: o.cls });
  }
  // Christ is always a light-filled figure without a detailed face.
  const lord = (x, y, s = 1, o = {}) => person(x, y, s, { robe: C.white, skin: '#f3d9ae', hair: '#b98f55', sash: C.gold, glow: true, arms: 'out', ...o });
  function wings(x, y, s = 1, c = C.white) {
    const w = path('M0,0 C14,-42 52,-66 84,-58 C82,-46 76,-36 68,-30 C72,-20 64,-12 54,-10 C54,0 42,6 32,4 C24,12 8,10 0,8Z', c) + line('M6,0 C24,-28 50,-46 74,-50 M10,4 C28,-12 46,-24 64,-28 M12,7 C26,-2 40,-8 50,-9', 'rgba(0,0,0,.16)', 2);
    return G(x, y, s, `<g class="wing">${w}<g transform="scale(-1 1)">${w}</g></g>`);
  }
  // An angel is drawn as a man in white, in soft light. The Bible gives these angels no wings or halo. o.air sets him on a cloud.
  const angel = (x, y, s = 1, o = {}) => (o.air ? cloud(x, y + 6 * s, .42 * s) : '') + G(x, y, s, glow(0, -50, 64, '#eef4ff', .8)) + person(x, y, s, { robe: C.white, hair: '#8a6a3a', sash: C.silver, ...o });
  const ROBES = ['#e6d3a6', '#b5483c', '#4d87a0', '#7d8c4f', '#8a5f94', '#d08a45', '#f6efdb', '#5d7f74'], SKINS = ['#c99a6f', '#8a5a3a', '#e3b98f', '#5f3d29', '#b98254'];
  const crowd = (x, y, w, n, s = .6, o = {}) => { const q = rnd((o.seed || 3) * 911); return rep(n, i => person(x + (n > 1 ? w * i / (n - 1) : 0), y - (i % 2) * 12 * s * 2 + 10 * s, s * (.94 + q() * .12), { ...o, robe: o.robe || ROBES[Math.floor(q() * 8)], skin: SKINS[Math.floor(q() * 5)], arms: o.arms || 'down' })); };
  const soldier = (x, y, s = 1, o = {}) => person(x, y, s, { robe: o.robe || C.blood, sash: C.iron, ...o, bald: true }) + G(x, y, s, path('M-11,-82 C-12,-98 12,-98 11,-82 Z', C.iron) + path('M-3,-95 C-2,-106 10,-104 12,-94Z', C.red) + line('M22,4 L22,-112', C.brown, 3) + path('M18,-110 L22,-126 L26,-110Z', C.silver) + ell(-15, -44, 9, 16, C.iron) + circ(-15, -44, 4, C.gold), { flip: o.flip });
  const army = (x, y, w, n, s = .5, o = {}) => rep(n, i => soldier(x + w * i / Math.max(1, n - 1), y + (i % 2) * 8, s, o));

  // ---- animals, facing right ----
  const leg = (x, c, a = 0) => `<g transform="rotate(${a} ${x} -52)">${path(`M${x - 8},-56 L${x - 5},-24 L${x - 6},0 L${x + 6},0 L${x + 5},-24 L${x + 9},-56Z`, c)}</g>`;
  const legs = (c, dark, run) => run ? leg(-44, dark, 34) + leg(44, dark, -40) + leg(-36, c, 16) + leg(50, c, -58) : leg(-32, dark) + leg(34, dark) + leg(-46, c) + leg(48, c);
  const BODY = 'M-56,-68 C-60,-88 -20,-94 10,-89 C40,-94 60,-86 59,-66 C58,-48 40,-42 10,-44 C-10,-39 -40,-41 -50,-47 C-58,-53 -57,-61 -56,-68Z';
  const body = (c, dark) => path(BODY, c) + path('M-54,-56 C-30,-46 20,-52 58,-60 C56,-48 40,-42 10,-44 C-10,-39 -40,-41 -50,-47 C-53,-50 -54,-53 -54,-56Z', dark, 'opacity=".5"');
  const eye = (x, y, c = C.ink, r = 2) => circ(x, y, r, c);
  function lion(x, y, s, o = {}) {
    const c = '#d6a247', d = '#a8742c', m = '#8a5524';
    return G(x, y, s, line('M-54,-72 C-84,-70 -78,-104 -92,-104', c, 6) + circ(-93, -105, 8, m) + legs(c, d, o.run) + body(c, d) + (o.wings ? G(-16, -80, .85, wingSide('#c9b98c')) + G(10, -82, .95, wingSide('#e9dcb8')) : '') +
      circ(64, -88, 28, m) + rep(10, i => circ(64 + 25 * Math.cos(i * .628), -88 + 25 * Math.sin(i * .628), 9, m)) + circ(58, -106, 6, c) + circ(78, -106, 6, c) + circ(69, -88, 18, c) + ell(82, -81, 9, 7, '#ecc987') + ell(88, -85, 4, 3, C.ink) + eye(74, -93) + line('M80,-76 L88,-76', C.ink, 1.6), o);
  }
  const wingSide = c => `<g class="wing">${path('M0,0 C-6,-44 -34,-78 -78,-86 C-76,-72 -70,-64 -62,-58 C-66,-48 -58,-38 -48,-36 C-48,-24 -36,-14 -24,-14 C-18,-4 -8,2 0,0Z', c) + line('M-4,-6 C-16,-40 -42,-64 -68,-74 M-8,-6 C-24,-30 -40,-44 -56,-52 M-10,-4 C-22,-18 -34,-26 -44,-31', 'rgba(0,0,0,.2)', 2)}</g>`;
  function bear(x, y, s, o = {}) {
    const c = '#7a5233', d = '#573822';
    return G(x, y, s, `<g transform="rotate(${o.raised ? -9 : 0} 50 0)">` + `<g transform="scale(1.06 1.12)">${legs(c, d)}${body(c, d)}${ell(-10, -84, 44, 14, c)}</g>` + circ(58, -116, 8, d) + circ(80, -116, 8, d) + circ(69, -98, 22, c) + ell(87, -91, 12, 9, '#a67a52') + ell(96, -96, 4, 3, C.ink) + eye(76, -103) +
      (o.ribs ? rep(3, i => line(`M${88 + i * 4},-84 q12,${2 + i * 5} 18,${-6 + i * 7}`, C.cream, 4)) : '') + '</g>', o);
  }
  function leopard(x, y, s, o = {}) {
    const c = '#dcb166', d = '#a97e38', q = rnd(77), n = o.heads || 1;
    const head = (hx, hy, k) => G(hx, hy, k, circ(-6, -13, 5, d) + circ(8, -13, 5, d) + circ(0, 0, 15, c) + ell(12, 6, 8, 6, '#efd6a2') + ell(18, 3, 3, 2.4, C.ink) + eye(5, -4) + rep(4, i => circ(-8 + i * 4, -7 + (i % 2) * 8, 1.7, '#4a3214')));
    return G(x, y, s, line('M-54,-72 C-90,-60 -84,-30 -100,-34', c, 6) + legs(c, d, o.run) + (o.wings ? G(-30, -76, .66, wingSide('#b9c4bd')) + G(-8, -80, .74, wingSide('#e7e3cf')) + G(18, -82, .74, wingSide('#cfd6cf')) + G(40, -82, .66, wingSide('#f3efdc')) : '') + body(c, d) + rep(20, () => circ(-46 + q() * 96, -82 + q() * 32, 2.8, '#4a3214')) +
      (n === 4 ? line('M48,-76 Q56,-100 60,-118 M50,-74 Q72,-98 86,-104 M52,-70 Q76,-80 92,-80 M50,-66 Q70,-62 82,-56', c, 13) + head(60, -124, .9) + head(90, -108, .9) + head(98, -80, .9) + head(86, -54, .9) : line('M48,-74 L66,-88', c, 18) + head(70, -92, 1.1)), o);
  }
  const hornCurl = (c = '#cbb487') => line('M-2,-8 C-24,-20 -28,8 -12,12 C0,14 4,0 -6,-2', c, 7) + line('M-2,-8 C-24,-20 -28,8 -12,12', 'rgba(0,0,0,.2)', 7, 'stroke-dasharray="2 6"');
  function ram(x, y, s, o = {}) {
    const c = o.c || '#efe6cf', d = '#bfb08c';
    return G(x, y, s, legs('#8a7555', '#6b593f', o.run) + path('M-56,-66 q-6,-14 8,-20 q4,-12 18,-8 q8,-10 20,-3 q10,-9 20,0 q12,-8 20,3 q16,-4 18,10 q12,8 4,20 q4,14 -12,16 q-8,10 -20,4 q-10,8 -20,1 q-12,7 -20,-1 q-14,5 -20,-6 q-16,0 -16,-16Z', c) + ell(0, -54, 44, 9, d, 'opacity=".45"') +
      (o.long ? line('M58,-98 C46,-124 30,-128 22,-118', '#a98e5e', 7) + line('M66,-100 C64,-146 40,-160 22,-150', '#c8ad78', 8) : '') + path('M48,-88 C56,-104 74,-104 80,-94 L92,-76 C92,-68 82,-66 78,-70 L58,-70Z', '#c9b48c') + eye(72, -90) + (o.long ? '' : `<g transform="translate(64 -94)">${hornCurl()}</g>`), o);
  }
  function goat(x, y, s, o = {}) {
    const c = o.c || '#8b7a66', d = '#5f5242';
    return G(x, y, s, path('M-54,-80 L-70,-96 L-60,-74Z', c) + legs(c, d, o.run) + body(c, d) + path('M36,-78 L58,-106 L76,-98 L60,-58Z', c) + path('M52,-110 C64,-118 78,-112 82,-104 L94,-88 C94,-80 84,-78 80,-82 L60,-86Z', c) + path('M78,-82 L76,-62 L86,-80Z', d) + eye(76, -102) + path('M56,-108 L42,-112 L54,-100Z', d) +
      (o.horns === 1 ? path('M66,-112 C66,-140 76,-156 92,-166 C86,-144 82,-128 78,-112Z', C.gold) : o.horns === 4 ? rep(4, i => path(`M${56 + i * 7},-110 C${48 + i * 12},-130 ${44 + i * 16},-142 ${40 + i * 19},-152 C${52 + i * 16},-142 ${58 + i * 12},-126 ${63 + i * 7},-112Z`, C.bronze)) : o.horns === 0 ? '' : line('M62,-112 C56,-136 44,-146 32,-146 M70,-112 C70,-138 60,-152 48,-156', '#cbb487', 6)), o);
  }
  function lamb(x, y, s, o = {}) {
    return G(x, y, s, (o.glow ? glow(5, -40, 90) : '') + rep(4, i => rect([-26, -14, 14, 26][i], -22, 6, 22, '#7a6a55', 'rx="2"')) + path('M-34,-32 q-8,-10 2,-16 q0,-12 14,-10 q8,-9 18,-2 q10,-7 18,2 q13,-1 12,11 q9,7 0,16 q0,12 -13,11 q-8,7 -18,1 q-10,6 -18,-1 q-14,1 -15,-12Z', C.white) + ell(2, -25, 26, 5, '#d8cfb4', 'opacity=".7"') + circ(34, -48, 11, C.white) + ell(42, -46, 9, 7, '#e7d9bd') + path('M28,-54 L18,-48 L28,-46Z', '#d9c8a6') + eye(43, -49, C.ink, 1.6), o);
  }
  function horse(x, y, s, o = {}) {
    const c = o.c || C.white, d = o.d || 'rgba(0,0,0,.22)', mane = o.mane || '#cfc6ad';
    const dark = c + '';
    return G(x, y, s, path('M-52,-78 C-84,-82 -92,-46 -80,-20 C-76,-42 -66,-52 -50,-58Z', mane) + `<g opacity=".86">${o.run === false ? leg(-32, dark) + leg(34, dark) : leg(-42, dark, 30) + leg(44, dark, -36)}</g>` + (o.run === false ? leg(-46, c) + leg(48, c) : leg(-38, c, 10) + leg(50, c, -56)) + path(BODY, c) + path('M-54,-56 C-30,-46 20,-52 58,-60 C56,-48 40,-42 10,-44 C-10,-39 -40,-41 -50,-47Z', d) +
      path('M30,-80 C42,-100 58,-128 74,-134 L86,-120 C80,-104 70,-80 58,-58Z', c) + path('M70,-134 L76,-146 L82,-135 C94,-128 108,-110 110,-100 C106,-92 97,-93 92,-99 L76,-112Z', c) + path('M70,-136 C50,-128 36,-106 28,-82 C42,-92 56,-112 72,-126Z', mane) + eye(86, -123) + line('M96,-100 C80,-96 50,-86 30,-92', C.brown, 2) + (o.rider || ''), o);
  }
  const rider = (robe, item = '', o = {}) => path('M-4,-86 L-10,-50 L8,-48 L14,-86Z', robe) + path('M-12,-86 C-12,-110 -8,-126 -4,-132 L12,-132 C16,-124 18,-108 18,-86Z', robe) + line('M10,-124 Q24,-116 34,-104', robe, 8) + circ(4, -143, 10, o.skin || C.skin) + path('M-7,-141 C-9,-158 17,-158 15,-141 C10,-149 -2,-149 -7,-141Z', o.hair || '#3f2c1e') + (o.crown ? crown(4, -151, .42) : '') + item;
  const bow = line('M40,-128 C58,-112 58,-92 40,-78 M40,-128 L40,-78', C.brown, 3);
  const sword = (x, y, s = 1, rot = 0) => G(x, y, s, path('M-4,0 L-4,-58 L0,-68 L4,-58 L4,0Z', C.silver) + rect(-13, 0, 26, 5, C.gold, 'rx="2"') + rect(-3, 5, 6, 15, C.brown), { rot });
  // Michael is not described in Revelation 12 or Daniel 12: show light and a sword as symbols, not a body.
  const michael = (x, y, s = 1) => G(x, y, s, glow(0, -40, 84, '#fff3c4', 1) + rays(0, -40, 66, 14) + sword(0, 0, 1.25) + [[-42, -62], [40, -70], [-48, -8], [46, -14]].map(a => star(a[0], a[1], 7, C.white)).join(''));
  const scales = (x, y, s = 1) => G(x, y, s, line('M0,0 V-60 M-34,-52 L34,-60 M-34,-52 l-12,30 h24Z M34,-60 l-12,30 h24Z', C.gold, 3) + path('M-48,-22 h28 q-14,14 -28,0Z M20,-30 h28 q-14,14 -28,0Z', C.gold));
  // Horns are cream points; crowns are gold. 'horns' puts one crown on every horn (Revelation 13:1).
  function horns(n, crowned) {
    return rep(n, k => { const many = n > 3, on = crowned === 'horns', X = many ? -10 + k * 3.6 : -7 + k * (on ? 13 : 7), dx = many ? -7 + k * 1.5 : -5 + k * (on ? 4 : 2), w = many ? 3.4 : 7;
      return path(`M${r1(X)},-9 l${r1(dx)},-16 l${r1(w - dx / 3)},15Z`, C.cream) + (on ? crown(r1(X + dx), -26, .2) : ''); });
  }
  function monster(x, y, s, o = {}) { // many-headed beast: heads, horns per first head, colour
    const c = o.c || C.blood, d = o.d || '#5e1d1b', n = o.heads || 7, H = [];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? .5 : i / (n - 1), a = (-118 + t * 122) * Math.PI / 180, L = 74 + (i % 2) * 16, ex = 42 + L * Math.cos(a), ey = -78 + L * Math.sin(a);
      H.push(line(`M38,-72 Q${r1(42 + L * .42 * Math.cos(a) + 8)},${r1(-78 + L * .62 * Math.sin(a) - 6)} ${r1(ex)},${r1(ey)}`, i % 2 ? d : c, n === 1 ? 22 : 11) +
        G(ex, ey, n === 1 ? 1.7 : 1, path('M-8,-8 C4,-15 20,-10 28,-2 L17,1 L27,6 C16,12 0,11 -8,6Z', i % 2 ? d : c) + path('M18,1 l3,4 l3,-3Z M11,2 l3,4 l3,-4Z', C.white) + eye(8, -5, C.gold2, 2.4) +
          horns(o.hornsOn ? o.hornsOn(i) : 1, o.crowns) + (o.crowns === true ? crown(14, -11, .32) : '') + (o.wound === i ? line('M-4,-4 L12,6 M-2,6 L10,-8', C.cream, 3) : '')));
    }
    return G(x, y, s, (o.wings ? G(0, -78, 1.2, bat(d)) + G(14, -80, 1.1, bat(c)) : '') + path('M-46,-74 C-92,-82 -86,-30 -122,-34 C-136,-36 -134,-50 -142,-54 C-134,-60 -124,-58 -120,-50 C-104,-50 -112,-98 -50,-88Z', c) + legs(c, d) + body(c, d) + (o.hornsOn ? '' : rep(6, i => path(`M${-40 + i * 13},-88 l6,-13 l7,13Z`, d))) + H.join('') + (o.extra || ''), o);
  }
  const bat = c => `<g class="wing">${path('M0,0 C-14,-50 -50,-84 -92,-90 C-84,-74 -84,-62 -88,-48 C-72,-54 -62,-46 -60,-32 C-46,-40 -36,-30 -32,-16 C-20,-22 -8,-14 0,0Z', c)}</g>`;
  const serpent = (x, y, s, c = '#5f7d3c', o = {}) => G(x, y, s, line('M-78,0 C-62,-26 -46,-26 -32,-4 C-18,18 -2,18 12,-4 C22,-20 34,-24 46,-18', c, 13) + line('M-78,0 C-62,-26 -46,-26 -32,-4 C-18,18 -2,18 12,-4 C22,-20 34,-24 46,-18', 'rgba(0,0,0,.25)', 13, 'stroke-dasharray="3 12"') + path('M40,-28 C54,-32 68,-24 72,-16 C62,-8 48,-8 40,-12Z', c) + eye(58, -20, C.gold2, 2.4) + line('M72,-16 l10,2 m-10,-2 l10,-4', C.red, 2), o);
  const fish = (x, y, s, c = '#50748a', o = {}) => G(x, y, s, path('M-60,0 C-30,-46 40,-46 70,-6 C50,36 -30,38 -60,0Z', c) + path('M-54,0 L-96,-30 L-84,0 L-96,28Z', c) + path('M-48,12 C-20,30 40,28 64,2 C40,18 -10,20 -48,12Z', '#d8dfd6', 'opacity=".7"') + circ(44, -12, 5, C.white) + circ(45, -12, 2.6, C.ink) + path('M0,-34 L-14,-56 L20,-36Z', c) + (o.in || ''), o);

  // ---- things ----
  const crown = (x, y, s = 1, c = C.gold) => G(x, y, s, path('M-26,0 L-30,-30 L-14,-14 L0,-36 L14,-14 L30,-30 L26,0Z', c) + rect(-26, 0, 52, 7, c) + circ(-30, -31, 4, c) + circ(0, -38, 4.5, C.red) + circ(30, -31, 4, c));
  const cross = (x, y, s = 1, c = C.brown) => G(x, y, s, path('M-7,0 V-190 H7 V0Z M-55,-146 H55 V-132 H-55Z', c) + path('M2,0 V-190 H7 V0Z', '#000', 'opacity=".2"'));
  const tree = (x, y, s = 1, c = '#6b8741', o = {}) => G(x, y, s, path('M-9,0 C-5,-30 -7,-50 -14,-74 L0,-60 L14,-78 C8,-50 6,-30 10,0Z', C.brown) + rep(7, i => circ([-34, 34, 0, -20, 22, -44, 44][i], [-88, -88, -118, -108, -110, -72, -72][i], [26, 26, 30, 26, 26, 20, 20][i], c)) + rep(5, i => circ([-30, 10, 30, -10, 2][i], [-100, -122, -92, -82, -100][i], 14, '#fff', 'opacity=".1"')) + (o.fruit ? rep(8, i => circ([-36, -14, 8, 30, 44, -46, 0, 20][i], [-92, -116, -92, -112, -78, -72, -130, -86][i], 4.5, o.fruit)) : ''));
  const palm = (x, y, s = 1) => G(x, y, s, line('M0,0 C4,-40 -4,-70 4,-104', C.brown, 8) + rep(7, i => line(`M4,-104 q${[-30, -40, -20, 4, 28, 42, 34][i]},${[-6, -22, -36, -44, -34, -18, 0][i]} ${[-52, -54, -32, 6, 42, 60, 54][i]},${[22, -8, -40, -62, -40, -6, 24][i]}`, '#6b8741', 8)));
  const city = (x, y, s = 1, c = C.sand, d = '#b79a62') => G(x, y, s, rep(5, i => { const h = [58, 84, 70, 96, 62][i], X = -82 + i * 34; return rect(X, -h, 30, h, i % 2 ? d : c) + rect(X + 11, -h + 14, 7, 11, C.ink, 'opacity=".55"') + rect(X + 11, -h + 34, 7, 11, C.ink, 'opacity=".4"'); }) + rect(-100, -40, 200, 40, c) + rep(10, i => rect(-100 + i * 20.6, -50, 12, 12, c)) + path('M-14,0 V-20 A14,14 0 0 1 14,-20 V0Z', C.brown) + rep(6, i => line(`M${-96 + i * 34},-18 h22`, d, 2)));
  const temple = (x, y, s = 1, c = '#f1e5c4', g = C.gold) => G(x, y, s, rect(-100, -8, 200, 8, C.stone) + rect(-90, -16, 180, 8, c) + rect(-74, -92, 148, 76, c) + rect(-74, -100, 148, 10, g) + rect(-52, -138, 104, 40, c) + rep(9, i => path(`M${-52 + i * 11.6},-138 l5,-10 l5,10Z`, g)) + rep(4, i => rect([-62, -38, 26, 50][i], -88, 12, 72, '#dcc994') + rect([-64, -40, 24, 48][i], -90, 16, 5, g)) + rect(-17, -78, 34, 62, C.brown) + rect(-17, -78, 34, 62, 'none', `stroke="${g}" stroke-width="4"`));
  const throne = (x, y, s = 1, c = C.gold) => G(x, y, s, rect(-70, -12, 140, 12, C.stone) + rect(-56, -24, 112, 12, C.cream) + path('M-40,-24 V-136 C-40,-166 40,-166 40,-136 V-24Z', c) + path('M-28,-36 V-130 C-28,-150 28,-150 28,-130 V-36Z', C.blood) + rect(-50, -70, 14, 46, c) + rect(36, -70, 14, 46, c) + rect(-36, -60, 72, 14, C.red) + circ(0, -160, 8, C.gold2));
  const lampstand = (x, y, s = 1) => G(x, y, s, glow(0, -92, 34, C.gold2, .9) + path('M-16,0 L-5,-9 V-66 H5 V-9 L16,0Z', C.gold) + path('M-15,-76 C-13,-60 13,-60 15,-76Z', C.gold) + circ(0, -38, 7, C.gold) + flame(0, -76, .42));
  const trumpet = (x, y, s = 1, o = {}) => G(x, y, s, path('M-60,-3 L20,-5 C40,-8 52,-16 62,-24 V24 C52,16 40,8 20,5 L-60,3Z', C.gold) + rect(-66, -5, 8, 10, '#a67c25', 'rx="2"') + path('M56,-20 V20', 'none', 'stroke="#a67c25" stroke-width="3"'), o);
  const bowl = (x, y, s = 1, pour = C.red) => G(x, y, s, (pour ? path('M20,-2 C34,10 30,50 26,96 L8,96 C12,60 12,28 4,10Z', pour, 'opacity=".85" class="pour"') : '') + `<g transform="rotate(28)">${path('M-34,-14 C-32,22 32,22 34,-14Z', C.gold)}${ell(0, -14, 34, 8, '#a67c25')}</g>`);
  const scroll = (x, y, s = 1, seals = 0, o = {}) => G(x, y, s, rect(-60, -42, 120, 84, '#efe0b4') + rep(5, i => line(`M-44,${-26 + i * 13} h${[88, 76, 84, 70, 60][i]}`, '#9c875a', 2)) + rect(-72, -50, 14, 100, C.brown, 'rx="6"') + rect(58, -50, 14, 100, C.brown, 'rx="6"') + rep(seals, i => circ(-48 + i * 16, 44, 8, C.red, 'stroke="#701f1a" stroke-width="2"')) + (o.text ? `<text x="0" y="9" text-anchor="middle" font-size="${o.size || 28}" class="lb dk">${o.text}</text>` : ''));
  const book = (x, y, s = 1, c = C.blood) => G(x, y, s, path('M0,-4 C-20,-18 -48,-18 -62,-10 V34 C-48,26 -20,26 0,38 C20,26 48,26 62,34 V-10 C48,-18 20,-18 0,-4Z', c) + path('M0,-8 C-18,-20 -42,-20 -56,-14 V26 C-42,20 -18,20 0,32 C18,20 42,20 56,26 V-14 C42,-20 18,-20 0,-8Z', C.cream) + line('M0,-8 V32 M-46,-4 h34 M-46,5 h34 M-46,14 h34 M12,-4 h34 M12,5 h34 M12,14 h34', '#9c875a', 2));
  const globe = (x, y, r = 50) => circ(x, y, r, '#5a93ab') + `<g fill="#8fa05a">${`<path d="M${x - r * .7},${y - r * .5} q${r * .3},${-r * .4} ${r * .6},${-r * .1} q${r * .2},${r * .4} ${-r * .15},${r * .5} q${-r * .2},${r * .5} ${-r * .35},${r * .2} q${-r * .3},${-r * .3} ${-r * .1},${-r * .6}Z"/><path d="M${x + r * .2},${y - r * .3} q${r * .4},${-r * .2} ${r * .6},${r * .1} q${r * .05},${r * .5} ${-r * .3},${r * .7} q${-r * .35},${-r * .2} ${-r * .3},${-r * .8}Z"/>`}</g>` + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/>`;
  const tomb = (x, y, s = 1, open) => G(x, y, s, path('M-90,0 C-96,-70 -50,-112 4,-108 C60,-110 96,-66 92,0Z', C.stone2) + path('M-36,0 V-40 A36,36 0 0 1 36,-40 V0Z', open ? '#fff3c4' : '#3a352a') + (open ? glow(0, -34, 70) : '') + circ(open ? 78 : 0, -34, 37, C.stone, 'stroke="#7b7259" stroke-width="4"'));
  const altar = (x, y, s = 1) => G(x, y, s, rect(-44, -50, 88, 50, C.stone) + rect(-52, -60, 104, 12, C.gold) + path('M-52,-60 l0,-14 l12,14Z M52,-60 l0,-14 l-12,14Z', C.gold));
  const hand = (x, y, s = 1, o = {}) => G(x, y, s, path('M-60,-16 L-18,-20 C-8,-30 6,-30 12,-24 L44,-28 C52,-28 52,-18 44,-17 L20,-14 C30,-12 30,-2 22,-1 C28,2 26,10 18,10 C20,15 14,20 6,18 L-18,14 L-60,18Z', o.c || C.skin) + line('M14,-4 H22 M12,8 H18', 'rgba(0,0,0,.35)', 2), o);
  const chain = (x1, y1, x2, y2, n = 8) => rep(n, i => { const t = i / (n - 1); return ell(r1(x1 + (x2 - x1) * t), r1(y1 + (y2 - y1) * t + Math.sin(t * 3.14) * 18), 9, 5.5, 'none', `stroke="${C.iron}" stroke-width="3.5" transform="rotate(${i % 2 ? 55 : 10} ${r1(x1 + (x2 - x1) * t)} ${r1(y1 + (y2 - y1) * t + Math.sin(t * 3.14) * 18)})"`); });
  const key = (x, y, s = 1) => G(x, y, s, `<circle cx="0" cy="-20" r="12" fill="none" stroke="${C.gold}" stroke-width="6"/>` + path('M-3,-8 H3 V36 H-3Z M3,22 h12 v6 h-12Z M3,32 h9 v5 h-9Z', C.gold));
  const ship = (x, y, s = 1) => G(x, y, s, path('M-46,-14 H46 C42,6 30,10 20,10 H-24 C-36,10 -42,2 -46,-14Z', C.brown) + rect(-2, -70, 4, 56, C.brown) + path('M4,-68 C34,-60 34,-30 4,-22Z', C.cream) + path('M-4,-66 C-26,-58 -26,-34 -4,-24Z', '#e3d3a6'));
  const bone = (x, y, s = 1, rot = 0) => G(x, y, s, path('M-22,-4 H22 C22,-12 34,-12 33,-2 C38,6 26,12 22,5 H-22 C-26,12 -38,6 -33,-2 C-34,-12 -22,-12 -22,-4Z', '#efe8d2'), { rot });
  const rock = (x, y, s = 1, c = C.stone2) => G(x, y, s, path('M-40,0 L-46,-26 L-22,-52 L14,-56 L42,-34 L46,-6 L30,2Z', c) + path('M14,-56 L42,-34 L46,-6 L30,2 L8,-20Z', '#000', 'opacity=".18"') + path('M-22,-52 L14,-56 L4,-38 L-26,-34Z', '#fff', 'opacity=".2"'));
  const tower = (x, y, w, h, c) => rect(x - w / 2, y - h, w, h, c) + rep(3, i => rect(x - w / 2 + i * w * .38, y - h - 8, w * .24, 9, c));
  // round picture frame for scenes told as a set of pictures
  const medal = (x, y, r, inner, t, o = {}) => { const id = 'm' + ++uid; return `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>` + `<g clip-path="url(#${id})">${rect(x - r, y - r, 2 * r, 2 * r, o.bg || '#39435a')}${inner}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.gold}" stroke-width="4"/>` + (t ? label(x, y + r + 26, t, o.size || 21) : ''); };
  const svg = inner => `<svg viewBox="0 0 800 500" role="img" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

  return { michael, C, rep, rnd, G, P, path, line, circ, rect, ell, label, sky, ground, sea, glow, rays, star, stars, sun, moon, cloud, mountain, flame, fires, person, lord, wings, angel, crowd, soldier, army,
    lion, bear, leopard, ram, goat, lamb, horse, rider, bow, sword, scales, monster, serpent, fish, crown, cross, tree, palm, city, temple, throne, lampstand, trumpet, bowl, scroll, book, globe, tomb, altar, hand, chain, key, ship, bone, rock, tower, medal, svg };
})();
