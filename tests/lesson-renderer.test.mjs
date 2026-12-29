import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
// Use the actual reference and escaping helpers. No DOM, network, or server needed.
const fake = 'const document={addEventListener(){}},localStorage={getItem(){return null}},navigator={language:"en"},PROPHECIES=[],LESSONS=[],TERMS=[];';
const app = new Function(fake + read('data/books.js')+'\n'+read('js/core.js')+'\n'+read('js/lesson-view.js')+
  ';let filled=[];fillVerses=el=>filled.push(el.innerHTML);return {view:LessonView,parseRef,filled};')();
const V=app.view, ref=app.parseRef('John 3:16-17');
const link='<a class="ref" data-ref="43.3.16.3.17" href="#/bible/43/3/16" translate="no">John 3:16-17</a>';
test('shared passages preserve stable Bible links, preview limits and Gospel layout',()=>{
  assert.equal(V.passages([ref]),'<div class="quote">'+link+'<div data-verse="43.3.16.3.17" data-max="4"></div></div>');
  assert.equal(V.passages([ref],{layout:'parallel',max:1000}),'<section class="gospel-passage"><h3>'+link+'</h3><div data-verse="43.3.16.3.17" data-max="1000"></div></section>');
  assert.equal(V.passages([ref],{max:null,edition:'KJV'}),'<div class="quote">'+link+'<div data-verse="43.3.16.3.17" data-ed="KJV"></div></div>');
  assert.equal(V.passages([]),'');
});
test('shared lesson points preserve heading semantics, text, table order and passage order',()=>{
  const point=V.point({number:1,title:'Words & truth',text:'Read John 3:16.',refs:['John 3:16-17'],rows:[['A','B'],['C','<D>']]});
  assert.match(point,/^<section class="lpt"><h2>1\. Words &amp; truth<\/h2><p>Read <a class="ref"/);
  assert.ok(point.includes('<td>&lt;D&gt;</td>'));
  assert.ok(point.indexOf('class="tblw"')<point.indexOf('class="quote"'));
  assert.ok(point.endsWith('</section>'));
  const theology=V.point({title:'Doctrine',text:'',refs:['John 3:16-17'],variant:'theology'});
  assert.equal(theology,'<div class="lpt"><h3>Doctrine</h3><p></p>'+V.passages([ref])+'</div>');
  assert.equal(V.point({number:3,title:'Table only',refs:[],text:''}),'<section class="lpt"><h2>3. Table only</h2></section>');
});
test('shared heading, breadcrumb, previous and next retain markup and safely escape labels',()=>{
  assert.equal(V.heading(7,'Test <truth>','Topic & more'),'<h1>7. Test &lt;truth&gt;</h1><p class="meta">Topic &amp; more</p>');
  assert.equal(V.crumb('#/study/lesson','Lessons'),'<p class="crumbs lesson-back"><a class="btn" href="#/study/lesson">Go to Lessons</a></p>'); // v257: only a page that was opened directly has it; else the app's Back is enough
  assert.equal(V.navigation(null,{href:'#/study/lesson/2',label:'Next →'}),'<div class="row between"><span></span><a class="btn" href="#/study/lesson/2">Next →</a></div>');
  assert.equal(V.navigation({href:'#/study/theo/1',label:'← 1'},null),'<div class="row between"><a class="btn" href="#/study/theo/1">← 1</a></div>');
});
test('shared mount preserves the approved page shell and starts Scripture loading once',()=>{
  const el={};V.mount(el,'<h1>Lesson</h1>','<nav>Study</nav>');
  assert.equal(el.innerHTML,'<div class="page"><nav>Study</nav><h1>Lesson</h1></div>');
  assert.deepEqual(app.filled,[el.innerHTML]);
});

test('shared category link panel escapes text and renders ordinary clickable rows',()=>{
 const html=V.linkPanel('Study & tools',[{href:'#/calendar',label:'Calendar <today>',description:'Date & feasts'}]);
 assert.match(html,/class="section-panel"/);
 assert.match(html,/class="rowb section-link" href="#\/calendar"/);
 assert.match(html,/Study &amp; tools/);
 assert.match(html,/Calendar &lt;today&gt;/);
 assert.match(html,/Date &amp; feasts/);
});
