// A small QR code maker (byte mode, error correction M, versions 1-10: up to 213 bytes), so a church website or
// message can be printed on a tract without the internet. tests/print-studio-browser.mjs reads the codes back.
const PrintQR = (() => {
  // Per version: error correction codewords per block, then the data codewords of each block.
  const BLOCKS = [[10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]], [18, [31, 31, 31, 31]],
    [22, [38, 38, 39, 39]], [22, [36, 36, 36, 37, 37]], [26, [43, 43, 43, 43, 44]]];
  const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
  const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
  function ecc(data, count) {
    let poly = [1];
    for (let i = 0; i < count; i++) { const next = Array(poly.length + 1).fill(0); poly.forEach((v, j) => { next[j] ^= v; next[j + 1] ^= mul(v, EXP[i]); }); poly = next; }
    const rest = Array(count).fill(0);
    for (const byte of data) { const factor = byte ^ rest.shift(); rest.push(0); if (factor) for (let j = 0; j < count; j++) rest[j] ^= mul(poly[j + 1], factor); }
    return rest;
  }
  const remainder = (value, divisor, bits) => { let r = value << bits; const top = 31 - Math.clz32(divisor); while (r && 31 - Math.clz32(r) >= top) r ^= divisor << (31 - Math.clz32(r) - top); return (value << bits) | r; };

  function codewords(bytes) {
    const version = BLOCKS.findIndex(([, d], i) => bytes.length <= d.reduce((a, b) => a + b, 0) - (i < 9 ? 2 : 3)) + 1;
    if (!version) return null;
    const [ec, sizes] = BLOCKS[version - 1], total = sizes.reduce((a, b) => a + b, 0), bits = [];
    const put = (v, len) => { for (let i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); put(bytes.length, version < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, total * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
    for (let pad = 0; data.length < total; pad++) data.push(pad % 2 ? 0x11 : 0xec);
    let at = 0;
    const blocks = sizes.map(n => data.slice(at, at += n)), checks = blocks.map(b => ecc(b, ec)), out = [];
    for (let i = 0; i < Math.max(...sizes); i++) blocks.forEach(b => { if (i < b.length) out.push(b[i]); });
    for (let i = 0; i < ec; i++) checks.forEach(c => out.push(c[i]));
    return { version, out };
  }

  const MASKS = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0,
    (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];
  function penalty(m) {
    const n = m.length; let score = 0, dark = 0;
    for (let turn = 0; turn < 2; turn++) for (let i = 0; i < n; i++) {
      const line = Array.from({ length: n }, (_, j) => turn ? m[j][i] : m[i][j]).join('');
      for (const run of line.match(/0{5,}|1{5,}/g) || []) score += run.length - 2;
      for (let at = 0; at + 11 <= n; at++) { const part = line.slice(at, at + 11); if (part === '10111010000' || part === '00001011101') score += 40; }
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { dark += m[r][c]; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) score += 3; }
    return score + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  }

  // Returns the modules as rows of 0 and 1, or null when the text is too long.
  function matrix(text) {
    const coded = codewords([...new TextEncoder().encode(text)]);
    if (!coded) return null;
    const { version, out } = coded, n = version * 4 + 17;
    const m = Array.from({ length: n }, () => Array(n).fill(0)), fixed = Array.from({ length: n }, () => Array(n).fill(false));
    const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < n && c < n) { m[r][c] = v ? 1 : 0; fixed[r][c] = true; } };
    for (const [top, left] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(top + r, left + c, d !== 2 && d !== 4);
    }
    const spots = ALIGN[version - 1];
    for (const r of spots) for (const c of spots) {
      if (fixed[r][c]) continue;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) set(r + a, c + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
    }
    for (let i = 8; i < n - 8; i++) { if (!fixed[6][i]) set(6, i, i % 2 === 0); if (!fixed[i][6]) set(i, 6, i % 2 === 0); }
    const format = mask => {
      const bits = remainder(mask, 0x537, 10) ^ 0x5412, bit = i => (bits >> i) & 1;
      for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
      set(7, 8, bit(6)); set(8, 8, bit(7)); set(8, 7, bit(8));
      for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
      for (let i = 0; i < 8; i++) set(8, n - 1 - i, bit(i));
      for (let i = 8; i < 15; i++) set(n - 15 + i, 8, bit(i));
      set(n - 8, 8, 1);
    };
    format(0);
    if (version >= 7) { const info = remainder(version, 0x1f25, 12); for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, b = Math.floor(i / 3); set(a, b, (info >> i) & 1); set(b, a, (info >> i) & 1); } }
    let at = 0;
    for (let right = n - 1; right > 0; right -= 2) {
      if (right === 6) right = 5;
      for (let i = 0; i < n; i++) for (const c of [right, right - 1]) {
        const r = (right + 1) & 2 ? i : n - 1 - i;
        if (!fixed[r][c]) { m[r][c] = at < out.length * 8 ? (out[at >> 3] >> (7 - (at & 7))) & 1 : 0; at++; }
      }
    }
    const flip = mask => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!fixed[r][c] && MASKS[mask](r, c)) m[r][c] ^= 1; };
    let best = 0, low = Infinity;
    for (let mask = 0; mask < 8; mask++) { flip(mask); format(mask); const p = penalty(m); if (p < low) { low = p; best = mask; } flip(mask); }
    flip(best); format(best);
    return m;
  }
  // Black on white with the four-module quiet border scanners need.
  function svg(text, cls = 'qr') {
    const m = matrix(text);
    if (!m) return '';
    const n = m.length + 8;
    let d = '';
    m.forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${c + 4} ${r + 4}h1v1h-1z`; }));
    return `<svg class="${cls}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  return Object.freeze({ matrix, svg });
})();
