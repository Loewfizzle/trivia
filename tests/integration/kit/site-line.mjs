// BOT BLITZ P4E — THE SITE AS A PHONE GETS IT, for the first-start measurement (botblitz-first.mjs) and for a pass that runs beside another one: a small HTTPS / HTTP/2 door in front of a local
// serve.mjs, with Vercel's own Cache-Control per path (vercel.json, through line-proxy.mjs), an ETag, brotli — and, when the emulators sit on other ports than 9000 / 9099, those two numbers
// rewritten in what the page is served (js/firebase.js names them; the boot bundle carries that file too). The line's speed is the browser's own throttle, never this file's.
//   startSite({ port, to, db, auth, h2 }) → { url, close, fail(re, n), slow(re, ms), asked }
import { createServer, request } from 'node:http';
import { createSecureServer } from 'node:http2';
import { createHash, X509Certificate } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliCompressSync, constants as Z } from 'node:zlib';
import { guardUrl } from './live-guard.mjs';
import { vercelCacheRules, cacheFor } from './line-proxy.mjs';

const TEXT = /javascript|json|css|html|svg|manifest/;
function cert() {
  const key = join(tmpdir(), 'ns-serve-h2.key'), crt = join(tmpdir(), 'ns-serve-h2.crt');
  if (!existsSync(key) || !existsSync(crt)) execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', crt, '-days', '30', '-subj', '/CN=localhost'], { stdio: 'ignore' });
  return { key: readFileSync(key), cert: readFileSync(crt) };
}
/** the browser's flag for this certificate. NEVER --ignore-certificate-errors: that browser keeps nothing in its cache, so every file is fetched twice */
export const trust = () => `--ignore-certificate-errors-spki-list=${createHash('sha256').update(new X509Certificate(cert().cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64')}`;
export function startSite({ port, to, db = 9000, auth = 9099, h2 = true }) {
  guardUrl(to, 'site-line.mjs'); const rules = vercelCacheRules(), packed = new Map(), asked = []; let bad = [], late = [];
  const swap = s => s.replaceAll('127.0.0.1:9000', `127.0.0.1:${db}`).replaceAll("'127.0.0.1', 9000", `'127.0.0.1', ${db}`).replaceAll('127.0.0.1:9099', `127.0.0.1:${auth}`);
  const up = (req, body) => new Promise((ok, no) => {
    const u = new URL(req.url, to), h = Object.fromEntries(Object.entries(req.headers).filter(([k]) => k[0] !== ':' && !/^(if-none-match|if-modified-since|accept-encoding|connection|host)$/.test(k)));
    const r = request(u, { method: req.method, headers: { ...h, host: u.host } }, a => { const p = []; a.on('data', d => p.push(d)); a.on('end', () => ok({ status: a.statusCode, headers: a.headers, body: Buffer.concat(p) })); a.on('error', no); }); r.on('error', no); r.end(body);
  });
  const answer = async (req, res) => {
    const path = req.url.split('?')[0], parts = []; req.on('data', d => parts.push(d)); await new Promise(r => req.on('end', r)); asked.push(req.url);
    const b = bad.find(q => q.n > 0 && q.re.test(path)); if (b) { b.n--; if (req.stream) req.stream.close(2); else req.socket.destroy(); return; }
    const l = late.find(q => q.re.test(path)); if (l) await new Promise(r => setTimeout(r, l.ms));
    let a; try { a = await up(req, Buffer.concat(parts)); } catch (e) { res.writeHead(502); res.end(String(e)); return; }
    const headers = Object.fromEntries(Object.entries(a.headers).filter(([k]) => !/^(content-length|transfer-encoding|content-encoding|connection|keep-alive|date)$/.test(k))); let body = a.body;
    if (!path.startsWith('/api/') && a.status === 200) {
      const text = TEXT.test(headers['content-type'] || ''); if (text && (db !== 9000 || auth !== 9099)) body = Buffer.from(swap(body.toString('utf8')));
      const tag = `"${createHash('sha1').update(body).digest('hex').slice(0, 20)}"`; headers.etag = tag; headers['cache-control'] = cacheFor(rules, path) || 'public, max-age=0, must-revalidate';
      if (req.headers['if-none-match'] === tag) { res.writeHead(304, { etag: tag, 'cache-control': headers['cache-control'] }); res.end(); return; }
      if (text && /\bbr\b/.test(req.headers['accept-encoding'] || '')) { if (!packed.has(tag)) packed.set(tag, brotliCompressSync(body, { params: { [Z.BROTLI_PARAM_QUALITY]: 9 } })); body = packed.get(tag); headers['content-encoding'] = 'br'; }
    }
    headers['content-length'] = body.length; res.writeHead(a.status, headers); res.end(body);
  };
  const go = (q, s) => answer(q, s).catch(() => { try { s.end(); } catch { /* gone */ } }), server = h2 ? createSecureServer({ ...cert(), allowHTTP1: true }, go) : createServer(go), open = new Set(); server.on('connection', s => { open.add(s); s.on('close', () => open.delete(s)); });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({
    url: `${h2 ? 'https' : 'http'}://localhost:${server.address().port}`, asked, close: () => new Promise(r => { for (const s of open) s.destroy(); server.close(() => r()); }),
    /** the next `n` asks for a path that matches fail · every one that matches is answered `ms` later */
    fail(re, n = 1) { if (!re) bad = []; else bad.push({ re, n }); }, slow(re, ms = 0) { if (!re) late = []; else late.push({ re, ms }); },
  })));
}
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('kit/site-line.mjs')) {
  const A = process.argv.slice(2), o = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
  const s = await startSite({ port: Number(o('port', 5291)), to: o('to', 'http://localhost:5173'), db: Number(o('db', 9000)), auth: Number(o('auth', 9099)), h2: !A.includes('--http') }); console.log(`THE SITE on ${s.url}`);
}
