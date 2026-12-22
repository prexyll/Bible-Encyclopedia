import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const asset=readFileSync('data/fot-daniel-lesson.js','utf8');
const study=readFileSync('js/study.js','utf8');
const index=readFileSync('index.html','utf8');
const sw=readFileSync('sw.js','utf8');
// Every page file and the offline cache must carry one shared version.
const version=sw.match(/be-v(\d+)/)[1];
test('Daniel study has eleven complete sections and seven timeline events',()=>{
  const ctx=vm.createContext({});
  vm.runInContext(asset+'\nthis.lesson=FOT_DANIEL_LESSON;',ctx);
  const l=ctx.lesson;
  assert.equal(l.sections.length,11);
  assert.equal(l.timeline.length,7);
  assert.deepEqual(Array.from(l.sections,x=>x.ordinal),Array.from({length:11},(_,i)=>i+1));
  assert.match(l.sections[5].heading,/Messiah shall be cut off/i);
  assert.match(l.sections[5].explanation,/shall Messiah be cut off, but not for himself/); // exact KJV word order, Daniel 9:26
  assert.match(l.sections[6].explanation,/Dionysius/);
  assert.match(l.timeline[3].chronology,/AD 33/);
});
test('Study routes and offline shell include Daniel lesson',()=>{
  assert.match(study,/id === 'daniel-9-seventy-weeks'/);
  assert.match(study,/#\/study\/lesson\/daniel-9-seventy-weeks/);
  assert.ok(index.includes('data/fot-daniel-lesson.js?v='+version));
  assert.match(sw,/data\/fot-daniel-lesson\.js/);
  assert.deepEqual([...new Set([...index.matchAll(/\?v=(\d+)/g)].map(m=>m[1]))],[version]);
  assert.ok(readFileSync('js/main.js','utf8').includes("'v"+version+"'")&&study.includes('v'+version));
});
