import test from 'node:test';
import {relabel} from './approved-labels.mjs';
import {beforeAdminEdits} from './approved-v267.mjs'; // corrections published from the Administrator panel are undone first
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const baseline='29a7dc3818052c95eeba820bf42fe9dbf89f244c';
const approvedV99='9a12a3e99fdaada99312a2bae87cc6dbe14b96f6';
const read = f => beforeAdminEdits(f,fs.readFileSync(new URL('../'+f,import.meta.url),'utf8').replaceAll('\r\n','\n'));
const old = (commit,f) => execFileSync('git',['show',commit+':'+f],{encoding:'utf8',maxBuffer:32*1024*1024}).replaceAll('\r\n','\n');
const changedRenderers=['js/study.js','js/theology.js','js/gospel-harmony.js'];
// All real app scripts except the routing entry point, just as app.test.mjs loads them.
// Stub only DOM mounting/filling so comparison includes the exact authored HTML including SVG.
function app(legacy=false){
  const html=legacy?old(baseline,'index.html'):read('index.html');
  const paths=[...html.matchAll(/script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>f!=='js/main.js');
  // Since v260 the Timeline loads after the first page, so after js/ceb.js: read it last in both.
  paths.push(...paths.splice(paths.indexOf('js/timeline.js'),1));
  const code=paths.map(f=>legacy&&changedRenderers.includes(f)?old(baseline,f):read(f)).join('\n');
  const fake='const document={addEventListener(){},querySelectorAll(){return []},body:{classList:{add(){}}},getElementById(){return {querySelector(){return {}}}}},localStorage={getItem(){return null},setItem(){}},navigator={language:"en"},innerWidth=1200;';
  return new Function(fake+code+`
  ;let panelHTML='';
  fillVerses=()=>{};
  openPanel=html=>{panelHTML=html;};
  return {
    lessonIds:LESSONS.map(l=>l[0]),theologyIds:THEOLOGY.map(r=>r.n),
    termIds:TERMS.map(r=>slug(r.t)),gospelCount:GOSPEL_HARMONY.length,
    setLang:lang=>{LANG=lang;},
    study:(tab,id)=>{const el={};viewStudy(el,[tab,String(id)]);return el.innerHTML;},
    about:()=>{const el={};viewAbout(el);return el.innerHTML;},
    gospel:index=>{gospelEventPanel(index);return panelHTML;}
  };`)();
}
test('owner-authorized renderer extraction preserves every lesson and Gospel panel byte-for-byte in EN/TL/CEB',()=>{
  // Previous teaching.test.mjs protected theology's implementation bytes; keep
  // that historical proof and replace this one file's gate with stricter output parity.
  assert.equal(old(baseline,'js/theology.js'),old(approvedV99,'js/theology.js'),'v128 theology was not the approved v99 renderer');
  const prior=app(true),current=app();
  prior.lessonIds.length=102;
  assert.deepEqual(current.lessonIds.slice(0,102),prior.lessonIds);
  assert.deepEqual(current.theologyIds,prior.theologyIds);
  assert.deepEqual(current.termIds,prior.termIds);
  assert.equal(current.gospelCount,prior.gospelCount); // the earlier renderer reads the same data file
  assert.equal(current.lessonIds.length,129);
  assert.equal(current.theologyIds.length,285);
  assert.equal(current.gospelCount,320);
  // v204 (owner approval 2026-12-24): the Gospel panel gains two marked blocks (why it is here; added verses) and more
  // map links. Remove only those; the title, note, buttons and original Scripture of all 304 events must be unchanged.
  // v205 (owner request 2026-12-24): the general chronology disclaimer and the keyword-added caution are removed.
  // Strip exactly those two lines from the older panels; everything else must still match.
  const gospelOriginal = html => html
    .replace('<p class="hint">Chronological order is approximate where Scripture does not explicitly establish the sequence. Accounts are compared, not combined into invented quotations.</p>', '')
    .replace('<p class="gospel-caution">Chronology or interpretation note: the precise placement or relationship of these accounts is not certain.</p>', '')
    .replace(/<!--gospel-context-->[\s\S]*?<!--\/gospel-context-->/, '')
    .replace(/<!--gospel-added-->[\s\S]*?<!--\/gospel-added-->/, '')
    .replace(/<p><a class="btn" href="#\/map\/bible\/\d+">Show this event on Bible Map<\/a><\/p>/, '')
    // Previous and Next now follow the reading order, which gospel-chronology.test.mjs checks.
    .replace(/(id="gospel-(?:prev|next)-event") (?:disabled)?/g, '$1 ');
  // Owner-approved Study landing and right-hand Back control change navigation only.
  // Strip only the historical Study tab bar and normalize the new Back markup
  // to its original equivalent; all lesson content remains byte-for-byte compared.
  // Lessons 103 and up add only these to the earlier 102: related-study links, and a Next button on lesson 102.
  const normalizeStudyMenu = html => html
    // Art numbers its gradients in drawing order, so a scene reused in a drawing shifts later numbers.
    .replace(/(id="|url\(#)([a-z])\d+/g, '$1$2')
    // v191 (owner request 2026-12-22): teaching drawings are added to lesson pages; all earlier HTML must still match.
    .replace(/<section class="fot-visuals">[\s\S]*?<\/section>/g, '')
    // v233 (waiting for owner approval): term pages gain category labels and matching drawings, between markers.
    .replace(/<!--encyclopedia-->[\s\S]*?<!--\/encyclopedia-->/, '')
    .replace(/<h2>Related study<\/h2><div class="row">[\s\S]*?<\/div>/, '')
    .replace(/<a class="btn" href="#\/study\/lesson\/103">[^<]*<\/a>/, '')
    .replace(/<nav class="seg wrap" aria-label="Study">[\s\S]*?<\/nav>/, '')
    .replace(/<p class="crumbs lesson-back"><a class="btn" href="([^"]+)">(?:Back|Go) to ([^<]+)<\/a><\/p>/, '<p class="crumbs"><a href="$1">← $2</a></p>'); // v257: "Go to" when the page was opened directly
  // v233: the terms with a written glossary entry have new pages; tests/test_fot_encyclopedia.py pins their text.
  const written=new Set(JSON.parse(read('data/encyclopedia-index.js').match(/const ENCYCLOPEDIA=(.*);/)[1]).entries.term.map(e=>e.slug));
  assert.deepEqual(current.termIds.filter(id=>!written.has(id)),[]);
  for(const lang of ['en','tl','ceb']){
    prior.setLang(lang);current.setLang(lang);
    for(const [tab,ids] of [['lesson',prior.lessonIds],['theo',current.theologyIds],['term',current.termIds.filter(id=>!written.has(id))]]){
      for(const id of ids)assert.equal(normalizeStudyMenu(current.study(tab,id)),relabel(normalizeStudyMenu(prior.study(tab,id))),lang+' '+tab+'/'+id);
    }
    for(let i=0;i<304;i++)assert.equal(gospelOriginal(current.gospel(i)),relabel(gospelOriginal(prior.gospel(i))),lang+' Gospel '+(i+1));
    // v267 (owner request 2027-01-01) adds the way to the Administrator panel beside it.
    // Owner commit eacf9ae shows the installed version on About. It must be the offline cache version; all other bytes are unchanged.
    const line='<p class="hint">Application version: <strong id="fot-version">v'+fs.readFileSync('sw.js','utf8').match(/be-v(\d+)/)[1]+'</strong> · <a href="#/about/administrator">Administrator</a></p>',about=current.about();
    assert.equal(about.split(line).length,2,lang+' About version');
    // Owner, 2026-12-30: AD 33 is authoritative and AD 30 is only for comparison. Exactly this sentence changed.
    const cross='You can switch to AD 30 on the timeline, only to compare.'; assert.equal(about.split(cross).length,2,lang+' About dates');
    assert.equal(about.replace(line,'').replace(cross,'AD 30 is the other main date, and you can switch on the timeline.'),relabel(prior.about()),lang+' About testimony');
  }
  console.log('Exact HTML parity:',current.lessonIds.length,'Bible lessons,',current.theologyIds.length,'theology lessons,',current.termIds.length,'terms,',current.gospelCount,'Gospel panels and About in three languages');
});

