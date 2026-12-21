import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8');
test('Bible range uses real loaded translation and explicit checked verses',()=>{
 assert.match(s,/parseRef\(ref\.value\)/);
 assert.match(s,/loadBook\(edition,parsed\.b\)/);
 assert.match(s,/\{en:'KJV',tl:'ADB',ceb:'BUGNA'\}/);
 assert.match(s,/check\.type='checkbox'/);
 assert.match(s,/verseResults\.querySelectorAll\('input:checked'\)/);
 assert.match(s,/language\.onchange=/);
 assert.match(s,/ref\.oninput=/);
 assert.match(s,/selectedBible\(\)/);
 assert.doesNotMatch(s,/innerHTML\s*=\s*verses/);
});
