// Static server for the tests: node tools/serve.mjs [port]
// (python -m http.server refuses connections when several test browsers load at once)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join, normalize, sep } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url)), port = +process.argv[2] || 8765;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.css': 'text/css', '.json': 'application/json' };
createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(root, path)); if (!file.startsWith(normalize(root + sep))) throw new Error('outside');
    let body = await readFile(file); if (process.env.API !== undefined && file.endsWith(join('src', 'config.js'))) body = String(body).replace(/const API = '[^']*'/, `const API = '${process.env.API}'`); /* API=http://localhost:9000: the app talks to a server on this computer */ res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
}).listen(port, 'localhost', 511, () => console.log(`http://localhost:${port}/index.html`));
