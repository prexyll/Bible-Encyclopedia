import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import vm from 'node:vm';
const {plan}=createRequire(import.meta.url)('../ministry/art/static-compositor.js');
const script=f=>fs.readFileSync(new URL('../ministry/art/data/'+f,import.meta.url),'utf8');
const exported=JSON.parse(vm.runInNewContext(script('library.js')+script('SCN-F10-RT-01.js')+';JSON.stringify(FOT_STATIC_ART_DATA)'));
const source=exported.scenes['SCN-F10-RT-01'],library=exported.catalog;
const baseURL='https://example.test/ministry/art/';
const copy=o=>structuredClone(o);
test('static art resolves stable back-to-front layers and real profile dimensions',()=>{
 const s=copy(source);s.layers.reverse();const p=plan(s,library,{baseURL});
 assert.deepEqual(p.layers.map(l=>l.id),['place','philip','officer','reeds']);assert.equal(p.urls.length,4);
 assert.equal(p.layers[1].left,30);assert.equal(p.layers[1].anchor[1],.965);
 const projected=plan(s,library,{baseURL,profile:'projection'});
 assert.ok(projected.layers[1].url.includes('.projection.webp'));
 assert.equal(projected.layers[1].width,p.layers[1].width,'profile must not change scene proportions');
});
test('language and lesson consumers reuse the same image URLs',()=>{
 const s=copy(source);s.id='SCN-OTHER';
 assert.deepEqual(plan(s,library,{baseURL,language:'ceb'}).urls,plan(source,library,{baseURL,language:'en'}).urls);
});
test('file protocol works in the resolver without fetch or an HTTP dependency',()=>{
 assert.ok(plan(source,library,{baseURL:'file:///offline/ministry/art/'}).urls.every(u=>u.startsWith('file:///offline/ministry/art/')));
});
test('unknown assets and painted expressions are rejected rather than substituted',()=>{
 const s=copy(source);s.layers[1].assetId='CHR-MISSING';assert.throws(()=>plan(s,library,{baseURL}),/unknown asset/);
 s.layers[1].assetId='CHR-PHILIP';s.layers[1].expression='angry';assert.throws(()=>plan(s,library,{baseURL}),/expression/);
});
test('out-of-frame placement and accidental duplicate layer order fail clearly',()=>{
 const s=copy(source);s.layers[1].x=Infinity;assert.throws(()=>plan(s,library,{baseURL}),/transform/);
 s.layers[1].x=.3;s.layers[1].z=0;assert.throws(()=>plan(s,library,{baseURL}),/layer order/);
});
test('catalog paths cannot import external files or execute scripts',()=>{
 for(const src of ['https://evil.test/a.webp','../outside.webp','javascript:alert(1)','/root.webp']){
  const c=copy(library);c.assets['CHR-PHILIP'].poses['explain-openhand'].profiles.lesson.src=src;
  assert.throws(()=>plan(source,c,{baseURL}),/path/);
 }
});
test('lighting mismatch and stretched exports are rejected',()=>{
 const c=copy(library);c.assets['CHR-PHILIP'].poses['explain-openhand'].lighting='night';assert.throws(()=>plan(source,c,{baseURL}),/lighting/);
 c.assets['CHR-PHILIP'].poses['explain-openhand'].lighting=source.lighting;c.assets['CHR-PHILIP'].poses['explain-openhand'].profiles.lesson.width=100;
 assert.throws(()=>plan(source,c,{baseURL}),/stretched/);
});
test('animation and rigging fields are not part of static scene v1',()=>{
 const s=copy(source);s.animation={duration:2};assert.throws(()=>plan(s,library,{baseURL}),/unsupported/);
 delete s.animation;s.layers[0].rig={};assert.throws(()=>plan(s,library,{baseURL}),/unsupported/);
});
