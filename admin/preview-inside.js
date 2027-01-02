// This runs inside the preview window, in the real app (the working copy under /app/). It puts the lesson that is being
// edited into the app's own data in memory and asks the app to draw it: the page, Teaching Mode, the slides and the print
// pages are the app's own code. Nothing is stored, and the next opening of the window starts from the saved lessons.
window.FOTPreview = (() => {
  const NEW = '9999'; // a lesson that has no number yet
  const DATA = {
    lesson: [['lessons', 'curriculum'], () => LESSONS, x => x[0]], theology: [['theology'], () => THEOLOGY, x => x.n], topic: [['discipleship'], () => TOPIC_LESSONS, x => x.slug],
    disciple: [['discipleship'], () => DISCIPLESHIP.steps, x => x.step], jesus: [['jesus'], () => JESUS_LESSONS, x => x.n], study: [['jesus', 'related'], () => RELATED_STUDIES, x => x.id],
    note: [['links', 'bibleNotes'], () => PASSAGE_NOTES, x => x.slug], calendar: [['calendarLessons'], () => FOT_CALENDAR_LESSONS, x => x.id], bcad: [['bcAd'], () => FOT_BC_AD_LESSONS, x => x.id],
    bh: [['bibleHistory'], () => FOT_BIBLE_HISTORY_LESSONS, x => x.id], history: [['historicalStudies', 'churchHistory'], () => FOT_HISTORICAL_STUDIES, x => x.id], daniel: [['lessons'], () => [FOT_DANIEL_LESSON], () => 'daniel'],
    five: [['lessons'], () => [FOT_GOSPEL_FIVE_THINGS], () => 'five'], road: [['lessons'], () => FOT_GOSPEL_ROADS, x => x.id], standards: [['lessons'], () => [FOT_GOSPEL_STANDARDS], () => 'standards'],
  };
  const SLIDES = ['present', 'lessonText', 'showLibrary'];
  const needs = groups => loadLater(groups.filter(g => Object.hasOwn(LATER, g)));
  // The new words go into the record the app already holds, so that everything in the app that points to it follows.
  function put(target, record) {
    if (Array.isArray(target)) { target.splice(0, target.length, ...record); return; }
    for (const k of Object.keys(target)) if (!(k in record)) delete target[k];
    Object.assign(target, record);
  }
  // Teaching Mode stays inside this window; “Full screen” is the button above it.
  Object.defineProperty(document.documentElement, 'requestFullscreen', { value: undefined });
  // While the owner types in the editor, the app in this window never takes the keyboard.
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (...a) { if (parent === window || parent.document.activeElement === frameElement) focus.apply(this, a); };
  const copy = x => JSON.parse(JSON.stringify(x));
  let stages = [], box = null, printing = false, teaching = false;

  function slidesOff() { stages.forEach(s => s.dispose()); stages = []; box?.remove(); box = null; }
  // Every slide of the lesson, one below the other, drawn by the app's own slide drawing.
  async function slides(request) {
    await needs(SLIDES);
    for (const name of ['fot-stage', 'phone-show']) loadStyle(name);
    FOTSlides.setShape(FOTSlides.shapeFor(1600, 900, 1));
    const made = await FOTContent.build({ background: { id: 'classic' }, ...request }, LANG, { approved: true, hymn: () => request.hymn });
    if (!box) { box = document.createElement('div'); box.className = 'fot-preview-slides'; document.body.append(box); }
    while (stages.length > made.slides.length) { stages.pop().dispose(); box.lastChild.remove(); }
    made.slides.forEach((slide, i) => {
      if (!stages[i]) { const card = document.createElement('figure'), stage = document.createElement('div'), note = document.createElement('figcaption'); card.append(stage, note); box.append(card); stages[i] = FOTSlides.create(stage); }
      stages[i].set({ slide }); box.children[i].lastChild.textContent = `${i + 1} / ${made.slides.length}`;
    });
    return made.slides.length;
  }
  // Lessons without a page in Print Studio are printed from the reading page: its print rules are turned on.
  function printRules(on) {
    if (on === printing) return; printing = on;
    for (const sheet of document.styleSheets) { let rules = []; try { rules = sheet.cssRules; } catch { continue; } for (const rule of rules) if (rule.media && (on ? rule.media.mediaText === 'print' : rule.fotPrint)) { rule.fotPrint = on; rule.media.mediaText = on ? 'all' : 'print'; } }
  }
  async function page(hash) {
    const parts = hash.split('/'), name = Object.hasOwn(ROUTES, parts[0]) ? parts[0] : 'home';
    await loadLater(needsOf(name, parts));
    const view = document.getElementById('view'), top = location.hash === '#/' + hash ? view.scrollTop : 0;
    history.replaceState(null, '', '#/' + hash);
    route();
    requestAnimationFrame(() => { view.scrollTop = top; }); setTimeout(() => { if (!teaching) view.scrollTop = top; }, 60);
  }
  async function hymnPage(hymn) {
    await needs(['hymnal']); document.body.dataset.view = 'hymnal';
    const view = document.getElementById('view'), el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || '' });
    loadStyle('fot-hymnal');
    const words = el('div', 'fot-hymn-words');
    for (const p of hymn.raw_body !== undefined ? FOTContent.privateHymn(hymn).parts.map(x => ({ ...x })) : FOTHymnalView.lyrics(hymn)) { const part = el('section', 'fot-hymn-part' + (p.kind === 'chorus' ? ' fot-hymn-chorus' : '')); part.append(el('h3', '', p.label), el('p', '', p.text)); words.append(part); }
    const whole = el('div', 'page'), inner = el('div', 'fot-hymnal'); inner.append(el('h1', '', hymn.title || 'New hymn'), el('p', 'fot-hymn-meta', [hymn.number, hymn.author, hymn.year].filter(Boolean).join(' · ')), words); whole.append(inner); view.replaceChildren(whole);
  }

  // spec: { kind, item, language, record, english, status, view: 'reading' | 'teaching' | 'slides' | 'mobile' | 'print', theme, open, slides, print, words }
  async function show(spec) {
    const { kind, view } = spec, item = spec.item || NEW;
    if (spec.theme) applyTheme(spec.theme);
    if (LANG !== spec.language) { setLang(spec.language); chrome(); }
    if (teaching) { await Teaching.exit(); teaching = false; }
    if (view !== 'slides') slidesOff();
    printRules(false);
    if (kind === 'hymn' || kind === 'cebuano') {
      const hymn = copy(spec.record);
      if (kind === 'cebuano') { if (view === 'slides') { await needs(SLIDES); return slides({ type: 'hymn', collection: 'ceb', hymn: FOTContent.privateHymn(hymn) }); } await needs(SLIDES); return hymnPage(hymn); }
      if (view === 'slides') return slides({ type: 'hymn', collection: 'en', hymn });
      await hymnPage(hymn); if (view === 'print') printRules(true); return;
    }
    const [groups, list, key] = DATA[kind];
    await needs(groups);
    const all = list(), english = copy(spec.language === 'en' ? spec.record : spec.english);
    if (kind === 'lesson') { english[0] = +item; const refs = [...new Set(english[8].flatMap(p => p[2] || []))]; english[6] = refs; english[3] = refs.length; }
    const found = all.find(x => String(key(x)) === String(item));
    if (found) put(found, english); else all.push(english);
    if (spec.language !== 'en') {
      const file = (kind === 'topic' ? 'topic-lessons' : spec.words) + '.' + spec.language, store = (globalThis.FOT_TRANSLATED ||= {})[file] ||= {};
      if (kind === 'topic') store[item] = { ...copy(spec.record), status: spec.status }; else store[item] = { status: spec.status, x: copy(spec.record) };
    }
    const at = s => s.replace('{id}', item);
    if (view === 'slides') return slides({ type: 'lesson', id: at(spec.slides) });
    if (view === 'print' && spec.print) { const KEY = 'fot-print-handouts', kept = store.get(KEY, {}); if (!kept.length) store.set(KEY, { ...kept, length: 'full' }); await page('print/handouts/' + encodeURIComponent(at(spec.print))); return; }
    await page(at(spec.open));
    if (view === 'print') printRules(true);
    if (view === 'teaching') { teaching = true; await Teaching.enter(); }
  }
  // One picture at a time: while one is being made only the newest wish waits.
  let busy = null, next = null;
  return { show(spec) { next = spec; return busy ||= (async () => { let out; try { while (next) { const now = next; next = null; out = await show(now); } return out; } finally { busy = null; } })(); } };
})();
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.fot-preview-slides{position:fixed;inset:0;z-index:400;overflow:auto;background:var(--bg);padding:16px;display:grid;gap:18px;align-content:start}
.fot-preview-slides figure{margin:0}.fot-preview-slides .fot-stage{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:6px}.fot-preview-slides figcaption{color:var(--mut);font-size:.9rem;padding-top:4px}` }));
