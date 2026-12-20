import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('file://'+path.join(root,'index.html')+'#/reading/2026-01-01');
 await page.locator('.reading-calendar').waitFor();
 assert.match(await page.locator('h2').first().innerText(),/Week 1/);
 assert.match(await page.locator('.reading-assignment').innerText(),/Job 1–2/);
 await page.locator('#reading-open').click();
 await page.locator('.reading-chapter').first().waitFor();
 assert.equal(await page.locator('.reading-chapter').count(),2);
 assert.equal(await page.locator('.reading-chapter .vs').count(),35,'Job 1 (22 verses) and Job 2 (13 verses) must load completely');
 await page.locator('#reading-all-weeks').click();
 assert.equal(await page.locator('.reading-week-list section').count(),52);
 await page.locator('#reading-next').click();
 await page.waitForURL('**/#/reading/2026-01-02');
 await page.locator('.reading-assignment').filter({hasText:'Isaiah 1–6'}).waitFor();
 assert.match(await page.locator('.reading-assignment').innerText(),/Isaiah 1–6/);
 await page.goto('file://'+path.join(root,'index.html')+'#/calendar');
 await page.locator('a[href="#/reading"]').first().waitFor();
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('Phase 6 calendar browser verification passed');
}finally{await browser.close();}
