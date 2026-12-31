// Original line art of the heavenly beings (drawing 78), used by js/drawing-pics.js. Drawing area y 70–482.
// Shapes are teaching pictures, not reconstructions. Where Scripture gives no shape, a plain shape is used.
const FOTVisualArt = (() => {
  const G = 'var(--gold)', I = 'var(--ink)', P = 'var(--p2)', M = 'var(--mut)';
  const WOOD = '#8a5a34', BRONZE = '#b5793a', GOLD = '#d9b24c', CLOTH = '#4d87a0', LINEN = '#f1e8d0', WATER = '#4d87a0';
  const shape = (d, fill, stroke = I, sw = 1.5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const box = (x, y, w, h, fill, stroke = I) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const at = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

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
      let out = X.map((x, i) => h.rect(x, 74, W, 408) + h.block(x, 316, W, 166, { title: v.items[i][0], body: v.items[i][1], ref: v.items[i][2], size: 18 })).join('');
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
  };
  return Object.freeze(art);
})();
