import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('hymnal review is isolated from live shell',()=>{
  const html=read('index.html'),preview=read('hymnal-review.html');
  assert.match(html,/<template id="later">[\s\S]*fot-hymnal-view\.js/);
  assert.ok(preview.indexOf('src="js/fot-hymnal.js"')<preview.indexOf('src="js/fot-hymnal-view.js"'));
});
test('hymnal reader uses textContent rather than inserting lyrics as HTML',()=>{
  const source=read('js/fot-hymnal-view.js');
  assert.match(source,/p\.textContent=parts\[index\]\.text/);
  assert.match(source,/search\.oninput=filter/);
  assert.match(source,/previous\.onclick=/);
  assert.match(source,/next\.onclick=/);
  assert.doesNotMatch(source,/innerHTML/);
});
