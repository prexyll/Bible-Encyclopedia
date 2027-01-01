// The Bible Reading Plan page: one day of the original 52-week plan, with the reader's own marks (js/reading-progress.js).
// The month, the year, missed readings and settings are in js/reading-schedule.js, loaded when they are opened.
const READING_WORDS={
 en:{h1:'52-Week Bible Reading Calendar',tabs:['Day','Month','Year','Missed','Settings'],prev:'Previous Day',next:'Next Day',date:'Select date',open:'Read all assigned chapters',weeks:'Show all 52 weeks',hide:'Hide all 52 weeks',full:'Full 52-week schedule',go:'Read',yearly:'January 1 calendar',own:'Your plan',begins:'Began',ends:'Expected completion',study:'Study'},
 tl:{h1:'52-Linggong Kalendaryo ng Pagbasa ng Biblia',tabs:['Araw','Buwan','Taon','Hindi nabasa','Mga setting'],prev:'Nakaraang Araw',next:'Susunod na Araw',date:'Pumili ng petsa',open:'Basahin ang lahat ng nakatakdang kabanata',weeks:'Ipakita ang lahat ng 52 linggo',hide:'Itago ang lahat ng 52 linggo',full:'Buong iskedyul ng 52 linggo',go:'Basahin',yearly:'Kalendaryong mula Enero 1',own:'Ang plano mo',begins:'Nagsimula',ends:'Inaasahang matatapos',study:'Pag-aaral'},
 ceb:{h1:'52 ka Semana nga Kalendaryo sa Pagbasa sa Biblia',tabs:['Adlaw','Bulan','Tuig','Wala mabasa','Mga setting'],prev:'Miaging Adlaw',next:'Sunod nga Adlaw',date:'Pagpili og petsa',open:'Basaha ang tanang nakatakda nga kapitulo',weeks:'Ipakita ang tanang 52 ka semana',hide:'Tagoa ang tanang 52 ka semana',full:'Tibuok iskedyul sa 52 ka semana',go:'Basaha',yearly:'Kalendaryo gikan sa Enero 1',own:'Imong plano',begins:'Nagsugod',ends:'Gilauman nga mahuman',study:'Pagtuon'},
};
const readingWord=k=>(READING_WORDS[LANG]||READING_WORDS.en)[k];
// The five parts of the page, and one line of progress above all of them.
function readingTabs(on){
 const hrefs=['#/reading','#/reading/month','#/reading/year','#/reading/missed','#/reading/settings'],late=ReadingPlan.missed().length;
 return '<nav class="seg wrap reading-tabs" aria-label="'+ReadingPlan.w('plan')+'">'+readingWord('tabs').map((name,i)=>'<a href="'+hrefs[i]+'"'+(i===on?' aria-current="page"':'')+'>'+name+(i===3&&late?' ('+late+')':'')+'</a>').join('')+'</nav>';
}
function readingSummary(){
 const s=ReadingPlan.state(),t=ReadingPlan.totals(s),w=ReadingPlan.w;
 return '<p class="lead">'+readingWord(s.mode==='own'?'own':'yearly')+' · '+readingWord('begins')+': '+ReadingPlan.long(t.first)+' · '+readingWord('ends')+': '+ReadingPlan.long(t.last)+' · '+ED_SHORT[ED()]+'</p>'+
  ReadingPlan.progress(t)+'<p>'+w('progress')+': <b>'+t.percent+'%</b> · '+t.read+' '+w('of')+' '+t.all+' '+w('chapters')+' · '+t.full+' '+w('of')+' '+t.days+' '+w('dayMany')+' '+w('done').toLowerCase()+'</p>';
}
const READING_SIGNS={done:'✓',part:'½',missed:'!',today:'●',next:'',early:'',none:''},READING_STATES={done:'done',part:'part',missed:'miss',today:'now',next:'coming',early:'early'};
const readingState=d=>READING_STATES[d.state]?ReadingPlan.w(READING_STATES[d.state]):'';
// The seven readings of one week of the plan, in reading order, each with the real weekday of its date.
const readingShort=n=>{const d=new Date(n*864e5);return ReadingPlan.w('months')[d.getUTCMonth()]+' '+d.getUTCDate();};
const readingWeekStart=d=>d.n-d.passed+(d.week-1)*7;
function readingWeekMarkup(d){
 const first=readingWeekStart(d),days=Array.from({length:7},(_,i)=>ReadingPlan.day(first+i));
 return '<div class="reading-day-grid">'+days.map(x=>{
  const name=ReadingPlan.w('days')[x.weekday],active=x.n===d.n;
  return '<div class="reading-day-card is-'+x.state+(active?' reading-day-selected':'')+'"><strong>'+name+' · '+x.kind+'</strong><span translate="no">'+esc(ReadingPlan.label(x))+'</span><small>'+[READING_SIGNS[x.state],readingState(x)].join(' ')+'</small>'+
   '<a href="#/reading/'+x.iso+'"'+(active?' aria-current="date"':'')+'>'+readingWord('go')+' · '+name+'</a></div>';
 }).join('')+'</div>';
}
function viewReadingCalendar(el,[part,more]){
 if(/^(month|year|missed|settings)$/.test(part||'')){
  let live=true;
  el.innerHTML='<div class="page reading-calendar"><p class="hint" role="status">'+t('loading')+'</p></div>';
  loadLater(['readingSchedule']).then(()=>{if(live)ReadingSchedule.view(el,part,more);},()=>{if(live)el.querySelector('.hint').textContent='A required application file could not load.';});
  return ()=>{live=false;};
 }
 const n=ReadingPlan.valid(part)?ReadingPlan.num(part):ReadingPlan.today(),w=ReadingPlan.w,here=()=>ReadingPlan.day(n);
 let d=here();
 el.innerHTML='<div class="page reading-calendar">'+LessonView.crumb('#/study',readingWord('study'))+'<h1>'+readingWord('h1')+'</h1><div id="reading-head"></div>'+
   '<div class="reading-controls"><a class="btn" id="reading-prev" href="#/reading/'+ReadingPlan.iso(n-1)+'">'+readingWord('prev')+'</a><a class="btn" id="reading-today" href="#/reading/'+ReadingPlan.iso(ReadingPlan.today())+'">'+w('today')+'</a><a class="btn" id="reading-next" href="#/reading/'+ReadingPlan.iso(n+1)+'">'+readingWord('next')+'</a>'+
   '<label>'+readingWord('date')+' <input id="reading-date" type="date" value="'+ReadingPlan.iso(n)+'"></label></div>'+
   '<div id="reading-day"></div><div id="reading-week"></div>'+
   (d.outside?'':'<button class="btn" id="reading-open">'+readingWord('open')+'</button> ')+'<button class="btn" id="reading-all-weeks" type="button">'+readingWord('weeks')+'</button>'+
   '<div id="reading-scripture" aria-live="polite"></div><div id="reading-weeks" hidden></div>'+
   '<p class="hint">52 Week Bible Reading Plan © Michael Coley (1995–2009). Used with permission. Source: Bible-Reading.com.</p></div>';
 ReadingPlan.mount(el.querySelector('#reading-head'),()=>readingTabs(0)+readingSummary()+(ReadingPlan.started?'':'<div class="rp-acts"><a class="btn main" href="#/reading/settings">'+w('begin')+'</a></div>'));
 ReadingPlan.mount(el.querySelector('#reading-day'),()=>{
  d=here();
  if(d.outside)return '<h2>'+ReadingPlan.long(n)+'</h2>'+ReadingPlan.outside(d,ReadingPlan.state());
  const to=ReadingPlan.next(n,0);
  return '<h2>'+d.kind+' · '+w('week')+' '+d.week+'</h2><p><strong>'+ReadingPlan.long(n)+'</strong>'+(readingState(d)?' · '+READING_SIGNS[d.state]+' '+readingState(d):'')+'</p>'+
   '<p class="reading-assignment" translate="no">'+esc(ReadingPlan.label(d))+'</p>'+
   ReadingPlan.chapterList(d)+'<div class="rp-acts">'+(to?ReadingPlan.link(to.d,to.chapter,'<span>'+w('next')+': <b translate="no">'+esc(bookName(to.d.book,ED()))+' '+to.chapter+'</b> →</span>','btn main'):'')+ReadingPlan.allButton(d)+'</div><p class="hint">'+w('printed')+'</p>';
 });
 ReadingPlan.mount(el.querySelector('#reading-week'),()=>{d=here();return d.outside?'':'<h2>'+w('week')+' '+d.week+' · '+readingShort(readingWeekStart(d))+' – '+readingShort(readingWeekStart(d)+6)+'</h2>'+readingWeekMarkup(d);});
 el.querySelector('#reading-date').onchange=e=>{if(ReadingPlan.valid(e.target.value))location.hash='#/reading/'+e.target.value;};
 el.querySelector('#reading-all-weeks').onclick=()=>{
  const list=el.querySelector('#reading-weeks'),button=el.querySelector('#reading-all-weeks');
  list.hidden=!list.hidden;button.textContent=readingWord(list.hidden?'weeks':'hide');
  if(!list.hidden&&!list.childElementCount){
   list.innerHTML='<h2>'+readingWord('full')+'</h2><div class="reading-week-list">'+READING_PLAN_52.map((week,i)=>'<section><h3>'+w('week')+' '+(i+1)+'</h3>'+week.map((_,day)=>{const at=readingAt(i*7+day);return '<p><strong>'+w('day')+' '+(i*7+day+1)+' · '+w('kinds')[at.column]+':</strong> <span translate="no">'+esc(readingAssignment(week[at.column]).label)+'</span></p>';}).join('')+'</section>').join('')+'</div>';
  }
 };
 if(!d.outside)el.querySelector('#reading-open').onclick=async()=>{
  const button=el.querySelector('#reading-open'),target=el.querySelector('#reading-scripture');
  const ed=ED();button.disabled=true;target.innerHTML='<p>'+t('loading')+'</p>';
  try{
   const blocks=[];
   for(const chapter of d.chapters){
    const ref={b:d.book,c:chapter,v:1,c2:chapter,v2:BIBLE_BOOKS[d.book-1].counts[chapter-1]};
    const text=await verses(ref,ed,300);
    blocks.push('<section class="reading-chapter"><h2 translate="no">'+esc(bookName(d.book,ed))+' '+chapter+'</h2>'+verseHtml(text,ref,ed)+'</section>');
   }
   if(target.isConnected)target.innerHTML=blocks.join('');
  }catch{if(target.isConnected)target.textContent='The '+scriptureTitle('KJV ','')+'chapters could not be loaded.';}
  finally{if(button.isConnected)button.disabled=false;}
 };
}
