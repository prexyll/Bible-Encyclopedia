// Pages of the Print Studio: words are laid on pages, pages on sheets, and one shared screen shows and prints them.
// Used by the handouts, booklets, cards, maps and custom layouts. The Gospel Tracts keep their own page fitting.
const PrintPages = (() => {
  const L = PrintLayout, B = PrintBase;
  const PAPERS = [['a4', 'A4 (210 × 297 mm)'], ['a3', 'A3 (297 × 420 mm)'], ['a5', 'A5 (148 × 210 mm)'], ['letter', 'Letter (216 × 279 mm)'], ['legal', 'Legal (216 × 356 mm)']];
  const SERIF = { olive: 1, illustrated: 1, storybook: 1 };
  const LEAST = 8.5, MOST = 13; // text size in points: below LEAST a page is added instead

  // ---------- Words on pages ----------
  // A block: {id, tag, cls, text, cite, rows, lines, html, num, keep, split, edit, lang}. Blocks stand under each other.
  const attrs = b => `${b.lang ? ` lang="${b.lang}"` : ''}${b.edit ? ` data-e="${esc(b.id)}"${b.before ? ` data-before="${esc(b.before)} "` : ''}${b.after ? ` data-after=" ${esc(b.after)}"` : ''}` : ''}`;
  const words = text => esc(text).replace(/\n/g, '<br>');
  function blockHTML(b) {
    const cls = `b ${b.cls || ''}`;
    if (b.html != null) return `<div class="${cls}">${b.html}</div>`;
    if (b.lines) return `<div class="${cls}">${'<i></i>'.repeat(b.lines)}</div>`;
    if (b.tag === 'table') return `<table class="${cls} tb"${attrs(b)}><colgroup>${b.widths.map(w => `<col style="width:${w}%">`).join('')}</colgroup>${b.rows.map((r, i) => `<tr>${r.map((c, j) => (b.head && !i) || !j ? `<th>${words(c)}</th>` : `<td>${words(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    if (b.tag === 'blockquote') return `<blockquote class="${cls}${b.more ? ' more' : ''}"${b.big ? ` style="font-size:calc(var(--vz)*${b.big}em)"` : ''}><span${b.lang ? ` lang="${b.lang}"` : ''} data-w>${words(b.text)}</span>${b.more ? '' : ` <cite>${esc(b.cite)}</cite>`}</blockquote>`;
    return `<${b.tag} class="${cls}${b.more ? ' more' : ''}"${b.style ? ` style="${b.style}"` : ''}>${b.num ? `<span class="num">${b.num}</span>` : ''}<span data-w${attrs(b)}>${words(b.text)}</span></${b.tag}>`;
  }
  // A long table is laid row by row, all with the same column widths, so it can go on over the next page.
  function rowsApart(blocks) {
    return blocks.flatMap(b => {
      if (b.tag !== 'table') return [b];
      const n = b.rows[0].length, size = Array.from({ length: n }, (_, j) => Math.sqrt(Math.max(4, ...b.rows.map(r => String(r[j] ?? '').length)))), sum = size.reduce((x, y) => x + y, 0);
      const widths = size.map(x => +(100 * x / sum).toFixed(2));
      return b.rows.map((r, i) => ({ ...b, id: `${b.id}r${i}`, rows: [r], widths, head: !i, keep: !i, cls: i ? 'nx' : '' }));
    });
  }
  const faceOf = (design, size, w, extra, inner, h) => `<div class="pf pg t-${design} ${extra}" style="width:${w.toFixed(3)}mm;${h ? `height:${h.toFixed(3)}mm;` : ''}font-size:${(size * (SERIF[design] ? 1.1 : 1)).toFixed(3)}pt">${inner}</div>`;

  // Lays the blocks into boxes of one width. room(i) is the height of box i in mm. Returns the HTML of each box.
  function pour(blocks, design, size, width, room) {
    const bench = B.benchEl(), list = rowsApart(blocks);
    bench.innerHTML = faceOf(design, size, width, 'measuring', `<div class="pg-flow">${list.map(b => `<div class="bx">${blockHTML(b)}</div>`).join('')}</div>`);
    const flow = bench.querySelector('.pg-flow'), scale = 96 / 25.4, line = parseFloat(getComputedStyle(flow).fontSize) * 1.3 / scale;
    const queue = list.map((b, i) => ({ b, el: flow.children[i], h: flow.children[i].getBoundingClientRect().height / scale }));
    const boxes = [[]];
    let left = room(0);
    const next = () => { boxes.push([]); left = room(boxes.length - 1); };
    // The words of a paragraph that still fit; the rest goes to the next box.
    function cut(q) {
      const span = q.el.querySelector('[data-w]'), all = q.b.text.split(' '), cite = q.el.querySelector('cite');
      if (cite) cite.remove();
      let low = 0, high = all.length - 1;
      while (low < high) { const mid = (low + high + 1) >> 1; span.textContent = all.slice(0, mid).join(' '); if (q.el.getBoundingClientRect().height / scale <= left) low = mid; else high = mid - 1; }
      if (!low) return null;
      const a = { ...q.b, text: all.slice(0, low).join(' '), more: true }, z = { ...q.b, text: all.slice(low).join(' '), num: 0 };
      // Each piece knows the words before and after it, so that a change to one keeps the whole.
      a.after = z.text; z.before = [q.b.before, a.text].filter(Boolean).join(' ');
      span.textContent = z.text; if (cite) span.after(' ', cite);
      return [a, { b: z, el: q.el, h: q.el.getBoundingClientRect().height / scale }];
    }
    for (let i = 0; i < queue.length; i++) {
      let q = queue[i], need = q.h;
      // A heading stays with the first lines under it.
      for (let j = i; queue[j].b.keep && queue[j + 1]; j++) need += queue[j + 1].b.split ? Math.min(queue[j + 1].h, 2.6 * line) : queue[j + 1].h;
      if (need > left + .05 && boxes.at(-1).length && need <= room(boxes.length) && !(q.b.split && q.h > 4.2 * line && left > 2.4 * line)) next();
      while (q.h > left + .05) {
        const parts = q.b.split && left > 2.4 * line ? cut(q) : null;
        if (parts) { boxes.at(-1).push(blockHTML(parts[0])); q = parts[1]; next(); }
        else if (boxes.at(-1).length) next();
        else break; // one picture or one row taller than a page: it is shown whole and reported
      }
      boxes.at(-1).push(blockHTML(q.b));
      left -= q.h;
      if (left < -.1) boxes.over = true;
    }
    return boxes;
  }
  // The largest letters with which the words take no more than `want` pages; with want 0 the size asked for is used.
  function fitPour(blocks, design, width, room, want, size) {
    const at = s => pour(blocks, design, s, width, room);
    if (!want) return { size, boxes: at(size) };
    let low = LEAST, boxes = at(low);
    if (boxes.length > want) return { size: low, boxes };
    let high = MOST, tries = 6;
    const top = at(high);
    if (top.length <= want) return { size: high, boxes: top };
    while (tries--) { const mid = (low + high) / 2, b = at(mid); if (b.length <= want) { low = mid; boxes = b; } else high = mid; }
    return { size: low, boxes };
  }
  // One page: paper, head, words, foot.
  function pageHTML(p) {
    const { w, h, design, size, pad, inner, foot = '', cls = '' } = p;
    return faceOf(design, size, w, cls, `<div class="pf-paper"></div><div class="pg-in" style="inset:${pad[0]}mm ${pad[1]}mm ${pad[2]}mm ${pad[3]}mm">${inner}</div>${foot ? `<div class="pg-foot" style="left:${pad[3]}mm;right:${pad[1]}mm">${foot}</div>` : ''}`, h);
  }

  // The app's colours on white paper. Ink saving uses the list in js/drawing-art.js.
  const PAPER = '--bg:#fffefa;--panel:#f8f2df;--p2:#efe7cf;--ink:#22261a;--mut:#55523f;--gold:#8a6212;--line:#c6b88f;--red:#a8382b;--olive:#5c6b2f';
  // Names inside a picture must differ on every sheet: the browser takes the first one, even when that one is hidden.
  let copies = 0;
  const fresh = html => { const k = `z${++copies}-`; return html.replace(/\bid="([^"]+)"/g, `id="${k}$1"`).replace(/url\((["']|&quot;)?[^"'()#]*#([^"')&]+)(?:["']|&quot;)?\)/g, `url(#${k}$2)`).replace(/href="#([^"]+)"/g, `href="#${k}$1"`); };

  // One of the studio's own drawings, cropped to the box without losing its subject. Sizes in mm.
  const picture = (key, w, h, cls = '') => `<div class="art-box ${cls}" style="width:${w.toFixed(2)}mm;height:${h.toFixed(2)}mm">${PrintArt.own(PrintArt.scene(key).replace(/viewBox="[^"]*"/, `viewBox="${PrintArt.viewBox(key, w / h)}"`))}</div>`;

  // Church name, details and code, for the end of a handout or the back of a booklet.
  function churchHTML(lang, parts = null) {
    const info = B.church(), T = PRINT_SETS.labels[lang], has = k => (!parts || parts.includes(k)) ? String(info[k] || '').trim() : '', nl = s => esc(s).replace(/\n/g, '<br>');
    const line = (k, lead) => has(k) ? `<p>${lead ? `<b>${esc(lead)}:</b> ` : ''}${nl(has(k))}</p>` : '';
    const logo = (!parts || parts.includes('logo')) && /^data:image\/png;base64,/.test(info.logo || '') ? `<img class="logo" alt="" src="${info.logo}">` : '', code = has('qr') ? PrintQR.svg(has('qr')) : '';
    const lines = line('invite') + line('pastor', T.pastor) + line('address') + line('services', T.services) + line('contact', T.contact) + line('website', T.website);
    return logo || code || has('name') || lines ? `<div class="pg-church">${logo}<div>${has('name') ? `<p class="ch-name">${esc(has('name'))}</p>` : ''}${lines}</div>${code ? `<figure>${code}<figcaption>${esc(T.scan)}</figcaption></figure>` : ''}</div>` : '';
  }

  // ---------- Pages on sheets ----------
  const sheetHTML = (W, H, cells, lines = [], shift = [0, 0], cls = '', guide = 'marks') => `<div class="sheet ${cls}" style="width:${W}mm;height:${H}mm"><div class="sheet-in"${shift[0] || shift[1] ? ` style="transform:translate(${shift[0]}mm,${shift[1]}mm)"` : ''}>${cells.map(c =>
    `<div class="cell" style="left:${c.x.toFixed(3)}mm;top:${c.y.toFixed(3)}mm;width:${c.w.toFixed(3)}mm;height:${c.h.toFixed(3)}mm${c.turn ? ';transform:rotate(180deg)' : ''}">${c.html}</div>`).join('')}${B.linesSVG(W, H, lines, `cut ${guide}`)}</div></div>`;
  // Two pages side by side on both sides of each sheet, so that the folded stack reads in order. pages.length is a multiple of 4.
  function foldSheets(pages, w, h, s) {
    const W = 2 * w, H = h, axis = L.flipAxis(W, H, s.duplex), n = pages.length, out = [], fold = [[w, 0, w, 4], [w, H - 4, w, H]];
    const at = (left, html) => ({ x: left ? 0 : w, y: 0, w, h, html });
    for (let i = 0; i < n / 4; i++) {
      const front = [[pages[n - 1 - 2 * i], true], [pages[2 * i], false]], back = [[pages[n - 2 - 2 * i], true], [pages[2 * i + 1], false]];
      if (s.sides !== 'back') out.push(sheetHTML(W, H, front.map(([html, left]) => at(left, html)), fold, [0, 0], 'front'));
      if (s.sides !== 'front') out.push(sheetHTML(W, H, back.map(([html, left]) => ({ ...L.backCell(at(left, html), W, H, axis), html })), [], [s.nudgeX, s.nudgeY], 'back'));
    }
    return { sheets: out, W, H };
  }

  // ---------- The screen ----------
  const field = {
    select: (s, key, label, list) => `<label>${label}<select data-set="${key}">${B.options(list, s[key])}</select></label>`,
    number: (s, key, label, min, max, step = 1) => `<label>${label}<input type="number" data-set="${key}" min="${min}" max="${max}" step="${step}" value="${s[key]}" inputmode="decimal"></label>`,
    check: (s, key, label) => `<label class="ps-check"><input type="checkbox" data-set="${key}"${s[key] ? ' checked' : ''}> ${label}</label>`,
    design: s => `<div class="ps-designs" role="radiogroup" aria-label="Design">${B.DESIGNS.map(([id, name]) => `<label><input type="radio" name="design" data-set="design" value="${id}"${s.design === id ? ' checked' : ''}><span class="ps-swatch t-${id}"><b>Aa</b><i></i></span><span>${name}</span></label>`).join('')}</div>`,
    paper: (s, list = ['a4', 'a5', 'letter', 'legal']) => field.select(s, 'paper', 'Paper', PAPERS.filter(([k]) => list.includes(k))),
    language: s => field.select(s, 'lang', 'Language', Object.entries(B.LANG_NAMES)),
    duplex: s => `${field.select(s, 'duplex', 'Printer flips the paper on', [['long', 'Long edge'], ['short', 'Short edge']])}${field.select(s, 'sides', 'Print', [['both', 'Both sides (automatic duplex)'], ['front', 'Front sides only (manual, step 1)'], ['back', 'Back sides only (manual, step 2)']])}
      <div class="ps-pair">${field.number(s, 'nudgeX', 'Move back right (mm)', -10, 10, .5)}${field.number(s, 'nudgeY', 'Move back down (mm)', -10, 10, .5)}</div>`,
    church: () => B.group('Church details', B.churchControls(B.church()), false),
  };
  const clean = (defaults, saved) => Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, saved && typeof saved[k] === typeof d ? saved[k] : d]));

  // spec: {title, back: [href, label], key, defaults, controls(s), when(s), build(s) -> {sheets, W, H, note, warn, looks}, edited(id, text), act(name, button, api), hint}
  // sheets are what is printed; looks, when given, are shown instead: [{label, html, w, h}].
  function studio(el, spec) {
    let s = clean(spec.defaults, store.get(spec.key, {})), made = null, ticket = 0, timer = 0, alive = true, tab = 'pages', editing = false;
    spec.fix?.(s);
    el.innerHTML = `<div class="page full ps ps-editor">${LessonView.crumb(...spec.back)}<h1>${esc(spec.title)}</h1>${spec.lead ? `<p class="hint">${spec.lead}</p>` : ''}
      <div class="ps-grid"><form class="ps-controls" onsubmit="return false"></form>
      <section class="ps-preview" aria-label="Preview">
        <div class="ps-actions"><button type="button" class="btn main" data-act="print" disabled>Print</button><button type="button" class="btn" data-act="pdf" disabled>Save as PDF</button>${spec.edited ? '<button type="button" class="btn" data-act="edit" aria-pressed="false">Change words</button><button type="button" class="btn" data-act="forget" hidden>Restore the words</button>' : ''}${spec.actions || ''}</div>
        <div class="ps-status" role="status" aria-live="polite">Preparing…</div>
        <div class="ps-tabs" role="group" aria-label="Preview type" hidden><button type="button" class="btn" data-tab="pages" aria-pressed="true">Pages in order</button><button type="button" class="btn" data-tab="sheet" aria-pressed="false">Printed sheets</button></div>
        <div class="ps-view"></div>
        <p class="hint">In the print window choose the same paper size, Scale 100% (not “Fit to page”) and Margins: None. To save a PDF, choose “Save as PDF” as the printer.${spec.hint ? ' ' + spec.hint : ''}</p>
      </section></div></div>`;
    const root = el.querySelector('.ps-editor'), view = $('.ps-view', el), status = $('.ps-status', el), form = $('.ps-controls', el);
    const drawControls = () => {
      const open = $$('details', form).map(d => d.open), focus = document.activeElement?.dataset?.set;
      form.innerHTML = spec.controls(s, field) + (spec.church === false ? '' : field.church());
      if (open.length) $$('details', form).forEach((d, i) => { if (open[i] != null) d.open = open[i]; });
      if (spec.church !== false) B.logoView(el);
      toggle(); if (focus) $(`[data-set="${focus}"]`, form)?.focus({ preventScroll: true });
    };
    const toggle = () => { const on = spec.when?.(s) || {}; $$('[data-when]', el).forEach(x => { x.hidden = !on[x.dataset.when]; }); };
    // Only the sheets near the screen are drawn, so a long booklet opens quickly on a small phone.
    let watch = null, looks = [];
    const mm = 96 / 25.4;
    function draw() {
      watch?.disconnect(); view.innerHTML = '';
      if (!made || made.error) return;
      $('.ps-tabs', el).hidden = !made.looks;
      looks = made.looks && tab === 'pages' ? made.looks : made.sheets.map((html, i) => ({ html, w: made.W, h: made.H, label: made.names?.[i] || `Sheet ${i + 1}` }));
      view.innerHTML = `<div class="ps-pages${looks.length < 2 || made.wide ? ' single' : ''}">${looks.map((x, i) => `<figure class="ps-shot" data-i="${i}"><figcaption>${esc(x.label || '')}</figcaption><div class="ps-scale"></div></figure>`).join('')}</div>`;
      size();
      const show = shot => { const box = shot.querySelector('.ps-scale'); if (!box.firstChild) { box.innerHTML = looks[shot.dataset.i].html; scale(box); editable(box); } };
      watch = new IntersectionObserver(list => list.forEach(x => x.isIntersecting && show(x.target)), { rootMargin: '600px' });
      $$('.ps-shot', view).forEach((x, i) => i < 2 ? show(x) : watch.observe(x));
    }
    const editable = box => { if (spec.edited) $$('[data-e]', box).forEach(x => { if (editing) { x.contentEditable = 'plaintext-only'; if (x.contentEditable !== 'plaintext-only') x.contentEditable = 'true'; } else x.removeAttribute('contenteditable'); }); };
    const scale = box => { if (box.firstElementChild) box.firstElementChild.style.transform = `scale(${box.dataset.k})`; };
    function size() {
      $$('.ps-shot', view).forEach(x => {
        const look = looks[x.dataset.i], box = x.querySelector('.ps-scale'), k = Math.min(x.clientWidth / (look.w * mm), 1.25);
        if (!(k > 0)) return;
        box.dataset.k = k; box.style.width = `${look.w * mm * k}px`; box.style.height = `${look.h * mm * k}px`; scale(box);
      });
    }
    function report() {
      const bad = !made || made.error;
      $$('[data-act=print],[data-act=pdf]', el).forEach(b => { b.disabled = !!bad; });
      if (spec.edited) $('[data-act=forget]', el).hidden = bad || !made.changed;
      status.innerHTML = bad ? `<p class="ps-warn bad">${esc(made?.error || 'These pages could not be prepared.')}</p>` : `<p>${made.note}</p>${(made.warn || []).map(w => `<p class="ps-warn">${w}</p>`).join('')}`;
    }
    async function update() {
      const mine = ++ticket;
      toggle();
      let next;
      try { await B.stylesReady(); next = await spec.build({ ...s }, () => mine === ticket && alive); }
      catch (error) { next = { error: error?.message === 'No such lesson' ? 'This lesson was not found.' : 'The Bible text or a file could not be loaded. Open this page once with internet, then try again.' }; if (error?.message !== 'No such lesson') console.warn(error); }
      if (mine !== ticket || !alive || !next) return;
      made = next; B.benchEl().innerHTML = ''; report(); draw();
      root.dataset.ready = made.error ? 'error' : 'yes';
    }
    const later = (wait = 160) => { clearTimeout(timer); root.dataset.ready = ''; $$('[data-act=print],[data-act=pdf]', el).forEach(b => { b.disabled = true; }); timer = setTimeout(update, wait); };
    const save = () => store.set(spec.key, s);
    const api = { get s() { return s; }, set(values, wait) { Object.assign(s, values); spec.fix?.(s); save(); drawControls(); later(wait); }, later, el, get made() { return made; }, redraw: drawControls, replace(values) { s = clean(spec.defaults, values); spec.fix?.(s); save(); drawControls(); later(0); } };
    function set(input) {
      const key = input.dataset.set, number = input.type === 'number';
      if (number && (input.value === '' || !Number.isFinite(Number(input.value)))) return;
      s[key] = number ? Math.min(+input.max || 1e6, Math.max(+input.min || -1e6, Number(input.value))) : input.type === 'checkbox' ? input.checked : typeof spec.defaults[key] === 'number' ? Number(input.value) : input.value;
      const before = JSON.stringify(s); spec.changed?.(key, s); spec.fix?.(s); save();
      if (JSON.stringify(s) !== before || spec.redraw?.includes(key)) drawControls();
      later();
    }
    root.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.set && (t.type === 'number' || t.type === 'text' || t.tagName === 'TEXTAREA')) set(t);
      else if (t.dataset.church) { const info = B.church(); info[t.dataset.church] = t.value; B.saveChurch(info); later(450); }
      else spec.input?.(t, api);
    });
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.set && t.type !== 'number' && t.type !== 'text' && t.tagName !== 'TEXTAREA') set(t);
      else if (t.matches('[data-logo]') && t.files[0]) B.readPicture(t.files[0]).then(logo => { const info = B.church(); info.logo = logo; if (B.saveChurch(info)) { B.logoView(el); later(0); } }, () => toast('That picture could not be read.'));
      else spec.change?.(t, api);
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; $$('[data-tab]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); return; }
      const act = b.dataset.act;
      if ((act === 'print' || act === 'pdf') && made && !made.error) { if (act === 'pdf') toast('Choose “Save as PDF” as the printer.'); B.print(made.sheets, made.W, made.H); }
      else if (act === 'edit') { editing = !editing; b.setAttribute('aria-pressed', String(editing)); view.classList.toggle('editing', editing); $$('.ps-scale', view).forEach(editable); if (editing) toast('Tap the words on the page and type. Bible verses stay as they are.'); }
      else if (act === 'clear-church') { if (window.confirm('Remove the church details and logo saved on this device?')) { B.clearChurch(); drawControls(); later(0); } }
      else if (act === 'drop-logo') { const info = B.church(); delete info.logo; B.saveChurch(info); B.logoView(el); later(0); }
      else if (act) spec.act?.(act, b, api);
    });
    // Words on the preview can be changed for this print. The lesson itself is not touched.
    root.addEventListener('focusin', e => { const t = e.target.closest('[data-e]'); if (t) t.dataset.was = t.innerText; });
    root.addEventListener('focusout', e => { const t = e.target.closest('[data-e]'); if (!t || !spec.edited) return; const now = t.innerText.replace(/\u00a0/g, ' ').trim(); if (now !== (t.dataset.was || '').trim()) { spec.edited(t.dataset.e, now && (t.dataset.before || '') + now + (t.dataset.after || ''), api); later(0); } });
    root.addEventListener('keydown', e => { const t = e.target.closest?.('[data-e]'); if (t && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); t.blur(); } });
    const beforePrint = () => { if (made && !made.error && !document.getElementById('ps-print')) B.placeSheets(made.sheets, made.W, made.H); };
    let resize = 0;
    const onResize = () => { cancelAnimationFrame(resize); resize = requestAnimationFrame(size); };
    addEventListener('beforeprint', beforePrint); addEventListener('afterprint', B.clearSheets); addEventListener('resize', onResize);
    drawControls(); update();
    return () => { alive = false; clearTimeout(timer); watch?.disconnect(); removeEventListener('beforeprint', beforePrint); removeEventListener('afterprint', B.clearSheets); removeEventListener('resize', onResize); B.clearSheets(); B.benchEl().remove(); };
  }

  // Words the owner of this device changed, kept apart from the lessons: {document id: {block id: text}}. The oldest go first.
  const EDITS = 'fot-print-edits';
  const editsOf = id => (store.get(EDITS, {}) || {})[id] || {};
  function edit(id, key, text) {
    const all = store.get(EDITS, {}) || {}, mine = { ...all[id], [key]: text };
    delete all[id]; all[id] = mine;
    for (const old of Object.keys(all).slice(0, -30)) delete all[old];
    if (!store.set(EDITS, all)) toast('This change could not be saved on the device.');
  }
  const forget = id => { const all = store.get(EDITS, {}) || {}; delete all[id]; store.set(EDITS, all); };
  return Object.freeze({ PAPERS, LEAST, blockHTML, pour, fitPour, pageHTML, picture, PAPER, fresh, churchHTML, sheetHTML, foldSheets, field, studio, editsOf, edit, forget });
})();
