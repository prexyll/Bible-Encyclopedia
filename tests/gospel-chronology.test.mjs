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
