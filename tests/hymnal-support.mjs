// A locked Cebuano hymnal of made-up hymns, with its own keys, for the browser tests. No test reads the real one.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {root} from './browser-support.mjs';
const require=createRequire(import.meta.url);
export const HymnalKeys=require('../admin/hymnal-keys.js');
export const ASSET='data/fot-cebuano-locked.js';

export async function lockedHymnal(words=i=>`1. PRIVATE-MARKER ${i}\nikaduhang linya,\n\nCoro:\nkoro sa sulay`,title=i=>'Sulayan '+i){
  const records=Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:title(i+1),raw_body:words(i+1)}));
  const keys=await HymnalKeys.create(),pack=await HymnalKeys.lock(keys,records);
  const made={records,keys,pack,file:HymnalKeys.file(pack),
    password:async(id,options)=>(await HymnalKeys.issue(made.keys,id,options)).password,
    // The pack stands in for the real one, which is made on the administrator's computer.
    serveTo:target=>target.route('**/'+ASSET+'*',r=>r.fulfill({contentType:'text/javascript',body:made.file}))};
  return made;
}
// The app as files on a disk, with the made-up hymnal in it: for the tests that open index.html by itself.
export function appFolder(file){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fot-hymnal-app-'));
  for(const name of ['index.html','fot-live.html','sw.js','js','css','data','icons'])fs.cpSync(path.join(root,name),path.join(dir,name),{recursive:true});
  if(file)fs.writeFileSync(path.join(dir,ASSET),file);
  process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
  return dir;
}
export const machineId=async page=>{
  await page.waitForFunction(()=>/^\w{7}-/.test(document.querySelector('.fot-hymn-id')?.textContent||''));
  return page.locator('.fot-hymn-id').textContent();
};
// What a person does once: open the Cebuano tab, send the Machine ID, paste the password.
export async function activate(page,hymnal){
  await page.getByRole('tab',{name:'Bisaya (Cebuano)',exact:true}).click();
  const password=await hymnal.password(await machineId(page));
  await page.getByLabel('Activation password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Activate the Cebuano Hymnal',exact:true}).click();
  await page.getByText('This device is activated',{exact:true}).waitFor();
  return password;
}
// Every word this origin keeps: web storage, its databases and its saved files.
export const keptWords=page=>page.evaluate(async()=>{
  const out=[JSON.stringify({...localStorage}),JSON.stringify({...sessionStorage}),location.href];
  for(const {name} of await indexedDB.databases()){
    const db=await new Promise((ok,no)=>{const r=indexedDB.open(name);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
    for(const store of db.objectStoreNames)out.push(name+JSON.stringify(await new Promise((ok,no)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);})));
    db.close();
  }
  if(location.protocol!=='file:'&&globalThis.caches)for(const name of await caches.keys()){const c=await caches.open(name);for(const q of await c.keys())if(/cebuano|private/.test(q.url))out.push(q.url+await(await c.match(q)).text());}
  return out.join('\n');
});
