import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
if (!globalThis.crypto?.subtle) Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const crypto=require('../js/fot-hymn-crypto.js');
const records=Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:'Sample '+(i+1),raw_body:'Private text '+(i+1)}));
test('encrypted hymnal round trips without plaintext leakage',async()=>{
 const password='correct horse battery staple';
 const envelope=await crypto.encrypt(records,password);
 assert.equal(envelope.version,1);
 assert.doesNotMatch(JSON.stringify(envelope),/Private text/);
 assert.deepEqual(await crypto.decrypt(envelope,password),records);
 await assert.rejects(crypto.decrypt(envelope,'incorrect-password-long'),/Unable to unlock/);
});
test('tampered ciphertext is rejected',async()=>{
 const envelope=await crypto.encrypt(records,'correct horse battery staple');
 envelope.ciphertext[0]^=1;
 await assert.rejects(crypto.decrypt(envelope,'correct horse battery staple'),/Unable to unlock/);
});
test('malformed envelope and short password are rejected',async()=>{
 await assert.rejects(crypto.decrypt({format:'wrong'},'correct horse battery staple'),/Invalid encrypted/);
 await assert.rejects(crypto.encrypt(records,'short'),/at least 12/);
});
