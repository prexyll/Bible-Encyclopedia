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
test('every key is new and random: nothing comes from the old shared password, and no two installations get the same letters',async()=>{
  // Nothing goes in, so no old file or password can be behind the keys; two set-ups of the same hymns share nothing.
  assert.equal(K.create.length,0);
  const [one,two]=[await K.create(),await K.create()];
  for(const pick of [k=>k.hymnal.key,k=>k.hymnal.id,k=>k.sign.d,k=>k.agree.d,k=>k.signer,k=>k.agreePublic])assert.notEqual(pick(one),pick(two));
  const all=[one.hymnal.key,one.sign.d,one.agree.d].map(x=>Buffer.from(x,'base64').toString('hex'));assert.equal(new Set(all).size,3);assert.equal(Buffer.from(one.hymnal.key,'base64').length,32);
  const pack=await K.lock(one,hymns),[a,b]=[await machine(),await machine()],wrapped=async m=>Buffer.from(A.parts.read32((await K.issue(one,m.id)).password).subarray(16,64)).toString('hex');
  const [forA,forB,againA]=[await wrapped(a),await wrapped(b),await wrapped(a)];assert.equal(new Set([forA,forB,againA]).size,3,'the hymnal key is wrapped differently each time');
  // The way of the old file (one password for everybody) opens nothing in the new one.
  const old=require('../js/fot-hymn-crypto.js'),shared='one password for everybody',v1=await old.encrypt(Array.from({length:254},(_,i)=>({...hymns[0],number:String(i+1)})),shared);
  assert.equal((await old.decrypt(v1,shared)).length,254);
  await assert.rejects(old.decrypt({...v1,ciphertext:[...Buffer.from(pack.data,'base64')]},shared));await assert.rejects(old.decrypt(pack,shared));
  await assert.rejects(A.open((await K.issue(one,a.id)).password,a,await K.lock(two,hymns)));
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
test('a password and a Machine ID are found in a whole message, and the checks stay as strict as before',async()=>{
  const keys=await K.create(),pack=await K.lock(keys,hymns),[a,b]=[await machine(),await machine()],{password:p}=await K.issue(keys,a.id),{password:q}=await K.issue(keys,b.id);
  const as={alone:p,'with spaces and a line end':`  ${p}\r\n`,'without dashes':p.replace(/-/g,''),'small letters':p.toLowerCase(),'instructions':`Foundation of Truth — Cebuano hymnal\n\n3. Paste this password and press Activate. You do this only once.\n\n${p}\n`,
    'a word of eight letters before it':`Password - ${p} - thank you`,quoted:`“${p}”`,'broken lines':p.replace(/(.{72})/g,'$1\n'),'long dashes':p.replace(/-/g,' – '),'signs that cannot be seen':p.replace(/-/g,'-\u200b')+'\ufeff','the same one twice':`${p}\n${p}`};
  for(const [how,text] of Object.entries(as)){assert.deepEqual((await A.open(text,a,pack)).hymns,hymns,how);await assert.rejects(A.open(text,b,pack),code('other'),how);}
  await assert.rejects(A.open(`${p}\n${q}`,a,pack),/more than one code/);
  for(const part of [p.slice(0,-1),p.slice(9),p.slice(0,90)])await assert.rejects(A.open('Paste this: '+part,a,pack),code('typing'));
  await assert.rejects(A.open(a.id,a,pack),/A part of it is missing/);await assert.rejects(A.open('',a,pack),/Enter the activation password first/);
  assert.deepEqual(await K.readMachineId(`Good morning.\nMachine ID: ${a.id}\nJuan Cruz, First Church`),a.raw);assert.equal(K.onlyId(`ID – ${a.id.toLowerCase()}.`),a.id.replace(/-/g,''));
  await assert.rejects(K.readMachineId('Machine ID: '+a.id.slice(0,-1)));await assert.rejects(K.readMachineId(p));
  // A very long text is answered at once.
  for(const text of [' '.repeat(2e6)+'x','-'.repeat(2e6),'ABCDEFGH-'.repeat(2e5)]){const start=Date.now();await assert.rejects(A.parse(text));assert.ok(Date.now()-start<5000,`${Date.now()-start} ms`);}
});
