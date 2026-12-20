// Run with Playwright installed: node tests/browser.mjs
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch();
const errors = [];
try {
  await fs.mkdir('screenshots', { recursive: true });
  for (const [name, width, height] of [['desktop',1440,1000],['phone',390,844],['landscape',844,390]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: name !== 'desktop', hasTouch: name !== 'desktop' });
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
    await page.locator('#connection-tools summary').click();
    await page.locator('#connection-isolate').selectOption({ index: 1 });
    await page.waitForFunction(() => document.querySelectorAll('#chart .arc').length === 1);
    await page.locator('#connection-reset').click();
    await page.waitForFunction(() => document.querySelectorAll('#chart .arc').length > 1);
    await page.locator('#connection-tools summary').click();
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
