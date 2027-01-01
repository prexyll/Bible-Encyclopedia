// The small web server of the browser tests. It serves one folder on this computer.
// Chrome opens connections ahead of time and may ask for nothing on them. Node waits for such a connection for ever when the server
// closes, and a test then stood still until its 15 minutes were over (fot-library-browser, 2027-01-01). close() ends those;
// a connection that is still bringing a file is left to finish, as before. Test: tests/test-server.test.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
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
  const open=new Map();
  server.on('connection',socket=>{open.set(socket,0);socket.on('close',()=>open.delete(socket));});
  server.on('request',req=>{if(open.has(req.socket))open.set(req.socket,open.get(req.socket)+1);});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>new Promise(r=>{server.close(r);for(const [socket,asked] of open)if(!asked)socket.destroy();})};
}
