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
    // Chronological axis with anchored year ticks and alternating event cards.
    // Give close dates a minimum separation, preserving order and avoiding overlap.
    if (matches.length) {
      const sorted = [...matches].sort((a,b) => a.year - b.year || a.id - b.id);
      const lo = sorted[0].year, hi = sorted[sorted.length - 1].year;
      const scale = Math.max(1, hi - lo);
      const width = Math.max(880, sorted.length * 150);
      const start = 80, end = width - 100, cardWidth = 180;
      let last = -Infinity;
      const positions = sorted.map(e => {
        const ideal = start + ((e.year - lo) / scale) * (end - start);
        const x = Math.max(ideal, last + cardWidth + 14);
        last = x;
        return {e,x};
      });
      const actualWidth = Math.max(width,last + cardWidth + 30);
      const axisY = 156;
      timeline.innerHTML = '<div style="overflow-x:auto;padding:8px 0 14px">' +
        '<div style="position:relative;width:' + actualWidth + 'px;height:322px;margin:0 auto">' +
        '<div style="position:absolute;left:30px;right:30px;top:' + axisY + 'px;height:3px;background:var(--gold)"></div>' +
        positions.map(({e,x},i) => {
          const upper = i % 2 === 0, cardTop = upper ? 15 : 207;
          const stemTop = upper ? 96 : axisY, stemHeight = upper ? axisY - 96 : 51;
          return '<div style="position:absolute;left:' + (x + 7) + 'px;top:' + (axisY - 6) + 'px;width:13px;height:13px;border-radius:50%;background:var(--gold);border:2px solid var(--bg,#1e2417)"></div>' +
            '<div style="position:absolute;left:' + (x + 13) + 'px;top:' + stemTop + 'px;width:2px;height:' + stemHeight + 'px;background:var(--gold);opacity:.8"></div>' +
            '<a href="#/church-history/' + e.id + '" class="btn" style="position:absolute;left:' + x + 'px;top:' + cardTop +
            'px;width:' + cardWidth + 'px;min-height:64px;box-sizing:border-box;white-space:normal;text-align:left;padding:8px;font-size:12px;line-height:1.35">' +
            '<b>AD ' + e.year + '</b><span style="display:block;margin-top:4px">' + esc(e.title) + '</span></a>';
        }).join('') +
        '<span style="position:absolute;left:30px;top:171px;font-size:12px">AD ' + lo + '</span>' +
        '<span style="position:absolute;right:30px;top:171px;font-size:12px">AD ' + hi + '</span>' +
        '</div><p class="hint">' + sorted.length + ' events · Dates are approximate. Scroll horizontally to follow the chronology.</p></div>';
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
