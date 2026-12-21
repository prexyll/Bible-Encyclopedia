// Phase 8: separate lazy-loaded calendar and biblical timekeeping lessons.
function viewCalendarLessons(el, [id = '']) {
  const lessons = FOT_CALENDAR_LESSONS;
  const item = lessons.find(x => String(x.id) === String(id));
  const nav = '<p><a class="btn" href="#/calendar-tools">Calculators</a> <a class="btn" href="#/bc-ad">History of BC and AD</a></p>';
  if (!item) {
    el.innerHTML = '<div class="page">'+LessonView.crumb('#/calendar','Calendar')+'<h1>Calendars and Biblical Timekeeping</h1><p class="lead">19 historical and biblical lessons. Use the calculators to explore calendar and timekeeping examples.</p>'+nav+'<div class="cards">'+lessons.map(x => '<a class="card" href="#/calendar-lessons/'+x.id+'"><b>'+x.id+'. '+esc(x.title)+'</b><span>'+esc(x.refs)+'</span></a>').join('')+'</div></div>';
    return;
  }
  const tool=({5:'date',9:'date',10:'date',12:'date',13:'feasts',14:'hours',15:'hours',16:'hours',17:'date',18:'era',19:'duration'})[item.id];
  const related=tool?'<p><a class="btn" href="#/calendar-tools/'+tool+'">Open related calculator</a></p>':'';
  const refs = item.refs.split(';').map(s => s.trim()).filter(Boolean);
  const passages = refs.map(s => parseRef(s)).filter(Boolean);
  const i = lessons.indexOf(item);
  el.innerHTML = '<div class="page">'+LessonView.crumb('#/calendar-lessons','Calendar lessons')+nav+'<h1>'+item.id+'. '+esc(item.title)+'</h1><p class="hint">Historical background and biblical interpretation are distinguished below.</p><h2>Historical background</h2><p>'+esc(item.history)+'</p><h2>Biblical study and interpretation</h2><p>'+esc(item.bible)+'</p><h2>KJV study passages</h2>'+LessonView.passages(passages,{max:null,edition:'KJV'})+'<p class="hint">Historical reconstruction is not Scripture.</p>'+related+'<nav class="row">'+(i>0?'<a class="btn" href="#/calendar-lessons/'+lessons[i-1].id+'">← Previous</a>':'')+(i<lessons.length-1?'<a class="btn" href="#/calendar-lessons/'+lessons[i+1].id+'">Next →</a>':'')+'</nav></div>';
  if (typeof fillVerses === 'function') fillVerses(el);
}
