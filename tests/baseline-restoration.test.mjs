import {execFileSync} from 'node:child_process';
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
const base='a167aecc82943155b3c226380569873f5ce9cb19';
test('prophecy, all content, artwork and other application modules exactly match approved v87',()=>{
  const changed=[...new Set(['diff','untracked'].flatMap(kind=>execFileSync('git',kind==='diff'?['diff','--name-only',base,'--','js','db','data']:['ls-files','--others','--exclude-standard','--','js','db','data'],{encoding:'utf8'}).trim().split('\n').filter(Boolean)))];
  // Approved later increments are listed explicitly; Phase 7 adds dictionary assets; Phase 8 adds isolated calendar lesson and calculator modules.
  // v141-v167 add the Daniel 9, Gospel Sharing and comparative study files listed first.
  // v257 (waiting for owner approval): the prophets and kings of the Timeline; tests/timeline-people.test.mjs pins them.
  const listed=[...V259_FILES,'js/phone-show.js','js/reading-progress.js','js/reading-schedule.js','js/drawing-art.js','js/drawing-pics.js','data/timeline-people.js','data/timeline-people.tl.js','data/timeline-people.ceb.js','data/topic-lessons.tl.js','data/topic-lessons.ceb.js','js/timeline-people.js','data/related-studies.js','data/jesus-lessons.js','js/jesus-lessons.js','data/fot-daniel-lesson.js','data/fot-gospel-five-things.js','data/fot-gospel-roads.js','data/fot-gospel-three-standards.js','data/comparative-studies.js','js/comparative-studies.js','js/bible-notes.js','data/church-history.js','data/historical-studies.js','js/church-history.js','data/bible-history-lessons.js','js/bible-history-lessons.js','data/bc-ad-lessons.js','js/bc-ad-lessons.js','data/calendar-lessons.js','js/calendar-lessons.js','js/calendar-tools.js','js/words.js','js/word-verses.js','js/timeline-words.tl.js','js/timeline-words.ceb.js','data/tribes.js','js/tribes.js','js/timeline.js','js/generated/dictionary-index.js','js/fot-hymn-editor.js','js/bible.js','js/core.js','js/main.js','js/study.js','js/prophecy.js','js/lesson-view.js','js/theology.js','js/themes.js','js/teaching.js','js/teaching-reader.js','js/map.js','data/reading-plan.js','js/reading-calendar.js','js/reading-calendar-view.js','data/gospel-harmony.js','js/gospel-harmony.js','js/presentation.js','js/fot-media.js','js/fot-media-player.js','js/fot-media-catalog.js','js/fot-hymnal.js','js/fot-hymnal-view.js','js/fot-hymnal-app.js','js/fot-hymn-crypto.js','js/fot-hymn-slides.js','js/fot-private-hymn-slides.js','js/fot-service-schedule.js','js/fot-control-center.js','data/fot-english-hymns.js',
  // v177 (owner request 2026-12-22): shared slide, translation, content, hymn-lock and service modules.
  'js/fot-slides.js','js/fot-translate.js','js/fot-content.js','js/fot-hymn-vault.js','js/fot-show.js','js/fot-bible-search.js','data/lessons.js','data/passage-notes.js','data/survey.js','db/lessons.txt','db/passage-notes.json',
  // Owner request 2026-12-22: source links became plain text.
  'js/survey.js','js/trail.js',
  // v200 (owner request 2026-12-23): Word and Excel slides for Presentation, loaded only on use.
  'js/fot-office.js', 'js/fot-hymn-sheet.js',
  // v241 (owner request 2026-12-27, waiting for owner approval): the welcome screen and the Timeline legend, loaded only on use.
  'js/guide.js',
  // v242 (owner approval 2026-12-27): the front page, loaded apart from the first page.
  'js/home.js',
  // v243 (owner request 2026-12-27, waiting for owner approval): the Teach and More pages and the section page button.
  'js/menus.js',
  // v241: Tagalog and Cebuano interface words, loaded only for those languages.
  'js/ui-words.js',
  // Lessons 103-129 load after the first page, with related links, the tabernacle drawing and the Satan timeline.
  'db/curriculum.txt','data/curriculum-lessons.js','js/curriculum.js',
  // v191 (owner request 2026-12-22): teaching drawings, and diagrams on slides.
  'js/lesson-figures.js','js/visuals.js','js/visual-art.js','data/visuals.js','db/visuals.txt',
  // v191 map fixes: clearer labels, two certainty ratings, and the missing stops in Paul's journeys.
  'data/places.js',
  // v191 atlas map: drawn coastlines, rivers and heights.
  'data/atlas.js','data/atlas-hills.js','data/atlas-holy.js','data/map-study.js','data/map-wild.js','js/atlas.js',
  // v205 (owner request 2026-12-24, waiting for owner approval): the New Believers discipleship course, loaded only on use.
  'data/discipleship.js','js/discipleship.js',
  // Owner request 2026-12-22: the Eden drawing no longer shows an apple-red fruit.
  'js/scenes.js',
  // v204 (owner approval 2026-12-24): Gospel chronology reading order and groups.
  'data/gospel-chronology.js',
  // v207 (owner request 2026-12-24, waiting for owner approval): the Presentation Teaching Library.
  'js/fot-library.js','js/fot-library-art.js','js/fot-library-view.js','data/teaching-library.js',
  // v220 (waiting for owner approval): the lesson on Biblical prayer, exported from the master.
  'data/topic-lessons.js','js/topic-lessons.js',
  // v212 (owner request 2026-12-25, waiting for owner approval): Bible Survey says "Writer"; its Bisaya word changes.
  'js/ceb.js',
  // v221 (owner request: offline operation, waiting for owner approval): the offline download, loaded after the first page.
  'js/offline.js',
  // v233 (waiting for owner approval): the glossary and profiles add generated data files; tests/test_fot_encyclopedia.py pins them.
  'data/encyclopedia-index.js','data/encyclopedia-terms.js','data/encyclopedia-people.js','data/encyclopedia-places.js','js/encyclopedia.js',
  // v234 (waiting for owner approval): the Print Studio, loaded only on use; tests/test_fot_print.py pins its data file.
  'data/print-tracts.js','js/print-art.js','js/print-qr.js','js/print-layout.js','js/print-studio.js','js/print-home.js',
  // v260 (waiting for owner approval): the other five parts of the Print Studio; tests/test_fot_print_sets.py pins the data file.
  'data/print-sets.js',...['base','pages','docs','handouts','booklets','cards','charts','custom'].map(n=>`js/print-${n}.js`),
  // v264 (approved by the owner, 2027-01-01): the Tribulation chart and the sources that say its order; tests/test_fot_tribulation.py pins them.
  'data/tribulation.js','js/tribulation.js','db/prophecies.txt','db/theology.txt',
  // v267 (owner request 2027-01-01): My Songs, the activation of one installation and the locked Cebuano hymnal, loaded only on use.
  'js/fot-my-songs.js','js/fot-activation.js','data/fot-cebuano-locked.js',
  // v267 (owner request 2027-01-01, security): the script of the projector page, moved out of fot-live.html so that no page holds a script.
  'js/fot-live.js'];
  // Files whose only change is the approved doctrinal label are accepted as unchanged.
  changed.splice(0,changed.length,...changed.filter(f=>!fromPanel(f)&&(listed.includes(f)||!onlyRelabelled(base,f,(file,source)=>beforeV246(file,beforeV241(file,beforeV259(file,beforeV260(file,beforeV261(file,beforeV263(file,beforeV264(file,beforeV265(file,beforeV266(file,beforeV267(file,source))))))))))))));
  assert.deepEqual(changed.sort(),listed.sort());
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
  for(const f of ['js/timeline.js','js/prophecy.js','js/scenes.js','js/art.js','tests/app.test.mjs','tests/data.test.mjs'])
    assert.equal(current(f),relabel(execFileSync('git',['show',base+':'+f],{encoding:'utf8'}).replaceAll('\r\n','\n')),f);
  assert.ok(!fs.existsSync('js/connections.js'));
  assert.ok(!/prophecy-group|origin-label|arc-hover|connection-categories|prophecy-popover/.test(fs.readFileSync('css/themes.css','utf8')));
});
