// In the pages list "Bible story" has its full name; the Timeline's own button keeps the short word.
const STORY_NAME = { tl: 'Kuwento sa Biblia', ceb: 'Sugilanon sa Biblia' };
// The Teach and More pages, and the button listing the other Bible and Timeline pages. Loaded after the first page.
// The three tools for a church service and for sharing the Gospel.
function viewTeach(el) {
  el.innerHTML = `<div class="page"><h1>${t('teach')}</h1><nav class="section-grid" aria-label="${t('teach')}">${LessonView.linkPanel('For teachers and preachers', [
    {href:'#/control',label:'Presentation',description:'Bible, lessons, hymns and media for a church service'},
    {href:'#/print',label:'Print Studio',description:'Gospel tracts to print, in English, Tagalog and Cebuano'},
    {href:'#/hymnal',label:'Hymnal',description:'English and Cebuano hymn collection (private import)'}
  ])}</nav></div>`;
}

function viewMore(el) { el.innerHTML = `<div class="page"><h1>${t('more')}</h1><div class="cards">${[['hymnal', 'English and Cebuano hymn collection (private import)'], ['control', 'Bible, lessons, hymns and media for a church service'], ['print', 'Gospel tracts to print, in English, Tagalog and Cebuano'], ['story', ceb('From Genesis to Revelation in 16 parts')], ['lines', 'From Antioch to the King James Bible, and from Alexandria to modern versions'], ['survey', 'Writer, date, outline and key verses of all 66 books'], ['words', 'Strong\'s Hebrew and Greek, and Webster 1828'], ['map', 'Every event from Genesis to Revelation, with the place name today'], ['dispensations', 'Innocence to the Kingdom, with drawings'], ['calendar', 'Today’s Jewish date, feasts, date changer'], ['study', 'Terms, history stories, Hebrew and Greek, lessons, people'], ['end', 'All last-day events on one chart'], ['about', 'Teaching view, sources, limits']].map(([k, d]) => `<a class="card" href="#/${k}"><b>${k === 'hymnal' ? 'Hymnal' : k === 'control' ? 'Presentation' : k === 'print' ? 'Print Studio' : k === 'end' ? t('endtimes') : k === 'story' ? ceb('The Bible story in order') : k === 'dispensations' ? ceb('The 7 dispensations') : k === 'map' ? ceb('Bible map') : k === 'words' ? ceb('Word dictionaries') : k === 'survey' ? ceb('Bible survey') : k === 'lines' ? ceb('Two lines of Bible text') : t(k)}</b><span>${d}</span></a>`).join('')}</div><p class="by">Designed by <b>Prexyll Palma</b></p></div>`; }
