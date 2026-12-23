// Original line art for the teaching drawings in js/visuals.js. Canvas 960×540; drawing area y 70–482.
// Shapes are teaching pictures, not reconstructions. Where Scripture gives no shape, a plain shape is used.
const FOTVisualArt = (() => {
  const G = 'var(--gold)', I = 'var(--ink)', P = 'var(--p2)', M = 'var(--mut)';
  const WOOD = '#8a5a34', BRONZE = '#b5793a', GOLD = '#d9b24c', CLOTH = '#4d87a0', LINEN = '#f1e8d0', WATER = '#4d87a0';
  const shape = (d, fill, stroke = I, sw = 1.5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const box = (x, y, w, h, fill, stroke = I) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const at = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

  // ---------- tabernacle furniture, drawn standing on the point (0,0) ----------
  const F = {
    gate: box(-44, -92, 8, 92, WOOD) + box(36, -92, 8, 92, WOOD) + box(-36, -86, 72, 74, CLOTH) + shape('M-36,-86Q0,-62 36,-86', 'none', G, 3),
    altar: box(-34, -46, 68, 46, BRONZE) + shape('M-34,-46l-8,-18l18,10Z M34,-46l8,-18l-18,10Z', BRONZE) + shape('M-20,-48q4,-20 10,-8q4,-26 12,-2q8,-18 16,10Z', '#e88a35', 'none'),
    laver: shape('M-38,-52Q0,-20 38,-52Z', BRONZE) + `<ellipse cx="0" cy="-52" rx="38" ry="9" fill="${WATER}" stroke="${I}"/>` + box(-6, -38, 12, 30, BRONZE) + box(-22, -8, 44, 8, BRONZE),
    table: box(-40, -44, 80, 10, GOLD) + box(-34, -34, 7, 34, GOLD) + box(27, -34, 7, 34, GOLD) + [-26, -13, 0, 13, 26].map(x => `<ellipse cx="${x}" cy="-50" rx="8" ry="5" fill="#c99a5b" stroke="${I}"/>`).join('') + [-20, -7, 7, 20].map(x => `<ellipse cx="${x}" cy="-59" rx="8" ry="5" fill="#c99a5b" stroke="${I}"/>`).join(''),
    lampstand: shape('M0,0V-70M-36,-70C-36,-30 36,-30 36,-70M-24,-70C-24,-42 24,-42 24,-70M-12,-70C-12,-54 12,-54 12,-70', 'none', GOLD, 5) + box(-18, -6, 36, 6, GOLD) + [-36, -24, -12, 0, 12, 24, 36].map(x => shape(`M${x},-74c-7,-6 -3,-14 0,-18c3,4 7,12 0,18Z`, '#e88a35', 'none')).join(''),
    incense: box(-18, -54, 36, 54, GOLD) + box(-23, -62, 46, 9, GOLD) + shape('M-6,-66c-14,-14 14,-18 0,-34M8,-66c-14,-14 14,-18 0,-28', 'none', M, 2.5),
    veil: box(-50, -104, 100, 6, GOLD) + box(-46, -98, 92, 96, '#6e4a7e') + shape('M-23,-98V-2M0,-98V-2M23,-98V-2', 'none', '#b5483c', 2),
    ark: box(-42, -40, 84, 40, GOLD) + box(-47, -49, 94, 10, '#f4dd94') + shape('M-40,-49c-2,-30 14,-40 38,-26c-18,0 -26,8 -24,26ZM40,-49c2,-30 -14,-40 -38,-26c18,0 26,8 24,26Z', GOLD) + shape('M-52,-12H52', 'none', WOOD, 5),
  };
  const item = (k, x, y, s = 1) => at(x, y, F[k], s);

  // ---------- heavenly beings: only what each passage states ----------
  // A feathered wing from (x, y), pointing at the angle in degrees (0 is right, -90 is up).
  const wing = (x, y, angle, len, fill = LINEN) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${len / 100})">${shape('M0,0C20,-22 70,-24 100,-6C90,-4 86,0 92,4C80,4 74,8 78,13C64,11 58,15 60,20C40,22 12,14 0,0Z', fill)}${shape('M6,1C34,-6 64,-8 88,-4M10,7C30,6 52,5 72,9', 'none', '#9c875a', 1.5)}</g>`;
  const eyes = spots => spots.map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="4.6" ry="2.8" fill="#fffdf4" stroke="#2a2f1d" stroke-width=".8"/><circle r="1.5" fill="#2a2f1d"/></g>`).join('');
  const dot = (x, y, r = 1.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2f1d"/>`;
  const HEAD = {
    man: `<circle r="14" fill="#c99a6f" stroke="#2a2f1d"/>${shape('M-14,-3C-14,-20 14,-20 14,-3C6,-12 -6,-12 -14,-3Z', WOOD, 'none')}${dot(-5, 0)}${dot(5, 0)}${shape('M-5,7Q0,10 5,7', 'none', '#2a2f1d')}`,
    lion: `<circle r="17" fill="#8a5a34" stroke="#2a2f1d"/><circle r="11" fill="#dcb166"/>${dot(-4, -2)}${dot(4, -2)}${shape('M-3,3H3L0,6Z M0,6V9', '#2a2f1d', '#2a2f1d')}`,
    ox: `${shape('M-11,-8C-22,-10 -22,-20 -18,-22C-16,-15 -10,-14 -6,-13Z M11,-8C22,-10 22,-20 18,-22C16,-15 10,-14 6,-13Z', LINEN)}${shape('M-12,-10Q0,-17 12,-10L9,10Q0,17 -9,10Z', '#a9713f')}<ellipse cy="8" rx="8" ry="6" fill="#dcb166" stroke="#2a2f1d"/>${dot(-6, -3)}${dot(6, -3)}${dot(-3, 8, 1.3)}${dot(3, 8, 1.3)}`,
    eagle: `<circle r="13" fill="#f1e8d0" stroke="#2a2f1d"/>${shape('M2,0L19,3C18,10 13,12 12,8L2,7Z', GOLD)}${dot(2, -4, 2.2)}`
  };
  const face = (k, x, y, s = 1) => at(x, y, HEAD[k], s);
  const glowDisc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="#fff3c4" opacity=".35"/>`;

  // Isaiah 6:2. Face and feet are covered, so neither is drawn.
  const seraph = (x, y) => glowDisc(x, y, 96) + `<ellipse cx="${x}" cy="${y}" rx="19" ry="48" fill="#e88a35" stroke="#2a2f1d"/>` +
    wing(x - 14, y - 8, 196, 108, GOLD) + wing(x + 14, y - 8, -16, 108, GOLD) +
    wing(x - 16, y - 20, -54, 62) + wing(x + 16, y - 20, -126, 62) +
    wing(x - 16, y + 24, 56, 66) + wing(x + 16, y + 24, 124, 66);

  // A wheel within a wheel, its rings full of eyes (Ezekiel 1:16-18).
  const wheel = (x, y) => [34, 24].map(r => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${BRONZE}" stroke-width="7"/>`).join('') +
    shape(`M${x - 24},${y}H${x + 24}M${x},${y - 24}V${y + 24}`, 'none', BRONZE, 4) + eyes([0, 45, 90, 135, 180, 225, 270, 315].map(a => [Math.round(x + 34 * Math.cos(a * Math.PI / 180)), Math.round(y + 34 * Math.sin(a * Math.PI / 180))]));

  // Ezekiel 1:5-11: one being with four faces and four wings; two stretched upward, two covering the body; feet like a calf's.
  const cherub = (x, y) => glowDisc(x, y, 96) +
    wing(x - 14, y - 14, -128, 92, GOLD) + wing(x + 14, y - 14, -52, 92, GOLD) +
    shape(`M${x - 18},${y - 26}H${x + 18}L${x + 14},${y + 52}H${x - 14}Z`, '#c99a6f') +
    shape(`M${x - 9},${y + 52}V${y + 80}M${x + 9},${y + 52}V${y + 80}`, 'none', '#c99a6f', 8) + shape(`M${x - 15},${y + 80}h12l-2,9h-8Z M${x + 3},${y + 80}h12l-2,9h-8Z`, BRONZE) +
    wing(x - 16, y - 16, 68, 78) + wing(x + 16, y - 16, 112, 78) +
    face('eagle', x, y - 70) + face('man', x, y - 40, 1.15) + face('lion', x - 33, y - 40) + face('ox', x + 33, y - 40);

  // Revelation 4:6-8: each of the four has one likeness, six wings, and is full of eyes.
  const creature = (kind, x, y) => [[-150, 46], [-30, 46], [180, 52], [0, 52], [140, 44], [40, 44]].map(([a, l]) => wing(x + (Math.cos(a * Math.PI / 180) < 0 ? -9 : 9), y + 2, a, l)).join('') +
    `<ellipse cx="${x}" cy="${y + 8}" rx="13" ry="25" fill="#dcb166" stroke="#2a2f1d"/>` + face(kind, x, y - 25) +
    eyes([[x - 4, y + 2], [x + 5, y + 14], [x - 5, y + 24], [x - 36, y + 3], [x + 36, y + 3], [x - 30, y - 19], [x + 30, y - 19], [x - 30, y + 28], [x + 30, y + 28]]);

  const art = {
    heavenly(v, h) {
      const X = [24, 336, 648], W = 288;
      const named = (x, y, label) => h.text(x, y, label, 13, { bold: true });
      let out = X.map((x, i) => h.rect(x, 74, W, 408) + h.block(x, 314, W, 166, { title: v.items[i][0], body: v.items[i][1], ref: v.items[i][2], size: 18 })).join('');
      // Seraphim
      out += seraph(168, 188) + h.text(168, 298, '“Holy, holy, holy”', 19, { bold: true, italic: true, fill: 'var(--gold)' });
      // Cherubim as Ezekiel saw them, with a wheel
      out += cherub(452, 190) + wheel(580, 256) + named(452, 298, 'man (front), lion, ox, eagle') + named(580, 308, 'wheel');
      // Four separate living creatures before the throne
      out += glowDisc(792, 182, 44) + shape('M778,196V160q14,-16 28,0V196ZM770,196h44v10h-44Z', GOLD) +
        [['lion', 718, 122, 'like a lion'], ['ox', 866, 122, 'like a calf'], ['man', 718, 244, 'face as a man'], ['eagle', 866, 244, 'flying eagle']].map(([k, x, y, label]) => creature(k, x, y) + named(x, y + 56, label)).join('') +
        h.text(792, 219, 'throne', 12, { bold: true });
      return out;
    },
    rightly(v, h) {
      const [book, ...groups] = v.items.slice(0, 4), foot = v.items.slice(4);
      let out = at(480, 126, shape('M0,-26C-30,-44 -74,-44 -100,-34V30C-74,20 -30,20 0,38C30,20 74,20 100,30V-34C74,-44 30,-44 0,-26Z', LINEN) + shape('M0,-26V38', 'none', '#2a2f1d', 2) + [-20, -8, 4].map(y => shape(`M-82,${y}q30,-10 62,4M82,${y}q-30,-10 -62,4`, 'none', '#8b8169', 2)).join(''));
      out += h.block(40, 82, 320, 90, { title: book[0], body: book[1], ref: book[2], size: 18 }) + h.block(600, 82, 320, 90, { title: 'Ask of every passage', body: 'Who speaks? To whom? When? What remains for us?', ref: '2 Timothy 3:16-17', size: 18 });
      groups.forEach(([title, body, ref], i) => {
        const x = 40 + i * 305;
        out += h.arrow(480, 168, x + 135, 214) + h.rect(x, 216, 270, 168) + h.block(x, 216, 270, 168, { title, body, ref });
      });
      foot.forEach(([title, body, ref]) => { out += h.rect(40, 398, 880, 82, { fill: P }) + h.block(40, 398, 880, 82, { title, body, ref }); });
      return out;
    },
    eden(v, h) {
      const river = d => shape(d, 'none', WATER, 12);
      let out = `<ellipse cx="480" cy="276" rx="270" ry="165" fill="#5f7b45" stroke="${G}" stroke-width="3"/>` +
        river('M930,276H560C520,276 500,276 480,276') + river('M480,276C400,250 330,170 130,110') + river('M480,276C390,250 300,250 90,230') + river('M480,276C390,310 300,330 90,340') + river('M480,276C420,330 330,420 150,460');
      const tree = (x, y, fruit) => at(x, y, box(-7, -30, 14, 30, WOOD) + `<circle cx="0" cy="-58" r="38" fill="#3f6b35" stroke="${I}"/>` + [[-16, -66], [14, -52], [4, -74], [-6, -46]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="${fruit}"/>`).join(''));
      out += tree(430, 250, GOLD) + tree(560, 370, '#6e4a7e') + shape('M746,240c34,6 34,60 0,66', 'none', '#e88a35', 6) + shape('M762,226v96M752,238h20', 'none', '#f4dd94', 5);
      const tag = (x, y, [title, ref], w = 226) => h.rect(x, y, w, 66) + h.block(x, y, w, 66, { title, ref, size: 16 });
      const spot = [[18, 76], [18, 176], [18, 288], [18, 406], [262, 252], [620, 396], [716, 150], [367, 76]];
      return out + v.items.map((q, i) => tag(...spot[i], q)).join('');
    },
    ark(v, h) {
      const x = 90, y = 150, w = 600, deck = 76;
      let out = shape(`M${x},${y}L${x + w / 2},${y - 34}L${x + w},${y}Z`, WOOD) + box(x, y, w, deck * 3, '#a9713f') + [1, 2].map(n => shape(`M${x},${y + n * deck}H${x + w}`, 'none', '#3d2716', 6)).join('') +
        box(x + 30, y + 2, 540, 14, '#1b2233') + box(x + 440, y + 2 * deck + 14, 70, 62, '#3d2716', G) + shape(`M40,${y + 3 * deck + 14}q30,-16 60,0t60,0t60,0t60,0t60,0t60,0t60,0t60,0t60,0t60,0t60,0`, 'none', WATER, 6);
      for (let i = 0; i < 3; i++) out += h.text(x + 200, y + i * deck + 48, ['Third story', 'Second story', 'Lower story'][i], 18, { bold: true, fill: '#fff8e6' });
      out += h.path(`M${x},${y + 3 * deck + 36}H${x + w}`, { sw: 2 }) + h.text(x + w / 2, y + 3 * deck + 58, 'Length 300 cubits · breadth 50 · height 30', 17, { bold: true });
      return out + v.items.map(([title, body, ref], i) => h.rect(716, 76 + i * 101, 220, 96) + h.block(716, 76 + i * 101, 220, 96, { title, body, ref, size: 16 })).join('');
    },
    // Furniture in the order a priest came to it, from the gate inward.
    tabernacle(v, h) {
      const keys = ['gate', 'altar', 'laver', 'table', 'lampstand', 'incense', 'veil', 'ark'], x = i => 71 + i * 117;
      const zone = (a, b, name) => h.rect(x(a) - 55, 84, x(b) - x(a) + 110, 190, { dash: true }) + h.text((x(a) + x(b)) / 2, 112, name, 18, { bold: true, fill: G });
      let out = zone(0, 2, 'Outer Court') + zone(3, 5, 'Holy Place') + zone(6, 7, 'Most Holy');
      out += keys.map((k, i) => item(k, x(i), 256)).join('') + h.arrow(40, 290, 920, 290);
      return out + v.items.map(([title, body, ref], i) => h.circle(x(i), 290, 13) + h.text(x(i), 295, i + 1, 14, { bold: true }) + h.rect(x(i) - 56, 312, 112, 168) + h.block(x(i) - 56, 312, 112, 168, { title, body, ref, size: 16 })).join('');
    },
    // One to three pieces of furniture, large, each with its own words.
    furniture(v, h) {
      const keys = v.keys.split(' '), w = 912 / keys.length;
      return keys.map((k, i) => {
        const x = 24 + i * w, [title, body, ref] = v.items[i];
        return h.rect(x + 6, 80, w - 12, 400) + item(k, x + w / 2, 290, 1.75) + h.block(x + 6, 300, w - 12, 176, { title, body, ref });
      }).join('');
    },
    armor(v, h) {
      const figure = shape('M448,200h64l10,110h-84Z', CLOTH) + shape('M452,310l-8,130M508,310l8,130', 'none', '#c99a6f', 18) + shape('M450,212l-40,70M510,212l44,60', 'none', '#c99a6f', 16) +
        `<circle cx="480" cy="168" r="30" fill="#c99a6f" stroke="${I}"/>` +
        shape('M448,164c0,-52 64,-52 64,0l-10,-8h-44Z M480,116v18', '#c6cbce') + shape('M446,200h68l-6,78h-56Z', '#c6cbce') + box(444, 280, 72, 14, WOOD) +
        shape('M434,438h24v16h-34Z M502,438h24l10,16h-34Z', WOOD) + shape('M368,226h66v76c-6,30 -22,44 -33,50c-11,-6 -27,-20 -33,-50Z', BRONZE) + shape('M401,240v92M380,264h42', 'none', '#f4dd94', 5) +
        shape('M556,276l6,-150l8,-12l8,12l-8,150Z', '#c6cbce') + box(542, 272, 40, 7, GOLD) + box(557, 279, 10, 24, WOOD);
      const spot = [[34, 76, 444, 287], [34, 176, 456, 240], [34, 376, 440, 446], [34, 276, 380, 270], [666, 80, 505, 150], [666, 200, 570, 150], [666, 330, 500, 260]];
      return figure + v.items.map(([title, body, ref], i) => {
        const [x, y, tx, ty] = spot[i];
        return h.path(`M${x < 400 ? x + 260 : x},${y + 45}L${tx},${ty}`, { sw: 1.5, dash: true }) + h.rect(x, y, 260, 92) + h.block(x, y, 260, 92, { title, body, ref, size: 17 });
      }).join('');
    },
    instruments(v, h) {
      const draw = [
        shape('M-30,30V-34C10,-40 34,-10 30,30Z', 'none', GOLD, 7) + shape('M-18,-30V28M-6,-30V28M6,-24V28M18,-12V28', 'none', I, 1.5),
        shape('M-28,32L-16,-30H16L28,32Z', WOOD) + shape('M-12,-24L-20,28M-4,-26L-7,28M4,-26L7,28M12,-24L20,28', 'none', LINEN, 1.5),
        shape('M-44,4L14,-2C30,-6 38,-14 46,-22V30C38,22 30,14 14,10L-44,8Z', GOLD),
        `<ellipse cx="0" cy="0" rx="34" ry="30" fill="${LINEN}" stroke="${WOOD}" stroke-width="7"/>` + [[-34, 0], [34, 0], [0, -30], [0, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${GOLD}" stroke="${I}"/>`).join(''),
        `<circle cx="-16" cy="6" r="24" fill="${GOLD}" stroke="${I}"/><circle cx="18" cy="-6" r="24" fill="${GOLD}" stroke="${I}"/><circle cx="-16" cy="6" r="6" fill="${BRONZE}"/><circle cx="18" cy="-6" r="6" fill="${BRONZE}"/>`,
        shape('M-40,18L36,-26l8,12l-76,44Z', WOOD) + [0, 1, 2, 3].map(i => `<circle cx="${-22 + i * 15}" cy="${14 - i * 9}" r="3" fill="${I}"/>`).join(''),
      ];
      return v.items.map(([title, body, ref], i) => {
        const x = 24 + (i % 3) * 304, y = 76 + Math.floor(i / 3) * 204;
        return h.rect(x + 4, y, 296, 196) + at(x + 152, y + 52, draw[i]) + h.block(x + 4, y + 96, 296, 98, { title, body, ref });
      }).join('');
    },
    baptism(v, h) {
      const person = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${shape('M-18,0L-12,-66h24L18,0Z', LINEN) + `<circle cx="0" cy="-82" r="16" fill="#c99a6f" stroke="${I}"/>`}</g>`;
      const water = x => `<path d="M${x},262q35,-14 70,0t70,0t70,0t70,0V330H${x}Z" fill="${WATER}" opacity=".78"/>`;
      return v.items.slice(0, 3).map(([title, body, ref], i) => {
        const x = 34 + i * 307;
        return h.rect(x, 80, 280, 400) + person(i === 1 ? x + 190 : x + 140, i === 1 ? 300 : i ? 282 : 300, i === 1 ? -82 : 0) + water(x) + h.block(x, 340, 280, 136, { title, body, ref }) + (i < 2 ? h.arrow(x + 282, 220, x + 305, 220) : '');
      }).join('');
    },
    bodysoul(v, h) {
      const ring = (rad, fill) => `<circle cx="300" cy="276" r="${rad}" fill="${fill}" stroke="${G}" stroke-width="2.5"/>`;
      let out = ring(196, P) + ring(136, 'var(--panel)') + ring(72, 'var(--bg)');
      out += h.text(300, 110, v.items[0][0], 21, { bold: true }) + h.text(300, 172, v.items[1][0], 21, { bold: true }) + h.text(300, 282, v.items[2][0], 21, { bold: true });
      return out + v.items.map(([title, body, ref], i) => h.rect(540, 80 + i * 134, 396, 124) + h.block(540, 80 + i * 134, 396, 124, { title, body, ref })).join('');
    },
  };
  return art;
})();
