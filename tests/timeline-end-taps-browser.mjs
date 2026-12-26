// The end of the story: a tap under each future part, and on each bar or chip, opens its own panel, in every size.
import assert from 'node:assert/strict';
import {SIZES,ACTS,titles,heading,openTime,tapUnder,tapRow,timelineTest} from './timeline-end-support.mjs';

await timelineTest('Timeline end of story taps: ' + Object.keys(SIZES).length + ' sizes passed', async ({browser, server, errors}) => {
  // A tap on empty space under a future part opens that part's panel, to the last pixel of the line.
  const PARTS = [['Rapture', 0], ['Tribulation', 1], ['Armageddon', 2], ['Millennium', 3], ['Eternity', 4]];
  for (const [name,[width,height]] of Object.entries(SIZES)) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100});
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(name + ': ' + e.message));
    for (const [part, i] of PARTS) for (const edge of part === 'Eternity' ? [false, true] : [false]) {
      const where = name + ' under ' + part + (edge ? ', last pixel' : '');
      await openTime(page, server.url);
      await tapUnder(page, i, edge, where);
      assert.equal(await heading(page), await page.evaluate(i => ENDS[i].t, i), where);
    }
    // A tap on a bar or chip in the rows opens its own panel.
    for (const act of ['end:0', 'end:1', 'end:2', 'end:3', 'end:4', 'ke:0', 'ke:1', 'rv:7']) {
      await openTime(page, server.url);
      await tapRow(page, act, name + ' row ' + act);
      assert.equal(await heading(page), (await titles(page))[ACTS.indexOf(act)], name + ' row ' + act);
    }
    await context.close();
  }
});
