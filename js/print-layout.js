// Print Studio geometry. All lengths are millimetres. No page or DOM work here, so tests/print-studio.test.mjs
// can check the sizes, the front-to-back positions and the folds directly.
const PrintLayout = (() => {
  const PAPERS = { a4: ['A4', 210, 297], a3: ['A3', 297, 420], a5: ['A5', 148, 210], letter: ['Letter', 215.9, 279.4], legal: ['Legal', 215.9, 355.6] };
  // A "piece" is what is cut from the sheet. faces are numbered in reading order: 0 is the cover, the last is the back.
  // front and back list the faces of one piece from left to right, as seen on that side.
  const FORMATS = {
    single: { name: 'One side', faces: 1, per: 2, pieces: [{ front: [0] }] },
    double: { name: 'Front and back', faces: 2, per: 4, pieces: [{ front: [0], back: [1] }] },
    bifold: { name: 'Bi-fold', faces: 4, per: 2, pieces: [{ front: [3, 0], back: [1, 2] }] },
    trifold: { name: 'Tri-fold', faces: 6, per: 1, flap: 1, pieces: [{ front: [1, 5, 0], back: [2, 3, 4] }] },
    booklet: { name: 'Pocket booklet (8 pages)', faces: 8, per: 2, pieces: [{ front: [7, 0], back: [1, 6] }, { front: [5, 2], back: [3, 4] }] },
  };
  // Body text sizes in points. Below `small` the tract is hard to read; below `tiny` it should not be printed.
  const READ = { small: 8, tiny: 6.5 };
  const COUNTS = [1, 2, 4, 6, 8, 9, 12];

  const num = (v, low, high, fallback) => { const n = Number(v); return Number.isFinite(n) && v !== '' && v !== null ? Math.min(high, Math.max(low, n)) : fallback; };
  const paperSize = ({ paper, customW, customH, orient }) => {
    let [w, h] = PAPERS[paper] ? PAPERS[paper].slice(1) : [num(customW, 50, 1200, 210), num(customH, 50, 1200, 297)];
    if (orient === 'landscape' ? h > w : w > h) [w, h] = [h, w];
    return [w, h];
  };

  // How close one panel is to an ordinary tract or page shape. Smaller is better.
  const shapeCost = (w, h) => { const r = h / w; return r >= 1 ? Math.abs(Math.log(r / Math.SQRT2)) : Math.abs(Math.log(r * Math.SQRT2)) + .15; };
  function gridFor(count, W, H, margin, gap, across) {
    let best = null;
    for (let cols = 1; cols <= count; cols++) {
      if (count % cols) continue;
      const rows = count / cols, w = (W - 2 * margin - (cols - 1) * gap) / cols, h = (H - 2 * margin - (rows - 1) * gap) / rows;
      const cost = w > 0 && h > 0 ? shapeCost(w / across, h) : Infinity;
      if (!best || cost < best.cost - 1e-9) best = { cols, rows, cost };
    }
    return best;
  }
  const howMany = (space, size, gap) => Math.max(0, Math.floor((space + gap + .001) / (size + gap)));

  // mode 'count': that many pieces fill the sheet. 'grid': cols x rows fill the sheet. 'size': pieces of an exact size.
  function sheet(s) {
    const format = FORMATS[s.format] || FORMATS.double, across = format.pieces[0].front.length;
    const [W, H] = paperSize(s);
    const margin = num(s.margin, 0, Math.min(W, H) / 3, 8), gap = num(s.gap, 0, 50, 0);
    let cols, rows, w, h;
    if (s.mode === 'size') {
      w = num(s.tractW, 20, 1200, 100); h = num(s.tractH, 20, 1200, 140);
      cols = howMany(W - 2 * margin, w, gap); rows = howMany(H - 2 * margin, h, gap);
    } else {
      if (s.mode === 'grid') { cols = Math.round(num(s.cols, 1, 12, 2)); rows = Math.round(num(s.rows, 1, 12, 2)); }
      else ({ cols, rows } = gridFor(Math.round(num(s.count, 1, 48, format.per)), W, H, margin, gap, across));
      w = (W - 2 * margin - (cols - 1) * gap) / cols; h = (H - 2 * margin - (rows - 1) * gap) / rows;
    }
    const count = cols * rows, panel = [w / across, h];
    if (!count) return { W, H, margin, gap, cols, rows, count, w, h, cells: [], error: 'That size does not fit on this paper with these margins.' };
    if (panel[0] < 20 || panel[1] < 20) return { W, H, margin, gap, cols, rows, count, w, h, cells: [], error: 'Each tract would be smaller than 2 cm. Use fewer tracts, smaller margins or larger paper.' };
    // The block of pieces is centred, so the front and the back margins are the same.
    const left = (W - cols * w - (cols - 1) * gap) / 2, top = (H - rows * h - (rows - 1) * gap) / 2;
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ x: left + c * (w + gap), y: top + r * (h + gap), w, h, col: c, row: r });
    return { W, H, margin, gap, cols, rows, count, w, h, across, panel, cells };
  }
  // Panel widths from left to right. The flap of a tri-fold is a little narrower so it folds flat inside.
  function panels(format, width, side) {
    const f = FORMATS[format], n = f.pieces[0].front.length;
    if (!f.flap || n !== 3) return Array(n).fill(width / n);
    const wide = (width + f.flap) / 3, flap = wide - f.flap;
    return side === 'back' ? [wide, wide, flap] : [flap, wide, wide];
  }
  // Which way the back of the sheet is mirrored. 'x': left and right change places. 'y': top and bottom change
  // places, and each back is turned half round so it reads upright when the tract is turned sideways.
  const flipAxis = (W, H, duplex) => (H >= W) === (duplex !== 'short') ? 'x' : 'y';
  const backCell = (cell, W, H, axis) => axis === 'x'
    ? { ...cell, x: W - cell.x - cell.w, turn: 0 }
    : { ...cell, y: H - cell.y - cell.h, turn: 180 };

  // Booklets need two different pieces. With an odd number of pieces on a sheet, two sheets are needed to pair them.
  function sheetPlan(format, count) {
    const kinds = FORMATS[format].pieces.length, sheets = kinds > 1 && count % kinds ? kinds : 1;
    return Array.from({ length: sheets }, (_, s) => Array.from({ length: count }, (_, i) => (s * count + i) % kinds));
  }
  // How many finished tracts one run of the plan makes, and the number of runs for the tracts wanted.
  function yieldOf(format, count, wanted) {
    const plan = sheetPlan(format, count), per = plan.length * count / FORMATS[format].pieces.length;
    return { per, sheets: plan.length, copies: Math.ceil(num(wanted, 1, 1e6, per) / per) };
  }

  const distinct = values => [...new Set(values.map(v => Math.round(v * 100) / 100))].sort((a, b) => a - b);
  // Cutting guides as line segments [x1, y1, x2, y2].
  function guides(layout, kind, bleed = 0) {
    const { cells, W, H } = layout;
    if (!cells.length || kind === 'none') return [];
    const xs = distinct(cells.flatMap(c => [c.x, c.x + c.w])), ys = distinct(cells.flatMap(c => [c.y, c.y + c.h]));
    const out = [], x0 = xs[0], x1 = xs.at(-1), y0 = ys[0], y1 = ys.at(-1);
    if (kind === 'lines') {
      // One line between two tracts, in the middle of the space, and one around the outside.
      // With a space between tracts the edges come in pairs: take the middle of each space.
      const lines = e => layout.gap > 0 ? [e[0], ...Array.from({ length: e.length / 2 - 1 }, (_, i) => (e[2 * i + 1] + e[2 * i + 2]) / 2), e.at(-1)] : e;
      for (const x of lines(xs)) out.push([x, y0, x, y1]);
      for (const y of lines(ys)) out.push([x0, y, x1, y]);
      return out;
    }
    // Corner marks stay outside the tracts, in the margin, and clear of the bleed.
    const clear = bleed + 1, long = 6;
    const top = Math.max(0, y0 - clear - long), left = Math.max(0, x0 - clear - long);
    for (const x of xs) {
      if (y0 - clear - top >= 1) out.push([x, top, x, y0 - clear]);
      if (H - (y1 + clear) >= 1) out.push([x, y1 + clear, x, Math.min(H, y1 + clear + long)]);
    }
    for (const y of ys) {
      if (x0 - clear - left >= 1) out.push([left, y, x0 - clear, y]);
      if (W - (x1 + clear) >= 1) out.push([x1 + clear, y, Math.min(W, x1 + clear + long), y]);
    }
    return out;
  }
  // Short ticks at the top and bottom edge of a piece where it is folded.
  function folds(format, cell, side) {
    const widths = panels(format, cell.w, side), out = [];
    let x = cell.x;
    for (const width of widths.slice(0, -1)) { x += width; out.push([x, cell.y, x, cell.y + 2.5], [x, cell.y + cell.h - 2.5, x, cell.y + cell.h]); }
    return out;
  }
  // Bleed may not reach into the neighbouring tract, so between tracts it is at most half the space.
  function bleeds(layout, cell, bleed) {
    const b = num(bleed, 0, 5, 0), inner = Math.min(b, layout.gap / 2);
    return { left: cell.col === 0 ? b : inner, right: cell.col === layout.cols - 1 ? b : inner, top: cell.row === 0 ? b : inner, bottom: cell.row === layout.rows - 1 ? b : inner };
  }

  // Splits units, in order, over `faces` faces so that the fullest face is as empty as it can be.
  // Returns { ratio, groups }: ratio is the used share of the fullest face (over 1 means it does not fit).
  function spreadUnits(heights, faces, capacity, coverAlone) {
    const n = heights.length, sum = [0];
    for (const h of heights) sum.push(sum.at(-1) + h);
    const load = (a, b) => (sum[b] - sum[a]) / capacity;
    // best[k][i]: the first i units on the first k faces.
    const best = Array.from({ length: faces + 1 }, () => Array(n + 1).fill(Infinity)), from = best.map(r => r.slice());
    best[0][0] = 0;
    for (let k = 1; k <= faces; k++) for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) {
      if (coverAlone && ((k === 1 && !(j === 0 && i === 1)) || (k > 1 && j === 0))) continue;
      // A face is left empty only when there are not enough units to fill them all.
      const empty = i === j ? (n >= faces ? 10 : 1e-6) : 0;
      const value = Math.max(best[k - 1][j], load(j, i), empty);
      if (value < best[k][i]) { best[k][i] = value; from[k][i] = j; }
    }
    const groups = [];
    for (let k = faces, i = n; k > 0; k--) { const j = from[k][i] || 0; groups.unshift(Array.from({ length: i - j }, (_, x) => j + x)); i = j; }
    return { ratio: best[faces][n], groups };
  }

  return Object.freeze({ PAPERS, FORMATS, READ, COUNTS, paperSize, gridFor, sheet, panels, flipAxis, backCell, sheetPlan, yieldOf, guides, folds, bleeds, spreadUnits });
})();
