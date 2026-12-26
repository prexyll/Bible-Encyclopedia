// Routes: #/time  #/prophecy/id  #/end  #/bible/43/3/16  #/links/43/3/16  #/calendar  #/study/term/grace  #/search/word  #/about
const ROUTES = { print: (el, p) => viewPrintStudio(el, p), 'philippine-history': (el,p) => viewChurchHistory(el,p,13), 'missionary-history': (el,p) => viewChurchHistory(el,p,12), 'church-history': (el,p) => viewChurchHistory(el,p), 'bible-history': (el,p) => viewBibleHistoryLessons(el,p), 'bc-ad': (el,p) => viewBcAdLessons(el,p), 'calendar-tools': (el, p) => viewCalendarTools(el, p), 'calendar-lessons': (el, p) => viewCalendarLessons(el, p), control: (el) => viewFOTControlCenter(el), hymnal: (el) => viewFOTHymnal(el), reading: (el, p) => viewReadingCalendar(el, p), gospel: viewGospelHarmony, trail: viewTrail, time: viewTime, story: viewStory, dispensations: viewDisps, map: viewMap, words: viewWords, survey: (el, p) => viewSurvey(el, p), lines: viewLines, prophecy: viewProphecy, end: viewEnd, bible: viewBible, links: viewLinks, calendar: viewCalendar, study: viewStudy, about: viewAbout, more: viewMore, search: viewSearch };
const NAV = ['time', 'prophecy', 'bible', 'links', 'calendar', 'study', 'hymnal', 'control', 'print', 'about'];
let leave = null;
// Back button: remembers the pages visited in this app, so it never leaves the app.
const VISITED = [];
const pageScroll = new Map(); let currentPage = '';
function track() {
  const h = location.hash || '#/time';
  if (VISITED.length > 1 && VISITED[VISITED.length - 2] === h) VISITED.pop(); else if (VISITED[VISITED.length - 1] !== h) VISITED.push(h);
  $('#back').hidden = VISITED.length < 2;
}
// Large files a page needs before it can be drawn. Every other page opens without waiting (SPEED.md).
const NEEDS = { print: () => ['printStudio'], map: p => p[1] === 'wilderness' ? ['atlas', 'mapWild'] : ['atlas'], calendar: () => ['calendarTools'], survey: () => ['survey'], 'philippine-history': () => ['churchHistory','historicalStudies'], 'missionary-history': () => ['churchHistory','historicalStudies'], 'church-history': () => ['churchHistory','historicalStudies'], 'bible-history': () => ['bibleHistory'], 'bc-ad': () => ['bcAd'], 'calendar-tools': () => ['calendarTools'], 'calendar-lessons': () => ['calendarLessons'], control: () => ['hymnal', 'present', 'control'], hymnal: () => ['hymnal', 'present'], about: () => ['links'], bible: () => ['links', 'curriculum'], links: () => ['links', 'theology', 'curriculum'], search: () => ['theology', 'curriculum', 'related', 'discipleship', 'encyclopedia'], reading: () => ['links', 'reading'], gospel: () => ['gospelChron'], study: p => p[1] === 'term' ? (p[2] ? ['encyclopedia', 'encTerms', 'visuals', 'theology', 'curriculum'] : ['encyclopedia']) : p[1] === 'name' ? (p[2] ? ['encyclopedia', 'encNames', 'visuals', 'theology', 'curriculum'] : ['encyclopedia']) : p[1] === 'gospel' ? ['gospelChron'] : p[1] === 'lesson' && p[2] === 'bible-notes' ? ['links', 'bibleNotes'] : p[1] === 'comparative' || (p[1] === 'lesson' && p[2] === 'comparative') ? ['comparative', 'curriculum'] : p[1] === 'philippine-history' ? ['churchHistory','historicalStudies'] : p[1] === 'missionary-history' ? ['churchHistory','historicalStudies'] : p[1] === 'church-history' ? ['churchHistory','historicalStudies'] : p[1] === 'bible-history' ? ['bibleHistory'] : p[1] === 'bc-ad' ? ['bcAd'] : p[1] === 'lesson' && p[2]?.startsWith('jesus') ? ['gospelChron', 'jesus', 'related'] : p[1] === 'lesson' && p[2] === 'wine' ? ['jesus', 'related'] : p[1] === 'lesson' ? (!p[2] ? ['curriculum', 'visuals', 'discipleship', 'related'] : p[2] === 'discipleship' ? ['curriculum', 'visuals', 'theology', 'discipleship'] : p[2] === 'biblical-prayer' ? ['discipleship'] : ['curriculum', 'visuals']) : p[1] === 'theo' ? ['theology', 'visuals'] : p[1] === 'visuals' ? ['visuals', 'encyclopedia'] : p[1] === 'reading' ? ['links', 'reading'] : [] };
function waitForFiles() {
  const h = location.hash, p = h.replace(/^#\/?/, '').split('/'), need = Object.hasOwn(NEEDS, p[0]) ? NEEDS[p[0]](p) : [];
  if (laterReady(need)) return false;
  const v = $('#view'), first = !v.childNodes.length; // keep the old page on screen until the new one is ready
  if (first) v.innerHTML = '<div class="page"><p class="hint" role="status">' + t('loading') + '</p></div>'; else toast(t('loading'));
  loadLater(need).then(() => { if (location.hash === h) { if (first) v.replaceChildren(); route(); } }, error => {
    if (location.hash !== h) return;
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
// Auto refresh. When a new version is saved, the app reloads itself on the same page.
// It waits while the owner is teaching, showing slides, typing, reading further down, or touching the screen.
let updateReady = false, lastTouch = 0;
// The browser may offer installation before js/offline.js has loaded. Keep the offer for its Install button.
let installOffer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installOffer = e; document.dispatchEvent(new Event('fot-install')); });
const presenting = () => Teaching.active || document.body.classList.contains('presenting') || $('#present-return')?.hidden === false || (typeof FOTShow !== 'undefined' && FOTShow.connected());
const reading = () => !$('#panel').hidden || $('#view').scrollTop > 40 || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || Date.now() - lastTouch < 5000;
// A reload would drop the imported hymns, so an update also waits for Lock or for the app to be closed.
const holdingHymns = () => typeof FOTHymnVault !== 'undefined' && FOTHymnVault.holding;
function refreshIfReady(newPage) {
  if (!updateReady || presenting() || holdingHymns() || !(newPage || document.hidden || !reading())) return false;
  updateReady = false; location.reload(); return true;
}
function watchForUpdates() {
  const sw = navigator.serviceWorker;
  if (document.getElementById('fot-version')) document.getElementById('fot-version').textContent = 'v236';
  for (const k of ['pointerdown', 'keydown', 'wheel']) addEventListener(k, () => { lastTouch = Date.now(); }, { passive: true, capture: true });
  let had = !!sw.controller; // the very first save is not an update
  sw.addEventListener('controllerchange', () => { if (had) { updateReady = true; refreshIfReady(); } had = true; });
  setInterval(refreshIfReady, 3000, false);
  return sw.register('sw.js').then(reg => {
    let last = 0; // check immediately on every launch, then periodically while open
    const look = wait => { if (!document.hidden && Date.now() - last >= wait) { last = Date.now(); reg.update().catch(() => {}); } };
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
  if (currentPage) pageScroll.set(currentPage, $('#view').scrollTop);
  track(); currentPage = location.hash || '#/time';
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  const name = ROUTES[parts[0]] ? parts[0] : 'time';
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
  if (pageScroll.has(currentPage)) {
    const key = currentPage;
    requestAnimationFrame(() => {
      if (currentPage === key && !document.body.classList.contains('teaching'))
        v.scrollTop = pageScroll.get(key);
    });
  }
  const on = ['bc-ad','bible-history','church-history','missionary-history','philippine-history'].includes(name) ? 'study' : ['calendar-lessons','calendar-tools','reading'].includes(name) ? 'calendar' : name === 'gospel' ? 'bible' : name === 'end' ? 'prophecy' : name === 'story' || name === 'dispensations' || name === 'map' || name === 'trail' ? 'time' : name === 'words' || name === 'survey' || name === 'lines' ? 'bible' : name;
  $$('#nav a').forEach(a => a.dataset.to === on || (a.dataset.to === 'more' && !['time', 'prophecy', 'bible', 'links'].includes(on)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = `${$('h1', v)?.textContent || t(name)} · Foundation of Truth`;
}
function chrome() {
  document.documentElement.lang = LANG === 'tl' ? 'fil' : LANG;
  $('#nav').innerHTML = [...NAV, 'more'].map(n => `<a href="#/${n}" data-to="${n}" class="${NAV.indexOf(n) > 3 ? 'wide' : n === 'more' ? 'narrow' : ''}">${n === 'print' ? 'Print Studio' : n === 'hymnal' ? 'Hymnal' : n === 'control' ? 'Presentation' : t(n)}</a>`).join('');
  $('#q').placeholder = t('find'); $('#q').setAttribute('aria-label', t('find')); $('#find button').textContent = t('search');
  $('#langs').innerHTML = [['en', 'EN', 'English'], ['tl', 'TL', 'Tagalog'], ['ceb', 'CEB', 'Cebuano']].map(([k, s, n]) => `<button type="button" data-lang="${k}" aria-pressed="${k === LANG}" title="${n}" aria-label="${n}">${s}</button>`).join('');
}
$('#langs').onclick = e => { const l = e.target.dataset.lang; if (!l) return; setLang(l); chrome(); route(); };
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
chrome(); route();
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
  // Optional content must never block the update check.
  loadLater(['links']).then(() => loadLater(['theology'])).then(() => loadLater(['reading', 'survey', 'curriculum'])).catch(() => {});
};
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // Register as soon as the app scripts have loaded, independently of later content.
  watchForUpdates();
}
if (document.readyState === 'complete') setTimeout(afterFirstPage, 300); else addEventListener('load', () => setTimeout(afterFirstPage, 300));
