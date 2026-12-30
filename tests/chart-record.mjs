// The Timeline chart as it was approved, recorded: every prophecy line with its two ends, every name, row and band.
// Until v258 the chart was compared live with v236. In v259 the owner asked for other years, ends and lines (2026-12-30),
// so the chart has its own record, and everything else on the page is still compared live with v236.
//   RECORD_CHART=1 node tests/browser.mjs        writes the record again. Only after the owner has seen the new chart.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { root } from './browser-support.mjs';

// Today is a mark on the chart that moves with the calendar. The record was made in 2026.
export const yearOfRecord = context => context.addInitScript(() => { Date.prototype.getFullYear = () => 2026; });
const round = s => s.replace(/-?\d+\.\d+/g, n => String(Math.round(+n * 10) / 10));
const hash = o => crypto.createHash('sha256').update(round(JSON.stringify(o))).digest('hex').slice(0, 20);
// "pr:virgin 312→640" : what a reader of the record can check by eye.
const line = markup => { const d = markup.match(/ id="ap-[^"]+" d="M([-\d.]+),[-\d.]+ C.* ([-\d.]+),[-\d.]+"/); return `${markup.match(/data-act="([^"]+)"/)[1]} ${d ? `${Math.round(+d[1])}→${Math.round(+d[2])}` : ''}`; };

export function chartRecord(name) {
  const file = path.join(root, 'tests', 'chart-v259', name + '.json'), making = !!process.env.RECORD_CHART, all = making ? {} : JSON.parse(fs.readFileSync(file, 'utf8'));
  let used = 0;
  return {
    check(state, chart) {
      const now = { lines: chart.arcs.filter(a => a.startsWith('<g')).map(line), all: hash(chart) }; used++;
      if (making) { assert.ok(!all[state], 'recorded twice: ' + state); all[state] = now; return; }
      assert.ok(all[state], 'not in the record: ' + state);
      assert.deepEqual(now.lines, all[state].lines, `${name}, ${state}: the prophecy lines or their ends changed`);
      assert.equal(now.all, all[state].all, `${name}, ${state}: the chart changed`);
    },
    done() { if (making) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(all, null, 1) + '\n'); console.log('RECORDED ' + name); } else assert.equal(used, Object.keys(all).length, name + ': a recorded state was not checked'); },
  };
}
