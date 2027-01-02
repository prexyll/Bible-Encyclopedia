import test from 'node:test';
import {beforeV189,eden,relabel,onlyRelabelled} from './approved-labels.mjs';
import {beforeV233} from './approved-v233.mjs';
import {beforeV234} from './approved-v234.mjs';
import {beforeV240Timeline} from './approved-v240-timeline.mjs';
import {beforeV241} from './approved-v241.mjs';
import {beforeV257} from './approved-v257.mjs';
import {beforeV259,V259_FILES} from './approved-v259.mjs';
import {beforeV260} from './approved-v260.mjs';
import {beforeV261} from './approved-v261.mjs';
import {beforeV263} from './approved-v263.mjs';
import {beforeV265} from './approved-v265.mjs';
import {beforeV266} from './approved-v266.mjs';
import {beforeV267,fromPanel} from './approved-v267.mjs';
import {beforeV264} from './approved-v264.mjs';
import {beforeV246} from './approved-v246.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const base='9a12a3e99fdaada99312a2bae87cc6dbe14b96f6';
test('v99 data, prophecy system, artwork, typography and palettes are preserved (lesson markup checked separately)',()=>{
  const changed=execFileSync('git',['diff','--name-only',base,'--','db','data'],{encoding:'utf8'}).trim().split('\n').filter(Boolean).sort();
  // v205 (waiting for owner approval): the New Believers course adds data/discipleship.js; tests/test_fot_discipleship.py pins its content.
  // v233 (waiting for owner approval): the glossary and profiles add generated data files; tests/test_fot_encyclopedia.py pins them.
  // v234 (waiting for owner approval): the Print Studio tracts; tests/test_fot_print.py pins them.
  // v257 (waiting for owner approval): the prophets and kings of the Timeline; tests/timeline-people.test.mjs pins them.
  // v267 (owner request 2027-01-01): the locked Cebuano hymnal; tests/test_fot_public_asset_guard.py checks that it holds no plain words.
  const listed=[...V259_FILES.filter(f=>f.startsWith('data/')),'data/fot-cebuano-locked.js','data/timeline-people.js','data/timeline-people.tl.js','data/timeline-people.ceb.js','data/topic-lessons.tl.js','data/tribes.js','data/tribulation.js','data/topic-lessons.ceb.js','data/print-tracts.js','data/print-sets.js','data/encyclopedia-index.js','data/encyclopedia-terms.js','data/encyclopedia-people.js','data/encyclopedia-places.js','data/teaching-library.js','data/topic-lessons.js','data/related-studies.js','data/jesus-lessons.js','data/discipleship.js','data/gospel-chronology.js','data/atlas-hills.js','data/atlas-holy.js','data/map-study.js','data/map-wild.js','data/atlas.js','data/places.js','data/visuals.js','db/visuals.txt','data/curriculum-lessons.js','db/curriculum.txt','data/fot-daniel-lesson.js','data/fot-gospel-five-things.js','data/fot-gospel-roads.js','data/fot-gospel-three-standards.js','data/comparative-studies.js','data/church-history.js','data/historical-studies.js','data/bible-history-lessons.js','data/bc-ad-lessons.js','data/calendar-lessons.js','data/fot-english-hymns.js','data/reading-plan.js','data/gospel-harmony.js','data/lessons.js','data/passage-notes.js','data/survey.js','db/lessons.txt','db/passage-notes.json'];
  assert.deepEqual(changed.filter(f=>!fromPanel(f)&&(listed.includes(f)||!onlyRelabelled(base,f,(file,source)=>beforeV246(file,beforeV259(file,beforeV260(file,beforeV261(file,beforeV263(file,beforeV264(file,beforeV265(file,beforeV266(file,beforeV267(file,source)))))))))))),listed.sort());
  // The owner-authorized theology refactor is tested against exact v128 output for all lessons in lesson-renderer-parity.test.mjs.
  // The only authorized Prophecy change is its chart navigation row; preserve all other code exactly.
  const current=f=>{
    let source=fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
    source=eden(f,beforeV189(f,beforeV233(f,beforeV234(f,beforeV240Timeline(f,beforeV241(f,beforeV257(f,beforeV259(f,beforeV260(f,beforeV261(f,beforeV263(f,beforeV264(f,beforeV265(f,beforeV266(f,beforeV267(f,source)))))))))))))));
    // Owner request 2026-12-22: the line colours are theme variables. Put the original values back; all other code must match.
    if(f==='js/timeline.js'){
      const original={messiah:'#f4dd94',nations:'#e88a35',daniel:'#7fb3d0',church:'#b6cf86',revelation:'#e08a7c',end:'#c9a4dc',given:'#f6efdb',lesson:'#8c9672',hole:'#232a1a'};
      assert.equal(source.match(/var\(--pr-/g).length,15);
      let code=source.replace(/var\(--pr-(\w+)\)/g,(_,name)=>original[name]);
      // Owner request 2026-12-22: a handled tap must not also click the panel that opens under the finger. Remove only these exact lines.
      for(const [added,before] of [[', tapped = false;\n',';\n'],["    tapped = e.pointerType === 'touch';\n",''],["  // The tap is done. Without this the browser also sends a click, and it lands on the panel that just opened under the finger.\n  stage.addEventListener('touchend', e => { if (tapped && e.cancelable) e.preventDefault(); tapped = false; });\n",'']]){assert.equal(code.split(added).length,2,added);code=code.replace(added,()=>before);}
      // Owner request 2026-12-28: Prophecy sits beside Bible story in the Timeline toolbar. Remove only that button.
      code=code.replace('<a class="btn" href="#/prophecy">${t(\'prophecy\')}</a>','');
      return code;
    }
    if(f!=='js/prophecy.js')return source;
    const nav='<h1>${t(\'prophecy\')}</h1>\n    <nav class="section-panel prophecy-tools" aria-label="${esc(t(\'endtimes\'))}">${LessonView.linkRow({href:\'#/end\',label:t(\'endtimes\'),description:\'View the complete prophetic timeline\'})}</nav>';
    assert.ok(source.includes(nav));
    // Owner commit 3c8468d: the Daniel 9 drawing links to its calculator.
    const weeks=String.raw`${"$"}{p.id === 'weeks' ? '<p><a class="btn main" href="#/calendar-tools/daniel">Open Seventy Weeks calculator and timeline</a></p>' : ''}`;
    assert.equal(source.split(weeks).length,2);
    return source.replace(weeks,'').replace(nav,'<div class="headrow"><h1>${t(\'prophecy\')}</h1><a class="btn main" href="#/end">${t(\'endtimes\')}</a></div>');
  };
  for(const f of ['js/timeline.js','js/prophecy.js','js/art.js','js/scenes.js','css/themes.css'])
    assert.equal(current(f),relabel(execFileSync('git',['show',base+':'+f],{encoding:'utf8'}).replaceAll('\r\n','\n')),f);
});
test('permanent plan retains every phase and detailed future requirements without implementing their content',()=>{
  const plan=fs.readFileSync('PLAN.md','utf8');for(let n=1;n<=14;n++)assert.ok(plan.includes('Phase '+n+':'),'Phase '+n);
  for(const required of ['annual calendar boundary rule','50 entries per page','Ferdinand Magellan as a Jesuit','Isaac Nathan ben Kalonymus','Return to the exact slide'])assert.ok(plan.includes(required),required);
});

test('desktop-only scope supersedes mobile presentation layouts',()=>{
  const plan=fs.readFileSync('PLAN.md','utf8');assert.ok(plan.includes('Latest owner scope — desktop teaching only'));
  const css=fs.readFileSync('css/teaching.css','utf8');assert.ok(!css.includes('@media(max-width:700px)'));
});

test('desktop eligibility blocks phones/tablets while allowing mouse/trackpad laptops',()=>{
  const prefix=fs.readFileSync('js/teaching-reader.js','utf8').split('const TeachingReader')[0];
  const eligible=(navigator,fine)=>new Function('navigator','matchMedia',prefix+';return teachingDesktopAvailable();')(navigator,()=>({matches:fine}));
  assert.equal(eligible({userAgent:'Windows NT Chrome',platform:'Win32',maxTouchPoints:0},true),true);
  assert.equal(eligible({userAgent:'Windows NT Chrome',platform:'Win32',maxTouchPoints:5},true),true);
  assert.equal(eligible({userAgent:'Android Chrome',platform:'Linux',maxTouchPoints:5},true),false);
  assert.equal(eligible({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5},true),false);
  assert.equal(eligible({userAgent:'Windows NT Chrome',platform:'Win32',maxTouchPoints:1},false),false);
});
