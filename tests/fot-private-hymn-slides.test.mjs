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
test('private hymn presentation is user initiated and loaded lazily',()=>{
 const app=read('js/fot-hymnal-app.js');
 assert.match(app,/privatePresent\.onclick=/);
 assert.match(app,/Presentation\.presentDeck\(deck\)/);
 assert.match(app,/\+\+launchRevision/);
 assert.match(app,/if\(privatePresentation&&typeof Presentation/);
 assert.match(app,/FOTHymnCrypto\.decrypt\(envelope,secret\)/);
 assert.match(app,/lock\.onclick=/);
 const before=read('index.html').split('<template id="later">')[0];
 assert.doesNotMatch(before,/fot-private-hymn-slides/);
});
