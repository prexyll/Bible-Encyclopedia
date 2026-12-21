import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('online password unlock loads only encrypted package on demand',()=>{
 const app=read('js/fot-hymnal-app.js');
 assert.match(app,/fetch\('data\/private\/fot-cebuano-encrypted\.json',\{cache:'no-store'\}\)/);
 assert.match(app,/FOTHymnCrypto\.decrypt\(envelope,secret\)/);
 assert.match(app,/if\(file\)\{payload=await file\.text\(\);\}/);
 assert.doesNotMatch(app,/localStorage|sessionStorage|indexedDB/);
 assert.equal(existsSync(new URL('../data/private/fot-cebuano-encrypted.json',import.meta.url)),false);
});
