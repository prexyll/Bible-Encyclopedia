import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../js/reading-calendar.js',import.meta.url),'utf8');
const info=vm.runInNewContext(src+'\nreadingDateInfo');
const ORDER=['Law','History','Psalms','Poetry','Prophecy','Gospels','Epistles'];
test('January 1 is the Law of week 1 in every year, whatever its weekday',()=>{
 const weekdays=new Set();
 for(let year=2020;year<=2060;year++){
  const d=info(year,1,1);weekdays.add(d.weekday);
  assert.deepEqual([d.category,d.week,d.extra],['Law',1,false],String(year));
  assert.equal(d.weekday,new Date(Date.UTC(year,0,1)).getUTCDay());
 }
 assert.equal(weekdays.size,7,'every possible weekday of January 1 is tried');
});
test('only the days since January 1 count; day 365 and 366 have no new reading; weekdays are the real ones',()=>{
 for(const year of [2025,2026,2027,2028,2032]){
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;let extra=0;
  for(let i=0;i<days;i++){
   const d=new Date(Date.UTC(year,0,1+i)),result=info(year,d.getUTCMonth()+1,d.getUTCDate());
   assert.equal(result.weekday,d.getUTCDay());
   if(i<364)assert.deepEqual([result.category,result.week,result.extra],[ORDER[i%7],Math.floor(i/7)+1,false]);
   else{extra++;assert.deepEqual([result.category,result.week,result.extra],['',0,true]);}
  }
  assert.equal(extra,days-364);
 }
});
test('invalid calendar dates are rejected',()=>assert.throws(()=>info(2027,2,29)));
