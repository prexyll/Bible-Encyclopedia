import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const bytes=p=>fs.readFileSync(new URL('../'+p,import.meta.url));
test('FOT typography is local, licensed and cached offline',()=>{
  const css=read('css/fonts.css'), sw=read('sw.js');
  const files=new Function('self','caches',sw+';return FILES')({addEventListener(){}},{});
  const fonts=[...css.matchAll(/url\("([^"]+\.woff2)"\)/g)].map(m=>'css/'+m[1]);
  assert.equal(fonts.length,4);
  assert.ok(!/https?:\/\//.test(css));
  assert.match(read('css/fonts/LICENSE.md'),/SIL OPEN FONT LICENSE/);
  let size=0;
  for(const f of fonts){const b=bytes(f);assert.equal(b.subarray(0,4).toString(),'wOF2');assert.ok(files.includes(f),f);size+=b.length;}
  assert.ok(size<150*1024,'Keep the four local font faces compact');
  assert.ok(files.includes('css/fonts.css?v='+sw.match(/be-v(\d+)/)[1]));
});
test('main shell, teaching and projector share the formal regular face',()=>{
  assert.match(read('index.html'),/class="fot-font-pending"/);
  assert.match(read('js/main.js'),/loadFOTFonts\(\)/);
  for(const p of ['css/app.css','css/teaching.css','css/presentation.css','fot-live.html','hymnal-review.html','media-review.html','protected-hymnal-setup.html']){
    assert.match(read(p),/var\(--fot-font\)/,p);
    assert.doesNotMatch(read(p),/Georgia|Times New Roman/,p);
  }
  assert.match(read('css/fonts.css'),/font-weight:400/);
  assert.match(read('css/teaching.css'),/42\.6667px/);
  assert.match(read('js/teaching-reader.js'),/fot-font-ready/);
});
