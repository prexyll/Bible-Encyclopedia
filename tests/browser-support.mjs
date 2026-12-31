import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import fsSync from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import './error-guard.mjs'; // any uncaught page error fails the test
export {expectPageError} from './error-guard.mjs';
export const {chromium,devices}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
export const root=process.cwd();
// An untouched copy of the app as it was at a commit, taken from git history and removed when the test ends.
export function copyOf(commit){
  const dir=fsSync.mkdtempSync(path.join(os.tmpdir(),'fot-'+commit+'-'));
  execFileSync('tar',['-x','-C',dir],{input:execFileSync('git',['archive',commit],{cwd:root,maxBuffer:1<<30})});
  process.on('exit',()=>fsSync.rmSync(dir,{recursive:true,force:true}));
  return dir;
}
// The approved release the Timeline and the phone layout are compared with: v236, main fe3ae4d. Its chart differs
// from the older v87 only through reviewed releases: v174 (theme colours), v189 (room for whole names), v226 and
// v227 (the final Gog and Magog rebellion). Move this on only when the owner approves a changed chart.
export const APPROVED='fe3ae4d';
// The header of the six menus (v243, owner review): how it is drawn now is what later changes are compared with,
// picture and positions. Move this on only when the owner approves a changed header. Merge without squashing, or set
// this to the merged commit: the test reads it from git history.
// v261: the owner asked for the full language names (English, Tagalog, Bisaya (Cebuano)), a globe and the word Language in the header.
export const APPROVED_HEADER='740bf50';
export const headerShot=async page=>({
  boxes:await page.evaluate(()=>[...document.querySelectorAll('#top, #top :is(a, button, input)')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return[e.id||e.getAttribute('href')||e.className||e.dataset.themeChoice||e.textContent,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];})),
  picture:await page.locator('#top').screenshot({animations:'disabled',caret:'hide'})});
// Pixels of two pictures that visibly differ. A step of up to 8 in 255 is the browser's own drawing noise.
export const changedPixels=(page,a,b)=>page.evaluate(async pair=>{
  const [x,y]=await Promise.all(pair.map(async d=>createImageBitmap(await(await fetch('data:image/png;base64,'+d)).blob())));
  if(x.width!==y.width||x.height!==y.height)return Infinity;
  const read=i=>{const c=new OffscreenCanvas(x.width,x.height).getContext('2d');c.drawImage(i,0,0);return c.getImageData(0,0,x.width,x.height).data;};
  const p=read(x),q=read(y);let n=0;
  for(let i=0;i<p.length;i+=4)if(Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]))>8)n++;
  return n;},[a.toString('base64'),b.toString('base64')]);
export const output=process.env.VERIFY_OUTPUT||path.join(root,'screenshots');
export const frame=async page=>{await page.bringToFront();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
// The first page is drawn before the reading font arrives; compare only once the font is in place.
export const fontReady=async page=>{await page.waitForFunction(()=>!document.documentElement.classList.contains('fot-font-pending')&&document.fonts.status==='loaded');await frame(page);};
export const fileURL=dir=>pathToFileURL(path.join(dir,'index.html')).href;
export async function serve(dir){
  const server=http.createServer(async(req,res)=>{
    try{
      const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html';
      const target=path.resolve(dir,rel);
      if(!target.startsWith(path.resolve(dir)+path.sep))throw Error('outside root');
      const data=await fs.readFile(target),ext=path.extname(target);
      res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'})[ext]||'application/octet-stream');
      res.end(data);
    }catch{res.statusCode=404;res.end('Not found');}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>new Promise(r=>server.close(r))};
}

export const launchOptions=process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{};
// The language, as a reader chooses it: three buttons where there is room, one list on small screens (v261). A list that is
// there but hidden, or a button that is hidden, is never pressed: the choice that can be seen is used.
export async function chooseLanguage(page, lang) {
  const list = page.locator('#lang-list');
  if (await list.count() && await list.isVisible()) await list.selectOption(lang);
  else await page.locator(`#langs [data-lang="${lang}"], #langs button:text-is("${lang.toUpperCase()}")`).first().click();
}
