// Phase 8: separate lazy-loaded calendar and biblical timekeeping lessons.
function viewCalendarLessons(el, [id = '']) {
  const lessons = FOT_CALENDAR_LESSONS;
  const item = lessons.find(x => String(x.id) === String(id));
  const nav = '<p><a class="btn" href="#/calendar">← Calendar</a></p>';
  if (!item) {
    el.innerHTML = '<div class="page"><h1>Calendars and Biblical Timekeeping</h1><p class="lead">19 historical and biblical lessons. Interactive calculators will be added in a later phase.</p>'+nav+'<div class="cards">'+lessons.map(x => '<a class="card" href="#/calendar-lessons/'+x.id+'"><b>'+x.id+'. '+esc(x.title)+'</b><span>'+esc(x.refs)+'</span></a>').join('')+'</div></div>';
    return;
  }
  const refs = item.refs.split(';').map(s => s.trim()).filter(Boolean);
  const passages = refs.map(s => parseRef(s)).filter(Boolean);
  const i = lessons.indexOf(item);
  el.innerHTML = '<div class="page">'+nav+'<p><a href="#/calendar-lessons">All 19 lessons</a></p><h1>'+item.id+'. '+esc(item.title)+'</h1><p class="hint">Historical background and biblical interpretation are distinguished below.</p><h2>Historical background</h2><p>'+esc(item.history)+'</p><h2>Biblical study and interpretation</h2><p>'+esc(item.bible)+'</p><h2>KJV study passages</h2>'+LessonView.passages(passages,{max:null,edition:'KJV'})+'<p class="hint">Historical reconstruction is not Scripture. Calendar conversion tools are a separate future increment.</p><nav class="row">'+(i>0?'<a class="btn" href="#/calendar-lessons/'+lessons[i-1].id+'">← Previous</a>':'')+(i<lessons.length-1?'<a class="btn" href="#/calendar-lessons/'+lessons[i+1].id+'">Next →</a>':'')+'</nav></div>';
  if (typeof fillVerses === 'function') fillVerses(el);
}
