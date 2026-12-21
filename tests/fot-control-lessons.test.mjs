import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const source=readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8');
test('Presentation lesson catalog is searchable and sourced from existing lessons',()=>{
 assert.doesNotThrow(()=>new Script(source));
 assert.match(source,/LESSONS\.filter\(/);
 assert.match(source,/lessonResults\.append\(button\)/);
 assert.match(source,/loadedLesson=lesson/);
 assert.match(source,/language\.value='en'/);
 assert.match(source,/Select an English lesson from the results/);
});
