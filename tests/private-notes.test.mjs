import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('private Bible Notes are lazy, imported by the owner and never shipped', () => {
  assert.match(read('js/core.js'), /privateNotes: \['js\/private-notes\.js'\]/);
  assert.match(read('index.html').match(/<template id="later">([\s\S]*?)<\/template>/)[1], /js\/private-notes\.js/);
  assert.match(read('.gitignore'), /\*Private-Bible-Notes\*/);
  assert.doesNotMatch(read('js/private-notes.js'), /fetch\(|XMLHttpRequest|sendBeacon/);
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n');
  assert.deepEqual(files.filter(f => /private-bible-notes/i.test(f)), []);
  for (const f of files.filter(f => f.endsWith('.json') && fs.existsSync(new URL('../' + f, import.meta.url)))) assert.doesNotMatch(read(f).slice(0, 200), /fot-private-notes/, f);
});
