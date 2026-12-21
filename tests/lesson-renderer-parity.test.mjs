import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const baseline='29a7dc3818052c95eeba820bf42fe9dbf89f244c';
const approvedV99='9a12a3e99fdaada99312a2bae87cc6dbe14b96f6';
const read = f => fs.readFileSync(new URL('../'+f,import.meta.url),'utf8').replaceAll('\r\n','\n');
const old = (commit,f) => execFileSync('git',['show',commit+':'+f],{encoding:'utf8',maxBuffer:32*1024*1024}).replaceAll('\r\n','\n');
const changedRenderers=['js/study.js','js/theology.js','js/gospel-harmony.js'];
// All real app scripts except the routing entry point, just as app.test.mjs loads them.
// Stub only DOM mounting/filling so comparison includes the exact authored HTML including SVG.
function app(legacy=false){
  const html=legacy?old(baseline,'index.html'):read('index.html');
  const paths=[...html.matchAll(/script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>f!=='js/main.js');
  const code=paths.map(f=>legacy&&changedRenderers.includes(f)?old(baseline,f):read(f)).join('\n');
  const fake='const document={addEventListener(){},querySelectorAll(){return []},body:{classList:{add(){}}},getElementById(){return {querySelector(){return {}}}}},localStorage={getItem(){return null},setItem(){}},navigator={language:"en"},innerWidth=1200;';
  return new Function(fake+code+`
  ;let panelHTML='';
  fillVerses=()=>{};
  openPanel=html=>{panelHTML=html;};
  return {
    lessonIds:LESSONS.map(l=>l[0]),theologyIds:THEOLOGY.map(r=>r.n),
    termIds:TERMS.map(r=>slug(r.t)),gospelCount:GOSPEL_HARMONY.length,
    setLang:lang=>{LANG=lang;},
    study:(tab,id)=>{const el={};viewStudy(el,[tab,String(id)]);return el.innerHTML;},
    about:()=>{const el={};viewAbout(el);return el.innerHTML;},
    gospel:index=>{gospelEventPanel(index);return panelHTML;}
  };`)();
}
test('owner-authorized renderer extraction preserves every lesson and Gospel panel byte-for-byte in EN/TL/CEB',()=>{
  // Previous teaching.test.mjs protected theology's implementation bytes; keep
  // that historical proof and replace this one file's gate with stricter output parity.
  assert.equal(old(baseline,'js/theology.js'),old(approvedV99,'js/theology.js'),'v128 theology was not the approved v99 renderer');
  const prior=app(true),current=app();
  assert.deepEqual(current.lessonIds,prior.lessonIds);
  assert.deepEqual(current.theologyIds,prior.theologyIds);
  assert.deepEqual(current.termIds,prior.termIds);
  assert.equal(current.gospelCount,prior.gospelCount);
  assert.equal(current.lessonIds.length,102);
  assert.equal(current.theologyIds.length,285);
  assert.equal(current.gospelCount,304);
  // Only the Study menu label was intentionally renamed in Phase 7; retain strict parity for all teaching content.
  const normalizeStudyMenu = html => html.replace('href="#/study/word" >Hebrew, Greek and Aramaic</a>', 'href="#/study/word" >Hebrew and Greek</a>');
  for(const lang of ['en','tl','ceb']){
    prior.setLang(lang);current.setLang(lang);
    for(const [tab,ids] of [['lesson',current.lessonIds],['theo',current.theologyIds],['term',current.termIds]]){
      for(const id of ids)assert.equal(normalizeStudyMenu(current.study(tab,id)),prior.study(tab,id),lang+' '+tab+'/'+id);
    }
    for(let i=0;i<current.gospelCount;i++)assert.equal(current.gospel(i),prior.gospel(i),lang+' Gospel '+(i+1));
    assert.equal(current.about(),prior.about(),lang+' About testimony');
  }
  console.log('Exact HTML parity:',current.lessonIds.length,'Bible lessons,',current.theologyIds.length,'theology lessons,',current.termIds.length,'terms,',current.gospelCount,'Gospel panels and About in three languages');
});
