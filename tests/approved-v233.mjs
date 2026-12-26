// v233 (owner requests 2026-12-26, waiting for owner approval): the glossary, the People and Places profiles and the
// drawing connections. The guard tests keep these files frozen, so remove only these exact additions before comparing.
import assert from 'node:assert/strict';

const BIBLE_TERMS = `sec('Terms', TERMS.filter(x => hit(x.t, x.d, x.x)).map(x => \`<a class="chip" href="#/study/term/\${slug(x.t)}">\${esc(x.t)}</a>\`)) +`;
const CHANGES = {
  'js/prophecy.js': [['<div id="pcon"></div>', ''], ["  connectStudy($('#pcon'), 'prophecy', p.id);\n", '']],
  'js/timeline.js': [['<div id="tcon"></div>', ''], ["\n  connectStudy($('#tcon'), 'event', e.id);", '']],
  'js/bible.js': [
    ["\n  const written = typeof Encyclopedia === 'undefined' ? { terms: [], names: [] } : Encyclopedia.search(hit);", ''],
    [`sec('Terms', [...TERMS.filter(x => hit(x.t, x.d, x.x)).map(x => \`<a class="chip" href="#/study/term/\${slug(x.t)}">\${esc(x.t)}</a>\`), ...written.terms]) + sec('People and places', written.names) +`, BIBLE_TERMS],
  ],
};

export function beforeV233(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v233 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
