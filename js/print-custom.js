// Print Studio, Custom Print Layouts: #/print/custom. A page is a list of parts in order (words, verses, pictures, church details).
// Everything is saved on this device only. Verses always come from the installed Bible and cannot be typed over.
const PrintCustom = (() => {
  const P = PrintPages, B = PrintBase, L = PrintLayout, KEY = 'fot-print-custom', SAVED = 'fot-print-templates', PHOTOS = 'fot-print-photos';
  const TYPES = { head: 'Heading', text: 'Words', verse: 'Bible verse', art: 'Studio picture', drawing: 'Bible Drawing', photo: 'Picture from this device', church: 'Church details', lines: 'Lines for writing', line: 'Dividing line', space: 'Empty space' };
  const ALIGN = [['left', 'Left'], ['center', 'Middle'], ['right', 'Right']];
  const BORDERS = [['design', 'As in the design'], ['none', 'None'], ['thin', 'Thin line'], ['thick', 'Thick line'], ['double', 'Double line'], ['round', 'Round corners']];
  const GROUNDS = [['design', 'As in the design'], ['white', 'White'], ['cream', 'Cream'], ['blue', 'Light blue'], ['green', 'Light green'], ['rose', 'Light rose'], ['art', 'A pale picture']];
  const make = { head: () => ({ t: 'head', text: 'Heading', size: 2, align: 'center' }), text: () => ({ t: 'text', text: 'Type your words here.', size: 1, align: 'left' }), verse: () => ({ t: 'verse', ref: 'John 3:16', size: 1.1 }), art: () => ({ t: 'art', key: 'light', h: 60 }), drawing: () => ({ t: 'drawing', key: '1', h: 80 }),
    photo: () => ({ t: 'photo', key: '', h: 60 }), church: () => ({ t: 'church' }), lines: () => ({ t: 'lines', n: 5 }), line: () => ({ t: 'line' }), space: () => ({ t: 'space', h: 10 }) };
  const page = o => ({ lang: '', appLang: '', design: 'olive', paper: 'a4', orient: 'portrait', margin: 14, size: 12, fit: true, columns: 1, copies: '1', border: 'design', ground: 'design', place: 'top', groundArt: 'light', two: false, front: [], back: [], guide: 'lines', duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0, ...o });
  const h = (text, size = 2, align = 'center') => ({ t: 'head', text, size, align }), w = (text, align = 'left', size = 1) => ({ t: 'text', text, align, size }), v = (ref, size = 1.1) => ({ t: 'verse', ref, size });
  // Ready pages to begin with. They hold only plain labels and verse names.
  const STARTERS = {
    'Church invitation': page({ copies: '2', orient: 'landscape', place: 'spread', front: [{ t: 'art', key: 'light', h: 45 }, h('You Are Welcome'), w('Come and hear the word of God with us.', 'center'), v('Psalm 122:1'), { t: 'church' }] }),
    'Church notice': page({ front: [h('Church Notice', 2.4), { t: 'line' }, w('Write the notice here.'), h('When and where', 1.3, 'left'), w('Date:\nTime:\nPlace:'), v('Hebrews 10:25'), { t: 'church' }] }),
    'Verse poster': page({ design: 'illustrated', ground: 'design', front: [{ t: 'art', key: 'sunrise', h: 120 }, { t: 'space', h: 6 }, v('John 11:25', 2)] }),
    'Prayer list': page({ design: 'modern', columns: 2, front: [h('Prayer List'), v('Philippians 4:6-7'), h('Give thanks for', 1.2, 'left'), { t: 'lines', n: 8 }, h('Pray for', 1.2, 'left'), { t: 'lines', n: 12 }] }),
    'Lesson worksheet': page({ design: 'modern', front: [h('Lesson title', 1.9, 'left'), v('2 Timothy 2:15'), h('What I learned', 1.2, 'left'), { t: 'lines', n: 6 }, h('What I will do', 1.2, 'left'), { t: 'lines', n: 5 }], back: [h('Notes', 1.6, 'left'), { t: 'lines', n: 20 }] }),
    'Empty page': page({ front: [make.head()] }),
  };
  const DEFAULTS = STARTERS['Church invitation'];
  const saved = () => { const x = store.get(SAVED, []); return Array.isArray(x) ? x.filter(y => y && typeof y.name === 'string' && y.page) : []; };
  const photos = () => store.get(PHOTOS, {}) || {};
  const okPhoto = x => /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x || '') ? x : '';
  const num = (x, low, high, d) => Number.isFinite(+x) ? Math.min(high, Math.max(low, +x)) : d;
  // Only parts of a known shape are used, whatever an old copy on the device holds.
  const tidy = list => (Array.isArray(list) ? list : []).filter(b => b && make[b.t]).slice(0, 80).map(b => { const base = make[b.t](), out = { t: b.t }; for (const k of Object.keys(base)) if (k !== 't') out[k] = typeof b[k] === typeof base[k] ? b[k] : base[k]; return out; });

  function block(b, id, s, room, most) {
    const style = `text-align:${ALIGN.some(a => a[0] === b.align) ? b.align : 'left'};font-size:${num(b.size, .6, 5, 1)}em`;
    if (b.t === 'head') return { id, tag: 'h2', cls: 'cu-h', text: b.text, edit: true, keep: true, style };
    if (b.t === 'text') return { id, tag: 'p', text: b.text, edit: true, split: true, style };
    if (b.t === 'verse') { const ed = LANG_ED[s.lang], text = PrintDocs.wordsOf(b.ref, ed); return text ? { tag: 'blockquote', cls: 'v', text, cite: PrintDocs.nameOf(b.ref, ed), split: true, lang: ED_LANG[ed], big: num(b.size, .6, 4, 1) } : { html: `<p class="cu-miss">${esc(b.ref || 'Verse')}: not found</p>` }; }
    const tall = Math.min(num(b.h, 5, 400, 60), most - 3); // never taller than the page
    if (b.t === 'art') return { html: PrintArt.has(b.key) ? P.picture(b.key, room, Math.min(tall, room * 1.4)) : '' };
    if (b.t === 'drawing') { const d = FOTVisuals.get(+b.key), ink = s.design === 'ink'; if (!d) return { html: '' }; const svg = FOTVisuals.svg(d.id).replace(/<a [^>]*>|<\/a>/g, ''), wide = Math.min(room, tall * 960 / 540); return { html: `<div class="pc-pic" style="width:${wide}mm;height:${wide * 540 / 960}mm;margin:0 auto;${ink ? FOTDrawingArt.inkStyle : P.PAPER}">${P.fresh(ink ? FOTDrawingArt.ink(svg) : svg)}</div>` }; }
    if (b.t === 'photo') { const src = okPhoto(photos()[b.key]); return { html: src ? `<img class="cu-photo" alt="" src="${src}" style="max-height:${tall}mm">` : '<p class="cu-miss">Choose a picture</p>' }; }
    if (b.t === 'church') return { html: P.churchHTML(s.lang) || '<p class="cu-miss">Fill in “Church details” to print them here</p>' };
    if (b.t === 'lines') return { tag: 'div', cls: 'wl', lines: Math.round(num(b.n, 1, 60, 5)) };
    if (b.t === 'line') return { html: '<hr class="cu-line">' };
    return { html: `<div style="height:${num(b.h, 1, 300, 10)}mm"></div>` };
  }
  // One side of the paper: the headings and pictures before the first words stand over all the columns.
  function side(list, name, s, w, hgt) {
    const m = s.margin, width = w - 2 * m, tall = hgt - 2 * m, cols = Math.min(3, Math.max(1, Math.round(s.columns))), gap = cols > 1 ? 6 : 0, col = (width - gap * (cols - 1)) / cols;
    const first = cols > 1 ? list.findIndex(b => !['head', 'art', 'drawing', 'photo', 'line', 'space'].includes(b.t)) : 0, over = first < 0 ? list.length : first;
    const at = (from, to, room) => list.slice(from, to).map((b, i) => block(b, `${name}.${from + i}`, s, room, tall));
    const top = at(0, over, width), body = at(over, list.length, col), bench = B.benchEl();
    const headTall = size => { if (!top.length) return 0; bench.innerHTML = `<div class="pf pg t-${s.design}" style="width:${width}mm;font-size:${size * serif(s)}pt">${top.map(b => `<div class="bx">${P.blockHTML(b)}</div>`).join('')}</div>`; return bench.firstElementChild.getBoundingClientRect().height * 25.4 / 96; };
    const lay = size => { const used = headTall(size), boxes = P.pour(body, s.design, size, col, i => i < cols ? Math.max(5, tall - used) : tall); return { size, boxes, bad: boxes.length > cols || boxes.over }; };
    let got = lay(s.size);
    if (s.fit && got.bad) { let low = 6.5, high = s.size, best = lay(low); if (!best.bad) for (let i = 0; i < 6; i++) { const mid = (low + high) / 2, x = lay(mid); if (x.bad) high = mid; else { low = mid; best = x; } } got = best; }
    const { size, boxes } = got, pages = [];
    const cls = `cu bd-${s.border} bg-${s.ground} at-${s.place}`, ground = s.ground === 'art' ? `<div class="cu-ground">${P.picture(s.groundArt, w, hgt)}</div>` : '';
    for (let i = 0; i < Math.max(1, Math.ceil(boxes.length / cols)); i++) {
      const part = boxes.slice(i * cols, (i + 1) * cols), inner = `${i ? '' : top.map(P.blockHTML).join('')}${cols > 1 ? `<div class="pg-cols" style="gap:${gap}mm">${part.map(b => `<div class="pg-col" style="width:${col}mm">${b.join('')}</div>`).join('')}</div>` : (part[0] || []).join('')}`;
      pages.push(P.pageHTML({ w, h: hgt, design: s.design, size, pad: [m, m, m, m], inner, cls }).replace('<div class="pg-in"', `${ground}<div class="pg-in"`));
    }
    return { pages, size, over: boxes.over };
  }
  const serif = s => ['modern', 'ink'].includes(s.design) ? 1 : 1.1;

  async function compose(s, current = () => true) {
    const front = tidy(s.front), back = s.two ? tidy(s.back) : [], all = [...front, ...back];
    await Promise.all([PrintDocs.loadRefs(all.filter(b => b.t === 'verse').map(b => b.ref), LANG_ED[s.lang]), all.some(b => b.t === 'drawing') ? loadLater(['visuals']) : 0]);
    if (!current()) return null;
    const layout = L.sheet({ mode: 'count', count: +s.copies || 1, format: 'single', paper: s.paper, orient: s.orient, margin: 0, gap: 0 }), { W, H, cells } = layout, warn = [];
    const a = side(front, 'front', s, layout.w, layout.h), z = s.two ? side(back, 'back', s, layout.w, layout.h) : null, axis = L.flipAxis(W, H, s.duplex), sheets = [], names = [], lines = cells.length > 1 ? L.guides(layout, s.guide) : [];
    const put = (html, behind) => P.fresh(P.sheetHTML(W, H, cells.map(c => ({ ...(behind ? L.backCell(c, W, H, axis) : c), html: PrintArt.own(html) })), behind ? [] : lines, behind ? [s.nudgeX, s.nudgeY] : [0, 0], behind ? 'back' : 'front', s.guide));
    if (s.sides !== 'back' || !z) a.pages.forEach((html, i) => { sheets.push(put(html)); names.push(a.pages.length > 1 ? `Front, page ${i + 1}` : z ? 'Front' : 'Page'); });
    if (z && s.sides !== 'front') z.pages.forEach((html, i) => { sheets.push(put(html, true)); names.push(z.pages.length > 1 ? `Back, page ${i + 1}` : 'Back'); });
    if (a.pages.length > 1 || z?.pages.length > 1) warn.push(`There is more than fits on ${a.pages.length > 1 ? 'the front' : 'the back'}, so it goes on over another page. Use smaller letters, smaller pictures or fewer parts.`);
    if (a.over || z?.over) warn.push('One picture is taller than the page. Make it smaller.');
    const small = Math.min(a.size, z?.size ?? 99);
    if (small < 8) warn.push('The letters are smaller than 8 points and may be hard to read.');
    return { sheets, names, W, H, warn, wide: sheets.length === 1, over: a.over || z?.over, pages: a.pages.length, note: `<b>${cells.length > 1 ? `${cells.length} copies on a sheet` : 'One page'}${z ? ', two sides' : ''}</b> · letters ${small.toFixed(1)} pt` };
  }

  function view(el) {
    let name = 'front', pick = 0, past = [], next = [], last = '', timer = 0;
    const shape = s => JSON.stringify(s), list = s => s[name] = tidy(s[name]);
    const options = () => `<option value="">Choose…</option><optgroup label="Ready to use">${Object.keys(STARTERS).map(n => `<option value="s:${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>${saved().length ? `<optgroup label="Saved by you">${saved().map((x, i) => `<option value="m:${i}">${esc(x.name)}</option>`).join('')}</optgroup>` : ''}`;
    const fields = (b, s) => {
      const size = (max = 5) => `<label>Size<input type="number" data-p="size" min="0.6" max="${max}" step="0.1" value="${b.size}"></label>`, align = `<label>Place<select data-p="align">${B.options(ALIGN, b.align)}</select></label>`, tall = `<label>Height (mm)<input type="number" data-p="h" min="5" max="400" step="5" value="${b.h}"></label>`;
      return { head: () => `<label>Words<textarea rows="2" data-p="text" maxlength="300">${esc(b.text)}</textarea></label><div class="ps-pair">${size()}${align}</div>`, text: () => `<label>Words<textarea rows="5" data-p="text" maxlength="6000">${esc(b.text)}</textarea></label><div class="ps-pair">${size(4)}${align}</div>`,
        verse: () => `<label>Verse<input type="text" data-p="ref" value="${esc(b.ref)}" placeholder="John 3:16"></label>${size(4)}`, art: () => `<label>Picture<select data-p="key">${B.options(PrintArt.keys().map(k => [k, k[0].toUpperCase() + k.slice(1)]), b.key)}</select></label>${tall}`,
        drawing: () => `<label>Drawing<select data-p="key">${typeof FOTVisuals === 'undefined' ? `<option>${t('loading')}</option>` : B.options(FOTVisuals.all().map(d => [String(d.id), `${d.id}. ${d.title}`]), b.key)}</select></label>${tall}`, photo: () => `<label>Picture file<input type="file" data-photo accept="image/png,image/jpeg,image/webp"></label><p class="hint">The picture stays on this device.</p>${tall}`,
        church: () => '<p class="hint">Printed from “Church details” below.</p>', lines: () => `<label>How many lines<input type="number" data-p="n" min="1" max="60" value="${b.n}"></label>`, line: () => '', space: () => tall }[b.t]();
    };
    const label = b => b.text ? b.text.split('\n')[0].slice(0, 32) : b.ref || (b.t === 'drawing' ? `Drawing ${b.key}` : '');
    // Every step is kept for undo; quick typing counts as one step.
    const mark = s => { const now = shape(s); if (now === last) return; clearTimeout(timer); past.push(last); if (past.length > 60) past.shift(); next = []; last = now; };
    const change = (api, redraw = true) => { mark(api.s); store.set(KEY, api.s); if (redraw) api.redraw(); api.later(redraw ? 0 : 250); buttons(); };
    const buttons = () => { const u = $('[data-act=undo]', el), r = $('[data-act=redo]', el); if (u) { u.disabled = !past.length; r.disabled = !next.length; } };
    const step = (api, from, to) => { if (!from.length) return; to.push(shape(api.s)); last = from.pop(); api.replace(JSON.parse(last)); pick = Math.min(pick, api.s[name].length - 1); api.redraw(); buttons(); };
    function starters(api, value) {
      const x = value.startsWith('s:') ? STARTERS[value.slice(2)] : saved()[+value.slice(2)]?.page; if (!x) return;
      const keep = api.s.lang; pick = 0; name = 'front'; mark(api.s); api.replace({ ...JSON.parse(shape(x)), lang: keep, appLang: LANG }); mark(api.s); api.redraw(); buttons();
    }
    const keys = e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return; const k = e.key.toLowerCase(); if (k === 'z' || k === 'y') { e.preventDefault(); $(`[data-act=${k === 'y' || e.shiftKey ? 'redo' : 'undo'}]`, el)?.click(); } };
    const stop = P.studio(el, {
      title: 'Custom Print Layouts', back: ['#/print', 'Print Studio'], key: KEY, defaults: DEFAULTS, redraw: ['two', 'ground', 'copies', 'columns'],
      lead: 'Build your own page from words, verses, pictures and church details. It is saved on this device as you work.',
      actions: '<button type="button" class="btn" data-act="undo" disabled>Undo</button><button type="button" class="btn" data-act="redo" disabled>Redo</button>',
      when: s => ({ two: s.two, art: s.ground === 'art', cut: s.copies !== '1' }),
      fix(s) { if (s.appLang !== LANG || !s.lang) { s.lang = LANG; s.appLang = LANG; } s.front = tidy(s.front); s.back = tidy(s.back); if (!last) last = shape(s); },
      controls(s, f) {
        if (!s.two) name = 'front';
        const parts = list(s); pick = Math.max(0, Math.min(pick, parts.length - 1));
        return B.group('Begin with', `<label>Page<select data-start>${options()}</select></label><div class="ps-two"><button type="button" class="btn" data-act="save">Save this page</button>${saved().length ? '<button type="button" class="btn" data-act="remove">Remove a saved page</button>' : ''}</div>`)
          + B.group('Parts of the page', `${f.check(s, 'two', 'Print on both sides')}${s.two ? `<div class="ps-two" role="group" aria-label="Side">${['front', 'back'].map(x => `<button type="button" class="btn" data-act="side" data-side="${x}" aria-pressed="${x === name}">${x === 'front' ? 'Front' : 'Back'}</button>`).join('')}</div>` : ''}
            <ol class="cu-parts">${parts.map((b, i) => `<li class="${i === pick ? 'on' : ''}"><button type="button" class="btn cu-pick" data-act="part" data-i="${i}" aria-expanded="${i === pick}"><b>${TYPES[b.t]}</b> <span>${esc(label(b))}</span></button>${i === pick ? `<div class="cu-edit">${fields(b, s)}<div class="cu-move"><button type="button" class="btn" data-act="up" ${i ? '' : 'disabled'}>Move up</button><button type="button" class="btn" data-act="down" ${i < parts.length - 1 ? '' : 'disabled'}>Move down</button><button type="button" class="btn" data-act="cut">Remove</button></div></div>` : ''}</li>`).join('')}</ol>
            <label>Add a part<select data-add><option value="">Choose…</option>${B.options(Object.entries(TYPES), '')}</select></label>`)
          + B.group('Design', `${f.design(s)}${f.select(s, 'border', 'Border', BORDERS)}${f.select(s, 'ground', 'Background', GROUNDS)}${f.select(s, 'place', 'Parts stand', [['top', 'At the top'], ['middle', 'In the middle'], ['spread', 'Spread over the page']])}<div data-when="art">${f.select(s, 'groundArt', 'Pale picture', PrintArt.keys().map(k => [k, k[0].toUpperCase() + k.slice(1)]))}</div>`, false)
          + B.group('Paper', `${f.language(s)}${f.paper(s, ['a4', 'a3', 'a5', 'letter', 'legal'])}${f.select(s, 'orient', 'Paper direction', [['portrait', 'Upright'], ['landscape', 'Sideways']])}${f.select(s, 'copies', 'Copies on one sheet', [['1', 'One'], ['2', 'Two'], ['4', 'Four'], ['8', 'Eight']])}<div data-when="cut">${f.select(s, 'guide', 'Cutting guides', [['lines', 'Lines'], ['none', 'None']])}</div>${f.select(s, 'columns', 'Columns', [[1, 'One'], [2, 'Two'], [3, 'Three']])}
            <div class="ps-pair">${f.number(s, 'margin', 'Margin (mm)', 4, 40)}${f.number(s, 'size', 'Letters (points)', 7, 36, .5)}</div>${f.check(s, 'fit', 'Make the letters smaller when the page is full')}<div data-when="two">${f.duplex(s)}</div>`, false);
      },
      build: compose,
      changed(key, s) { mark(s); buttons(); },
      edited(id, text, api) { const [where, i] = id.split('.'); if (api.s[where]?.[+i]) { api.s[where][+i].text = text; change(api); } },
      input(x, api) { if (!x.dataset.p || x.tagName === 'SELECT') return; const b = list(api.s)[pick]; if (!b) return; if (x.type === 'number') { if (x.value === '') return; b[x.dataset.p] = num(x.value, +x.min, +x.max, 1); } else b[x.dataset.p] = x.value; store.set(KEY, api.s); api.later(300); clearTimeout(timer); timer = setTimeout(() => { mark(api.s); buttons(); }, 700); },
      change(x, api) {
        if (x.matches('[data-start]')) return starters(api, x.value);
        if (x.matches('[data-add]')) { if (!make[x.value]) return; const parts = list(api.s); parts.splice(parts.length ? pick + 1 : 0, 0, make[x.value]()); pick = parts.length > 1 ? pick + 1 : 0; if (x.value === 'drawing') loadLater(['visuals']).then(() => api.redraw(), () => {}); return change(api); }
        if (x.matches('[data-photo]') && x.files[0]) return void B.readPicture(x.files[0], 1400, 700000, 'image/jpeg').then(data => {
          const all = photos(), id = `p${Date.now()}`, used = new Set([shape(api.s), ...past, ...next, ...saved().map(y => shape(y.page))].join('').match(/p\d{13}/g) || []);
          for (const k of Object.keys(all)) if (!used.has(k)) delete all[k]; // pictures no page uses any more
          all[id] = data; if (!store.set(PHOTOS, all)) return; list(api.s)[pick].key = id; change(api);
        }, () => toast('That picture could not be read.'));
        if (x.dataset.p && x.tagName === 'SELECT') { list(api.s)[pick][x.dataset.p] = x.value; change(api); }
      },
      act(act, b, api) {
        const parts = list(api.s), swap = d => { [parts[pick], parts[pick + d]] = [parts[pick + d], parts[pick]]; pick += d; change(api); };
        if (act === 'part') { pick = +b.dataset.i; if (parts[pick].t === 'drawing') loadLater(['visuals']).then(() => api.redraw(), () => {}); api.redraw(); }
        else if (act === 'side') { name = b.dataset.side; pick = 0; api.redraw(); }
        else if (act === 'up' && pick) swap(-1);
        else if (act === 'down' && pick < parts.length - 1) swap(1);
        else if (act === 'cut') { parts.splice(pick, 1); change(api); }
        else if (act === 'undo') { clearTimeout(timer); mark(api.s); step(api, past, next); }
        else if (act === 'redo') step(api, next, past);
        else if (act === 'save') { const title = window.prompt('Name of this page', 'My page')?.trim().slice(0, 60); if (!title) return; const all = saved().filter(x => x.name !== title); all.push({ name: title, page: JSON.parse(shape(api.s)) }); if (store.set(SAVED, all.slice(-30))) { toast('Saved on this device'); api.redraw(); } }
        else if (act === 'remove') { const title = window.prompt(`Which page should be removed?\n${saved().map(x => x.name).join('\n')}`)?.trim(); if (!title) return; const all = saved(), rest = all.filter(x => x.name !== title); if (rest.length === all.length) return toast('No saved page has that name'); store.set(SAVED, rest); toast('Removed'); api.redraw(); }
      },
    });
    addEventListener('keydown', keys);
    return () => { clearTimeout(timer); removeEventListener('keydown', keys); stop(); };
  }
  return Object.freeze({ view, compose, STARTERS, DEFAULTS });
})();
