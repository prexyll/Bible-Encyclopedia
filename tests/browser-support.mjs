import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import fsSync from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import './error-guard.mjs'; // any uncaught page error fails the test
export {expectPageError} from './error-guard.mjs';
export const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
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
