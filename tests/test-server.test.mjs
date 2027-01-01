import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from './test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const within = (work, ms) => { let timer; return Promise.race([work.then(() => 'closed'), new Promise(r => { timer = setTimeout(() => r('still waiting'), ms); })]).finally(() => clearTimeout(timer)); };
const connect = async url => { const socket = net.connect(new URL(url).port, '127.0.0.1'); socket.on('error', () => {}); await new Promise(r => socket.on('connect', r)); await new Promise(r => setTimeout(r, 50)); return socket; };

test('the test server closes while a browser holds a connection on which it asked for nothing', async () => {
  const server = await serve(root), ahead = await connect(server.url);
  try { assert.equal(await within(server.close(), 5000), 'closed'); } finally { ahead.destroy(); }
});
test('a file that is on its way when the server closes still arrives whole', async () => {
  const server = await serve(root), socket = await connect(server.url); let got = '';
  socket.on('data', d => { got += d; }); const ended = new Promise(r => socket.on('close', r));
  socket.write('GET /index.html HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
  while (!got) await new Promise(r => setTimeout(r, 1));
  assert.equal(await within(server.close(), 5000), 'closed'); await ended;
  assert.match(got, /^HTTP\/1\.1 200/); assert.match(got, /<\/html>\s*$/);
});
