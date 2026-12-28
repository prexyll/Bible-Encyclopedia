// Isolated static-art proof. No lesson/game/loader or service-worker changes.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {chromium, launchOptions, output} from './browser-support.mjs'; // PLAYWRIGHT_MODULE, BROWSER_CHANNEL and the page-error guard, as every browser test
// Screenshots are test output; the committed review evidence is never rewritten by a test run.
const root=process.cwd(),out=path.join(output,'static-art');
await fs.mkdir(out,{recursive:true});
const hits=new Map(),errors=[],external=[];
const server=http.createServer(async(req,res)=>{
 try{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
  if(!file.startsWith(root+path.sep))throw Error('outside');
  const bytes=await fs.readFile(file);hits.set(file,(hits.get(file)||0)+1);
  res.setHeader('Content-Type',({'.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.html':'text/html'})[path.extname(file)]||'text/plain');
  res.setHeader('Cache-Control','public,max-age=3600');res.end(bytes);
 }catch{res.statusCode=404;res.end('missing');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch(existsSync('/usr/bin/chromium')?{...launchOptions,executablePath:'/usr/bin/chromium',headless:true}:launchOptions);
try{
 const context=await browser.newContext(),page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))external.push(r.url());});
 await page.goto(origin+'/docs/children-youth-ministry/graphics-review/reusable-static/index.html');assert.equal(await page.evaluate(()=>window.reviewReady),true);
 for(const [name,width,height]of [['layered-composition',1440,1100],['phone',390,844],['projection',1920,1080]]){
  await page.setViewportSize({width,height});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('main>figure').screenshot({path:path.join(out,name+'.png')});
 }
 const artHits=()=>[...hits].filter(([f])=>f.endsWith('.webp')).reduce((n,[,v])=>n+v,0);
 const before=artHits();await page.selectOption('#language','ceb');assert.equal(await page.evaluate(()=>window.reviewReady),true);
 await page.click('#recompose');assert.equal(await page.evaluate(()=>window.reviewReady),true);assert.equal(artHits(),before,'same files reused across language/arrangement');
 const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
 const slowedStart=Date.now();await page.click('#recompose');assert.equal(await page.evaluate(()=>window.reviewReady),true);
 const slowedControlToReadyMs=Date.now()-slowedStart;await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 await context.setOffline(true);await page.click('#recompose');assert.equal(await page.evaluate(()=>window.reviewReady),true,'warm browser cache supports recomposition offline');await context.setOffline(false);
 for(const backdrop of ['light','dark']){await page.click('#'+backdrop);await page.locator('#components').screenshot({path:path.join(out,'alpha-'+backdrop+'.png')});}
 // Dispose during loading must settle and never remove a later scene.
 const lifecycle=await page.evaluate(async()=>{
  const host=document.createElement('div');document.body.append(host);const data=FOT_STATIC_ART_DATA;
  const first=FOTStaticArt.mount(host,data.scenes['SCN-F10-RT-03'],data.catalog,{baseURL});
  const second=FOTStaticArt.mount(host,data.scenes['SCN-F10-RT-03'],data.catalog,{baseURL});first.dispose();
  const ok=await second.ready,kept=host.contains(second.element);second.dispose();host.remove();return {ok,kept,first:await first.ready};
 });assert.deepEqual(lifecycle,{ok:true,kept:true,first:false});
 // A missing local image produces a usable fallback, not an unhandled error.
 const fallback=await page.evaluate(async()=>{
  const host=document.createElement('div');document.body.append(host);const c=JSON.parse(JSON.stringify(FOT_STATIC_ART_DATA.catalog));
  c.assets['CHR-PHILIP'].poses['explain-openhand'].profiles.lesson.src='characters/missing.webp';
  const h=FOTStaticArt.mount(host,FOT_STATIC_ART_DATA.scenes['SCN-F10-RT-03'],c,{baseURL,fallbackText:'Picture unavailable; continue the lesson.'});
  const ready=await h.ready,text=host.textContent;h.dispose();host.remove();return{ready,text};
 });assert.equal(fallback.ready,false);assert.match(fallback.text,/continue the lesson/);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await fs.writeFile(path.join(out,'browser-checks.json'),JSON.stringify({status:'pass',cacheReused:true,warmOfflineRecomposition:true,slowedCpu6xReady:true,slowedControlToReadyMs,lifecycle,fallback,pageErrors:errors,externalRequests:external,limits:'Not an installed offline-art pack test; control-to-ready timing includes test overhead; file:// browser blocked by policy; real phone/projector not tested.'},null,2)+'\n');
 console.log('PASS: static scene, three sizes, cached-language reuse, offline recomposition, disposal and missing-file fallback');
}finally{await browser.close();await new Promise(r=>server.close(r));}
