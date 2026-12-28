// Standalone file:// review evidence; never imported by the app.
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../../..');
const catalog=JSON.parse(await fs.readFile(path.join(here,'sample-catalog.json'),'utf8'));
const registry=JSON.parse(await fs.readFile(path.join(root,'content-review/children-youth/art.json'),'utf8'));
let total=0;
for(const a of catalog.assets){
  const body=await fs.readFile(path.join(root,'ministry/art',a.path),'utf8');
  if(Buffer.byteLength(body)!==a.bytes || a.bytes>30000) throw Error('size '+a.id);
  if(/<(script|image|text|foreignObject|animate|set)\b|\bon\w+\s*=|href\s*=|url\s*\(/i.test(body)) throw Error('unsafe or nonlocal SVG '+a.id);
  if(a.id.startsWith('CHR-')&&!registry.characters[a.id])throw Error('unregistered character');
  if(a.id.startsWith('SCN-')&&!registry.scenes[a.id])throw Error('unregistered scene');
  if(!['en','tl','ceb'].every(l=>a.alt[l])) throw Error('missing alt '+a.id);
  total+=a.bytes;
}
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const server=http.createServer(async(req,res)=>{
  try {
    const target=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!target.startsWith(root+path.sep))throw Error('outside root');
    const data=await fs.readFile(target);
    res.setHeader('Content-Type',target.endsWith('.svg')?'image/svg+xml':target.endsWith('.png')?'image/png':'text/html');res.end(data);
  }catch{res.statusCode=404;res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const reviewURL=`http://127.0.0.1:${server.address().port}/docs/children-youth-ministry/graphics-review/index.html`;
const page=await browser.newPage();
const errors=[],external=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(new URL(reviewURL).origin+'/'))external.push(r.url());});
await page.goto(reviewURL);
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
const evidence=path.join(here,'evidence');
await fs.mkdir(evidence,{recursive:true});
for(const [name,width,height] of [['phone',360,800],['phone-landscape',844,390],['desktop',1440,1000],['projector',1920,1080]]){
  await page.setViewportSize({width,height});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('overflow '+name);
  await page.screenshot({path:path.join(evidence,name+'.png'),fullPage:true});
}
await page.setViewportSize({width:1440,height:1000});
await page.locator('.grid').screenshot({path:path.join(evidence,'svg-collection.png')});
// Theme-surround simulation using the actual five theme definitions.
const themeSource=await fs.readFile(path.join(root,'js/themes.js'),'utf8');
const sandbox={}; vm.runInNewContext(themeSource.split('const PROPHECY_LINES')[0]+';globalThis.themes=THEMES;',sandbox);
const themeCards=Object.entries(sandbox.themes).map(([id,t])=>`<section style="background:${t.bg};color:${t.ink};padding:24px"><h2>${t.name}</h2><div style="display:flex;background:#FFF8E9"><img width="180" height="270" src="../../../ministry/art/characters/CHR-JESUS.svg" alt="Jesus character"><img width="480" height="300" src="../../../ministry/art/scenes/SCN-F10-RT-01.svg" alt="Philip and officer at water"></div></section>`).join('');
await page.setViewportSize({width:1000,height:800});
await page.setContent(`<base href="${reviewURL}"><body style="margin:0;font-family:system-ui">${themeCards}</body>`);
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
await page.screenshot({path:path.join(evidence,'theme-surrounds.png'),fullPage:true});
await page.goto(reviewURL);
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
await page.emulateMedia({media:'print'});
await page.addStyleTag({content:'body{filter:grayscale(1)}'});
await page.pdf({path:path.join(path.dirname(root),'fot-graphics-grayscale-a4.pdf'),format:'A4',printBackground:true,margin:{top:'10mm',bottom:'10mm',left:'10mm',right:'10mm'}});
await page.screenshot({path:path.join(evidence,'grayscale-print.png'),fullPage:true});
await browser.close();
await new Promise(r=>server.close(r));
if(errors.length||external.length)throw Error(JSON.stringify({errors,external}));
const report={status:'pass for local HTTP sample checks',svgCount:catalog.assets.length,totalSvgBytes:total,maxSvgBytes:Math.max(...catalog.assets.map(a=>a.bytes)),sceneBytes:catalog.assets.filter(a=>a.id.startsWith('SCN-')).map(a=>({id:a.id,bytes:a.bytes})),fileProtocol:'Blocked: managed Chromium ERR_BLOCKED_BY_ADMINISTRATOR; not verified',externalRequests:external.length,pageErrors:errors.length,viewports:['360x800','844x390','1440x1000','1920x1080'],themes:Object.keys(sandbox.themes),limits:'Screenshots simulate display sizes and theme surrounds; no runtime integration, physical projector/printer or native language approval.'};
await fs.writeFile(path.join(evidence,'checks.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
