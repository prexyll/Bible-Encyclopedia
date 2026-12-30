// The end of the story, on wide screens: every picture checked where the reader sees it, in all five themes.
import assert from 'node:assert/strict';
import path from 'node:path';
import {output,frame} from './browser-support.mjs';
import {ORDER,PICTURES,SIZES,picture,era,bring,timelineTest} from './timeline-end-support.mjs';

const sizes = ['projector', 'desktop', 'tabletWide', 'tablet'];
await timelineTest('Timeline end of story pictures: ' + sizes.join(', ') + ' x 5 themes passed', async ({browser, server, errors}) => {
  for (const [name,[width,height]] of Object.entries(SIZES).filter(([n]) => sizes.includes(n))) for (const theme of ['classic','olive','navy','burgundy','white']) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100});
    await context.addInitScript(t => { if (location.protocol !== 'about:') localStorage.setItem('be-theme', t); }, theme);
    const page = await context.newPage(), where = name + ' ' + theme;
    page.on('pageerror', e => errors.push(where + ': ' + e.message));
    const open = async () => { await page.goto('about:blank'); await page.goto(server.url + '#/time'); await page.locator('#head .era').first().waitFor(); await frame(page); };
    await open();

    // One continuous strip in the right order, and nothing new above it.
    const strip = await page.evaluate(() => ({
      names: [...document.querySelectorAll('#head .era > title')].map(t => t.textContent).slice(-5),
      above: [...document.querySelector('#tlwrap').parentElement.children].map(e => e.id || e.className),
    }));
    assert.deepEqual(strip.names, ORDER, where);
    assert.ok(!strip.above.includes('endstrip'), where + ': no button row above the Timeline');

    await bring(page, 'ke:1');
    const at = await picture(page, era('ke:1')), before = await picture(page, era('ke:0')), after = await picture(page, era('rv:7'));
    assert.ok(at.shown && at.width > 40 && at.right <= at.headRight + 1, where + ': the rebellion picture is not in view ' + JSON.stringify(at));
    if (before.shown && after.shown) { assert.ok(Math.abs(before.right - at.left) < 2 && Math.abs(at.right - after.left) < 2, where + ': the pictures must stand side by side'); }
    assert.equal(at.label, 'Final Gog and Magog Rebellion — Revelation 20:8–9', where);
    assert.ok(at.inside, where + ': the label spills out of its picture ' + JSON.stringify(at));
    await page.screenshot({path:path.join(output, `timeline-end-${name}-${theme}.png`)});

    for (const [act, heading, verses] of PICTURES) {
      await open(); await bring(page, act);
      const p = await picture(page, era(act));
      await page.mouse.click((p.left + p.right) / 2, p.top + 20); await page.waitForTimeout(250);
      // On a busy computer the verse can need longer than that; without it the check below still fails.
      await page.waitForFunction(() => document.querySelector('#panel [data-verse]')?.textContent.length > 20, null, {timeout: 5000}).catch(() => {});
      const panel = await page.evaluate(() => { const n = document.querySelector('#panel'); return n.hidden ? null : {heading: n.querySelector('h2').textContent, ref: n.querySelector('a.ref').textContent, verse: n.querySelector('[data-verse]').textContent}; });
      assert.ok(panel, where + ': tapping ' + act + ' opened nothing');
      await page.waitForTimeout(500);
      const kept = await picture(page, era(act));
      assert.ok(kept.shown && kept.width >= p.width - 2, where + ': the panel cut off the tapped picture ' + act + ' ' + Math.round(kept.width) + ' of ' + Math.round(p.width));
      assert.equal(panel.heading, heading, where);
      assert.ok(panel.ref.endsWith(verses) && panel.verse.length > 20, where + ': no Scripture for ' + act + ' ' + JSON.stringify(panel));
    }
    await context.close();
  }
});
