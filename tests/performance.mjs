// Three alternating trials against approved v99. Browser tooling is for development only.
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,frame,fileURL,launchOptions,copyOf} from './browser-support.mjs';
// Speed is measured against v99, the last release before Teaching Mode.
const v99=process.env.V99_ROOT||copyOf('9a12a3e');
const browser=await chromium.launch(launchOptions),raw=[];
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
try{
 for(const slowLaptop of [false,true])for(let trial=0;trial<3;trial++)for(const [version,dir]of [['v99',v99],['teaching',root]]){
  const context=await browser.newContext({viewport:slowLaptop?{width:1366,height:768}:{width:1440,height:1000},isMobile:false,hasTouch:false,reducedMotion:'reduce',serviceWorkers:'block'});
  const page=await context.newPage(),cdp=await context.newCDPSession(page),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:slowLaptop?6:1});await cdp.send('Performance.enable');
  const t=performance.now();await page.goto(fileURL(dir)+'#/time');await page.locator('#chart .arc').first().waitFor();await frame(page);
  const initialMs=performance.now()-t;
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  await cdp.send('HeapProfiler.collectGarbage');const start=await metrics(),before=await cdp.send('Memory.getDOMCounters');
  const timings=await page.evaluate(async()=>{
    const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const nav=async(hash,selector)=>{const t=performance.now();location.hash=hash;for(let i=0;i<600;i++){await frame();if(document.querySelector(selector))return performance.now()-t;}throw Error('Route failed '+hash);};
    const lesson=[],bible=[],timeline=[],pan=[],zoom=[],click=[];
    for(let i=0;i<6;i++){
      lesson.push(await nav('#/study/theo/1','#view .lvl'));
      bible.push(await nav('#/bible/43/3','#text .vrow'));
      timeline.push(await nav('#/time','#chart .arc'));
    }
    const time=async fn=>{const t=performance.now();fn();await frame();return performance.now()-t;};
    for(let i=0;i<8;i++){
      pan.push(await time(()=>document.querySelector(i%2?'#goL':'#goR').click()));
      zoom.push(await time(()=>document.querySelector(i%2?'#zo':'#zi').click()));
    }
    for(let i=0;i<4;i++){
      click.push(await time(()=>document.querySelector('#chart .arc').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))));
      // Original v87 delays selected-arc positioning by 120ms.
      await new Promise(r=>setTimeout(r,160));document.querySelector('#pclose').click();await frame();
    }
    return {lesson,bible,timeline,pan,zoom,click};
  });
  const end=await metrics();await cdp.send('HeapProfiler.collectGarbage');const retained=await metrics(),after=await cdp.send('Memory.getDOMCounters');
  let themeSwitchMs=null;
  if(version==='teaching')themeSwitchMs=await page.evaluate(()=>{
    const t=performance.now();for(let i=0;i<20;i++){applyTheme(i%2?'olive':'navy');getComputedStyle(document.documentElement).getPropertyValue('--bg');}return(performance.now()-t)/20;
  });
  const row={version,profile:slowLaptop?'laptop-6x':'desktop',trial,initialMs,themeSwitchMs,taskMs:(end.TaskDuration-start.TaskDuration)*1000,heapMB:retained.JSHeapUsedSize/1048576,listenersBefore:before.jsEventListeners,listenersAfter:after.jsEventListeners,nodesAfter:after.nodes,errors};
  for(const [k,v]of Object.entries(timings))row[k+'Ms']=median(v);
  raw.push(row);console.log(JSON.stringify(row));await context.close();
 }
 const summary=[];
 for(const profile of ['desktop','laptop-6x'])for(const version of ['v99','teaching']){
  const rows=raw.filter(r=>r.profile===profile&&r.version===version),s={profile,version};
  for(const k of ['initialMs','lessonMs','bibleMs','timelineMs','panMs','zoomMs','clickMs','themeSwitchMs','taskMs','heapMB','listenersBefore','listenersAfter','nodesAfter'])s[k]=rows[0][k]===null?null:median(rows.map(r=>r[k]));summary.push(s);
 }
 await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'performance-results.json'),JSON.stringify({browser:browser.version(),note:'Three local alternating Chrome trials. file:// loading, reduced motion; 6x CPU throttling simulates a slower laptop, not physical phone measurements. Task duration covers identical 18-route and pan/zoom/connection workloads; theme switching is measured separately. GC runs before retained heap/listener readings. No CI hardware equivalence claim.',raw,summary},null,2));
 console.log('SUMMARY '+JSON.stringify(summary));if(raw.some(r=>r.errors.length))throw Error('Browser errors');
}finally{await browser.close();}
