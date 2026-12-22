// THE LIVE LINE (ROOMS & MATCHES — BUG HUNT, Dec 22): a page served as the real site serves it — HTTP/2 + brotli — in front of scripts/serve.mjs, for a suite that
// measures a SLOW line. The plain server sends every file whole over HTTP/1.1, six at a time: on 3G a game's 60 modules (565 KB raw, ≈ 150 KB as sent) filled the
// line for seconds that no player waits. A throwaway certificate, made per run in the temp folder (openssl: Git's own on Windows), never in the repo.
//   const line = await liveLine('http://localhost:5173');   → { url, args: Chromium's flag, close() }
import http2 from 'node:http2'; import http from 'node:http';
import { createBrotliCompress, constants as Z } from 'node:zlib';
import { execFileSync } from 'node:child_process'; import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';

const OPENSSL = ['C:/Program Files/Git/usr/bin/openssl.exe', 'C:/Program Files/Git/mingw64/bin/openssl.exe'].find(existsSync) || 'openssl';
export async function liveLine(base) {
  const to = new URL(base), dir = mkdtempSync(join(tmpdir(), 'live-line-')), key = join(dir, 'k.pem'), cert = join(dir, 'c.pem');
  execFileSync(OPENSSL, ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert, '-days', '2', '-subj', '/CN=localhost'], { stdio: 'ignore' });
  const pem = { key: readFileSync(key), cert: readFileSync(cert) }; rmSync(dir, { recursive: true, force: true });
  const srv = http2.createSecureServer({ ...pem, allowHTTP1: true }, (q, r) => {
    const headers = { host: to.host }; for (const [k, v] of Object.entries(q.headers)) if (!k.startsWith(':') && k !== 'host') headers[k] = v;
    const ask = http.request({ host: to.hostname, port: to.port, path: q.url, method: q.method, headers }, a => {
      const out = { ...a.headers }; for (const k of ['connection', 'keep-alive', 'transfer-encoding']) delete out[k];
      if (a.statusCode !== 200 || out['content-encoding'] || !/javascript|json|css|html|svg/.test(out['content-type'] || '')) { r.writeHead(a.statusCode, out); a.pipe(r); return; }
      delete out['content-length']; r.writeHead(200, { ...out, 'content-encoding': 'br' });
      a.pipe(createBrotliCompress({ params: { [Z.BROTLI_PARAM_QUALITY]: 5 } })).pipe(r);
    });
    ask.on('error', () => { try { r.writeHead(502); r.end(); } catch { /* the page is gone */ } });
    r.on('error', () => {}); q.pipe(ask);
  });
  const open = new Set(); srv.on('sessionError', () => {}); srv.on('connection', c => { open.add(c); c.on('close', () => open.delete(c)); });
  srv.unref();   // (never the reason a suite stays up)
  await new Promise((ok, no) => { srv.once('error', no); srv.listen(0, ok); });
  return { url: `https://localhost:${srv.address().port}`, args: ['--ignore-certificate-errors'], close: () => { srv.close(); for (const c of open) c.destroy(); } };
}
