import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('hymnal reuses shared presentation session',()=>{
 const presentation=read('js/presentation.js'),hymnal=read('js/fot-hymnal-app.js');
 assert.match(presentation,/async function presentDeck\(deck\)/);
 assert.match(presentation,/if\(hymnLock&&!keep\)\{hymnDeck=null;slides=\[\];anchor=null;lessonTitle='';hymnLock=null;\}/);
 assert.match(presentation,/return \{open,close,presentGospelEvent,presentDeck\}/);
 // Owner request 2026-12-22: the Hymnal page only reads; hymns are presented from the Control Center.
 assert.doesNotMatch(read('js/fot-hymnal-app.js')+read('js/fot-hymnal-view.js'),/Present Hymn|presentDeck/);
 assert.match(read('js/fot-control-center.js'),/type: 'hymn', collection/);
 assert.doesNotMatch(read('index.html').split('<template id="later">')[0],/fot-hymn-slides/);
});
test('hymn slides are rights-gated',()=>{
 const adapter=read('js/fot-hymn-slides.js');
 assert.match(adapter,/public-domain/);
 assert.match(adapter,/PresentationSlides\.opening/);
 assert.match(adapter,/PresentationSlides\.text/);
});
