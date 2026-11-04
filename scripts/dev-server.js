// Local development server: serves public/ and runs the api/ functions the same way Vercel does.
//   npm run dev
// With no RAIA_AGENT_KEY it uses the mock raia, and with no Upstash settings it keeps data in memory.
import http from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (value && !process.env[m[1]]) process.env[m[1]] = value;
  }
}
loadEnvFile(path.join(root, '.env.local'));
loadEnvFile(path.join(root, '.env'));

if (!process.env.RAIA_AGENT_KEY) {
  const { startMockRaia } = await import('./mock-raia.js');
  const mock = await startMockRaia(0);
  process.env.RAIA_API_BASE = mock.url;
  process.env.RAIA_AGENT_KEY = 'mock-key';
  console.log(`No RAIA_AGENT_KEY set, so the mock raia at ${mock.url} does the judging.`);
}
process.env.CRON_SECRET ||= 'dev-cron-secret';

const vercelConfig = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const globalHeaders = vercelConfig.headers?.find((h) => h.source === '/(.*)')?.headers || [];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function withGlobalHeaders(headers) {
  for (const { key, value } of globalHeaders) headers[key] = value;
  return headers;
}

async function serveStatic(res, url) {
  // Same redirects as vercel.json (only the query-based kind this site uses).
  for (const r of vercelConfig.redirects || []) {
    const q = (r.has || []).every((h) => h.type === 'query' && url.searchParams.has(h.key));
    const src = r.source.replace(/\/:path\*$/, '');
    const pathOk = url.pathname === r.source || (r.source.endsWith('/:path*') && url.pathname.startsWith(`${src}/`));
    if (pathOk && q) {
      res.writeHead(307, withGlobalHeaders({ Location: r.destination }));
      return res.end();
    }
  }
  let rel = decodeURIComponent(url.pathname);
  // A folder without its trailing slash goes to the slash version, as on Vercel.
  if (!rel.endsWith('/') && !path.extname(rel) && existsSync(path.join(publicDir, rel, 'index.html'))) {
    res.writeHead(308, withGlobalHeaders({ Location: `${rel}/${url.search}` }));
    return res.end();
  }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(publicDir, rel));
  if (!file.startsWith(publicDir) || !existsSync(file)) {
    res.writeHead(404, withGlobalHeaders({ 'Content-Type': 'text/plain' }));
    return res.end('Not found');
  }
  const body = await readFile(file);
  res.writeHead(200, withGlobalHeaders({ 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }));
  res.end(body);
}

async function handleApi(req, res, url) {
  const rel = url.pathname.replace(/\/+$/, '').slice(1);
  const file = path.join(root, `${rel}.js`);
  if (!/^api\/[a-z0-9/_-]+$/i.test(rel) || !existsSync(file)) {
    res.writeHead(404, withGlobalHeaders({ 'Content-Type': 'application/json' }));
    return res.end(JSON.stringify({ error: 'not_found' }));
  }
  const mod = await import(pathToFileURL(file).href);
  const handler = mod[req.method];
  if (typeof handler !== 'function') {
    res.writeHead(405, withGlobalHeaders({ Allow: Object.keys(mod).filter((k) => /^[A-Z]+$/.test(k)).join(', ') }));
    return res.end('Method not allowed');
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
  if (!headers.has('x-real-ip')) headers.set('x-real-ip', req.socket.remoteAddress || '127.0.0.1');
  const request = new Request(url, {
    method: req.method,
    headers,
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await handler(request);
  const out = Buffer.from(await response.arrayBuffer());
  res.writeHead(response.status, withGlobalHeaders(Object.fromEntries(response.headers.entries())));
  res.end(out);
}

const port = Number(process.env.PORT || 3000);
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  try {
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
    else await serveStatic(res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Dev server error. See the terminal for details.');
  }
});

server.listen(port, async () => {
  const base = `http://localhost:${server.address().port}`;
  console.log(`Deep Cut is running at ${base}`);
  if (process.env.DEV_AUTOSEED !== '0') {
    // Make today's game so the page has something to play.
    try {
      const r = await fetch(`${base}/api/cron/generate`, { headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` } });
      const data = await r.json();
      console.log(data.generated ? `Made a game for ${data.generated}.` : data.message || data.error);
    } catch (e) {
      console.log(`Could not make a starter game: ${e.message}`);
    }
  }
  console.log('Press Ctrl+C to stop. Local data resets when the server stops.');
});
