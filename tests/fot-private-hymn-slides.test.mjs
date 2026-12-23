import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('private hymn uses shared slide model and preserves original line breaks',()=>{
 const context=vm.createContext({PresentationSlides:{
  opening:(kind,title,sourceId)=>({kind,title,sourceId}),
  text:(title,body,sourceId)=>[{title,body,sourceId}]
 }});
 vm.runInContext(read('js/fot-private-hymn-slides.js')+';globalThis.adapter=FOTPrivateHymnSlides;',context);
 const record={language:'ceb',number:'12',title:'Sample',raw_body:'Line 1\nLine 2\n\nRefrain\nLine 4'};
 const deck=context.adapter.build(record);
 assert.equal(deck.partCount,2);
 assert.match(deck.slides[1].html,/white-space:pre-wrap/);
 assert.match(deck.slides[1].html,/Line 1\nLine 2/);
 assert.match(deck.slides[2].html,/Refrain\nLine 4/);
 assert.equal(context.adapter.build({...record,number:'255'}),null);
});
test('numbered stanzas and explicit chorus labels preserve original source text',()=>{
 const context=vm.createContext({PresentationSlides:{opening:(kind,title)=>({kind,title})}});
 vm.runInContext(read('js/fot-private-hymn-slides.js')+';globalThis.adapter=FOTPrivateHymnSlides;',context);
 const raw='1. First stanza\nSecond line\n\nCoro:\nSing together\n\n2. Second stanza\nLast line\n\nUnmarked text';
 const deck=context.adapter.build({language:'ceb',number:'254',title:'Sample',raw_body:raw});
 assert.deepEqual(Array.from(deck.slides.slice(1),x=>x.title),['Stanza 1','Chorus / Refrain','Stanza 2','Part 4']);
 assert.match(deck.slides[2].html,/Coro:\nSing together/);
 assert.match(deck.slides[3].html,/2\. Second stanza\nLast line/);
 assert.equal(deck.warnings.length,1);
 assert.equal(deck.warnings[0].part,4);
});
test('only explicit attribution is withheld from lyric slides',()=>{
 const context=vm.createContext({PresentationSlides:{opening:(kind,title)=>({kind,title})}});
 vm.runInContext(read('js/fot-private-hymn-slides.js')+';globalThis.adapter=FOTPrivateHymnSlides;',context);
 const record={language:'ceb',number:'5',title:'Sample',raw_body:'1. Sing this verse\nAgain\n\nWords by: Sample Author\n\nUnlabelled singer name'};
 const deck=context.adapter.build(record);
 assert.equal(deck.partCount,2);
 assert.equal(deck.credits.length,1);
 assert.equal(deck.credits[0].text,'Words by: Sample Author');
 assert.match(deck.slides[2].html,/Unlabelled singer name/);
 assert.ok(!deck.slides.some(x=>x.html?.includes('Words by:')));
});
test('special chorus instructions are retained without automatic rearrangement',()=>{
 const context=vm.createContext({PresentationSlides:{opening:(kind,title)=>({kind,title})}});
 vm.runInContext(read('js/fot-private-hymn-slides.js')+';globalThis.adapter=FOTPrivateHymnSlides;',context);
 const record={language:'ceb',number:'249',title:'Sample',raw_body:'Refrain (awiton una sa stanza 1 ug human sa stanza 5):\nSing first\n\n1. First stanza\nSecond line'};
 const deck=context.adapter.build(record);
 assert.equal(deck.performanceNotes.length,1);
 assert.match(deck.performanceNotes[0].instruction,/awiton una/);
 assert.equal(deck.slides[1].title,'Chorus / Refrain');
 assert.equal(deck.slides[2].title,'Stanza 1');
 assert.match(deck.slides[1].html,/Sing first/);
});
test('private hymns are presented only through the Control Center, on the operator click',()=>{
 const app=read('js/fot-hymnal-app.js'),control=read('js/fot-control-center.js');
 assert.doesNotMatch(app,/presentDeck|Present Hymn/);
 // Owner, 2026-12-23: moving between pages keeps the imported hymns; Lock or closing the app clears them.
 assert.doesNotMatch(app+control,/vault\??\.lock\('leave'\)/);
 assert.match(app,/vault\.lock\('user'\)/);
 assert.match(read('js/fot-show.js'),/FOTHymnVault\.subscribe\(reason => \{ if \(reason === 'user' \|\| reason === 'leave'\) dropPrivate\(\); \}\)/);
 assert.match(read('js/main.js'),/presenting\(\) \|\| holdingHymns\(\)/);
 assert.doesNotMatch(control,/Choose encrypted|Import hymn JSON|type: 'password'/,'Presentation has no import of its own');
 const before=read('index.html').split('<template id="later">')[0];
 assert.doesNotMatch(before,/fot-private-hymn-slides/);
});
