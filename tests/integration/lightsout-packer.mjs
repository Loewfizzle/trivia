// LIGHTS OUT P3 — THE PACKER IS DETERMINISTIC (docs/lightsout.md "THE PACKER"): scripts/build-lightsout-assets.py run TWICE into two fresh
// folders → every file byte-identical to the other run AND to what is committed under assets/lightsout/ (the manifest's sha256 too).
// Needs the delivery on this box (NS_ART_SRC\lightsout, else Downloads\grok\last-call) + Python with numpy + Pillow (`python -P -E`) — the
// Beelink's; the cloud has neither (tests/lightsout-models.test.mjs checks the committed files against the manifest there).
//   node tests/integration/lightsout-packer.mjs
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PY = process.env.PYTHON || 'python';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };

const runs = [];
for (let k = 0; k < 2; k++) {
  const out = mkdtempSync(join(tmpdir(), `lo-pack-${k}-`));
  const t = Date.now();
  const r = spawnSync(PY, ['-P', '-E', join(ROOT, 'scripts', 'build-lightsout-assets.py'), `--out=${out}`], { encoding: 'utf8' });
  ok(r.status === 0, `run ${k + 1}: the packer finished (${((Date.now() - t) / 1000).toFixed(1)} s)${r.status ? ` — ${(r.stderr || '').slice(-400)}` : ''}`);
  runs.push(out);
}
const files = d => walk(d).map(f => relative(d, f).replace(/\\/g, '/')).sort();
const A = files(runs[0]), B = files(runs[1]), C = files(join(ROOT, 'assets', 'lightsout'));
ok(JSON.stringify(A) === JSON.stringify(B), `both runs wrote the same ${A.length} files`);
ok(JSON.stringify(A) === JSON.stringify(C), `the committed folder holds exactly those files (${C.length})`);
let same = 0, sameRepo = 0;
for (const f of A) {
  const a = readFileSync(join(runs[0], f));
  if (B.includes(f) && a.equals(readFileSync(join(runs[1], f)))) same++; else console.log('  differs between the runs:', f);
  if (C.includes(f) && a.equals(readFileSync(join(ROOT, 'assets', 'lightsout', f)))) sameRepo++; else console.log('  differs from the committed file:', f);
}
ok(same === A.length, `RE-RUNNING GIVES BYTE-IDENTICAL OUTPUT: ${same} / ${A.length} files`);
ok(sameRepo === A.length, `the committed files ARE the packer's output: ${sameRepo} / ${A.length}`);
for (const d of runs) rmSync(d, { recursive: true, force: true });
console.log(`\n${checks - fails.length} / ${checks}${fails.length ? ` — FAILED: ${fails.join(' · ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
