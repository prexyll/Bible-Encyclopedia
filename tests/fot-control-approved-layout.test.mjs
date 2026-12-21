import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../js/fot-control-center.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../css/presentation.css',import.meta.url),'utf8');
test('approved layout keeps schedule and Live above Content Library and selected content',()=>{
 assert.match(js,/top\.append\(scheduleBox,livePanel\)/);
 assert.match(js,/bottom\.append\(library,selection\)/);
 assert.match(js,/selection\.append\(selectionHeading,previewText,previewButton\)/);
 assert.match(js,/bottom\.append\(library,selection\)/);
 assert.match(css,/\.fot-operator-top,\.fot-operator-bottom\{display:grid/);
 assert.match(js,/const labels=\[\['bible','Bible'\],\['manual-hymn','Hymnal'\],\['lesson','Lessons'\],\['media','Media'\]\]/);
 assert.match(js,/liveWindow\.postMessage/);
});
