// Routes: #/home  #/time  #/prophecy/id  #/end  #/bible/43/3/16  #/links/43/3/16  #/calendar  #/study/term/grace  #/search/word  #/about
const ROUTES = { home: el => viewHome(el), print: (el, p) => viewPrintStudio(el, p), 'philippine-history': (el,p) => viewChurchHistory(el,p,13), 'missionary-history': (el,p) => viewChurchHistory(el,p,12), 'church-history': (el,p) => viewChurchHistory(el,p), 'bible-history': (el,p) => viewBibleHistoryLessons(el,p), 'bc-ad': (el,p) => viewBcAdLessons(el,p), 'calendar-tools': (el, p) => viewCalendarTools(el, p), 'calendar-lessons': (el, p) => viewCalendarLessons(el, p), control: (el) => viewFOTControlCenter(el), hymnal: (el) => viewFOTHymnal(el), reading: (el, p) => viewReadingCalendar(el, p), gospel: el => viewGospelHarmony(el), trail: el => viewTrail(el), time: (el, p) => viewTime(el, p), story: (el, p) => viewStory(el, p), dispensations: (el, p) => viewDisps(el, p), map: (el, p) => viewMap(el, p), words: (el, p) => viewWords(el, p), survey: (el, p) => viewSurvey(el, p), lines: (el, p) => viewLines(el, p), prophecy: (el, p) => viewProphecy(el, p), end: (el, p) => viewEnd(el, p), bible: (el, p) => viewBible(el, p), links: (el, p) => viewLinks(el, p), calendar: (el, p) => viewCalendar(el, p), study: (el, p) => viewStudy(el, p), about: (el, p) => viewAbout(el, p), teach: (el,p) => viewTeach(el,p), more: el => viewMore(el), search: (el, p) => viewSearch(el, p) };
const NAV = ['home', 'bible', 'time', 'study', 'teach', 'about'];
const MENU = {
  home: ['home'], bible: ['bible', 'links', 'survey', 'gospel', 'reading'], time: ['time', 'prophecy', 'story', 'dispensations', 'end', 'map'],
  study: ['study', 'words', 'lines', 'trail', 'calendar', 'calendar-lessons', 'calendar-tools', 'bc-ad', 'bible-history', 'church-history', 'missionary-history', 'philippine-history'],
  teach: ['teach', 'control', 'hymnal', 'print'], about: ['about']
};
let leave = null;
// Back button: remembers the pages visited in this app, so it never leaves the app.
const VISITED = [];
const HOME = '#/home';
const pageScroll = new Map(); let currentPage = '';
function track() {
  const h = location.hash || HOME;
  if (VISITED.length > 1 && VISITED[VISITED.length - 2] === h) VISITED.pop(); else if (VISITED[VISITED.length - 1] !== h) VISITED.push(h);
  $('#back').hidden = VISITED.length < 2;
}
// The map writes the chosen event in the address. Back must know the page by that address.
function renamed() { if (VISITED.length) { VISITED[VISITED.length - 1] = currentPage = location.hash; remember('map', '', $('#view')); } showButton(); }
// Large files a page needs before it can be drawn. Every other page opens without waiting (SPEED.md).
const PRINT_PARTS = { handouts: ['printHandouts'], booklets: ['printBooklets'], cards: ['printCards'], charts: ['printCharts'], custom: ['printCustom'] };
// Today's readings on the front page, and their buttons in the Bible reader when a chapter was opened from the plan. Three small files
// that only call each other later, so they load side by side (js/reading-progress.js).
const PLAN = ['planData', 'planDates', 'planProgress'];
const fromPlan = () => { try { return Boolean(sessionStorage.getItem('fot-reading-at')); } catch { return false; } };
const NEEDS = { trail: () => ['trail'], teach: () => ['menus'], more: () => ['menus'], home: () => ['home', ...PLAN], bible: () => fromPlan() ? PLAN : [], print: p => p[1] ? ['printHome', ...PRINT_PARTS[p[1]] || ['printStudio']] : ['printHome'], map: p => p[1] === 'tribes' ? ['tribes'] : p[1] === 'wilderness' ? ['atlas', 'mapWild'] : ['atlas'], calendar: () => ['calendarTools'], survey: () => ['survey'], 'philippine-history': () => ['churchHistory','historicalStudies'], 'missionary-history': () => ['churchHistory','historicalStudies'], 'church-history': () => ['churchHistory','historicalStudies'], 'bible-history': () => ['bibleHistory'], 'bc-ad': () => ['bcAd'], 'calendar-tools': () => ['calendarTools'], 'calendar-lessons': () => ['calendarLessons'], control: () => ['hymnal', 'present', 'trail', 'control'], hymnal: () => ['hymnal', 'present'], about: () => ['links'], links: () => ['links', 'theology', 'curriculum'], search: () => ['theology', 'curriculum', 'related', 'discipleship', 'encyclopedia'], reading: () => ['links', 'reading'], gospel: () => ['gospelChron'], study: p => !p[1] ? ['menus'] : p[1] === 'term' ? (p[2] ? ['encyclopedia', 'encTerms', 'visuals', 'theology', 'curriculum'] : ['encyclopedia']) : p[1] === 'name' ? (p[2] ? ['encyclopedia', 'encNames', 'visuals', 'theology', 'curriculum'] : ['encyclopedia']) : p[1] === 'gospel' ? ['gospelChron'] : p[1] === 'lesson' && p[2] === 'bible-notes' ? ['links', 'bibleNotes'] : p[1] === 'comparative' || (p[1] === 'lesson' && p[2] === 'comparative') ? ['comparative', 'curriculum'] : p[1] === 'philippine-history' ? ['churchHistory','historicalStudies'] : p[1] === 'missionary-history' ? ['churchHistory','historicalStudies'] : p[1] === 'church-history' ? ['churchHistory','historicalStudies'] : p[1] === 'bible-history' ? ['bibleHistory'] : p[1] === 'bc-ad' ? ['bcAd'] : p[1] === 'lesson' && p[2]?.startsWith('jesus') ? ['gospelChron', 'jesus', 'related'] : p[1] === 'lesson' && p[2] === 'wine' ? ['jesus', 'related'] : p[1] === 'lesson' ? (!p[2] ? ['curriculum', 'visuals', 'discipleship', 'related'] : p[2] === 'discipleship' ? ['curriculum', 'visuals', 'theology', 'discipleship'] : ['biblical-prayer', 'seven-feasts'].includes(p[2]) ? ['discipleship'] : ['curriculum', 'visuals']) : p[1] === 'theo' ? ['theology', 'visuals'] : p[1] === 'visuals' ? ['visuals', 'encyclopedia'] : p[1] === 'reading' ? ['links', 'reading'] : [] };
// Pages that open with only the parts named here. Every other page also waits for all of PARTS (js/core.js).
const LIGHT = { home: () => [], print: () => [], teach: () => [], more: () => [], hymnal: () => ['slideshow'], time: () => ['timeline'], story: () => ['timeline'], dispensations: () => ['timeline'], end: () => ['timeline'], trail: () => ['timeline'], prophecy: p => p[1] ? ['timeline', 'lessons'] : ['timeline'], bible: () => ['reader'], links: () => ['reader', 'lessons'] };
const needsOf = (name, p) => [...(Object.hasOwn(LIGHT, name) ? LIGHT[name](p) : PARTS), ...(Object.hasOwn(NEEDS, name) ? NEEDS[name](p) : [])];
let wordsFailed = false; // without the Tagalog or Cebuano words the page still opens, with English labels
function waitForFiles() {
  const h = location.hash, p = h.replace(/^#\/?/, '').split('/'), name = Object.hasOwn(ROUTES, p[0]) ? p[0] : 'home', need = needsOf(name, p);
  const words = name !== 'home' && LANG !== 'en' && !wordsFailed && !laterReady(['uiWords']); // the front page has its own words
  if (!words && laterReady(need)) return false;
  // The page being left stands still while the next one waits for its files: a search must not go on downloading, nor the
  // Timeline go on gliding.
  if (/^(search|time)$/.test(document.body.dataset.view)) { leave?.(); leave = null; }
  const v = $('#view'), first = !v.childNodes.length; // keep the old page on screen until the new one is ready
  if (first) v.innerHTML = '<div class="page"><p class="hint" role="status">' + t('loading') + '</p></div>'; else toast(t('loading'));
  (words ? loadLater(['uiWords']).catch(() => { wordsFailed = true; }) : Promise.resolve()).then(() => loadLater(need)).then(() => { doneLoading(); if (location.hash === h) { if (first) v.replaceChildren(); route(); } }, error => {
    doneLoading();
    if (location.hash !== h) return;
    if (!h) return void (location.hash = '#/time'); // the front page could not load: try the Timeline
    const detail=String(error?.message||'Unknown loading error');
    v.replaceChildren();
    const page=document.createElement('div');page.className='page';
    const heading=document.createElement('h1');heading.textContent='Could not open '+(p[0]==='hymnal'?'Hymnal':'this page');
    const message=document.createElement('p');message.textContent='A required application file could not load. '+detail;
    const retry=document.createElement('button');retry.type='button';retry.className='btn';retry.textContent='Retry';
    retry.onclick=()=>{v.replaceChildren();route();};
    page.append(heading,message,retry);v.append(page);
  });
  return true;
}
// Automatic updates. When a new version is saved, the app reloads itself on the same page, and nobody has to do anything.
// Never while teaching, showing slides, playing media or printing. A page nobody has touched since it opened has nothing
// to interrupt, so a new version opens at once.
let updateReady = false, lastTouch = 0, typed = false, printing = false;
for (const k of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input']) addEventListener(k, () => { lastTouch = Date.now(); }, { passive: true, capture: true });
addEventListener('beforeprint', () => { printing = true; });
addEventListener('afterprint', () => { printing = false; });
// The browser may offer installation before js/offline.js has loaded. Keep the offer for its Install button.
let installOffer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installOffer = e; document.dispatchEvent(new Event('fot-install')); });
const presenting = () => Teaching.active || document.body.classList.contains('presenting') || $('#present-return')?.hidden === false || (typeof FOTShow !== 'undefined' && FOTShow.connected()) || playing() || printing || !!$('[data-round], .fv-view[open], .ps-view.editing, .cu-parts, .ph-show');
// A reload would stop a video or song. A YouTube frame cannot say whether it is playing, so it counts.
const playing = () => [...document.querySelectorAll('video, audio')].some(x => !x.paused && !x.ended) || !!document.querySelector('iframe[src*="youtube"]');
// Pages where work is done (printing, choosing a file, preparing a service) and pages of text that are being read.
const WORK_PAGE = /^#\/(print|control|hymnal)/, TEXT_PAGE = /^#\/(bible\/\d|study\/|teach\/)/, QUIET = 120000;
// Words typed or edited on the Presentation desk and not yet in the schedule are only in memory.
const deskWork = () => typeof FOTControlMemory !== 'undefined' && !!(FOTControlMemory.text?.body || FOTControlMemory.preview?.editing || FOTControlMemory.preview?.request?.hymn || FOTControlMemory.preview?.request?.type === 'text');
// May the page not be reloaded by itself now? A window that is out of sight may be, because the reader's place is kept.
const reading = () => {
  if (!$('#panel').hidden || typed || deskWork()) return true;
  if (!lastTouch) return false;
  if (WORK_PAGE.test(location.hash)) return true;
  if (document.hidden) return false;
  return TEXT_PAGE.test(location.hash) || $('#view').scrollTop > 40 || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || Date.now() - lastTouch < QUIET;
};
// A reload would drop the imported hymns, so an update also waits for Lock or for the app to be closed.
const holdingHymns = () => typeof FOTHymnVault !== 'undefined' && FOTHymnVault.holding;
function refreshIfReady(newPage) {
  if (!updateReady || presenting() || holdingHymns() || !(newPage || !reading())) return false;
  updateReady = false; reloadHere(); return true;
}
// A reload for a new version keeps the reader's place and the Back button.
const PLACE = 'fot-place';
function reloadHere() {
  try { sessionStorage.setItem(PLACE, JSON.stringify({ hash: currentPage, top: $('#view').scrollTop, visited: VISITED })); } catch {}
  location.reload();
}
function placeBeforeReload() {
  try {
    const place = JSON.parse(sessionStorage.getItem(PLACE));
    sessionStorage.removeItem(PLACE);
    if (place) {
      VISITED.push(...place.visited); pageScroll.set(place.hash, place.top);
      // v241: no address meant Timeline.
      if (!location.hash && place.hash !== HOME) history.replaceState(null, '', place.hash);
    }
    return place;
  } catch { return null; }
}
// Bible text arrives after its page is drawn: try again until the page is long enough, unless the reader moves first.
function returnTo({ hash, top }, tries = 50, since = 0) {
  if (lastTouch > since || (location.hash || HOME) !== hash) return;
  const view = $('#view'), drawn = currentPage === hash; // a page that waits for its files is not there yet
  if (drawn) view.scrollTop = top;
  // Letters in a stand-in font, and verses without their small marks yet, take another height: the place is set until they are there.
  const moving = drawn && (document.documentElement.classList.contains('fot-font-pending') || !!$('#text[data-wait]'));
  if (moving || (!drawn || Math.abs(view.scrollTop - top) > 2) && tries) setTimeout(returnTo, 100, { hash, top }, moving ? tries : tries - 1, since);
}
// For "Continue where you stopped"; blocked saving only loses the button.
const saveStop = s => { try { localStorage.setItem('be-stop', JSON.stringify(s)); } catch {} };
function remember(name, part, view) {
  if (/^(home|more|search|about|teach)$/.test(name) || (name === 'study' && !part)) return; // menus
  const last = name === 'bible' && store.get('be-last', null);
  saveStop({ h: last ? `#/bible/${last.b}/${last.c}` : currentPage, at: currentPage, v: name, n: $('h1', view)?.textContent || '', top: 0 });
}
function notePlace() {
  const s = store.get('be-stop', null);
  if (s && s.at === currentPage) saveStop({ ...s, top: Math.round($('#view').scrollTop) });
}
addEventListener('pagehide', notePlace);
document.addEventListener('visibilitychange', () => { if (document.hidden) notePlace(); });
// A guard against update loops: after six new versions within ten minutes, the next one waits for a later opening.
const SWITCHES = 'fot-switches';
const switches = () => { try { return JSON.parse(localStorage.getItem(SWITCHES)).filter(t => Date.now() - t < 600000); } catch { return []; } };
const switchedTooOften = () => switches().length >= 6;
function noteSwitch() {
  const times = switches();
  if (times.length && Date.now() - times.at(-1) < 5000) return; // the same switch, seen by another window
  try { localStorage.setItem(SWITCHES, JSON.stringify([...times, Date.now()])); } catch {}
}
function watchForUpdates() {
  const sw = navigator.serviceWorker;
  if (document.getElementById('fot-version')) document.getElementById('fot-version').textContent = 'v263';
  // Typed words that are not saved yet; a new page starts clean.
  addEventListener('input', () => { typed = true; }, { capture: true });
  addEventListener('hashchange', () => { typed = false; });
  let had = !!sw.controller; // the very first save is not an update
  sw.addEventListener('controllerchange', () => { if (had) { noteSwitch(); updateReady = true; refreshIfReady(); } had = true; });
  setInterval(refreshIfReady, 3000, false);
  return sw.register('sw.js').then(reg => {
    let last = 0; // check immediately on every launch, then periodically while open
    const look = wait => { if (!document.hidden && Date.now() - last >= wait) { last = Date.now(); return reg.update().catch(() => { last = 0; again(); }); } };
    // Right after a release the server can still send old files, and the new version refuses to install.
    // Try again soon, four times at most, instead of waiting half an hour. What has arrived is kept: it goes on from there.
    // The same when the question itself was lost on a weak connection. Without internet the 'online' event asks again.
    let retries = 0;
    const again = () => { if (retries < 4 && navigator.onLine !== false) setTimeout(look, [15000, 60000, 180000, 600000][retries++], 0); };
    const follow = worker => {
      let installed = false;
      // The saved version opens and works at once; js/offline.js shows how far the new one is and opens it when it is complete.
      if (worker && had) loadLater(['offline']).catch(() => {});
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed') { installed = true; retries = 0; }
        else if (worker.state === 'redundant' && !installed) again();
      });
    };
    follow(reg.installing);
    reg.addEventListener('updatefound', () => follow(reg.installing));
    look(0); // do not leave a newly opened tab on an older offline shell
    document.addEventListener('visibilitychange', () => { refreshIfReady(); look(60000); });
    addEventListener('online', () => look(0));
    setInterval(look, 60000, 1800000);
  }).catch(() => {});
}
// The short lessons keep their text; a link leads to the full comparative study.
const FULL_STUDY = { 78: 'pentecostal-charismatic', 83: 'knights-of-columbus', 84: 'seventh-day-adventist', 85: 'mormonism', 87: 'jehovahs-witnesses', 89: 'islam' };
function fullStudyLink(v, [, tab, id]) {
  const full = tab === 'lesson' && FULL_STUDY[id], lead = full && $('.page .lead', v);
  if (lead && !$('.full-study', v)) lead.insertAdjacentHTML('afterend', `<nav class="full-study"><a class="btn main" href="#/study/comparative/${full}">Open the full comparative study</a></nav>`);
}
// Search also lists comparative studies. The range buttons redraw the page, so the list is added again.
function comparativeResults(v, q = '') {
  const page = location.hash, add = () => loadLater(['comparative']).then(() => { if (location.hash === page) comparativeSearch(v, q); }).catch(() => {});
  add(); v.onclick = e => { if (location.hash !== page) v.onclick = null; else if (e.target.closest('[data-r]')) add(); };
}
// Related people, places and terms, added below the pages the encyclopedia points at.
function relatedBelow(view, [a, b, c]) {
  const to = a === 'study' && b === 'theo' && +c ? ['theology', +c] : a === 'study' && b === 'lesson' && c ? ['lesson', c]
    : a === 'study' && b === 'word' && c ? ['word', c] : a === 'words' && strongNo(b || '') ? ['word', strongNo(b)] : a === 'survey' && +b ? ['survey', +b] : null;
  const page = to && view.querySelector('.page');
  if (!page || page.querySelector(':scope > #related')) return;
  const box = document.createElement('div');
  box.id = 'related';
  page.append(box);
  connectStudy(box, ...to);
}
function route() {
  if (refreshIfReady(true)) return;
  Teaching.routeRequested();
  if (waitForFiles()) return;
  Teaching.beforeRoute();
  if (currentPage) { pageScroll.set(currentPage, $('#view').scrollTop); notePlace(); }
  track(); currentPage = location.hash || HOME;
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  const name = Object.hasOwn(ROUTES, parts[0]) ? parts[0] : 'home';
  leave?.(); leave = null;
  $('#view').onclick = null;
  closePanel();
  document.body.dataset.view = name;
  const v = $('#view');
  v.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  if (!Teaching.restoreLesson(v)) leave = ROUTES[name](v, parts.slice(1)) || null;
  if (name === 'study') fullStudyLink(v, parts);
  if (name === 'search') comparativeResults(v, parts[1]);
  relatedBelow(v, parts);
  Teaching.afterRoute();
  remember(name, parts[1], v);
  if (pageScroll.has(currentPage)) {
    const key = currentPage, touched = lastTouch;
    requestAnimationFrame(() => {
      if (currentPage === key && !document.body.classList.contains('teaching'))
        returnTo({ hash: key, top: pageScroll.get(key) }, 20, touched); // a map or list may still be filling
    });
  }
  const page = name === 'study' && (parts[1] === 'reading' || parts[1] === 'gospel') ? parts[1] : name;
  const on = Object.keys(MENU).find(k => MENU[k].includes(page));
  $$('#nav a').forEach(a => a.dataset.to === on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  showButton();
  document.title = name === 'home' ? 'Foundation of Truth' : `${$('h1', v)?.textContent || t(name)} · Foundation of Truth`;
}
const HOUSE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="margin-right:6px;vertical-align:-2px"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10"/></svg>';
// The same three names everywhere the app's language is chosen (js/teaching.js too).
const LANG_NAMES = [['en', 'English'], ['tl', 'Tagalog'], ['ceb', 'Bisaya (Cebuano)']];
function chrome() {
  document.documentElement.lang = LANG === 'tl' ? 'fil' : LANG;
  $('#nav').innerHTML = NAV.map(n => `<a href="#/${n}" data-to="${n}">${n === 'home' ? HOUSE : ''}${t(n)}</a>`).join('');
  $('#q').placeholder = t('find'); $('#q').setAttribute('aria-label', t('find')); $('#find button').textContent = t('search');
  // A globe and the word "Language", the same in every language: who has the wrong one can still find it.
  // Made once and then only marked: a phone opens its list again when the list it is closing is replaced or given the focus.
  if (!$('#lang-list')) $('#langs').innerHTML = '<label id="lang-word" for="lang-list" lang="en" translate="no"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c5.5 5.6 5.5 13.4 0 19M12 2.5c-5.5 5.6-5.5 13.4 0 19"/></svg>Language</label>' + LANG_NAMES.map(([k, n]) => `<button type="button" data-lang="${k}" lang="en" translate="no">${n}</button>`).join('') + `<select id="lang-list" aria-label="Language" translate="no">${LANG_NAMES.map(([k, n]) => `<option value="${k}" lang="en">${n}</option>`).join('')}</select>`;
  $$('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === LANG)); $('#lang-list').value = LANG;
}
// On a phone or tablet the full-screen button presents the page as slides (js/phone-show.js). Computers have Teaching Mode there.
const SHOWS = /^#\/(bible\/\d+\/\d|(hymnal|end|trail|lines|dispensations)$|(dispensations|prophecy|survey|map\/(bible|wilderness))\/.|map\/tribes|study\/((visuals|theo|story|comparative|lesson\/comparative)\/.|lesson\/(\d|jesus-\d|daniel-9|five-things|(bible-notes|discipleship)\/.)))/;
const touchOnly = !teachingDesktopAvailable();
// The approved header stays as it is: the button stands on the page, under its title, also after the page is drawn again.
function showButton() {
  const view = $('#view'), title = $('h1', view);
  if (!touchOnly || !title || !SHOWS.test(location.hash) || $('.ph-start', view)) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ph-start'; b.textContent = '⛶ ' + ({ tl: 'Ipakita sa buong screen', ceb: 'Ipakita sa tibuok screen' }[LANG] || 'Present full screen');
  title.after(b);
}
if (touchOnly) {
  new MutationObserver(showButton).observe($('#view'), { childList: true });
  $('#view').addEventListener('click', async e => {
    if (!e.target.closest('.ph-start')) return;
    const at = location.hash;
    // Asked at once: a browser allows it only directly after the tap, not after a download.
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    toast(t('loading'));
    try { await loadLater(['phoneShow']); if (location.hash === at) { await PhoneShow.page(); return doneLoading(); } } catch (error) { toast(error.message); }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  });
}
const speak = l => { if (!l) return; setLang(l); chrome(); route(); };
$('#langs').onclick = e => {
  speak(e.target.dataset.lang);
  // The globe and the word open the list with one tap too, where the browser can do that.
  const list = $('#lang-list');
  if (e.target.closest('#lang-word') && list.showPicker && list.offsetWidth) try { list.showPicker(); e.preventDefault(); } catch { /* the label then does what it always did */ }
};
$('#langs').onchange = e => speak(e.target.value);
$('#find').onsubmit = e => { e.preventDefault(); const q = $('#q').value.trim(); if (!q) return; const r = parseRef(q); $('#q').blur(); location.hash = r ? refUrl(r) : '#/search/' + encodeURIComponent(q); };
$('#pclose').onclick = closePanel;
$('#pback').onclick = panelBack;
$('#back').onclick = () => { if (VISITED.length > 1) history.back(); };
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePanel();
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
});
$('.skip').onclick = e => { e.preventDefault(); $('#view').focus(); };
addEventListener('hashchange', route);
const placed = placeBeforeReload();
chrome(); route();
if (placed) returnTo(placed);
// Load local typography after the first page; never block the initial timeline on font files.
function loadFOTFonts() {
  const root = document.documentElement;
  const activate = () => {
    root.classList.remove('fot-font-pending');
    document.dispatchEvent(new Event('fot-font-ready'));
  };
  if (!document.fonts) { activate(); return; }
  Promise.all([document.fonts.load('400 17px "FOT Sans"'), document.fonts.load('700 17px "FOT Sans"')]).then(activate, activate);
}
// After the first page: get the large files quietly, then save the app for offline use.
const afterFirstPage = () => {
  loadFOTFonts();
  // Install and offline use: status, the download after installing and safe updates (js/offline.js).
  if ('serviceWorker' in navigator && location.protocol === 'https:') loadLater(['offline']).catch(() => {});
  // The menu files too: none is then asked for while a new version is taking over.
  loadLater(['menus']).then(() => loadStyle('menus'), () => {});
  // The other parts, one at a time and only when nothing else is going on, so that the first taps are answered at once
  // on a slow phone too. A page that needs one of them sooner asks for it itself (waitForFiles).
  const pause = ms => new Promise(ok => setTimeout(ok, ms));
  const idle = async () => {
    while (Date.now() - lastTouch < 1500 || Object.keys(onTheWay).length) await pause(300);
    await new Promise(ok => typeof requestIdleCallback === 'function' ? requestIdleCallback(ok, { timeout: 4000 }) : setTimeout(ok, 200));
  };
  (async () => {
    await pause(1500);
    for (const part of ['timeline', 'reader', 'lessons', 'studyPages', 'maps', 'slideshow', 'gospel', 'lines', 'links', 'theology', 'reading', 'survey', 'curriculum']) { await idle(); await loadLater([part]); }
  })().catch(() => {});
};
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // Register as soon as the app scripts have loaded, independently of later content.
  watchForUpdates();
}
if (document.readyState === 'complete') setTimeout(afterFirstPage, 300); else addEventListener('load', () => setTimeout(afterFirstPage, 300));
