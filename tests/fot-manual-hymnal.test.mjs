import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const require=createRequire(import.meta.url);
const model=require('../js/fot-service-schedule.js');
const fixture=()=>({title:'Test song',number:'42',author:'Test author',language:'ceb',parts:[
 {kind:'verse',text:'Example first line\nExample second line'},
 {kind:'chorus',text:'Example refrain'},
 {kind:'verse',text:'Another verse'},
 {kind:'chorus',text:'Example refrain'}
]});
test('manual hymn retains metadata, line breaks and explicit chorus placement',()=>{
 const hymn=model.manualHymn(fixture());
 assert.equal(hymn.number,'42');assert.equal(hymn.author,'Test author');
 assert.deepEqual(hymn.parts.map(p=>p.label),['Verse 1','Chorus','Verse 2','Chorus 2']);
 assert.equal(hymn.parts[0].text,'Example first line\nExample second line');
 assert.deepEqual(model.manualHymn(JSON.parse(JSON.stringify(hymn))),hymn);
});
test('chorus optional and revised order preserved',()=>{
 const data=fixture();data.parts=[data.parts[2],data.parts[0]];
 const hymn=model.manualHymn(data);
 assert.deepEqual(hymn.parts.map(p=>p.label),['Verse 1','Verse 2']);
 assert.equal(hymn.parts[0].text,'Another verse');
});
test('draft invalid content rejected and inserted song is immutable',()=>{
 const data=fixture(),item=model.hymnItem(data),list=model.insert([],item);
 data.parts[0].text='changed';data.language='en';
 assert.equal(list[0].language,'ceb');assert.equal(list[0].parts[0].text,'Example first line\nExample second line');
 assert.ok(Object.isFrozen(list[0].parts[0]));
 for(const parts of [[],[{kind:'verse',text:' '}],[{kind:'invalid',text:'x'}],[{kind:'verse',text:'x'.repeat(50001)}]])assert.throws(()=>model.manualHymn({...fixture(),parts}));
 assert.throws(()=>model.manualHymn({...fixture(),title:''}));
});
test('old manual text schedule API remains compatible',()=>{
 const old=model.item({type:'manual-hymn',title:'Old song',language:'en',body:'Old text'});
 assert.equal(old.body,'Old text');assert.equal(old.parts,undefined);
});
test('control syntax, separate section previews, local save and protected import route',()=>{
 const source=readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8');
 const hymnal=readFileSync(new URL('../js/fot-hymnal-app.js',import.meta.url),'utf8');
 assert.doesNotThrow(()=>new Script(source));assert.doesNotThrow(()=>new Script(hymnal));
 assert.match(source,/part\?part.text:selected.body/);
 assert.match(source,/localStorage.setItem\(hymnsKey/);
 assert.match(source,/importLink.href='#\/hymnal'/);
 assert.match(hymnal,/FOTHymnCrypto.decrypt\(envelope,secret\)/);
 assert.match(hymnal,/input.accept='.json,application\/json'/);
});
test('manual editor mounts, saves, reloads and sends only chosen section to Live',async()=>{
 const vm=await import('node:vm');
 // A minimal DOM harness exercises event wiring without requiring a browser.
 class Element {
   constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;}
   append(...nodes){for(const node of nodes){node.remove();this.children.push(node);node.parent=this;if(this.tag==='select'&&this.children.length===1)this.value=node.value;}}
   replaceChildren(...nodes){for(const node of this.children)node.parent=null;this.children=[];this.append(...nodes);}
   remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
   insertBefore(node,before){node.remove();this.children.splice(this.children.indexOf(before),0,node);node.parent=this;}
   get previousElementSibling(){return this.parent?.children[this.parent.children.indexOf(this)-1];}
   get nextElementSibling(){return this.parent?.children[this.parent.children.indexOf(this)+1];}
   get options(){return this.children;}
   get selectedIndex(){return this.children.findIndex(x=>x.value===this.value);}
   setAttribute(k,v){this.attrs[k]=v;}
   addEventListener(k,fn){this['on'+k]=fn;}
   querySelectorAll(tag){return this.children.flatMap(c=>[...(c.tag===tag?[c]:[]),...c.querySelectorAll(tag)]);}
   querySelector(tag){return this.querySelectorAll(tag)[0]||null;}
 }
 const storage=new Map(),messages=[],listeners={};
 const liveWindow={closed:false,addEventListener(){},postMessage(message){messages.push(message);}};
 const window={addEventListener(k,fn){listeners[k]=fn;},removeEventListener(){},open(){return liveWindow;},confirm(){return true;}};
 const document={createElement:tag=>new Element(tag),addEventListener(){},removeEventListener(){}};
 const context=vm.createContext({window,document,location:{origin:'https://example.test',protocol:'https:'},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setTimeout:fn=>fn(),FOTServiceSchedule:model,LESSONS:[]});
 vm.runInContext(readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8'),context);
 const root=new Element('root'),oldPage=new Element('section');oldPage.textContent='Previous timeline';root.append(oldPage);
 context.viewFOTControlCenter(root);
 assert.equal(root.children.length,1);assert.equal(oldPage.parent,null);
 const button=label=>root.querySelectorAll('button').find(x=>x.textContent===label);
 const field=label=>['input','textarea','select'].flatMap(tag=>root.querySelectorAll(tag)).find(x=>x.attrs['aria-label']===label);
 field('Song title').value='Test song';field('Verse 1 lyrics').value='First stanza';
 button('+ Chorus').onclick();field('Chorus lyrics').value='Refrain only';
 button('Save song').onclick();assert.equal(JSON.parse(storage.get('fot-manual-hymns-v1'))[0].parts.length,2);
 button('New song').onclick();assert.equal(field('Song title').value,'');
 field('Saved manual hymns').value='0';field('Saved manual hymns').onchange();
 assert.equal(field('Chorus lyrics').value,'Refrain only');
 button('Insert into schedule').onclick();
 button('Chorus').onclick();
 await button('Open Live Window').onclick();
 listeners.message({origin:'https://example.test',source:liveWindow,data:{channel:'fot-live-v1',action:'ready'}});
 button('Go Live').onclick();assert.equal(messages.at(-1).item.body,'Refrain only');
 button('All sections').onclick();const n=messages.length;button('Go Live').onclick();assert.equal(messages.length,n);
 const reopened=new Element('root');context.viewFOTControlCenter(reopened);
 assert.ok(reopened.querySelectorAll('select').some(x=>x.children.some(o=>o.textContent==='Test song')));
 // The Hymnal route must also replace the previous page, even when opened directly from file://.
 context.FOTHymnalView={mount(){return {dispose(){}};}};context.FOT_ENGLISH_HYMNS=[];
 context.location.protocol='file:';
 vm.runInContext(readFileSync(new URL('../js/fot-hymnal-app.js',import.meta.url),'utf8'),context);
 const prior=root.children[0];const cleanup=context.viewFOTHymnal(root);
 assert.equal(root.children.length,1);assert.equal(prior.parent,null);
 assert.equal(root.querySelector('h1').textContent,'Hymnal');cleanup();
});
