// Shared 16:9 slide renderer: Preview, Live Output and fot-live.html all draw with this file,
// on the same 1280×720 canvas, so the operator sees exactly what the congregation sees.
// Text is only ever set with textContent. Scripture and hymn text is marked translate="no".
// A drawing slide carries only its number; js/visuals.js draws it from the data shipped with the app.
const FOTSlides = (() => {
  const WIDTH = 1280, HEIGHT = 720, CHARS = 46, LINES = 8;

  // Split long text into slide-sized pages without shrinking the projected letters.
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
  const SCRIPTURE = Object.freeze({ max: 84, together: 60, min: 48 });
  // Letters hang a few pixels past their line box, so only more than a fifth of a line counts as overflow.
  // A real overflow is always at least one whole line.
  const spills = (body, size) => body.scrollHeight - body.clientHeight > size * .2;
  const verseLines = verses => verses.map(x => x.label + ' ' + x.text).join('\n');
  // Measures on a hidden copy of the real canvas. Without a page (tests in Node) it estimates.
  function meter(doc = typeof document === 'undefined' ? null : document) {
    if (!doc?.body?.getBoundingClientRect) {
      return { fits: (heading, text, size) => text.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / Math.floor(2500 / size))), 0) <= Math.floor(590 / (size * 1.25)), done() {} };
    }
    const host = doc.createElement('div');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;height:720px;visibility:hidden';
    const canvas = doc.createElement('div'), main = doc.createElement('div'), title = doc.createElement('h2'), body = doc.createElement('div');
    canvas.className = 'fot-canvas'; main.className = 'fot-main fot-kind-scripture'; title.className = 'fot-heading'; body.className = 'fot-body';
    main.append(title, body); canvas.append(main); host.append(canvas); doc.body.append(host);
    return { fits(heading, text, size) { title.textContent = heading; body.textContent = text; body.style.fontSize = size + 'px'; return !spills(body, size); },
      done() { host.remove(); } };
  }
  // verses: [{ label, text }]. Returns groups of verses; a verse too long for one slide is cut at word ends.
  function scripturePages(verses, headingFor, doc) {
    const m = meter(doc), pages = [];
    let batch = [];
    const flush = () => { if (batch.length) pages.push(batch); batch = []; };
    for (const verse of verses) {
      const next = [...batch, verse];
      if (m.fits(headingFor(next), verseLines(next), SCRIPTURE.together)) { batch = next; continue; }
      flush();
      if (m.fits(headingFor([verse]), verseLines([verse]), SCRIPTURE.min)) { batch = [verse]; continue; }
      const words = verse.text.split(/\s+/).filter(Boolean);
      let start = 0, first = true;
      while (start < words.length) {
        // Aim for parts of similar length, so the last slide is not left with a few words.
        const rest = words.slice(start);
        const fits = n => m.fits(headingFor([verse]), (first ? verse.label + ' ' : '') + rest.slice(0, n).join(' '), SCRIPTURE.min);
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
  const BACKGROUNDS = Object.freeze([['classic', 'Classic Dark'], ['olive', 'Olive'], ['parchment', 'Parchment / Cream'], ['sky', 'Sky'],
    ['dawn', 'Gradient: Dawn'], ['deep', 'Gradient: Deep Blue'], ['forest', 'Gradient: Forest'],
    ['cross', 'Graphic: Cross and Light'], ['hills', 'Graphic: Hills'], ['vine', 'Graphic: Vine Corners']]);

  const standbyText = { 'logo': 'Foundation of Truth', 'god-bless': 'God Bless', 'happy-birthday': 'Happy Birthday' };

  function create(box, { muted = true, doc = document } = {}) {
    const el = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    box.classList.add('fot-stage');
    const canvas = el('div', 'fot-canvas'), main = el('div', 'fot-main'), black = el('div', 'fot-black'), alert = el('div', 'fot-alert');
    black.hidden = true; alert.hidden = true;
    canvas.append(main, black, alert); box.replaceChildren(canvas);
    let mainKey = null, alertKey = null, media = null, urls = [];
    const scale = () => {
      const s = Math.min(box.clientWidth / WIDTH, box.clientHeight / HEIGHT) || 0;
      canvas.style.transform = `translate(${(box.clientWidth - WIDTH * s) / 2}px,${(box.clientHeight - HEIGHT * s) / 2}px) scale(${s})`;
    };
    // Sizing again on resize also covers a style sheet or font that arrives after the first draw.
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { scale(); fit(); }) : null;
    observer?.observe(box); scale();
    doc.fonts?.ready.then(() => fit());

    function release() {
      if (media) { media.pause?.(); media.removeAttribute('src'); media = null; }
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    }
    function source(slide) {
      if (slide.blob) { const u = URL.createObjectURL(slide.blob); urls.push(u); return u; }
      return slide.url || '';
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
        media = el('iframe', 'fot-media-fill'); media.title = slide.heading || 'YouTube'; media.src = slide.url;
        media.setAttribute('allow', 'autoplay; encrypted-media; fullscreen'); media.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        main.append(media); return;
      }
      if (slide.heading) main.append(el(slide.kind === 'title' ? 'h1' : 'h2', 'fot-heading', slide.heading));
      if (slide.body) main.append(slide.numbers ? numbered(slide) : el('div', 'fot-body', slide.body));
      if (slide.rows) {
        const table = el('table', 'fot-table');
        slide.rows.forEach((cells, i) => { const tr = el('tr'); tr.append(...cells.map(cell => el(i ? 'td' : 'th', '', cell))); table.append(tr); });
        main.append(table);
      }
      if (slide.footer) main.append(el('p', 'fot-footer', slide.footer));
      fit();
    }
    // Pagination should make this unnecessary; it only guards against clipped words.
    function fit() {
      const table = main.querySelector?.('.fot-table');
      // A long table gets smaller letters; no row is cut off.
      if (table?.clientHeight) { table.style.fontSize = ''; for (let size = 32; size > 18 && main.scrollHeight > main.clientHeight + 1; size -= 2) table.style.fontSize = size - 2 + 'px'; }
      const body = main.querySelector?.('.fot-body');
      if (!body || !body.clientHeight) return;
      body.style.fontSize = '';
      // Scripture takes the largest size that fits.
      if (main.classList.contains('fot-kind-scripture')) {
        let size = SCRIPTURE.max;
        do body.style.fontSize = size + 'px'; while (spills(body, size) && (size -= 2) >= 24);
        return;
      }
      // Hymns also shrink a little so that a long lyric line stays on one line.
      const hymn = main.classList.contains('fot-kind-hymn');
      const tooWide = () => { body.style.whiteSpace = 'pre'; const wide = body.scrollWidth > body.clientWidth + 1; body.style.whiteSpace = ''; return wide; };
      for (let size = 44; size >= 28 && (body.scrollHeight > body.clientHeight + 1 || (hymn && size >= 34 && tooWide())); size -= 2) body.style.fontSize = size + 'px';
    }
    function room() {
      const kind = main.classList.contains('fot-kind-scripture') || main.classList.contains('fot-kind-hymn');
      main.style.bottom = kind && !alert.hidden && alert.offsetHeight ? alert.offsetHeight + 46 + 'px' : '';
      fit();
    }
    // Blobs cannot be compared as text, so a short signature stands in for them.
    const signature = item => item && { ...item, blob: item.blob ? item.blob.size + item.blob.type + (item.mediaId || '') : null,
      background: item.background && { ...item.background, blob: item.background.blob ? item.background.blob.size + (item.background.mediaId || '') : null } };
    function set({ screen = 'slide', slide = null, standby = null, alert: note = null } = {}) {
      const key = JSON.stringify([signature(standby), signature(slide)]);
      if (key !== mainKey) { mainKey = key; draw(slide, standby); room(); }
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
    return { set, toggleMedia, scale, dispose() { observer?.disconnect(); release(); box.replaceChildren(); } };
  }
  return Object.freeze({ paginate, scripturePages, SCRIPTURE, create, BACKGROUNDS, WIDTH, HEIGHT, CHARS, LINES });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTSlides;
