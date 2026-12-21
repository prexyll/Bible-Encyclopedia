import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Foundation of Truth visible and installed identity',()=>{
  const html=read('index.html'),manifest=JSON.parse(read('manifest.webmanifest'));
  assert.match(html,/<title>Foundation of Truth<\/title>/);
  assert.match(html,/<span>Foundation of Truth<\/span>/);
  assert.equal(manifest.name,'Foundation of Truth');
  assert.equal(manifest.short_name,'FOT');
});
test('asset URLs and service worker cache match',()=>{
  const html=read('index.html'),sw=read('sw.js');
  const version=sw.match(/const V = 'be-v(\d+)'/)[1];
  const versions=[...html.matchAll(/\?v=(\d+)/g)].map(m=>m[1]);
  assert.ok(versions.length>0);
  assert.ok(versions.every(v=>v===version));
});
