// THE CHRISTMAS SIGN — the art behind + on the NEON sign (Grok's — "Art created with Grok"; the leaves' builder's twin, scripts/build-
// thanksgiving-leaves.mjs): RAW ART OFF GIT — the sources are read from NS_ART_SRC\christmas-sign (scripts/art-src.mjs: a missing one stops the
// build, saying where it looked) → assets/city/christmas/: sign.webp + sign.json (the fir pieces, the C9 bulbs OFF / ON, the wire) and
// hat.webp (the santa hat's BACK + FRONT parts, day + night). Loaded only in the season, after the reveal (screens/harbor/xmas-sign.js).
//   THE LIME     the fir pieces' despill left a lime line on every edge + in the gaps between needles. Their own greens' excess g − max(r, b) tops
//                out ~45 (measured: the 99th percentile of the opaque pixels, per piece); what is above that is SPILL: its alpha goes down by
//                how much of it there is, its colour becomes the piece's own inner green a few pixels in (dark), + a 1 px alpha erosion
//   THE HAT      the split: the opening's UPPER edge (the near brim's lower hem, found in the day art: where the red inside begins, column by
//                column) parts the hat — FRONT = all above it (crown, tip, pompom, the near brim), BACK = the whole lower hat (the dark inside +
//                the far lip): the tube is drawn between them. THE NIGHT FUR: Grok's relight on the velvet + at the brim's + pompom's
//                bottom edge; up the fur it fades back toward the day's white in night light
//   node scripts/build-christmas-sign.mjs "<browser>" [--qa <dir>]   (no server needed) — then node scripts/build-file-hashes.mjs
import puppeteer from '../tests/integration/kit/puppeteer.mjs';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { rawSource } from './art-src.mjs';

const BROWSER = process.argv[2], qi = process.argv.indexOf('--qa'), QA = qi > 0 ? process.argv[qi + 1] : null;
const OUT = new URL('../assets/city/christmas/', import.meta.url);
const load = f => `data:image/png;base64,${readFileSync(rawSource(`art/christmas-sign/${f}`)).toString('base64')}`;
const COLS = ['red', 'green', 'blue', 'amber', 'white'];
// the cells: [name, file, the long side in the atlas (px)] — a piece never drawn above its cell at 3× on a phone (xmas-sign.js#SIZES)
const FIR = [['run', 'garland/fir-01-straight-run.png', 460], ['curve', 'garland/fir-02-gentle-curve.png', 460], ['deep', 'garland/fir-03-deep-curve.png', 420],
  ['branch', 'garland/fir-04-sprig-branched.png', 300], ['bunch', 'garland/fir-05-sprig-bunch.png', 300], ['tip', 'garland/fir-06-loose-tip.png', 230], ['trio', 'garland/fir-07-loose-tips-trio.png', 190]];
const BULB = 104, WIRE = 150, HATH = 250;
const src = { fir: FIR.map(([n, f, s]) => [n, load(f), s]), bulbs: COLS.flatMap(c => ['off', 'on'].map(k => [`${c}-${k}`, load(`bulbs/c9-${c}-${k}.png`)])),
  wire: [['wire-a', load('wire/wire-straight.png')], ['wire-b', load('wire/wire-curved.png')]], day: load('santa-hat/santa-hat-day.png'), night: load('santa-hat/santa-hat-night.png') };

const b = await puppeteer.launch({ executablePath: BROWSER, headless: 'new', protocolTimeout: 600000 });
const p = await b.newPage();
await p.setContent('<!doctype html><title>build</title>');
const res = await p.evaluate(async (src, K, wantQa) => {
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const C2 = c => c.getContext('2d', { willReadFrequently: true });
  const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = u; });
  const data = i => { const c = cv(i.width, i.height), x = C2(c); x.drawImage(i, 0, 0); return { c, x, d: x.getImageData(0, 0, c.width, c.height), W: c.width, H: c.height }; };
  const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
  const stats = [];

  // ---- THE LIME out of a piece (greenSafe: a green bulb keeps its own greens)
  function clean(S, { limit, span, name, erode = 1 }) {
    const { W, H, d } = S, px = d.data, n = W * H, ex = new Float32Array(n), a0 = new Uint8Array(n);
    for (let q = 0; q < n; q++) { const i = q * 4; a0[q] = px[i + 3]; ex[q] = px[i + 1] - Math.max(px[i], px[i + 2]); }
    let before = 0; for (let q = 0; q < n; q++) if (a0[q] > 20 && ex[q] > limit + 25) before++;
    // the distance to the transparency (rings 1…4; 9 = inside)
    const ring = new Uint8Array(n); for (let q = 0; q < n; q++) ring[q] = a0[q] > 16 ? 9 : 0;
    for (let k = 1; k <= 4; k++) for (let q = 0; q < n; q++) {
      if (ring[q] !== 9) continue;
      const xx = q % W, yy = (q / W) | 0;
      if ((xx > 0 && ring[q - 1] < k) || (xx < W - 1 && ring[q + 1] < k) || (yy > 0 && ring[q - W] < k) || (yy < H - 1 && ring[q + W] < k)) ring[q] = k;
    }
    // the piece's own clean colours, spread outward: a pull-push over the clean inner pixels (opaque, no spill, ≥ 3 px in)
    const lv = []; { let w = W, h = H, c = new Float32Array(n * 4);
      for (let q = 0; q < n; q++) { const i = q * 4; if (a0[q] > 235 && ex[q] <= limit && ring[q] > 2) { c[i] = px[i]; c[i + 1] = px[i + 1]; c[i + 2] = px[i + 2]; c[i + 3] = 1; } }
      lv.push({ w, h, c });
      while (w > 2 && h > 2 && lv.length < 9) {
        const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), c2 = new Float32Array(w2 * h2 * 4), P = lv[lv.length - 1];
        for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const i = (y * P.w + x) * 4, j = ((y >> 1) * w2 + (x >> 1)) * 4, wt = P.c[i + 3]; c2[j] += P.c[i] * wt; c2[j + 1] += P.c[i + 1] * wt; c2[j + 2] += P.c[i + 2] * wt; c2[j + 3] += wt; }
        for (let j = 0; j < c2.length; j += 4) if (c2[j + 3] > 0) { c2[j] /= c2[j + 3]; c2[j + 1] /= c2[j + 3]; c2[j + 2] /= c2[j + 3]; c2[j + 3] = Math.min(1, c2[j + 3]); }
        lv.push({ w: w2, h: h2, c: c2 }); w = w2; h = h2;
      } }
    const inner = q => { let x = q % W, y = (q / W) | 0; for (let l = 1; l < lv.length; l++) { x >>= 1; y >>= 1; const j = (y * lv[l].w + x) * 4; if (lv[l].c[j + 3] > 0.5) return lv[l].c.subarray(j, j + 3); } return null; };
    const at = new Float32Array(n);
    for (let q = 0; q < n; q++) {
      if (!a0[q]) continue;
      const i = q * 4, t = clamp((ex[q] - limit) / span, 0, 1), k = ring[q] <= 4 ? ring[q] : 9;
      let a = a0[q] / 255;
      if (t > 0 || k <= 3) {
        const c = inner(q), m = Math.max(clamp(t * 3, 0, 1), k === 1 ? 0.85 : k === 2 ? 0.6 : k === 3 ? 0.3 : 0);
        if (c) { const dark = k <= 2 || t > 0.3 ? 0.82 : 0.92; px[i] = px[i] * (1 - m) + c[0] * dark * m; px[i + 1] = px[i + 1] * (1 - m) + c[1] * dark * m; px[i + 2] = px[i + 2] * (1 - m) + c[2] * dark * m; }
        a *= 1 - 0.8 * t;
      }
      // (whatever is left above the piece's own limit is pulled down to it)
      const lim = Math.max(px[i], px[i + 2]) + limit; if (px[i + 1] > lim) px[i + 1] = lim;
      at[q] = a;
    }
    let after = 0;
    for (let q = 0; q < n; q++) {
      const i = q * 4; let a = at[q];
      if (erode && a > 0) { const x = q % W, y = (q / W) | 0; let mn = a; if (x > 0) mn = Math.min(mn, at[q - 1]); if (x < W - 1) mn = Math.min(mn, at[q + 1]); if (y > 0) mn = Math.min(mn, at[q - W]); if (y < H - 1) mn = Math.min(mn, at[q + W]); a = a * (1 - 0.7 * erode) + mn * 0.7 * erode; }
      px[i + 3] = a < 0.03 ? 0 : Math.round(a * 255);
      if (px[i + 3] > 20 && px[i + 1] - Math.max(px[i], px[i + 2]) > limit + 25) after++;
    }
    S.x.putImageData(d, 0, 0);
    stats.push(`${name}: spill px ${before} → ${after} (own limit ${limit.toFixed(0)})`);
    return S;
  }
  const limitOf = S => { const v = [], px = S.d.data; for (let i = 0; i < px.length; i += 16) if (px[i + 3] > 250) v.push(px[i + 1] - Math.max(px[i], px[i + 2])); v.sort((a, z) => a - z); return v[Math.floor(v.length * 0.97)]; };
  // ---- trim + a clean downscale (halvings) to the long side `to`
  function box(S, x0 = 0, x1 = S.W - 1) { const px = S.x.getImageData(0, 0, S.W, S.H).data; let a = 1e9, t = 1e9, z = -1, m = -1; for (let y = 0; y < S.H; y++) for (let x = x0; x <= x1; x++) if (px[(y * S.W + x) * 4 + 3] > 10) { if (x < a) a = x; if (x > z) z = x; if (y < t) t = y; if (y > m) m = y; } return [a, t, z - a + 1, m - t + 1]; }
  function fit(c, [bx, by, bw, bh], k) {
    let s = cv(bw + 4, bh + 4); s.getContext('2d').drawImage(c, bx - 2, by - 2, bw + 4, bh + 4, 0, 0, bw + 4, bh + 4);
    while (s.width * 0.5 > (bw + 4) * k * 1.05) { const h = cv(Math.round(s.width / 2), Math.round(s.height / 2)), x = h.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, h.width, h.height); s = h; }
    const f = cv(Math.max(1, Math.round((bw + 4) * k)), Math.max(1, Math.round((bh + 4) * k))), x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, f.width, f.height); return f;
  }
  const cells = [], qa = []; let runMean = null;
  for (const [name, u, to] of src.fir) {
    const im = await img(u), raw = data(im), S = data(im);
    clean(S, { limit: limitOf(S), span: 90, name });
    // ONE GREENERY: the sprigs + tips came back olive-brown (Grok's despill) beside the runs' deep green — 65 % of the way to the run's mean
    { const px = S.x.getImageData(0, 0, S.W, S.H), d = px.data, m = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; n++; }
      for (let c = 0; c < 3; c++) m[c] /= n;
      if (!runMean) runMean = m; else { const g = m.map((v, c) => 1 + 0.65 * (runMean[c] / v - 1)); for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, d[i + c] * g[c]); S.x.putImageData(px, 0, 0); } }
    if (name === 'trio') {
      // the three tips: the empty columns between them
      const px = S.x.getImageData(0, 0, S.W, S.H).data, col = new Uint8Array(S.W); for (let x = 0; x < S.W; x++) for (let y = 0; y < S.H; y++) if (px[(y * S.W + x) * 4 + 3] > 60) { col[x] = 1; break; }
      const runs = []; let s0 = -1; for (let x = 0; x <= S.W; x++) { if (x < S.W && col[x]) { if (s0 < 0) s0 = x; } else if (s0 >= 0) { if (x - s0 > 60) runs.push([s0, x - 1]); s0 = -1; } }
      if (runs.length !== 3) throw new Error(`fir-07: ${runs.length} tips found (wanted 3)`);
      runs.forEach(([a, z], i) => { const bb = box(S, a, z); cells.push({ name: `tip-${'abc'[i]}`, c: fit(S.c, bb, to / Math.max(bb[2], bb[3])) }); });
    } else { const bb = box(S); cells.push({ name, c: fit(S.c, bb, to / Math.max(bb[2], bb[3])) }); }
    if (wantQa) { const bb = box(raw); qa.push([name, raw.c, S.c, bb]); }
  }
  // the bulbs: the same crop for all ten (the swap has no offset): 200 × 410 whole. A light edge clean only (the rim's green screen), the
  // green ones' own greens kept: only ring 1–2 recoloured by the inner colour (limit high)
  for (const [name, u] of src.bulbs) { const S = data(await img(u)); clean(S, { limit: /green/.test(name) ? 150 : 24, span: 120, name, erode: 0.6 }); cells.push({ name, c: fit(S.c, [2, 2, S.W - 4, S.H - 4], K.BULB / S.H) }); }
  for (const [name, u] of src.wire) { const S = data(await img(u)); clean(S, { limit: 26, span: 90, name }); const bb = box(S); cells.push({ name, c: fit(S.c, bb, K.WIRE / bb[2]) }); }

  // ---- THE ATLAS: shelves, tallest first
  function pack(list, W) {
    const L = list.slice().sort((a, z) => z.c.height - a.c.height); let x = 2, y = 2, sh = 0; const at = {};
    for (const o of L) { if (x + o.c.width + 2 > W) { x = 2; y += sh + 4; sh = 0; } at[o.name] = [x, y, o.c.width, o.c.height]; x += o.c.width + 4; sh = Math.max(sh, o.c.height); }
    const A = cv(W, y + sh + 2), ax = A.getContext('2d'); for (const o of L) ax.drawImage(o.c, at[o.name][0], at[o.name][1]); return { A, at };
  }
  const { A, at } = pack(cells, 960);

  // ---- THE HAT
  const D = data(await img(src.day)), N = data(await img(src.night)), W = D.W, H = D.H, dp = D.d.data, np = N.d.data;
  // the opening's upper edge, column by column: where the red inside begins under the near brim (the day art)
  const red = (x, y) => { const i = (y * W + x) * 4; return dp[i + 3] > 200 && dp[i] - dp[i + 1] > 42; };
  const top = new Float32Array(W).fill(-1); let oL = 1e9, oR = -1;
  for (let x = 130; x < 770; x++) { for (let y = 945; y < 1185; y++) { let k = 0; for (let j = 0; j < 8; j++) if (red(x, Math.min(H - 1, y + j))) k++; if (k >= 7) { top[x] = y; if (x < oL) oL = x; if (x > oR) oR = x; break; } } }
  // (a median + a mean over ± 14 px: the hairs stay a soft edge, no teeth)
  const med = new Float32Array(W); for (let x = oL; x <= oR; x++) { const v = []; for (let j = -14; j <= 14; j++) { const q = clamp(x + j, oL, oR); if (top[q] >= 0) v.push(top[q]); } v.sort((a, z) => a - z); med[x] = v[v.length >> 1]; }
  const hem = x => (x <= oL ? med[oL] + (oL - x) * 0.05 : x >= oR ? med[oR] + (x - oR) * 0.18 : (() => { let s = 0, k = 0; for (let j = -10; j <= 10; j++) { const q = clamp(Math.round(x + j), oL, oR); s += med[q]; k++; } return s / k; })());
  const hemAt = Float32Array.from({ length: W }, (_, x) => hem(x));
  // the fur's lower outline per column (the light from below: the distance up from it) + the pompom's
  const low = new Float32Array(W).fill(-1); for (let x = 0; x < W; x++) for (let y = H - 1; y > 640; y--) if (dp[(y * W + x) * 4 + 3] > 120) { low[x] = y; break; }
  const isPom = (x, y) => x > 840 && y > 385 && y < 625;
  const pomLow = new Float32Array(W).fill(-1); for (let x = 840; x < W; x++) for (let y = 625; y > 390; y--) if (dp[(y * W + x) * 4 + 3] > 120) { pomLow[x] = y; break; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (!dp[i + 3]) continue;
    const mx = Math.max(dp[i], dp[i + 1], dp[i + 2]), mn = Math.min(dp[i], dp[i + 1], dp[i + 2]);
    const fur = clamp(1 - ((mx - mn) / Math.max(1, mx) - 0.12) / 0.2, 0, 1) * clamp((mx - 60) / 60, 0, 1);
    if (fur <= 0) continue;
    const pom = isPom(x, y);
    // up from the fur's lower edge: 0 at it, 1 at the top of the brim (~ 420 px) / of the pompom (~ 200 px)
    const u = pom ? clamp((pomLow[x] - y) / 150, 0, 1) : clamp((low[x] - y) / 400, 0, 1);
    const pink = pom ? Math.pow(1 - u, 2.2) : 0.12 + 0.88 * Math.pow(1 - u, 1.7);
    const k = (pom ? 0.6 : 0.64 + 0.1 * (1 - u)), w = [dp[i] * k * 0.97, dp[i + 1] * k * 0.92, dp[i + 2] * k * 1.0], m = fur * (1 - pink);
    for (let c = 0; c < 3; c++) np[i + c] = np[i + c] * (1 - m) + w[c] * m;
  }
  const beforeN = data(await img(src.night));
  N.x.putImageData(N.d, 0, 0);
  // a faint dark / pink speck line on the silhouette (the cut's noise): the same 1 px erosion as the rest, the same alpha for both
  const ero = Sx => { const px = Sx.d.data, a = new Uint8Array(W * H); for (let q = 0; q < a.length; q++) a[q] = dp[q * 4 + 3]; for (let q = 0; q < a.length; q++) { const x = q % W, y = (q / W) | 0; let m = a[q]; if (x) m = Math.min(m, a[q - 1]); if (x < W - 1) m = Math.min(m, a[q + 1]); if (y) m = Math.min(m, a[q - W]); if (y < H - 1) m = Math.min(m, a[q + W]); Sx._ = Sx._ || new Uint8Array(W * H); Sx._[q] = m; } for (let q = 0; q < a.length; q++) px[q * 4 + 3] = Sx._[q]; };
  ero(N); for (let q = 0; q < W * H; q++) dp[q * 4 + 3] = N._[q]; N.x.putImageData(N.d, 0, 0); D.x.putImageData(D.d, 0, 0);
  const part = (S, front) => {
    const c = cv(W, H), x = C2(c); x.drawImage(S.c, 0, 0); const im = x.getImageData(0, 0, W, H), px = im.data;
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const i = (y * W + xx) * 4; if (!px[i + 3]) continue; if (front) { const u = hemAt[xx] - y, rd = clamp((dp[i] - dp[i + 1] - 22) / 40, 0, 1); const f = 14 + 70 * clamp(Math.max(oL + 30 - xx, xx - (oR - 30)) / 40, 0, 1); /* (round the brim's two sides: a long fade — no seam where the far lip's light meets the near brim) */ px[i + 3] *= clamp((u + 16) / f, 0, 1) * (u < 60 && y > 880 ? 1 - rd : 1); } else px[i + 3] *= clamp((y - 700) / 40, 0, 1); }
    x.putImageData(im, 0, 0); return c;
  };
  const kH = K.HATH / H, hats = [['front-day', D, true], ['front-night', N, true], ['back-day', D, false], ['back-night', N, false]].map(([name, S, f]) => ({ name, c: fit(part(S, f), f ? [2, 2, W - 4, H - 4] : [2, 702, W - 4, H - 704], kH) }));
  const HP = pack(hats, 480);
  // the seating, in the hat's own cell px (the whole hat: W·k × H·k): the opening's centre, its width, the hem's polyline (the tube goes under it)
  const hemPts = []; for (let x = oL; x <= oR; x += 20) hemPts.push([+(x * kH).toFixed(1), +(hemAt[x] * kH).toFixed(1)]);
  const hat = { w: +(W * kH).toFixed(2), h: +(H * kH).toFixed(2), backY: +(700 * kH).toFixed(2), open: { x: +(432 * kH).toFixed(2), y: +(1076 * kH).toFixed(2), w: +(631 * kH).toFixed(2), d: +(144 * kH).toFixed(2), tilt: 15 }, hem: hemPts, rects: HP.at };
  const out = { webp: A.toDataURL('image/webp', 0.86), size: [A.width, A.height], rects: at, hatWebp: HP.A.toDataURL('image/webp', 0.9), hatSize: [HP.A.width, HP.A.height], hat, stats };
  if (wantQa) {
    out.qa = {};
    for (const [bgName, bg] of [['black', '#000'], ['pink', '#ff2e97']]) {
      // every fir piece, before | after, a 3× crop of its left end + the atlas at 2×
      const q = cv(1320, qa.length * 330), x = q.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, q.width, q.height); x.imageSmoothingEnabled = false;
      qa.forEach(([, r, s, bb], i) => { x.drawImage(r, bb[0], bb[1] + bb[3] * 0.25, 215, 106, 0, i * 330, 645, 318); x.drawImage(s, bb[0], bb[1] + bb[3] * 0.25, 215, 106, 660, i * 330, 645, 318); });
      out.qa[`fringe-${bgName}`] = q.toDataURL('image/png');
      const a = cv(A.width, A.height), ax = a.getContext('2d'); ax.fillStyle = bg; ax.fillRect(0, 0, a.width, a.height); ax.drawImage(A, 0, 0); out.qa[`atlas-${bgName}`] = a.toDataURL('image/png');
      const hq = cv(W * 1.2, H * 0.6), hx = hq.getContext('2d'); hx.fillStyle = bg; hx.fillRect(0, 0, hq.width, hq.height); hx.drawImage(beforeN.c, 0, 0, W * 0.6, H * 0.6); hx.drawImage(N.c, W * 0.6, 0, W * 0.6, H * 0.6); out.qa[`hat-${bgName}`] = hq.toDataURL('image/png');
      const pq = cv(HP.A.width * 2, HP.A.height * 2), px2 = pq.getContext('2d'); px2.fillStyle = bg; px2.fillRect(0, 0, pq.width, pq.height); px2.drawImage(HP.A, 0, 0, pq.width, pq.height); out.qa[`hatparts-${bgName}`] = pq.toDataURL('image/png');
    }
  }
  return out;
}, src, { BULB, WIRE, HATH }, !!QA);
await b.close();
mkdirSync(OUT, { recursive: true });
const buf = u => Buffer.from(u.split(',')[1], 'base64');
writeFileSync(new URL('sign.webp', OUT), buf(res.webp));
writeFileSync(new URL('hat.webp', OUT), buf(res.hatWebp));
writeFileSync(new URL('sign.json', OUT), JSON.stringify({ v: 1, size: res.size, rects: res.rects, hat: res.hat }) + '\n');
if (QA) { mkdirSync(QA, { recursive: true }); for (const [k, v] of Object.entries(res.qa)) writeFileSync(`${QA}/${k}.png`, buf(v)); }
for (const s of res.stats) console.log(s);
console.log(`atlas ${res.size.join('×')} ${Math.round(buf(res.webp).length / 1024)} KB · hat ${res.hatSize.join('×')} ${Math.round(buf(res.hatWebp).length / 1024)} KB → assets/city/christmas/`);
