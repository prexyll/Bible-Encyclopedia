// The prophecy lines in all five themes, from file:// with the network off: normal, hover, selected, zoom, pan and End Times.
import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base=pathToFileURL((process.env.APP_ROOT||process.cwd())+'/index.html').href,out=process.env.LINES_SCREENSHOTS,check=!process.env.LINES_ONLY_PICTURES,browser=await chromium.launch(launchOptions);let geometry={};
try{for(const [name,width,height] of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]])for(const theme of ['classic','olive','navy','burgundy','white']){
  const context=await browser.newContext({viewport:{width,height},isMobile:name!=='desktop',hasTouch:name!=='desktop',offline:true});await context.addInitScript(t=>{if(!/^(about|chrome-error):$/.test(location.protocol))localStorage.setItem('be-theme',t);},theme);
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const shot=async n=>{if(out)await page.screenshot({path:`${out}/${name}-${theme}-${n}.png`});};
  await page.goto(base+'#/time');await page.locator('#chart .arc').first().waitFor({state:'attached'});await page.waitForTimeout(700);await shot('all');
  // The drawing itself is the same in every theme: only colours change.
  const d=await page.locator('#chart .arc path').evaluateAll(a=>a.map(x=>x.getAttribute('d')).join());geometry[name]??=d;assert.equal(d,geometry[name],'geometry');
  const read=()=>page.evaluate(()=>{
    const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0),bg=rgb(getComputedStyle(document.querySelector('#rows')).backgroundColor);
    const contrast=(c,o)=>{const a=lum(c.map((x,i)=>x*o+bg[i]*(1-o))),b=lum(bg);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
    return [...document.querySelectorAll('#chart .arc:not(.dim) path:not(.hit):not(.tl), #chart .arc:not(.dim) circle, #chart path.lk, #chart .guide, #chart .atx')].map(n=>{const s=getComputedStyle(n),text=n.matches('.atx'),paint=text||n.matches('.tip')||s.stroke==='none'?s.fill:s.stroke;return{what:n.getAttribute('class')||n.tagName,paint,contrast:contrast(rgb(paint),+s.opacity)};});});
  const clear=async state=>{const lines=await read();assert.ok(lines.length>3,state);if(check)for(const l of lines)assert.ok(l.contrast>=3,`${theme} ${name} ${state}: ${l.what} ${l.paint} ${l.contrast.toFixed(2)}`);};
  await clear('normal');
  const point=()=>page.evaluate(()=>{for(const g of [...document.querySelectorAll('#chart .arc')].reverse()){const p=g.querySelector('.hit'),m=p.getScreenCTM(),L=p.getTotalLength();for(const f of [.3,.7,.4,.6]){const q=p.getPointAtLength(L*f),x=q.x+m.e,y=q.y+m.f;if(L>120&&x>90&&x>(innerHeight<500?innerWidth*.6:0)&&x<innerWidth-60&&document.elementFromPoint(x,y)?.closest('.arc')===g)return{x,y,act:g.dataset.act};}}});
  const at=await point();assert.ok(at,'a line can be reached');
  if(name==='desktop'){await page.mouse.move(at.x,at.y);await page.waitForTimeout(200);assert.equal(await page.evaluate(a=>getComputedStyle(document.querySelector(`#chart .arc[data-act="${a}"] path:not(.hit)`)).strokeWidth,at.act),'3.5px');await shot('hover');await page.mouse.click(at.x,at.y);}else await page.touchscreen.tap(at.x,at.y);
  // v259: where several lines run together a list opens, and exactly its lines stand out. Then choose the first of them.
  await page.locator('#pbody h2').waitFor();await page.waitForTimeout(200);
  if(await page.locator('#pbody .endl [data-act^="pr:"]').count()){
    const [list,on]=await page.evaluate(()=>[[...document.querySelectorAll('#pbody .endl [data-act^="pr:"]')].map(e=>e.dataset.act.slice(3)),[...document.querySelectorAll('#chart .arc.on')].flatMap(e=>e.dataset.act.slice(e.dataset.act.indexOf(':')+1).split(','))]);
    assert.ok(list.length>1&&at.act.slice(at.act.indexOf(':')+1).split(',').every(id=>list.includes(id)),at.act+' is not in '+list);assert.ok(on.length&&on.every(id=>list.includes(id)),on+' stand out, but the list has '+list);
    await clear('list');await page.locator('#pbody .endl [data-act^="pr:"]').first().click();}
  await page.waitForFunction(()=>document.querySelectorAll('#chart .arc.on').length===1);await page.locator('#chart .arc.on').waitFor({state:'attached'});await page.waitForTimeout(900);
  assert.equal(await page.evaluate(()=>location.hash),'#/time','a tap opens the panel, not the drawing page');assert.ok(await page.locator('#panel h2').isVisible());
  await clear('selected');assert.ok(await page.locator('#chart .guide').count());await shot('selected');
  await page.locator('#pclose').click();
  // Zoom in, then pan, and prove that both happened: the chart's own zoom and place must change, and the lines be redrawn.
  // (Line widths will not do: a line that runs off the screen is drawn clipped at its edge.)
  const chart=await page.locator('#rows').boundingBox();
  const view=()=>page.evaluate(()=>({k:TL.k,x:TL.x,lines:[...document.querySelectorAll('#chart .arc .hit')].map(p=>p.getAttribute('d')).join()}));
  const before=await view();await page.locator('#zi').click();await page.waitForTimeout(700);
  const zoomed=await view();assert.ok(zoomed.k/before.k>1.75,`${theme} ${name}: zoom in did not zoom (${before.k} to ${zoomed.k})`);
  assert.notEqual(zoomed.lines,before.lines,`${theme} ${name}: zoom in redrew no line`);
  if(name==='desktop'){await page.mouse.move(chart.x+700,chart.y+300);await page.mouse.down();await page.mouse.move(chart.x+400,chart.y+300,{steps:6});await page.mouse.up();await page.waitForTimeout(900);
    const moved=await view(),px=(moved.x-zoomed.x)*moved.k;assert.ok(px>250,`${theme} ${name}: the drag did not move the chart (${Math.round(px)} of 300 pixels)`);
    assert.notEqual(moved.lines,zoomed.lines,`${theme} ${name}: the drag redrew no line`);}
  await clear('zoomed and moved');await shot('zoom');
  // End Times chart
  await page.goto(base+'#/end');const end=page.locator('.escroll');await end.waitFor();await end.scrollIntoViewIfNeeded();await end.evaluate(x=>x.scrollTo(1150,0));await page.waitForTimeout(500);
  const strokes=await page.evaluate(()=>['.river','.trib','.heaven'].map(s=>getComputedStyle(document.querySelector('.escroll '+s)).stroke));if(check){for(const s of strokes)assert.match(s,/^rgb/,'End Times line has a colour');}
  if(out)await end.screenshot({path:`${out}/${name}-${theme}-end.png`});
  assert.deepEqual(errors,[]);await context.close();
}}finally{await browser.close();}
console.log('PASS five themes: desktop, portrait, landscape');
