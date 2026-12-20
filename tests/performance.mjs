// Controlled Chromium comparison: v87, pre-fix v92 and current. Throttling emulates a slower CPU; it is not a physical low-end device.
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch(),raw=[];
const versions=[['v87',8766],['before',8767],['after',8765]];
const median=values=>{const a=values.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null;};
async function run(version,port,mobile,trial){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
  const page=await context.newPage(),cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:mobile?6:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const initialStart=performance.now();await page.goto('http://127.0.0.1:'+port+'/#/time');await page.locator('#chart .arc').first().waitFor();
  const initialMs=performance.now()-initialStart;
  const initial=await page.evaluate(()=>({domContentLoadedMs:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,nodes:document.querySelectorAll('*').length,svgNodes:document.querySelectorAll('svg *').length,chartHeight:+document.querySelector('#chart').getAttribute('height')}));
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  await cdp.send('HeapProfiler.collectGarbage');const start=await metrics(),domBefore=await cdp.send('Memory.getDOMCounters'),wallStart=performance.now();
  const timings=await page.evaluate(async()=>{
    const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const time=async action=>{const t=performance.now();action();await frame();return performance.now()-t;};
    const nav=async(hash,selector)=>{const t=performance.now();location.hash=hash;for(let i=0;i<600;i++){await frame();if(document.querySelector(selector)&&location.hash===hash)break;}return performance.now()-t;};
    const theology=[],bible=[],timeline=[];
    for(let i=0;i<6;i++){
      theology.push(await nav('#/study/theo/1','#view .lvl'));
      bible.push(await nav('#/bible/43/3','#text .vrow'));
      timeline.push(await nav('#/time','#chart .arc'));
    }
    const pan=[],zoom=[],scroll=[],category=[],click=[];
    for(let i=0;i<8;i++){
      pan.push(await time(()=>document.querySelector(i%2?'#goL':'#goR').click()));
      zoom.push(await time(()=>document.querySelector(i%2?'#zo':'#zi').click()));
      scroll.push(await time(()=>{document.querySelector('#rows').scrollTop=i%2?0:300;}));
    }
    const cb=document.querySelector('[data-connection-category]');
    if(cb)for(let i=0;i<8;i++)category.push(await time(()=>{cb.checked=!cb.checked;cb.dispatchEvent(new Event('change',{bubbles:true}));}));
    const arc=document.querySelector('#chart .arc'),hoverStart=performance.now();
    for(let i=0;i<1000;i++)arc.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
    const hover1000Ms=performance.now()-hoverStart;
    for(let i=0;i<4;i++){
      click.push(await time(()=>document.querySelector('#chart .arc').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))));
      document.querySelector('#pclose').click();await frame();
    }
    const theme100Ms=null;
    return {theology,bible,timeline,pan,zoom,scroll,category,click,hover1000Ms,theme100Ms};
  });
  const end=await metrics();
  timings.theme100Ms=await page.evaluate(()=>{
    if(typeof applyTheme!=='function')return null;
    const start=performance.now();
    for(let i=0;i<100;i++){applyTheme(i%2?'olive':'navy');getComputedStyle(document.documentElement).getPropertyValue('--bg');}
    return performance.now()-start;
  });
  const withThemes=await metrics();
  await cdp.send('HeapProfiler.collectGarbage');const retained=await metrics(),domAfter=await cdp.send('Memory.getDOMCounters');
  const result={version,profile:mobile?'mobile-6x':'desktop',trial,initialMs,...initial};
  for(const key of ['theology','bible','timeline','pan','zoom','scroll','category','click'])result[key+'Ms']=median(timings[key]);
  Object.assign(result,{hover1000Ms:timings.hover1000Ms,theme100Ms:timings.theme100Ms,mainThreadTaskMs:(end.TaskDuration-start.TaskDuration)*1000,totalTaskWithThemesMs:(withThemes.TaskDuration-start.TaskDuration)*1000,scriptMs:(end.ScriptDuration-start.ScriptDuration)*1000,layoutMs:(end.LayoutDuration-start.LayoutDuration)*1000,heapBeforeMB:start.JSHeapUsedSize/1048576,heapAfterMB:retained.JSHeapUsedSize/1048576,domBefore,domAfter,wallMs:performance.now()-wallStart,errors});
  raw.push(result);console.log('PERF_TRIAL:'+JSON.stringify(result));await context.close();
}
try{
  for(const mobile of [false,true])for(let trial=0;trial<3;trial++)for(const [version,port]of versions)await run(version,port,mobile,trial);
  const summary=[];
  for(const profile of ['desktop','mobile-6x'])for(const [version]of versions){
    const samples=raw.filter(r=>r.version===version&&r.profile===profile),row={version,profile};
    for(const key of ['initialMs','domContentLoadedMs','nodes','svgNodes','chartHeight','theologyMs','bibleMs','timelineMs','panMs','zoomMs','scrollMs','categoryMs','clickMs','hover1000Ms','theme100Ms','mainThreadTaskMs','scriptMs','layoutMs','heapBeforeMB','heapAfterMB','wallMs'])row[key]=median(samples.map(r=>r[key]));
    row.listenersAfter=median(samples.map(r=>r.domAfter.jsEventListeners));row.listenersBefore=median(samples.map(r=>r.domBefore.jsEventListeners));
    row.errors=samples.flatMap(r=>r.errors);summary.push(row);
  }
  await fs.mkdir('performance-results',{recursive:true});
  await fs.writeFile('performance-results/results.json',JSON.stringify({note:'Three trials per version/profile. Sixfold CPU throttling emulates slower hardware; results are local Chromium samples, not a hardware certification. v87 has no selectable themes/category controls.',raw,summary},null,2));
  console.log('PERF_SUMMARY:'+JSON.stringify(summary));
  if(raw.some(r=>r.errors.length))throw Error('Browser errors during benchmark');
}finally{await browser.close();}
