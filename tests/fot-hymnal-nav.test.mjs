import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
// v243 (owner-approved six menus): the Hymnal is under Teach, with Presentation and Print Studio.
test('Hymnal is listed under the Teach menu',()=>{
 assert.match(source,/const NAV = \['home', 'bible', 'time', 'study', 'teach', 'about'\]/);
 assert.match(source,/teach: \['teach', 'control', 'hymnal', 'print'\]/);
 const menus=readFileSync(new URL('../js/menus.js',import.meta.url),'utf8');
 for(const page of ['control','print','hymnal']) assert.ok(menus.includes("href:'#/"+page+"'"),page);
 assert.match(source,/hymnal: \(el\) => viewFOTHymnal\(el\)/);
 assert.match(source,/hymnal: \(\) => \['hymnal', 'present'\]/);
});
