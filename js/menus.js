// The Study, Teach and More menus. Loaded after the first page.
// The tools for a church service and for sharing the Gospel.
function viewTeach(el, part) {
  /* ministry: tools/public_release.py leaves out what is between these marks while no lesson is approved */
  if (part?.[0] === 'children') return viewChildrenMinistry(el, part.slice(1));
  /* end ministry */
  el.innerHTML = `<div class="page"><h1>${t('teach')}</h1><nav class="section-grid" aria-label="${t('teach')}">${LessonView.linkPanel('For teachers and preachers', [
    {href:'#/control',label:'Presentation',description:'Bible, lessons, hymns and media for a church service'},
    {href:'#/print',label:'Print Studio',description:'Gospel tracts to print, in English, Tagalog and Cebuano'},
    {href:'#/hymnal',label:'Hymnal',description:'English and Cebuano hymn collection (private import)'},
    /* ministry */
    {href:'#/teach/children',label:'Children and Youth Ministry',description:'Bible lessons for ages 3–6, 7–12 and 13–18'}
    /* end ministry */
  ])}</nav></div>`;
}

/* ministry */
// Its page is loaded only now; it is not on the first page or in the offline download.
function viewChildrenMinistry(el, path) {
  const at = location.hash, src = 'ministry/view.js' + new URL(document.querySelector('link[href^="css/app.css"]').href).search;
  el.innerHTML = `<div class="page"><p class="hint" role="status">${t('loading')}</p></div>`;
  (typeof FOTChildren === 'undefined' ? fetchScript(src) : Promise.resolve()).then(() => { if (location.hash === at) FOTChildren.view(el, path); }, () => {
    if (location.hash !== at) return;
    el.innerHTML = '<div class="page"><h1>Children and Youth Ministry</h1><p role="alert">This page could not be loaded. Check the connection, then try again.</p><button type="button" class="btn">Retry</button></div>';
    el.querySelector('button').onclick = () => viewChildrenMinistry(el, path);
  });
}
/* end ministry */

// The Study menu: five groups of links to pages that already exist. Side by side groups have the same number of rows,
// so no empty space is left beside them, and History is last, across both columns (owner, 2026-12-29).
function viewStudyMenu(el) {
  const at = (page, label, description) => ({href:'#/'+page, label, description});
  const groups = [
    ['Start Here', [at('study/lesson/discipleship','New Believers Course','14 steps for new Christians'), ['gospel-roads','Seven Scripture-based Gospel paths'], at('study/lesson/five-things-to-know-to-be-saved','Five Things to Know to Be Saved','Sin, Death, Judgment, Hell and Heaven'), at('study/lesson/12','How to Know You Are Saved','What the Bible says about assurance'), at('study/lesson/1','Why We Can Trust the Bible','The first Bible lesson'), at('study/lesson/biblical-prayer','Biblical Prayer','The DON’Ts and DO’s of prayer'), at('story','The Bible story in order','From Genesis to Revelation in 16 parts'), at('study/lesson/jesus','Jesus’ Life and Ministry','52 lessons in the order of the events')]],
    ['Lessons and Doctrine', [['lesson','New Believers course, Bible lessons and study notes'], at('study/lesson/bible-notes','Bible Study Notes','By Bible book and topic'), ['theo','Bible doctrines'], ['comparative','14 studies in 5 categories, compared with the King James Bible'], at('prophecy',t('prophecy'),'Prophecies and their fulfilment'), at('study/lesson/seven-feasts','The Seven Feasts of Israel','Leviticus 23 — Jesus Christ revealed'), at('dispensations','The 7 dispensations','From Innocence to the Kingdom, with drawings.'), at('end','End times chart','All the last-day events on one chart.')]],
    // Links to the existing calendar, lessons and calculators; nothing is copied.
    ['Calendar and Time', [at('calendar','Calendar and feasts','Today’s Jewish date, feasts and date changer'), at('calendar-lessons','Calendar History and Systems','19 lessons'), ['bc-ad','9 lessons'], at('calendar-tools','Biblical Timekeeping Calculators','Dates, time periods, feasts and Daniel’s 70 Weeks'), at('calendar-tools/hours','Jewish Hours and Watches Converter','Hours of the day and watches of the night'), at('study/lesson/daniel-9-seventy-weeks','Daniel’s Seventy Weeks','Daniel 9:24–27 · Complete study'), at('reading','52-week Bible reading','A daily reading schedule for one year.')]],
    ['Look Up', [['term','Biblical terms and meanings'], ['name','Biblical people and locations'], ['word','Search the original-language dictionaries'], at('map','Bible map','Places and journeys of the Bible'), at('survey','Bible survey','Writer, date, outline and key verses of all 66 books.'), at('links','Cross references','See how verses across the Bible connect.'), at('study/visuals','Bible drawings','78 teaching drawings with Scripture references')]],
    ['History', [['story','Historical events and stories'], ['bible-history','14 lessons'], at('gospel','Gospel Chronology','Matthew · Mark · Luke · John · Acts'), at('lines','Two lines of Bible text','Where your Bible came from'), ['church-history','Historical timeline and events'], at('trail','The Baptist trail chart','Churches through the centuries'), ['missionary-history','12 connected missionary studies'], ['philippine-history','12 Philippine Christianity and Baptist studies']]]
  ];
  el.innerHTML = `<div class="page wide"><h1>${t('study')}</h1><nav class="section-grid study-groups" aria-label="Study">${groups.map(([title,items])=>LessonView.linkPanel(title,items.map(x=>x.href ? x : {href:'#/study/'+x[0],label:STUDY.find(([id])=>id===x[0])[1],description:x[1]}))).join('')}</nav></div>`;
}

function viewMore(el) { el.innerHTML = `<div class="page"><h1>${t('more')}</h1><div class="cards">${[['hymnal', 'English and Cebuano hymn collection (private import)'], ['control', 'Bible, lessons, hymns and media for a church service'], ['print', 'Gospel tracts to print, in English, Tagalog and Cebuano'], ['story', ceb('From Genesis to Revelation in 16 parts')], ['lines', 'From Antioch to the King James Bible, and from Alexandria to modern versions'], ['survey', 'Writer, date, outline and key verses of all 66 books'], ['words', 'Strong\'s Hebrew and Greek, and Webster 1828'], ['map', 'Every event from Genesis to Revelation, with the place name today'], ['dispensations', 'Innocence to the Kingdom, with drawings'], ['calendar', 'Today’s Jewish date, feasts, date changer'], ['study', 'Terms, history stories, Hebrew and Greek, lessons, people'], ['end', 'All last-day events on one chart'], ['about', 'Teaching view, sources, limits']].map(([k, d]) => `<a class="card" href="#/${k}"><b>${k === 'hymnal' ? 'Hymnal' : k === 'control' ? 'Presentation' : k === 'print' ? 'Print Studio' : k === 'end' ? t('endtimes') : k === 'story' ? ceb('The Bible story in order') : k === 'dispensations' ? ceb('The 7 dispensations') : k === 'map' ? ceb('Bible map') : k === 'words' ? ceb('Word dictionaries') : k === 'survey' ? ceb('Bible survey') : k === 'lines' ? ceb('Two lines of Bible text') : t(k)}</b><span>${d}</span></a>`).join('')}</div><p class="by">Designed by <b>Prexyll Palma</b></p></div>`; }
