import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {pathToFileURL} from 'node:url';
export const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
export const root=process.cwd();
export const baseline=process.env.V87_ROOT||'/tmp/bible-v87';
export const output=process.env.VERIFY_OUTPUT||path.join(root,'screenshots');
export const frame=async page=>{await page.bringToFront();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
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
