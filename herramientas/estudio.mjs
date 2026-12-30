// Servidor local del estudio de fotos: node herramientas/estudio.mjs  →  http://localhost:5503/herramientas/estudio.html?foto=web
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tipos = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), f = path.join(raiz, decodeURIComponent(u.pathname));
  if (!f.startsWith(raiz + path.sep)) { r.writeHead(403); return r.end(); }
  if (q.method === 'POST') { // solo guarda imágenes dentro de img/ y solo desde esta misma página
    const n = u.searchParams.get('n') ?? '';
    if (q.headers.origin !== 'http://localhost:5503' || !/^[a-z0-9-]+\.(webp|jpg|json)$/.test(n)) { r.writeHead(400); return r.end(); }
    const t = []; q.on('data', d => t.push(d)).on('end', () => { fs.writeFileSync(path.join(raiz, 'img', n), Buffer.concat(t)); r.end('ok'); }); return;
  }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': tipos[path.extname(f)] ?? 'text/plain', 'cache-control': 'no-store' }); r.end(fs.readFileSync(f));
}).listen(5503, '127.0.0.1');
