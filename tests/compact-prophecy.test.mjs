import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const group=new Function(read('js/connections.js')+';return compactConnectionGroups;')();
test('all 50 nearby origins fit a fixed label row through compact groups without losing identities',()=>{
  for(const width of [280,390,768,1440]){
    const items=Array.from({length:50},(_,i)=>({id:'p'+i,a:80+i*2,name:'Prophecy '+i,origin:'Daniel 2:1'}));
    const groups=group(items,60,width-8);
    assert.equal(groups.flatMap(g=>g.items).length,50);
    assert.equal(new Set(groups.flatMap(g=>g.items.map(i=>i.id))).size,50);
    assert.ok(groups.length<items.length);
    groups.forEach(g=>{assert.ok(g.box[0]>=60 && g.box[1]<=width-8);assert.ok(g.y<=200);});
    for(let i=1;i<groups.length;i++)assert.ok(groups[i-1].box[1]+8<=groups[i].box[0]);
  }
});
test('zoom separates nearby biblical origins while coincident origins stay grouped',()=>{
  const items=[{id:'a',a:80,name:'First promise',origin:'Genesis 3:15'},{id:'b',a:100,name:'Second promise',origin:'Genesis 12:3'}];
  assert.equal(group(items,60,1200).length,1);
  assert.equal(group(items.map(i=>({...i,a:i.a*10})),60,1200).length,2);
  assert.equal(group(items.map(i=>({...i,a:800})),60,1200).length,1);
});
test('grouping never changes chronology and omits offscreen names',()=>{
  const items=[{id:'a',a:80,name:'First'},{id:'b',a:90,name:'Second'},{id:'c',a:-100,name:'Offscreen'}];
  const original=JSON.stringify(items),groups=group(items,60,390);
  assert.equal(JSON.stringify(items),original);
  assert.deepEqual(groups.flatMap(g=>g.items.map(i=>i.id)),['a','b']);
});
test('fixed-height grouping is independent of enabled connection count',()=>{
  const source=read('js/timeline.js');
  assert.ok(source.includes("lane('arcs', LAYERS.arcs, 200, { arcs, tags })"));
  assert.ok(!source.includes('...originLabels.map'));
  assert.ok(source.includes('new AbortController()'));
  assert.ok(source.includes('lifetime.abort()'));
});
test('cached hover and minimap keep pointer movement from rebuilding SVG',()=>{
  const source=read('js/timeline.js');
  const hover=source.slice(source.indexOf('const hoverArc ='),source.indexOf("$('.connection-categories'"));
  assert.ok(hover.includes('if (id === hovered) return'));
  assert.ok(!hover.includes('innerHTML') && !hover.includes('draw()'));
  assert.ok(source.includes('if (key === miniKey)'));
});
