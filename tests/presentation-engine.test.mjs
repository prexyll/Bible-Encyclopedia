import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const code=fs.readFileSync(new URL('../js/presentation.js',import.meta.url),'utf8').split('const Presentation =')[0];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ref={b:43,c:1,v:1,c2:1,v2:8};
const model=read=>new Function('esc','refName','verses',code+';return PresentationSlides;')(esc,()=> 'John 1:1–8',read);
const verseList=(count,length)=>Array.from({length:count},(_,i)=>({c:1,v:i+1,t:String(i+1).padEnd(length,'x')}));
test('shared verse pagination preserves complete verse text, order, edition and legacy 420-character grouping',async()=>{
 const records=verseList(8,125);
 const m=model(async(r,edition,max)=>{assert.equal(r,ref);assert.equal(edition,'KJV');assert.equal(max,10000);return records;});
 const result=await m.scripture(ref,'KJV','ref-1');
 assert.deepEqual(result.map(s=>[s.firstVerse,s.lastVerse]),[['1:1','1:3'],['1:4','1:6'],['1:7','1:8']]);
 assert.equal(result.map(s=>s.html).join(''),records.map(v=>'<p><sup>'+v.c+':'+v.v+'</sup> '+v.t+'</p>').join(''));
 assert.ok(result.every(s=>s.title.endsWith(' · KJV')&&s.sourceId==='ref-1'));
});
test('long verses are never truncated, text is escaped and chapter boundaries are retained',async()=>{
 const records=[{c:1,v:51,t:'<&'+ 'x'.repeat(700)},{c:2,v:1,t:'last'}];
 const m=model(async()=>records);
 const result=await m.scripture(ref,'ADB','r');
 assert.equal(result.length,2);assert.equal(result[0].html,'<p><sup>1:51</sup> '+esc(records[0].t)+'</p>');
 assert.equal(result[1].firstVerse,'2:1');
});
test('translation repagination retains the originating occurrence and verse, not the first matching reference',async()=>{
 const m=model(async(r,ed)=>verseList(8,ed==='KJV'?125:85));
 const first=await m.scripture(ref,'KJV','first');
 const second=await m.scripture(ref,'KJV','second');
 const prior=second[1];assert.equal(prior.firstVerse,'1:4');
 const next=[...await m.scripture(ref,'ADB','first'),...await m.scripture(ref,'ADB','second')];
 const at=m.restoreIndex(next,prior,first.length+1);
 assert.equal(next[at].sourceId,'second');assert.equal(next[at].firstVerse,'1:1');assert.equal(next[at].lastVerse,'1:4');
 const back=[...first,...second];assert.equal(back[m.restoreIndex(back,prior,at)],prior);
});
test('missing, failed or limited passages produce actionable notices rather than blank decks',async()=>{
 const m=model(async()=>Object.assign(verseList(1,20),{more:true}));
 const limited=await m.scripture(ref,'BUGNA','limited');
 assert.equal(limited.length,2);assert.equal(limited[1].kind,'notice');assert.equal(limited[1].ref,ref);
 assert.match(limited[1].html,/remainder/);
 for(const loader of [async()=>[],async()=>{throw Error('unavailable');}]){
  const failed=await model(loader).scripture(ref,'KJV','bad',{failure:'Open in Bible'});
  assert.equal(failed[0].kind,'notice');assert.match(failed[0].html,/Open in Bible/);
  assert.equal(m.restoreIndex(failed,{sourceId:'bad',kind:'verse',firstVerse:'1:3'},5),0);
 }
});
test('text and openings retain legacy markup and stable chunk identities',()=>{
 const m=model(async()=>[]);
 assert.deepEqual(m.opening('section','Heading','s'),{title:'Heading',html:'',kind:'section',sourceId:'s'});
 const body=('word '.repeat(90)+'<&').trim();
 const slides=m.text('Topic',body,'p');
 assert.equal(slides.length,2);assert.equal(slides[1].chunk,1);assert.match(slides[1].html,/&lt;&amp;/);
 assert.equal(m.restoreIndex([m.opening('title','Title','t'),...slides],slides[1],0),2);
 assert.equal(m.text('Gospel',body,'n',{split:false}).length,1);
 assert.equal(m.restoreIndex(slides,null,100),slides.length-1);
});
