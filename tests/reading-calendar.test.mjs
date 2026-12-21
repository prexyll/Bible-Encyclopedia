import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../js/reading-calendar.js',import.meta.url),'utf8');
const info=vm.runInNewContext(src+'\nreadingDateInfo');
test('January 1 starts a new public reading year',()=>{
 for(const year of [2025,2026,2027,2028,2032]){
  const d=info(year,1,1);
  assert.equal(d.week,1);
  assert.equal(d.extra,false);
  assert.equal(d.category,['Epistles','Law','History','Psalms','Poetry','Prophecy','Gospels'][d.weekday]);
 }
});
test('all dates retain their actual weekday reading category and weeks 1 through 52',()=>{
 for(const year of [2025,2026,2027,2028]){
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  const counts=Array(7).fill(0);
  for(let i=0;i<days;i++){
   const d=new Date(Date.UTC(year,0,1+i));
   const result=info(year,d.getUTCMonth()+1,d.getUTCDate());
   counts[result.weekday]++;
   assert.equal(result.week,Math.min(52,counts[result.weekday]));
   assert.equal(result.extra,counts[result.weekday]===53);
  }
  assert.equal(counts.reduce((a,b)=>a+(b===53),0),days-364);
 }
});
test('invalid calendar dates are rejected',()=>assert.throws(()=>info(2027,2,29)));
