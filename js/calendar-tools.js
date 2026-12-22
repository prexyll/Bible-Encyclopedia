// Phase 8B: calculated results only. Historical lessons remain SQLite-generated.
const FOTCalendarTools = (() => {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const integer = (value, min, max, label) => {
    if (value === '' || value == null || !Number.isInteger(Number(value)) || Number(value) < min || Number(value) > max)
      throw Error(label+' must be a whole number from '+min+' to '+max+'.');
    return Number(value);
  };
  const year = (value, era) => {
    const n = integer(value,1,9999,'Year');
    if (era !== 'BC' && era !== 'AD') throw Error('Choose BC or AD.');
    return era === 'BC' ? 1-n : n;
  };
  const labelYear = y => y <= 0 ? (1-y)+' BC' : 'AD '+y;
  const labelDate = ({y,m,d}) => d+' '+months[m-1]+' '+labelYear(y);
  const modernHebrew = ({y}) => y >= 1900 && y <= 2100;
  const hebrewYear = n => integer(n,5660,5861,'Hebrew year');
  function hebrewDate({y,m,d}) {
    return d+' '+Cal.monthName(y,m)+' '+y+' AM';
  }
  function convert({calendar,y,era='AD',m,d}) {
    let j;
    if (calendar === 'hebrew') {
      y=hebrewYear(y); m=integer(m,1,Cal.leap(y)?13:12,'Hebrew month');
      d=integer(d,1,Cal.monthDays(y,m),'Day');
      j=Cal.hebToJdn(y,m,d);
      if (!modernHebrew(Cal.jdnToGreg(j))) throw Error('Hebrew conversion supports Gregorian dates from 1900 through 2100.');
    } else {
      if (calendar !== 'gregorian' && calendar !== 'julian') throw Error('Choose a calendar.');
      y=year(y,era); m=integer(m,1,12,'Month'); d=integer(d,1,31,'Day');
      const jul=calendar==='julian';
      j=(jul?Cal.julToJdn:Cal.gregToJdn)(y,m,d);
      const back=(jul?Cal.jdnToJul:Cal.jdnToGreg)(j);
      if(back.y!==y||back.m!==m||back.d!==d) throw Error('That date does not exist in the selected calendar.');
    }
    const greg=Cal.jdnToGreg(j), jul=Cal.jdnToJul(j);
    return {jdn:j,weekday:days[Cal.weekday(j)],gregorian:labelDate(greg),julian:labelDate(jul),
      hebrew:modernHebrew(greg)?hebrewDate(Cal.jdnToHeb(j)):null};
  }
  function yearSpan(a,ae,b,be) {
    const start=year(a,ae),end=year(b,be);
    return {start:labelYear(start),end:labelYear(end),difference:Math.abs(end-start),
      direction:end===start?'Same year':end>start?'Forward':'Backward'};
  }
  function shiftYear(n,era,offset) {
    const target=year(n,era)+integer(offset,-9999,9999,'Year offset');
    if(target < -9998 || target > 9999) throw Error('Result is outside the supported year range.');
    return labelYear(target);
  }
  function minutes(value) {
    if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) throw Error('Enter a valid 24-hour time.');
    const [h,m]=value.split(':').map(Number);
    if(h>23||m>59)throw Error('Enter a valid 24-hour time.');
    return h*60+m;
  }
  function clock(value) {
    const rounded=Math.round(value), day=Math.floor(rounded/1440), n=((rounded%1440)+1440)%1440;
    return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+(day?' (+1 day)':'');
  }
  // Preserve the calculation engine's 24-hour format; show a familiar 12-hour clock in the UI.
  function ampm(value) {
    const match=/^(\d{2}):(\d{2})( \(\+1 day\))?$/.exec(value);
    if (!match) throw Error('Invalid clock time.');
    const hour=Number(match[1]), minute=match[2];
    return (hour%12||12)+':'+minute+' '+(hour<12?'AM':'PM')+(match[3]||'');
  }
  const ordinal=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th');
  function equivalentHour(sunrise,sunset,value) {
    const hour=integer(value,1,12,'Jewish daylight hour');
    const interval=timekeeping(sunrise,sunset).hours[hour-1];
    return {label:ordinal(hour)+' hour',approximate:ampm(interval.end),start:ampm(interval.start),end:ampm(interval.end)};
  }
  function timekeeping(sunrise,sunset,scheme='4') {
    const rise=minutes(sunrise),set=minutes(sunset);
    if(set<=rise) throw Error('Sunset must be later than sunrise on the same day.');
    if(scheme!=='3'&&scheme!=='4')throw Error('Choose three or four watches.');
    const light=(set-rise)/12,night=(1440+rise-set)/Number(scheme);
    const make=(start,length,n,names)=>Array.from({length:n},(_,i)=>({
      name:names?names[i]:'Hour '+(i+1),start:clock(start+i*length),end:clock(start+(i+1)*length)
    }));
    return {hourLength:light,watchLength:night,hours:make(rise,light,12),
      watches:make(set,night,Number(scheme),scheme==='3'?['First watch','Middle watch','Morning watch']:['Evening','Midnight','Cockcrowing','Morning'])};
  }
  const units={days:1,weeks:7,months:30,years:360};
  function duration(amount,unit) {
    if (amount === ''||amount==null||!Number.isFinite(Number(amount))||Number(amount)<0||Number(amount)>1000000)throw Error('Enter a quantity from 0 to 1,000,000.');
    if(!Object.hasOwn(units,unit)) throw Error('Choose a duration unit.');
    const d=Number(amount)*units[unit];
    return {days:d,weeks:d/7,months:d/30,years:d/360};
  }
  function feastDates(value) {
    const y=integer(value,5661,5860,'Hebrew year');
    return Cal.feastsOf(y).sort((a,b)=>a.jdn-b.jdn).map(f=>({name:f.name,date:labelDate(Cal.jdnToGreg(f.jdn)),weekday:days[Cal.weekday(f.jdn)],hebrew:f.hd+' '+f.hm,days:f.days,lev:f.lev}));
  }
  // Arithmetic model, not a dated fulfilment claim. Use astronomical years internally
  // (1 BC = 0) and proleptic Gregorian dates solely for transparent comparison.
  function danielWeeks({start='444',month='3',day='14',model='360'}) {
    const bc=integer(start,1,9999,'Starting BC year');
    const m=integer(month,1,12,'Month'),d=integer(day,1,31,'Day');
    if(!['360','solar'].includes(model))throw Error('Choose a year-length model.');
    const y=1-bc, j=Cal.gregToJdn(y,m,d), back=Cal.jdnToGreg(j);
    if(back.y!==y||back.m!==m||back.d!==d)throw Error('The starting date is invalid.');
    const length=model==='360'?360:365.2425;
    const at=years=>labelDate(Cal.jdnToGreg(j+Math.round(years*length)));
    return {start:labelDate(back),model,daysPerYear:length,
      seven:at(49),sixtyNine:at(483),seventy:at(490),
      days49:Math.round(49*length),days483:Math.round(483*length),
      firstWeeks:7,middleWeeks:62,lastWeeks:1,
      note:'Dates are illustrative arithmetic from the chosen civil date; they do not prove a decree date, the date of Messiah, or the beginning of week 70.'};
  }
  return {convert,yearSpan,shiftYear,timekeeping,duration,feastDates,months,year,clock,ampm,equivalentHour,ordinal,danielWeeks};
})();

// embedded: only the chosen calculator, for the Calendar page, so there is one converter and one set of sums.
function viewCalendarTools(el,[requested='date'],embedded=false) {
  const tabs=[['date','Date converter'],['hours','Hours & watches'],['era','BC / AD'],['duration','Time periods'],['feasts','Feast dates'],['daniel','Daniel’s 70 Weeks']];
  const active=tabs.some(t=>t[0]===requested)?requested:'date';
  const num=(name,label,value,min,max,step=1)=>'<label>'+label+'<input name="'+name+'" type="number" value="'+value+'" min="'+min+'" max="'+max+'" step="'+step+'" required></label>';
  const select=(name,label,options)=>'<label>'+label+'<select name="'+name+'">'+options.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>';
  const era=(name,first='AD')=>select(name,'Era',first==='AD'?[['AD','AD'],['BC','BC']]:[['BC','BC'],['AD','AD']]);
  const button='<button class="btn main" type="submit">Calculate</button>';
  const form=(id,content)=>'<form id="'+id+'" class="form">'+content+'</form><div class="result" id="'+id+'-result" aria-live="polite"></div>';
  const link=(id,title)=>'<p><a href="#/calendar-lessons/'+id+'">'+title+'</a></p>';
  const fmt=n=>Number(n.toFixed(4)).toLocaleString('en-US',{maximumFractionDigits:4});
  const dl=rows=>'<dl>'+rows.map(([label,value])=>'<dt>'+esc(label)+'</dt><dd>'+esc(String(value))+'</dd>').join('')+'</dl>';
  const table=(headers,rows)=>'<div class="escroll"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const now=new Date(), defaultYear=Math.min(2100,Math.max(1900,now.getFullYear()));
  const hdate=Cal.jdnToHeb(Cal.gregToJdn(defaultYear,now.getMonth()+1,now.getDate()));
  let body='';
  if(active==='date')body='<h2>Calendar date conversion</h2><p class="hint">Select proleptic Julian or Gregorian rules explicitly, even before their historical adoption. Hebrew results use the modern fixed calendar only (1900–2100); Hebrew dates begin the previous evening at sunset.</p>'+
    form('ct-date',select('calendar','Input calendar',[['gregorian','Gregorian'],['julian','Julian'],['hebrew','Hebrew (fixed)']])+num('y','Year',defaultYear,1,9999)+era('era')+select('m','Month',FOTCalendarTools.months.map((x,i)=>[i+1,x]))+num('d','Day',now.getDate(),1,31)+button)+link(18,'Study calendar calculations');
  if(active==='hours')body='<h2>Daylight hours and night watches</h2><p class="hint">Choose sunrise and sunset for your example. Twelve seasonal daylight hours are shown as intervals; the end of the third, sixth and ninth hours is a useful approximate teaching convention. Night watches divide the night separately. The next sunrise is assumed to be at the same clock time.</p>'+
    form('ct-hours','<label>Sunrise<input name="rise" type="time" value="06:00" required></label><label>Sunset<input name="set" type="time" value="18:00" required></label>'+select('hour','Jewish daylight hour',Array.from({length:12},(_,i)=>[i+1,FOTCalendarTools.ordinal(i+1)+' hour']))+select('scheme','Night watch arrangement',[['4','Four watches (Mark 13:35)'],['3','Three watches (Old Testament illustration)']])+button)+link(14,'Study Jewish hours')+link(15,'Study Jewish night watches')+link(16,'Study Roman timekeeping');
  if(active==='era')body='<h2>Count years across BC and AD</h2><p class="hint">There is no historical year zero. This compares year numbers, not exact elapsed dates. It does not establish a date for any Bible event.</p>'+
    form('ct-span',num('a','From year',444,1,9999)+era('ae','BC')+num('b','To year',33,1,9999)+era('be')+button)+
    '<h2>Add or subtract years</h2>'+form('ct-shift',num('y','Start year',1,1,9999)+era('era','BC')+num('offset','Signed year offset',1,-9999,9999)+button)+link(18,'Study calendar calculations');
  if(active==='duration')body='<h2>Compare time periods</h2><p class="hint">Days and seven-day weeks are exact arithmetic. Months and years here are an explicit illustration: 30 days per model month and 360 per model year. They are not actual Hebrew or Gregorian calendar intervals or a prediction of future events.</p>'+
    form('ct-duration',num('amount','Quantity',1260,0,1000000,'any')+select('unit','Unit',[['days','Days'],['weeks','Weeks (7 days)'],['months','Model months (30 days)'],['years','Model years (360 days)']])+button)+link(19,'Study biblical and prophetic chronology');
  if(active==='feasts')body='<h2>Feasts of a fixed Hebrew calendar year</h2><p class="hint">Modern calendar dates for study (1900–2100). Each listed Hebrew day begins at sunset on the evening before the displayed civil date. Firstfruits and Weeks have different counting traditions; this is the existing calendar engine’s fixed-date model, not a reconstruction of a biblical year.</p>'+
    form('ct-feasts',num('y','Hebrew year',Math.min(5860,Math.max(5661,hdate.y)),5661,5860)+button)+link(13,'Study biblical feasts');
  if(active==='daniel')body='<h2>Daniel 9:24–27 — Seventy Weeks</h2><p class="hint">Compare common proposed starting years. Enter a civil month and day to make the calculation explicit. The historical decree dates and interpretations are debated. The 360-day model is a prophetic-year convention; the solar model uses 365.2425 days. Neither model establishes a future event date.</p>'+
    form('ct-daniel',select('start','Proposed decree year',[['458','458 BC'],['445','445 BC'],['444','444 BC']])+num('month','Month',3,1,12)+num('day','Day',14,1,31)+select('model','Year length',[['360','360 days (prophetic model)'],['solar','365.2425 days (average solar)']])+button)+
    '<p><a class="btn" href="#/prophecy/weeks">Read Daniel 9 prophecy and its Scripture references</a></p>';
  el.innerHTML=embedded ? body.replace('<h2>Daylight hours and night watches</h2>','<h2>Jewish Hours and Watches Converter</h2><p>Jewish daytime hours were twelve equal parts of the daylight, so their length varied with sunrise and sunset. Modern clock times here are approximate. Read: '+refLinks('Mark 15:25; Matthew 20:3; Acts 3:1')+'</p>') : '<div class="page calendar-tools"><p><a class="btn" href="#/calendar">← Calendar</a> <a class="btn" href="#/calendar-lessons">19 lessons</a></p><h1>Biblical Timekeeping Calculators</h1><nav class="seg wrap" aria-label="Calculators">'+tabs.map(([id,title])=>'<a href="#/calendar-tools/'+id+'"'+(id===active?' aria-current="page"':'')+'>'+title+'</a>').join('')+'</nav>'+body+'</div>';
  const bind=(id,calculate)=>{
    const f=el.querySelector('#'+id);if(!f)return;
    const output=el.querySelector('#'+id+'-result');
    const run=()=>{try{output.innerHTML=calculate(Object.fromEntries(new FormData(f)));}catch(e){output.textContent=e.message;}};
    f.addEventListener('submit',e=>{e.preventDefault();run();});f.addEventListener('input',run);run();
    return {f,run};
  };
  if(active==='date'){
    const b=bind('ct-date',v=>{
      const c=FOTCalendarTools.convert(v);
      return dl([['Weekday',c.weekday],['Gregorian',c.gregorian],['Julian',c.julian],['Hebrew',c.hebrew||'Outside modern range'],['Julian day number',String(c.jdn)]]);
    });
    const f=b.f, fields=f.elements;
    fields.m.value=String(now.getMonth()+1);
    const refreshMonths=()=>{
      const isHeb=fields.calendar.value==='hebrew',previous=fields.m.value;
      fields.era.disabled=isHeb;fields.era.closest('label').hidden=isHeb;
      fields.y.min=isHeb?5660:1;fields.y.max=isHeb?5861:9999;
      if(isHeb){
        const y=Number(fields.y.value), count=Cal.leap(y)?13:12;
        fields.m.innerHTML=Array.from({length:count},(_,i)=>'<option value="'+(i+1)+'">'+Cal.monthName(y,i+1)+'</option>').join('');
      }else fields.m.innerHTML=FOTCalendarTools.months.map((m,i)=>'<option value="'+(i+1)+'">'+m+'</option>').join('');
      if(Array.from(fields.m.options).some(o=>o.value===previous))fields.m.value=previous;
    };
    fields.calendar.addEventListener('change',()=>{
      const isHeb=fields.calendar.value==='hebrew';
      fields.y.value=isHeb?hdate.y:defaultYear;fields.d.value=isHeb?hdate.d:now.getDate();fields.era.value='AD';
      refreshMonths();fields.m.value=String(isHeb?hdate.m:now.getMonth()+1);b.run();
    });
    fields.y.addEventListener('input',()=>{if(fields.calendar.value==='hebrew'){refreshMonths();b.run();}});
    b.run();
  }
  if(active==='hours'){
    el.querySelector('#ct-hours [name=hour]').value='9';
    bind('ct-hours',v=>{const a=FOTCalendarTools.timekeeping(v.rise,v.set,v.scheme), h=FOTCalendarTools.equivalentHour(v.rise,v.set,v.hour);
    const rows=x=>x.map(o=>[o.name,FOTCalendarTools.ampm(o.start),FOTCalendarTools.ampm(o.end)]);
    return '<section class="today"><p>'+esc(h.label)+' (approximate modern time)</p><p class="big">'+esc(h.approximate)+'</p><p class="hint">Daylight interval: '+esc(h.start)+' – '+esc(h.end)+'. The displayed equivalent uses the end of the numbered hour.</p></section><h3>Daylight hours · '+fmt(a.hourLength)+' minutes each</h3>'+table(['Hour','Starts','Ends'],rows(a.hours))+
      '<h3>Night watches · '+fmt(a.watchLength)+' minutes each</h3>'+table(['Watch','Starts','Ends'],rows(a.watches))+'<p class="hint">Clock values are rounded to the nearest minute; historical times were approximate.</p>';});
  }
  if(active==='era'){
    bind('ct-span',v=>{const r=FOTCalendarTools.yearSpan(v.a,v.ae,v.b,v.be);return dl([['From',r.start],['To',r.end],['Year difference',r.difference],['Direction',r.direction]]);});
    bind('ct-shift',v=>dl([['Result',FOTCalendarTools.shiftYear(v.y,v.era,v.offset)]]));
  }
  if(active==='duration')bind('ct-duration',v=>{const r=FOTCalendarTools.duration(v.amount,v.unit);return dl([['Days',fmt(r.days)],['Weeks',fmt(r.weeks)],['Model months',fmt(r.months)],['Model years',fmt(r.years)]]);});
  if(active==='feasts')bind('ct-feasts',v=>table(['Observance','Hebrew date','Gregorian date','Days'],FOTCalendarTools.feastDates(v.y).map(r=>[r.name+(r.lev?'':' (later observance)'),r.hebrew,r.weekday+', '+r.date,r.days])));
  if(active==='daniel') {
    const formEl=el.querySelector('#ct-daniel');
    formEl.elements.start.value='444';
    bind('ct-daniel',v=>{
      const r=FOTCalendarTools.danielWeeks(v);
      return '<div class="daniel-illustration" role="img" aria-label="Seventy weeks diagram: seven weeks, sixty-two weeks, an interval, and a final seventieth week"><div class="daniel-block first"><strong>7 weeks</strong><span>49 years</span><small>Rebuilding</small></div><div class="daniel-block middle"><strong>62 weeks</strong><span>434 years</span><small>Until Messiah</small></div><div class="daniel-gap"><strong>Interval</strong><small>Length not specified</small></div><div class="daniel-block last"><strong>1 week</strong><span>7 years</span><small>Future in FOT interpretation</small></div></div>'+
        dl([['Selected civil start',r.start],['Year model',r.daysPerYear+' days'],['After 7 weeks (49 years)',r.seven],['After 69 weeks (483 years)',r.sixtyNine],['483-year model total',r.days483+' days'],['70-week continuous arithmetic (490 years)',r.seventy]])+
        '<div class="daniel-history-timeline" aria-label="Daniel 9 history and prophecy timeline"><div><b>444 BC</b><span>Jerusalem restoration decree (selected)</span></div><div><b>49 years</b><span>First seven weeks: rebuilding</span></div><div><b>434 years</b><span>Following sixty-two weeks</span></div><div><b>AD 33</b><span>Messiah cut off — crucifixion (selected)</span></div><div><b>AD 70</b><span>City and sanctuary destroyed</span></div><div><b>Interval</b><span>Length not specified</span></div><div><b>Future</b><span>Seventieth week — seven years</span></div></div>'+'<p class="hint">The 490-year continuous result is for comparison only. In the FOT dispensational interpretation, week 70 follows an unspecified interval; its start cannot be calculated from the first decree.</p><p class="hint">'+esc(r.note)+'</p>';
    });
  }

}
