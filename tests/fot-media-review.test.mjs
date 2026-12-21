import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('isolated preview loads player in dependency order without changing app shell',()=>{
  const page=read('media-review.html');
  assert.ok(page.indexOf('src="js/fot-media.js"') < page.indexOf('src="js/fot-media-player.js"'));
  assert.match(page,/FOTMediaPlayer\.create\(item\)/);
  assert.match(page,/active\.dispose\(\)/);
  assert.doesNotMatch(read('index.html').split('<template id="later">')[0],/media-review\.html|fot-media-player\.js/);
});
test('baseline test retains an active inventory assertion',()=>{
  const source=read('tests/baseline-restoration.test.mjs');
  assert.match(source,/\n\s+assert\.deepEqual\(changed\.sort\(\)/);
  assert.doesNotMatch(source,/index\.html\.\\n\s+assert/);
});
