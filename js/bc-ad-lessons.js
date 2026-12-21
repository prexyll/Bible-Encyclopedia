// Phase 9: SQLite-generated history lessons, with KJV references and chronological diagrams.
function viewBcAdLessons(el, [id = '']) {
  const lessons = FOT_BC_AD_LESSONS;
  const item = lessons.find(x => String(x.id) === String(id));
  const nav = '<p><a class="btn" href="#/study">Study</a> <a class="btn" href="#/calendar">Calendar</a> <a class="btn" href="#/calendar-tools">Calculators</a></p>';
  const chart = rows => '<table class="bc-ad-chart" aria-label="Chronological or comparison chart" style="width:100%;border-collapse:collapse;table-layout:fixed"><tbody>'+rows.map(([label,description])=>'<tr style="border-bottom:1px solid var(--line)"><th scope="row" style="width:36%;text-align:left;vertical-align:top;color:var(--gold);padding:10px 12px 10px 0;overflow-wrap:anywhere">'+esc(label)+'</th><td style="padding:10px 0;vertical-align:top;overflow-wrap:anywhere">'+esc(description)+'</td></tr>').join('')+'</tbody></table>';
  if (!item) {
    el.innerHTML = '<div class="page"><h1>History of BC and AD</h1>'+nav+'<p class="lead">Nine lessons on the origin and use of year numbering, historical chronology and the birth of Jesus Christ.</p><h2>Year numbering at a glance</h2>'+chart(lessons[3].chart)+'<h2>Lessons</h2><div class="cards">'+lessons.map(x=>'<a class="card" href="#/bc-ad/'+x.id+'"><b>'+esc(x.title)+'</b><span>'+esc(x.summary)+'</span></a>').join('')+'</div></div>';
    return;
  }
  const i=lessons.indexOf(item);
  el.innerHTML='<div class="page">'+nav+'<p><a href="#/bc-ad">All nine history lessons</a></p><h1>'+esc(item.title)+'</h1><p class="lead">'+esc(item.summary)+'</p><h2>Historical background</h2>'+item.sections.map(([heading,body])=>'<h3>'+esc(heading)+'</h3><p>'+esc(body)+'</p>').join('')+'<h2>Chronological or comparison chart</h2><p class="hint">Sequence or equivalent labels; not a time-scaled chart.</p>'+chart(item.chart)+'<h2>Biblical study and interpretation</h2><p>'+esc(item.application)+'</p><h2>KJV study passages</h2>'+LessonView.passages(item.refs.map(parseRef).filter(Boolean),{max:null,edition:'KJV'})+'<h2>Historical sources</h2><ul>'+item.sources.map(([title,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a></li>').join('')+'</ul><p><a class="btn" href="#/calendar-tools/'+esc(item.tool)+'">Open related calculator</a></p><nav class="row">'+(i>0?'<a class="btn" href="#/bc-ad/'+lessons[i-1].id+'">← Previous</a>':'')+(i<lessons.length-1?'<a class="btn" href="#/bc-ad/'+lessons[i+1].id+'">Next →</a>':'')+'</nav></div>';
  if (typeof fillVerses === 'function') fillVerses(el);
}
