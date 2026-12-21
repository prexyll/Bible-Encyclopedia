import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const hymnal=require('../js/fot-hymnal.js');
test('hymnal preserves independent English and Cebuano numbering',()=>{
  const items=hymnal.normalize([{language:'ceb',number:'1',title:'Cebuano title',rights:'unreviewed'},{language:'en',number:'1',title:'English title',rights:'public-domain',verses:['Verse one']}]);
  assert.equal(items.length,2);
  assert.ok(Object.isFrozen(items[0]));
  assert.ok(Object.isFrozen(items[1].verses));
});
test('hymnal rejects duplicates and unreviewed lyrics',()=>{
  const item={language:'ceb',number:'12',title:'Title',rights:'unreviewed'};
  assert.throws(()=>hymnal.normalize([item,item]),/Duplicate/);
  assert.throws(()=>hymnal.normalize([{...item,verses:['Copyright unknown']}]),/rights review/);
});
test('hymnal is not loaded on initial page',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/<template id="later">[\s\S]*src="js\/fot-hymnal\.js/);
});
