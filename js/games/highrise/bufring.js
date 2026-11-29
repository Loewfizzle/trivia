// HIGH RISE — THE BUFFER RING (THE TAP BISECT, Nov 29 — docs/highrise.md "THE TAP BISECT"): `&buf=ring`'s candidate fix. A per-frame write of an
// instance attribute never lands in a buffer the GPU may still be drawing the last frame from: the mesh owns N full sets of GPU buffers and
// every write goes to the NEXT one (a write into a buffer in use is a wait inside the driver — iOS's known bufferSubData stall).
// HOW: N geometries that share the still attributes (position, normal, uv, the index) and each carry their OWN instanced attributes — over
// ONE and the same typed array, so whoever fills the numbers changes nothing. A geometry keeps its own vertex array in three.js: a turn is one
// bind, nothing is wired again, and NOTHING IS MADE IN A FRAME (ZERO GARBAGE). Same data, same picture.
// PURE of the game: three.js 0.160 is handed in. LAB ONLY today (bisect.js alone imports it); to go live: night.js makes one over its boxes and
// calls `next(nb)` in place of its four upRange() calls.

/** `mesh` · the names of its instanced attributes (an InstancedMesh's instanceMatrix comes along by itself) · N sets → { next(count), at(), dispose() } */
export function createBufRing(THREE, mesh, names, N = 3) {
  const g0 = mesh.geometry, m0 = mesh.isInstancedMesh ? mesh.instanceMatrix : null, sets = [];
  const twin = a => new THREE.InstancedBufferAttribute(a.array, a.itemSize, a.normalized, a.meshPerAttribute).setUsage(a.usage);
  for (let k = 0; k < N; k++) {
    let geo = g0;
    if (k) {
      geo = g0.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry();
      geo.index = g0.index;
      for (const n of Object.keys(g0.attributes)) geo.setAttribute(n, names.includes(n) ? twin(g0.attributes[n]) : g0.attributes[n]);
      if (g0.isInstancedBufferGeometry) geo.instanceCount = g0.instanceCount;
    }
    const m = m0 ? (k ? twin(m0) : m0) : null, attrs = names.map(n => geo.attributes[n]);
    if (m) attrs.push(m);
    sets.push({ geo, m, attrs });
  }
  let at = 0;
  return {
    /** the next set is the one drawn + written: its first `count` instances go to the GPU (−1 = all of them) */
    next(count) {
      at = at + 1 < N ? at + 1 : 0;
      const s = sets[at];
      mesh.geometry = s.geo; if (s.m) mesh.instanceMatrix = s.m;
      for (let i = 0; i < s.attrs.length; i++) { const a = s.attrs[i], u = a._updateRange; if (u) { u.offset = 0; u.count = count < 0 ? -1 : count * a.itemSize; } a.needsUpdate = true; }
    },
    at: () => at,
    /** back on the scene's own set (the scene disposes that one itself) */
    dispose() { mesh.geometry = g0; if (m0) mesh.instanceMatrix = m0; for (let k = 1; k < N; k++) sets[k].geo.dispose(); },
  };
}
