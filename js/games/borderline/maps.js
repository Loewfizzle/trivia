// BORDERLINE — THE MAP FILES (docs/borderline.md "THE MAPS"): what scripts/build-borderline-maps.py wrote, read back. Nothing is worked out here: numbers are copied to where the
// GPU wants them. Every address goes through ONE place (`file`); a file that fails, or stands still, is asked for once more.
import { homeOf } from './end-view.js';

const BASE = new URL('../../../assets/borderline/', import.meta.url);
export const file = name => new URL(name, BASE).href;
/** NO BYTE FOR 8 s = the line under this file is dead: it is given up and asked for again (a slow one that still brings something may take as long as it needs) */
export const QUIET_MS = 8000;
async function once(name, as) {
  const C = typeof AbortController === 'function' ? new AbortController() : null; let t = 0, stop; const quiet = new Promise((_, no) => { stop = () => { no(new Error(`${name}: nothing for ${QUIET_MS / 1000} s`)); if (C) C.abort(); }; }), on = () => { clearTimeout(t); t = setTimeout(stop, QUIET_MS); };
  const all = async () => {
    const r = await fetch(file(name), C ? { signal: C.signal } : undefined); if (!r.ok) throw new Error(`${name}: ${r.status}`); on(); if (!r.body || !r.body.getReader) return r[as]();
    const R = r.body.getReader(), parts = []; for (;;) { const { done, value } = await R.read(); if (done) break; on(); parts.push(value); }
    const b = new Blob(parts, { type: r.headers.get('content-type') || '' }); return as === 'blob' ? b : as === 'arrayBuffer' ? new Response(b).arrayBuffer() : JSON.parse(await new Response(b).text());
  };
  on(); try { return await Promise.race([all(), quiet]); } finally { clearTimeout(t); }
}
async function get(name, as) {
  for (let i = 0; ; i++) {
    try { return await once(name, as); } catch (e) { if (i) throw e; await new Promise(k => setTimeout(k, 400)); }
  }
}
/** a .bin → { head, part(key, Type) } (docs: the bake's `binfile`) */
export function parseBin(buf) {
  const dv = new DataView(buf); if (dv.getUint32(0, false) !== 0x424c3031) throw new Error('not a map file');
  const n = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n)));
  return { head, part: (k, T) => { const [at, len] = head.at[k]; return new T(buf, 8 + n + at, len / T.BYTES_PER_ELEMENT); } };
}
/** thin polylines (points + one row a line: how many, its two sides) → the two buffers one instance a segment reads: P = x y z, on? (and how far along: the dashes of a wrong pick) · I = side a, side b */
export function segments(p, arcs) {
  const n = p.length / 3, P = new Int16Array((n + 1) * 4), I = new Uint8Array((n + 1) * 4);
  for (let a = 0, i = 0, far = 0; a < arcs.length; a += 2) for (let k = 0, m = arcs[a]; k < m; k++, i++) {
    far = k ? far + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2], p[i * 3 + 2] - p[i * 3 - 1]) : 0;
    P[i * 4] = p[i * 3]; P[i * 4 + 1] = p[i * 3 + 1]; P[i * 4 + 2] = p[i * 3 + 2]; P[i * 4 + 3] = k < m - 1 ? 1 + Math.round(far) % 32766 : 0; I[i * 4] = arcs[a + 1] & 255; I[i * 4 + 1] = arcs[a + 1] >> 8;
  }
  return { P, I, n };
}
/** the bake's small whole numbers (`ints`: seven bits a byte, the sign in the lowest) → as many as there are */
export function ints(b) {
  const o = new Int32Array(b.length); let n = 0; for (let i = 0; i < b.length;) { let x = 0, k = 0, v; do { v = b[i++]; x |= (v & 127) << k; k += 7; } while (v > 127); o[n++] = x & 1 ? -(x >>> 1) - 1 : x >>> 1; } return o.subarray(0, n);
}
/** steps of `q` on the plane that touches the globe at the stop's middle, each from the one before → points of the globe, from that middle, `S` = 32767 */
function unflat(d, H, q, S) {
  const n = d.length / 2, o = new Int16Array(n * 3), { c, e, n: N } = H, k = 32767 / S; let x = 0, y = 0;
  for (let i = 0; i < n; i++) { x += d[i * 2]; y += d[i * 2 + 1]; const X = x * q, Y = y * q, Z = Math.sqrt(1 - X * X - Y * Y) - 1; for (let j = 0; j < 3; j++) o[i * 3 + j] = Math.round((c[j] * Z + e[j] * X + N[j] * Y) * k); } return o;
}
/** one country's file → { head, lines, wide, block, pics: { id, wide, sdf } (WebP bytes) } */
export function stopOf(buf) {
  const b = parseBin(buf), H = b.head, raw = k => b.part(k, Uint8Array), threes = a => { const o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i] / 32767, a[i + 1] / 32767, a[i + 2] / 32767]); return o; };
  const arcs = k => { const a = ints(raw(k)), o = new Uint16Array(a.length / 3 * 2); for (let i = 0, j = 0; i < a.length; i += 3) { o[j++] = a[i]; o[j++] = a[i + 1] | a[i + 2] << 8; } return o; };
  H.frame = threes(H.frame); H.hood = H.hood.map(([id, p]) => [id, threes(p)]);
  const v = unflat(ints(raw('v')), H, H.q, H.bs), d = ints(raw('f')), f = new Uint16Array(d.length); for (let i = 0, x = 0; i < d.length; i++) f[i] = x += d[i];
  const r = new Int16Array(H.rings.reduce((a, m) => a + m, 0) * 3); for (let i = 0, at = 0, to = 0; i < H.rings.length; i++) { r.set(v.subarray(at * 3, (at + H.rings[i]) * 3), to * 3); at += H.pv[i]; to += H.rings[i]; }      // (a part's rim = its first points)
  return { head: H, lines: segments(unflat(ints(raw('p')), H, H.q, H.ls), arcs('a')), wide: segments(unflat(ints(raw('wp')), H, H.wq, H.ws), arcs('wa')), block: blockOf(H, v, f, r), pics: { id: raw('id'), wide: raw('wide'), sdf: raw('sdf') } };
}
/** the raised block: the top as it is; the walls = its rim twice (low, high) with a normal that looks out, eased over its neighbours */
function blockOf(H, v, f, r) {
  const S = H.bs / 32767, C = H.c, n = r.length / 3;
  const W = new Float32Array(n * 2 * 7), F = new Uint32Array(n * 6), arcs = [], loop = [];
  let at = 0;
  for (const m of H.rings) {
    const P = i => { const k = (at + (i % m + m) % m) * 3; return [C[0] + r[k] * S, C[1] + r[k + 1] * S, C[2] + r[k + 2] * S]; };
    for (let i = 0; i < m; i++) {
      const p = P(i), a = P(i - 1), b = P(i + 1), u = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) || 1, v_ = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]) || 1, t = [0, 1, 2].map(j => (p[j] - a[j]) / u + (b[j] - p[j]) / v_), N = [t[1] * p[2] - t[2] * p[1], t[2] * p[0] - t[0] * p[2], t[0] * p[1] - t[1] * p[0]], l = Math.hypot(...N) || 1;
      for (let k = 0; k < 2; k++) { const o = ((at + i) * 2 + k) * 7; for (let j = 0; j < 3; j++) { W[o + j] = r[(at + i) * 3 + j]; W[o + 3 + j] = N[j] / l; } W[o + 6] = k; }
      const q = (at + i) * 2, z = (at + (i + 1) % m) * 2, o = (at + i) * 6; F[o] = q; F[o + 1] = z; F[o + 2] = q + 1; F[o + 3] = q + 1; F[o + 4] = z; F[o + 5] = z + 1;
    }
    for (let i = 0; i <= m; i++) { const k = (at + i % m) * 3; loop.push(r[k], r[k + 1], r[k + 2]); }
    arcs.push(m + 1, 0); at += m;
  }
  return { top: v, faces: f, walls: W, sides: F, rim: segments(loop, arcs) };
}
const PLAIN = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, bitmap = async name => createImageBitmap(await get(name, 'blob'), PLAIN);
/** the whole globe: everything the opener needs */
export async function loadWorld() {
  const [bin, id, lights, relief, maps] = await Promise.all([get('world.bin', 'arrayBuffer'), bitmap('world-id.png'), bitmap('lights.webp'), bitmap('relief.webp'), get('maps.json', 'json')]);
  const b = parseBin(bin), grid = new Uint8Array(360 * 180); maps.grid.forEach((row, y) => { let x = 0; for (let i = 0; i < row.length; i += 2) { grid.fill(row[i + 1], y * 360 + x, y * 360 + x + row[i]); x += row[i]; } });
  const byName = new Map(Object.entries(maps.countries).map(([code, [id_, name, lat, lon, un]]) => [name, { code, name, id: id_, lat, lon, un: !!un }])), byId = new Map([...byName.values()].map(c => [c.id, c]));
  const lines = segments(b.part('p', Int16Array), b.part('a', Uint16Array)), homes = new Map(); let pix = null;
  /** the globe's own picture of who is where (2048 × 1024), read once */
  function pixels() { if (pix) return pix; const W = id.width, H = id.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(id, 0, 0); const d = x.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; c.width = 0; return pix = { a, W, H }; }
  return {
    lines, id, lights, relief,
    country: name => byName.get(name) || null, countryOf: id_ => byId.get(id_) || null, byCode: code => { const q = maps.countries[code]; return q ? byName.get(q[1]) : null; }, city: name => { const q = maps.cities[name]; return q ? { code: q[0], lat: q[1], lon: q[2] } : null; },
    /** every country as THE CASINO SPIN needs it: { id, v (its middle, a direction), area (square degrees) } */
    places() { const a = new Float64Array(256); for (let y = 0; y < 180; y++) { const k = Math.cos((89.5 - y) * Math.PI / 180); for (let x = 0; x < 360; x++) a[grid[y * 360 + x]] += k; } return [...byId.values()].map(c => { const o = c.lon * Math.PI / 180, l = c.lat * Math.PI / 180; return { id: c.id, v: [Math.cos(l) * Math.sin(o), Math.sin(l), Math.cos(l) * Math.cos(o)], area: a[c.id] }; }).filter(p => p.area > 0.4); },
    /** a country's own land on the globe: { at, points } (end-view.js#homeOf) */
    home(name) { const c = byName.get(name); if (!c) return null; if (!homes.has(name)) homes.set(name, homeOf(grid, lines.P, lines.I, c.id, c.lon, c.lat)); return homes.get(name); },
    /** who is at a place (radians), sharp: from the globe's own picture (the names: names.js, study-show.js) */
    at(lon, lat) { const { a, W, H } = pixels(); return a[Math.max(0, Math.min(H - 1, Math.floor((0.5 - lat / Math.PI) * H))) * W + ((Math.floor((lon / 2 / Math.PI + 0.5) * W) % W) + W) % W]; },
    /** who is at a place (radians), roughly: a country's number, 0 = the sea */
    who(lon, lat) { const x = Math.floor(((lon * 180 / Math.PI + 180) % 360 + 360) % 360), y = Math.max(0, Math.min(179, Math.floor(90 - lat * 180 / Math.PI))); return grid[y * 360 + x]; },
  };
}
/** `who`: the wide picture once more, for the page's own use (512 × 512: which country stands where — the neighbours' names look for room on it) */
export async function loadStop(key) {
  const m = stopOf(await get(`c/${key}.bin`, 'arrayBuffer')), pic = k => createImageBitmap(new Blob([m.pics[k]], { type: 'image/webp' }), PLAIN), [id, wideId, sdf] = await Promise.all(['id', 'wide', 'sdf'].map(pic));
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(wideId, 0, 0, 512, 512); const px = x.getImageData(0, 0, 512, 512).data, who = new Uint8Array(512 * 512); for (let i = 0; i < who.length; i++) who[i] = px[i * 4]; c.width = 0;
  return { key, head: m.head, lines: m.lines, wide: m.wide, block: m.block, id, wideId, sdf, who };
}
/** the flat map: its four sheets, as the bake wrote them */
export const sheetsOf = (bin, names) => Object.fromEntries(names.map(n => [n, { v: bin.part(`${n}.v`, Int16Array), x: bin.part(`${n}.x`, Int16Array), i: bin.part(`${n}.i`, Uint8Array), f: bin.part(`${n}.f`, Uint16Array), l: bin.part(`${n}.l`, Int16Array), y: bin.part(`${n}.y`, Int16Array), a: bin.part(`${n}.a`, Uint16Array) }]));
export async function loadUsa() {
  const [buf, info, sdf, lights] = await Promise.all([get('usa.bin', 'arrayBuffer'), get('usa.json', 'json'), bitmap('usa-sdf.webp'), bitmap('usa-lights.webp')]);
  return { info, sheets: sheetsOf(parseBin(buf), Object.keys(info.sheets)), sdf, lights };
}
