import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const control=readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8');
const live=readFileSync(new URL('../fot-live.html',import.meta.url),'utf8');
test('Live is separate from Preview and requires explicit operator click',()=>{
 assert.match(control,/window\.open\('fot-live\.html'/);
 assert.match(control,/live\.onclick=/);
 assert.match(control,/if\(!selected\)/);
 assert.match(control,/getScreenDetails/);
 assert.match(control,/Single Screen/);
 assert.match(control,/Second Monitor/);
 assert.match(control,/Auto Detect/);
 assert.match(control,/event\.origin!==location\.origin/);
 assert.match(live,/event\.source!==window\.opener/);
 assert.match(live,/textContent=item\.title/);
 assert.doesNotMatch(live,/innerHTML\s*=|localStorage|sessionStorage/);
});
