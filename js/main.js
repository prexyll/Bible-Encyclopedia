// Routes: #/time  #/prophecy/id  #/end  #/bible/43/3/16  #/links/43/3/16  #/calendar  #/study/term/grace  #/search/word  #/about
const ROUTES = { reading: viewReadingCalendar, gospel: viewGospelHarmony, trail: viewTrail, time: viewTime, story: viewStory, dispensations: viewDisps, map: viewMap, words: viewWords, survey: viewSurvey, lines: viewLines, prophecy: viewProphecy, end: viewEnd, bible: viewBible, links: viewLinks, calendar: viewCalendar, study: viewStudy, about: viewAbout, more: viewMore, search: viewSearch };
const NAV = ['time', 'prophecy', 'bible', 'links', 'calendar', 'study', 'about'];
let leave = null;
// Back button: remembers the pages visited in this app, so it never leaves the app.
const VISITED = [];
const pageScroll = new Map(); let currentPage = '';
function track() {
  const h = location.hash || '#/time';
  if (VISITED.length > 1 && VISITED[VISITED.length - 2] === h) VISITED.pop(); else if (VISITED[VISITED.length - 1] !== h) VISITED.push(h);
  $('#back').hidden = VISITED.length < 2;
}
function route() {
  Teaching.beforeRoute();
  if (currentPage) pageScroll.set(currentPage, $('#view').scrollTop);
  track(); currentPage = location.hash || '#/time';
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  const name = ROUTES[parts[0]] ? parts[0] : 'time';
  leave?.(); leave = null;
  closePanel();
  document.body.dataset.view = name;
  const v = $('#view');
  v.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  if (!Teaching.restoreLesson(v)) leave = ROUTES[name](v, parts.slice(1)) || null;
  Teaching.afterRoute();
  if (pageScroll.has(currentPage)) {
    const key = currentPage;
    requestAnimationFrame(() => {
      if (currentPage === key && !document.body.classList.contains('teaching'))
        v.scrollTop = pageScroll.get(key);
    });
  }
  const on = name === 'gospel' ? 'bible' : name === 'end' ? 'prophecy' : name === 'story' || name === 'dispensations' || name === 'map' || name === 'trail' ? 'time' : name === 'words' || name === 'survey' || name === 'lines' ? 'bible' : name;
  $$('#nav a').forEach(a => a.dataset.to === on || (a.dataset.to === 'more' && !['time', 'prophecy', 'bible', 'links'].includes(on)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = `${$('h1', v)?.textContent || t(name)} · Ensiklopedya sa Biblia`;
}
function chrome() {
  document.documentElement.lang = LANG === 'tl' ? 'fil' : LANG;
  $('#nav').innerHTML = [...NAV, 'more'].map(n => `<a href="#/${n}" data-to="${n}" class="${NAV.indexOf(n) > 3 ? 'wide' : n === 'more' ? 'narrow' : ''}">${t(n)}</a>`).join('');
  $('#q').placeholder = t('find'); $('#q').setAttribute('aria-label', t('find')); $('#find button').textContent = t('search');
  $('#langs').innerHTML = [['en', 'EN', 'English'], ['tl', 'TL', 'Tagalog'], ['ceb', 'CEB', 'Cebuano']].map(([k, s, n]) => `<button type="button" data-lang="${k}" aria-pressed="${k === LANG}" title="${n}" aria-label="${n}">${s}</button>`).join('');
}
$('#langs').onclick = e => { const l = e.target.dataset.lang; if (!l) return; LANG = l; try { localStorage.setItem('be-lang', l); } catch {} chrome(); route(); };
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
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
