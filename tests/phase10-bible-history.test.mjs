import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const linkPanel=new Function('esc',read('js/lesson-view.js')+';return LessonView.linkPanel;')(String);
const data=JSON.parse(read('data/bible-history-lessons.js').split('const FOT_BIBLE_HISTORY_LESSONS = ')[1].trim().slice(0,-1));
test('fourteen SQL-generated lessons have sources, KJV references, sections and charts',()=>{
  assert.deepEqual(data.map(x=>x.id),Array.from({length:14},(_,i)=>i+1));
  const books=JSON.parse(read('data/books.js').split('=')[1].trim().slice(0,-1));
  for(const lesson of data){
    assert.ok(lesson.sections.length>=3 && lesson.chart.length>=2 && lesson.sources.length>=1);
    for(const r of lesson.refs){
      const m=r.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);
      assert.ok(m,r);
      const b=books.find(b=>b.KJV===m[1]);
      assert.ok(b && +m[3]>0 && +(m[4]||m[3])<=b.counts[+m[2]-1],r);
    }
  }
});
test('overview and details render with KJV, static charts, sources and next/previous links',()=>{
  const ctx=vm.createContext({FOT_BIBLE_HISTORY_LESSONS:data,esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),parseRef:s=>s,scriptureTitle:english=>english,LessonView:{linkPanel,crumb:(href,label)=>'<p class="lesson-back"><a href="'+href+'">Back to '+label+'</a></p>',passages:(r,o)=>{assert.equal(o.edition,undefined); /* owner approval 2026-12-23: the passages follow the chosen language */return r.join(';')}},fillVerses:()=>{},refLink:(r,words)=>words,ownWords:(group,id,item)=>item,wordsNote:()=>''});
  // The marks of a lesson (bold, lists), exactly as js/core.js draws them.
  vm.runInContext(read('js/core.js').match(/\/\/ Emphasis in the text of a lesson[\s\S]*?\nconst richParas = .*\n/)[0],ctx);
  vm.runInContext(read('js/bible-history-lessons.js'),ctx);
  const el={};ctx.viewBibleHistoryLessons(el,[]);
  function assertStaticChart(html, rows){
    const chart=html.match(/<table class="bible-history-chart"[\s\S]*?<\/table>/)?.[0];
    assert.ok(chart);
    assert.equal((chart.match(/<th scope="row"/g)||[]).length,rows.length);
    assert.doesNotMatch(chart,/<a\b|<button\b|class="cards?"|tabindex=|onclick=|cursor:pointer/);
    assert.doesNotMatch(chart,/background:|border-radius:/);
  }
  assertStaticChart(el.innerHTML,data[12].chart);
  assert.ok(el.innerHTML.includes('#/bible-history/text-lines'));
  for(let i=1;i<=14;i++)assert.ok(el.innerHTML.includes('#/bible-history/'+i+'"'));
  for(let i=1;i<=14;i++){
    ctx.viewBibleHistoryLessons(el,[String(i)]);
    assertStaticChart(el.innerHTML,data[i-1].chart);
    assert.ok(el.innerHTML.includes(data[i-1].title));
    assert.ok(el.innerHTML.includes('KJV study passages'));
    assert.ok(el.innerHTML.includes('Historical sources'));
    if ([3,6,7,12,13,14].includes(i)) assert.ok(el.innerHTML.includes('#/bible-history/text-lines'));

  }
});
test('Study menu and offline assets are wired',()=>{
  assert.match(read('js/study.js'),/\['bible-history', 'History of the Bible'\]/);
  assert.match(read('js/main.js'),/p\[1\] === 'bible-history' \? \['bibleHistory'\]/);
  assert.match(read('js/core.js'),/bibleHistory: \['data\/bible-history-lessons.js', 'js\/bible-history-lessons.js'\]/);
  assert.match(read('index.html'),new RegExp(String.raw`<template id="later">[\s\S]*data\/bible-history-lessons.js\?v=155[\s\S]*js\/bible-history-lessons.js\?v=155`.replaceAll('v=155','v='+read('sw.js').match(/be-v(\d+)/)[1])));
  assert.equal(read('sw.js').match(/'bible-history-lessons'/g).length,2);
});

test('Bible history reuses original interactive lineage map and returns its cleanup',()=>{
  let called=0, inserted='', disposed=false;
  const el={querySelector:selector=>{
    assert.equal(selector,'.page.lines');
    return {insertAdjacentHTML:(position,html)=>{assert.equal(position,'afterbegin');inserted=html;}};
  }};
  const ctx=vm.createContext({LessonView:{linkPanel,crumb:(href,label)=>'<p class="lesson-back"><a href="'+href+'">Back to '+label+'</a></p>'},viewLines:target=>{
    assert.equal(target,el);
    called++;
    return ()=>{disposed=true};
  }});
  vm.runInContext(read('js/bible-history-lessons.js'),ctx);
  const dispose=ctx.viewBibleHistoryLessons(el,['text-lines']);
  assert.equal(called,1);
  assert.match(inserted,/href="#\/bible-history"/);
  assert.match(inserted,/href="#\/bible-history\/7"/);
  dispose();
  assert.ok(disposed);
});
