import assert from 'node:assert/strict';
import {chromium,fileURL,root,launchOptions,output} from './browser-support.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
const browser=await chromium.launch({headless:true,...launchOptions});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
  await page.goto(fileURL(root)+'#/calendar');
  await page.locator('a[href="#/calendar-tools"]').click();
  await page.locator('.calendar-tools').waitFor();
  const f=page.locator('#ct-date');
  await f.locator('[name=y]').fill('1582');
  await f.locator('[name=m]').selectOption('10');
  await f.locator('[name=d]').fill('4');
  await f.locator('[name=calendar]').selectOption('julian');
  await f.locator('[name=y]').fill('1582');
  await f.locator('[name=m]').selectOption('10');
  await f.locator('[name=d]').fill('4');
  assert.match(await page.locator('#ct-date-result').innerText(),/14 October AD 1582/);
  await page.locator('a[href="#/calendar-tools/hours"]').click();await page.waitForFunction(()=>location.hash==='#/calendar-tools/hours'&&document.querySelector('.calendar-tools'));await page.waitForTimeout(150);
  assert.equal(await page.locator('#ct-hours-result tbody tr').count(),16);
  assert.match(await page.locator('#ct-hours-result .big').innerText(),/3:00 PM/);
  await page.locator('#ct-hours [name=hour]').selectOption('3');
  assert.match(await page.locator('#ct-hours-result .big').innerText(),/9:00 AM/);
  await page.locator('#ct-hours [name=hour]').selectOption('9');
  await fs.mkdir(output,{recursive:true});await page.screenshot({path:path.join(output,'phase8b-hours-desktop.png')});
  await page.locator('#ct-hours [name=scheme]').selectOption('3');
  assert.equal(await page.locator('#ct-hours-result tbody tr').count(),15);
  await page.locator('a[href="#/calendar-tools/era"]').click();await page.waitForFunction(()=>location.hash==='#/calendar-tools/era'&&document.querySelector('.calendar-tools'));await page.waitForTimeout(150);
  assert.match(await page.locator('#ct-span-result').innerText(),/476/);
  await page.locator('a[href="#/calendar-tools/duration"]').click();await page.waitForFunction(()=>location.hash==='#/calendar-tools/duration'&&document.querySelector('.calendar-tools'));await page.waitForTimeout(150);
  assert.match(await page.locator('#ct-duration-result').innerText(),/3\.5/);
  await page.locator('a[href="#/calendar-tools/feasts"]').click();await page.waitForFunction(()=>location.hash==='#/calendar-tools/feasts'&&document.querySelector('.calendar-tools'));await page.waitForTimeout(150);
  assert.equal(await page.locator('#ct-feasts-result tbody tr').count(),9);
  await page.goto(fileURL(root)+'#/calendar-lessons/14');
  await page.locator('a[href="#/calendar-tools/hours"]').click();await page.waitForFunction(()=>location.hash==='#/calendar-tools/hours'&&document.querySelector('.calendar-tools'));await page.waitForTimeout(150);
  for(const viewport of [{width:390,height:844},{width:844,height:390}]){
    await page.setViewportSize(viewport);
    assert.ok(await page.locator('.calendar-tools').isVisible());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.screenshot({path:path.join(output,'phase8b-hours-'+viewport.width+'.png')});
  }
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('Phase 8B actual menu, calculators, lesson shortcut and responsive file:// checks passed.');
}finally{await browser.close();}
