// Shared slide renderer: Preview, Live Output and fot-live.html all draw with this file, on a canvas of the
// same shape (1280×720 for 16:9, otherwise the projector's), so the operator sees what the congregation sees.
// Text is only ever set with textContent. Scripture and hymn text is marked translate="no".
// A drawing slide carries only its number; js/visuals.js draws it from the data shipped with the app.
const FOTSlides = (() => {
  const WIDTH = 1280, HEIGHT = 720, CHARS = 46, LINES = 8;
  // Letter sizes in canvas pixels (×0.75 gives points on a standard slide: 60 is 45 pt). Teaching text is split
  // into more slides at these sizes; it is made smaller only if a single piece could not otherwise be shown.
  const TEXT = Object.freeze({ size: 60, max: 72, floor: 32 });
  // A hymn part stays on one slide if it fits at "keep"; long lyric lines shrink no further than "wide" before wrapping.
  const HYMN = Object.freeze({ max: 72, keep: 46, wide: 46 });
  const TABLE = Object.freeze({ size: 44, max: 56, floor: 24, rows: 6 });

  // ---------- the slide's shape ----------
  // A+ and A- make the slide smaller or larger in canvas pixels, so the letters on the screen grow or shrink,
  // and the text is divided again for it.
  const ZOOMS = Object.freeze([.7, .8, .9, 1, 1.1, 1.2, 1.3, 1.4]);
  // The slide has the shape of the screen and about the area of 1280×720, so the letters are as large as that
  // screen allows: 4:3 is 1109×831, 16:10 is 1214×759, 21:9 is 1466×628. Very wide screens keep 600 of height.
  function shapeFor(width, height, zoom = 1) {
    const aspect = Math.min(3.6, Math.max(1, width > 0 && height > 0 ? width / height : WIDTH / HEIGHT));
    const tall = Math.max(600, Math.sqrt(WIDTH * HEIGHT / aspect));
    return { width: Math.round(tall * aspect / zoom), height: Math.round(tall / zoom) };
  }
  // The shape text is divided for and Preview is drawn in: the projector window's, once it has reported it.
  let current = shapeFor(WIDTH, HEIGHT);
  const setShape = next => { current = next; };
  function size(canvas, shape) {
    canvas.style.width = shape.width + 'px'; canvas.style.height = shape.height + 'px';
    // The safe margin is a twentieth of the slide on every side.
    canvas.style.setProperty('--pad-x', Math.round(shape.width / 20) + 'px');
    canvas.style.setProperty('--pad-y', Math.round(shape.height / 20) + 'px');
  }

  // Split long text into slide-sized pages without shrinking the projected letters.
  // A lesson's **bold**, ~~italic~~ and __underlined__ words (js/core.js) as elements. The projector window has no js/core.js.
  const MARK = /(\*\*|~~|__)(?=\S)([^\n]*?\S)\1/, TAG = { '**': 'strong', '~~': 'em', __: 'u' };
  function write(node, text) {
    let rest = String(text ?? '').replace(/(\*\*|~~|__) \1/g, ' '), m;
    if (!MARK.test(rest)) { node.textContent = text ?? ''; return node; }
    node.replaceChildren();
    while ((m = MARK.exec(rest))) { node.append(rest.slice(0, m.index), write(node.ownerDocument.createElement(TAG[m[1]]), m[2])); rest = rest.slice(m.index + m[0].length); }
    node.append(rest);
    return node;
  }
  function paginate(text, { chars = CHARS, lines = LINES } = {}) {
    const pages = [];
    let page = [], used = 0;
    const flush = () => { if (page.length) pages.push(page.join('\n')); page = []; used = 0; };
    for (const paragraph of String(text ?? '').split('\n')) {
      const need = Math.max(1, Math.ceil(paragraph.length / chars));
      if (used + need <= lines) { page.push(paragraph); used += need; continue; }
      if (need <= lines) { flush(); page.push(paragraph); used = need; continue; }
      let part = '';
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        if (part && used + Math.ceil((part.length + word.length + 1) / chars) > lines) {
          page.push(part); flush(); part = '';
        }
        part += (part ? ' ' : '') + word;
      }
      if (part) { page.push(part); used += Math.ceil(part.length / chars); }
    }
    flush();
    return pages;
  }

  // ---------- Scripture: as large as fits; more slides rather than small letters ----------
  // Canvas pixels (a 1920×1080 projector shows them 1.5 times larger).
  const SCRIPTURE = Object.freeze({ max: 96, together: 68, min: 60 });
  // Letters hang a few pixels past their line box, so only more than a fifth of a line counts as overflow.
  // A real overflow is always at least one whole line.
  const spills = (body, size) => body.scrollHeight - body.clientHeight > size * .2;
  const verseLines = verses => verses.map(x => x.label + ' ' + x.text).join('\n');
  const canMeasure = (doc = typeof document === 'undefined' ? null : document) => Boolean(doc?.body?.getBoundingClientRect);
  // Whether the slide's parts are taller together than the room inside its margins.
  function over(main) {
    const view = main.ownerDocument.defaultView, css = view.getComputedStyle(main), kids = [...main.children];
    const tall = kids.reduce((n, k) => n + k.offsetHeight, 0) + (parseFloat(css.rowGap) || 0) * Math.max(0, kids.length - 1);
    return tall > main.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  }
  // A hidden copy of the real slide, for measuring.
  function stage(doc, kind) {
    const el = (tag, cls) => { const n = doc.createElement(tag); if (cls) n.className = cls; return n; };
    const host = el('div'), canvas = el('div', 'fot-canvas'), main = el('div', 'fot-main fot-kind-' + kind);
    host.style.cssText = `position:fixed;left:-20000px;top:0;width:${current.width}px;height:${current.height}px;visibility:hidden`;
    size(canvas, current);
    canvas.append(main); host.append(canvas); doc.body.append(host);
    return { el, main, done() { host.remove(); } };
  }
  function textStage(doc, kind) {
    const s = stage(doc, kind), title = s.el('h2', 'fot-heading'), body = s.el('div', 'fot-body'), foot = s.el('p', 'fot-footer');
    return { done: s.done, fits(heading, text, size, footer = '') {
      title.textContent = heading; write(body, text); body.style.fontSize = size + 'px'; foot.textContent = footer;
      s.main.replaceChildren(...[heading ? title : null, body, footer ? foot : null].filter(Boolean));
      return !spills(body, size) && !over(s.main);
    } };
  }
  // Measures on a hidden copy of the real canvas. Without a page (tests in Node) it estimates.
  function meter(doc = typeof document === 'undefined' ? null : document) {
    if (!canMeasure(doc)) {
      return { fits: (heading, text, size) => text.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / Math.floor(2500 / size))), 0) <= Math.floor(590 / (size * 1.25)), done() {} };
    }
    return textStage(doc, 'scripture');
  }

  // Cuts words that cannot fit one slide, at word ends. Returns the pieces.
  function cut(text, fits) {
    const pieces = [];
    let part = '';
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const joined = part ? part + ' ' + word : word;
      if (!part || fits(joined)) { part = joined; continue; }
      pieces.push(part); part = word;
    }
    if (part) pieces.push(part);
    return pieces;
  }
  // Teaching text: whole paragraphs together while they fit; a long one is cut at the ends of sentences.
  // Every word is kept, and the writer's own line breaks stay.
  function textPages(heading, text, footer = '', doc = document) {
    const m = textStage(doc, 'text'), pages = [];
    let page = [];
    const fits = lines => m.fits(heading, lines.join('\n'), TEXT.size, footer);
    const flush = () => { if (page.some(x => x.trim())) pages.push(page.join('\n')); page = []; };
    for (const paragraph of String(text ?? '').split('\n')) {
      if (fits([...page, paragraph])) { page.push(paragraph); continue; }
      if (fits([paragraph])) { flush(); page = [paragraph]; continue; }
      let line = '';
      const close = () => { if (line) page.push(line); line = ''; flush(); };
      for (const sentence of paragraph.split(/(?<=[.!?]["”’)]*)\s+/).filter(Boolean)) {
        const joined = line ? line + ' ' + sentence : sentence;
        if (fits([...page, joined])) { line = joined; continue; }
        close();
        if (fits([sentence])) { line = sentence; continue; }
        const parts = cut(sentence, part => fits([part]));
        parts.slice(0, -1).forEach(part => pages.push(part));
        line = parts[parts.length - 1] || '';
      }
      if (line) page.push(line);
    }
    flush(); m.done();
    return pages;
  }
  // Hymns: a verse or chorus stays on one slide when it can; otherwise it is divided between lyric lines.
  function hymnPages(heading, text, footer = '', doc = document) {
    const m = textStage(doc, 'hymn'), pages = [];
    const fits = lines => m.fits(heading, lines.join('\n'), HYMN.keep, footer);
    const lines = String(text ?? '').split('\n');
    if (fits(lines)) pages.push(lines.join('\n'));
    else {
      // Slides of similar length, so the last one is not left with a single line.
      let most = 0;
      for (let page = [], i = 0; i < lines.length; i++) {
        if (page.length && !fits([...page, lines[i]])) page = [];
        page.push(lines[i]); most = Math.max(most, page.length);
      }
      const each = Math.ceil(lines.length / Math.ceil(lines.length / Math.max(1, most)));
      let page = [];
      const flush = () => { if (page.some(x => x.trim())) pages.push(page.join('\n')); page = []; };
      for (const line of lines) {
        if (page.length && (page.length >= each || !fits([...page, line]))) flush();
        if (!page.length && !fits([line])) { cut(line, part => fits([part])).forEach(part => pages.push(part)); continue; }
        page.push(line);
      }
      flush();
    }
    m.done();
    return pages;
  }
  // A table keeps its letter size and gets more slides; the first row is the heading and repeats.
  function tablePages(heading, [head, ...rows], footer = '', doc = document) {
    const s = stage(doc, 'table'), title = s.el('h2', 'fot-heading'), table = s.el('table', 'fot-table'), foot = s.el('p', 'fot-footer');
    title.textContent = heading; foot.textContent = footer;
    s.main.append(...[heading ? title : null, table, footer ? foot : null].filter(Boolean));
    const fits = batch => {
      table.replaceChildren(...[head, ...batch].map((cells, i) => { const tr = s.el('tr'); tr.append(...cells.map(cell => { const c = s.el(i ? 'td' : 'th'); return write(c, cell); })); return tr; }));
      return !over(s.main);
    };
    const groups = [];
    let batch = [];
    const flush = () => { if (batch.length) groups.push([head, ...batch]); batch = []; };
    for (const [i, row] of rows.entries()) {
      // A seventh row joins the slide when it is the last one and there is room, rather than standing alone.
      const full = batch.length >= TABLE.rows && !(i === rows.length - 1 && batch.length === TABLE.rows);
      if (batch.length && (full || !fits([...batch, row]))) flush();
      batch.push(row);
    }
    flush(); s.done();
    return groups;
  }

  // verses: [{ label, text }]. Returns groups of verses; a verse too long for one slide is cut at word ends.
  function scripturePages(verses, headingFor, doc, footer = '') {
    const m = meter(doc), pages = [];
    let batch = [];
    const flush = () => { if (batch.length) pages.push(batch); batch = []; };
    for (const verse of verses) {
      const next = [...batch, verse];
      if (m.fits(headingFor(next), verseLines(next), SCRIPTURE.together, footer)) { batch = next; continue; }
      flush();
      if (m.fits(headingFor([verse]), verseLines([verse]), SCRIPTURE.min, footer)) { batch = [verse]; continue; }
      const words = verse.text.split(/\s+/).filter(Boolean);
      let start = 0, first = true;
      while (start < words.length) {
        // Aim for parts of similar length, so the last slide is not left with a few words.
        const rest = words.slice(start);
        const fits = n => m.fits(headingFor([verse]), (first ? verse.label + ' ' : '') + rest.slice(0, n).join(' '), SCRIPTURE.min, footer);
        let low = 1, high = rest.length;
        while (low < high) { const mid = Math.ceil((low + high) / 2); if (fits(mid)) low = mid; else high = mid - 1; }
        const take = low >= rest.length ? rest.length : Math.min(low, Math.ceil(rest.length / Math.ceil(rest.length / low)));
        pages.push([{ ...verse, text: rest.slice(0, take).join(' '), continued: !first }]);
        start += take; first = false;
      }
    }
    flush(); m.done();
    return pages;
  }

  // Original backgrounds drawn in css/fot-stage.css. "light" ones use dark letters.
  const YOUTUBE = /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/;
  const BACKGROUNDS = Object.freeze([['classic', 'Classic Dark'], ['olive', 'Olive'], ['parchment', 'Parchment / Cream'], ['sky', 'Sky'],
    ['dawn', 'Gradient: Dawn'], ['deep', 'Gradient: Deep Blue'], ['forest', 'Gradient: Forest'],
    ['cross', 'Graphic: Cross and Light'], ['hills', 'Graphic: Hills'], ['vine', 'Graphic: Vine Corners']]);

  const standbyText = { 'logo': 'Foundation of Truth', 'god-bless': 'God Bless', 'happy-birthday': 'Happy Birthday' };

  // "follow": the projector window takes its shape from its own size, at once, before the text is divided again.
  function create(box, { muted = true, doc = document, follow = false } = {}) {
    const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    box.classList.add('fot-stage');
    const canvas = el('div', 'fot-canvas'), main = el('div', 'fot-main'), black = el('div', 'fot-black'), alert = el('div', 'fot-alert');
    black.hidden = true; alert.hidden = true;
    canvas.append(main, black, alert); box.replaceChildren(canvas);
    let mainKey = null, alertKey = null, media = null, urls = [], zoom = 1, shape = null;
    const wanted = () => follow ? shapeFor(box.clientWidth, box.clientHeight, zoom) : current;
    const scale = () => {
      shape = wanted();
      size(canvas, shape);
      const s = Math.min(box.clientWidth / shape.width, box.clientHeight / shape.height) || 0;
      canvas.style.transform = `translate(${(box.clientWidth - shape.width * s) / 2}px,${(box.clientHeight - shape.height * s) / 2}px) scale(${s})`;
    };
    // Sizing again on resize also covers a style sheet or font that arrives after the first draw.
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { scale(); fit(); }) : null;
    observer?.observe(box); scale();
    // A web font that arrives after a slide is drawn changes its size, so it is measured again.
    const refit = () => fit();
    doc.fonts?.ready.then(refit);
    doc.fonts?.addEventListener?.('loadingdone', refit);

    function release() {
      if (media) { media.pause?.(); media.removeAttribute('src'); media = null; }
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    }
    // A saved or imported schedule can hold any words: only YouTube's own player address is ever opened (v267, docs/v267/SECURITY.md).
    function source(slide) {
      if (slide.blob) { const u = URL.createObjectURL(slide.blob); urls.push(u); return u; }
      return '';
    }
    function paint(behind) {
      canvas.querySelectorAll('.fot-photo-bg').forEach(n => n.remove());
      const id = behind?.id === 'photo' && behind.blob ? 'photo' : BACKGROUNDS.some(b => b[0] === behind?.id) ? behind.id : 'classic';
      canvas.dataset.bg = id;
      canvas.dataset.overlay = id === 'photo' ? behind.overlay : '';
      if (id !== 'photo') return;
      // The photo fills the 16:9 slide and is cropped, never stretched; a shade keeps the words readable.
      const layer = el('div', 'fot-photo-bg'), img = el('img');
      img.src = source(behind); img.alt = ''; layer.append(img); canvas.prepend(layer);
    }
    // Verse numbers get their own colour; the words stay plain text.
    function numbered(slide) {
      const body = el('div', 'fot-body');
      let next = 0;
      slide.body.split('\n').forEach((line, i) => {
        if (i) body.append('\n');
        const label = slide.numbers[next];
        if (label && line.startsWith(label + ' ')) { next++; body.append(el('span', 'fot-verse-no', label), line.slice(label.length)); } else body.append(line);
      });
      return body;
    }
    // Nothing on a drawing is clickable for the congregation, and nothing in it may run.
    function safe(holder, step) {
      holder.querySelectorAll?.('a').forEach(a => a.replaceWith(...a.childNodes));
      holder.querySelectorAll?.('script,foreignObject,iframe').forEach(n => n.remove());
      holder.querySelectorAll?.('*').forEach(n => { for (const name of n.getAttributeNames()) if (name.startsWith('on')) n.removeAttribute(name); });
      // A prophecy drawing shown step by step: later parts are hidden and earlier ones are faded.
      if (step) holder.querySelectorAll?.('.part').forEach(g => { const at = Number(g.getAttribute('data-p')); g.style.opacity = at > step ? '0' : at < step ? '.5' : '1'; });
    }
    function draw(slide, standby) {
      release(); main.replaceChildren(); main.className = 'fot-main';
      paint((standby || slide)?.background);
      if (standby) {
        main.classList.add('fot-standby', 'fot-standby-' + standby.kind);
        if (standby.kind === 'logo') { const img = el('img', 'fot-logo'); img.src = 'icon.svg'; img.alt = ''; main.append(img); }
        const h = el('h1', '', standby.message || standbyText[standby.kind] || ''); h.lang = standby.lang || 'en'; main.append(h);
        return;
      }
      if (!slide) return;
      main.classList.add('fot-kind-' + slide.kind);
      main.lang = slide.lang === 'tl' ? 'fil' : slide.lang || 'en';
      main.translate = !(slide.kind === 'scripture' || slide.kind === 'hymn' || slide.kind === 'visual' || slide.kind === 'art');
      if (slide.kind === 'visual') {
        const holder = el('div', 'fot-visual-slide');
        for (const [name, value] of Object.entries(slide.colors || {})) if (/^#[0-9a-f]{3,8}$/i.test(value)) holder.style.setProperty('--' + name, value);
        holder.innerHTML = typeof FOTVisuals === 'undefined' ? '' : FOTVisuals.svg(slide.visual);
        safe(holder);
        main.append(holder); return;
      }
      // A map or chart made by the app (js/fot-library-art.js) or one of its own drawings.
      if (slide.kind === 'art') {
        if (slide.heading) main.append(el('h2', 'fot-heading', slide.heading));
        const holder = el('div', 'fot-art');
        for (const [name, value] of Object.entries(slide.colors || {})) if (/^#[0-9a-f]{3,8}$/i.test(value)) holder.style.setProperty('--' + name, value);
        holder.innerHTML = typeof slide.art === 'string' && slide.art.startsWith('<svg') ? slide.art : '';
        safe(holder, slide.step);
        main.append(holder);
        if (slide.footer) main.append(el('p', 'fot-footer', slide.footer));
        return;
      }
      if (slide.kind === 'photo') { const img = el('img', 'fot-media-fill'); img.src = source(slide); img.alt = slide.heading || ''; main.append(img); return; }
      if (slide.kind === 'video' || slide.kind === 'audio') {
        media = el(slide.kind, 'fot-media-fill'); media.src = source(slide); media.controls = true; media.muted = muted;
        media.preload = 'metadata'; media.setAttribute('playsinline', '');
        if (slide.kind === 'audio') main.append(el('h1', '', slide.heading || 'Audio'));
        main.append(media); return;
      }
      if (slide.kind === 'youtube') {
        media = el('iframe', 'fot-media-fill'); media.title = slide.heading || 'YouTube'; if (YOUTUBE.test(slide.url)) media.src = slide.url;
        media.setAttribute('allow', 'autoplay; encrypted-media; fullscreen'); media.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        main.append(media); return;
      }
      if (slide.heading) main.append(el(slide.kind === 'title' ? 'h1' : 'h2', 'fot-heading', slide.heading));
      if (slide.body) main.append(slide.numbers ? numbered(slide) : slide.marks ? write(el('div', 'fot-body'), slide.body) : el('div', 'fot-body', slide.body));
      if (slide.kind === 'hymn') main.querySelector('.fot-body')?.setAttribute('dir', 'auto'); // songs in Hebrew, Arabic and so on
      if (slide.rows) {
        const table = el('table', 'fot-table');
        slide.rows.forEach((cells, i) => { const tr = el('tr'); tr.append(...cells.map(cell => slide.marks ? write(el(i ? 'td' : 'th'), cell) : el(i ? 'td' : 'th', '', cell))); table.append(tr); });
        main.append(table);
      }
      if (slide.footer) main.append(el('p', 'fot-footer', slide.footer));
      fit();
    }
    // Splitting into slides should make shrinking unnecessary; it guards against clipped words, for example
    // while an announcement takes the bottom of the screen.
    function fit() {
      if (!main.clientHeight) return;
      const heading = main.querySelector('h1,h2'), table = main.querySelector('.fot-table');
      // A table takes the largest size that fits both ways: many columns or a very tall row get smaller letters.
      if (table) {
        let size = TABLE.max;
        const css = doc.defaultView.getComputedStyle(main), room = main.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
        do table.style.fontSize = size + 'px'; while ((over(main) || table.offsetWidth > room + 1) && (size -= 2) >= TABLE.floor);
      }
      // A title or standby message that is too tall is made smaller.
      if (heading?.tagName === 'H1') {
        heading.style.fontSize = '';
        for (let size = parseFloat(doc.defaultView.getComputedStyle(heading).fontSize); size > 36 && over(main); size -= 4) heading.style.fontSize = size - 4 + 'px';
      }
      const body = main.querySelector('.fot-body');
      if (!body || main.classList.contains('fot-kind-title')) return;
      const scripture = main.classList.contains('fot-kind-scripture'), hymn = main.classList.contains('fot-kind-hymn');
      // Hymns also shrink a little so that a long lyric line stays on one line.
      const tooWide = () => { body.style.whiteSpace = 'pre'; const wide = body.scrollWidth > body.clientWidth + 1; body.style.whiteSpace = ''; return wide; };
      // The largest size that fits, from the top of the range down.
      let size = scripture ? SCRIPTURE.max : hymn ? HYMN.max : TEXT.max;
      const apply = () => {
        body.style.fontSize = size + 'px';
        // A teaching heading grows with its words.
        if (heading?.tagName === 'H2' && !scripture) heading.style.fontSize = Math.max(48, Math.round(size * .75)) + 'px';
      };
      apply();
      const floor = scripture ? 24 : TEXT.floor;
      while (size > floor && (spills(body, size) || over(main) || (hymn && size > HYMN.wide && tooWide()))) { size -= 2; apply(); }
    }
    function room() {
      // Words move up above an announcement; drawings and pictures keep their place.
      const kind = ['scripture', 'hymn', 'text', 'table', 'title'].some(k => main.classList.contains('fot-kind-' + k));
      main.style.bottom = kind && !alert.hidden && alert.offsetHeight ? alert.offsetHeight + 46 + 'px' : '';
      fit();
    }
    // Blobs cannot be compared as text, so a short signature stands in for them.
    const signature = item => item && { ...item, blob: item.blob ? item.blob.size + item.blob.type + (item.mediaId || '') : null,
      background: item.background && { ...item.background, blob: item.background.blob ? item.background.blob.size + (item.background.mediaId || '') : null } };
    function set({ screen = 'slide', slide = null, standby = null, alert: note = null, zoom: letters = 1 } = {}) {
      zoom = ZOOMS.includes(letters) ? letters : 1;
      const next = wanted(), reshaped = !shape || next.width !== shape.width || next.height !== shape.height;
      if (reshaped) scale();
      const key = JSON.stringify([signature(standby), signature(slide)]);
      if (key !== mainKey) { mainKey = key; draw(slide, standby); room(); } else if (reshaped) room();
      black.hidden = screen !== 'black';
      if (screen === 'black') media?.pause?.();
      const nextAlert = JSON.stringify(note);
      if (nextAlert !== alertKey) {
        alertKey = nextAlert; alert.replaceChildren(); alert.hidden = !note?.text;
        alert.className = 'fot-alert' + (note?.mode === 'scroll' ? ' fot-alert-scroll' : '');
        if (note?.text) { const s = el('span', '', note.text); s.lang = note.lang || 'en'; alert.append(s); }
        room();
      }
    }
    function toggleMedia() {
      if (!media || !media.play) return;
      if (media.paused) media.play().catch(() => {}); else media.pause();
    }
    return { set, toggleMedia, scale, dispose() { observer?.disconnect(); doc.fonts?.removeEventListener?.('loadingdone', refit); release(); box.replaceChildren(); } };
  }
  return Object.freeze({ paginate, scripturePages, textPages, hymnPages, tablePages, canMeasure, SCRIPTURE, TEXT, HYMN, TABLE, ZOOMS, shapeFor, setShape, shape: () => current, create, BACKGROUNDS, WIDTH, HEIGHT, CHARS, LINES });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTSlides;
