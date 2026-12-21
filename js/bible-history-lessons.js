// Phase 10: SQLite-generated history lessons, with KJV references and chronological diagrams.
function viewBibleHistoryLessons(el, [id = '']) {
  // Reuse the existing approved Antioch/Alexandria diagram and its interactive details.
  if (id === 'text-lines') {
    const dispose = viewLines(el);
    el.querySelector('.page.lines').insertAdjacentHTML('afterbegin', '<p><a class="btn" href="#/bible-history">← History of the Bible</a> <a class="btn" href="#/bible-history/7">Transmission of Scripture</a></p>');
    return dispose;
  }
  const lessons = FOT_BIBLE_HISTORY_LESSONS;
  const item = lessons.find(x => String(x.id) === String(id));
  const nav = '<p><a class="btn" href="#/study">Study</a> <a class="btn" href="#/words">Hebrew, Greek and Aramaic</a></p>';
  const lineage = '<p><a class="btn" href="#/bible-history/text-lines">Bible text lineage: Antioch and Alexandria</a></p>';
  const chart = rows => '<table class="bible-history-chart" aria-label="Chronological or comparison chart" style="width:100%;border-collapse:collapse;table-layout:fixed"><tbody>'+rows.map(([label,description])=>'<tr style="border-bottom:1px solid var(--line)"><th scope="row" style="width:36%;text-align:left;vertical-align:top;color:var(--gold);padding:10px 12px 10px 0;overflow-wrap:anywhere">'+esc(label)+'</th><td style="padding:10px 0;vertical-align:top;overflow-wrap:anywhere">'+esc(description)+'</td></tr>').join('')+'</tbody></table>';
  if (!item) {
    el.innerHTML = '<div class="page"><h1>History of the Bible</h1>'+nav+'<p class="lead">Fourteen lessons on the origin, transmission, translation and publication of Scripture.</p>'+lineage+'<h2>English Bible history at a glance</h2>'+chart(lessons[12].chart)+'<h2>Lessons</h2><div class="cards">'+lessons.map(x=>'<a class="card" href="#/bible-history/'+x.id+'"><b>'+esc(x.title)+'</b><span>'+esc(x.summary)+'</span></a>').join('')+'</div></div>';
    return;
  }
  const i=lessons.indexOf(item);
  el.innerHTML='<div class="page">'+nav+'<p><a href="#/bible-history">All 14 Bible history lessons</a></p><h1>'+esc(item.title)+'</h1><p class="lead">'+esc(item.summary)+'</p><h2>Historical background</h2>'+item.sections.map(([heading,body])=>'<h3>'+esc(heading)+'</h3><p>'+esc(body)+'</p>').join('')+'<h2>Chronological or comparison chart</h2><p class="hint">Sequence or equivalent labels; not a time-scaled chart.</p>'+chart(item.chart)+([3,6,7,12,13,14].includes(item.id)?lineage:'')+'<h2>Biblical study and interpretation</h2><p>'+esc(item.application)+'</p><h2>KJV study passages</h2>'+LessonView.passages(item.refs.map(parseRef).filter(Boolean),{max:null,edition:'KJV'})+'<h2>Historical sources</h2><ul>'+item.sources.map(([title,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a></li>').join('')+'</ul><nav class="row">'+(i>0?'<a class="btn" href="#/bible-history/'+lessons[i-1].id+'">← Previous</a>':'')+(i<lessons.length-1?'<a class="btn" href="#/bible-history/'+lessons[i+1].id+'">Next →</a>':'')+'</nav></div>';
  if (typeof fillVerses === 'function') fillVerses(el);
}
