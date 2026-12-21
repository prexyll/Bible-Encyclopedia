import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8');
test('sample hymn titles do not ship lyrics or use the private hymnal catalog',()=>{
 assert.match(source,/Amazing Grace/);
 assert.match(source,/Holy, Holy, Holy/);
 assert.match(source,/Sample titles only/);
 assert.match(source,/body\.value=''/);
 assert.doesNotMatch(source,/ceb_hymnal_review|FOTPrivateHymnSlides|FOTHymnCrypto/);
});
