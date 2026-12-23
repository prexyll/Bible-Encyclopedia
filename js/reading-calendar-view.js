// Original 52-week public plan; no accounts, tracking, or personal start dates.
const READING_ALIASES={Rom:45,'2Cor':47,Gen:1,Josh:6,Ps:19,Job:18,Isa:23,Matt:40,'1Cor':46,Judg:7,Ruth:8,'1Sam':9,'2Sam':10,Ex:2,Gal:48,Eph:49,Phil:50,Col:51,'1Thes':52,'2Thes':53,'1Tim':54,'2Tim':55,Titus:56,Philemon:57,Heb:58,James:59,'1Pet':60,'2Pet':61,'1John':62,'2John':63,'3John':64,Jude:65,Deut:5,Lev:3,Num:4,'1Ki':11,'2Ki':12,'1Chr':13,'2Chr':14,Ezra:15,Neh:16,Esther:17,Prov:20,Eccl:21,Song:22,Jer:24,Lamentations:25,Ezek:26,Dan:27,Hosea:28,Joel:29,Amos:30,Obadiah:31,Jonah:32,Micah:33,Nahum:34,Habakkuk:35,Zephaniah:36,Haggai:37,Zechariah:38,Malachi:39,Rev:66,Mark:41,Luke:42,John:43,Acts:44};
function readingAssignment(text){
 const match=text.match(/^(.*?)\s+(\d+)(?:-(\d+))?$/);
 const alias=match?match[1]:text;
 const book=READING_ALIASES[alias];
 if(!book||!BIBLE_BOOKS[book-1])throw Error('Unknown reading: '+text);
 const total=BIBLE_BOOKS[book-1].counts.length;
 const from=match?Number(match[2]):1,to=match?Number(match[3]||match[2]):total;
 if(from<1||to>total||from>to)throw Error('Invalid reading: '+text);
 return {book,from,to,label:BIBLE_BOOKS[book-1][typeof ED==='function'?ED():'KJV']+' '+from+(to!==from?'–'+to:'')};
}
function readingIso(info){return [info.year,String(info.month).padStart(2,'0'),String(info.day).padStart(2,'0')].join('-');}
function readingMove(info,offset){
 const d=new Date(Date.UTC(info.year,info.month-1,info.day+offset));
 return readingDateInfo(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate());
}
const READING_DAY_NAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function readingDateForWeek(year,week,weekday){
 const jan1=new Date(Date.UTC(year,0,1)).getUTCDay();
 const offset=(weekday-jan1+7)%7+(week-1)*7;
 const d=new Date(Date.UTC(year,0,1+offset));
 return d.getUTCFullYear()===year?readingDateInfo(year,d.getUTCMonth()+1,d.getUTCDate()):null;
}
function readingWeekMarkup(week,year,selectedDate){
 return '<div class="reading-day-grid">'+READING_PLAN_52[week-1].map((text,day)=>{
  const date=readingDateForWeek(year,week,day);
  const active=date&&readingIso(date)===selectedDate;
  const label=READING_DAY_NAMES[day]+' · '+READING_WEEKDAYS[day];
  return '<div class="reading-day-card'+(active?' reading-day-selected':'')+'"><strong>'+label+'</strong><span>'+esc(readingAssignment(text).label)+'</span>'+
   (date?'<a href="#/reading/'+readingIso(date)+'"'+(active?' aria-current="date"':'')+'>Read '+READING_DAY_NAMES[day]+'</a>':'<small>Not in this calendar year</small>')+'</div>';
 }).join('')+'</div>';
}
function viewReadingCalendar(el,[date]){
 let selected;
 try{
  if(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('date');
  const a=date?.split('-').map(Number);
  selected=a?readingDateInfo(...a):readingToday();
 }catch{selected=readingToday();}
 const current=readingToday();
 const draw=()=>{
  const reading=READING_PLAN_52[selected.week-1][selected.weekday];
  const assignment=readingAssignment(reading);
  const all=Array.from({length:assignment.to-assignment.from+1},(_,i)=>assignment.from+i);
  el.innerHTML='<div class="page reading-calendar">'+LessonView.crumb('#/study','Study')+'<h1>52-Week Bible Reading Calendar</h1>'+
    '<p class="lead">Public reading plan · January 1 annual reset · '+ED_SHORT[ED()]+'</p>'+
    '<div class="reading-controls"><button class="btn" id="reading-prev">Previous Day</button><button class="btn" id="reading-today">Today</button><button class="btn" id="reading-next">Next Day</button>'+
    '<label>Select date <input id="reading-date" type="date" value="'+readingIso(selected)+'"></label></div>'+
    '<h2>'+selected.category+' · Week '+selected.week+'</h2><p><strong>'+readingIso(selected)+'</strong></p>'+
    (selected.extra?'<p class="hint">Extra year-end day: Week 52 reading repeated. The original plan contains 364 assignments.</p>':'')+
    '<p class="reading-assignment" translate="no">'+esc(assignment.label)+'</p>'+ 
    '<h2>Week '+selected.week+' · Sunday to Saturday</h2>'+readingWeekMarkup(selected.week,selected.year,readingIso(selected))+
    '<button class="btn" id="reading-open">Read all assigned chapters</button> <button class="btn" id="reading-all-weeks" type="button">Show all 52 weeks</button>'+
    '<div id="reading-scripture" aria-live="polite"></div><div id="reading-weeks" hidden></div>'+
    '<p class="hint">52 Week Bible Reading Plan © Michael Coley (1995–2009). Used with permission. Source: Bible-Reading.com.</p></div>';
  el.querySelector('#reading-prev').onclick=()=>location.hash='#/reading/'+readingIso(readingMove(selected,-1));
  el.querySelector('#reading-next').onclick=()=>location.hash='#/reading/'+readingIso(readingMove(selected,1));
  el.querySelector('#reading-today').onclick=()=>location.hash='#/reading/'+readingIso(current);
  el.querySelector('#reading-date').onchange=e=>{if(e.target.value)location.hash='#/reading/'+e.target.value;};
  el.querySelector('#reading-all-weeks').onclick=()=>{
   const list=el.querySelector('#reading-weeks'),button=el.querySelector('#reading-all-weeks');
   list.hidden=!list.hidden;button.textContent=list.hidden?'Show all 52 weeks':'Hide all 52 weeks';
   if(!list.hidden&&!list.childElementCount){
    list.innerHTML='<h2>Full 52-week schedule</h2><div class="reading-week-list">'+READING_PLAN_52.map((week,i)=>'<section><h3>Week '+(i+1)+'</h3>'+week.map((reading,day)=>'<p><strong>'+READING_DAY_NAMES[day]+' · '+READING_WEEKDAYS[day]+':</strong> '+esc(readingAssignment(reading).label)+'</p>').join('')+'</section>').join('')+'</div>';
   }
  };
  el.querySelector('#reading-open').onclick=async()=>{
   const button=el.querySelector('#reading-open'),target=el.querySelector('#reading-scripture');
   const ed=ED();button.disabled=true;target.innerHTML='<p>Loading '+scriptureTitle('KJV Scripture','Scripture')+'…</p>';
   try{
    const blocks=[];
    for(const chapter of all){
     const ref={b:assignment.book,c:chapter,v:1,c2:chapter,v2:BIBLE_BOOKS[assignment.book-1].counts[chapter-1]};
     const text=await verses(ref,ed,300);
     blocks.push('<section class="reading-chapter"><h2 translate="no">'+esc(bookName(assignment.book,ed))+' '+chapter+'</h2>'+verseHtml(text,ref,ed)+'</section>');
    }
    if(target.isConnected)target.innerHTML=blocks.join('');
   }catch{if(target.isConnected)target.textContent='The '+scriptureTitle('KJV ','')+'chapters could not be loaded.';}
   finally{if(button.isConnected)button.disabled=false;}
  };
 };
 draw();
}
