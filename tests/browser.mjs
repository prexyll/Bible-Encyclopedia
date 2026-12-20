// Run with Playwright installed: node tests/browser.mjs
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch();
const errors = [];
try {
  await fs.mkdir('screenshots', { recursive: true });
  for (const [name, width, height] of [['desktop',1440,1000],['phone',390,844],['landscape',844,390]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', isMobile: name !== 'desktop', hasTouch: name !== 'desktop' });
    page.on('pageerror', e => errors.push(name + ': ' + (e.stack || e.message)));
    await page.goto('http://127.0.0.1:8765/#/time');
    await page.locator('#chart .arc').first().waitFor();
    for (const theme of ['classic','olive','navy','burgundy','white']) {
      await page.locator('#theme-toggle').click();
      await page.locator('[data-theme-choice="' + theme + '"]').click();
      if (await page.locator('html').getAttribute('data-theme') !== theme) throw Error('Theme did not change');
      await page.screenshot({ path: 'screenshots/' + name + '-' + theme + '.png' });
    }
    await page.reload();
    if (await page.locator('html').getAttribute('data-theme') !== 'white') throw Error('Theme was not restored');
    const arc = page.locator('#chart .arc').first();
    await arc.focus(); await page.keyboard.press('Enter');
    await page.locator('#pbody h3').filter({ hasText: 'Original prophecy' }).waitFor();
    await page.locator('#pbody [data-ed="KJV"]').first().waitFor();
    await page.screenshot({ path: 'screenshots/' + name + '-connection.png' });
    await page.locator('#pclose').click();
    const categories=page.locator('[data-connection-category]');
    if (await categories.count() !== 6) throw Error('Expected six categories');
    for (let i=0;i<6;i++) {
      const checkbox=categories.nth(i), category=await checkbox.getAttribute('data-connection-category');
      if (!await checkbox.isChecked()) throw Error('Category must default checked');
      await checkbox.uncheck();
      await page.waitForFunction(category => !document.querySelector('#chart .arc[data-category="'+category+'"]') && !document.querySelector('#chart .origin-label[data-category="'+category+'"]'),category);
      await checkbox.check();
      await page.waitForFunction(category => !!document.querySelector('#chart .arc[data-category="'+category+'"]'),category);
    }
    if (await page.locator('#connection-tools,#connection-query,#connection-isolate,#connection-count').count()) throw Error('Old filter panel remains');
    for (const theme of ['classic','olive','navy','burgundy','white']) {
      await page.locator('#theme-toggle').click(); await page.locator('[data-theme-choice="'+theme+'"]').click();
      await page.locator('#zi').click();
      const name=page.locator('#chart .origin-label').first();
      await name.evaluate(group => group.scrollIntoView({block:'center',behavior:'instant'}));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const metrics=await name.evaluate(group => {
        const text=group.querySelector('text'), id=group.dataset.act;
        const dot=[...document.querySelectorAll('#chart .arc')].find(a=>a.dataset.act===id)?.querySelector('circle.start');
        return dot ? {x:+text.getAttribute('x'),y:+text.getAttribute('y'),dotX:+dot.getAttribute('cx'),dotY:+dot.getAttribute('cy')} : null;
      });
      if (!metrics || Math.abs(metrics.y-metrics.dotY-4)>.01 || Math.abs(metrics.x-metrics.dotX)>275) throw Error('Origin label is detached from its dot');
      await name.evaluate(group => group.focus({preventScroll:true})); await page.keyboard.press('Enter');
      await page.locator('#pbody [data-ed="KJV"]').first().waitFor();
      await page.locator('#pclose').click();
      await page.locator('#zo').click();
    }
    for (const category of await categories.all()) await category.uncheck();
    await page.waitForFunction(()=>document.querySelectorAll('#chart .arc,#chart .origin-label').length===0);
    for (const category of await categories.all()) await category.check();
    await page.waitForFunction(()=>document.querySelectorAll('#chart .arc').length===50);
    await page.screenshot({path:'screenshots/'+name+'-origin-labels.png'});
    await page.goto('http://127.0.0.1:8765/#/study/theo/1');
    await page.locator('#back:not([hidden])').waitFor();
    const back = await page.locator('#back').boundingBox(), palette = await page.locator('#theme-toggle').boundingBox();
    if (back.x <= palette.x) throw Error('Back is not on the right');
    await page.screenshot({ path: 'screenshots/' + name + '-lesson-back.png' });
    await page.locator('#back').click();
    await page.locator('#chart').waitFor();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.goto('http://127.0.0.1:8765/#/bible/43/3');
    await page.locator('#text .vrow').first().waitFor();
    await page.locator('#text .vrow[data-ref]').first().click();
    await page.locator('#pbody').waitFor();
    if (await page.locator('[data-mark],[data-note],[data-savenote],a[href="#/notes"]').count()) throw Error('Personal controls remain');
    if (/bookmark|my notes/i.test(await page.locator('#pbody').innerText())) throw Error('Personal feature text remains');
    await page.locator('#pclose').click();
    await page.context().setOffline(true);
    await page.reload();
    await page.locator('#text .vrow').first().waitFor();
    await page.screenshot({ path: 'screenshots/' + name + '-offline-bible.png' });
    await page.context().setOffline(false);
    await page.close();
  }
  const preview = await browser.newPage({ viewport: { width: 1080, height: 750 } });
  const files = ['desktop-olive.png','phone-olive.png','desktop-classic.png','desktop-navy.png','desktop-burgundy.png','desktop-white.png'];
  const cards = await Promise.all(files.map(async file => '<figure style="margin:4px"><figcaption>' + file + '</figcaption><img style="width:350px;height:325px;object-fit:contain;object-position:top" src="data:image/png;base64,' + (await fs.readFile('screenshots/' + file)).toString('base64') + '"></figure>'));
  await preview.setContent('<body style="margin:0;background:#ddd;font:14px sans-serif;display:grid;grid-template-columns:repeat(3,360px)">' + cards.join('') + '</body>');
  await preview.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
  const jpg = await preview.screenshot({ type:'jpeg',quality:55,path:'screenshots/preview.jpg' });
  console.log('SCREENSHOT_PREVIEW:' + jpg.toString('base64'));
  await preview.close();
  if (errors.length) throw Error(errors.join('\n'));
} finally { await browser.close(); }
