// Starts the Administrator panel (tools/fot_admin.py) on a practice copy of the app, for the browser tests.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {chromium,root,launchOptions} from './browser-support.mjs';
export const PASSWORD='green river lamp seven';
// Windows lets go of a folder a moment after the program in it has ended. A folder that stays is only mentioned: thrown from a
// `finally`, that error would hide the real one.
const remove=folder=>{for(let n=0;;n++){try{return fs.rmSync(folder,{recursive:true,force:true});}catch(e){if(n>=50)return console.warn('Temporary folder left behind: '+e.message);Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,200);}}};
// before: a panel that was stopped with quit(); the same folder is opened again, as on the next day.
export async function startPanel(before){
  const folder=before?.folder||fs.mkdtempSync(path.join(fs.existsSync('/dev/shm')?'/dev/shm':os.tmpdir(),'fot-admin-'));
  const python=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
  // A short folder name, as a person types it (v267: only a whole path worked).
  const child=spawn(python,[path.join(root,'tests/admin-serve.py'),'x','--bible'],{stdio:['pipe','pipe','inherit'],cwd:folder});
  const info=JSON.parse(await new Promise((ok,no)=>{let s='';child.stdout.on('data',d=>{s+=d;if(s.includes('\n'))ok(s.split('\n')[0]);});child.on('exit',c=>no(Error('The panel stopped: '+c)));}));
  const quit=()=>new Promise(ok=>{if(child.exitCode!==null||child.signalCode)return ok();child.once('exit',ok);child.kill('SIGKILL');});
  const stop=()=>{try{child.stdin.end();}catch{}child.kill();remove(folder);};
  process.on('exit',stop);
  return {...info,origin:`http://127.0.0.1:${info.port}`,folder,stop,quit};
}
// A browser window that is signed in. The first one makes the password and chooses the master.
export async function signIn(browser,info,{first=false,viewport={width:1440,height:900},...more}={}){
  const context=await browser.newContext({viewport,...more}),page=await context.newPage();if(process.env.THEME)await context.addInitScript(t=>{try{localStorage.setItem('be-theme',t);}catch{}},process.env.THEME);page.setDefaultTimeout(Number(process.env.WAIT)||20000);
  await page.goto(first?info.address:info.origin+'/');
  if(first){
    await page.getByLabel('New password').fill(PASSWORD);await page.getByLabel('The same password again').fill(PASSWORD);await page.getByRole('button',{name:'Start'}).click();
    await page.getByLabel('Place of the file').fill(info.master);await page.getByRole('button',{name:'Use this file'}).click();await page.getByText('Version 60.').waitFor();
  }else{await page.getByLabel('Administrator password').fill(PASSWORD);await page.getByRole('button',{name:'Sign in'}).click();await page.getByRole('heading',{name:'Lessons',exact:true}).waitFor();}
  return page;
}
// Pictures for the owner's review, only when asked for: SHOTS=<folder>, and THEME=<colours>.
export const shot=async(page,name)=>{if(process.env.SHOTS){await page.waitForTimeout(300);await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')});}};
export const go=(page,hash)=>page.evaluate(h=>{location.hash=h;},hash);
export const VIEWS={Reading:'reading',Teaching:'teaching',Presentation:'slides',Mobile:'mobile',Print:'print'};
// The words that stand in one view of the preview, after it was drawn again.
export async function preview(page,name){
  await page.evaluate(()=>{const b=document.querySelector('.le-view');delete b.dataset.shown;});
  await page.getByRole('group',{name:'Preview',exact:true}).getByRole('button',{name,exact:true}).click();
  try{await page.locator(`.le-view[data-shown=${VIEWS[name]}]`).waitFor();}catch(e){throw Error(`${name} of ${page.url()} did not open: ${await page.locator('.pv-note').textContent()}`,{cause:e});}
  return page.evaluate(async v=>{
    const d=document.querySelector('.pv iframe').contentDocument,note=document.querySelector('.pv-note').textContent;if(note)throw Error(note);
    const words=()=>v==='slides'?d.querySelector('.fot-preview-slides')?.innerText:v==='print'?[...d.querySelectorAll('#view')].map(x=>x.innerText+[...x.querySelectorAll('iframe')].map(f=>f.contentDocument?.body?.innerText||'').join('\n')).join('\n'):d.querySelector('#view').innerText;
    let last='',same=0;for(let i=0;i<60&&same<3;i++){await new Promise(ok=>setTimeout(ok,100));const now=words()||'';same=now&&now===last?same+1:0;last=now;}
    return last.replace(/\s+/g,' ');
  },VIEWS[name]);
}
export {chromium,launchOptions,root};
