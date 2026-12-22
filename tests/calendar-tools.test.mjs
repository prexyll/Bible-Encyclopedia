import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const tools=new Function(read('js/calendar.js')+'\n'+read('js/calendar-tools.js')+';return FOTCalendarTools;')();
const c=(calendar,y,m,d,era='AD')=>tools.convert({calendar,y,m,d,era});
test('Julian and Gregorian conversion uses exact JDN equivalence, not a fixed offset',()=>{
  const r=c('julian',1582,10,4);
  assert.equal(r.gregorian,'14 October AD 1582');
  assert.equal(r.weekday,'Thursday');
  assert.equal(c('gregorian',1582,10,15).julian,'5 October AD 1582');
  assert.equal(c('gregorian',2000,1,1).jdn,2451545);
  assert.equal(c('julian',1900,2,29).gregorian,'13 March AD 1900');
});
test('invalid dates, unsupported calendars and year zero are rejected',()=>{
  for(const args of [['gregorian',1900,2,29],['gregorian',2024,4,31],['julian',2023,2,29],['julian',0,1,1],['unknown',2024,1,1],['gregorian',2024,13,1],['gregorian',2024,1,'']])
    assert.throws(()=>c(...args));
  assert.equal(c('gregorian',2000,2,29).gregorian,'29 February AD 2000');
  assert.equal(c('julian',1,1,1,'BC').julian,'1 January 1 BC');
});
test('modern fixed Hebrew examples convert in both directions',()=>{
  assert.equal(c('gregorian',2024,10,3).hebrew,'1 Tishri 5785 AM');
  assert.equal(c('hebrew',5785,7,1).gregorian,'3 October AD 2024');
  assert.equal(c('gregorian',2024,4,23).hebrew,'15 Nisan 5784 AM');
  assert.equal(c('hebrew',5784,1,15).gregorian,'23 April AD 2024');
  assert.equal(c('gregorian',2024,3,11).hebrew,'1 Adar II 5784 AM');
  assert.equal(c('hebrew',5784,13,1).gregorian,'11 March AD 2024');
});
test('modern Hebrew range and leap month/day boundaries are enforced',()=>{
  assert.equal(c('gregorian',33,4,3).hebrew,null);
  assert.equal(c('gregorian',1899,12,31).hebrew,null);
  assert.ok(c('gregorian',1900,1,1).hebrew);
  assert.ok(c('gregorian',2100,12,31).hebrew);
  assert.equal(c('gregorian',2101,1,1).hebrew,null);
  assert.throws(()=>c('hebrew',5785,13,1));
  assert.throws(()=>c('hebrew',5784,13,30));
  assert.throws(()=>c('hebrew',3761,1,1));
});
test('year arithmetic crosses BC/AD without year zero',()=>{
  assert.deepEqual(tools.yearSpan(1,'BC',1,'AD'),{start:'1 BC',end:'AD 1',difference:1,direction:'Forward'});
  assert.equal(tools.yearSpan(33,'AD',444,'BC').difference,476);
  assert.equal(tools.yearSpan(33,'AD',444,'BC').direction,'Backward');
  assert.equal(tools.shiftYear(1,'BC',1),'AD 1');
  assert.equal(tools.shiftYear(1,'AD',-1),'1 BC');
  assert.throws(()=>tools.shiftYear(1,'AD',0.5));
});
test('twelve variable daylight hours and four night watches use entered sunrise and sunset',()=>{
  const r=tools.timekeeping('06:00','18:00','4');
  assert.equal(r.hourLength,60);assert.equal(r.watchLength,180);
  assert.equal(r.hours.length,12);assert.equal(r.hours[2].end,'09:00');assert.equal(r.hours[5].end,'12:00');assert.equal(r.hours[8].end,'15:00');
  assert.deepEqual(r.watches[1],{name:'Midnight',start:'21:00',end:'00:00 (+1 day)'});
  assert.equal(r.watches[3].end,'06:00 (+1 day)');
});
test('seasonal lengths and three-watch model preserve the full night',()=>{
  const r=tools.timekeeping('05:00','19:00','3');
  assert.equal(r.hourLength,70);assert.equal(r.watchLength,200);
  assert.equal(r.hours[0].end,'06:10');assert.equal(r.hours[11].end,'19:00');
  assert.equal(r.watches.length,3);assert.equal(r.watches[2].end,'05:00 (+1 day)');
  for(const args of [['18:00','06:00','4'],['06:00','06:00','4'],['24:00','18:00','4'],['06:00','18:00','5']])assert.throws(()=>tools.timekeeping(...args));
});
test('duration arithmetic explicitly separates model months and years',()=>{
  assert.deepEqual(tools.duration(1260,'days'),{days:1260,weeks:180,months:42,years:3.5});
  assert.equal(tools.duration(42,'months').days,1260);
  assert.equal(tools.duration(3.5,'years').days,1260);
  assert.throws(()=>tools.duration(-1,'days'));
  assert.throws(()=>tools.duration('','weeks'));
  assert.throws(()=>tools.duration(1,'century'));
});
test('feast dates use existing fixed calendar records and leap-year Purim',()=>{
  const f=tools.feastDates(5784);
  assert.equal(f.length,9);
  assert.equal(f.find(x=>x.name==='Passover').date,'22 April AD 2024');
  assert.equal(f.find(x=>x.name==='Purim').hebrew,'14 Adar II');
  assert.throws(()=>tools.feastDates(3761));
});
test('calculators are reachable from Calendar and lessons, lazy and offline',()=>{
  const html=read('index.html'),core=read('js/core.js'),main=read('js/main.js'),sw=read('sw.js');
  assert.match(html,new RegExp(String.raw`<template id="later">[\s\S]*js\/calendar-tools\.js\?v=155`.replaceAll('v=155','v='+read('sw.js').match(/be-v(\d+)/)[1])));
  assert.match(core,/calendarTools: \['js\/calendar-tools\.js'\]/);
  assert.match(main,/'calendar-tools': \(\) => \['calendarTools'\]/);
  assert.match(read('js/study.js'),/href:'#\/calendar-tools'/);
  assert.match(read('js/calendar-lessons.js'),/href="#\/calendar-tools\//);
  assert.match(sw,/'calendar-tools'/);
  assert.doesNotMatch(read('js/calendar-tools.js'),/\bfetch\s*\(|\blocalStorage\b|navigator\.geolocation/);
});
test('fixed Hebrew day/year agrees with independent Intl calculations across 1900–2100',()=>{
  const fmt=new Intl.DateTimeFormat('en-US-u-ca-hebrew',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
  for(let y=1900;y<=2100;y++)for(let m=1;m<=12;m++){
    const parts=Object.fromEntries(fmt.formatToParts(new Date(Date.UTC(y,m-1,15))).map(p=>[p.type,p.value]));
    const calculated=c('gregorian',y,m,15).hebrew;
    assert.ok(calculated.startsWith(parts.day+' ')&&calculated.endsWith(' '+parts.year+' AM'),y+'-'+m);
  }
});

test('direct Jewish hour converter gives modern AM/PM and distinguishes noon and midnight',()=>{
  assert.deepEqual(tools.equivalentHour('06:00','18:00',9),{label:'9th hour',approximate:'3:00 PM',start:'2:00 PM',end:'3:00 PM'});
  assert.equal(tools.equivalentHour('06:00','18:00',3).approximate,'9:00 AM');
  assert.equal(tools.equivalentHour('06:00','18:00',6).approximate,'12:00 PM');
  assert.equal(tools.equivalentHour('05:00','19:00',9).approximate,'3:30 PM');
  assert.equal(tools.ampm('00:00 (+1 day)'),'12:00 AM (+1 day)');
  assert.throws(()=>tools.equivalentHour('06:00','18:00',0));
});
