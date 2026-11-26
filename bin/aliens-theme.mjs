#!/usr/bin/env node
// aliens-theme: serves the Theme editor on this computer (127.0.0.1 only). It serves the files of this package and
// nothing else, reads no project and writes no file: the person pastes a theme.style in the page and copies it back.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex >= 0 ? Number(args[portIndex + 1]) : 5252;
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('aliens-theme: --port takes a number from 1 to 65535.');
  process.exit(1);
}
const types = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8' };
const served = new Set(['studio.html', 'boot.mjs', 'studio.mjs', 'contract.mjs', 'session.mjs', 'color.mjs', 'palettes.mjs', 'suggest.mjs', 'preview.mjs', 'i18n.mjs', 'template.mjs']);

const server = createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)).replace(/^[/\\]+/, '') || 'studio.html';
  if (request.method !== 'GET' || !served.has(path)) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
    return;
  }
  const body = await readFile(join(root, path));
  response.writeHead(200, { 'content-type': types[extname(path)], 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:" }).end(body);
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `aliens-theme: port ${port} is in use; try --port <number>.` : `aliens-theme: ${error.message}`);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => console.log(`Aliens Theme editor on http://localhost:${port} (Ctrl+C stops it)`));
