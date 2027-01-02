// Words that try to be a program, in every place where a person types, pastes or imports something: My Songs, the
// Presentation desk and its files, church details, print designs, the search, the address and a reading-plan backup. They must
// stay words. Each part runs twice: with the app's own policy, and with the policy switched off, so that the policy never
// hides a place that does not clean its words. Requirements and results: docs/v267/SECURITY.md.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {chromium,root,launchOptions,serve} from './browser-support.mjs';
const FOTOffice=createRequire(import.meta.url)('../js/fot-office.js');
const host=await serve(root),browser=await chromium.launch(launchOptions);
const BAD=['<img src=x onerror="window.__ran=1">','"><svg onload="window.__ran=1">','<script>window.__ran=1</script>',"'-(window.__ran=1)-'",'" onfocus="window.__ran=1" autofocus x="','javascript:window.__ran=1','<iframe srcdoc="<script>parent.__ran=1</script>"></iframe>','</style></textarea></title><img src=x onerror=window.__ran=1>','&lt;img src=x onerror=window.__ran=1&gt;','${window.__ran=1}'];
const ALL=BAD.join(' ');
// An element made out of the words above, or a script that ran.
const clean=async(page,where)=>{
  await page.waitForTimeout(150);
  const found=await page.evaluate(()=>({ran:window.__ran??null,made:[...document.querySelectorAll('img[src="x"],[onerror],[onload],[onfocus],iframe[srcdoc],a[href^="javascript:" i],iframe[src^="javascript:" i],#view script')].map(e=>e.outerHTML.slice(0,160))}));
  assert.deepEqual(found,{ran:null,made:[]},where);
};
const file=(name,text,mimeType='application/json')=>({name,mimeType,buffer:Buffer.isBuffer(text)?text:Buffer.from(text)});
async function run(bypassCSP){
  const context=await browser.newContext({viewport:{width:1366,height:900},bypassCSP,serviceWorkers:'block'}),page=await context.newPage();page.setDefaultTimeout(15000);
  page.on('dialog',d=>d.accept());
  const open=async hash=>{await page.goto('about:blank');await page.goto(host.url+'index.html'+hash);await page.waitForFunction(()=>document.querySelector('#view')?.children.length);await clean(page,hash.slice(0,80));};

  // ---------- the address and the search ----------
  for(const bad of BAD)for(const start of ['#/search/','#/study/term/','#/study/lesson/','#/study/word/','#/bible/','#/hymnal/','#/print/','#/about/','#/reading/','#/time/','#/map/']){
    await page.evaluate(h=>{location.hash=h;},start+encodeURIComponent(bad));await page.waitForTimeout(25);
  }
  await clean(page,'addresses');
  await open('#/search/'+encodeURIComponent(ALL));
  await page.locator('#q').fill(BAD[0]+' grace');await page.locator('#find button').click();await clean(page,'search');

  // ---------- My Songs: pasted, and from every kind of file ----------
  await open('#/hymnal');await page.evaluate(()=>loadLater(['hymnEditor','office']));
  await page.evaluate(async bad=>{await FOTMySongs.load();await FOTMySongs.save(FOTHymnEditor.normalize({title:bad.slice(0,190),language:bad,number:bad,author:bad,composer:bad,copyright:bad,parts:[{kind:'verse',text:bad},{kind:'other',name:bad,text:bad}]}));},ALL);
  const songs={title:'JSON '+BAD[0],language:BAD[1],author:ALL,parts:[{kind:'verse',text:ALL},{kind:'other',name:BAD[2],text:ALL}],__proto__x:1};
  const rows=[['Title','Language','Part Type','Part Number','Line Number','Lyrics Line'],['CSV '+BAD[0],BAD[1].slice(0,40),BAD[0].slice(0,38),'1','1',ALL],['=HYPERLINK("http://x","CSV 2")','','Verse','1','1','=1+1'],[BAD[2],'','Verse','x','y',BAD[0]]];
  const csv=rows.map(r=>r.map(c=>'"'+c.replace(/"/g,'""')+'"').join(',')).join('\n');
  const xlsx=Buffer.from(await new Blob([await FOTOffice.workbook([{name:'Songs',widths:[10,10,10,10,10,10],rows:rows.map(r=>r.map(c=>c.replace('CSV','XLSX')))}])]).arrayBuffer());
  await page.getByRole('button',{name:'Import / Export'}).first().click();
  const input=page.locator('dialog[open] input[type=file]'),note=page.locator('.fot-sheet-note');
  for(const [f,ok] of [[file('a<img src=x onerror=window.__ran=1>.json',JSON.stringify([songs]).replace('__proto__x','__proto__')),true],[file('b.csv',csv,'text/csv'),true],[file('c.xlsx',xlsx,'application/octet-stream'),true],[file('d.txt',`TXT ${BAD[0]}\n\nVerse 1\n${ALL}`,'text/plain'),true],
    [file('e.json','{'),false],[file('f.json','null'),false],[file('g.json',JSON.stringify(Array(2001).fill(songs))),false],[file('h.xlsx','PK\x03\x04 not a zip'),false],[file('i.xlsx',Buffer.alloc(11*1024*1024)),false],[file('j.html',ALL,'text/html'),null]]){
    await note.evaluate(n=>{n.textContent='';});await input.setInputFiles(f);
    await page.waitForFunction(()=>/confirm|failed/i.test(document.querySelector('.fot-sheet-note').textContent));
    const said=await note.textContent();if(ok!==null)assert.equal(/confirm/.test(said),ok,f.name+': '+said);
    await clean(page,'import '+f.name);
    if(ok){const add=page.getByRole('button',{name:/^Import \d+ song/});if(await add.isEnabled()){await add.click();await page.waitForFunction(()=>/Imported/.test(document.querySelector('.fot-sheet-note').textContent)||!document.querySelector('dialog[open]'));if(!await page.locator('dialog[open]').count())await page.getByRole('button',{name:'Import / Export'}).first().click();}}
  }
  assert.equal(await page.evaluate(()=>({}).title??Object.prototype.language??null),null,'nothing was written into every object');
  await open('#/hymnal');await page.getByRole('tab',{name:'My Songs',exact:true}).click();const own=page.locator('.fot-hymn-row');await own.first().waitFor();
  const many=await own.count();assert.ok(many>=4,'the songs are kept as words: '+many);
  for(let i=0;i<many;i++){await own.nth(i).click();await clean(page,'song '+i);await page.goBack().catch(()=>{});if(!await own.count()){await open('#/hymnal');await page.getByRole('tab',{name:'My Songs',exact:true}).click();await own.first().waitFor();}}

  // ---------- Presentation: schedule files, slides and media ----------
  await open('#/control');
  const item=(data,more={})=>({type:data.type==='hymn'?'manual-hymn':data.type,language:'en',title:ALL.slice(0,190),body:ALL,ref:'John 3:16',data,...more});
  const schedule=items=>JSON.stringify({format:'fot-schedule',version:2,items});
  const take=text=>page.evaluate(t=>{try{return FOTShow.importText(t);}catch(e){return 'refused: '+e.message;}},text);
  for(const url of ['javascript:parent.__ran=1',' javascript:parent.__ran=1','data:text/html,<script>parent.__ran=1</script>','https://evil.example/','https://www.youtube-nocookie.com.evil.example/embed/abcdefghijk','https://www.youtube-nocookie.com/embed/abcdefghijk?x=1','//evil.example',5,{}])
    assert.match(String(await take(schedule([item({type:'media',title:'x',url})]))),/^refused/,String(url));
  assert.equal(await take(schedule([item({type:'media',title:'x',url:'https://www.youtube-nocookie.com/embed/abcdefghijk'})])),1);
  for(const wrong of ['','[]','null','{"format":"fot-schedule"}','{"format":"fot-schedule","items":5}',schedule(Array(501).fill(item({type:'text',title:'a',body:'b'})))])assert.match(String(await take(wrong)),/^refused/,wrong.slice(0,40));
  const song={title:ALL.slice(0,190),language:'en',parts:[{kind:'verse',text:ALL},{kind:'other',name:BAD[0],text:ALL}]};
  assert.ok(await take(schedule([item({type:'text',title:ALL.slice(0,190),body:ALL}),item({type:'text',title:'x',slides:[{title:BAD[0],body:ALL,background:BAD[0]}]}),item({type:'hymn',hymn:song,mine:true,collection:BAD[0]},{hymn:song}),item({type:'lesson',id:BAD[0]}),item({type:'bible',ref:{b:BAD[0],c:1}})]))>=3);
  await page.reload();await page.waitForFunction(()=>document.querySelector('.fot-cc'));await clean(page,'schedule');
  await page.evaluate(async()=>{await loadLater(['showLibrary','lessonText','present'].filter(g=>Object.hasOwn(LATER,g)));
    for(const x of FOTShow.items()){const box=document.createElement('div');document.body.append(box);try{const made=await FOTContent.build({background:{id:'classic'},...x.data},'en',{});for(const slide of made.slides)FOTSlides.create(box).set({slide});}catch{/* refused */}}});
  await clean(page,'slides');
  // Even a slide that came another way opens nothing but YouTube's own player.
  assert.deepEqual(await page.evaluate(()=>['javascript:parent.__ran=1','https://evil.example/'].map(url=>{const box=document.createElement('div');document.body.append(box);FOTSlides.create(box).set({slide:{kind:'youtube',heading:'x',url}});return box.querySelector('iframe')?.getAttribute('src')??null;})),[null,null]);
  await clean(page,'a slide with another address');
  // A file is judged by its first bytes, not by its name or type.
  const real=(bytes,kind)=>page.evaluate(([b,k])=>FOTMedia.real(new Blob([new Uint8Array(b)]),k),[[...bytes],kind]);
  const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64'),HTML=Buffer.from('<html><script>window.__ran=1</script>'),SVG=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="parent.__ran=1"/>');
  for(const [bytes,kind,is] of [[PNG,'image',true],[HTML,'image',false],[SVG,'image',false],[HTML,'video',false],[PNG,'audio',false],[Buffer.from('\0\0\0\x18ftypmp42','latin1'),'video',true],[Buffer.from('ID3\x04'),'audio',true],[Buffer.alloc(0),'image',false],[PNG,'constructor',false]])assert.equal(await real(bytes,kind),is,kind);

  // ---------- church details, print designs, the reading plan, and whatever else is saved on the device ----------
  await open('#/home');
  await page.evaluate(bad=>{const words=Object.fromEntries(['name','pastor','address','services','phone','email','website','web','facebook','message','invite','title','text','note','label','line1','line2','logo'].map(k=>[k,bad]));
    for(const k of ['fot-print-church','fot-print-settings','fot-print-custom','fot-print-cards','fot-print-booklets','fot-print-handouts','fot-print-charts','fot-background','be-last','be-stop','fot-reading'])localStorage.setItem(k,JSON.stringify(words));
    localStorage.setItem('fot-print-presets',JSON.stringify([{name:bad,settings:words}]));localStorage.setItem('fot-print-edits',JSON.stringify({'romans-road':words,a:words}));localStorage.setItem('fot-print-templates',JSON.stringify([{name:bad,page:{title:bad,blocks:[{type:'text',text:bad}]}}]));localStorage.setItem('fot-translations-v1',JSON.stringify({[bad]:bad}));localStorage.setItem('be-ministry-teams',JSON.stringify({names:[bad,bad,bad,bad],colors:[bad,1,2,3]}));localStorage.setItem('fot-ministry-last',JSON.stringify(words));localStorage.setItem('be-ed',JSON.stringify(bad));localStorage.setItem('fot-print-photos',JSON.stringify({a:bad}));
    localStorage.setItem('fot-schedules-v2',JSON.stringify({[bad]:[]}));localStorage.setItem('be-theme',bad);localStorage.setItem('be-lang',bad);},ALL);
  for(const hash of ['#/home','#/print','#/print/tracts','#/print/tracts/romans-road','#/print/booklets','#/print/handouts','#/print/handouts/5','#/print/cards','#/print/charts','#/print/custom','#/print/bulletin','#/reading','#/control','#/bible/43/3','#/more','#/about/offline']){await open(hash);await page.waitForTimeout(250);await clean(page,'saved words: '+hash);
    // The words did arrive on the pages that print them, so this looks at something.
    if(/romans-road|handouts\/5|cards|custom|control/.test(hash))assert.ok(await page.evaluate(()=>/<img src=x/.test(document.body.textContent)||[...document.querySelectorAll('input,textarea')].some(i=>i.value.includes('<img'))),'nothing to see on '+hash);}
  await context.close();
}
try{
  await Promise.all([run(false).catch(e=>{throw Error('with the policy: '+e.stack);}),run(true).catch(e=>{throw Error('without the policy: '+e.stack);})]);
  // The policy itself: in every page that is published, and a script that got into a page all the same cannot run.
  const page=await browser.newPage(),seen=[];
  for(const name of ['index.html','fot-live.html','hymnal-review.html','media-review.html','protected-hymnal-setup.html']){
    await page.goto(host.url+name);const policy=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    assert.match(policy,/default-src 'none'/,name);assert.match(policy,/base-uri 'none'/,name);assert.doesNotMatch(policy.match(/script-src[^;]*/)[0],/unsafe|\*|http|data:|blob:/,name);
  }
  console.log('PASS hostile words in addresses, songs, files, schedules, media, print and saved settings stay words; the policy stands in every page');
}finally{await browser.close();await host.close();}
