import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n');
const study=read('js/study.js');
const fn=study.slice(study.indexOf('const STUDY ='),study.indexOf('const wCard ='));
const esc=s=>String(s);
const linkPanel=new Function('esc',read('js/lesson-view.js')+';return LessonView.linkPanel;')(esc);
const crumb=(href,label)=>'<p class="crumbs lesson-back"><a class="btn" href="'+href+'">Back to '+label+'</a></p>';
test('Study first opens a dedicated responsive category menu instead of the Terms list',()=>{
 const ctx=vm.createContext({t:s=>s,esc,LessonView:{linkPanel}});
 vm.runInContext(fn+read('js/menus.js'),ctx);
 const el={};
 ctx.viewStudy(el,[]);
 assert.match(el.innerHTML,/<nav class="section-grid study-groups" aria-label="Study">/);
 for(const key of ['term','story','bc-ad','bible-history','church-history','missionary-history','philippine-history','word','lesson','gospel-roads','theo','comparative','name']) assert.ok(el.innerHTML.includes('#/study/'+key+'"'));
 assert.equal((el.innerHTML.match(/class="rowb section-link"/g)||[]).length,38); // v244: five groups; the pages once listed in the header each have one entry. v257: more in Start Here (owner, 2026-12-29)
 assert.deepEqual([...el.innerHTML.matchAll(/<h2>([^<]+)<\/h2>/g)].map(x=>x[1]),['Start Here','Lessons and Doctrine','Calendar and Time','Look Up','History']);
 // Jesus’ Life and Ministry opens the 52 lessons directly, and is the only menu entry for his life.
 assert.equal((el.innerHTML.match(/href="#\/study\/lesson\/jesus"/g)||[]).length,1);
 assert.doesNotMatch(el.innerHTML,/#\/study\/gospel"/);
 // Owner, 2026-12-28: each of these has exactly one entry in Study, not only on the front page.
 for(const page of ['survey','gospel','links','reading','dispensations','end','map','prophecy']) assert.equal(el.innerHTML.split('href="#/'+page+'"').length-1,1,page);
 assert.match(study,/if \(tab === 'gospel'\) \{ viewGospelHarmony\(el\); return; \}/); // the old link still opens the 320 events
 for(const route of ['calendar-tools/hours','calendar-tools','calendar-lessons']) assert.ok(el.innerHTML.includes('href="#/'+route+'"'),route);
 assert.doesNotMatch(el.innerHTML,/study\/notes"/); // the removed Notes page stays removed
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
test('Study and Calendar share Prophecy margins in normal and teaching mode',()=>{
 const css=read('css/app.css'), teaching=read('css/teaching.css');
 assert.match(css,/\.section-grid\{display:grid;grid-template-columns:repeat\(auto-fit/);
 const buttonRule=css.match(/\.btn\{[^}]+\}/)[0];
 assert.match(buttonRule,/min-height:40px;padding:7px 12px;font:400 \.9rem/);
 assert.match(css,/\.section-links>\.section-link\{border-top:1px solid var\(--line\)/);
 assert.match(css,/\.page \.lesson-back\{display:flex;justify-content:flex-end/);
 assert.match(css,/--page-wide:1180px/);
 assert.match(css,/\.page\.wide\{max-width:var\(--page-wide\)\}/);
 assert.match(css,/body:is\(\[data-view="study"\],\[data-view="calendar"\][^\n]*max-width:var\(--page-wide\);width:100%/);
 assert.match(teaching,/body\.teaching:is\(\[data-view="study"\],\[data-view="calendar"\][^\n]*max-width:1200px;width:100%/);
 assert.match(teaching,/body\.teaching #view>\.page\{[^}]*max-width:1200px/);
 assert.match(css,/body:is\(\[data-view="reading"\],\[data-view="gospel"\],\[data-view="words"\]\) #view>\.page\{max-width:none/);
 assert.doesNotMatch(teaching,/nav\[aria-label=Study\]\{display:none/);
 assert.match(read('js/teaching.js'),/bc-ad\|bible-history/);
 assert.match(study,/<nav aria-label="Calendar"/);
});

test('Calendar grouped panels retain every action, form and feast control',()=>{
 const controls=Object.fromEntries(['#conv','#span','#cout','#sout','#hy','#feasts'].map(s=>[s,{}]));
 const data={d:'21',m:'12',y:'2026',e:'AD',c:'g',a:'444',ae:'BC',b:'33',be:'AD'};
 const ctx=vm.createContext({t:s=>s,esc,LessonView:{linkPanel},fy:y=>String(y),fromCross:y=>String(y-33),refLinks:()=>'',FormData:class{get(key){return data[key]}},$:s=>controls[s],$$:()=>[]});
 vm.runInContext(read('js/calendar.js')+'\n'+study.slice(0,study.indexOf('const NAMES =')),ctx);
 const el={};ctx.viewCalendar(el);
 for(const route of ['calendar-lessons','bc-ad','calendar-tools','reading'])assert.ok(el.innerHTML.includes('href="#/'+route+'"'));
 for(const id of ['conv','span','cout','sout','hy','feasts'])assert.equal((el.innerHTML.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
 assert.match(el.innerHTML,/class="section-grid calendar-overview"/);
 assert.match(el.innerHTML,/class="section-grid calendar-workbench"/);
 assert.match(controls['#cout'].innerHTML,/Gregorian/);
 assert.match(controls['#sout'].innerHTML,/476 years/);
 assert.ok(controls['#feasts'].innerHTML.includes('Purim'));
 assert.equal(typeof controls['#conv'].oninput,'function');
 assert.equal(typeof controls['#span'].oninput,'function');
});

test('Prophecy exposes the End Times Chart before filters with the shared link row',()=>{
 const linkRow=new Function('esc',read('js/lesson-view.js')+';return LessonView.linkRow;')(esc);
 const filter={focus(){}};
 const ctx=vm.createContext({t:s=>s==='endtimes'?'End times chart':s,esc,LessonView:{linkRow},PROPHECIES:[{id:'a',group:'messiah',status:'fulfilled'}],PGROUPS:{messiah:'Messiah'},langNote:()=>'',pThumb:p=>'<article>'+p.id+'</article>',pById:()=>null,$:()=>filter});
 vm.runInContext(read('js/prophecy.js').split('function viewer(')[0],ctx);
 const el={};ctx.viewProphecy(el,[]);
 assert.match(el.innerHTML,/<nav class="section-panel prophecy-tools"[^>]*><a class="rowb section-link" href="#\/end">/);
 assert.match(el.innerHTML,/End times chart/);
 assert.ok(el.innerHTML.indexOf('href="#/end"')<el.innerHTML.indexOf('class="filters"'));
 assert.equal((el.innerHTML.match(/href="#\/end"/g)||[]).length,1);
 assert.match(el.innerHTML,/1 of 1 drawings/);
 filter.onclick({target:{dataset:{s:'future'}}});
 assert.match(el.innerHTML,/0 of 1 drawings/);
});
