import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../css/presentation.css',import.meta.url),'utf8');
test('operator workspace lays out library preview and schedule responsively',()=>{
 assert.match(css,/\.fot-operator-grid\{display:grid;grid-template-columns:/);
 assert.match(css,/@media\(max-width:1200px\)/);
 assert.match(css,/@media\(max-width:700px\)/);
 assert.match(css,/\.fot-operator-preview\{min-height:/);
});
