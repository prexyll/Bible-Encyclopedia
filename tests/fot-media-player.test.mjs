import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('media player is opt-in, not a startup asset',()=>{
  const html=read('index.html'),sw=read('sw.js');
  assert.doesNotMatch(html.split('<template id="later">')[0],/fot-media-player/);
  assert.match(html,/<template id="later">[\s\S]*fot-media\.js/);
  assert.match(sw,/fot-media-player/);
});
test('viewer never autoplays or preloads large media',()=>{
  const source=read('js/fot-media-player.js');
  assert.match(source,/element\.preload = 'none'/);
  assert.match(source,/element\.controls = true/);
  assert.doesNotMatch(source,/\.autoplay\s*=\s*true/);
  assert.match(source,/FOTMedia\.validate\(item\)/);
  assert.match(source,/element\.pause\(\)/);
  assert.match(source,/element\.removeAttribute\('src'\)/);
});
