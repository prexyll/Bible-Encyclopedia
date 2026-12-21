// Phase 11: SQLite-generated church history, shared Study navigation and KJV reader.
function viewChurchHistory(el, [id = '']) {
  // Reuse existing approved historical studies; these are related readings, not duplicate event records.
  const relatedStudies = {
    4: [['writers', 'Church fathers and early writers']],
    9: [['writers', 'Church fathers and early writers']],
    10: [['writers', 'Church fathers and early writers']],
    5: [['catholic', 'How the Roman Catholic Church began']],
    7: [['smyth', 'Why John Smyth is not the founder of the Baptists'], ['baptist', 'The Trail of Blood: Baptist history']],
    11: [['hunted', 'Waldenses, Albigenses and Anabaptists: killed for their faith']],
    12: [['baptist', 'The Trail of Blood: Baptist history']]
  };
  const relatedLinks = item => (relatedStudies[item.id] || []).length ?
    '<h3>Related existing Foundation of Truth studies</h3><p>' + relatedStudies[item.id].map(([key,title]) =>
      '<a class="btn" href="#/study/story/' + key + '">' + esc(title) + '</a>').join(' ') + '</p>' : '';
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
      relatedLinks(item) +
      '<h2>KJV Scripture</h2>' + LessonView.passages(item.refs.map(parseRef).filter(Boolean),{max:null,edition:'KJV'}) +
      '<h2>Sources</h2><ul>' + item.sources.map(s => '<li><a target="_blank" rel="noopener noreferrer" href="' +
      esc(s.url) + '">' + esc(s.title) + '</a> <span class="hint">(' + esc(s.type) + ')</span></li>').join('') +
      '</ul><nav class="row">' + (index ? '<a class="btn" href="#/church-history/'+events[index-1].id+'">← Previous</a>' : '') +
      (index < events.length-1 ? '<a class="btn" href="#/church-history/'+events[index+1].id+'">Next →</a>' : '') +
      '</nav></div>';
    if (typeof fillVerses === 'function') fillVerses(el);
    return;
  }
  const ordered = [...events].sort((a,b) => a.year-b.year || a.id-b.id);
  const yearText = y => y < 0 ? Math.abs(y)+' BC' : 'AD '+y;
  el.innerHTML = '<div class="page">' + back + '<h1>Church History</h1>' +
    '<p class="lead">Study the history of Christianity by period, event and source. Historical evidence is distinguished from KJV teaching applications.</p>' +
    '<section class="section-panel"><div class="row" style="flex-wrap:wrap;align-items:end;gap:12px">' +
    '<label>Search events <input id="church-search" type="search" placeholder="Person, event or place"></label>' +
    '<label>Historical era <select id="church-era"><option value="">All eras</option>' +
    eras.map(e => '<option value="'+e.id+'">'+esc(e.title)+'</option>').join('') + '</select></label>' +
    '<label>Time scale <select id="church-scale"><option value="all">All history</option><option value="500">500 years</option><option value="200">200 years</option><option value="100">100 years</option></select></label>' +
    '<button class="btn" id="church-prev" type="button">← Earlier</button><button class="btn" id="church-next" type="button">Later →</button>' +
    '</div></section>' +
    '<section class="section-panel"><h2>Historical timeline</h2><p class="hint">Five eras · Century scale · Select a marker to examine its sources and Scripture connections. Dates may be approximate.</p>' +
    '<div id="church-timeline" role="group" aria-label="Church history timeline"></div></section>' +
    '<section class="section-panel" id="church-detail" tabindex="-1" aria-live="polite"></section>' +
    '<div id="church-results"></div></div>';
  const search = el.querySelector('#church-search'), eraFilter = el.querySelector('#church-era');
  const scale = el.querySelector('#church-scale'), timeline = el.querySelector('#church-timeline');
  const detail = el.querySelector('#church-detail'), output = el.querySelector('#church-results');
  let center = 1000, selected = null;
  function renderDetail(item) {
    if (!item) {
      detail.innerHTML = '<h2>Study an event</h2><p class="hint">Choose a marker on the timeline to inspect the historical account, source evidence, KJV connections and doctrinal application.</p>';
      return;
    }
    const era = eras.find(e => e.id === item.era);
    detail.innerHTML = '<h2>'+esc(item.title)+'</h2><p class="hint">'+yearText(item.year)+' · '+esc(era?.title || '')+' · '+esc(item.place || 'Location not established')+'</p>' +
      '<p>'+esc(item.narrative)+'</p><p class="hint">'+esc(item.dateNote)+' · Evidence: '+esc(item.evidence)+'</p>' +
      '<h3>Historical sources</h3><ul>'+item.sources.map(s => '<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+'</a> ('+esc(s.type)+')</li>').join('')+'</ul>' +
      '<h3>KJV study connections</h3><p>'+item.refs.map(r => '<a class="chip" href="#/search/'+encodeURIComponent(r)+'">'+esc(r)+'</a>').join(' ')+'</p>' +
      '<h3>Fundamental Baptist application</h3><p>'+esc(item.application)+'</p>' +
      relatedLinks(item) +
      '<p><a class="btn" href="#/church-history/'+item.id+'">Open full study →</a></p>';
  }
  function draw() {
    const q = search.value.trim().toLocaleLowerCase(), eraId = eraFilter.value;
    const period = scale.value === 'all' ? null : Number(scale.value);
    const min = period ? Math.max(30,center-period/2) : 30;
    const max = period ? min+period : Math.max(2000,...eras.map(e=>e.end||2000));
    const matches = ordered.filter(e => (!eraId || String(e.era)===eraId) &&
      (!q || [e.title,e.place,e.narrative,e.dateNote].some(v=>String(v||'').toLocaleLowerCase().includes(q))) &&
      e.year>=min && e.year<=max);
    const width = 1000, left = 34, right = 966, x = y => left + (y-min)/(max-min)*(right-left);
    const bandTop = 24, bandHeight = 29, axisY = 184;
    const tickStep = period && period<=200 ? 25 : period===500 ? 100 : 200;
    const ticks = [];
    for(let y=Math.ceil(min/tickStep)*tickStep;y<=max;y+=tickStep) ticks.push(y);
    const bands = eras.filter(e => (e.end||max)>=min && e.start<=max).map((e,i) => {
      const a=Math.max(min,e.start), b=Math.min(max,e.end||max);
      return '<rect x="'+x(a)+'" y="'+(bandTop+i*bandHeight)+'" width="'+Math.max(2,x(b)-x(a))+'" height="29" rx="5" fill="var(--gold)" opacity=".12"></rect>' +
        '<text x="'+(x(a)+5)+'" y="'+(bandTop+i*bandHeight+19)+'" font-size="12" fill="currentColor">'+esc(e.title)+'</text>';
    }).join('');
    // Named, keyboard-accessible event labels. Allocate lanes by screen position
    // so closely dated events remain individually visible at the full-history scale.
    const laneEnds = Array(5).fill(-Infinity), labelWidth = 146;
    const markers = matches.map(e => {
      const px = x(e.year), labelX = Math.max(4,Math.min(850,px-15));
      let lane = laneEnds.findIndex(end => labelX >= end + 8);
      if (lane < 0) lane = laneEnds.indexOf(Math.min(...laneEnds));
      laneEnds[lane] = labelX + labelWidth;
      const labelY = 218 + lane*34;
      const name = e.title.length > 22 ? e.title.slice(0,21)+'…' : e.title;
      return '<g class="church-marker" data-id="'+e.id+'" tabindex="0" role="button" style="cursor:pointer" aria-label="Study '+esc(yearText(e.year)+' '+e.title)+'">' +
        '<title>'+esc(yearText(e.year)+' — '+e.title)+'</title>' +
        '<line x1="'+px+'" y1="'+axisY+'" x2="'+(labelX+12)+'" y2="'+labelY+'" stroke="var(--gold)" opacity=".65"></line>' +
        '<circle cx="'+px+'" cy="'+axisY+'" r="6" fill="var(--gold)"></circle>' +
        '<rect x="'+labelX+'" y="'+labelY+'" width="'+labelWidth+'" height="29" rx="4" stroke="var(--gold)" stroke-width="1" fill="'+(selected===e.id?'var(--gold)':'var(--bg,#202719)')+'"></rect>' +
        '<text x="'+(labelX+8)+'" y="'+(labelY+12)+'" font-size="10" fill="currentColor" font-weight="bold">'+esc(yearText(e.year))+'</text>' +
        '<text x="'+(labelX+8)+'" y="'+(labelY+24)+'" font-size="11" fill="currentColor">'+esc(name)+'</text></g>';
    }).join('');
    timeline.innerHTML = '<div style="overflow-x:auto"><svg viewBox="0 0 1000 420" style="display:block;width:100%;min-width:680px;max-height:420px" role="img" aria-label="Church history eras, year scale and selectable event markers">' +
      bands+'<line x1="'+left+'" y1="'+axisY+'" x2="'+right+'" y2="'+axisY+'" stroke="var(--gold)" stroke-width="3"></line>' +
      ticks.map(y=>'<line x1="'+x(y)+'" y1="'+(axisY-7)+'" x2="'+x(y)+'" y2="'+(axisY+7)+'" stroke="var(--gold)"></line><text x="'+x(y)+'" y="'+(axisY+62)+'" font-size="12" text-anchor="middle" fill="currentColor">'+yearText(y)+'</text>').join('') +
      markers+'</svg></div><p class="hint">'+matches.length+' events in view · Select a circle, or use the event list below. Zoom to a century for closely spaced events.</p>';
    output.innerHTML = matches.length ? LessonView.linkPanel('Events in this period',matches.map(e=>({href:'#/church-history/'+e.id,label:yearText(e.year)+' — '+e.title,description:e.place+' · '+e.dateNote}))) : '<p class="hint">No events in this period. Change the era, search or time scale.</p>';
    renderDetail(matches.find(e=>e.id===selected)||null);
    timeline.querySelectorAll('.church-marker').forEach(node => {
      const activate = () => {
        selected=Number(node.dataset.id);
        renderDetail(matches.find(e=>e.id===selected));
        timeline.querySelectorAll('.church-marker').forEach(n=>{
          const active=Number(n.dataset.id)===selected;
          n.querySelector('rect')?.setAttribute('fill',active?'var(--gold)':'var(--bg,#202719)');
          n.setAttribute('aria-pressed',String(active));
        });
        detail.style.outline='2px solid var(--gold)';
        detail.style.outlineOffset='-2px';
        detail.scrollIntoView({behavior:calm()?'auto':'smooth',block:'start'});
        detail.focus({preventScroll:true});
      };
      node.addEventListener('click',activate);
      node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}});
    });
  }
  search.addEventListener('input',draw);
  eraFilter.addEventListener('change',()=>{const era=eras.find(e=>String(e.id)===eraFilter.value);if(era){center=(era.start+(era.end||2000))/2;scale.value='all';}draw();});
  scale.addEventListener('change',()=>{if(scale.value!=='all'&&center===1000)center=100;draw();});
  el.querySelector('#church-prev').addEventListener('click',()=>{if(scale.value==='all')scale.value='500';center=Math.max(30,center-Number(scale.value)/2);draw();});
  el.querySelector('#church-next').addEventListener('click',()=>{if(scale.value==='all')scale.value='500';center=Math.min(2000,center+Number(scale.value)/2);draw();});
  draw();
}
