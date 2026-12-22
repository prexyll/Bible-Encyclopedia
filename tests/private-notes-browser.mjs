// Imports an invented notes file (never the owner's text) offline from file:// on desktop and both phone orientations.
// PRIVATE_NOTES=/path/file.json also checks the owner's local file; its content is never printed or stored.
import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=pathToFileURL((process.env.APP_ROOT||process.cwd())+'/index.html').href,out=process.env.NOTES_SCREENSHOTS;
const fixture={format:'fot-private-notes',version:1,title:'Bible Notes',topics:[{t:'Example topic',n:1}],pages:[
  {n:1,lines:[[0,2,'Example topic'],[1,0,'An invented line about John 3:16'],[2,1,'<img src=x onerror=alert(1)>']],review:'Accepted: An invented point. Rejected: Another point. Uncertain: A third point.'},
  {n:2,lines:[[0,0,'A second invented page']]}]};
const real=process.env.PRIVATE_NOTES,browser=await chromium.launch(launchOptions),results=[];
try{for(const [name,width,height] of [['desktop',1440,1000],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:name!=='desktop',hasTouch:name!=='desktop',offline:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(base+'#/study');await page.locator('#view a[href="#/study/notes"]').click();await page.locator('#pn-file').waitFor({state:'attached'});
  await page.locator('#pn-file').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"format":"other"}')});await page.getByText('This is not a private Bible Notes file.').waitFor();
  await page.locator('#pn-file').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await page.locator('#pn-q').waitFor();
  await page.locator('#pn-q').fill('invented');await page.getByText('2 pages found').waitFor();
  await page.goto(base+'#/study/notes/1');await page.locator('.pn-text').waitFor();
  assert.equal(await page.locator('.pn-text img').count(),0,'text is never run as HTML');assert.equal(await page.locator('.pn-text a').count(),1);assert.equal(await page.locator('.viewbox p').count(),3);
  await page.reload();await page.locator('.pn-text').waitFor(); // saved in this browser
  await page.getByRole('link',{name:'Page 2 →'}).click();await page.getByText('A second invented page').waitFor();await page.getByText('This page has not been reviewed yet.').waitFor();
  await page.goto(base+'#/study/notes');await page.locator('#pn-remove').click();await page.locator('#pn-file').waitFor({state:'attached'});
  let pages=2;
  if(real){
    await page.locator('#pn-file').setInputFiles(real);await page.locator('#pn-q').waitFor({timeout:60000});
    if(out)await page.screenshot({path:`${out}/${name}-index.png`});
    pages=await page.evaluate(()=>+document.querySelector('#pn-n').max);
    for(const n of [1,44,60,188,295,323,500,789]){await page.goto(base+'#/study/notes/'+n);await page.waitForFunction(n=>document.querySelector('#view h1')?.textContent.endsWith('page '+n),n);
      const wide=await page.evaluate(()=>{const v=document.querySelector('#view');return v.scrollWidth-v.clientWidth;});assert.ok(wide<=1,`page ${n} is ${wide}px too wide on ${name}`);
      if(out&&n===60)await page.screenshot({path:`${out}/${name}-page.png`,fullPage:false});
      if(out&&n===188){await page.locator('.pn-image').scrollIntoViewIfNeeded();await page.waitForTimeout(200);await page.screenshot({path:`${out}/${name}-image.png`});}}
  }
  assert.deepEqual(errors,[]);results.push({name,pages});await context.close();
}}finally{await browser.close();}
console.log(JSON.stringify(results));
