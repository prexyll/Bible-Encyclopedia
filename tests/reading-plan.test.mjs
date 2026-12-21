import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../data/reading-plan.js',import.meta.url),'utf8');
const plan=vm.runInNewContext(source+'\nREADING_PLAN_52');
test('original public plan has exactly 52 weeks and seven readings per week',()=>{
 assert.equal(plan.length,52);
 for(const [i,week] of plan.entries()){
  assert.equal(week.length,7,'week '+(i+1));
  for(const reading of week)assert.ok(typeof reading==='string'&&reading.trim(),'week '+(i+1));
 }
});
test('source reading assignments match beginning and end of supplied PDF',()=>{
 assert.deepEqual(Array.from(plan[0]),['Rom 1-2','Gen 1-3','Josh 1-5','Ps 1-2','Job 1-2','Isa 1-6','Matt 1-2']);
 assert.deepEqual(Array.from(plan[51]),['Jude','Deut 32-34','Esther 6-10','Ps 149-150','Song 7-8','Rev 18-22','Acts 27-28']);
});
