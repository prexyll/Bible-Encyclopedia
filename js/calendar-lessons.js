// Phase 8: separate lazy-loaded calendar and biblical timekeeping lessons.
function viewCalendarLessons(el, [id = '']) {
  const lessons = FOT_CALENDAR_LESSONS;
  const own = lessons.find(x => String(x.id) === String(id)), item = own && ownWords('calendarLessons', own.id, own);
  const nav = '<p><a class="btn" href="#/calendar-tools">Calculators</a> <a class="btn" href="#/bc-ad">History of BC and AD</a></p>';
  if (!item) {
    el.innerHTML = '<div class="page">'+LessonView.crumb('#/calendar','Calendar')+'<h1>Calendars and Biblical Timekeeping</h1><p class="lead">19 historical and biblical lessons. Use the calculators to explore calendar and timekeeping examples.</p>'+nav+LessonView.linkPanel('Lessons',lessons.map(x=>({href:'#/calendar-lessons/'+x.id,label:x.title,description:x.refs})))+'</div>';
    return;
  }
  const tool=({5:'date',9:'date',10:'date',12:'date',13:'feasts',14:'hours',15:'hours',16:'hours',17:'date',18:'era',19:'duration'})[item.id];
  const related=tool?'<p><a class="btn" href="#/calendar-tools/'+tool+'">Open related calculator</a></p>':'';
  const refs = item.refs.split(';').map(s => s.trim()).filter(Boolean);
  const passages = refs.map(s => parseRef(s)).filter(Boolean);
  const i = lessons.indexOf(own);
  el.innerHTML = '<div class="page">'+LessonView.crumb('#/calendar-lessons','Calendar lessons')+nav+'<h1>'+item.id+'. '+esc(item.title)+'</h1>'+wordsNote('calendarLessons',own.id)+'<p class="hint">Historical background and biblical interpretation are distinguished below.</p><h2>Historical background</h2>'+richParas(item.history,'',rich)+'<h2>Biblical study and interpretation</h2>'+richParas(item.bible,'',rich)+'<h2>'+scriptureTitle('KJV study passages','Study passages')+'</h2>'+LessonView.passages(passages,{max:null})+'<p class="hint">Historical reconstruction is not Scripture.</p>'+related+'<nav class="row">'+(i>0?'<a class="btn" href="#/calendar-lessons/'+lessons[i-1].id+'">← Previous</a>':'')+(i<lessons.length-1?'<a class="btn" href="#/calendar-lessons/'+lessons[i+1].id+'">Next →</a>':'')+'</nav></div>';
  if (typeof fillVerses === 'function') fillVerses(el);
}
