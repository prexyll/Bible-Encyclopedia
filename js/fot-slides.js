// Shared 16:9 slide renderer: Preview, Live Output and fot-live.html all draw with this file,
// on the same 1280×720 canvas, so the operator sees exactly what the congregation sees.
// Text is only ever set with textContent. Scripture and hymn text is marked translate="no".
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
      main.translate = !(slide.kind === 'scripture' || slide.kind === 'hymn');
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
      if (slide.body) main.append(el('div', 'fot-body', slide.body));
      if (slide.footer) main.append(el('p', 'fot-footer', slide.footer));
      fit();
    }
    // Pagination should make this unnecessary; it only guards against clipped words.
    function fit() {
      const body = main.querySelector?.('.fot-body');
      if (!body || !body.clientHeight) return;
      body.style.fontSize = '';
      // Hymns also shrink a little so that a long lyric line stays on one line.
      const hymn = main.classList.contains('fot-kind-hymn');
      const tooWide = () => { body.style.whiteSpace = 'pre'; const wide = body.scrollWidth > body.clientWidth + 1; body.style.whiteSpace = ''; return wide; };
      for (let size = 44; size >= 28 && (body.scrollHeight > body.clientHeight + 1 || (hymn && size >= 34 && tooWide())); size -= 2) body.style.fontSize = size + 'px';
    }
    // Blobs cannot be compared as text, so a short signature stands in for them.
    const signature = item => item && { ...item, blob: item.blob ? item.blob.size + item.blob.type + (item.mediaId || '') : null,
      background: item.background && { ...item.background, blob: item.background.blob ? item.background.blob.size + (item.background.mediaId || '') : null } };
    function set({ screen = 'slide', slide = null, standby = null, alert: note = null } = {}) {
      const key = JSON.stringify([signature(standby), signature(slide)]);
      if (key !== mainKey) { mainKey = key; draw(slide, standby); }
      black.hidden = screen !== 'black';
      if (screen === 'black') media?.pause?.();
      const nextAlert = JSON.stringify(note);
      if (nextAlert !== alertKey) {
        alertKey = nextAlert; alert.replaceChildren(); alert.hidden = !note?.text;
        alert.className = 'fot-alert' + (note?.mode === 'scroll' ? ' fot-alert-scroll' : '');
        if (note?.text) { const s = el('span', '', note.text); s.lang = note.lang || 'en'; alert.append(s); }
      }
    }
    function toggleMedia() {
      if (!media || !media.play) return;
      if (media.paused) media.play().catch(() => {}); else media.pause();
    }
    return { set, toggleMedia, scale, dispose() { observer?.disconnect(); release(); box.replaceChildren(); } };
  }
  return Object.freeze({ paginate, create, BACKGROUNDS, WIDTH, HEIGHT, CHARS, LINES });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTSlides;
