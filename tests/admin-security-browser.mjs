// Words that try to be a program, in the Master Lesson Editor and the official hymnal: they stay words in the editor, in all
// five views, in the history and in the published file, with the policy of the panel and without it. And another website
// cannot frame the panel, read from it or send anything to it. docs/v267/SECURITY.md.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {startPanel,signIn,go,preview,VIEWS,chromium,launchOptions} from './admin-support.mjs';
import {expectPageError} from './error-guard.mjs';
const info=await startPanel(),browser=await chromium.launch(launchOptions);
const BAD='<img src=x onerror="top.__ran=1"> "><svg onload="top.__ran=1"> <script>top.__ran=1</script> [a](javascript:top.__ran=1) &lt;img src=x onerror=top.__ran=1&gt;';
const clean=async(page,where)=>assert.deepEqual(await page.evaluate(()=>{
  const inside=d=>[...d.querySelectorAll('img[src="x"],[onerror],[onload],a[href^="javascript:" i],iframe[srcdoc]')].map(e=>e.outerHTML.slice(0,150)),frames=[...document.querySelectorAll('iframe')].map(f=>f.contentDocument);
  return {ran:window.__ran??null,made:[...inside(document),...frames.flatMap(inside),...frames.flatMap(d=>[...d.querySelectorAll('iframe')].flatMap(f=>f.contentDocument?inside(f.contentDocument):[]))]};
}),{ran:null,made:[]},where);
try{
  const first=await signIn(browser,info,{first:true});await first.context().close();
  for(const bypassCSP of [false,true]){
    const page=await signIn(browser,info,{bypassCSP}),how=bypassCSP?'without the policy, ':'with the policy, ';
    await go(page,'#/lessons/lesson/5');await page.locator('.le-view[data-shown]').waitFor();
    const words=page.locator('[data-path="8.0.1"] [contenteditable]').first();await words.click();await page.keyboard.press('Control+End');
    await page.keyboard.type(' typed '+BAD);
    // Pasted from a web page: only the words come in.
    await words.evaluate((e,bad)=>{const data=new DataTransfer();data.setData('text/html',bad);data.setData('text/plain','pasted '+bad);e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));},BAD);
    await page.locator('[data-path="8.0.0"] input').first().fill('Heading '+BAD.slice(0,60));
    await clean(page,how+'editor');
    for(const name of Object.keys(VIEWS)){const shown=await preview(page,name);if(name!=='Presentation')assert.match(shown,/<img src=x/,name+' shows the words');await clean(page,how+name);}
    await page.getByPlaceholder('What did you change? (not needed)').fill(BAD.slice(0,150));
    await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText('Saved').first().waitFor();
    await go(page,'#/history');await page.locator('.versions').getByText('Creation in Six Days').first().click();await page.getByText('typed').first().waitFor();await clean(page,how+'history');
    await go(page,'#/lessons/lesson/5');await page.locator('.le-view[data-shown]').waitFor();await clean(page,how+'opened again');
    await page.context().close();
  }
  const file=fs.readFileSync(path.join(info.site,'data/lessons.js'),'utf8');assert.ok(file.includes('typed <img src=x'),'the words are in the file as words');

  // Another website, in a browser that is signed in to the panel.
  expectPageError(/Content Security Policy|frame-ancestors/);
  const page=await signIn(browser,info);
  const bare=await page.context().newPage();await bare.route('http://evil.test/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>x</title><body></body>'}));await bare.goto('http://evil.test/');
  const before=fs.readFileSync(path.join(info.home,'settings.json'),'utf8');
  const got=await bare.evaluate(async origin=>{
    const out={};const ask=async(name,f)=>{try{const r=await f();out[name]=r.type==='opaque'?'unreadable':String(r.status);}catch{out[name]='refused';}};
    await ask('read',()=>fetch(origin+'/api/session',{credentials:'include'}));
    await ask('send',()=>fetch(origin+'/api/settings',{method:'POST',mode:'no-cors',credentials:'include',body:'{"branch":"stolen"}'}));
    await ask('json',()=>fetch(origin+'/api/settings',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:'{"branch":"stolen"}'}));
    const f=document.createElement('iframe');f.src=origin+'/';document.body.append(f);await new Promise(ok=>{f.onload=ok;setTimeout(ok,3000);});
    try{out.frame=f.contentDocument?.body?.innerText??'closed';}catch{out.frame='closed';}
    return out;
  },info.origin);
  assert.ok(['unreadable','refused'].includes(got.send)&&got.read==='refused'&&got.json==='refused'&&got.frame==='closed',JSON.stringify(got));
  assert.equal(await bare.frames()[1]?.evaluate(()=>document.body.innerText.includes('Administrator')).catch(()=>false)||false,false,'the panel does not open in the frame of another website');
  assert.equal(fs.readFileSync(path.join(info.home,'settings.json'),'utf8'),before,'nothing was changed');
  console.log('PASS hostile words stay words in the lesson editor, its five views and the history; another website cannot frame, read or change the panel');
}finally{await browser.close();info.stop();}
