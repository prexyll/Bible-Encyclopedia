// A small web server that behaves like a poor connection: a delay before every answer and a limited speed shared by
// all downloads. Files can be made to fail or to stall, and the connection can be cut and restored.
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

// Every page of the app, for the stress and low-end tests.
export const PAGES = ['home', 'time', 'story', 'prophecy', 'prophecy/virgin-birth', 'end', 'dispensations', 'lines', 'trail', 'map', 'map/wilderness', 'gospel',
  'bible', 'bible/43/3', 'bible/19/119', 'links/43/3/16', 'words', 'survey', 'study', 'study/lesson', 'study/lesson/1', 'study/theo',
  'calendar', 'calendar-tools', 'calendar-lessons', 'reading', 'bc-ad', 'bible-history', 'church-history', 'missionary-history',
  'philippine-history', 'hymnal', 'control', 'print', 'about', 'more'];
const TYPES = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.png': 'image/png'};
export const PROFILES = {
  fast: {latency: 0, bytesPerSecond: Infinity},
  slow: {latency: 300, bytesPerSecond: 200000},      // about 1.6 Mbit/s: a weak mobile signal
  verySlow: {latency: 800, bytesPerSecond: 50000},   // about 400 kbit/s
};

export async function slowServer(dir, profile = 'fast') {
  const net = {...PROFILES[profile], offline: false, fail: null, stall: null, sent: 0, requests: [], open: new Set()};
  let free = 0; // when the shared line is next free
  const zipped = new Map();
  const server = http.createServer(async (req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
    net.requests.push(rel);
    if (net.offline) return req.socket.destroy();
    if (net.stall?.test(rel)) return; // never answered
    if (net.fail?.test(rel)) { res.statusCode = 503; return res.end('failed on purpose'); }
    const target = path.resolve(dir, rel);
    let data;
    try { if (!target.startsWith(path.resolve(dir) + path.sep)) throw Error(); data = await fs.readFile(target); }
    catch { res.statusCode = 404; return res.end('Not found'); }
    const ext = path.extname(target);
    res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'max-age=600'); // as GitHub Pages
    if (/\.(js|css|html|svg|json|webmanifest)$/.test(ext)) { // and compressed, as it sends them
      if (!zipped.has(rel)) zipped.set(rel, zlib.gzipSync(data));
      data = zipped.get(rel);
      res.setHeader('Content-Encoding', 'gzip');
    }
    res.setHeader('Content-Length', data.length);
    const now = Date.now(), start = Math.max(now + net.latency, free), took = 1000 * data.length / net.bytesPerSecond;
    free = start + took;
    const timer = setTimeout(() => { net.open.delete(timer); if (net.offline) return req.socket.destroy(); net.sent += data.length; res.end(data); }, start + took - now);
    net.open.add(timer);
    res.on('close', () => { if (!res.writableEnded) { clearTimeout(timer); net.open.delete(timer); } });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return {
    url: `http://127.0.0.1:${server.address().port}/`, net,
    use: name => { Object.assign(net, PROFILES[name]); free = 0; },
    close: () => new Promise(r => { net.open.forEach(clearTimeout); server.closeAllConnections(); server.close(r); }),
  };
}
