import assert from 'node:assert/strict';
import {chromium,root,launchOptions} from './browser-support.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const path=resolve(root,pathname.slice(1));
 if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403);res.end();return;}
 try{const body=await readFile(path===root?resolve(root,'index.html'):path);res.writeHead(200,{'content-type':mime[extname(path===root?'index.html':path)]||'application/octet-stream'});res.end(body);}
 catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const address='http://127.0.0.1:'+server.address().port;

const browser=await chromium.launch(launchOptions);
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(address+'/#/hymnal');
 await page.locator('.fot-hymnal-results button').first().waitFor();
 const records=Array.from({length:254},(_,i)=>({
   language:'ceb',number:String(i+1),title:'Protected test hymn '+(i+1),
   raw_body:'Test verse '+(i+1)
 }));
 const encrypted=await page.evaluate(async data=>FOTHymnCrypto.encrypt(data,'correct horse battery staple'),records);
 let requested=0;
 await page.route('**/data/private/fot-cebuano-encrypted.json',async route=>{
   requested++;
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(encrypted)});
 });
 assert.equal(requested,0,'encrypted package must not load before unlock');
 await page.locator('input[type=password]').fill('correct horse battery staple');
 await page.getByRole('button',{name:'Unlock Cebuano',exact:true}).click();
 await page.getByText('254 Cebuano hymns unlocked for this session.').waitFor();
 assert.equal(requested,1,'hosted encrypted package should load on demand');
 assert.equal(await page.locator('.fot-hymnal-results button').count(),266);
 await page.getByRole('button',{name:'Lock / Clear Imported Hymns',exact:true}).click();
 assert.equal(await page.locator('.fot-hymnal-results button').count(),12);
 await page.locator('input[type=password]').fill('incorrect password value');
 await page.getByRole('button',{name:'Unlock Cebuano',exact:true}).click();
 await page.getByText(/Unlock failed:/).waitFor();
 assert.equal(await page.locator('.fot-hymnal-results button').count(),12);
 assert.deepEqual(errors,[]);
 console.log('PASS hosted ciphertext only loads on demand, correct password unlocks, wrong password stays locked');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
