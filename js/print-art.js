// Print Studio drawings. Original art. Every colour is a class (f- fill, s- line, g- gradient stop) set by the
// tract design in css/print-studio.css, so one drawing serves all five designs. '§' in an id is replaced for each copy.
// Figures come from the app's own drawing kit (js/art.js). No words are drawn, so one picture serves all languages.
const PrintArt = (() => {
  const n = v => Math.round(v * 10) / 10;
  const P = (d, c, x = '') => `<path d="${d}" class="f-${c}"${x}/>`;
  const L = (d, c, w, x = '') => `<path d="${d}" fill="none" class="s-${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const R = (x, y, w, h, c, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" class="f-${c}"${extra}/>`;
  const C = (x, y, r, c, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="f-${c}"${extra}/>`;
  const E = (x, y, rx, ry, c, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" class="f-${c}"${extra}/>`;
  const g = (x, y, s, inner, flip) => `<g transform="translate(${n(x)} ${n(y)}) scale(${flip ? -s : s} ${s})">${inner}</g>`;
  const rep = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join('');
  // A steady "random" so a drawing is the same every time it is made.
  const spread = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  let serial = 0;
  const gradient = (a, b, extra = '') => { const id = `pa§${++serial}`; return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop class="g-${a}" offset="0"${extra}/><stop class="g-${b}" offset="1"/></linearGradient>`]; };
  const sky = (a = 'sky1', b = 'sky2', w = 400, h = 300) => { const [id, def] = gradient(a, b); return `<defs>${def}</defs><rect width="${w}" height="${h}" fill="url(#${id})" class="nl"/>`; };
  const glow = (x, y, r, c = 'light', o = .95) => { const id = `pg§${++serial}`; return `<defs><radialGradient id="${id}"><stop class="g-${c}" offset="0" stop-opacity="${o}"/><stop class="g-${c}" offset=".45" stop-opacity="${n(o * .45)}"/><stop class="g-${c}" offset="1" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" class="nl glow"/>`; };
  const rays = (x, y, r, count = 14, o = .28) => `<g opacity="${o}" class="rays">${rep(count, i => { const a = i / count * Math.PI * 2 + .1, b = a + Math.PI / count * .75; return P(`M${x},${y}L${n(x + r * Math.cos(a))},${n(y + r * Math.sin(a))}L${n(x + r * Math.cos(b))},${n(y + r * Math.sin(b))}Z`, 'light', ' data-nl="1"'); })}</g>`;
  const stars = (count, w, h, seed = 11) => { const q = spread(seed); return rep(count, i => C(q() * w, q() * h, .6 + q() * 1.1, 'light', ` opacity="${i % 3 ? .65 : 1}"`)); };
  const cloud = (x, y, s = 1, o = .92) => g(x, y, s, `<g opacity="${o}">${P('M-52,6 C-62,6 -62,-10 -46,-11 C-46,-24 -26,-28 -18,-18 C-12,-36 18,-38 24,-18 C36,-28 54,-20 50,-8 C64,-8 64,6 52,6Z', 'cloud')}</g>`);
  // Grass or rock strokes that give a flat shape some texture.
  const tufts = (x, y, w, h, count, c, seed = 5) => { const q = spread(seed); return `<g class="tex">${rep(count, () => { const a = x + q() * w, b = y + q() * h; return L(`M${n(a)},${n(b)}q2,-6 3,-7M${n(a + 3)},${n(b)}q0,-5 3,-6`, c, 1); })}</g>`; };
  const cracks = (x, y, w, h, count, c, seed = 9) => { const q = spread(seed); return `<g class="tex" opacity=".55">${rep(count, () => { const a = x + q() * w, b = y + q() * h; return L(`M${n(a)},${n(b)}l${n(q() * 10 - 5)},${n(6 + q() * 10)}l${n(q() * 10 - 3)},${n(4 + q() * 8)}`, c, 1.1); })}</g>`; };

  // A person from the Foundation of Truth drawing kit, coloured by the design.
  const person = (x, y, s, o = {}) => Art.person(x, y, s, { robe: `@${o.robe || 'robe'}`, skin: '@skin', hair: '@hair', arms: o.arms || 'down', flip: o.flip, beard: o.beard, sash: o.sash && '@' + o.sash, veil: o.veil && '@' + o.veil })
    .replace(/(fill|stroke)="@(\w+)"/g, (_, kind, c) => `class="${kind === 'fill' ? 'f' : 's'}-${c}"`);

  const cross = (x, y, h, c = 'wood') => {
    const w = h * .085, arm = h * .3, at = y - h * .72;
    return R(x - w / 2, y - h, w, h, c) + R(x - arm, at - w / 2, arm * 2, w, c) +
      `<g class="tex" opacity=".5">${L(`M${x},${y - h + 4}V${y - 4}M${n(x - arm + 4)},${n(at)}H${n(x + arm - 4)}`, 'wood2', n(w * .22))}</g>` +
      `<g opacity=".32">${R(x + w * .12, y - h, w * .38, h, 'dark', ' data-nl="1"')}</g>`;
  };
  const city = (x, y, s = 1) => g(x, y, s, glow(0, -26, 62) +
    [[-34, 26], [-20, 38], [-5, 52], [11, 40], [25, 28]].map(([a, h], i) => R(a, -h, 13, h, i % 2 ? 'gold' : 'light') + P(`M${a},${-h}l6.5,-9l6.5,9Z`, 'gold') + R(a + 4.5, -h + 7, 4, 7, 'dark', ' opacity=".55"')).join('') +
    R(-40, -12, 84, 12, 'gold') + P('M-6,0V-9a8,8 0 0 1 16,0V0Z', 'light'));
  const flame = (x, y, s = 1) => g(x, y, s, P('M0,0C-14,-3 -17,-19 -7,-30C-6,-23 -1,-23 -1,-29C-3,-40 3,-47 7,-54C5,-39 18,-30 15,-14C14,-4 7,0 0,0Z', 'fire') + P('M1,-2C-6,-5 -6,-14 -1,-21C1,-15 5,-19 5,-25C10,-16 10,-4 1,-2Z', 'gold'));
  const tomb = (x, y, s = 1) => g(x, y, s,
    P('M-82,0C-86,-54 -54,-92 -4,-90C50,-94 84,-56 84,0Z', 'rock') + P('M-4,-90C50,-94 84,-56 84,0H46C58,-34 40,-72 -4,-90Z', 'rock2') + cracks(-60, -78, 104, 40, 9, 'rock2', 21) +
    P('M-30,0V-34a30,30 0 0 1 60,0V0Z', 'light') + glow(0, -26, 66) +
    C(58, -28, 29, 'rock2') + C(55, -30, 27, 'rock') + L('M70,-34a16,16 0 0 1 -14,16', 'rock2', 2) + L('M38,-44a22,22 0 0 1 30,-4', 'rock2', 2));

  // ---- cover scenes, 400 x 300, shown with "slice" so the edges may be cut: keep what matters in the middle ----
  const SCENES = {
    way: () => sky() + glow(318, 112, 150) + rays(318, 112, 260) + stars(16, 180, 80, 4) + cloud(92, 62, .8, .7) + cloud(330, 172, .9, .85) +
      city(322, 168, 1.05) +
      // the gulf, then the two cliffs
      (() => { const [id, def] = gradient('water2', 'dark'); return `<defs>${def}</defs><path d="M100,196H300V300H100Z" fill="url(#${id})"/>`; })() +
      P('M0,300V176C30,170 66,180 118,176L132,192L118,214L130,236L112,262L124,300Z', 'land2') + P('M400,300V172C356,164 320,174 282,172L268,190L282,212L268,240L290,266L276,300Z', 'land2') +
      P('M0,176C30,170 66,180 118,176L124,186C80,190 40,184 0,190Z', 'land') + P('M400,172C356,164 320,174 282,172L274,183C320,186 360,178 400,186Z', 'land') +
      cracks(8, 200, 96, 76, 20, 'dark', 3) + cracks(292, 200, 96, 76, 20, 'dark', 8) + tufts(4, 176, 100, 6, 12, 'leaf') + tufts(292, 172, 100, 8, 12, 'leaf', 13) +
      // the cross bridges the gulf
      glow(200, 150, 74) + R(190, 104, 20, 196, 'wood') + R(110, 166, 180, 15, 'wood') + R(110, 177, 180, 4, 'wood2') + R(204, 104, 6, 196, 'wood2') +
      `<g class="tex" opacity=".6">${L('M197,110V296M118,171H282', 'wood2', 1.6)}</g>` +
      person(74, 176, .62, { arms: 'point', robe: 'robe' }) + person(151, 167, .47, { arms: 'out', robe: 'robe2' }),

    passover: () => sky('night1', 'night2') + stars(46, 400, 130, 7) + C(330, 56, 22, 'light') + C(340, 50, 19, 'night1', ' data-nl="1"') +
      P('M0,170C60,150 100,166 140,158V300H0Z', 'rock2') + P('M400,160C350,146 300,168 262,158V300H400Z', 'rock2') +
      // the house wall of fitted stones
      R(78, 58, 244, 214, 'rock') + (() => { const q = spread(31); let out = ''; for (let r = 0; r < 9; r++) for (let x = 78 - (r % 2) * 20; x < 318; x += 40 + Math.floor(q() * 3) * 4) { const a = Math.max(79, x + 1), b = Math.min(321, x + 37); if (b - a > 8) out += `<rect x="${n(a)}" y="${60 + r * 23.4}" width="${n(b - a)}" height="21" rx="4" class="f-rock3" opacity="${n(.2 + q() * .5)}"/>`; } return `<g class="tex">${out}</g>`; })() +
      R(68, 50, 264, 14, 'wood2') +
      // doorway: lamplight within, blood on the lintel and both side posts (Exodus 12:7)
      R(152, 118, 96, 154, 'light') + glow(200, 196, 104) + P('M158,272V150C180,138 220,138 242,150V272Z', 'gold', ' opacity=".34" data-nl="1"') +
      R(132, 104, 22, 168, 'wood') + R(246, 104, 22, 168, 'wood') + R(122, 94, 156, 26, 'wood') +
      `<g class="tex" opacity=".65">${L('M138,126V266M146,132V262M254,126V266M262,134V258M130,101H268M140,113H260', 'wood2', 1.4)}</g>` +
      P('M160,97C178,92 222,94 240,98C244,106 236,110 229,108C228,116 224,121 221,112C208,110 196,113 190,109C189,122 183,126 182,111C172,110 162,112 160,97Z', 'blood') +
      P('M136,142C142,136 150,138 152,146C150,166 152,184 147,196C146,210 141,212 141,198C137,184 138,160 136,142Z', 'blood') +
      P('M250,146C254,136 263,138 264,148C262,166 265,182 260,192C259,208 254,206 254,194C249,180 252,162 250,146Z', 'blood') +
      // lamp, basin and hyssop on the step
      R(96, 272, 208, 10, 'rock2') + R(0, 282, 400, 18, 'land2') +
      g(112, 272, 1, P('M-17,-13C-15,2 15,2 17,-13Z', 'wood2') + E(0, -13, 17, 4, 'blood') + L('M6,-13q10,-16 6,-30M6,-13q16,-10 22,-24M7,-13q0,-18 -8,-28', 'leaf', 2.4) + rep(9, i => C([12, 16, 9, 28, 24, 20, -1, 3, -5][i], [-43, -34, -36, -37, -29, -32, -41, -34, -33][i], 2.4, 'leaf'))) +
      g(296, 272, 1, E(0, -5, 15, 6, 'wood') + P('M12,-8l10,-4l-2,7Z', 'wood') + glow(20, -18, 26) + flame(20, -11, .3)) ,

    road: () => sky() + glow(226, 128, 150) + rays(226, 140, 280) + cloud(74, 56, .85, .75) + cloud(330, 44, .7, .65) +
      // distant hills with an aqueduct
      P('M0,166C50,140 96,160 140,146C190,130 240,150 280,142C330,132 370,150 400,142V200H0Z', 'far') +
      g(34, 160, 1, rep(6, i => P(`M${i * 17},0V-20h17V0h-4v-11a4.5,4.5 0 0 0 -9,0V0Z`, 'rock2')) + R(-2, -26, 106, 6, 'rock')) +
      P('M0,182C80,164 150,176 200,168C262,160 330,172 400,164V300H0Z', 'land') +
      P('M186,170C206,146 248,146 270,170Z', 'land2') + cross(228, 156, 56) + glow(228, 118, 40) + cross(228, 156, 56) +
      // the paved road
      P('M118,300C150,244 214,210 222,166L236,166C244,212 286,246 322,300Z', 'rock') +
      (() => { const q = spread(17); let out = ''; const edge = t => [118 + (222 - 118) * t + Math.sin(t * 3.1) * 14, 322 + (236 - 322) * t - Math.sin(t * 3.1) * 12]; for (let r = 0; r < 11; r++) { const t = 1 - Math.pow(1 - r / 11, .75), u = 1 - Math.pow(1 - (r + 1) / 11, .75); const y = 300 - 134 * t, y2 = 300 - 134 * u, [a, b] = edge(t), [c, d] = edge(u); const k = 5 - Math.floor(r / 4); for (let i = 0; i < k; i++) { const f = (i + .08) / k, h = (i + .92) / k; out += P(`M${n(a + (b - a) * f)},${n(y - 1.5)}L${n(a + (b - a) * h)},${n(y - 1.5 - q() * 2)}L${n(c + (d - c) * h)},${n(y2 + 1.5)}L${n(c + (d - c) * f)},${n(y2 + 1.5 + q() * 2)}Z`, q() > .5 ? 'rock3' : 'rock2', ' opacity=".8"'); } } return out; })() +
      tufts(6, 200, 120, 84, 26, 'leaf') + tufts(290, 190, 104, 88, 24, 'leaf', 23) +
      // cypress trees and Roman milestones for Romans 3, 5, 6 and 10
      [[44, 214, 1.1], [68, 196, .8], [360, 210, 1], [338, 188, .7]].map(([x, y, s]) => g(x, y, s, R(-2, -8, 4, 10, 'wood2') + P('M0,-86C16,-62 15,-26 6,-8H-6C-15,-26 -16,-62 0,-86Z', 'leaf') + L('M0,-70V-14', 'land2', 1.4))).join('') +
      [[104, 276, 1.15, 'III'], [285, 252, .95, 'V'], [152, 222, .7, 'VI'], [261, 206, .55, 'X']].map(([x, y, s, num]) => g(x, y, s, E(2, 1, 18, 5, 'dark', ' opacity=".3"') + P('M-13,0V-40a13,9 0 0 1 26,0V0Z', 'stone') + P('M3,-48q10,2 10,8V0H5Z', 'rock2') + L('M-10,-12H10', 'rock2', 1.6) + `<text x="0" y="-22" text-anchor="middle" font-size="13" font-weight="700" font-family="Georgia,serif" class="f-dark">${num}</text>`)).join('') +
      person(196, 282, .66, { robe: 'robe2', arms: 'hold', sash: 'gold' }) + L('M210,282L214,220', 'wood2', 3),

    tomb: () => sky() + glow(128, 118, 160) + rays(128, 132, 300) + cloud(322, 58, .9, .75) +
      P('M0,178C50,128 130,120 186,170L220,196H0Z', 'far') + cross(70, 154, 62, 'wood2') + cross(160, 160, 54, 'wood2') + cross(114, 144, 88) +
      P('M0,196C90,176 170,206 250,194C320,184 366,196 400,190V300H0Z', 'land') + P('M0,252C90,232 190,264 400,244V300H0Z', 'land2') +
      tomb(272, 248, 1.05) + P('M196,300C216,276 240,262 262,250H290C276,268 268,284 264,300Z', 'sand') +
      tufts(8, 226, 190, 64, 40, 'leaf') + tufts(300, 256, 96, 36, 14, 'leaf', 29) +
      (() => { const q = spread(41); return rep(26, i => { const x = 10 + q() * 170, y = 242 + q() * 48; return L(`M${n(x)},${n(y)}v7`, 'leaf', 1.2) + C(x, y, 2.6, i % 3 ? 'light' : 'blood') + C(x, y, .9, 'gold'); }); })(),

    gift: () => sky('night1', 'night2') + stars(30, 400, 300, 19) + glow(200, 152, 170) + rays(200, 160, 250, 18, .34) +
      E(200, 266, 96, 12, 'dark', ' opacity=".4"') +
      R(128, 172, 144, 90, 'blood') + R(188, 172, 24, 90, 'gold') + R(118, 154, 164, 24, 'blood') + R(118, 173, 164, 5, 'dark', ' opacity=".35"') + R(188, 154, 24, 24, 'gold') +
      P('M200,154C176,126 146,128 154,142C160,152 184,154 200,154Z', 'gold') + P('M200,154C224,126 254,128 246,142C240,152 216,154 200,154Z', 'gold') + C(200, 152, 8, 'gold') +
      glow(200, 92, 64) + cross(200, 134, 80, 'light'),

    ways: () => sky() + glow(306, 92, 120) + rays(306, 96, 190) + cloud(120, 46, .9, .6) +
      P('M0,146C60,120 150,150 210,136C268,122 330,108 400,124V300H0Z', 'far') + P('M0,166C90,146 160,182 240,158C300,138 340,120 400,134V300H0Z', 'land') +
      // the broad way goes down into the dark; the narrow way climbs to the gate
      P('M0,168C40,160 74,166 92,178L68,204L0,196Z', 'dark') + glow(36, 186, 60, 'fire') + flame(22, 196, .5) + flame(46, 200, .66) + flame(66, 194, .45) +
      P('M106,300C136,250 90,214 48,190L70,180C132,204 224,252 232,300Z', 'sand') + P('M236,300C214,248 246,208 300,146L308,146C272,210 254,252 268,300Z', 'light') +
      g(304, 146, 1, glow(0, -18, 44) + R(-19, -38, 9, 40, 'rock') + R(10, -38, 9, 40, 'rock') + P('M-22,-38a22,20 0 0 1 44,0h-10a12,11 0 0 0 -24,0Z', 'stone') + P('M-10,2V-34a10,9 0 0 1 20,0V2Z', 'light')) +
      tufts(4, 222, 90, 70, 20, 'leaf') + tufts(300, 176, 90, 110, 30, 'leaf', 37) + person(228, 292, .78, { robe: 'robe', arms: 'point' }),

    light: () => sky('night1', 'night2') + stars(24, 400, 140, 3) + glow(200, 138, 190) + rays(200, 140, 240, 16, .2) +
      R(0, 246, 400, 54, 'wood2') + R(0, 246, 400, 9, 'wood') +
      g(200, 246, 1.35, P('M-22,0L-7,-10V-56H7V-10L22,0Z', 'gold') + P('M-30,-70C-24,-48 24,-48 30,-70Z', 'gold') + E(0, -70, 30, 6, 'wood') + flame(0, -70, .7)) +
      g(92, 246, 1, P('M-48,-4C-24,-18 -6,-12 0,-5C6,-12 24,-18 48,-4V6C24,-8 6,-2 0,5C-6,-2 -24,-8 -48,6Z', 'cloud') + L('M0,-5V5', 'dark', 1.4) + L('M-38,-5q14,-6 28,0M10,-5q14,-6 28,0', 'rock2', 1.2)),

    // John 10:9 — the open door.
    door: () => sky('night1', 'night2') + stars(30, 400, 130, 23) + glow(200, 160, 170) +
      R(70, 62, 260, 202, 'rock2') + (() => { const q = spread(13); let out = ''; for (let r = 0; r < 9; r++) for (let x = 70 - (r % 2) * 18; x < 330; x += 36) { const a = Math.max(71, x + 1), b = Math.min(329, x + 34); if (b - a > 8) out += `<rect x="${n(a)}" y="${64 + r * 22}" width="${n(b - a)}" height="20" rx="3" class="f-rock" opacity="${n(.25 + q() * .5)}"/>`; } return `<g class="tex">${out}</g>`; })() +
      P('M158,264V136a42,42 0 0 1 84,0V264Z', 'light') + rays(200, 176, 150, 16, .42) + glow(200, 182, 92) +
      P('M158,264V136C158,122 162,112 168,106L182,124V252Z', 'wood') + L('M165,116V258M174,124V254', 'wood2', 1.6) + C(177, 190, 2.6, 'gold') +
      L('M152,264V136a48,48 0 0 1 96,0V264', 'gold', 6) + P('M0,264H400V300H0Z', 'land2') + P('M160,264H240L300,300H100Z', 'light', ' opacity=".55"') +
      person(132, 296, .72, { robe: 'robe', arms: 'point' }) + tufts(8, 266, 90, 26, 14, 'leaf') + tufts(296, 266, 96, 26, 14, 'leaf', 31),

    // Hebrews 6:19 — hope as an anchor of the soul.
    anchor: () => sky('night1', 'night2') + stars(14, 400, 90, 29) + glow(200, 40, 150) + rays(200, 40, 220, 16, .34) + cloud(128, 58, .9, .8) + cloud(282, 46, .8, .7) +
      (() => { const [id, def] = gradient('water2', 'dark'); return `<defs>${def}</defs><path d="M0,168q25,-14 50,0t50,0t50,0t50,0t50,0t50,0t50,0t50,0V300H0Z" fill="url(#${id})"/>`; })() +
      // a dark line under the gold keeps the anchor visible in the ink design
      L('M200,44V98', 'wood2', 6) + L('M200,44V98', 'gold', 3) +
      [['wood2', 15], ['gold', 11]].map(([c, w]) => L('M200,114V254M168,132H232M146,208C150,246 176,262 200,262C224,262 250,246 254,208', c, w)).join('') +
      `<circle cx="200" cy="106" r="9" fill="none" class="s-wood2" stroke-width="9"/><circle cx="200" cy="106" r="9" fill="none" class="s-gold" stroke-width="5"/>` +
      P('M134,220L146,194L162,214Z', 'gold') + P('M266,220L254,194L238,214Z', 'gold') +
      g(84, 164, .9, P('M-34,-4H34C28,12 -26,12 -34,-4Z', 'wood') + L('M0,-4V-52', 'wood2', 3) + P('M2,-52C24,-40 30,-24 30,-10H2Z', 'cloud') + P('M-3,-46C-18,-34 -24,-22 -26,-10H-3Z', 'cloud')) +
      L('M6,196q20,-9 40,0M296,206q20,-9 40,0M40,238q20,-9 40,0M316,252q20,-9 40,0M110,276q20,-9 40,0M250,282q20,-9 40,0', 'cloud', 2),

    // Isaiah 53:5 — the crown of thorns and the nails.
    thorns: () => sky('night1', 'night2') + glow(200, 140, 180) + rays(200, 144, 260, 18, .26) +
      P('M0,244C90,226 170,236 250,232C320,229 370,236 400,232V300H0Z', 'rock2') + cracks(30, 244, 340, 40, 22, 'dark', 37) +
      E(200, 232, 112, 16, 'dark', ' opacity=".4"') +
      (() => { const q = spread(53); let back = '', front = ''; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, x = 200 + Math.cos(a) * 92, y = 168 + Math.sin(a) * 40; const t = L(`M${n(x)},${n(y)}l${n(q() * 30 - 15)},${n(-10 - q() * 20)}`, 'wood2', 2.6); if (Math.sin(a) < 0) back += t; else front += t; }
        const ring = (dy, rx, ry, c, w, tilt) => `<ellipse cx="200" cy="${168 + dy}" rx="${rx}" ry="${ry}" fill="none" class="s-${c}" stroke-width="${w}" transform="rotate(${tilt} 200 ${168 + dy})"/>`;
        return back + ring(0, 92, 40, 'wood2', 9, -4) + ring(3, 88, 34, 'wood2', 6, 5) + ring(-3, 96, 44, 'wood2', 4, 2) + front; })() +
      [[132, 244, 16], [200, 256, -4], [262, 246, -22]].map(([x, y, a]) => g(x, y, 1, `<g transform="rotate(${a})">${P('M-5,-30H5L2,20L0,28L-2,20Z', 'stone') + R(-10, -36, 20, 7, 'rock') + L('M1,-26V16', 'rock2', 1.6)}</g>`)).join('') +
      E(96, 262, 4, 7, 'blood') + E(306, 258, 3.5, 6, 'blood') + E(322, 274, 2.5, 4, 'blood'),

    // Luke 18:10-14 — the Pharisee and the publican.
    publican: () => sky() + glow(200, 40, 150) +
      R(0, 46, 400, 16, 'rock') + R(0, 62, 400, 8, 'rock2') +
      [40, 112, 288, 360].map(x => R(x - 13, 70, 26, 170, 'stone') + R(x - 20, 70, 40, 10, 'rock') + R(x - 20, 230, 40, 12, 'rock') + L(`M${x - 5},84V226M${x + 5},84V226`, 'rock2', 1.6)).join('') +
      P('M166,240V128a34,34 0 0 1 68,0V240Z', 'gold', ' opacity=".45"') + L('M160,240V128a40,40 0 0 1 80,0V240', 'gold', 5) + glow(200, 150, 70) +
      R(0, 240, 400, 60, 'sand') + L('M0,262H400M70,240L40,300M200,240V300M330,240L360,300', 'rock2', 1.4) +
      person(246, 252, 1.15, { robe: 'robe2', arms: 'up', sash: 'gold', beard: true }) +
      g(138, 270, 1, E(4, 4, 34, 7, 'dark', ' opacity=".25"') + P('M-26,0C-28,-18 -18,-28 -8,-34C-4,-46 8,-50 18,-44C26,-38 22,-28 18,-22L26,-12C30,-6 28,0 22,0Z', 'robe') + C(17, -47, 10, 'skin') + P('M8,-50C8,-64 30,-62 29,-46C24,-55 14,-56 11,-42Z', 'hair') + L('M4,-30Q18,-26 20,-36', 'wood2', 6) + C(20, -37, 4, 'skin')),

    // Genesis 15:5-6 — Abraham counts the stars.
    stars: () => sky('night1', 'night2') + stars(130, 400, 210, 61) + [[96, 54], [176, 34], [262, 62], [318, 36], [228, 100], [140, 96]].map(([x, y]) => glow(x, y, 17) + P(`M${x},${y - 9}L${x + 2},${y - 2}L${x + 9},${y}L${x + 2},${y + 2}L${x},${y + 9}L${x - 2},${y + 2}L${x - 9},${y}L${x - 2},${y - 2}Z`, 'light')).join('') +
      P('M0,226C60,200 120,216 186,226C250,208 330,196 400,218V300H0Z', 'land2') + P('M0,262C90,240 200,268 400,250V300H0Z', 'dark') +
      g(298, 244, 1, P('M-56,8L-6,-52L52,8Z', 'wood') + P('M-6,-52L52,8H18Z', 'wood2') + P('M-14,8L-6,-26L4,8Z', 'light') + glow(-5, -4, 40) + L('M-6,-52V-64M-56,8L-70,12M52,8L66,12', 'wood2', 2)) +
      glow(176, 204, 66, 'light', .5) + person(176, 256, 1.05, { robe: 'robe', arms: 'out', beard: true, sash: 'gold' }),

    // John 3:1-8 — Nicodemus by night; the wind of the Spirit.
    nicodemus: () => sky('night1', 'night2') + stars(34, 400, 120, 71) + C(84, 58, 20, 'light') + C(93, 52, 17, 'night1', ' data-nl="1"') +
      L('M122,70C160,46 214,92 262,66C292,50 322,60 316,78C310,92 292,84 298,74M136,100C176,82 210,118 250,104C270,96 288,102 284,112', 'cloud', 3, ' opacity=".8"') +
      P('M0,204H52V176H92V192H120V300H0Z', 'rock2') + P('M400,200H356V170H314V190H282V300H400Z', 'rock2') + R(64, 186, 9, 12, 'light') + R(330, 182, 9, 12, 'light') +
      R(60, 244, 280, 56, 'rock') + R(52, 234, 296, 12, 'stone') + L('M96,246V300M152,246V300M248,246V300M304,246V300', 'rock2', 1.4) +
      glow(200, 196, 104) + R(186, 214, 28, 20, 'wood') + P('M190,214C192,206 208,206 210,214Z', 'gold') + flame(200, 208, .4) +
      person(150, 234, .92, { robe: 'cloud', arms: 'out', beard: true, sash: 'gold' }) + person(252, 234, .9, { robe: 'robe2', arms: 'hold', beard: true, sash: 'gold', veil: 'robe' }),

    // Matthew 25:46 — life eternal above, punishment below.
    destiny: () => sky() + glow(200, 66, 150) + rays(200, 72, 230, 18, .4) + city(200, 112, 1) + cloud(146, 118, .9, 1) + cloud(256, 118, .9, 1) + cloud(200, 128, 1.1, 1) + cloud(62, 72, .6, .7) + cloud(340, 58, .7, .7) +
      P('M0,186C40,176 90,182 132,178L160,190L150,214L168,240L156,300H0Z', 'land2') + P('M400,186C360,176 310,182 268,178L240,190L250,214L232,240L244,300H400Z', 'land2') +
      (() => { const [id, def] = gradient('dark', 'fire'); return `<defs>${def}</defs><path d="M150,190H250L244,300H156Z" fill="url(#${id})"/>`; })() +
      glow(200, 288, 90, 'fire') + flame(174, 300, .8) + flame(226, 300, .74) + flame(200, 296, 1.05) +
      tufts(6, 190, 120, 40, 18, 'leaf') + tufts(274, 190, 120, 40, 18, 'leaf', 43) + cracks(20, 214, 110, 70, 12, 'dark', 47) + cracks(270, 214, 110, 70, 12, 'dark', 59) +
      person(108, 180, .6, { robe: 'robe', arms: 'pray' }),

    // Hebrews 9:11-12 — the mercy seat, sprinkled with blood.
    mercyseat: () => sky('night1', 'night2') +
      rep(9, i => P(`M${i * 46 - 8},0H${i * 46 + 38}C${i * 46 + 28},90 ${i * 46 + 44},180 ${i * 46 + 30},266H${i * 46 - 8}Z`, i % 2 ? 'robe2' : 'blood', ' opacity=".42"')) + R(0, 14, 400, 8, 'gold') +
      glow(200, 116, 150) + rays(200, 122, 190, 16, .34) +
      [false, true].map(flip => g(flip ? 268 : 132, 170, 1, P('M-6,0C-12,-20 -8,-38 4,-42C14,-40 16,-22 18,0Z', 'gold') + C(8, -50, 9, 'gold') + P('M0,-36C-6,-72 24,-92 68,-78C56,-72 52,-68 54,-64C42,-64 38,-58 40,-52C28,-52 22,-46 22,-36Z', 'gold') + L('M8,-42C16,-62 32,-74 54,-77M14,-40C22,-52 30,-58 42,-61', 'wood2', 1.8), flip)).join('') +
      R(108, 170, 184, 12, 'gold') + R(120, 182, 160, 68, 'wood') + R(120, 182, 160, 7, 'gold') + R(120, 243, 160, 7, 'gold') + L('M150,194V238M200,194V238M250,194V238', 'gold', 2.4) + R(86, 232, 228, 7, 'gold') + C(122, 236, 6, 'gold') + C(278, 236, 6, 'gold') +
      P('M178,168C188,163 214,164 224,170C226,176 220,177 218,175C218,184 214,190 212,181C206,178 196,180 190,177C190,188 185,192 184,180C178,179 172,172 178,168Z', 'blood') + C(232, 167, 3, 'blood') + C(166, 171, 2.4, 'blood') +
      R(0, 260, 400, 40, 'wood2') + R(96, 250, 208, 12, 'rock'),

    // John 10:11, 27-29 — the shepherd carries his sheep home.
    fold: () => sky() + glow(96, 92, 130) + rays(96, 100, 200, 14, .26) + cloud(310, 60, .9, .75) + cloud(150, 44, .6, .6) +
      P('M0,170C70,130 130,162 200,148C268,136 330,150 400,132V300H0Z', 'far') + P('M0,204C100,184 180,212 270,194C330,184 370,196 400,190V300H0Z', 'land') +
      // the stone fold, its gate open
      g(316, 226, 1, rep(3, r => rep(6, i => E(-70 + i * 22 + (r % 2) * 11, -r * 14, 12, 8, (i + r) % 2 ? 'rock' : 'rock2'))) + L('M-86,4V-48M-104,0L-86,-40M-104,-18L-86,-20', 'wood2', 4)) +
      (() => { const sheep = (x, y, s, flip) => g(x, y, s, E(0, 4, 20, 5, 'dark', ' opacity=".25"') + L('M-10,-6V4M-4,-6V4M8,-6V4M13,-6V4', 'wood2', 3) + P('M-18,-8q-6,-8 3,-12q0,-9 11,-7q7,-7 14,-1q9,-4 11,6q8,3 3,11q1,9 -10,9q-7,6 -14,1q-9,5 -13,-1q-8,0 -5,-6Z', 'cloud') + E(22, -20, 7, 9, 'stone') + C(24, -22, 1.4, 'dark'), flip);
        return sheep(90, 268, 1) + sheep(132, 284, .85) + sheep(302, 262, .8, true); })() +
      glow(212, 150, 74, 'light', .7) + person(208, 272, 1.45, { robe: 'robe2', arms: 'out', beard: true, sash: 'gold' }) +
      // the lamb across the shoulders
      g(208, 184, .95, L('M-30,0V16M-18,4V20M18,4V20M30,0V16', 'wood2', 4) + P('M-34,-2q-6,-12 6,-14q4,-10 16,-6q10,-8 20,-2q12,-6 18,4q12,-2 12,10q6,10 -6,12q-8,8 -18,2q-12,8 -22,0q-14,6 -20,-2q-10,0 -6,-4Z', 'cloud') + E(38, -12, 9, 10, 'stone') + C(41, -14, 1.6, 'dark')) +
      L('M262,274V168q0,-16 14,-12', 'wood2', 4) + tufts(6, 236, 130, 56, 26, 'leaf') + tufts(280, 248, 110, 46, 18, 'leaf', 67),

    // James 2:10; Isaiah 64:6 — our works cannot balance God's law.
    scales: () => sky() + glow(200, 60, 160) + rays(200, 66, 240, 16, .3) + P('M0,262H400V300H0Z', 'land2') +
      R(194, 62, 12, 196, 'wood') + R(201, 62, 5, 196, 'wood2') + P('M158,266C164,252 236,252 242,266Z', 'wood2') + C(200, 58, 10, 'gold') +
      g(200, 76, 1, `<g transform="rotate(13)">${R(-116, -5, 232, 10, 'gold') + C(-112, 0, 6, 'wood2') + C(112, 0, 6, 'wood2')}</g>`) +
      L('M91,50L60,118M91,50L122,118M309,102L278,196M309,102L340,196', 'wood2', 2) +
      // the light pan: coins, candles and a heap of rags
      P('M52,118H130C124,138 58,138 52,118Z', 'gold') + rep(5, i => E(68 + i * 12, 114 - (i % 2) * 5, 8, 5, 'stone')) + R(78, 92, 6, 20, 'cloud') + flame(81, 92, .2) + P('M94,116c2,-18 20,-22 26,-6q4,6 -4,8Z', 'robe') +
      // the heavy pan: the two tables of the law
      P('M270,196H348C342,216 276,216 270,196Z', 'gold') + g(309, 196, .92, P('M-30,0V-40a14,14 0 0 1 28,0V0Z', 'stone') + P('M2,0V-40a14,14 0 0 1 28,0V0Z', 'stone') + L('M-24,-36h16M-24,-28h16M-24,-20h16M-24,-12h16M8,-36h16M8,-28h16M8,-20h16M8,-12h16', 'rock2', 2)) +
      person(56, 284, .7, { robe: 'robe2', arms: 'pray' }),

    // Luke 23:32-43 — three crosses.
    golgotha: () => sky('night1', 'night2') + stars(12, 400, 80, 83) + glow(200, 104, 170) + rays(200, 112, 260, 18, .34) + cloud(70, 66, .9, .28) + cloud(330, 90, 1, .28) +
      P('M0,252C60,238 110,196 200,190C290,196 340,238 400,252V300H0Z', 'rock2') + P('M0,278C100,258 300,258 400,278V300H0Z', 'dark') +
      cross(106, 228, 112, 'wood2') + cross(294, 228, 112, 'wood2') + cross(200, 196, 148) +
      L('M178,90H222', 'gold', 3) + cracks(90, 228, 220, 40, 18, 'dark', 89) +
      person(150, 282, .52, { robe: 'robe', arms: 'pray', veil: 'robe2' }) + person(246, 284, .54, { robe: 'robe2', arms: 'up' }),

    // Luke 16:19-21 — the rich man's table and the beggar at his gate.
    lazarus: () => sky() + glow(96, 92, 110) + cloud(320, 60, .9, .7) +
      P('M0,210C120,200 300,214 400,204V300H0Z', 'sand') +
      R(20, 58, 170, 188, 'rock') + R(12, 48, 186, 14, 'rock2') + P('M44,246V128a52,52 0 0 1 104,0V246Z', 'night2') + glow(96, 150, 58, 'fire', .8) +
      L('M44,246V128a52,52 0 0 1 104,0V246', 'gold', 7) +
      person(92, 214, .82, { robe: 'robe', arms: 'hold', sash: 'gold', beard: true }) + R(56, 186, 92, 10, 'wood') + L('M64,196V240M140,196V240', 'wood2', 6) +
      E(76, 184, 11, 4, 'gold') + E(106, 184, 13, 4, 'gold') + E(132, 184, 9, 4, 'gold') + C(104, 178, 6, 'blood') + C(112, 179, 5, 'leaf') + P('M126,183l3,-18h7l3,18Z', 'gold') +
      R(190, 96, 14, 150, 'rock2') + R(184, 86, 26, 12, 'rock') + L('M210,110V244M226,120V244M242,132V244M206,142H246M206,212H246', 'wood2', 4) +
      g(286, 262, 1, E(6, 4, 46, 8, 'dark', ' opacity=".25"') + P('M-24,0C-26,-24 -14,-40 -2,-46C10,-48 18,-38 16,-24L40,-10C46,-4 42,0 36,0Z', 'rock2') + C(8, -54, 11, 'skin') + P('M-2,-56C-2,-72 22,-70 20,-52C16,-62 6,-64 2,-50Z', 'hair') + P('M2,-50C3,-38 17,-38 18,-50C14,-46 6,-46 2,-50Z', 'hair') + L('M4,-28Q-16,-20 -24,-34', 'wood2', 6) + C(-25, -35, 4, 'skin') + C(6, -22, 2.6, 'blood') + C(20, -10, 2.6, 'blood') + L('M30,0L48,-62', 'wood2', 3)) +
      [[232, 282, false], [356, 276, true]].map(([x, y, flip]) => g(x, y, .9, L('M-13,-10V4M-5,-10V4M9,-10V4M15,-10V4', 'wood2', 4) + P('M-20,-14C-18,-26 14,-26 18,-18L22,-28L34,-26L38,-19L28,-16C24,-6 -14,-4 -20,-14Z', 'wood') + L('M-20,-16q-10,-6 -8,-14', 'wood2', 3) + P('M23,-28L22,-38L30,-28Z', 'wood2') + C(31, -23, 1.4, 'dark'), flip)).join(''),

    // Revelation 20:12 — the books are opened.
    books: () => sky('night1', 'night2') + stars(36, 400, 300, 97) + glow(200, 84, 170) + rays(200, 90, 260, 20, .34) +
      P('M160,150V70c0,-38 80,-38 80,0V150Z', 'gold') + P('M172,146V76c0,-28 56,-28 56,0V146Z', 'light') + glow(200, 100, 62) + R(146, 138, 108, 12, 'gold') + R(130, 150, 140, 10, 'rock') + R(112, 160, 176, 10, 'rock2') +
      cloud(92, 150, .8, .85) + cloud(310, 148, .85, .85) +
      R(126, 232, 148, 14, 'wood') + L('M146,246L136,294M254,246L264,294', 'wood2', 9) +
      g(200, 214, 1, P('M0,-6C-26,-26 -68,-26 -90,-14V22C-68,12 -26,12 0,28C26,12 68,12 90,22V-14C68,-26 26,-26 0,-6Z', 'wood') + P('M0,-12C-24,-30 -60,-30 -82,-20V14C-60,6 -24,6 0,20C24,6 60,6 82,14V-20C60,-30 24,-30 0,-12Z', 'cloud') + L('M0,-12V20', 'wood2', 2) + L('M-70,-16q26,-8 56,4M-70,-6q26,-8 56,4M-70,4q26,-8 56,4M14,-12q26,-12 56,-4M14,-2q26,-12 56,-4M14,8q26,-12 56,-4', 'rock2', 2)),

    // Acts 8:36-38 — the eunuch is baptized; his chariot waits.
    jordan: () => sky() + glow(188, 52, 110) + rays(188, 56, 190, 14, .24) + cloud(92, 54, .8, .7) + cloud(312, 46, .9, .75) +
      P('M0,150C60,118 120,146 190,134C260,120 330,138 400,118V220H0Z', 'far') + P('M0,176C80,160 160,184 240,170C310,160 370,172 400,166V240H0Z', 'land') +
      // chariot and horse on the bank
      g(304, 186, .95, `<circle cx="-8" cy="0" r="22" fill="none" class="s-wood2" stroke-width="5"/>` + L('M-30,0H14M-8,-22V22M-24,-16L8,16M8,-16L-24,16', 'wood2', 2.4) + P('M-34,-12V-40H18L12,-12Z', 'gold') + L('M14,-20L52,-24', 'wood2', 3) + P('M42,-30C44,-42 66,-42 72,-38L80,-60L92,-58L98,-46L88,-44L84,-30C80,-18 48,-18 42,-30Z', 'wood') + L('M50,-22V2M60,-22V2M74,-24V2M82,-26V0', 'wood2', 4) + L('M76,-54Q70,-46 70,-38M42,-32q-10,6 -8,18', 'wood2', 4)) +
      (() => { const [id, def] = gradient('water', 'water2'); return `<defs>${def}</defs><path d="M0,208q30,-10 60,0t60,0t60,0t60,0t60,0t60,0t40,0V300H0Z" fill="url(#${id})"/>`; })() +
      glow(186, 166, 70, 'light', .6) + person(206, 250, 1.2, { robe: 'cloud', arms: 'out', beard: true, sash: 'robe2', flip: true }) +
      g(150, 252, 1, `<g transform="rotate(-38 0 -30)">${person(0, 0, 1, { robe: 'robe', arms: 'pray', beard: true })}</g>`) +
      P('M0,232q20,-9 40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0V300H0Z', 'water', ' opacity=".9"') + L('M96,240q24,-10 48,0M160,252q28,-10 56,0M126,268q24,-9 48,0M236,262q24,-9 48,0M34,276q24,-9 48,0M300,246q24,-9 48,0', 'cloud', 2.4) +
      [[30, 236], [46, 240], [370, 238], [356, 244]].map(([x, y], i) => L(`M${x},${y}q${i % 2 ? 6 : -6},-30 2,-54`, 'leaf', 3) + E(x + 2, y - 56, 3, 9, 'wood2')).join(''),

    // Acts 1:9-11 — this same Jesus shall so come.
    coming: () => sky('night1', 'night2') + stars(28, 400, 120, 101) + glow(200, 100, 190) + rays(200, 104, 300, 22, .42) +
      [[84, 62, 1.15], [320, 56, 1.2], [112, 122, 1.05], [292, 124, 1.1], [46, 108, .9], [356, 112, .95], [166, 158, 1], [238, 160, .95]].map(([x, y, s]) => cloud(x, y, s, .92)).join('') +
      glow(200, 92, 76) + person(200, 142, 1, { robe: 'cloud', arms: 'out', beard: true, sash: 'gold' }) + cloud(200, 148, .9, 1) +
      P('M0,262C70,246 130,226 200,224C270,226 330,246 400,262V300H0Z', 'land2') + P('M0,284C110,268 290,268 400,284V300H0Z', 'dark') +
      person(140, 268, .58, { robe: 'robe', arms: 'up' }) + person(176, 258, .52, { robe: 'robe2', arms: 'pray', veil: 'robe' }) + person(228, 258, .55, { robe: 'blood', arms: 'up' }) + person(262, 270, .58, { robe: 'robe2', arms: 'out' }),

    // 2 Corinthians 6:2; Proverbs 27:1 — the sand is running; come today.
    sunrise: () => sky() + glow(200, 196, 190) + C(200, 204, 54, 'light') + rays(200, 204, 290, 20, .34) + cloud(78, 74, .9, .7) + cloud(322, 60, .85, .65) +
      P('M0,210C60,184 116,204 170,212C230,196 320,180 400,204V300H0Z', 'far') + P('M0,236C90,216 170,246 260,232C320,224 370,230 400,226V300H0Z', 'land') + P('M0,268C100,252 230,278 400,260V300H0Z', 'land2') +
      E(200, 262, 66, 9, 'dark', ' opacity=".3"') + R(140, 248, 120, 14, 'wood') + R(140, 62, 120, 14, 'wood') + L('M148,76V248M252,76V248', 'wood2', 7) +
      P('M158,76H242C242,118 208,142 204,162C208,182 242,206 242,248H158C158,206 192,182 196,162C192,142 158,118 158,76Z', 'cloud', ' opacity=".8"') +
      P('M178,122H222C214,138 204,146 202,158H198C196,146 186,138 178,122Z', 'gold') + L('M200,162V226', 'gold', 2.4) + P('M164,248C172,220 190,208 200,208C210,208 228,220 236,248Z', 'gold') +
      tufts(6, 244, 110, 48, 20, 'leaf') + tufts(290, 236, 104, 56, 20, 'leaf', 103),
  };

  // ---- small round pictures, 100 x 100 ----
  const MARKS = {
    sin: () => g(50, 58, 1, P('M-27,22V-20a13,13 0 0 1 26,0V22Z', 'stone') + P('M3,22V-20a13,13 0 0 1 26,0V22Z', 'stone', ' transform="rotate(7 3 22)"') +
      L('M-21,-16h15M-21,-9h15M-21,-2h15M-21,5h15M-21,12h15', 'rock2', 2) + L('M10,-16h14M10,-9h14M10,-2h14', 'rock2', 2) + L('M-6,-33L-14,-12L-5,-4L-17,22M22,-30L12,-8L22,4L14,26', 'blood', 3)),
    death: () => P('M0,68C28,58 70,60 100,66V100H0Z', 'land2') + L('M72,72C74,52 70,40 74,26M73,46C82,38 86,36 88,26M72,40C64,32 62,28 62,20M74,30C78,24 78,20 77,15', 'wood2', 4) +
      P('M22,76V46a14,14 0 0 1 28,0V76Z', 'stone') + P('M40,33q10,3 10,13V76H42Z', 'rock2') + L('M36,42V62M29,49H43', 'rock2', 3) + P('M14,80C26,72 50,73 60,80Z', 'wood'),
    judgment: () => glow(50, 36, 44) + rays(50, 36, 46, 12, .4) + P('M32,70V28c0,-20 36,-20 36,0V70Z', 'gold') + P('M38,66V32c0,-14 24,-14 24,0V66Z', 'light') + R(24, 70, 52, 8, 'gold') + R(16, 78, 68, 6, 'rock') +
      g(50, 74, .42, P('M0,-4C-20,-18 -48,-18 -62,-10V34C-48,26 -20,26 0,38C20,26 48,26 62,34V-10C48,-18 20,-18 0,-4Z', 'wood') + P('M0,-8C-18,-20 -42,-20 -56,-14V26C-42,20 -18,20 0,32C18,20 42,20 56,26V-14C42,-20 18,-20 0,-8Z', 'cloud') + L('M0,-8V32M-46,-4q18,-6 36,2M-46,10q18,-6 36,2M10,-2q18,-8 36,-2M10,12q18,-8 36,-2', 'rock2', 3)),
    hell: () => P('M0,0H100V100H0Z', 'night1', ' data-nl="1"') + glow(50, 72, 52, 'fire') + P('M0,100V44L16,50L22,66L30,72L28,100Z', 'rock2') + P('M100,100V40L86,48L80,64L70,74L74,100Z', 'rock2') +
      flame(36, 92, .8) + flame(64, 94, .72) + flame(50, 90, 1.15) + flame(24, 98, .5) + flame(78, 98, .5),
    heaven: () => rays(50, 52, 58, 14, .45) + city(48, 68, .92) + cloud(28, 76, .5, 1) + cloud(72, 78, .55, 1) + cloud(50, 84, .6, 1),
    holy: () => glow(50, 26, 46) + rays(50, 26, 62, 14, .4) + P('M2,86L40,36L50,44L60,32L98,86Z', 'rock2') + P('M60,32L98,86H70L52,44Z', 'dark', ' opacity=".28"') + cloud(36, 40, .42) + cloud(68, 36, .46) + P('M0,86H100V100H0Z', 'land2'),
    faith: () => glow(50, 34, 40) + rays(50, 34, 50, 12, .34) + cross(50, 58, 46) +
      [false, true].map(flip => g(flip ? 72 : 28, 92, 1, P('M-14,8L-6,-12C-4,-18 -2,-28 2,-32C6,-36 8,-32 7,-27L5,-18L14,-28C17,-31 21,-27 18,-23L9,-12L6,8Z', 'skin') + P('M-18,12L-14,0L8,4L6,12Z', 'robe'), flip)).join(''),
    cross: () => glow(50, 40, 46) + rays(50, 40, 52, 14, .3) + P('M4,84C28,66 72,66 96,84V100H4Z', 'land2') + cross(50, 78, 66),
    tomb: () => glow(40, 56, 46) + rays(40, 56, 56, 12, .3) + P('M0,84H100V100H0Z', 'land2') + tomb(44, 84, .5),
    keep: () => glow(50, 46, 46) + P('M6,84C16,66 30,72 42,76L68,72C78,68 88,58 96,56C100,62 86,82 70,90L36,92C24,92 14,90 6,84Z', 'skin') + L('M44,76C54,82 64,80 70,73', 'rock2', 1.6) +
      g(50, 68, .62, rep(4, i => R([-24, -13, 12, 23][i], -12, 6, 16, 'rock2')) + P('M-34,-22q-8,-10 2,-16q0,-12 14,-10q8,-9 18,-2q10,-7 18,2q13,-1 12,11q9,7 0,16q0,12 -13,11q-8,7 -18,1q-10,6 -18,0q-14,3 -15,-12Z', 'cloud') + P('M20,-50c10,-6 22,0 22,10c4,4 2,12 -6,12c-8,4 -18,-4 -16,-22Z', 'stone') + C(33, -42, 2, 'dark') + P('M22,-49l-12,2l8,7Z', 'stone')),
    water: () => glow(50, 16, 34) + person(42, 82, .62, { robe: 'robe', arms: 'out' }) + person(66, 84, .5, { robe: 'robe2', arms: 'pray' }) +
      P('M0,60q12,-7 25,0t25,0t25,0t25,0V100H0Z', 'water', ' opacity=".86"') + L('M4,70q11,-6 22,0t22,0M46,82q11,-6 22,0t22,0M10,90q11,-6 22,0', 'cloud', 2),
    call: () => glow(62, 16, 56) + rays(62, 14, 80, 16, .34) + P('M0,82C30,74 70,78 100,74V100H0Z', 'land2') +
      P('M24,84C22,72 28,66 34,58C36,48 44,44 50,48C56,52 54,60 52,66L58,74C62,78 62,84 56,84Z', 'robe2') + C(50, 39, 8, 'skin') + P('M41,40C40,28 58,26 59,37C55,33 46,33 44,45Z', 'hair') + L('M48,58Q58,54 62,42', 'robe2', 6) + C(63, 40, 3.4, 'skin'),
  };

  const frame = (viewBox, inner, cls, fit = 'xMidYMid slice') => `<svg class="art ${cls}" viewBox="${viewBox}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${inner}</svg>`;
  // A picture for a whole panel or band. Small drawings used this way are set on the same sky.
  function scene(key) {
    if (SCENES[key]) return frame('0 0 400 300', SCENES[key](), `scene a-${key}`);
    return MARKS[key] ? frame('0 0 400 300', sky() + `<g transform="translate(50 0) scale(3)">${MARKS[key]()}</g>`, `scene a-${key}`) : '';
  }
  // A small round picture beside one point.
  function mark(key) {
    const draw = MARKS[key];
    if (!draw) return SCENES[key] ? frame('50 0 300 300', SCENES[key](), `mark a-${key}`) : '';
    const clip = `pc§${++serial}`;
    return frame('0 0 100 100', `<defs><clipPath id="${clip}"><circle cx="50" cy="50" r="48"/></clipPath></defs><g clip-path="url(#${clip})">${sky('sky1', 'sky2', 100, 100)}${draw()}</g><circle cx="50" cy="50" r="48" fill="none" class="s-gold rim" stroke-width="3"/>`, `mark a-${key}`);
  }
  // Where the subject of each cover scene is, and the narrowest shape (width over height) that still shows it.
  const FOCUS = { way: [210, 150, 1.07], passover: [200, 135, .75], road: [210, 165, .8], tomb: [205, 165, 1.1], gift: [200, 135, .72], ways: [180, 160, 1.1], light: [180, 170, .9],
    door: [195, 178, .8], anchor: [200, 170, .75], thorns: [200, 188, .8], publican: [192, 185, .95], stars: [196, 150, 1], nicodemus: [200, 168, .9], destiny: [200, 122, .85],
    mercyseat: [200, 165, .9], fold: [210, 190, .85], scales: [200, 145, 1.05], golgotha: [200, 122, .95], lazarus: [186, 176, 1.2], books: [200, 170, .85], jordan: [200, 190, .95],
    coming: [200, 105, .85], sunrise: [200, 150, .7] };
  const narrowest = key => FOCUS[key]?.[2] ?? 1;
  // The widest shape that still shows the subject. Scenes not listed bear any width.
  const BANNER = new Set(['gift', 'door', 'anchor', 'thorns', 'publican', 'stars', 'nicodemus', 'destiny', 'mercyseat', 'fold', 'scales', 'golgotha', 'lazarus', 'books', 'jordan', 'coming', 'sunrise']);
  const widest = key => BANNER.has(key) ? 2.6 : Infinity;
  // The part of a 400 x 300 scene to show in a box of the given shape, kept on the subject.
  function viewBox(key, ratio) {
    const [x, y] = FOCUS[key] || [200, 150];
    const w = ratio >= 4 / 3 ? 400 : 300 * ratio, h = ratio >= 4 / 3 ? 400 / ratio : 300;
    const at = (c, size, full) => n(Math.min(Math.max(c - size / 2, 0), full - size));
    return `${at(x, w, 400)} ${at(y, h, 300)} ${n(w)} ${n(h)}`;
  }
  const has = key => Boolean(SCENES[key] || MARKS[key]);
  const keys = () => [...new Set([...Object.keys(SCENES), ...Object.keys(MARKS)])];
  // Give every copy of a drawing its own gradient names; a shared name breaks when the first copy is hidden.
  let copies = 0;
  const own = html => { const k = ++copies; return html.replaceAll('§', `${k}-`); };

  return Object.freeze({ scene, mark, has, keys, own, viewBox, narrowest, widest });
})();
