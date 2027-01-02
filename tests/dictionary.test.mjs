import {beforeV233} from './approved-v233.mjs';
import {beforeV234} from './approved-v234.mjs';
import {beforeV240} from './approved-v240.mjs';
import {beforeV257} from './approved-v257.mjs';
import {beforeV259} from './approved-v259.mjs';
import {beforeV260} from './approved-v260.mjs';
import {beforeV261} from './approved-v261.mjs';
import {beforeV263} from './approved-v263.mjs';
import {beforeV265} from './approved-v265.mjs';
import {beforeV266} from './approved-v266.mjs';
import {beforeV267,fromPanel} from './approved-v267.mjs';
import {beforeV264} from './approved-v264.mjs';
import {beforeV241} from './approved-v241.mjs';
import {beforeV246} from './approved-v246.mjs';
import test from 'node:test';
import {beforeV189,beforeV203,beforeV225,relabel,onlyRelabelled} from './approved-labels.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const read = p => fs.readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const A = new Function('document', read('data/books.js')+'\n'+read('js/words.js')+';return {strongNo,strongLanguage,strongHtml,dictionaryNormalize,dictionaryMatches,dictionaryPage,verseAt,usedAt,wordLanguageCode,dictionaryRoute};')({addEventListener(){}});
let index;
vm.runInNewContext(read('js/generated/dictionary-index.js'), {BE_DICTIONARY_INDEX: rows => index = rows});
const canonical = new Map();
for (const file of fs.readdirSync(new URL('../data/strongs/',import.meta.url)).filter(f=>/^[HG]\d+\.js$/.test(f))) {
  vm.runInNewContext(read('data/strongs/'+file), {BE_STRONG(key,data){for(const [n,e]of Object.entries(data)){assert.ok(!canonical.has(key[0]+n)); canonical.set(key[0]+n,e);}}});
}
test('all 14,197 entries have deterministic derived search metadata and verified source language', () => {
  assert.equal(index.length,14197); assert.equal(canonical.size,14197);
  assert.equal(new Set(index.map(r=>r[0])).size,14197);
  const counts = {};
  for (const row of index) {
    const e=canonical.get(row[0]); assert.ok(e,row[0]);
    assert.equal(row[1],e[0]); assert.equal(row[2],e[1]);
    const text=[...e.slice(0,5),...e[5].map(r=>r[1]),...e[6].map(r=>r[0])].join('\n');
    assert.equal(row[6],A.dictionaryNormalize(text),row[0]);
    assert.equal(row[5],A.strongLanguage({n:row[0],def:e[4]}));
    counts[row[5]]=(counts[row[5]]||0)+1;
  }
  assert.deepEqual(counts,{Hebrew:8001,Aramaic:673,Greek:5523});
  for(const [id,lang]of [['H2','Aramaic'],['H192','Hebrew'],['H3734','Hebrew'],['H6211','Hebrew'],['G5','Greek']])assert.equal(index.find(r=>r[0]===id)[5],lang);
});
test('numbering gaps are explicit and no entries are invented',()=>{
  const missing=[];
  for(let n=1;n<=5624;n++)if(!canonical.has('G'+n))missing.push(n);
  assert.deepEqual(missing,[2717,...Array.from({length:100},(_,i)=>3203+i)]);
  for(let n=1;n<=8674;n++)assert.ok(canonical.has('H'+n));
  for(const [q,id]of [['H000430','H430'],['g0026','G26'],['h 0002','H2']]){
    assert.equal(A.strongNo(q),id);
    assert.equal(A.dictionaryPage(index,q,'all',1).rows[0][0],id);
  }
  assert.equal(A.dictionaryPage(index,'G2717','all',1).total,0);
  assert.deepEqual(Array.from(A.dictionaryPage(index,'00026','all',1).rows,r=>r[0]),['H26','G26']);
});
test('original words, transliteration, full definitions and all KJV translated words are searchable',()=>{
  for(const id of ['H430','H2','G3056']){
    const row=index.find(r=>r[0]===id), e=canonical.get(id);
    for(const q of [e[0],e[1],e[4].slice(8,60),...e[5].map(r=>r[1]).slice(-1),...e[6].map(r=>r[0]).slice(-1)])assert.ok(A.dictionaryMatches(row,q,'all'),id+' '+q);
    assert.ok(A.dictionaryMatches(row,A.dictionaryNormalize(e[0]),'all'));
  }
  assert.equal(A.dictionaryPage(index,'H2','hebrew',1).total,0);
  assert.equal(A.dictionaryPage(index,'H2','aramaic',1).total,1);
});
test('pagination renders consecutive 50-record slices and clamps invalid pages',()=>{
  const first=A.dictionaryPage(index,'','all',1),next=A.dictionaryPage(index,'','all',2),last=A.dictionaryPage(index,'','all',999999);
  assert.equal(first.rows.length,50); assert.equal(next.rows.length,50); assert.equal(first.pages,284);
  assert.equal(first.total,14197);assert.equal(next.rows[0][0],index[50][0]);assert.equal(last.rows.length,47);
  assert.equal(A.dictionaryPage(index,'','all',-1).page,1);
  assert.equal(A.dictionaryPage(index,'','all','NaN').page,1);
  assert.equal(A.dictionaryPage(index,'zzzzzzzzzz','all',3).rows.length,0);
  assert.equal(A.dictionaryRoute('grace','aramaic'),'#/words/find/grace/aramaic/1');
});
test('all Scripture connections resolve to valid canonical coordinates',()=>{
  const books=new Function(read('data/books.js')+';return BIBLE_BOOKS;')();let count=0;
  for(const [id,e]of canonical){
    for(const ref of A.usedAt({at:e[7]})){assert.ok(books[ref.b-1]?.counts[ref.c-1]>=ref.v && ref.v>0,id);count++;}
  }
  assert.equal(count,313455);
});
test('complete index stays outside startup and no frozen content changes are needed',()=>{
  assert.ok(!read('index.html').includes('js/generated/dictionary-index.js'));
  assert.ok(!read('js/main.js').includes('loadDictionaryIndex'));
  assert.match(read('js/words.js'),/script\.src = 'js\/generated\/dictionary-index\.js\?v='/);
  assert.match(read('js/word-verses.js'),/refLink\(ref[,)]/);
  assert.match(read('js/words.js'),/WordVerses\.show/);
  assert.match(read('js/words.js'),/webster\(query\)/);
});
test('Hymnal, Presentation and canonical content stay frozen except approved v137 typography',{skip:fs.existsSync(new URL('../fot-content-manifest.json',import.meta.url))},()=>{
  // v177 (owner request 2026-12-22) rebuilds the Control Center and Hymnal, so their page files left this list.
  // v267 (owner request 2027-01-01) makes the hymn editor the one of My Songs; tests/fot-my-songs-browser.mjs checks it.
  const frozen=['db','js/fot-hymn-crypto.js','js/fot-private-hymn-slides.js','js/fot-media.js','js/fot-media-player.js'];
  assert.deepEqual(execFileSync('git',['diff','--name-only','4e14fd9','--',...frozen],{encoding:'utf8'}).trim().split('\n').filter(f=>f&&!fromPanel(f)&&f!=='db/curriculum.txt'&&f!=='db/visuals.txt'&&!onlyRelabelled('4e14fd9',f,(file,source)=>beforeV259(file,beforeV264(file,beforeV265(file,beforeV266(file,beforeV267(file,source))))))),[]);
  // Comparative studies (approved v166, Lessons route v167) add exactly two things to the slide builder: their route and
  // their table rows. Remove only those exact lines; everything else must equal the frozen file.
  let slides=beforeV203('js/presentation.js',beforeV233('js/presentation.js',beforeV265('js/presentation.js',beforeV266('js/presentation.js',beforeV267('js/presentation.js',read('js/presentation.js').replaceAll('\r\n','\n'))))));
  // v211 (owner request 2026-12-25, waiting for owner approval): the complete Three Requirements lesson also has the
  // Present Lesson button. Undo exactly that route.
  for(const [added,original] of [[String.raw`(gospel-roads\/three-standards$|(theo|`,'(theo|'],[String.raw`?$))\/)/.test(`,String.raw`?$))\//.test(`]]){
    assert.equal(slides.split(added).length,2,'Approved v211 change altered: '+added);slides=slides.replace(added,()=>original);
  }
  // v198 (owner request 2026-12-23): new Study Note book groups. Only the list of group list pages changes; undo exactly that.
  const groups='(?:law|history|wisdom|major|minor|gospels|acts|paul|general|revelation)';
  assert.equal(slides.split(groups).length,2,'Approved v198 change altered');slides=slides.replace(groups,'(?:law|history|wisdom|prophets|gospels|letters|revelation)');
  // v191 (owner request 2026-12-22): diagrams, tables and drawings on slides. Undo exactly the recorded changes first.
  for(const [added,original] of JSON.parse(read('tests/approved-v191.json'))['js/presentation.js']){assert.equal(slides.split(added).length,2,'Approved v191 change altered: '+added.slice(0,60));slides=slides.replace(added,()=>original);}
  for(let [added,original] of [
    [String.raw`/^#\/study\/(theo|lesson(?!\/comparative|\/bible-notes(?:\/(?:law|history|wisdom|prophets|gospels|letters|revelation))?$))\//.test(location.hash)||/^#\/study\/(?:lesson\/)?comparative\/(?!(?:organizations|movements|ideologies|fraternal|worldviews)$)[^/]+/.test(location.hash)`,String.raw`/^#\/study\/(theo|lesson)\//.test(location.hash)`],
    [`        // Comparison rows of the comparative studies: teaching, Baptist position, then the KJV passages.
        for(const row of el.querySelectorAll('.cmp-table tbody tr')){
          for(const p of row.querySelectorAll('p'))emit(p.closest('td').dataset.label,textOnly(p));
          await scripture(row);
        }
`,'']
    ,
    // v177: the browser's page translator must not rewrite projected Scripture or hymn words.
    ['    paper.translate=!(slide.ref||hymnDeck);\n','']
  ]){added=relabel(added);original=relabel(original);assert.equal(slides.split(added).length,2,'Approved addition changed: '+added.slice(0,60));slides=slides.replace(added,()=>original);}
  assert.equal(relabel(slides),relabel(execFileSync('git',['show','4e14fd9:js/presentation.js'],{encoding:'utf8'}).replaceAll('\r\n','\n')),'js/presentation.js');
  // The owner approved the exact v137 typography-only changes to these two files.
  // Pin their reviewed contents instead of removing them from preservation coverage.
  for (const file of ['js/bible.js','css/presentation.css']) {
    const approved=execFileSync('git',['show','c5dea14c7f018a542bcf31c6a8dff29f0b7a2a95:'+file],{encoding:'utf8'});
    let current=beforeV189(file,beforeV233(file,beforeV234(file,beforeV240(file,beforeV241(file,beforeV257(file,beforeV259(file,beforeV260(file,beforeV261(file,beforeV263(file,beforeV264(file,beforeV265(file,beforeV266(file,beforeV267(file,read(file).replaceAll('\r\n','\n')))))))))))))));
    // v177 replaced the old operator-workspace rules (the last block of the file) with css/fot-control.css.
    // Everything before that block must still equal the approved typography.
    if(file==='css/presentation.css'){
      const before=approved.replaceAll('\r\n','\n').split('/* Presentation operator workspace')[0];
      assert.equal(current.trimEnd(),before.trimEnd(),file);continue;
    }
    // v174: the owner asked for the chapter's Bible Study Notes in the Bible reader. Remove only this exact addition.
    if(file==='js/bible.js'){const added='${chapterNotes(b, c)}';assert.equal(current.split(added).length,2,'Approved addition changed');current=current.replace(added,'');}
    // v181 (owner request 2026-12-22) shortens the Connection Map header. The map drawing code itself stays frozen.
    if(file==='js/bible.js'){
      const old=approved.replaceAll('\r\n','\n'), part=(s,from,to)=>s.slice(s.indexOf(from),to?s.indexOf(to,s.indexOf(from)):undefined);
      assert.equal(current.split('// ---------- Connection maps')[0],old.split('// ---------- Connection maps')[0],file);
      for(const [from,to]of [['const near =','function viewLinks'],["  const draw = () => {",'const bookLinks ='],['const bookLinks =','  el.innerHTML'],["  const cv = $('#web')"]])
        assert.equal(part(current,from,to),part(old,from,to),'map code changed: '+from);
      continue;
    }
    assert.equal(current,approved.replaceAll('\r\n','\n'),file);
  }
  // Phase 8 adds one independent lesson data file; all prior canonical data remain frozen.
  // v205 (waiting for owner approval): the New Believers course adds data/discipleship.js; tests/test_fot_discipleship.py pins its content.
  // v207 (owner approval 2026-12-24): the Jesus lessons add data/jesus-lessons.js; tests/test_fot_jesus.py pins its source.
  // v209 (waiting for owner approval): the wine study adds data/related-studies.js; tests/test_fot_study.py pins its source.
  // v222 (waiting for owner approval): the prayer lesson adds data/topic-lessons.js; tests/test_fot_prayer.py pins its source.
  // v233 (waiting for owner approval): the glossary and profiles add generated data files; tests/test_fot_encyclopedia.py pins them.
  // v234 (waiting for owner approval): the Print Studio tracts; tests/test_fot_print.py pins them.
  // v257 (waiting for owner approval): the prophets and kings of the Timeline; tests/timeline-people.test.mjs pins them.
  const added=['data/atlas-hills.js','data/atlas-holy.js','data/atlas.js','data/bc-ad-lessons.js','data/bible-history-lessons.js','data/calendar-lessons.js','data/church-history.js','data/comparative-studies.js','data/curriculum-lessons.js','data/discipleship.js','data/encyclopedia-index.js','data/encyclopedia-people.js','data/encyclopedia-places.js','data/encyclopedia-terms.js','data/fot-cebuano-locked.js','data/fot-daniel-lesson.js','data/fot-english-hymns.js','data/fot-gospel-five-things.js','data/fot-gospel-roads.js','data/fot-gospel-three-standards.js','data/gospel-chronology.js','data/gospel-harmony.js','data/historical-studies.js','data/jesus-lessons.js','data/map-study.js','data/map-wild.js','data/passage-notes.js','data/places.js','data/print-sets.js','data/print-tracts.js','data/related-studies.js','data/survey.js','data/teaching-library.js','data/timeline-books.ceb.js','data/timeline-books.js','data/timeline-books.tl.js','data/timeline-people.ceb.js','data/timeline-people.js','data/timeline-people.tl.js','data/topic-lessons.ceb.js','data/topic-lessons.js','data/topic-lessons.tl.js','data/tribes.js','data/tribulation.js','data/visuals.js'];
  // v204 (owner approval 2026-12-24): events 305-320 are appended. Everything before them must be exactly the approved file.
  const harmony=read('data/gospel-harmony.js').replaceAll('\r\n','\n'),block=/\n\/\/ Added by the chronology review[\s\S]*?(?=\n\];)/;
  assert.match(harmony,block);
  assert.equal(harmony.replace(block,''),relabel(execFileSync('git',['show','4e14fd9:data/gospel-harmony.js'],{encoding:'utf8'}).replaceAll('\r\n','\n')),'the 304 earlier events');
  // v213 (waiting for owner approval): each Bible Survey book gains a Writer entry. Nothing else in the survey changed.
  const surveyRows=s=>JSON.parse(s.match(/const SURVEY=(.*);/)[1]).map(({writer,...rest})=>rest);
  assert.deepEqual(surveyRows(read('data/survey.js')),surveyRows(relabel(execFileSync('git',['show','4e14fd9:data/survey.js'],{encoding:'utf8'}))),'the earlier survey');
  const lessonRows=s=>JSON.parse(s.match(/const LESSONS=(.*);/)[1]);
  assert.deepEqual(lessonRows(beforeV225('data/lessons.js',beforeV265('data/lessons.js',beforeV266('data/lessons.js',beforeV267('data/lessons.js',read('data/lessons.js').replaceAll('\r\n','\n')))))).slice(0,102),lessonRows(relabel(execFileSync('git',['show','4e14fd9:data/lessons.js'],{encoding:'utf8',maxBuffer:1e8}))),'the 102 earlier lessons');
  assert.deepEqual(execFileSync('git',['diff','--name-only','4e14fd9','--','data'],{encoding:'utf8'}).trim().split('\n').filter(f=>f&&!fromPanel(f)&&(added.includes(f)||f!=='data/lessons.js'&&!onlyRelabelled('4e14fd9',f,(file,source)=>beforeV246(file,beforeV259(file,beforeV260(file,beforeV261(file,beforeV263(file,beforeV264(file,beforeV265(file,beforeV266(file,beforeV267(file,source)))))))))))),added);
});

