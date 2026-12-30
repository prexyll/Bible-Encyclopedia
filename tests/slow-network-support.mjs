// A small web server that behaves like a poor connection: a delay before every answer and a limited speed shared by
// all downloads. Files can be made to fail or to stall, and the connection can be cut and restored.
import fs from 'node:fs/promises';
import http from 'node:http';
import https from 'node:https';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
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

// A certificate for this run only. The app saves things for use offline only over https.
async function certificate() {
  const work = await fs.mkdtemp(path.join(os.tmpdir(), 'fot-cert-')), key = path.join(work, 'key.pem'), file = path.join(work, 'cert.pem');
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', key, '-out', file, '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], {stdio: 'ignore'});
    const cert = await fs.readFile(file);
    return {key: await fs.readFile(key), cert, trust: '--ignore-certificate-errors-spki-list=' + crypto.createHash('sha256').update(new crypto.X509Certificate(cert).publicKey.export({type: 'spki', format: 'der'})).digest('base64')};
  } finally { await fs.rm(work, {recursive: true, force: true}); }
}

// With {secure: true} the address is https, and the browser must be started with the argument in `trust`.
export async function slowServer(dir, profile = 'fast', {secure = false} = {}) {
  const net = {...PROFILES[profile], dir, offline: false, fail: null, stall: null, sent: 0, requests: [], open: new Set()};
  let free = 0; // when the shared line is next free
  const zipped = new Map();
  const own = secure ? await certificate() : null;
  const server = (own ? work => https.createServer({key: own.key, cert: own.cert}, work) : http.createServer)(async (req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
    net.requests.push(rel);
    if (net.offline) return req.socket.destroy();
    if (net.stall?.test(rel)) return; // never answered
    if (net.fail?.test(rel)) { res.statusCode = 503; return res.end('failed on purpose'); }
    const target = path.resolve(net.dir, rel);
    let data;
    try { if (!target.startsWith(path.resolve(net.dir) + path.sep)) throw Error(); data = await fs.readFile(target); }
    catch { res.statusCode = 404; return res.end('Not found'); }
    const ext = path.extname(target);
    res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'max-age=600'); // as GitHub Pages
    if (/\.(js|css|html|svg|json|webmanifest)$/.test(ext)) { // and compressed, as it sends them
      if (!zipped.has(target)) zipped.set(target, zlib.gzipSync(data));
      data = zipped.get(target);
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
    url: own ? `https://localhost:${server.address().port}/` : `http://127.0.0.1:${server.address().port}/`, trust: own?.trust, net,
    // Breaks what is under way, as a lost connection does.
    drop: () => { net.open.forEach(clearTimeout); net.open.clear(); free = 0; server.closeAllConnections(); },
    use: name => { Object.assign(net, PROFILES[name]); free = 0; },
    close: () => new Promise(r => { net.open.forEach(clearTimeout); server.closeAllConnections(); server.close(r); }),
  };
}
