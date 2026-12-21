import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base='a167aecc82943155b3c226380569873f5ce9cb19';
test('prophecy, all content, artwork and other application modules exactly match approved v87',()=>{
  const changed=[...new Set(['diff','untracked'].flatMap(kind=>execFileSync('git',kind==='diff'?['diff','--name-only',base,'--','js','db','data']:['ls-files','--others','--exclude-standard','--','js','db','data'],{encoding:'utf8'}).trim().split('\n').filter(Boolean)))];
  // Approved later increments are listed explicitly; Phase 7 adds dictionary assets; Phase 8 adds isolated calendar lesson and calculator modules.
  assert.deepEqual(changed.sort(),['data/bible-history-lessons.js','js/bible-history-lessons.js','data/bc-ad-lessons.js','js/bc-ad-lessons.js','data/calendar-lessons.js','js/calendar-lessons.js','js/calendar-tools.js','js/words.js','js/generated/dictionary-index.js','js/fot-hymn-editor.js','js/bible.js','js/core.js','js/main.js','js/study.js','js/lesson-view.js','js/theology.js','js/themes.js','js/teaching.js','js/teaching-reader.js','js/map.js','data/reading-plan.js','js/reading-calendar.js','js/reading-calendar-view.js','data/gospel-harmony.js','js/gospel-harmony.js','js/presentation.js','js/fot-media.js','js/fot-media-player.js','js/fot-media-catalog.js','js/fot-hymnal.js','js/fot-hymnal-view.js','js/fot-hymnal-app.js','js/fot-hymn-crypto.js','js/fot-hymn-slides.js','js/fot-private-hymn-slides.js','js/fot-service-schedule.js','js/fot-control-center.js','data/fot-english-hymns.js','data/lessons.js','data/passage-notes.js','data/survey.js','db/lessons.txt','db/passage-notes.json'].sort());
  for(const f of ['js/timeline.js','js/prophecy.js','js/scenes.js','js/art.js','tests/app.test.mjs','tests/data.test.mjs'])
    assert.equal(fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'),execFileSync('git',['show',base+':'+f],{encoding:'utf8'}).replaceAll('\r\n','\n'),f);
  assert.ok(!fs.existsSync('js/connections.js'));
  assert.ok(!/prophecy-group|origin-label|arc-hover|connection-categories|prophecy-popover/.test(fs.readFileSync('css/themes.css','utf8')));
});
