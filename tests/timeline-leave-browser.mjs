// Leaving the Timeline while it is still moving, or while a delayed move is still to come (issue #11).
// Run:  node tests/timeline-leave-browser.mjs      (from file://; it leaves only once the chart is seen to move)
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async () => {
  const context = await browser.newContext({viewport: {width: 1440, height: 900}, offline: true, reducedMotion: 'no-preference'});
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  await page.goto(app + '#/time');
  await drawn(page);
  // Added after the app's own handler, so it reads the view just after the old page was cleared away.
  await page.evaluate(() => addEventListener('hashchange', () => { window.left = [TL.x, TL.k]; }));
  return {context, page};
};
const drawn = async page => { await page.locator('#chart .arc').first().waitFor({state: 'attached'}); await page.waitForTimeout(400); };
const view = page => page.evaluate(() => [TL.x, TL.k]);
const settled = async page => { let was; for (let now = await view(page); String(now) !== String(was); now = await view(page)) { was = now; await page.waitForTimeout(150); } return was; };
// Arms a watcher: at the first frame in which the chart has moved, do `then` in the page.
const whenMoving = (page, then) => page.evaluate(then => {
  const act = new Function(then);
  window.moved = false;
  // A swipe that did not glide leaves its watcher behind. It must not act in the middle of the next swipe.
  const mine = window.turn = (window.turn || 0) + 1;
  const arm = () => { const x = TL.x, k = TL.k; const watch = () => { if (window.turn !== mine) return; if (TL.x === x && TL.k === k) return requestAnimationFrame(watch); window.moved = true; act(); }; requestAnimationFrame(watch); };
  if (window.afterRelease) { window.afterRelease = false; document.querySelector('#stage').addEventListener('pointerup', arm, {once: true}); } else arm();
}, then);
const moved = page => page.waitForFunction(() => window.moved, null, {timeout: 5000});
// A quick swipe, so the chart glides on after the finger lifts. A busy machine can make a swipe too slow to glide: swipe again.
const flick = async (page, then) => {
  for (let go = 1; ; go++) {
    await page.evaluate(() => { window.afterRelease = true; });
    await whenMoving(page, then);
    const x = go % 2 ? [900, 500] : [500, 900];
    // The times of a real finger: a move every 16 ms. The test's own mouse is slower than the 60 ms that make a swipe a flick.
    const mouse = await page.context().newCDPSession(page), t = Date.now() / 1000;
    const send = (type, at, ms) => mouse.send('Input.dispatchMouseEvent', {type, x: at, y: 500, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, timestamp: t + ms / 1000});
    await page.mouse.move(x[0], 500); await send('mousePressed', x[0], 0);
    for (let n = 1; n <= 5; n++) await send('mouseMoved', x[0] + (x[1] - x[0]) * n / 5, n * 16);
    await send('mouseReleased', x[1], 90); await mouse.detach();
    try { await page.waitForFunction(() => window.moved, null, {timeout: 1500}); return; }
    catch (e) { if (go === 6) throw new Error('the chart never glided after a swipe'); }
  }
};
const back = async page => { await page.evaluate(() => { location.hash = '#/time'; }); await drawn(page); };
const noErrors = what => assert.deepEqual(errors, [], what);

try {
  // ---------- Every kind of movement, left half way ----------
  {
    const {context, page} = await open();
    const leave = "location.hash = '#/about';";
    for (const [name, move] of [
      ['a swipe that glides on', () => flick(page, leave)],
      ['the + button', async () => { await whenMoving(page, leave); await page.locator('#zi').click(); }],
      ['the − button', async () => { await whenMoving(page, leave); await page.locator('#zo').click(); }],
      ['Reset', async () => { await page.locator('#zi').click(); await page.locator('#zi').click(); await settled(page); await whenMoving(page, leave); await page.locator('#zr').click(); }],
      // Reset shows all of time, where there is nowhere to the right: zoom in first.
      ['the right arrow button', async () => { await page.locator('#zi').click(); await settled(page); await whenMoving(page, leave); await page.locator('#goR').click(); }],
      ['the left arrow key', async () => { await page.locator('#stage').focus(); await whenMoving(page, leave); await page.keyboard.press('ArrowLeft'); }],
    ]) {
      await move();
      await moved(page);
      await page.waitForFunction(() => !document.querySelector('#stage'));
      await page.waitForTimeout(500);
      noErrors(name);
      const left = await page.evaluate(() => window.left);
      assert.deepEqual(await view(page), left, name + ': the view moved again after the page was left');
      await back(page);
      assert.deepEqual(await view(page), left, name + ': the Timeline did not come back where it was left');
    }
    await context.close();
  }

  // ---------- Changing language while it moves keeps the place ----------
  {
    const {context, page} = await open();
    await page.locator('#zi').click(); await page.locator('#zi').click();
    await settled(page);
    // The Tagalog words arrive late, as on a slow connection: the chart must not glide on meanwhile.
    await page.evaluate(() => { const real = loadLaterFile; loadLaterFile = f => f === 'js/ui-words.js' ? new Promise(ok => setTimeout(ok, 900)).then(() => real(f)) : real(f); });
    await flick(page, "window.at = [TL.x, TL.k]; document.querySelector('#langs [data-lang=\"tl\"]').click();");
    await page.locator('#layb', {hasText: 'Hanay'}).waitFor({timeout: 5000});
    await page.waitForTimeout(600);
    noErrors('another language while moving');
    const at = await page.evaluate(() => window.at), now = await view(page);
    assert.ok(Math.abs(now[0] - at[0]) * at[1] < 60 && Math.abs(now[1] - at[1]) < 1e-9, `the view jumped from ${at} to ${now}`);
    await context.close();
  }

  // ---------- A step was just tapped: its delayed move must not run on the next page ----------
  {
    const {context, page} = await open();
    // Put the first future step at the right edge, so that opening its panel makes the chart move to show it.
    const atEdge = async () => {
      await page.evaluate(() => { location.hash = '#/about'; });
      await page.evaluate(() => { TL.k = (1440 - 92) / SPAN * 6; TL.x = toU(SEGS[STEP1][2]) - (1440 - 20 - 92) / TL.k; });
      await back(page);
    };
    const step = () => page.evaluate(() => STEPS[0].act);
    await atEdge();
    const before = await view(page);
    await page.locator(`#chart [data-act="${await step()}"]`).first().click({position: {x: 5, y: 5}, force: true});
    // The move begins 120 ms after the tap, later on a busy computer.
    await page.waitForFunction(at => TL.x !== at[0] || TL.k !== at[1], before, {timeout: 5000}).catch(() => {});
    assert.notDeepEqual(await settled(page), before, 'staying on the page, the chart moves to show the tapped step');
    await page.locator('#pclose').click();
    await atEdge();
    const act = await step();
    await page.evaluate(a => {
      document.querySelector(`#chart [data-act="${a}"]`).dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: 500, clientY: 500}));
      document.querySelector(`#chart [data-act="${a}"]`).dispatchEvent(new PointerEvent('pointerup', {bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: 500, clientY: 500}));
      location.hash = '#/about';
    }, act);
    await page.waitForTimeout(700);
    noErrors('leaving right after tapping a step');
    assert.deepEqual(await view(page), await page.evaluate(() => window.left), 'the delayed move ran after the page was left');
    await context.close();
  }

  // ---------- "Show on the timeline", then away at once: no panel on the next page ----------
  {
    const {context, page} = await open();
    await page.evaluate(() => { location.hash = '#/about'; });
    const about = () => page.waitForFunction(() => document.body.dataset.view === 'about' && location.hash === '#/about', null, {timeout: 20000}); // its files can still be loading
    await about();
    await page.evaluate(() => {
      TL.goto = 'ev:' + HISTORY[5].id;
      addEventListener('hashchange', () => { location.hash = '#/about'; }, {once: true}); // runs as soon as the Timeline is built
      location.hash = '#/time';
    });
    await page.waitForTimeout(100); await about();
    await page.waitForTimeout(700);
    noErrors('leaving right after arriving from a link');
    assert.equal(await page.locator('#panel').isVisible(), false, 'a Timeline panel opened on another page');
    // Staying, the same link still opens its panel.
    await page.evaluate(() => { TL.goto = 'ev:' + HISTORY[5].id; location.hash = '#/time'; });
    await page.locator('#panel').waitFor();
    noErrors('arriving from a link');
    await context.close();
  }

  // ---------- Quick visits on a slow computer ----------
  {
    const {context, page} = await open();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 6});
    for (let i = 0; i < 12; i++) {
      // Room to move right. The arrow appears with the first step of the zoom, half a second later on a slow computer: it must appear
      // (waitFor fails if it does not), and only then can it be pressed.
      if (i % 4 === 2 && await page.locator('#goR').isHidden()) { await page.locator('#zi').click({force: true}); await page.locator('#goR').waitFor({state: 'visible', timeout: 10000}); }
      await page.locator(['#zi', '#zo', '#goR', '#zr'][i % 4]).click({force: true});
      await page.waitForTimeout((i % 3) * 90);
      await page.evaluate(h => { location.hash = h; }, ['#/about', '#/study', '#/end', '#/calendar'][i % 4]);
      await page.evaluate(() => { location.hash = '#/time'; });
      await page.locator('#chart .arc').first().waitFor({state: 'attached'});
    }
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    await page.waitForTimeout(800);
    noErrors('quick visits');
    await context.close();
  }
} finally {
  await browser.close();
}
console.log('PASS timeline: leaving while moving raises no error and keeps the place; no delayed move or panel follows to another page');
