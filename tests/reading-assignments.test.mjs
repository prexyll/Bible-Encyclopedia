import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const sandbox={};
vm.createContext(sandbox);
vm.runInContext(read('../data/books.js')+'\n'+read('../data/reading-plan.js')+'\n'+read('../js/reading-calendar-view.js')+'\nthis.checkReading=readingAssignment;this.plan=READING_PLAN_52;',sandbox);
test('all 364 original readings resolve to real Bible chapter ranges',()=>{
 let count=0;
 for(const [i,week] of sandbox.plan.entries())for(const [day,text] of week.entries()){
  const reading=sandbox.checkReading(text);
  assert.ok(reading.book>=1&&reading.book<=66,'week '+(i+1)+' day '+day);
  assert.ok(reading.from>=1&&reading.to>=reading.from,'week '+(i+1)+' '+text);
  count++;
 }
 assert.equal(count,364);
});
test('full-book readings expand to all chapters',()=>{
 const titus=sandbox.checkReading('Titus');
 assert.equal(titus.to,3);
 const psalm=sandbox.checkReading('Ps 119');
 assert.equal(psalm.from,119);
 assert.equal(psalm.to,119);
});
