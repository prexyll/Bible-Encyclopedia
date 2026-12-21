// Phase 11: SQLite-generated church history, shared Study navigation and KJV reader.
function viewChurchHistory(el, [id = '']) {
  const data = FOT_CHURCH_HISTORY, events = data.events, eras = data.eras;
  const back = LessonView.crumb('#/study', 'Study');
  if (id) {
    const item = events.find(x => String(x.id) === String(id));
    if (!item) { location.hash = '#/church-history'; return; }
    const index = events.indexOf(item), era = eras.find(e => e.id === item.era);
    el.innerHTML = '<div class="page">' + LessonView.crumb('#/church-history','Church History') +
      '<h1>' + esc(item.title) + '</h1><p class="lead">' + esc(item.dateNote || ('About AD '+item.year)) +
      '</p><p><b>Period:</b> ' + esc(era?.title || '') + ' · <b>Place:</b> ' + esc(item.place || 'Not established') +
      '</p><h2>Historical account</h2><p>' + esc(item.narrative) + '</p>' +
      '<p class="hint">Evidence classification: ' + esc(item.evidence) + '. Dates may be approximate.</p>' +
      '<h2>Fundamental Baptist application</h2><p>' + esc(item.application) + '</p>' +
      '<h2>KJV Scripture</h2>' + LessonView.passages(item.refs.map(parseRef).filter(Boolean),{max:null,edition:'KJV'}) +
      '<h2>Sources</h2><ul>' + item.sources.map(s => '<li><a target="_blank" rel="noopener noreferrer" href="' +
      esc(s.url) + '">' + esc(s.title) + '</a> <span class="hint">(' + esc(s.type) + ')</span></li>').join('') +
      '</ul><nav class="row">' + (index ? '<a class="btn" href="#/church-history/'+events[index-1].id+'">← Previous</a>' : '') +
      (index < events.length-1 ? '<a class="btn" href="#/church-history/'+events[index+1].id+'">Next →</a>' : '') +
      '</nav></div>';
    if (typeof fillVerses === 'function') fillVerses(el);
    return;
  }
  el.innerHTML = '<div class="page">' + back + '<h1>Church History</h1>' +
    '<p class="lead">Chronological historical records. Dates are approximate; Scripture and later historical interpretation are distinguished.</p>' +
    '<div class="section-panel"><label for="church-search">Search events</label> <input id="church-search" type="search" placeholder="Event or place">' +
    ' <label for="church-era">Historical era</label> <select id="church-era"><option value="">All eras</option>' +
    eras.map(e => '<option value="'+e.id+'">'+esc(e.title)+'</option>').join('') + '</select></div>' +
    '<section class="section-panel"><h2>Interactive chronology</h2><p class="hint">Event positions use their approximate recorded years; spacing is proportional within the visible range.</p>' +
    '<div id="church-timeline" role="group" aria-label="Church history chronological timeline"></div></section>' +
    '<div id="church-results" aria-live="polite"></div></div>';
  const search = el.querySelector('#church-search'), filter = el.querySelector('#church-era'), output = el.querySelector('#church-results'), timeline = el.querySelector('#church-timeline');
  function draw() {
    const q = search.value.trim().toLocaleLowerCase(), era = filter.value;
    const matches = events.filter(e => (!era || String(e.era) === era) &&
      (!q || [e.title,e.place,e.narrative,e.dateNote].some(v => String(v || '').toLocaleLowerCase().includes(q))));
    // Compact chronological lanes. The horizontal axis is proportional to
    // approximate dates; labels use staggered rows to avoid overlap.
    if (matches.length) {
      const years = matches.map(e => e.year);
      const lo = Math.min(...years), hi = Math.max(...years), span = Math.max(1, hi - lo);
      const lanes = Math.min(3, matches.length);
      const height = 118 + (lanes - 1) * 44;
      timeline.innerHTML = '<div style="overflow-x:auto;padding:12px 4px">' +
        '<div style="position:relative;min-width:760px;height:' + height + 'px">' +
        '<div style="position:absolute;top:12px;left:2%;right:2%;height:2px;background:var(--gold)"></div>' +
        matches.map((e,i) => {
          const percent = 2 + ((e.year - lo) / span) * 96;
          const lane = i % lanes, top = 34 + lane * 44;
          // Keep long labels inside the timeline viewport.
          const x = Math.max(0, Math.min(100,percent));
          const left = Math.min(78,Math.max(0,x - 9));
          return '<div style="position:absolute;top:' + top + 'px;left:' + left + '%;width:22%;min-width:145px">' +
            '<a class="btn" style="display:block;padding:5px 7px;font-size:12px;line-height:1.3;white-space:normal;text-align:left" href="#/church-history/' + e.id + '" title="' + esc(e.title) + '">' +
            '<b>AD ' + e.year + '</b> · ' + esc(e.title) + '</a></div>';
        }).join('') +
        '</div><p class="hint">AD ' + lo + ' – AD ' + hi + ' · ' + matches.length + ' events. Scroll horizontally on narrow screens.</p></div>';
    } else {
      timeline.innerHTML = '<p class="hint">No events in this selection.</p>';
    }
    output.innerHTML = '<p class="hint">' + matches.length + ' historical event(s)</p>' +
      (matches.length ? LessonView.linkPanel('Chronological events',matches.map(e => ({
        href:'#/church-history/'+e.id,label:'AD '+e.year+' — '+e.title,description:e.place+' · '+e.dateNote
      }))) : '<p>No matching events.</p>');
  }
  search.addEventListener('input',draw); filter.addEventListener('change',draw); draw();
}
