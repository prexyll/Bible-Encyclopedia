import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base='a167aecc82943155b3c226380569873f5ce9cb19';
test('prophecy, all content, artwork and other application modules exactly match approved v87',()=>{
  const changed=execFileSync('git',['diff','--name-only',base,'--','js','db','data'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
  assert.deepEqual(changed.sort(),['js/bible.js','js/core.js','js/main.js','js/study.js','js/themes.js'].sort());
  for(const f of ['js/timeline.js','js/prophecy.js','js/scenes.js','js/art.js','tests/app.test.mjs','tests/data.test.mjs'])
    assert.equal(fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'),execFileSync('git',['show',base+':'+f],{encoding:'utf8'}).replaceAll('\r\n','\n'),f);
  assert.ok(!fs.existsSync('js/connections.js'));
  assert.ok(!/prophecy-group|origin-label|arc-hover|connection-categories|prophecy-popover/.test(fs.readFileSync('css/themes.css','utf8')));
});
