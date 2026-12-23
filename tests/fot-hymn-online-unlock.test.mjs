import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('online password unlock loads only encrypted package on demand',()=>{
 const vault=read('js/fot-hymn-vault.js'),app=read('js/fot-hymnal-app.js'),control=read('js/fot-control-center.js');
 assert.match(vault,/fetch\('data\/private\/fot-cebuano-encrypted\.json', \{ cache: 'no-store' \}\)/);
 assert.match(vault,/FOTHymnCrypto\.decrypt\(envelope, password\)/);
 assert.match(vault,/if \(file\) \{/);
 assert.match(vault,/size !== 254/);
 // Owner, 2026-12-23: the imported hymns last until the app is closed or Lock, not until the window is hidden.
 assert.doesNotMatch(vault,/visibilitychange/);
 assert.match(vault,/'pagehide', \(\) => lock\('leave'\)/);
 assert.doesNotMatch(vault+app,/localStorage|sessionStorage|indexedDB/);
 assert.doesNotMatch(app+control,/fetch\(|FOTHymnCrypto/);
 assert.equal(existsSync(new URL('../data/private/fot-cebuano-encrypted.json',import.meta.url)),false);
});
