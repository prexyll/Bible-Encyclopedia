// Copy and paste for the activation of the Cebuano hymnal, with the real clipboard of the computer: the administrator and the
// user are two separate browsers, so a text gets from one to the other only through it. Nothing is typed in by the test.
// And the database of the panel: chosen once, connected again after the panel was stopped. All the words are made up.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {startPanel,signIn,go,shot,chromium,launchOptions} from './admin-support.mjs';
import {serve,devices} from './browser-support.mjs';
import {machineId} from './hymnal-support.mjs';
const {encrypt}=createRequire(import.meta.url)('../js/fot-hymn-crypto.js');
// With windows on the screen: a browser without one has a clipboard of its own, which is not the one people use.
const real={...launchOptions,headless:false},MASTER='practice master 1234',key=k=>process.platform==='darwin'?'Meta+'+k:'Control+'+k;
let info=await startPanel();
const site=await serve(info.site),office=await chromium.launch(real),church=await chromium.launch(real);
const TAB={name:'Bisaya (Cebuano)',exact:true},GO={name:'Activate the Cebuano Hymnal',exact:true};
const user=async(url=site.url+'index.html',more={})=>{const context=await church.newContext({viewport:{width:1000,height:800},...more}),page=await context.newPage();page.setDefaultTimeout(20000);await page.goto(url+'#/hymnal');await page.getByRole('tab',TAB).click();await machineId(page);return page;};
// What is on the clipboard: pasted with the keyboard into an empty page of a third window.
const reader=await(await office.newContext()).newPage();await reader.setContent('<textarea></textarea>');
await reader.evaluate(()=>{const t=document.querySelector('textarea');t.onpaste=e=>{globalThis.kinds=[...e.clipboardData.types];};});
async function clipboard(){
  await reader.bringToFront();await reader.locator('textarea').fill('');await reader.locator('textarea').focus();await reader.evaluate(()=>{globalThis.kinds=null;});await reader.keyboard.press(key('v'));
  await reader.waitForFunction(()=>globalThis.kinds);const text=await reader.locator('textarea').inputValue();
  if(process.platform==='win32')assert.equal(execFileSync('powershell',['-NoProfile','-Command','[Console]::OutputEncoding=[Text.Encoding]::UTF8;Get-Clipboard -Raw'],{encoding:'utf8'}).replace(/\r\n/g,'\n').trim(),text.trim(),'the clipboard of Windows holds the same');
  return {text,kinds:await reader.evaluate(()=>globalThis.kinds)};
}
const ON={x:60,y:18}; // on the letters, where people click: beside them a browser chooses differently
// The same work as Copy and Paste in the menu of a right-click: the browser does it, not the page.
const menu=async(page,locator,command)=>{
  // The page lets the menu open; the menu itself is a window of the system, which would stay open here.
  await page.evaluate(()=>addEventListener('contextmenu',e=>{globalThis.menuOpens=!e.defaultPrevented;const t=e.target;globalThis.chosen=t.select?t.value.slice(t.selectionStart,t.selectionEnd):String(getSelection());e.preventDefault();},{once:true}));
  await locator.click({button:'right',position:ON});assert.equal(await page.evaluate(()=>globalThis.menuOpens),true);
  // Without chosen words the menu has no Copy (found with a real mouse, v267: a right-click took the choice away).
  if(command==='copy')assert.equal(await page.evaluate(()=>globalThis.chosen),await locator.evaluate(e=>e.value||e.textContent),'the menu opens with the whole text chosen');
  const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'F24',commands:[command]});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'F24'});await cdp.detach();
};
// What a person sees: nothing stands over it, and it is inside the window.
const seen=locator=>locator.evaluate(async e=>{
  for(let i=0;i<40&&getComputedStyle(e).opacity!=='1';i++)await new Promise(ok=>setTimeout(ok,50));
  e.style.pointerEvents='auto';const r=e.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);e.style.pointerEvents='';return getComputedStyle(e).opacity==='1'&&(e===top||e.contains(top));});
const alert_=page=>page.locator('.fot-hymn-activate [role=alert]');
const refused=async(page,words)=>{await page.getByRole('button',GO).click();await alert_(page).filter({hasText:words}).waitFor();assert.ok(await alert_(page).evaluate(e=>e.classList.contains('is-wrong')));assert.equal(await page.getByText('This device is activated',{exact:true}).count(),0);};
const pasteInto=async(page,field)=>{await page.bringToFront();await field.click();await page.keyboard.press(key('a'));await page.keyboard.press(key('v'));};
try{
  const records=Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:'Sulayan '+(i+1),raw_body:`1. PRIVATE-MARKER ${i+1}\nikaduhang linya`}));
  const page=await signIn(office,info,{first:true}),box=()=>page.getByRole('dialog');

  // ---------- the database: connected once ----------
  const original=path.join(info.folder,'original.sqlite');fs.copyFileSync(info.master,original);
  await page.getByText('Connected',{exact:true}).waitFor();await page.getByText(info.master,{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Place of the file').count(),0,'a connected database is not asked for again');
  // One lesson is saved through the page, with the same request that Save sends.
  await page.evaluate(async()=>{const q={kind:'topic',item:'seven-feasts'},now=await Panel.api('open',q);await Panel.api('save',{...q,base:now.base,record:{...now.record,t:'Kept after the restart'}});});
  await info.quit();info=await startPanel(info);
  const next=await signIn(office,info);await go(next,'#/settings');await next.getByText('Connected',{exact:true}).waitFor();await next.getByText(/1 saved change, the last on/).waitFor();
  assert.equal(await next.getByLabel('Place of the file').count(),0);assert.equal(await next.evaluate(async()=>(await Panel.api('open',{kind:'topic',item:'seven-feasts'})).record.t),'Kept after the restart');
  await shot(next,'database-connected');
  // Only on purpose, and it says what would be left behind.
  await next.getByRole('button',{name:'Change Database…'}).click();await next.getByLabel('Place of the other database').fill(original);await shot(next,'database-change');await next.getByRole('button',{name:'Change',exact:true}).click();
  await next.getByText(/1 saved change of the connected database is not in the file you chose/).waitFor();await next.getByRole('button',{name:'Cancel'}).click();
  await next.reload();await next.getByText(info.master,{exact:true}).waitFor();
  fs.renameSync(info.master,info.master+'.away');await next.reload();await next.getByText('Not found',{exact:true}).waitFor();await next.getByLabel('Place of the file').waitFor();await shot(next,'database-missing');
  fs.renameSync(info.master+'.away',info.master);await next.getByRole('button',{name:'Try again'}).click();await next.getByText('Connected',{exact:true}).waitFor();
  await page.close();
  {const page=next,box=()=>page.getByRole('dialog');

  // ---------- the hymnal and the clipboard ----------
  const early=await user();await early.getByText(/not in this version of the app yet/).waitFor();assert.ok(await early.getByLabel('Activation password',{exact:true}).isEditable(),'the box takes a paste at any time');
  await go(page,'#/cebuano');await page.getByLabel('The encrypted hymnal file').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(await encrypt(records,MASTER)))});
  await page.getByLabel('Its master password').fill(MASTER);const own=page.getByRole('main').getByLabel('Administrator password');if(await own.count())await own.fill('green river lamp seven');
  await page.getByRole('button',{name:'Set up the hymnal'}).click();await page.getByText('254 hymns').first().waitFor({timeout:40000});

  const a=await user(),b=await user(),id=await machineId(a),other=await machineId(b);
  const nothing=async()=>{await reader.bringToFront();await reader.locator('textarea').fill('nothing yet');await reader.locator('textarea').press(key('a'));await reader.keyboard.press(key('c'));};
  // Copy Machine ID: the button, the keyboard and the menu of a right-click.
  for(const how of ['button','keys','menu']){
    await nothing();await a.bringToFront();
    if(how==='button')await a.getByRole('button',{name:'Copy Machine ID'}).click();
    else if(how==='keys'){await a.locator('.fot-hymn-id').click();await a.keyboard.press(key('c'));}
    else await menu(a,a.locator('.fot-hymn-id'),'copy');
    const told=a.locator('.fot-hymn-activate [role=status]').filter({hasText:'Machine ID copied'});await told.waitFor();assert.ok(await seen(told),how+': the confirmation can be seen');
    if(how==='button')await shot(a,'machine-id-copied');
    const got=await clipboard();assert.equal(got.text,id,how+': the whole Machine ID');assert.deepEqual(got.kinds,['text/plain'],how+': plain letters, without the look of the page');
  }
  // Paste it in the Activation Manager: the keyboard, the menu, the button, and a whole message around it.
  await page.bringToFront();await go(page,'#/activations');await page.getByRole('button',{name:'+ New activation'}).click();
  const field=box().getByLabel('Machine ID'),name=box().getByText(/^Machine ID name:/);
  await pasteInto(page,field);assert.equal(await field.inputValue(),id);await name.waitFor();
  await field.fill('');await name.waitFor({state:'detached'}).catch(()=>{});await menu(page,field,'paste');await name.waitFor();assert.equal(await field.inputValue(),id);
  await page.context().grantPermissions(['clipboard-read']);await field.fill('');await box().getByRole('button',{name:'Paste'}).click();await name.waitFor();assert.equal(await field.inputValue(),id);
  await reader.bringToFront();await reader.locator('textarea').fill(`Good morning Pastor.\nMy Machine ID: ${id}\nJuan, First Church`);await reader.locator('textarea').press(key('a'));await reader.keyboard.press(key('c'));
  await pasteInto(page,field);await name.waitFor();
  const give=async owner=>{await box().getByLabel('Owner name').fill(owner);await box().getByRole('button',{name:'Generate Password'}).click();const t=box().getByLabel('Activation password');await t.waitFor();return t.inputValue();};
  const password=await give('Owner A');assert.match(password,/^(\w{8}-){25}\w{8}$/);
  // Copy the password: the button (the confirmation stands above the window), the keyboard, the menu, and by hand.
  const text=box().getByLabel('Activation password'),toast=page.locator('#toast');
  for(const how of ['button','keys','menu']){
    await nothing();await page.bringToFront();
    if(how==='button'){await box().getByRole('button',{name:'Copy Password',exact:true}).click();await toast.filter({hasText:'Password copied'}).waitFor();assert.ok(await seen(toast),'the confirmation is not behind the window');await shot(page,'password-copied');}
    else if(how==='keys'){await text.click();await page.keyboard.press(key('c'));}
    else{await box().getByRole('button',{name:'Close'}).focus();await menu(page,text,'copy');await text.click({position:ON});await menu(page,text,'copy');}
    // With a real mouse the press before the menu left nothing chosen, and the menu had no Copy. Made here by itself, because a test's mouse does not do it.
    if(how==='menu')assert.equal(await text.evaluate(e=>{e.setSelectionRange(9,9);e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));return e.value.slice(e.selectionStart,e.selectionEnd);}),password,'a right-click chooses the whole password');
    const got=await clipboard();assert.equal(got.text,password,how+': the whole password');assert.deepEqual(got.kinds,['text/plain']);
  }
  await page.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(Error('not allowed'));});
  await nothing();await page.bringToFront();await box().getByRole('button',{name:'Copy Password',exact:true}).click();assert.equal((await clipboard()).text,password,'the older way, when the browser refuses the new one');
  await page.evaluate(()=>{document.execCommand=()=>false;});
  await nothing();await page.bringToFront();await box().getByRole('button',{name:'Copy Password',exact:true}).click();
  const hand=page.getByRole('dialog',{name:'Copy the password by hand'});await hand.getByText(/press Ctrl\+C/).waitFor();await shot(page,'copy-by-hand');await page.keyboard.press(key('c'));assert.equal((await clipboard()).text,password,'by hand: all of it is chosen already');
  await page.bringToFront();await hand.getByRole('button',{name:'Close'}).click();await page.reload();
  // The key vault asks after a reload. Then the password of the second user, and the whole message of the first.
  await page.getByRole('dialog').getByLabel('Administrator password').fill('green river lamp seven');await page.getByRole('dialog').getByRole('button',{name:'Open'}).click();

  // Paste it in the app. What does not fit says why; the right one opens the hymnal, once.
  await b.reload();await b.getByRole('tab',TAB).click();await machineId(b);await a.reload();await a.getByRole('tab',TAB).click();await machineId(a);
  const word=p=>p.getByLabel('Activation password',{exact:true});
  await pasteInto(b,word(b));assert.equal(await word(b).inputValue(),password);await refused(b,/made for another installation/);await shot(b,'activation-refused');
  await refused(a,/Enter the activation password first/);
  await reader.bringToFront();await reader.locator('textarea').fill(password.slice(0,-20));await reader.locator('textarea').press(key('a'));await reader.keyboard.press(key('c'));
  await pasteInto(a,word(a));await refused(a,/A part of it is missing/);
  await reader.bringToFront();await reader.locator('textarea').fill(password.slice(0,-1)+(password.endsWith('0')?'1':'0'));await reader.locator('textarea').press(key('a'));await reader.keyboard.press(key('c'));
  await pasteInto(a,word(a));await refused(a,/A letter of the password is wrong/);
  await page.bringToFront();await page.getByRole('button',{name:'Owner A'}).click();await box().getByRole('button',{name:'Show Password'}).click();
  await box().getByRole('button',{name:'Copy with instructions'}).click();await toast.filter({hasText:'Message copied'}).waitFor();
  await a.bringToFront();await word(a).fill('');await menu(a,word(a),'paste');assert.match(await word(a).inputValue(),/^Foundation of Truth[\s\S]+\n/);
  await shot(a,'message-pasted');await a.getByRole('button',GO).click();await a.getByText('This device is activated',{exact:true}).waitFor();await a.getByText('254 hymns').waitFor();
  await a.reload();await a.getByRole('tab',TAB).click();await a.getByText('254 hymns').waitFor();assert.equal(await word(a).count(),0,'once: it is not asked again');
  await page.bringToFront();await box().getByRole('button',{name:'Close'}).click();

  // The app as a file on the computer, and on a phone with a finger and the Paste button.
  for(const [who,p] of [['file',await user(pathToFileURL(path.join(info.site,'index.html')).href)],['phone',await user(undefined,{...devices['Pixel 7'],permissions:['clipboard-read']})]]){
    await nothing();await p.bringToFront();const copy=p.getByRole('button',{name:'Copy Machine ID'});await(who==='phone'?copy.tap():copy.click());await p.getByText('Machine ID copied').waitFor();const mine=await machineId(p);assert.equal((await clipboard()).text,mine,who);
    await page.bringToFront();await page.getByRole('button',{name:'+ New activation'}).click();await pasteInto(page,box().getByLabel('Machine ID'));await give('Owner '+who);await box().getByRole('button',{name:'Copy Password',exact:true}).click();await toast.filter({hasText:'Password copied'}).waitFor();await box().getByRole('button',{name:'Close'}).click();
    await p.bringToFront();
    if(who==='phone'){await p.getByRole('button',{name:'Paste',exact:true}).tap();await p.getByText(/^Pasted\. Now press/).waitFor();await shot(p,'phone-pasted');await p.getByRole('button',GO).tap();}
    else{await pasteInto(p,word(p));await p.getByRole('button',GO).click();}
    await p.getByText('This device is activated',{exact:true}).waitFor();await p.getByText('254 hymns').waitFor();
  }
  // No permission at all in the app: it says how to do it by hand, and the Machine ID is chosen.
  await b.evaluate(()=>{navigator.clipboard.writeText=navigator.clipboard.readText=()=>Promise.reject(Error('not allowed'));document.execCommand=()=>false;});
  await nothing();await b.bringToFront();await b.getByRole('button',{name:'Copy Machine ID'}).click();await b.getByText(/The Machine ID is chosen: press Ctrl\+C/).waitFor();await b.keyboard.press(key('c'));assert.equal((await clipboard()).text,other);
  await b.bringToFront();await b.getByRole('button',{name:'Paste',exact:true}).click();await b.getByText(/Press Ctrl\+V to paste/).waitFor();await b.keyboard.press(key('v'));assert.equal(await word(b).inputValue(),other);await refused(b,/A part of it is missing/);
  }
  console.log('PASS: the database stays connected; Machine ID and password go through the real clipboard by button, keys, menu and by hand');
}finally{await office.close();await church.close();await site.close();info.stop();}
