import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const ctx=vm.createContext({});
vm.runInContext(readFileSync('js/calendar.js','utf8')+'\n'+readFileSync('js/calendar-tools.js','utf8')+'\nthis.tools=FOTCalendarTools;',ctx);
const calc=ctx.tools.danielWeeks;

test('Daniel 9 uses 49, 483 and 490 year periods without year zero',()=>{
  const r=calc({start:'444',month:'3',day:'14',model:'360'});
  assert.equal(r.days49,17640);
  assert.equal(r.days483,173880);
  assert.equal(r.sixtyNine,'7 April AD 33');
  assert.equal(r.seventy,'1 March AD 40');
});
test('other proposed starting years and solar model remain selectable',()=>{
  for(const start of ['458','445','444']){
    const r=calc({start,month:'3',day:'14',model:'solar'});
    assert.equal(r.daysPerYear,365.2425);
    assert.match(r.start,new RegExp(start+' BC$'));
  }
});
test('invalid dates and invalid model are rejected',()=>{
  assert.throws(()=>calc({start:'444',month:'2',day:'31',model:'360'}));
  assert.throws(()=>calc({start:'444',month:'3',day:'14',model:'bad'}));
});
