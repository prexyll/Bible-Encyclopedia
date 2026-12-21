import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
test('Hymnal load failure shows visible error and retry instead of old screen',()=>{
 assert.match(main,/Could not open '\+\(p\[0\]==='hymnal'/);
 assert.match(main,/error\?\.message/);
 assert.match(main,/retry\.onclick=\(\)=>\{v\.replaceChildren\(\);route\(\);\}/);
});
