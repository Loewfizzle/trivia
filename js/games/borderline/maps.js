// BORDERLINE — THE MAP FILES (docs/borderline.md "THE MAPS"): what scripts/build-borderline-maps.py wrote, read back. Nothing is worked out here: numbers are copied to where the
// GPU wants them. Every address goes through ONE place (`file`); a file that fails is asked for once more.
const BASE = new URL('../../../assets/borderline/', import.meta.url);
export const file = name => new URL(name, BASE).href;
async function get(name, as) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(file(name)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return await r[as](); } catch (e) { if (i) throw e; await new Promise(k => setTimeout(k, 400)); }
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
/** the raised block: the top as it is; the walls = its rim twice (low, high) with a normal that looks out, eased over its neighbours */
export function blockOf(bin) {
  const v = bin.part('v', Int16Array), f = bin.part('f', Uint16Array), r = bin.part('r', Int16Array), H = bin.head, S = H.bs / 32767, C = H.c, n = r.length / 3;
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
const bitmap = async name => createImageBitmap(await get(name, 'blob'), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
/** the whole globe: everything the opener needs */
export async function loadWorld() {
  const [bin, id, lights, relief, maps] = await Promise.all([get('world.bin', 'arrayBuffer'), bitmap('world-id.png'), bitmap('lights.webp'), bitmap('relief.webp'), get('maps.json', 'json')]);
  const b = parseBin(bin), grid = new Uint8Array(360 * 180); maps.grid.forEach((row, y) => { let x = 0; for (let i = 0; i < row.length; i += 2) { grid.fill(row[i + 1], y * 360 + x, y * 360 + x + row[i]); x += row[i]; } });
  const byName = new Map(Object.entries(maps.countries).map(([code, [id_, name, lat, lon]]) => [name, { code, id: id_, lat, lon }]));
  return {
    lines: segments(b.part('p', Int16Array), b.part('a', Uint16Array)), id, lights, relief,
    country: name => byName.get(name) || null, city: name => { const q = maps.cities[name]; return q ? { code: q[0], lat: q[1], lon: q[2] } : null; },
    /** who is at a place (radians): a country's number, 0 = the sea */
    who(lon, lat) { const x = Math.floor(((lon * 180 / Math.PI + 180) % 360 + 360) % 360), y = Math.max(0, Math.min(179, Math.floor(90 - lat * 180 / Math.PI))); return grid[y * 360 + x]; },
  };
}
export async function loadStop(key) {
  const [buf, id, wide, sdf] = await Promise.all([get(`c/${key}.bin`, 'arrayBuffer'), bitmap(`c/${key}-id.png`), bitmap(`c/${key}-wide.png`), bitmap(`c/${key}-sdf.png`)]), b = parseBin(buf);
  return { key, head: b.head, lines: segments(b.part('p', Int16Array), b.part('a', Uint16Array)), wide: segments(b.part('wp', Int16Array), b.part('wa', Uint16Array)), block: blockOf(b), id, wideId: wide, sdf };
}
/** the flat map: its four sheets, as the bake wrote them */
export const sheetsOf = (bin, names) => Object.fromEntries(names.map(n => [n, { v: bin.part(`${n}.v`, Int16Array), x: bin.part(`${n}.x`, Int16Array), i: bin.part(`${n}.i`, Uint8Array), f: bin.part(`${n}.f`, Uint16Array), l: bin.part(`${n}.l`, Int16Array), y: bin.part(`${n}.y`, Int16Array), a: bin.part(`${n}.a`, Uint16Array) }]));
export async function loadUsa() {
  const [buf, info, sdf, lights] = await Promise.all([get('usa.bin', 'arrayBuffer'), get('usa.json', 'json'), bitmap('usa-sdf.webp'), bitmap('usa-lights.webp')]);
  return { info, sheets: sheetsOf(parseBin(buf), Object.keys(info.sheets)), sdf, lights };
}
