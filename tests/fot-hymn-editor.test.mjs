import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),editor=require('../js/fot-hymn-editor.js');
const kinds=h=>h.parts.map(p=>p.kind),words=h=>h.parts.map(p=>p.text);

test('hymn editor preserves explicit repeats and optional chorus without imposing an arrangement',()=>{const parts=[{kind:'verse',text:'First'},{kind:'chorus',text:'Response'},{kind:'verse',text:'Second'},{kind:'chorus',text:'Response'}];const hymn=editor.normalize({title:'Test',language:'ceb',parts});assert.deepEqual(hymn.parts,parts);assert.ok(Object.isFrozen(hymn.parts));assert.equal(editor.normalize({title:'No chorus',verses:['A','B']}).parts.length,2);assert.deepEqual(editor.move(parts,3,0).map(p=>p.text),['Response','First','Response','Second']);assert.equal(parts[0].text,'First');});
test('legacy JSON import preserves raw text and supports editable legacy and ordered forms',()=>{const raw='1. Text\n\nUnclassified refrain';assert.equal(editor.importJSON(JSON.stringify({title:'Raw',raw_body:raw}))[0].parts[0].text,raw);assert.deepEqual(editor.importJSON(JSON.stringify({hymns:[{title:'Legacy',verses:['A'],chorus:'B'}]}))[0].parts.map(p=>p.kind),['verse','chorus']);assert.throws(()=>editor.importJSON('{'));assert.throws(()=>editor.importJSON('{"format":"fot-ceb-hymns"}'));assert.throws(()=>editor.normalize({title:'Empty',parts:[]}));});

// Pasting is the main way to add a hymn: what people really paste, and what must come out.
const PASTED={
  'number, title, numbered verses and a chorus heading':['901. My Song\n\n1. Line one\nline two\n\nChorus:\nSing\nagain\n\n2. Line three\nline four',{number:'901',title:'My Song',kinds:['verse','chorus','verse'],words:['Line one\nline two','Sing\nagain','Line three\nline four']}],
  'verse headings, and Chorus alone means sing it again':['My Song\n\nVerse 1\nA\nB\n\nChorus\nC\nD\n\nVerse 2\nE\nF\n\nChorus',{number:'',title:'My Song',kinds:['verse','chorus','verse','chorus'],words:['A\nB','C\nD','E\nF','C\nD']}],
  'only blank lines between verses':['My Song\n\nA\nB\n\nC\nD',{number:'',title:'My Song',kinds:['verse','verse'],words:['A\nB','C\nD']}],
  'Cebuano headings in brackets, Windows line ends':['Awit 25 - Ang Akong Awit\r\n\r\n[Berso 1]\r\nA\r\nB\r\n\r\n[Koro]\r\nC\r\n\r\n[Berso 2]\r\nD',{number:'25',title:'Ang Akong Awit',kinds:['verse','chorus','verse'],words:['A\nB','C','D']}],
  'bridge, refrain and ending; Refrain alone means sing it again':['My Song\n\n1. A\n\nRefrain\nB\n\nBridge:\nC\n\nRefrain\n\nEnding\nD',{number:'',title:'My Song',kinds:['verse','refrain','bridge','refrain','ending'],words:['A','B','C','B','D']}],
  'Spanish headings':['Mi Canto\n\nEstrofa 1\nA\n\nCoro\nB\n\nPuente\nC\n\nFinal\nD',{number:'',title:'Mi Canto',kinds:['verse','chorus','bridge','ending'],words:['A','B','C','D']}],
  'a name in square brackets is a section of its own':['My Song\n\n[Verse 1]\nA\n\n[Response]\nB',{number:'',title:'My Song',kinds:['verse','other'],words:['A','B']}],
  'letters of another writing stay as they are':['나의 노래\n\n1. 첫째 줄\n둘째 줄\n\n후렴\n셋째 줄',{number:'',title:'나의 노래',kinds:['verse','chorus'],words:['첫째 줄\n둘째 줄','셋째 줄']}],
  'a lyric line that begins with Chorus is not a heading':['My Song\n\n1. Chorus of angels sing\nB\n\n2. C\nD',{number:'',title:'My Song',kinds:['verse','verse'],words:['Chorus of angels sing\nB','C\nD']}],
};
for(const [name,[text,want]] of Object.entries(PASTED))test('pasted hymn: '+name,()=>{
  const got=editor.read(text);
  assert.deepEqual({number:got.number,title:got.title,kinds:kinds(got),words:words(got)},want);
});
test('author and copyright lines leave the lyrics, and nothing else is lost',()=>{
  const got=editor.read('My Song\nWords: A. Writer\nMusic by B. Player\n\n1. A\nB\n\n© 1999 Somebody');
  assert.deepEqual([got.author,got.composer,got.copyright,words(got)],['A. Writer','B. Player','© 1999 Somebody',['A\nB']]);
  const text='1. one\ntwo\n\n2. three\nfour';assert.match(editor.read(text).notes.join(),/first line is used/);assert.deepEqual(words(editor.read(text)),['one\ntwo','three\nfour']);
});
test('a name between the title and verse 1 is the author, and verse 1 keeps its number',()=>{
  for(const head of ['My Song\nJohn Newton','My Song\n\nJohn Newton','My Song\nby John Newton','901. My Song\nJohn Newton','My Song\n\n\nJohn Newton'])for(const verse of ['1. A','Verse 1\nA','1\nA']){
    const got=editor.read(head+'\n\n'+verse+'\nB\n\n'+verse.replace('1','2'));assert.deepEqual([got.title,got.author,words(got)],['My Song','John Newton',['A\nB','A']],head+' / '+verse);assert.match(got.notes.join(),/taken as the author/);
  }
  assert.equal(editor.read('My Song\nJohn Newton, 1779\nWilliam Walker\n\n1. A').author,'John Newton, 1779; William Walker');
  // Lines that do not read like a name, or that no first verse follows, are words of the song and stay there.
  assert.deepEqual(words(editor.read('My Song\n\nCome and sing together\n\n1. A')),['Come and sing together','A']);
  assert.deepEqual(words(editor.read('My Song\n\nHoly Holy\n\nChorus\nA')),['Holy Holy','A']);
  assert.deepEqual(words(editor.read('My Song\n\nHoly Lord,\n\n1. A')),['Holy Lord,','A']);
});
test('several hymns in one text file are divided at a line of dashes',()=>assert.deepEqual(editor.readMany('One\n\n1. a\n\n---\n\nTwo\n\n1. b').map(h=>h.title),['One','Two']));

test('a song may be in any language, with or without a number, and its sections keep their names',()=>{
  const song=more=>editor.normalize({title:'T',parts:[{kind:'verse',text:'a'},{kind:'bridge',text:'b'},{kind:'other',name:'Response',text:'c'},{kind:'ending',text:'d'}],...more});
  assert.deepEqual(['Ilocano','ilo','Bisaya','Filipino','Ivatan',''].map(language=>{const s=song({language});return[s.language,s.languageName||'',s.number];}),[['ilo','',''],['ilo','',''],['ceb','',''],['tl','',''],['und','Ivatan',''],['und','','']]);
  const again=editor.normalize(JSON.parse(JSON.stringify(song({language:'Ivatan'}))));assert.equal(again.languageName,'Ivatan');
  assert.deepEqual(createRequire(import.meta.url)('../js/fot-my-songs.js').named(again.parts).map(p=>p.label),['Verse 1','Bridge','Response','Ending']);
  assert.throws(()=>song({parts:[{kind:'solo',text:'x'}]}),/needs words/);
});
