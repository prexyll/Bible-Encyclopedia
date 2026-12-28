// In the pages list "Bible story" has its full name; the Timeline's own button keeps the short word.
const STORY_NAME = { tl: 'Kuwento sa Biblia', ceb: 'Sugilanon sa Biblia' };
// The Teach and More pages, and the button listing the other Bible and Timeline pages. Loaded after the first page.
// The pages of the Bible and Timeline menus. A key of UI, or English words that js/ui-words.js translates.
const SECTIONS = {
  bible: [['bible', 'Read'], ['links', 'links'], ['survey', 'Bible survey'], ['gospel', 'Gospel harmony'], ['reading', '52-week reading']],
  time: [['time', 'time'], ['prophecy', 'prophecy'], ['story', 'Bible story'], ['dispensations', '7 dispensations'], ['end', 'endtimes'], ['map', 'Bible map']]
};
function sectionBar(page, menu) {
  const bar = $('#sub'), list = SECTIONS[menu];
  loadStyle('menus');
  bar.hidden = !list; bar.classList.remove('open');
  if (!list) return void (bar.innerHTML = '');
  const link = ([p, label], cls = '') => `<a href="#/${p}"${cls ? ` class="${cls}"` : ''}${p === page ? ' aria-current="page"' : ''}>${label === 'Bible story' && STORY_NAME[LANG] || t(label)}</a>`;
  const name = menu === 'bible' ? 'Bible pages' : 'Timeline pages';
  // A word on the button at every size: the short one where the header has less room. Only the shown one is read out.
  bar.innerHTML = `<button id="subtoggle" type="button" aria-expanded="false" aria-controls="sublist"><span class="s-long">${name}</span><span class="s-short">Pages</span> ▾</button>${menu === 'time' && page !== 'prophecy' ? link(list[1], 'quick') : ''}<div id="sublist"></div>`;
  const open = on => { bar.classList.toggle('open', on); $('#sublist').innerHTML = on ? list.map(x => link(x)).join('') : ''; $('#subtoggle').setAttribute('aria-expanded', on); };
  bar.onclick = e => { if (e.target.closest('#subtoggle')) open(!bar.classList.contains('open')); else if (e.target.closest('a')) open(false); };
  bar.onkeydown = e => { if (e.key === 'Escape') { open(false); $('#subtoggle').focus(); } };
}

// The three tools for a church service and for sharing the Gospel.
function viewTeach(el) {
  el.innerHTML = `<div class="page"><h1>${t('teach')}</h1><nav class="section-grid" aria-label="${t('teach')}">${LessonView.linkPanel('For teachers and preachers', [
    {href:'#/control',label:'Presentation',description:'Bible, lessons, hymns and media for a church service'},
    {href:'#/print',label:'Print Studio',description:'Gospel tracts to print, in English, Tagalog and Cebuano'},
    {href:'#/hymnal',label:'Hymnal',description:'English and Cebuano hymn collection (private import)'}
  ])}</nav></div>`;
}

function viewMore(el) { el.innerHTML = `<div class="page"><h1>${t('more')}</h1><div class="cards">${[['hymnal', 'English and Cebuano hymn collection (private import)'], ['control', 'Bible, lessons, hymns and media for a church service'], ['print', 'Gospel tracts to print, in English, Tagalog and Cebuano'], ['story', ceb('From Genesis to Revelation in 16 parts')], ['lines', 'From Antioch to the King James Bible, and from Alexandria to modern versions'], ['survey', 'Writer, date, outline and key verses of all 66 books'], ['words', 'Strong\'s Hebrew and Greek, and Webster 1828'], ['map', 'Every event from Genesis to Revelation, with the place name today'], ['dispensations', 'Innocence to the Kingdom, with drawings'], ['calendar', 'Today’s Jewish date, feasts, date changer'], ['study', 'Terms, history stories, Hebrew and Greek, lessons, people'], ['end', 'All last-day events on one chart'], ['about', 'Teaching view, sources, limits']].map(([k, d]) => `<a class="card" href="#/${k}"><b>${k === 'hymnal' ? 'Hymnal' : k === 'control' ? 'Presentation' : k === 'print' ? 'Print Studio' : k === 'end' ? t('endtimes') : k === 'story' ? ceb('The Bible story in order') : k === 'dispensations' ? ceb('The 7 dispensations') : k === 'map' ? ceb('Bible map') : k === 'words' ? ceb('Word dictionaries') : k === 'survey' ? ceb('Bible survey') : k === 'lines' ? ceb('Two lines of Bible text') : t(k)}</b><span>${d}</span></a>`).join('')}</div><p class="by">Designed by <b>Prexyll Palma</b></p></div>`; }
