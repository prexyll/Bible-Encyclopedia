import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=process.env.APP_ROOT||process.cwd(),output=process.env.HISTORY_SCREENSHOTS||process.cwd()+'/work/history-screens';await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch(launchOptions);const results=[];
try{for(const [name,width,height,mobile] of [['desktop',1440,1000,false],['portrait',390,844,true],['landscape',844,390,true]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const modules=JSON.parse(process.env.HISTORY_MODULES||'[[11,"church-history",22]]');
 for(const [module,route,count] of modules){
 await page.goto(pathToFileURL(root+'/index.html').href+'#/'+route);await page.locator('#church-search').waitFor();assert.equal(await page.locator('.church-marker').count(),count);
 await page.locator('#church-category').selectOption({index:1});assert.ok(await page.locator('.church-marker').count()>0);await page.locator('#church-category').selectOption('');
 await page.locator('#church-sort').selectOption('alpha');const labels=await page.locator('#church-results .rowb b').allTextContents();assert.ok(labels.length);
 await page.locator('#church-sort').selectOption('date');
 await page.locator('#church-scale').selectOption('100');assert.ok(await page.locator('.church-marker').count()>0,'Century view must focus an event in this collection');await page.locator('#church-scale').selectOption('all');
 if(count>12){await page.locator('#history-page-next').click();assert.equal(await page.locator('#history-page-prev').isEnabled(),true);await page.locator('#history-page-prev').click();}
 await page.locator('.church-marker').first().focus();await page.keyboard.press('Enter');await page.locator('#church-detail .btn').last().waitFor();
 await page.screenshot({path:output+'/'+module+'-'+name+'-timeline.png',fullPage:true});
 const ids=await page.evaluate(module=>FOT_HISTORICAL_STUDIES.filter(x=>x.module===module).map(x=>x.id),module);
 for(const id of ids){await page.goto(pathToFileURL(root+'/index.html').href+'#/'+route+'/'+id);await page.locator('.lpt').first().waitFor();assert.equal(await page.locator('.lpt').count(),3);assert.ok(await page.locator('[data-verse]').count()>0);}
 await page.getByRole('link',{name:'Explore historical map'}).click();await page.locator('#msvg .mdot').first().waitFor();const before=await page.locator('#mbase').getAttribute('transform');await page.locator('#mi').click();await page.waitForTimeout(350);assert.notEqual(await page.locator('#mbase').getAttribute('transform'),before);assert.ok(page.url().includes('/map'));
 await page.screenshot({path:output+'/'+module+'-'+name+'-map.png',fullPage:true});
 results.push({name,module,lessons:count,offline:true,map:true,filters:true,pagination:count>12,pageErrors:[...errors]});assert.deepEqual(errors,[]);
 }
 await context.close();
}}finally{await browser.close();}
await fs.writeFile(output+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
