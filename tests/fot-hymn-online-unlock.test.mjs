import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const A=require('../js/fot-activation.js'),K=require('../admin/hymnal-keys.js');
const hymns=[1,2,3].map(n=>({language:'ceb',number:String(n),title:'Made up '+n,raw_body:'SECRET words '+n}));
const machine=async()=>{const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']),raw=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));return{privateKey:pair.privateKey,raw,id:await A.machineId(raw)};};
const code=x=>error=>error.code===x;

test('a password opens the hymnal on the installation it was made for, and on no other',async()=>{
  const keys=await K.create(),pack=await K.lock(keys,hymns),[a,b]=[await machine(),await machine()],{password}=await K.issue(keys,a.id);
  assert.deepEqual((await A.open(password,a,pack)).hymns,hymns);
  await assert.rejects(A.open(password,b,pack),code('other'));
  // The public key alone is not enough: a copied Machine ID without its private key opens nothing.
  await assert.rejects(A.open(password,{...b,raw:a.raw,id:a.id},pack));
  assert.deepEqual((await A.open((await K.issue(keys,b.id)).password,b,pack)).hymns,hymns);
});
test('a password by someone else, a changed password and a revoked password are refused',async()=>{
  const keys=await K.create(),other=await K.create(),pack=await K.lock(keys,hymns),a=await machine(),made=await K.issue(keys,a.id);
  await assert.rejects(A.open((await K.issue({...other,hymnal:keys.hymnal},a.id)).password,a,pack),code('forged'));
  await assert.rejects(A.open(made.password.slice(0,-1)+(made.password.endsWith('0')?'1':'0'),a,pack),code('typing'));
  await assert.rejects(A.open(made.password,a,await K.lock(keys,hymns,{revoked:[made.serial]})),code('revoked'));
  await assert.rejects(K.issue(keys,a.id.slice(0,-1)+(a.id.endsWith('0')?'1':'0')));
});
test('permanent unless an end date is chosen; new keys reach authorized installations by themselves',async()=>{
  const keys=await K.create(),[a,b]=[await machine(),await machine()],first=await K.issue(keys,a.id),gone=await K.issue(keys,b.id);
  assert.equal(first.expires,'');
  assert.ok(await A.open(first.password,a,await K.lock(keys,hymns),A.parts.day(new Date('2090-01-01'))));
  const until=await K.issue(keys,a.id,{expires:'2030-06-30',today:A.parts.day(new Date('2030-01-01'))}),pack=await K.lock(keys,hymns);
  assert.ok(await A.open(until.password,a,pack,A.parts.day(new Date('2030-06-30'))));
  await assert.rejects(A.open(until.password,a,pack,A.parts.day(new Date('2030-07-01'))),code('expired'));
  const next=await K.rotate(keys,[{id:a.id}]),turned=await K.lock(next.keys,hymns,{revoked:[gone.serial],renewals:next.renewals});
  assert.deepEqual((await A.open(first.password,a,turned)).hymns,hymns);
  await assert.rejects(A.open(gone.password,b,turned));
});
test('the locked file, the vault and the app hold no words, no master password and no private key',async()=>{
  const keys=await K.create(),file=K.file(await K.lock(keys,hymns)),vault=await K.newVault('a long administrator password'),box=await K.seal(vault,{keys});
  for(const text of [file,JSON.stringify(box)]){assert.doesNotMatch(text,/SECRET|Made up/);for(const secret of [keys.sign.d,keys.agree.d,keys.hymnal.key])assert.ok(!text.includes(secret));}
  assert.deepEqual((await K.unseal('a long administrator password',box)).secret.keys,keys);
  await assert.rejects(K.unseal('another password',box));
  const real=read('data/fot-cebuano-locked.js');
  assert.doesNotMatch(real,/"d":|raw_body|"title"/);
  for(const f of ['js/fot-hymn-vault.js','js/fot-hymnal-app.js','js/fot-activation.js'])assert.doesNotMatch(read(f),/localStorage|sessionStorage|console\./,f);
  assert.equal(existsSync(new URL('../data/private/fot-cebuano-encrypted.json',import.meta.url)),false);
});
test('the app never loads the administrator keys, and asks for no file and no shared password',()=>{
  const before=read('index.html')+read('sw.js')+read('js/core.js');
  assert.doesNotMatch(before,/hymnal-keys|fot-hymn-crypto/);
  assert.doesNotMatch(read('js/fot-hymn-vault.js')+read('js/fot-hymnal-app.js')+read('js/fot-control-center.js'),/Choose encrypted|type: ?'password'|FOTHymnCrypto/);
});
