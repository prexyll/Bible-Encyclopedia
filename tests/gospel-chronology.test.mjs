import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../data/gospel-harmony.js',import.meta.url),'utf8');
const events=vm.runInNewContext(source+'\nGOSPEL_HARMONY');
const titles=events.map(e=>e[0]);
const position=title=>titles.indexOf(title);
test('Gospel harmony has at least 303 titled, documented study episodes',()=>{
 assert.ok(events.length>=303,'Only '+events.length+' episodes');
 assert.equal(new Set(titles).size,titles.length,'Duplicate titles');
 for(const [title,refs,note] of events){
  assert.ok(title.trim()&&note.trim(),title);
  assert.ok(refs.trim(),title+' lacks references');
  assert.ok(refs.split(';').every(x=>/^(Matthew|Mark|Luke|John|Acts|1 Corinthians)\s+\d+(?::\d+(?:-\d+(?::\d+)?)?|(?:-\d+))?$/.test(x.trim())),title+': '+refs);
 }
});
test('original teaching sequence follows the baptism, temptation, disciples, and Cana',()=>{
 const order=['Baptism of Jesus','Temptation in the wilderness','John identifies Jesus as the Lamb of God','Andrew and another disciple follow Jesus','Andrew brings Simon Peter to Jesus','Jesus calls Philip','Philip brings Nathanael','Wedding at Cana','Brief stay in Capernaum after Cana','Jesus cleanses the temple early in His ministry','Nicodemus visits Jesus by night'];
 for(const name of order)assert.ok(position(name)>=0,name);
 for(let i=1;i<order.length;i++)assert.ok(position(order[i-1])<position(order[i]),order[i-1]+' must precede '+order[i]);
});
test('ascension follows resurrection and final appearances',()=>{
 assert.ok(position('Women find the empty tomb')<position('Ascension witnessed from Olivet'));
 assert.ok(position('Appearance to gathered disciples')<position('Ascension witnessed from Olivet'));
});

test('every Gospel harmony reference fits the actual KJV book chapter and verse counts',()=>{
 const booksSource=fs.readFileSync(new URL('../data/books.js',import.meta.url),'utf8');
 const books=vm.runInNewContext(booksSource+'\nBIBLE_BOOKS');
 let checked=0;
 for(const [title,refs] of events){
  for(const text of refs.split(';')){
   const match=text.trim().match(/^(Matthew|Mark|Luke|John|Acts|1 Corinthians)\s+(\d+)(?::(\d+)(?:-(\d+)(?::(\d+))?)?)?$/);
   assert.ok(match,title+': invalid reference syntax '+text);
   const [,name,chapter,verse,last,finalVerse]=match;
   const book=books.find(b=>b.KJV===name);
   assert.ok(book,title+': unknown book '+name);
   const c=Number(chapter),v=verse?Number(verse):null;
   assert.ok(c>=1&&c<=book.counts.length,title+': '+text);
   if(v!==null)assert.ok(v>=1&&v<=book.counts[c-1],title+': '+text);
   if(last!==undefined){
    if(finalVerse!==undefined){
     const endChapter=Number(last),endVerse=Number(finalVerse);
     assert.ok(endChapter>=c&&endChapter<=book.counts.length,title+': '+text);
     assert.ok(endVerse>=1&&endVerse<=book.counts[endChapter-1],title+': '+text);
    }else{
     assert.ok(v!==null&&Number(last)>=v&&Number(last)<=book.counts[c-1],title+': '+text);
    }
   }
   checked++;
  }
 }
 assert.ok(checked>=500,'Expected at least 500 cross references');
});

test('final-week events and crucifixion darkness follow the narrative sequence',()=>{
 const order=['Triumphal entry','Preparation for Passover','Gethsemane prayer','Arrest and betrayal','Jesus before Pilate','Jesus before Herod','Barabbas released','Journey to Golgotha','Jesus is crucified','Darkness covers the land','Cry of forsakenness','Jesus dies on the cross','Burial by Joseph of Arimathaea','Women find the empty tomb','Ascension witnessed from Olivet'];
 for(let i=1;i<order.length;i++)assert.ok(position(order[i-1])>=0&&position(order[i])>position(order[i-1]),order[i-1]+' must precede '+order[i]);
});

// ---------- v204: reading order, groups, reasons, references and map links ----------
const load=(file,name,context={})=>vm.runInNewContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8')+'\n'+name,context);
const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const chron=load('data/gospel-chronology.js','GOSPEL_CHRONOLOGY');
const items=chron.periods.flatMap(p=>p.groups).flatMap(g=>g.items);
const order=items.filter(x=>typeof x==='number');
const step=id=>order.indexOf(id);
const books=load('data/books.js','BIBLE_BOOKS');
function verses(refs){
 const out=[];
 for(const text of refs.split(';')){
  const m=text.trim().match(/^(Matthew|Mark|Luke|John|Acts|1 Corinthians)\s+(\d+)(?::(\d+)(?:-(\d+)(?::(\d+))?)?)?$/);
  assert.ok(m,'bad reference '+text);
  const book=books.find(b=>b.KJV===m[1]),c=+m[2],v=m[3]?+m[3]:1,c2=m[5]?+m[4]:c,v2=m[5]?+m[5]:m[3]?+(m[4]||m[3]):book.counts[c-1];
  for(let x=c;x<=c2;x++){
   const from=x===c?v:1,to=x===c2?v2:book.counts[x-1];
   assert.ok(from>=1&&from<=to&&to<=book.counts[x-1],'out of range '+text);
   for(let y=from;y<=to;y++)out.push(m[1]+' '+x+':'+y);
  }
 }
 return out;
}
const eventVerses=id=>verses([events[id-1][1],chron.events[id].add].filter(Boolean).join('; '));
test('the 304 earlier events keep their numbers and new ones are appended',()=>{
 assert.equal(events.length,320);
 assert.equal(events[0][0],'Prologue: the eternal Word');
 assert.equal(events[11][0],'Flight into Egypt and return');
 assert.equal(events[152][0],"Jesus' brothers challenge Him");
 assert.equal(events[303][0],'Ascension witnessed from Olivet');
});
test('every event is in exactly one group, under nine periods',()=>{
 assert.equal(chron.periods.length,8);
 assert.deepEqual([...order].sort((a,b)=>a-b),Array.from({length:320},(_,i)=>i+1));
 assert.deepEqual(Object.keys(chron.events).map(Number).sort((a,b)=>a-b),Array.from({length:320},(_,i)=>i+1));
 for(const marker of items.filter(x=>typeof x==='string')){
  assert.ok(chron.markers[marker],marker);verses(chron.markers[marker].ref);
  for(const id of chron.markers[marker].see)assert.ok(events[id-1],marker);
 }
 for(const thread of chron.threads)assert.deepEqual([...thread.ids],[...thread.ids].sort((a,b)=>step(a)-step(b)),thread.t+' must be in reading order');
});
test('every event says why it is there, where and who',()=>{
 for(const [id,e] of Object.entries(chron.events)){
  assert.ok(['S','O','U','N'].includes(e.c),id);
  assert.ok(e.w&&e.at&&e.who&&e.set&&e.sc,id+' is missing part of its context');
  if(e.c==='S')assert.ok(e.q&&e.r,id+' says Scripture links it, so it needs the words and the reference');
  if(e.c==='O'&&!e.g)assert.match(e.w,/\S/,id);
  for(const [refs,other] of e.rel||[]){verses(refs);assert.ok(events[other-1],id);}
 }
});
test('every quoted linking phrase is in the KJV verse it cites',()=>{
 const cache={};
 const book=n=>cache[n]||=vm.runInNewContext(read('data/bible/KJV/'+n+'.js'),{BE_BOOK:(e,i,data)=>data});
 const plain=s=>s.replace(/<[^>]+>|[\[\]]/g,'').replace(/æ/g,'ae').replace(/\s+/g,' ').toLowerCase();
 let checked=0;
 for(const [id,e] of Object.entries(chron.events)){
  if(!e.q)continue;
  const text=verses(e.r).map(k=>{const m=k.match(/^(.*) (\d+):(\d+)$/);return book(books.find(b=>b.KJV===m[1]).id)[m[2]-1][m[3]-1];}).join(' ');
  assert.ok(plain(text).includes(plain(e.q)),id+': "'+e.q+'" is not in '+e.r);checked++;
 }
 assert.ok(checked>=200,'only '+checked);
});
test('every Gospel verse belongs to at least one event',()=>{
 const used=new Set(events.flatMap((_,i)=>eventVerses(i+1)));
 const missing=verses(['Matthew','Mark','Luke','John'].flatMap(name=>books.find(b=>b.KJV===name).counts.map((n,i)=>name+' '+(i+1)+':1-'+n)).join('; ')).filter(k=>!used.has(k));
 assert.deepEqual(missing,[]);
});
test('added verses are new to their event',()=>{
 for(const [id,e] of Object.entries(chron.events)){
  if(!e.add)continue;
  const have=new Set(verses(events[id-1][1]));
  assert.ok(verses(e.add).every(v=>!have.has(v)),id+': '+e.add);
 }
});
test('the reading order follows the sequences Scripture states',()=>{
 const sequences=[
  [2,3,4,5],[7,8,9,10],[11,12,13],
  [14,15,16,319,17,18,19,20,21,22,23,24], // baptism, temptation, then the days counted in John 1-2
  [32,307,34,35],                         // John is imprisoned before Jesus leaves Judea (Matthew 4:12)
  [63,64,65,66,67],[78,80,98,99,100],     // Capernaum sabbath; appointment, sermon, centurion, Nain
  [112,122,123,124,126,129,130,131,320,132,133,135],
  [132,169,170,171,172,173,174,175],      // feeding, confession, transfiguration, Capernaum
  [186,314,315,316,188,187],              // Luke 11-12
  [212,213],[223,224,229,228,230,232],    // supper at Bethany, the entry the next day, the morrow
  [247,248,251,250,249,252],[259,260,262,264,266,267,269,270,271,272,274,278,279,280,281,283],
  [286,287,288,289,291,292,290,294,295,296,297,298],[302,303,304]
 ];
 for(const sequence of sequences)for(let i=1;i<sequence.length;i++)
  assert.ok(step(sequence[i-1])<step(sequence[i]),events[sequence[i-1]-1][0]+' must come before '+events[sequence[i]-1][0]);
});
test('places Scripture does not fix are marked uncertain',()=>{
 for(const id of [25,47,129,169,180,212,214,230,250,251])assert.equal(chron.events[id].c,'U',events[id-1][0]);
 for(const id of [25,230])assert.ok(chron.events[id].n.some(n=>n[0]==='Uncertain'),'temple cleansing '+id);
 assert.ok(chron.periods.flatMap(p=>p.groups).some(g=>/Reconstructed order/.test(g.note||'')&&g.items.includes(153)));
 for(const id of [130,182,183])assert.ok(chron.events[id].n.includes('gifts'),id);
 assert.match(chron.gifts[1],/interpretation/);
});
function mapApp(){
 const places=load('data/places.js','({MAP_EVENTS,PLACES})');
 const study=load('data/map-study.js','MAP_STUDY');
 const code=read('js/gospel-harmony.js');
 const titles=vm.runInNewContext(code.slice(code.indexOf('const GOSPEL_MAP_MATCHES'),code.indexOf('function gospelEventPanel')>0?code.indexOf('// ---------- Chronology overlay'):undefined)+';({GOSPEL_MAP_MATCHES,gospelMapRoute})',{MAP_EVENTS:places.MAP_EVENTS});
 const target=route=>{const key=route.replace('#/map/bible/','');return /^\d+$/.test(key)?places.MAP_EVENTS[+key-1]:study.events.find(e=>e.id===key);};
 return {places,study,titles,target};
}
test('every title rule for a map link matches an event, including the Flight into Egypt',()=>{
 const {titles}=mapApp();
 for(const [pattern,mapTitle] of titles.GOSPEL_MAP_MATCHES)assert.ok(events.some(e=>pattern.test(e[0])),'no event matches the rule for '+mapTitle);
 assert.equal(titles.gospelMapRoute('Flight into Egypt and return'),'#/map/bible/34');
});
test('every added map link opens an existing map of the same account',()=>{
 const {target}=mapApp();
 // Same place and same account as the map event, although the map cites only its first verses.
 const sameAccount=new Set([38,39,40,41,42,43,51,248,298]);
 let count=0;
 for(const [id,e] of Object.entries(chron.events)){
  if(!e.map)continue;count++;
  const found=target(e.map[0]);assert.ok(found,id+': '+e.map[0]);
  assert.equal(e.map[1],found.t,id);
  if(sameAccount.has(+id))continue;
  const cited=new Set(found.r.split(';').map(s=>s.trim()).filter(s=>/^(Matthew|Mark|Luke|John|Acts) /.test(s)).flatMap(verses));
  assert.ok(eventVerses(+id).some(v=>cited.has(v)),id+' '+events[id-1][0]+' shares no verse with map '+found.t);
 }
 assert.ok(count>=55,'only '+count);
});

test('v205: no general chronology disclaimer is shown to students; uncertain events keep their own reason',()=>{
 const shown=['js/gospel-harmony.js','js/presentation.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
 for(const text of ['Chronological order is approximate','not combined into invented','Chronology or interpretation note','review draft'])
  assert.ok(!shown.includes(text),text);
 for(const [id,info] of Object.entries(chron.events))if(info.c==='U')assert.ok(info.w.length>20,'uncertain #'+id+' says why');
});
