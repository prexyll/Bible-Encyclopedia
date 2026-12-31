import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,frame,launchOptions} from './browser-support.mjs';
const browser=await chromium.launch(launchOptions),errors=[];
await fs.mkdir(output,{recursive:true});
try{
 const results=[];
 for(const slowLaptop of [false,true]){
  const context=await browser.newContext({viewport:slowLaptop?{width:1366,height:768}:{width:1440,height:1000},isMobile:false,hasTouch:false,reducedMotion:'reduce'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.stack));await page.addInitScript(()=>Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:undefined}));
  const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:slowLaptop?6:1});
  const ready=async selector=>{await page.locator(selector).first().waitFor({state:'attached'});await frame(page);};
  const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  // Warm content before the memory comparison, including the original lesson's lazy Scripture files.
  await page.goto(fileURL(root)+'#/bible/43/3');await ready('#text .vrow');
  await page.goto(fileURL(root)+'#/study/theo/1');await ready('.lvl');await page.waitForFunction(()=>[...document.querySelectorAll('#view [data-verse]')].every(d=>d.textContent.trim()));await page.waitForTimeout(100);
  // The app also fetches the front page's parts quietly (v261: with today's reading). They come once: before the comparison, not during it.
  await page.evaluate(()=>loadLater(NEEDS.home()));
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  await cdp.send('HeapProfiler.collectGarbage');const before=await metrics(),domBefore=await cdp.send('Memory.getDOMCounters'),timings=[];
  for(let i=0;i<8;i++){
    const start=performance.now();await page.evaluate(()=>Teaching.enter());await wait();
    await page.evaluate(()=>{TeachingReader.setMode('section');TeachingReader.setFont(48);});await page.waitForFunction(()=>TeachingReader.pageInfo.total>1);await wait();
    const built=performance.now();await page.evaluate(()=>TeachingReader.move(1));await wait();
    const turned=performance.now();
    await page.evaluate(()=>{location.hash='#/bible/43/3';});await ready('#text .vrow');
    await page.evaluate(()=>Teaching.returnLesson());await ready('.lvl');await page.waitForFunction(()=>TeachingReader.pageInfo.total>1);await wait();
    await page.evaluate(()=>Teaching.exit());await wait();
    timings.push({enterAndPaginateMs:built-start,turnScreenMs:turned-built});
  }
  await page.waitForTimeout(1400);await cdp.send('HeapProfiler.collectGarbage');const after=await metrics(),domAfter=await cdp.send('Memory.getDOMCounters');
  assert.equal(await page.evaluate(()=>Teaching.active),false);
  assert.equal(await page.locator('#reading-canvas').evaluate(e=>e.childNodes.length),0,'Copied pages retained on exit');
  assert.ok(domAfter.jsEventListeners<=domBefore.jsEventListeners+3,'Teaching session listeners accumulated: '+JSON.stringify({domBefore,domAfter}));
  assert.ok(domAfter.nodes<=domBefore.nodes+40,'Detached teaching DOM accumulated: '+JSON.stringify({domBefore,domAfter}));
  assert.ok(after.JSHeapUsedSize-before.JSHeapUsedSize<3*1048576,'Retained session heap grew by 3 MiB');
  const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
  results.push({profile:slowLaptop?'laptop-6x':'desktop',cycles:8,before:{heapMB:before.JSHeapUsedSize/1048576,...domBefore},after:{heapMB:after.JSHeapUsedSize/1048576,...domAfter},enterAndPaginateMedianMs:median(timings.map(t=>t.enterAndPaginateMs)),turnScreenMedianMs:median(timings.map(t=>t.turnScreenMs)),timings});
  console.log('PASS teaching cleanup '+(slowLaptop?'laptop-6x':'desktop'));await context.close();
 }
 assert.deepEqual(errors,[]);await fs.writeFile(path.join(output,'teaching-performance-results.json'),JSON.stringify({browser:browser.version(),note:'Eight fallback teaching sessions per profile with warmed source data, real reading pagination, reference navigation and original lesson return. Laptop profile uses 6x CPU throttling; timings include automation and animation frames. GC runs before retained-memory/listener snapshots.',results,errors},null,2));
}finally{await browser.close();}
