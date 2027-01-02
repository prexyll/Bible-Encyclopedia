// Phase 9: SQLite-generated history lessons, with KJV references and chronological diagrams.
function viewBcAdLessons(el, [id = '']) {
  const lessons = FOT_BC_AD_LESSONS;
  const own = lessons.find(x => String(x.id) === String(id)), item = own && ownWords('bcAd', own.id, own);
  const nav = '<p><a class="btn" href="#/calendar">Calendar</a> <a class="btn" href="#/calendar-tools">Calculators</a></p>';
  const chart = rows => '<table class="bc-ad-chart" aria-label="Chronological or comparison chart" style="width:100%;border-collapse:collapse;table-layout:fixed"><tbody>'+rows.map(([label,description])=>'<tr style="border-bottom:1px solid var(--line)"><th scope="row" style="width:36%;text-align:left;vertical-align:top;color:var(--gold);padding:10px 12px 10px 0;overflow-wrap:anywhere">'+esc(label)+'</th><td style="padding:10px 0;vertical-align:top;overflow-wrap:anywhere">'+esc(description)+'</td></tr>').join('')+'</tbody></table>';
  if (!item) {
    el.innerHTML = '<div class="page">'+LessonView.crumb('#/study','Study')+'<h1>History of BC and AD</h1>'+nav+'<p class="lead">Nine lessons on the origin and use of year numbering, historical chronology and the birth of Jesus Christ.</p><div class="section-grid lesson-index">'+LessonView.linkPanel('Lessons',lessons.map(x=>({href:'#/bc-ad/'+x.id,label:x.title,description:unmark(x.summary)})))+'<section class="section-panel"><h2>Year numbering at a glance</h2>'+chart(lessons[3].chart)+'</section></div></div>';
    return;
  }
  const i=lessons.indexOf(own);
  el.innerHTML='<div class="page">'+LessonView.crumb('#/bc-ad','History of BC and AD')+nav+'<h1>'+esc(item.title)+'</h1>'+wordsNote('bcAd',own.id)+'<p class="lead">'+rich(item.summary)+'</p><h2>Historical background</h2>'+item.sections.map(([heading,body])=>'<h3>'+esc(heading)+'</h3>'+richParas(body,'',rich)).join('')+'<h2>Chronological or comparison chart</h2><p class="hint">Sequence or equivalent labels; not a time-scaled chart.</p>'+chart(item.chart)+'<h2>Biblical study and interpretation</h2>'+richParas(item.application,'',rich)+'<h2>'+scriptureTitle('KJV study passages','Study passages')+'</h2>'+LessonView.passages(item.refs.map(parseRef).filter(Boolean),{max:null})+'<h2>Historical sources</h2><ul>'+item.sources.map(([title,url])=>'<li>'+esc(title)+'</li>').join('')+'</ul><p><a class="btn" href="#/calendar-tools/'+esc(item.tool)+'">Open related calculator</a></p><nav class="row">'+(i>0?'<a class="btn" href="#/bc-ad/'+lessons[i-1].id+'">← Previous</a>':'')+(i<lessons.length-1?'<a class="btn" href="#/bc-ad/'+lessons[i+1].id+'">Next →</a>':'')+'</nav></div>';
  if (typeof fillVerses === 'function') fillVerses(el);
}
