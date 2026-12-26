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
  'js/presentation.js': [
    [".test(location.hash)||/^#\\/study\\/(term|name)\\/./.test(location.hash);\n  const stop=", ".test(location.hash);\n  const stop="],
    ["    // Written glossary entries and profiles: their facts, lists, tables and words are part of the teaching.\n    const written=Boolean(page.querySelector('.enc-sec'));\n    const extra=written?',.enc-sec li,.enc-facts tr,.enc-sec .ltbl tbody tr,.enc-sec .word,[data-places] li':'';\n    const sections=[...container.querySelectorAll('h2,.lpt,.quote,.wcard,.mis,p.lead,p:not(.hint):not(.meta):not(.jl-event),.lvl > h2'+(graphics&&','+graphics)+extra)];\n    for(const el of sections){\n      if(written){\n        const box=el.closest('.enc-sec');\n        if(el.matches('p')&&el.querySelector(':scope > a.btn'))continue; // a button, not teaching\n        if(el.matches('.enc-cats')||(box&&!box.querySelector(':scope > p,:scope > ul,:scope > ol,:scope > .tblw,:scope > .word,:scope > .quote')))continue; // a row of links only\n        if(el.closest('.word')&&el!==el.closest('.word'))continue;\n        const cell=x=>{const basis=x.querySelector('.basis'),text=textOnly(x);return basis?text.slice(0,-textOnly(basis).length).trim()+' ('+textOnly(basis)+')':text;};\n        if(el.matches('h2')&&box){heading=cell(el);result.push(PresentationSlides.opening('section',heading,source()));continue;}\n        if(el.matches('.word')){emit(heading,[...el.querySelectorAll(':scope > b,:scope > span,:scope > a,:scope > p')].map(textOnly).join(' — '));continue;}\n        if(el.matches('tr')){const [name,...rest]=el.children;emit(heading,textOnly(name)+': '+rest.map(cell).join('. '));continue;}\n        if(el.matches('li')){emit(heading,textOnly(el));continue;}\n        if(el.matches('.enc-refs')){await scripture(el);continue;}\n      }\n", "    const sections=[...container.querySelectorAll('h2,.lpt,.quote,.wcard,.mis,p.lead,p:not(.hint):not(.meta):not(.jl-event),.lvl > h2'+(graphics&&','+graphics))];\n    for(const el of sections){\n"],
  ],
};

export function beforeV233(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v233 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
