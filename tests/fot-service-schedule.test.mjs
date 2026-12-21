import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const schedule=require('../js/fot-service-schedule.js');
test('schedule keeps language fixed when inserting and reordering',()=>{
 let list=schedule.insert([],{type:'bible',language:'ceb',title:'John 3:16',ref:'John 3:16'});
 list=schedule.insert(list,{type:'manual-hymn',language:'en',title:'Opening song',body:'Entered by operator'});
 list=schedule.move(list,1,0);
 assert.equal(list[0].language,'en');
 assert.equal(list[1].language,'ceb');
 assert.equal(list[1].ref,'John 3:16');
 assert.equal(schedule.remove(list,0).length,1);
 assert.ok(Object.isFrozen(list[0]));
});
test('manual hymns require operator text and standby choices validate',()=>{
 assert.throws(()=>schedule.item({type:'manual-hymn',language:'ceb',title:'Song'}));
 assert.equal(schedule.standby('god-bless').kind,'god-bless');
 assert.equal(schedule.standby('happy-birthday').kind,'happy-birthday');
 assert.equal(schedule.standby('custom','Welcome').message,'Welcome');
 assert.throws(()=>schedule.standby('custom',''));
 assert.throws(()=>schedule.item({type:'bible',language:'invalid',title:'Verse',ref:'John 1:1'}));
});
