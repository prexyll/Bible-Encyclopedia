// Calendar, study pages (terms, words, lessons, people and places), and about.
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dmy = d => `${d.d} ${MN[d.m - 1]} ${fy(d.y)}`;
const heb = j => { const h = Cal.jdnToHeb(j); return `${h.d} ${Cal.monthName(h.y, h.m)} ${h.y}`; };
let calYear = null;
function viewCalendar(el) {
  const n = new Date(), now = Cal.gregToJdn(n.getFullYear(), n.getMonth() + 1, n.getDate()), up = Cal.upcoming(now), H = Cal.jdnToHeb(now); calYear ??= H.y;
  const fr = f => `<li><b>${f.name}</b><span>${dmy(Cal.jdnToGreg(f.jdn))}, ${WD[Cal.weekday(f.jdn)]}</span><span class="hint">${f.hd} ${f.hm}${f.days > 1 ? `, ${f.days} days` : ''}${f.lev ? '' : ', not in Leviticus 23'}</span><p>${esc(f.meaning)}. ${refLinks(f.refs)}</p></li>`;
  const away = up[0].jdn - now;
  el.innerHTML = `<div class="page"><h1>${t('calendar')}</h1><div class="section-grid calendar-overview">
    <section class="section-panel today calendar-today"><h2>${t('today')}</h2><p>${WD[Cal.weekday(now)]}, ${dmy(Cal.jdnToGreg(now))}</p><p class="big">${heb(now)}</p><p class="hint">The Jewish day begins at sunset, so after sunset it is already ${heb(now + 1)}.</p><p><b>${up[0].name}</b> ${away > 0 ? `begins in ${away} day${away === 1 ? '' : 's'}` : 'is now'}. Next is ${up[1].name}, in ${up[1].jdn - now} days.</p></section>
    <nav aria-label="Calendar">${LessonView.linkPanel('Study and tools', [
      {href:'#/calendar-lessons',label:'Calendars and Biblical Timekeeping',description:'19 lessons'},
      {href:'#/bc-ad',label:'History of BC and AD',description:'9 lessons'},
      {href:'#/calendar-tools',label:'Biblical Timekeeping Calculators',description:'Jewish hours, calendar conversions and more'},
      {href:'#/reading',label:"Today's Bible Reading",description:'52-week reading plan'}
    ])}</nav></div>
        <div class="section-grid calendar-workbench"><section class="section-panel"><h2>Change a date</h2><form id="conv" class="form"><label>Day<input name="d" type="number" min="1" max="31" value="${n.getDate()}" required></label><label>Month<select name="m">${MN.map((m, i) => `<option value="${i + 1}" ${i === n.getMonth() ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Year<input name="y" type="number" min="1" max="9999" value="${n.getFullYear()}" required></label><label>Era<select name="e"><option>AD</option><option>BC</option></select></label><label>Written in<select name="c"><option value="">The usual calendar</option><option value="g">Gregorian</option><option value="j">Julian</option></select></label></form><div id="cout" class="result" aria-live="polite"></div>
    </section><section class="section-panel"><h2>Count years</h2><form id="span" class="form"><label>From<input name="a" type="number" min="1" max="9999" value="444" required></label><label>Era<select name="ae"><option>BC</option><option>AD</option></select></label><label>To<input name="b" type="number" min="1" max="9999" value="33" required></label><label>Era<select name="be"><option>AD</option><option>BC</option></select></label></form><div id="sout" class="result" aria-live="polite"></div>
    </section></div><section class="section-panel" id="cal-hours"></section><section class="section-panel"><h2>Feasts of Jewish year <span id="hy"></span></h2><p class="hint">Each feast begins at sunset on the evening before the date shown.</p><div class="row"><button class="btn" data-y="-1">‹ ${t('prev')}</button><button class="btn" data-y="1">${t('next')} ›</button></div><ul class="feasts" id="feasts"></ul>
    <p><a class="btn main" href="#/prophecy/feasts">See the feasts drawn as prophecy</a></p></section>
    <details><summary>How exact is this?</summary><p>Jewish dates use today's fixed rules, set about the 4th century AD. Before that, months began when the new moon was seen, so Bible-time dates here can be off by a day or a month. The usual calendar means Julian up to 4 October 1582 and Gregorian from 15 October 1582. There is no year 0: 1 BC is followed by AD 1.</p></details></div>`;
  const conv = () => {
    const f = new FormData($('#conv')), d = +f.get('d'), m = +f.get('m'), y = f.get('e') === 'BC' ? 1 - f.get('y') : +f.get('y'), o = $('#cout'); let c = f.get('c');
    if (!+f.get('y') || !d) { o.textContent = 'Type a day and a year from 1 up.'; return; }
    const jul = Cal.julToJdn(y, m, d); if (!c) { c = jul < 2299161 ? 'j' : 'g'; if (y === 1582 && m === 10 && d > 4 && d < 15) { o.textContent = 'These days were skipped when the calendar changed in October 1582.'; return; } }
    const j = c === 'j' ? jul : Cal.gregToJdn(y, m, d), back = c === 'j' ? Cal.jdnToJul(j) : Cal.jdnToGreg(j);
    if (back.d !== d) { o.textContent = `${MN[m - 1]} ${fy(y)} does not have ${d} days.`; return; }
    const hb = Cal.jdnToHeb(j);
    o.innerHTML = `<dl><dt>Weekday</dt><dd>${WD[Cal.weekday(j)]}</dd><dt>Gregorian</dt><dd>${dmy(Cal.jdnToGreg(j))}</dd><dt>Julian</dt><dd>${dmy(Cal.jdnToJul(j))}</dd><dt>Jewish</dt><dd>${hb.y > 0 ? heb(j) : 'Before the count begins'}</dd><dt>From the Cross</dt><dd>${fromCross(y)}</dd></dl>`;
  };
  const span = () => { const f = new FormData($('#span')), A = f.get('ae') === 'BC' ? 1 - f.get('a') : +f.get('a'), B = f.get('be') === 'BC' ? 1 - f.get('b') : +f.get('b'), n = Math.abs(B - A); $('#sout').innerHTML = !+f.get('a') || !+f.get('b') ? 'There is no year 0. Use 1 or more.' : `<b>${n} year${n === 1 ? '' : 's'}</b> from ${fy(A)} to ${fy(B)}${(A <= 0) !== (B <= 0) ? ', with one year taken off because there is no year 0' : ''}.`; };
  const feasts = () => { $('#hy').textContent = calYear; $('#feasts').innerHTML = Cal.feastsOf(calYear).sort((a, b) => a.jdn - b.jdn).map(fr).join(''); };
  $('#conv').oninput = conv; $('#span').oninput = span; $('#conv').onsubmit = $('#span').onsubmit = e => e.preventDefault();
  $$('[data-y]', el).forEach(b => b.onclick = () => { calYear = Math.max(3762, calYear + +b.dataset.y); feasts(); });
  conv(); span(); feasts();
  if (typeof viewCalendarTools === 'function') viewCalendarTools($('#cal-hours'), ['hours'], true);
}

const NAMES = (() => { const m = new Map(); for (const e of HISTORY) for (const [k, s] of [['person', e.people], ['place', e.place]]) for (const n of s.split(',').map(x => x.trim()).filter(Boolean)) { if (!m.has(n)) m.set(n, { n, k, ev: [] }); m.get(n).ev.push(e); } return [...m.values()].sort((a, b) => a.n.localeCompare(b.n)); })();
const LG = LESSON_TOPICS;
const STUDY = [['term', 'Terms'], ['story', 'History stories'], ['bc-ad', 'History of BC and AD'], ['bible-history', 'History of the Bible'], ['church-history', 'Church History'], ['missionary-history', 'Jesuits and Missionary History'], ['philippine-history', 'Christianity in the Philippines'], ['word', 'Hebrew, Greek and Aramaic'], ['lesson', 'Lessons'], ['comparative', 'Comparative Religion and Doctrinal Studies'], ['gospel-roads', 'How to Share the Gospel'], ['reading', '52-Week Bible Reading'], ['gospel', 'Gospel Chronology'], ['theo', 'Theology'], ['name', 'People and places']];
// A lesson's points: heading, our explanation, then its KJV verses; a point may carry a small table.
const lessonPoints = (l, quotes) => (l[8] || []).map((p, i) => LessonView.point({title:p[0], text:p[1], refs:p[2], rows:p[3] || [], number:i+1}, quotes)).join('');
// Teaching drawings for a lesson, when that group is loaded.
const drawings = (kind, key) => typeof FOTVisuals === 'undefined' ? '' : FOTVisuals.section(kind, key);
function viewStudy(el, [tab = '', id, at, sub]) {
  if (!tab) {
    const groups = [
      ['Bible study', [['term','Biblical terms and meanings'], ['word','Search the original-language dictionaries'], ['lesson','New Believers course, Bible lessons and study notes'], ['gospel-roads','Seven Scripture-based Gospel paths and Five Things study'], ['theo','Bible doctrines'], ['comparative','14 studies in 5 categories, compared with the King James Bible'], {href:'#/study/visuals',label:'Bible drawings',description:'78 teaching drawings with Scripture references'}]],
      ['History and chronology', [['story','Historical events and stories'], ['bc-ad','9 lessons'], ['bible-history','14 lessons'], ['church-history','Historical timeline and events'], ['missionary-history','12 connected missionary studies'], ['philippine-history','12 Philippine Christianity and Baptist studies'], {href:'#/study/lesson/jesus',label:'Jesus’ Life and Ministry',description:'52 lessons in the order of the events'}]],
      ['Reading and reference', [['reading','Daily reading schedule'], ['name','Biblical people and locations']]],
      // Links to the existing calculators and calendar lessons; nothing is copied.
      ['Calendars and Biblical Time', [{href:'#/calendar-tools/hours',label:'Jewish Hours and Watches Converter',description:'Hours of the day and watches of the night'}, {href:'#/calendar-tools',label:'Biblical Timekeeping Calculators',description:'Dates, time periods, feasts and Daniel’s 70 Weeks'}, {href:'#/calendar-lessons',label:'Calendar History and Systems',description:'19 lessons'}]]
    ];
    el.innerHTML = `<div class="page wide"><h1>${t('study')}</h1><nav class="section-grid" aria-label="Study">${groups.map(([title,items])=>LessonView.linkPanel(title,items.map(x=>x.href ? x : {href:'#/study/'+x[0],label:STUDY.find(([id])=>id===x[0])[1],description:x[1]}))).join('')}</nav></div>`;
    return;
  }
  // Keep the legacy Study route working while displaying the complete dictionary.
  if (tab === 'word') return viewWords(el, []);
  if (tab === 'notes') { location.replace('#/study/lesson/bible-notes'); return; } // links to the removed Bible Notes page
  // Comparative studies are their own Study category; the older links under Lessons still open the same pages.
  if (tab === 'comparative') return viewComparative(el, [id, at]);
  if (tab === 'lesson' && id === 'comparative') return viewComparative(el, [at, sub]);
  if (tab === 'lesson' && id?.startsWith('jesus')) return viewJesusLessons(el, [id]);
  if (tab === 'lesson' && typeof RELATED_STUDIES !== 'undefined' && RELATED_STUDIES.some(s => s.id === id)) return viewRelatedStudy(el, id);
  if (tab === 'lesson' && typeof TopicLessons !== 'undefined' && TopicLessons.has(id)) return TopicLessons.open(el, id);
  if (tab === 'lesson' && id === 'bible-notes') return BibleNotes.open(el, at);
  if (tab === 'lesson' && id === 'discipleship') return Discipleship.open(el, at);
  if (tab === 'bc-ad') return viewBcAdLessons(el, [id]);
  if (tab === 'bible-history') return viewBibleHistoryLessons(el, [id]);
  if (tab === 'philippine-history') return viewChurchHistory(el, [id],13);
  if (tab === 'missionary-history') return viewChurchHistory(el, [id],12);
  if (tab === 'church-history') return viewChurchHistory(el, [id]);
  if (tab === 'visuals') { LessonView.mount(el, FOTVisuals.page(id)); if (typeof Encyclopedia !== 'undefined') { Encyclopedia.nameMaps(el); $$('[data-ev]', el).forEach(a => a.onclick = () => { TL.goto = 'ev:' + a.dataset.ev; }); } return; }
  if (!STUDY.some(s => s[0] === tab)) tab = 'term';
  const page = h => LessonView.mount(el, h), listPage = h => LessonView.mount(el, h, LessonView.crumb('#/study', 'Study'));
  const crumb = LessonView.crumb('#/study/' + tab, STUDY.find(s => s[0] === tab)[1]), quotes = LessonView.passages;
  // The glossary file is loaded for these pages; the earlier pages still work without it.
  const glossary = typeof Encyclopedia === 'undefined' ? null : Encyclopedia;
  if (tab === 'term') {
    if (glossary && id && glossary.termPage(el, id)) return;
    const x = TERMS.find(y => slug(y.t) === id);
    if (x) return page(`${crumb}<h1>${esc(x.t)}</h1><p class="lead">${esc(x.d)}</p>${langNote()}<p>${esc(x.x)}</p>${x.p ? `<div class="one">${pThumb(pById(x.p))}</div>` : ''}<h2>Key verses</h2>${quotes(refList(x.r))}
      ${x.w ? `<h2>Hebrew and Greek</h2>${x.w.map(w => STRONGS.find(s => s[0] === w)).filter(Boolean).map(wCard).join('')}` : ''}<div class="viewbox"><h2>Views</h2><p>The teaching above is Biblical Truth — Rightly Divided.</p>${x.v ? `<p>${esc(x.v)}</p>` : ''}</div>${x.l ? `<h2>${t("lessons")}</h2>${x.l.map(n => LESSONS.find(l => l[0] === n)).filter(Boolean).map(lChip).join("")}` : ""}${glossary ? glossary.termExtras(x) : ''}`);
    if (glossary) return glossary.termList(el);
    return listPage(`<h1>Terms</h1>${langNote()}<div class="cards">${TERMS.map(x => `<a class="card" href="#/study/term/${slug(x.t)}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span></a>`).join('')}</div>`);
  }
  if (tab === 'gospel-roads') {
    if(id==='three-standards') {
      const lesson=FOT_GOSPEL_STANDARDS, passages=refs=>LessonView.passages(refs.split(';').map(x=>parseRef(x.trim())).filter(Boolean),{max:null});
      return page(`${LessonView.crumb('#/study/gospel-roads','Gospel Sharing')}<h1>${esc(lesson.title)}</h1><p class="lead">${esc(lesson.intro)}</p>
      ${lesson.sections.map(s=>`<section class="lpt"><h2>${esc(s.title)}</h2>${passages(s.refs)}</section>${s.points.map(x=>`<section class="lpt"><h3>${esc(x.title)}</h3><p>${esc(x.explanation)}</p>${passages(x.refs)}</section>`).join('')}`).join('')}
      <p><a class="btn" href="#/study/lesson/five-things-to-know-to-be-saved">Five Things People Need to Know to Be Saved</a></p>`);
    }
    const road=FOT_GOSPEL_ROADS.find(r=>r.id===id);
    if (road) return page(`${LessonView.crumb('#/study/gospel-roads','Gospel Sharing')}<h1>${esc(road.title)}</h1>
      <p class="lead">${esc(road.description)}</p>
      <nav class="daniel-lesson-timeline" aria-label="Gospel road steps">${road.steps.map(s=>`<a class="section-panel" href="#road-step-${s.number}"><b>${s.number}. ${esc(s.title)}</b><small>${esc(s.refs)}</small></a>`).join('')}</nav>
      ${road.steps.map(s=>`<section id="road-step-${s.number}" class="lpt"><h2>${s.number}. ${esc(s.title)}</h2><p>${esc(s.explanation)}</p>${LessonView.passages(s.refs.split(';').map(x=>parseRef(x.trim())).filter(Boolean),{max:null})}</section>`).join('')}
      <p class="hint">All paths explain the same Gospel of salvation by grace through faith in Jesus Christ. This outline is a teaching method, not a separate plan of salvation.</p>
      <p><a class="btn" href="#/study/lesson/five-things-to-know-to-be-saved">Five Things People Need to Know to Be Saved</a></p>`);
    return listPage(`<h1>How to Share the Gospel</h1><p class="lead">Choose a Bible-based teaching path. Every road uses ${scriptureTitle('KJV Scripture','Scripture')} and leads to the same Gospel of Jesus Christ.</p>
      ${LessonView.linkPanel('Start here: Gospel foundations',[
        {href:'#/study/lesson/five-things-to-know-to-be-saved',label:'1. Five Things People Need to Know to Be Saved',description:'Sin, Death, Judgment, Hell, Heaven and how to respond'},
        {href:'#/study/gospel-roads/three-standards',label:'2. Three Standards of God',description:'Holiness, blood atonement and faith: the complete lesson on the Three Requirements of God'}
      ])}
      <h2>Seven Scripture-based Gospel Roads</h2>
      <div class="section-grid">${FOT_GOSPEL_ROADS.map(r=>LessonView.linkPanel(r.title,[{href:'#/study/gospel-roads/'+r.id,label:'Open complete Scripture road',description:r.description}])).join('')}</div>`);
  }
  if (tab === 'lesson' && id === 'five-things-to-know-to-be-saved') {
    const lesson=FOT_GOSPEL_FIVE_THINGS, passages=refs=>LessonView.passages(refs.split(';').map(x=>parseRef(x.trim())).filter(Boolean),{max:null});
    return page(`${LessonView.crumb('#/study/gospel-roads','Gospel Sharing')}<h1>${esc(lesson.title)}</h1>
      <p class="meta">${esc(lesson.subtitle)} · ${scriptureTitle('KJV Bible study','Bible study')}</p>
      <p class="lead">A practical gospel-sharing outline: Sin, Death, Judgment, Hell, Heaven, and how to respond to Jesus Christ.</p>
      ${lesson.sections.map((s,i)=>s.title==='Sin' ? `<section class="lpt"><h2>${i+1}. Sin</h2>${lesson.sinTypes.map(x=>`<h3>${esc(x.title)}</h3><p>${esc(x.explanation)}</p>${passages(x.refs)}`).join('')}</section>${lesson.requirements.map((x,n)=>`<section class="lpt"${n?'':' id="three-requirements"'}><${n?'h3':'h2'}>${esc(x.title)}</${n?'h3':'h2'}>${x.refs?passages(x.refs):''}</section>`).join('')}<p><a class="btn" href="#/study/gospel-roads/three-standards">Complete lesson: ${esc(FOT_GOSPEL_STANDARDS.title)}</a></p>` : LessonView.point({number:i+1,title:s.title,text:esc(s.explanation),refs:s.refs.split(';').map(x=>x.trim())},refs=>LessonView.passages(refs,{max:null}))).join('')}
      ${drawings('lesson', 'five-things')}
      <p class="hint">Based on the supplied Five Things teaching outline. ${scriptureTitle('Scripture references are displayed from the KJV.','Scripture is shown in the Bible of the language you chose.')} Some references in the source notes require editorial checking.</p>`);
  }
  if (tab === 'lesson' && id === 'daniel-9-seventy-weeks') {
    const lesson = FOT_DANIEL_LESSON;
    const sections = lesson.sections.map(s => LessonView.point({
      title:s.heading, text:esc(s.explanation), refs:s.refs.split(';').map(r=>r.trim()).filter(Boolean),
      number:s.ordinal
    }, refs => LessonView.passages(refs, {max:null}))).join('').replace(/<p>(?=<a [^>]*>[^<]*<\/a> \(KJV\):)/g, '<p translate="no" lang="en">');
    const timeline = '<h2>Complete chronological chart</h2><ol class="daniel-lesson-timeline">'+
      lesson.timeline.map(x=>'<li><strong>'+esc(x.label)+'</strong><span>'+esc(x.chronology)+'</span><small>'+esc(x.kjv_references || x.refs)+'</small></li>').join('')+'</ol>';
    return page(`${LessonView.crumb('#/study/lesson','Lessons')}<h1>${esc(lesson.title)}</h1><p class="meta">Daniel 9:24–27 · Bible Prophecy · Complete Study</p>
      <p class="lead">${esc(lesson.summary)}</p><p><a class="btn main" href="#/prophecy/weeks">Daniel 9 prophecy drawing</a> <a class="btn" href="#/calendar-tools/daniel">Seventy Weeks calculator</a></p>
      ${sections}${timeline}${drawings('lesson', 'daniel')}<div class="viewbox"><h2>Chronology and interpretation notes</h2><p>${esc(lesson.notes)}</p></div>`);
  }
  if (tab === 'reading') { viewReadingCalendar(el, [id]); return; }
  if (tab === 'gospel') { viewGospelHarmony(el); return; }
  if (tab === 'theo') { const r = theoById(id); if (r) return page(theoLesson(r, quotes)); listPage(theoIndex()); theoFilter(el); return; }
  if (tab === 'word') {
    const s = STRONGS.find(y => y[0] === id);
    if (s) { const used = TERMS.filter(x => x.w?.includes(s[0])); return page(`${crumb}<h1>${esc(s[1])}</h1>${wCard(s)}${used.length ? `<h2>Terms</h2>${used.map(x => `<a class="chip" href="#/study/term/${slug(x.t)}">${esc(x.t)}</a>`).join('')}` : ''}`); }
    return listPage(`<h1>Hebrew and Greek words</h1><p class="hint">${STRONGS.length} key words from Strong's dictionaries. The meanings keep Strong's own short wording.</p>${STRONGS.map(wCard).join('')}`);
  }
  if (tab === 'lesson') {
    const l = LESSONS.find(y => y[0] === +id);
    if (l) { const ps = PROPHECIES.filter(p => p.lessons?.includes(l[0])), i = LESSONS.indexOf(l); return page(`${crumb}${LessonView.heading(l[0], l[1], LG[l[2]] || l[2])}<p class="lead">${linkify(l[7] || '')}</p>
      ${lessonPoints(l, l[0] > 102 ? (refs, o) => quotes(refs, {...o, max: 200}) : quotes)}${drawings('lesson', l[0])}${typeof lessonExtra === 'function' ? lessonExtra(l) : ''}${l[5].length ? `<h2>Main Bible books</h2>${l[5].map(b => { const n = bookId(b); return n ? `<a class="chip" href="#/bible/${n}/1">${esc(bookName(n))}</a>` : ''; }).join('')}` : ''}${ps.length ? `<h2>Related prophecy</h2><p class="hint">Study more: the prophecy page that goes with this lesson.</p><div class="gallery">${ps.map(pThumb).join('')}</div>` : ''}
      ${LessonView.navigation(LESSONS[i - 1] && {href:'#/study/lesson/'+LESSONS[i - 1][0],label:'← '+t('prev')}, LESSONS[i + 1] && {href:'#/study/lesson/'+LESSONS[i + 1][0],label:t('next')+' →'})}`); }
    const gs = [...new Set(LESSONS.map(x => x[2]))];
    listPage(`<div class="lessons"><h1>${t('lessons')} <span>${LESSONS.length}</span></h1><input id="lf" type="search" placeholder="Search lessons" aria-label="Filter lessons"><p id="lnone" class="hint" role="status"></p><div id="ll">${typeof Discipleship === 'undefined' ? '' : Discipleship.lessonSection()}${typeof TopicLessons === 'undefined' ? '' : TopicLessons.lessonSections()}${typeof RELATED_STUDIES === 'undefined' ? '' : `<section><h2>Related studies</h2><ul class="plain">${RELATED_STUDIES.map(s => `<li data-t="${esc([s.t, ...s.blocks.filter(b => b[0] === 'heading').map(b => b[2])].join(' ').toLowerCase())}"><a class="rowb" href="#/study/lesson/${s.id}"><b>${esc(s.t)}</b><span>Lesson ${s.lesson}</span></a></li>`).join('')}</ul></section>`}<section id="lesson-notes"><h2><a href="#/study/lesson/bible-notes">Bible Study Notes</a></h2><ul class="plain"><li data-t="bible study notes"><a class="rowb" href="#/study/lesson/bible-notes"><b>Open all Bible study notes</b><span>By Bible book and topic</span></a></li></ul></section>${gs.map(g => `<section><h2>${esc(LG[g] || g[0].toUpperCase() + g.slice(1))}</h2><ul class="plain">${LESSONS.filter(x => x[2] === g).map(x => `<li data-t="${esc(x[1].toLowerCase())}"><a class="rowb" href="#/study/lesson/${x[0]}"><b>${x[0]}. ${esc(x[1])}</b><span>${x[3]} verses</span></a></li>${x[1] === "Daniel's Seventy Weeks" ? `<li data-t="daniel's seventy weeks: from jerusalem's restoration to messiah cut off"><a class="rowb" href="#/study/lesson/daniel-9-seventy-weeks"><b>Daniel's Seventy Weeks: From Jerusalem's Restoration to Messiah Cut Off</b><span>Full 11-section study and timeline</span></a></li>` : ''}`).join('')}</ul></section>`).join('')}</div></div>`);
    const filter = $('#lf');
    loadLater(['links', 'bibleNotes']).then(() => { const ul = $('#lesson-notes ul', el); if (ul?.isConnected) { ul.insertAdjacentHTML('beforeend', BibleNotes.lessonRows()); if (filter.value) filter.oninput({ target: filter }); } }).catch(() => {});
    filter.oninput = e => { const w = e.target.value.toLowerCase(); $$('#ll li').forEach(li => li.hidden = !li.dataset.t.includes(w)); $$('#ll section').forEach(s => s.hidden = !$('li:not([hidden])', s)); $('#lnone').textContent = $('#ll li:not([hidden])') ? '' : t('none'); }; return;
  }
  if (tab === 'story') {
    const s = STORIES.find(y => y.id === id), pic = y => Art.svg(y.draw());
    if (!s) return listPage(`<h1>${ceb('History stories')}</h1>${langNote()}<div class="gallery">${STORIES.map(y => `<a class="pcard" href="#/study/story/${y.id}"><span class="pic">${pic(y)}</span><b>${esc(y.t)}</b><span class="hint">${y.ev.length} steps</span></a>`).join('')}</div>`);
    page(`${crumb}<h1>${esc(s.t)}</h1><div class="draw">${pic(s)}</div><p class="lead">${esc(s.d)}</p>${langNote()}${(s.qa || []).map(([q, a]) => `<div class="viewbox"><h2>${esc(q)}</h2><p>${linkify(a)}</p></div>`).join('')}<ol class="story">${s.ev.map(k => HISTORY.find(e => e.id === k)).map(e => `<li id="s-${e.id}" style="--c:${LCOL[e.layer]}"><time>${certain[e.certainty] === certain.exact ? '' : 'about '}${fy(astro(histYear(e)))}</time><h2>${esc(e.title)}</h2><p>${esc(crossGaps(e.text))}</p>${e.refs ? `<p>${refLinks(e.refs)}</p>` : ''}<p class="hint">Source: ${esc(e.source)}</p><a href="#/time" data-ev="${e.id}">Show on the timeline</a></li>`).join('')}</ol>
      ${['baptist', 'hunted', 'smyth'].includes(s.id) ? `<p><a class="btn main" href="#/trail">${ceb('The Baptist trail chart')}</a></p>` : ''}<div class="viewbox"><h2>Good to know</h2><p>${linkify(s.note)}</p></div>${s.l ? `<h2>${t('lessons')}</h2>${s.l.map(n => LESSONS.find(l => l[0] === n)).filter(Boolean).map(lChip).join('')}` : ''}<div class="row">${STORIES.filter(y => y !== s).map(y => `<a class="btn" href="#/study/story/${y.id}">${esc(y.t)}</a>`).join('')}</div>`);
    $$('[data-ev]', el).forEach(a => a.onclick = () => { TL.goto = 'ev:' + a.dataset.ev; });
    if (at) { const li = $(`#s-${CSS.escape(at)}`, el); li?.classList.add('at'); li?.scrollIntoView({ block: 'center' }); }
    return;
  }
  if (id && glossary?.namePage(el, id, NAMES)) return;
  const x = NAMES.find(y => y.n === id), goEv = () => $$('[data-ev]', el).forEach(a => a.onclick = () => { TL.goto = 'ev:' + a.dataset.ev; });
  if (x) { const ps = [...new Set(x.ev.map(e => e.prophecy).filter(Boolean))].map(pById).filter(Boolean); page(`${crumb}<h1>${esc(x.n)}</h1><h2>On the timeline</h2><ul class="plain">${x.ev.sort((a, b) => a.year - b.year).map(e => `<li><a class="rowb" href="#/time" data-ev="${e.id}"><b>${esc(e.title)}</b><span>${fy(astro(histYear(e)))}</span></a><p>${esc(crossGaps(e.text))} ${refLinks(e.refs)}</p></li>`).join('')}</ul>${ps.length ? `<h2>${t('prophecy')}</h2><div class="gallery">${ps.map(pThumb).join('')}</div>` : ''}<p><a class="btn" href="#/search/${encodeURIComponent(x.n)}">Search the Bible for ${esc(x.n)}</a></p>${glossary ? glossary.nameExtras(x, NAMES) : ''}`); return goEv(); }
  // Keep the source directory intact; filtering and paging only change what is displayed.
  const names = glossary ? glossary.directory(NAMES) : NAMES;
  const categories = glossary ? glossary.data().categories.name.filter(([code]) => names.some(y => glossary.catsOf(y.k, y.n).includes(code))) : [];
  listPage(`<h1>People and places</h1><p class="hint">Find people and locations of the Bible, church history and the historical timeline.</p>
    <section class="section-panel name-directory" aria-label="People and places directory">
      <div class="name-controls${categories.length ? ' enc-controls four' : ''}">
        <label>Search<input id="name-search" type="search" placeholder="Search a person or place" autocomplete="off"></label>
        <label>Show<select id="name-type"><option value="all">All entries</option><option value="person">People</option><option value="place">Places</option></select></label>
        <label>Sort<select id="name-sort"><option value="asc">Name A–Z</option><option value="desc">Name Z–A</option></select></label>
        ${categories.length ? `<label>Category<select id="name-cat"><option value="">All categories</option>${categories.map(([code, title]) => `<option value="${code}">${esc(title)}</option>`).join('')}</select></label>` : ''}
      </div>
      <p id="name-count" class="hint" role="status" aria-live="polite"></p>
      <div id="name-results"></div>
      <nav id="name-pages" class="name-pages" aria-label="Directory pages"></nav>
    </section>`);
  const search = $('#name-search', el), type = $('#name-type', el), sort = $('#name-sort', el), category = categories.length ? $('#name-cat', el) : null;
  const results = $('#name-results', el), pages = $('#name-pages', el), count = $('#name-count', el);
  let current = 1;
  const pageSize = 30;
  const render = () => {
    const q = search.value.trim().toLocaleLowerCase();
    const entries = names.filter(y => (type.value === 'all' || y.k === type.value) && `${y.n} ${y.written?.t || ''} ${(y.written?.a || []).join(' ')}`.toLocaleLowerCase().includes(q)
      && (!category?.value || glossary.catsOf(y.k, y.n).includes(category.value)));
    if (sort.value === 'desc') entries.reverse();
    const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));
    current = Math.min(current, totalPages);
    const first = (current - 1) * pageSize;
    count.textContent = entries.length ? `Showing ${first + 1}–${Math.min(first + pageSize, entries.length)} of ${entries.length} entries` : 'No matching entries';
    results.innerHTML = entries.length ? `<div class="name-grid">${entries.slice(first, first + pageSize).map(y => `<a class="name-entry" href="#/study/name/${encodeURIComponent(y.n)}"><span>${esc(y.written?.t || y.n)}</span><small>${y.k === 'person' ? 'Person' : 'Place'}</small></a>`).join('')}</div>` : '<p class="hint">Try another name or choose All entries.</p>';
    pages.innerHTML = entries.length > pageSize ? `<button type="button" class="btn" data-page="prev" ${current === 1 ? 'disabled' : ''}>Previous</button><span>Page ${current} of ${totalPages}</span><button type="button" class="btn" data-page="next" ${current === totalPages ? 'disabled' : ''}>Next</button>` : '';
  };
  for (const control of [search, type, sort, category].filter(Boolean)) control.addEventListener(control === search ? 'input' : 'change', () => { current = 1; render(); });
  pages.addEventListener('click', event => {
    const button = event.target.closest('button[data-page]');
    if (!button || button.disabled) return;
    current += button.dataset.page === 'next' ? 1 : -1;
    render();
    count.scrollIntoView({block:'nearest'});
  });
  render();
}
const wCard = s => `<div class="word"><b lang="${s[0][0] === 'H' ? 'he' : 'el'}">${esc(s[1])}</b><span>${esc(s[2])}</span><a href="#/words/${s[0]}">${s[0]}</a><p>${esc(s[4])}</p></div>`;

function viewMore(el) { el.innerHTML = `<div class="page"><h1>${t('more')}</h1><div class="cards">${[['hymnal', 'English and Cebuano hymn collection (private import)'], ['control', 'Bible, lessons, hymns and media for a church service'], ['print', 'Gospel tracts to print, in English, Tagalog and Cebuano'], ['story', ceb('From Genesis to Revelation in 16 parts')], ['lines', 'From Antioch to the King James Bible, and from Alexandria to modern versions'], ['survey', 'Writer, date, outline and key verses of all 66 books'], ['words', 'Strong\'s Hebrew and Greek, and Webster 1828'], ['map', 'Every event from Genesis to Revelation, with the place name today'], ['dispensations', 'Innocence to the Kingdom, with drawings'], ['calendar', 'Today’s Jewish date, feasts, date changer'], ['study', 'Terms, history stories, Hebrew and Greek, lessons, people'], ['end', 'All last-day events on one chart'], ['about', 'Teaching view, sources, limits']].map(([k, d]) => `<a class="card" href="#/${k}"><b>${k === 'hymnal' ? 'Hymnal' : k === 'control' ? 'Presentation' : k === 'print' ? 'Print Studio' : k === 'end' ? t('endtimes') : k === 'story' ? ceb('The Bible story in order') : k === 'dispensations' ? ceb('The 7 dispensations') : k === 'map' ? ceb('Bible map') : k === 'words' ? ceb('Word dictionaries') : k === 'survey' ? ceb('Bible survey') : k === 'lines' ? ceb('Two lines of Bible text') : t(k)}</b><span>${d}</span></a>`).join('')}</div><p class="by">Designed by <b>Prexyll Palma</b></p></div>`; }
// The owner's testimony, in his own voice: [heading, words, KJV verses].
const TESTIMONY = [
  ['God gave me teachers, but the Bible is the final authority', 'I thank God for the teachers who helped me. But every teaching must be tested by the Bible.', ['Ephesians 4:11-12', 'Acts 17:11']],
  ['The Bible explains itself', 'One verse explains another verse. God let me realize that I do not need to depend on other human scholars to understand His Word.', ['1 Corinthians 2:13', '2 Peter 1:20-21', 'Isaiah 28:10']],
  ['The Holy Spirit is our guide', 'The Holy Spirit gave the Scriptures, and He guides us to understand them.', ['John 16:13', 'John 14:26', '1 John 2:27']],
  ['Few explanations, more Bible', 'That is why this program gives only a little explanation and more of the Bible itself. The Word of God gives the light.', ['Psalms 119:130', 'Romans 10:17']],
  ['God connected His Word', 'God wired His Word together like a schematic diagram. Every part is connected. It is full of wonder, it is like finding treasure, and it becomes easy to understand.', ['Luke 24:27', 'Psalms 119:18', 'Psalms 119:162']],
  ['Why I use the King James Bible', 'I do not use other versions of the Bible that are corrupted. When words are changed or removed, the connection between the verses is lost.', ['Psalms 12:6-7', 'Proverbs 30:5-6', 'Revelation 22:18-19']],
  ['The King James Bible has helped many people be saved', 'For more than 400 years, the King James Bible has helped many people to understand the Word of God and be saved.', ['Romans 1:16', '1 Peter 1:23']],
  ['Believers were persecuted for the Word of God', 'Many of them were also persecuted because they believed the Word of God and stood for it.', ['2 Timothy 3:12', 'Matthew 5:10', 'Revelation 6:9']],
  ['History is only a reference', 'Historical events that are not in the Bible are used only as references, to show how prophecy was fulfilled and to fill the gaps in the timeline. They do not have the authority of Scripture.', ['2 Peter 1:19', 'Isaiah 46:9-10']],
  ['The secret things belong to God', 'God has not told us everything. The secret things belong to Him, but what He has revealed belongs to us.', ['Deuteronomy 29:29']],
  ['They understood because they read', 'In the days of Nehemiah, the people read the Word of God, and they understood it. We can understand it too, when we read it.', ['Nehemiah 8:8', 'Nehemiah 8:12']],
];
const testimonyHtml = () => `<section id="about-prexyll"><h2>About Prexyll</h2><p class="lead">My name is Prexyll Palma. Since 2013, I have been studying the Bible with the help of teachers and an online theology study program. By the help of the Holy Spirit, God let me realize that the Bible explains itself.</p>
  ${TESTIMONY.map(([h, words, refs]) => `<h3>${esc(h)}</h3><p>${esc(words)}</p>${LessonView.passages(refs.map(parseRef), {max:null, edition:'KJV'})}`).join('')}</section>`;
function viewAbout(el) {
  el.innerHTML = `<div class="page"><h1>${t('about')}</h1><p class="hint">Application version: <strong id="fot-version">v241</strong></p><p class="lead">See how the Bible connects: verse to verse, prophecy to history, word to meaning.</p><p class="by">Designed by <b>Prexyll Palma</b></p>
  ${testimonyHtml()}
  <h2>Teaching view</h2><p>Doctrine and prophecy follow Biblical Truth — Rightly Divided, a dispensational view. Where other Christians differ, the page says so. No date is set for any future event.</p>
  <h2>Dates</h2><p>Every event is marked as a known year, about this year, or disputed. Jesus was born about 4 BC (6 to 4 BC). The app places the Cross in AD 33. AD 30 is the other main date, and you can switch on the timeline. There is no year 0.</p>
  <h2>Sources</h2><ul><li>Lessons: written for this app, short explanations as Biblical Truth — Rightly Divided, with key verses from the King James Bible.</li><li>Baptist trail chart: drawn for this app from its own events. Groups and their order follow J. M. Carroll, The Trail of Blood (1931), and John T. Christian, A History of the Baptists, vol. 1 (1922, public domain), read online at The Reformed Reader. Labelled as the Baptist succession view.</li><li>Bible survey: “Bible Survey, Lecture Notes” by Matthew B. Gage, Baptist Basics University, BaptistBasics.org, CC BY-NC-SA 3.0, used with permission.</li><li>KJV with Strong's numbers: MySword module 2.9.4 by Costas Stergiou and Jon Graef. Public domain, but with Crown rights in the United Kingdom.</li><li>Strong's Hebrew and Greek Dictionaries, with Brown-Driver-Briggs and Thayer definitions: enhanced edition, Copyright 2011, Timothy S. Morton (www.BibleAnalyzer.com), All Rights Reserved. It may be used when it is given free of charge in an open format with its notice. The full notice is in <a href="data/strongs/NOTICE.txt">NOTICE.txt</a>. The original Strong's dictionaries are public domain. Joseph Thayer was a Unitarian, so test his notes about Christ by Scripture.</li><li>Noah Webster, An American Dictionary of the English Language, 1828. Public domain. MySword module by Costas Stergiou.</li><li>King James Version, 1769 text. Ang Dating Biblia, 1905. Ang Biblia, Bugna, 1917. All are public domain, but the KJV has Crown rights in the United Kingdom.</li><li>Cross references: MySword default set, ${bookLinks().length.toLocaleString()} links. Treasury of Scripture Knowledge, about 376,000 links, by John Canne and R. A. Torrey, public domain. It comes from the MySword module made by Costas Stergiou.</li><li>Hebrew and Greek: Strong's dictionaries from OpenScriptures, CC BY-SA.</li><li>Daniel: page references to Clarence Larkin, The Book of Daniel (1929). His charts are not copied.</li><li>History: the source is named on each event.</li><li>All drawings were made for this app.</li></ul>
  <h2>Limits</h2><ul><li>Explanations are in English. Menus, prophecy titles and Bible text also come in Tagalog and Cebuano.</li><li>Hebrew and Greek holds ${STRONGS.length} key words, not the full dictionary.</li></ul></div>`;
  fillVerses(el);
}
