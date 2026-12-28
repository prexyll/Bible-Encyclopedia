// Actual SQLite-derived layered export and the extracted optional review pack.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {chromium, launchOptions, output} from './browser-support.mjs';
const root=process.cwd(),folder='docs/children-youth-ministry/graphics-review/batch-02',out=path.join(output,'art-batch02'); // test output, not the committed review evidence
await fs.mkdir(out,{recursive:true});
const requests=new Map();
const server=http.createServer(async(req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(!file.startsWith(root+path.sep))throw Error('outside');const raw=await fs.readFile(file);requests.set(file,(requests.get(file)||0)+1);res.setHeader('Cache-Control','public,max-age=3600');res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.webp')?'image/webp':'text/plain');res.end(raw);}catch{res.writeHead(404);res.end('Missing file');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(existsSync('/usr/bin/chromium')?{...launchOptions,executablePath:'/usr/bin/chromium',headless:true}:launchOptions);
try{
 const context=await browser.newContext(),page=await context.newPage(),errors=[],failed=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
 for(const [name,width,height] of [['desktop',1440,1100],['phone',390,844],['projection',1920,1200]]){
  await page.setViewportSize({width,height});await page.goto(`http://127.0.0.1:${server.address().port}/${folder}/index.html`);await page.waitForFunction(()=>window.reviewReady===true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('#teaching').screenshot({path:path.join(out,name+'.png')});
 }
 const webpHits=()=>[...requests].filter(([p])=>p.endsWith('.webp')).reduce((n,[,count])=>n+count,0);
 const before=webpHits();await page.selectOption('#language','tl');await page.waitForFunction(()=>window.reviewReady===true);await page.selectOption('#language','ceb');await page.waitForFunction(()=>window.reviewReady===true);assert.equal(webpHits(),before);
 await page.selectOption('#profile','projection');await page.waitForFunction(()=>window.reviewReady===true);await page.locator('#teaching').screenshot({path:path.join(out,'projection-native.png')});
 await page.selectOption('#profile','lesson');await page.waitForFunction(()=>window.reviewReady===true);
 const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});await page.click('#refresh');await page.waitForFunction(()=>window.reviewReady===true);await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 await context.setOffline(true);await page.click('#refresh');await page.waitForFunction(()=>window.reviewReady===true);await context.setOffline(false);
 for(const name of ['light','dark']){if(name==='dark')await page.click('#backdrop');await page.locator('#parts').screenshot({path:path.join(out,'alpha-'+name+'.png')});}
 await page.locator('#bread').screenshot({path:path.join(out,'daily-bread.png')});await page.locator('#compare').screenshot({path:path.join(out,'compression-comparison.png')});
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 await fs.writeFile(path.join(out,'browser-checks.json'),JSON.stringify({status:'pass',sizes:[390,1440,1920],pageErrors:errors,failedRequests:failed,cachedLanguageReuse:true,warmOfflineRecomposition:true,cpu6xRecomposition:true,physicalProjector:'not run',installedAppPack:'not changed; draft review only'},null,2)+'\n');
 console.log('PASS batch02: actual exports, alpha, profiles, phone/desktop/projection, language cache reuse, warm offline, CPU 6x');
}finally{await browser.close();await new Promise(r=>server.close(r));}
