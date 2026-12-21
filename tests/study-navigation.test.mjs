import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const study=read('js/study.js');
const fn=study.slice(study.indexOf('const STUDY ='),study.indexOf('const wCard ='));
const esc=s=>String(s);
const crumb=(href,label)=>'<p class="crumbs lesson-back"><a class="btn" href="'+href+'">Back to '+label+'</a></p>';
test('Study first opens a dedicated responsive category menu instead of the Terms list',()=>{
 const ctx=vm.createContext({t:s=>s,esc});
 vm.runInContext(fn,ctx);
 const el={};
 ctx.viewStudy(el,[]);
 assert.match(el.innerHTML,/<nav class="study-menu" aria-label="Study">/);
 for(const key of ['term','story','bc-ad','bible-history','word','lesson','reading','gospel','theo','name']) assert.ok(el.innerHTML.includes('#/study/'+key+'"'));
 assert.equal((el.innerHTML.match(/class="btn"/g)||[]).length,10);
 assert.doesNotMatch(el.innerHTML,/class="cards"|class="seg wrap"/);
});
test('term detail uses category Back; term list uses Study Back; no duplicate tabs',()=>{
 const ctx=vm.createContext({t:s=>s,esc,TERMS:[{t:'Grace',d:'Definition',x:'Explanation',r:''}],slug:s=>s.toLowerCase(),langNote:()=>'',refList:()=>[],LessonView:{crumb,passages:()=>'',mount:(el,html,prefix='')=>{el.innerHTML=prefix+html;}}});
 vm.runInContext(fn,ctx);
 const el={};
 ctx.viewStudy(el,['term','grace']);
 assert.match(el.innerHTML,/href="#\/study\/term">Back to Terms/);
 assert.doesNotMatch(el.innerHTML,/aria-label="Study"/);
 ctx.viewStudy(el,['term']);
 assert.match(el.innerHTML,/href="#\/study">Back to Study/);
});
test('full-width Study and Calendar layout remains available in desktop teaching mode',()=>{
 const css=read('css/app.css'), teaching=read('css/teaching.css');
 assert.match(css,/\.study-menu\{display:grid;grid-template-columns:repeat\(auto-fit/);
 assert.match(css,/\.page \.lesson-back\{display:flex;justify-content:flex-end/);
 assert.match(css,/body:is\(\[data-view="study"\],\[data-view="calendar"\][^\n]*max-width:none;width:100%/);
 assert.match(teaching,/body\.teaching:is\(\[data-view="study"\],\[data-view="calendar"\][^\n]*max-width:none;width:100%/);
 assert.doesNotMatch(teaching,/nav\[aria-label=Study\]\{display:none/);
 assert.match(read('js/teaching.js'),/bc-ad\|bible-history/);
 assert.match(study,/class="study-menu" aria-label="Calendar"/);
});
