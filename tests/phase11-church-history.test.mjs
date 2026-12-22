import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Church History route, Study entry and offline scripts are connected',()=>{
  const study=read('js/study.js'), main=read('js/main.js'), core=read('js/core.js');
  const html=read('index.html'), sw=read('sw.js');
  assert.match(study,/\['church-history', 'Church History'\]/);
  assert.match(main,/'church-history': \(el,p\) => viewChurchHistory\(el,p\)/);
  assert.match(core,/churchHistory: \['data\/church-history.js', 'js\/church-history.js'\]/);
  assert.match(html,new RegExp(String.raw`<template id="later">[\s\S]*data\/church-history.js\?v=155[\s\S]*js\/church-history.js\?v=155`.replaceAll('v=155','v='+read('sw.js').match(/be-v(\d+)/)[1])));
  assert.equal((sw.match(/'church-history'/g)||[]).length,2);
});

test('Church History release data is generated and tracked, not merely local',()=>{
  const asset='data/church-history.js';
  assert.ok(existsSync(new URL('../'+asset,import.meta.url)),'Generate the browser asset from the reviewed SQLite v6 database');
  const tracked=execFileSync('git',['ls-files','--',asset],{encoding:'utf8'}).trim();
  assert.equal(tracked,asset,'Generated browser asset must be committed before publishing');
  const source=read(asset);
  assert.match(source,/^\/\* Generated from Phase 11 SQLite v6\. Do not edit\. \*\//);
  const payload=JSON.parse(source.split('const FOT_CHURCH_HISTORY = ')[1].trim().slice(0,-1));
  assert.equal(payload.eras.length,5);
  assert.equal(payload.events.length,12);
  assert.ok(payload.events.every(e=>e.sources.length && e.refs.length));
});

test('Church History preserves existing lesson links and visible selection feedback',()=>{
  const view=read('js/church-history.js');
  assert.match(view,/#\/study\/story\//);
  assert.match(view,/detail\.scrollIntoView/);
  assert.match(view,/detail\.focus/);
  assert.match(view,/aria-pressed/);
  assert.match(view,/church-search/);
  assert.match(view,/church-scale/);
});
