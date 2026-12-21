import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('English hymnal catalog is available as a deferred module',()=>{
 const html=read('index.html'),core=read('js/core.js');
 const version=read('sw.js').match(/const V = 'be-v(\d+)'/)[1];
 assert.match(html,new RegExp('<template id="later">[\\s\\S]*data/fot-english-hymns\\.js\\?v='+version+'"'));
 assert.match(core,/hymnal: \['data\/fot-english-hymns\.js'/);
 const context=vm.createContext({});
 vm.runInContext(read('data/fot-english-hymns.js')+';globalThis.records=FOT_ENGLISH_HYMNS;',context);
 assert.equal(context.records.length,12);
 assert.ok(context.records.every(x=>x.language==='en'&&x.rights==='unreviewed'&&!x.verses));
});
test('in-app hymnal displays English catalog without private upload',()=>{
 const source=read('js/fot-hymnal-app.js');
 assert.match(source,/show\(english\)/);
 assert.match(source,/show\(\[\.\.\.english,\.\.\.records\.map/);
});
