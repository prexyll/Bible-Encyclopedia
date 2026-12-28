// Review-only browser evidence. No application or offline-pack code is imported.
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../../..');
const server=http.createServer(async(req,res)=>{
 try{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
  if(!file.startsWith(root+path.sep))throw Error('outside');
  const data=await fs.readFile(file);
  res.setHeader('Content-Type',({'.html':'text/html','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
  res.end(data);
 }catch{res.statusCode=404;res.end('missing');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const base=origin+'/docs/children-youth-ministry/graphics-review/characters-r2/';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const context=await browser.newContext(),page=await context.newPage();
const errors=[],external=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))external.push(r.url());});
await page.setViewportSize({width:1440,height:1100});
await page.goto(base+'compression-review.html');
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
await page.screenshot({path:path.join(here,'evidence/compression-detail.png'),fullPage:true});
const hasComparison=await fs.access(path.join(here,'index.html')).then(()=>true,()=>false);
if(hasComparison){
 await page.goto(base+'index.html');
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
 for(const [name,width,height]of [['comparison',1200,1000],['mobile',390,844],['projector',1920,1080]]){
  await page.setViewportSize({width,height});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('overflow '+name);
  await page.screenshot({path:path.join(here,`evidence/${name}.png`),fullPage:true});
 }
 // Offline decode proof uses local byte buffers, never a runtime base64 asset.
 // This checks image self-containment; it does not test Claude's optional-pack system.
 const art=[];
 for(const id of ['CHR-JESUS','CHR-PHILIP','CHR-ETHIOPIAN'])for(const [folder,ext,mime]of [['characters','svg','image/svg+xml'],['storybook/characters','webp','image/webp']]){
  const data=await fs.readFile(path.join(root,`ministry/art/${folder}/${id}.${ext}`));
  art.push({id,ext,mime,data:data.toString('base64')});
 }
 await context.setOffline(true);
 const decoded=await page.evaluate(async files=>{
  const result=[];
  for(const f of files){
   const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([bytes],{type:f.mime}));
   const i=new Image();i.src=url;await i.decode();result.push({id:f.id,format:f.ext,width:i.naturalWidth,height:i.naturalHeight});URL.revokeObjectURL(url);
  }return result;
 },art);
 await fs.writeFile(path.join(here,'evidence/checks.json'),JSON.stringify({decodedOffline:decoded,pageErrors:errors,externalRequests:external,viewports:['1200x1000','390x844','1920x1080'],limits:'Offline byte decoding only; no optional-pack integration, physical projector, print or file:// check.'},null,2)+'\n');
}
await browser.close();await new Promise(r=>server.close(r));
if(errors.length||external.length)throw Error(JSON.stringify({errors,external}));
console.log(hasComparison?'PASS: comparison renders, viewports and 6 offline asset decodes':'PASS: compression-detail rendering');
