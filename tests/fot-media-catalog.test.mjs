import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
globalThis.FOTMedia=require('../js/fot-media.js');
const catalog=require('../js/fot-media-catalog.js');
test('accepts validated media metadata and freezes exported records',()=>{
  const records=catalog.normalize([{id:'sermon1',title:' Sermon ',type:'audio',source:'media/sermon.mp3',rights:'owned'}]);
  assert.equal(records[0].title,'Sermon');
  assert.equal(records[0].online,false);
  assert.ok(Object.isFrozen(records[0]));
  assert.ok(Object.isFrozen(records));
});
test('rejects duplicate IDs and unsafe media sources',()=>{
  const item={id:'same',title:'Lesson',type:'video',source:'media/lesson.mp4'};
  assert.throws(()=>catalog.normalize([item,item]),/Duplicate/);
  assert.throws(()=>catalog.normalize([{...item,source:'../secret.mp4'}]),/Unsafe/);
});
