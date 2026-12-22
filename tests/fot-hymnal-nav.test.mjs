import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
test('Hymnal has a visible primary navigation entry',()=>{
 assert.match(source,/const NAV = \[[^\]]*'hymnal'/);
 assert.match(source,/n === 'hymnal' \? 'Hymnal' : n === 'control' \? 'Presentation' : t\(n\)/);
 assert.match(source,/hymnal: \(el\) => viewFOTHymnal\(el\)/);
 assert.match(source,/hymnal: \(\) => \['hymnal', 'present'\]/);
});
