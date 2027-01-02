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
 vm.runInContext(read('data/fot-english-hymns.js')+read('js/fot-hymnal.js')+read('js/fot-hymnal-view.js')+';globalThis.records=FOT_ENGLISH_HYMNS;globalThis.model=FOTHymnal;globalThis.view=FOTHymnalView;',context);
 const hymns=context.model.normalize(context.records);
 assert.equal(hymns.length,292);
 assert.ok(hymns.every(x=>x.language==='en'&&x.rights==='public-domain'&&x.title&&x.author&&x.source&&x.category&&x.refs&&x.year>0&&x.year<=1930));
 assert.ok(hymns.every(x=>context.view.lyrics(x).length===x.order.length&&x.order.length>0));
 // Search by number, title and words; category filter; both sort orders.
 const find=options=>context.view.select(hymns,options);
 assert.deepEqual(Array.from(find({q:'1'}),h=>h.number),['E001']);
 assert.equal(find({q:'amazing grace'})[0].number,'E001');
 assert.equal(find({q:'saved a wretch like me'})[0].number,'E001');
 assert.ok(find({category:'Praise'}).every(h=>h.category==='Praise')&&find({category:'Praise'}).length>0);
 const titles=Array.from(find({sort:'title'}),h=>h.title);
 assert.deepEqual(titles,[...titles].sort((a,b)=>a.localeCompare(b)));
});
test('in-app hymnal shows the English collection without any upload',()=>{
 const source=read('js/fot-hymnal-app.js');
 assert.match(source,/FOTHymnal\.normalize\(typeof FOT_ENGLISH_HYMNS/);
 assert.match(source,/collections\.all = \(\) => \[\.\.\.collections\.en\(\), \.\.\.collections\.ceb\(\), \.\.\.collections\.mine\(\)\]/);
 assert.match(source,/if \(tab === 'ceb' && !vault\.unlocked\) return void gatePanel\(\)/);
});
