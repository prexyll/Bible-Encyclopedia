import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('hymnal reuses shared presentation session',()=>{
 const presentation=read('js/presentation.js'),hymnal=read('js/fot-hymnal-view.js');
 assert.match(presentation,/async function presentDeck\(deck\)/);
 assert.match(presentation,/if\(hymnLock&&!keep\)\{hymnDeck=null;slides=\[\];anchor=null;lessonTitle='';hymnLock=null;\}/);
 assert.match(presentation,/return \{open,close,presentGospelEvent,presentDeck\}/);
 assert.match(hymnal,/Presentation\.presentDeck\(deck\)/);
 assert.doesNotMatch(read('index.html').split('<template id="later">')[0],/fot-hymn-slides/);
});
test('hymn slides are rights-gated',()=>{
 const adapter=read('js/fot-hymn-slides.js');
 assert.match(adapter,/public-domain/);
 assert.match(adapter,/PresentationSlides\.opening/);
 assert.match(adapter,/PresentationSlides\.text/);
});
