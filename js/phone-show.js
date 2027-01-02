// Presenting from a phone or tablet: only the slide is on the screen, so the phone can be mirrored to a TV or projector
// with its own screen mirroring. Swipe to move, tap for the buttons. The slides and the Live output are the ones of the
// Presentation Control Center (js/fot-show.js, js/fot-slides.js); nothing is made or stored a second time.
const PhoneShow = (() => {
  const WORDS = {
    en: { exit: 'Exit', prev: 'Previous slide', next: 'Next slide', small: 'Smaller letters', large: 'Larger letters', black: 'Black screen', play: 'Play or pause', hint: 'Swipe to move. Tap to show the buttons.', english: '', turn: 'Turn the phone sideways to fill the TV.', none: 'Nothing to present on this page.', hymn: 'Open a hymn first.', first: 'Preview something first.', here: 'Present on this device' },
    tl: { exit: 'Lumabas', prev: 'Nakaraang slide', next: 'Susunod na slide', small: 'Paliitin ang titik', large: 'Palakihin ang titik', black: 'Itim na screen', play: 'I-play o i-pause', hint: 'Mag-swipe para lumipat. Mag-tap para makita ang mga button.', english: 'Sa Ingles lang ito, hindi pa naisasalin.', turn: 'Ihiga ang phone para mapuno ang TV.', none: 'Walang maipapakita sa pahinang ito.', hymn: 'Magbukas muna ng himno.', first: 'Mag-preview muna.', here: 'Ipakita sa device na ito' },
    ceb: { exit: 'Gawas', prev: 'Miaging slide', next: 'Sunod nga slide', small: 'Gamyan ang letra', large: 'Dak-an ang letra', black: 'Itom nga screen', play: 'I-play o i-pause', hint: 'Pag-swipe aron mobalhin. Pag-tap aron makita ang mga buton.', english: 'Sa Iningles lang kini, wala pa mahubad.', turn: 'Ihigda ang phone aron mapuno ang TV.', none: 'Walay mapakita niining panid.', hymn: 'Pag-abli una og himno.', first: 'Pag-preview una.', here: 'Ipakita niining device' },
  };
  const word = k => (WORDS[LANG] || WORDS.en)[k];
  const root = document.documentElement;
  let box = null;

  // Keeps the screen on while presenting. A phone gives the lock back when the app is hidden, so it is asked for again.
  let lock = null;
  async function awake() {
    if (!box || document.hidden || lock || !navigator.wakeLock) return;
    try {
      const got = await navigator.wakeLock.request('screen');
      if (!box) return void got.release();
      lock = got; got.addEventListener('release', () => { if (lock === got) lock = null; });
    } catch { /* not allowed now, for example with a low battery */ }
  }

  // The bars of the browser go away where that is possible. An iPhone cannot do it for a page: there the slide covers the
  // whole page instead, and the app opened from the Home Screen has no bars at all.
  const canFill = () => Boolean(root.requestFullscreen);
  async function fill() {
    if (!canFill()) return false;
    try { if (!document.fullscreenElement) await root.requestFullscreen({ navigationUI: 'hide' }); } catch { return false; }
    try { await screen.orientation?.lock?.('landscape'); } catch { /* the reader turns the phone */ }
    return true;
  }
  const unfill = () => { try { screen.orientation?.unlock?.(); } catch { /* not locked */ } if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };

  // The slides are measured with their own style sheet, so it must be there before the words are divided.
  const styles = () => Promise.all(['fot-stage', 'phone-show'].map(name => { loadStyle(name); const link = document.querySelector(`link[href^="css/${name}.css"]`); return link.sheet || new Promise(done => { link.addEventListener('load', done, { once: true }); link.addEventListener('error', done, { once: true }); }); }));

  // Words that are not translated yet stay English on the slide, and the reader is told so.
  const foreign = s => LANG !== 'en' && (s.status === 'unavailable' || (['visual', 'table'].includes(s.kind) && s.lang === 'en'));

  // beyond(±1): asked at either end of the slides; true when it has put the next ones there.
  function open({ beyond = async () => false } = {}) {
    if (box) return;
    loadStyle('fot-stage'); loadStyle('phone-show');
    const stop = new AbortController(), on = (to, name, fn, more) => to.addEventListener(name, fn, { signal: stop.signal, ...more });
    const scroll = $('#view').scrollTop, focus = document.activeElement;
    const button = (act, text, label) => `<button type="button" data-ph="${act}" aria-label="${label}" title="${label}">${text}</button>`;
    box = document.createElement('dialog'); box.className = 'ph-show'; box.setAttribute('aria-label', 'Presentation');
    box.innerHTML = `<div class="ph-stage"></div><div class="ph-glass"></div><p class="ph-hint" role="status"></p>
      <div class="ph-tools">${button('exit', '✕ ' + word('exit'), word('exit'))}${button('prev', '◀', word('prev'))}<output></output>${button('next', '▶', word('next'))}${button('small', 'A−', word('small'))}${button('large', 'A+', word('large'))}${button('play', '⏯', word('play'))}${button('black', '■', word('black'))}</div>`;
    const stage = box.querySelector('.ph-stage'), glass = box.querySelector('.ph-glass'), hint = box.querySelector('.ph-hint'), tools = box.querySelector('.ph-tools'), count = box.querySelector('output');
    document.body.append(box); box.showModal();
    const slides = FOTSlides.create(stage, { muted: false, follow: true });
    const its = act => tools.querySelector(`[data-ph=${act}]`);
    let moving = false, quiet = 0, told = 0, pushed = false;

    async function step(by) {
      const live = FOTShow.live, to = live.index + by;
      if (moving) return;
      if (live.screen === 'black') return FOTShow.black();
      if (!live.standby && to >= 0 && to < live.deck.length) return FOTShow.step(by);
      moving = true;
      try { if (!await beyond(by) && box) show(); } catch (e) { say(e.message); } finally { moving = false; }
    }
    function draw() {
      if (!box) return;
      const live = FOTShow.live, view = FOTShow.view(), kind = view.slide?.kind;
      slides.set(view);
      count.textContent = live.standby || !live.deck.length ? '—' : `${live.index + 1} / ${live.deck.length}${foreign(live.deck[live.index]) ? ' · English' : ''}`;
      its('play').hidden = !['video', 'audio'].includes(kind);
      its('black').setAttribute('aria-pressed', String(live.screen === 'black'));
      its('small').disabled = live.zoom <= FOTSlides.ZOOMS[0]; its('large').disabled = live.zoom >= FOTSlides.ZOOMS.at(-1);
      // A YouTube player has its own buttons, so nothing lies over it and ours stay in sight.
      box.classList.toggle('ph-tube', kind === 'youtube');
    }
    const say = text => { hint.textContent = text; hint.classList.add('on'); clearTimeout(told); told = setTimeout(() => hint.classList.remove('on'), 4500); };
    function hide() { clearTimeout(quiet); tools.classList.remove('on'); if (tools.contains(document.activeElement)) glass.focus(); }
    function show() { tools.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(hide, 4000); }
    const measure = () => FOTShow.fit({ width: box.clientWidth, height: box.clientHeight });
    const turned = () => innerWidth >= innerHeight;

    function close() {
      if (!box) return;
      const old = box; box = null;
      stop.abort(); undo(); clearTimeout(quiet); clearTimeout(told);
      slides.dispose(); old.close(); old.remove();
      lock?.release().catch(() => {}); lock = null;
      unfill(); FOTShow.fit(null);
      if (pushed && history.state?.phoneShow) history.back();
      $('#view').scrollTop = scroll; focus?.focus?.({ preventScroll: true });
    }
    const undo = FOTShow.subscribe(draw);

    tools.onclick = e => {
      const act = e.target.closest('[data-ph]')?.dataset.ph;
      if (!act) return;
      if (act === 'exit') return close();
      show();
      if (act === 'prev' || act === 'next') step(act === 'next' ? 1 : -1);
      else if (act === 'black') FOTShow.black();
      else if (act === 'play') slides.toggleMedia();
      else FOTShow.zoomBy(act === 'large' ? 1 : -1);
    };
    // One finger: a swipe moves, a tap shows or hides the buttons. More fingers do nothing.
    let from = null;
    glass.tabIndex = -1;
    on(glass, 'pointerdown', e => { from = e.isPrimary ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; if (from) try { glass.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
    on(glass, 'pointercancel', () => { from = null; });
    on(glass, 'pointerup', e => {
      if (!from || e.pointerId !== from.id) return;
      const x = e.clientX - from.x, y = e.clientY - from.y; from = null;
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.3) step(x < 0 ? 1 : -1);
      else if (Math.hypot(x, y) < 12) tools.classList.contains('on') ? hide() : show();
    });
    // A keyboard or a presentation clicker joined to the phone works too.
    on(box, 'keydown', e => {
      e.stopPropagation();
      if (e.key === 'Tab') return show();
      if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
      const go = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, Enter: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (go) { e.preventDefault(); step(go); } else if (e.key === 'b' || e.key === '.') FOTShow.black();
    });
    on(box, 'cancel', e => { e.preventDefault(); close(); });
    on(box, 'close', close);
    on(window, 'hashchange', close); on(window, 'pagehide', close); on(window, 'popstate', close);
    on(window, 'resize', measure);
    on(document, 'visibilitychange', awake);
    // Leaving the full screen with the phone's own Back gesture also leaves the presentation.
    let filled = Boolean(document.fullscreenElement);
    on(document, 'fullscreenchange', () => { if (document.fullscreenElement) filled = true; else if (filled) close(); });
    // Where a page cannot fill the screen, Back closes the slides and stays on the page.
    if (!canFill()) { try { history.pushState({ ...history.state, phoneShow: true }, ''); pushed = true; } catch { /* Back leaves the page */ } }

    measure(); draw(); awake(); show();
    say((FOTShow.live.deck.some(foreign) ? word('english') + ' ' : '') + word('hint') + (turned() ? '' : ' ' + word('turn')));
    glass.focus({ preventScroll: true });
    fill();
  }

  // ---------- what the page on the screen shows ----------
  const PAGES = [[/^study\/visuals\/(\d+)$/, 'drawing:'], [/^study\/lesson\/(\d+)$/, 'lesson:'], [/^study\/lesson\/jesus-(\d+)$/, 'jesus:'], [/^study\/lesson\/discipleship\/(\d+)$/, 'disciple:'], [/^study\/lesson\/bible-notes\/([\w-]+)$/, 'note:'],
    [/^study\/theo\/(\d+)$/, 'theology:'], [/^study\/(?:lesson\/)?comparative\/([\w-]+)$/, 'comparative:'], [/^study\/story\/([\w-]+)$/, 'story:'], [/^prophecy\/([\w-]+)$/, 'prophecy:'], [/^survey\/(\d+)$/, 'survey:'],
    [/^dispensations\/(\d+)$/, 'disp:'], [/^map\/bible\/([\w-]+)$/, 'map:'], [/^map\/wilderness\/([\w-]+)$/, 'wild:'], [/^map\/tribes(?:\/\w+)?$/, 'tribes:map'], [/^dispensations$/, 'disp:chart'], [/^end$/, 'endtimes:chart'], [/^lines$/, 'lines:good'], [/^trail$/, 'trail:churches'],
    [/^study\/lesson\/daniel-9-seventy-weeks$/, 'daniel'], [/^study\/lesson\/five-things-to-know-to-be-saved$/, 'gospel:five']];
  function idOf(path) { for (const [is, id] of PAGES) { const found = path.match(is); if (found) return found[1] ? id + found[1] : id; } return ''; }

  // A whole chapter, from the verse in the address or else the first one on the screen. The next and earlier chapters follow by swiping on.
  const chapter = (b, c) => ({ type: 'bible', ref: { b, c, c2: c }, edition: EDITIONS[store.get('be-ed', '')] ? store.get('be-ed') : ED() });
  async function put(request, title, at = () => 0) {
    const build = async () => (await FOTContent.build({ background: { id: 'classic' }, ...request }, LANG, { approved: true, hymn: () => request.hymn })).slides;
    const deck = await build();
    FOTShow.go(deck, at(deck), { title, rebuild: build, isPrivate: Boolean(request.isPrivate) });
  }
  async function page() {
    const path = location.hash.replace(/^#\//, ''), bible = path.match(/^bible\/(\d+)\/(\d+)/);
    await styles();
    // The slides are divided for this screen before the first one is drawn.
    FOTSlides.setShape(FOTSlides.shapeFor(Math.max(innerWidth, innerHeight), Math.min(innerWidth, innerHeight), FOTShow.live.zoom));
    if (bible) {
      let b = +bible[1], c = +bible[2];
      const top = $('#view').getBoundingClientRect().top, row = $$('#text [id^=v]').find(x => /^v\d+$/.test(x.id) && x.getBoundingClientRect().bottom > top + 30), verse = +path.split('/')[3] || (row ? +row.id.slice(1) : 1);
      const has = s => Number(s.numbers?.at(-1)) >= verse;
      await put(chapter(b, c), `${bookName(b)} ${c}`, d => Math.max(0, d.findIndex(has)));
      return open({ beyond: async by => {
        const to = c + by;
        if (to < 1 || to > BIBLE_BOOKS[b - 1].counts.length) return false;
        await put(chapter(b, to), `${bookName(b)} ${to}`, d => by > 0 ? 0 : d.length - 1);
        c = to; return true;
      } });
    }
    if (path === 'hymnal') {
      const hymn = FOTHymnalView.opened?.();
      if (!hymn) throw Error(word('hymn'));
      const own = hymn.language === 'ceb' && !hymn.mine;
      await put({ type: 'hymn', collection: hymn.language, number: hymn.number, hymn, isPrivate: own, ...(hymn.mine ? { mine: hymn.mine } : {}) }, hymn.title); return open();
    }
    const id = idOf(path);
    if (!id) throw Error(word('none'));
    await loadLater(['showLibrary']);
    // A drawing or map opens at the picture itself; its title is one swipe back.
    await put({ type: 'lesson', id }, document.title, d => /^(drawing|map|wild|tribes):/.test(id) ? Math.max(0, d.findIndex(s => s.kind === 'visual' || s.kind === 'art')) : 0); open();
  }
  // A hymn that is not the one open on the page: Present Now in Hymnal.
  async function hymn(request, title) {
    await styles();
    FOTSlides.setShape(FOTSlides.shapeFor(Math.max(innerWidth, innerHeight), Math.min(innerWidth, innerHeight), FOTShow.live.zoom));
    await put(request, title); open();
  }
  return Object.freeze({ open, page, hymn, idOf, word, fill, unfill, get active() { return Boolean(box); } });
})();
