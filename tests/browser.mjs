// Run with Playwright installed: node tests/browser.mjs
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch();
const errors = [];
try {
  await fs.mkdir('screenshots', { recursive: true });
  for (const [name, width, height] of [['desktop',1440,1000],['phone',390,844],['landscape',844,390]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: name !== 'desktop', hasTouch: name !== 'desktop' });
    page.on('pageerror', e => errors.push(name + ': ' + e.message));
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
    await page.close();
  }
  if (errors.length) throw Error(errors.join('\n'));
} finally { await browser.close(); }
