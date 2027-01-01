// SIDEWAYS — THE UPLOAD RANGES (THE HITCH HUNT, docs/sideways.md "THE HITCH HUNT"). A buffer that changes a little a frame (a
// sprite born, a skid piece, a slice of the next road window, the towers laid again) hands the GPU ONLY the part that changed — three.js
// (r160) uploads an attribute WHOLE unless it carries update ranges. Its own `addUpdateRange` makes an object a call and its clear empties
// an array (garbage every frame: THE ZERO GARBAGE rule) — so a ranged buffer gets ITS OWN list, made once: an ARRAY-LIKE of range
// records the renderer reads (`length`, `[i].start`, `[i].count`) and a clear that only sets the length. NO three.js here (the unit tests
// read it).

/**
 * ranged(attr, max) → { add(start, count), whole() } — `attr` = a BufferAttribute or an InterleavedBuffer. `add` = these ELEMENTS
 * (floats, not items) changed: the next upload sends them (neighbours merge; past `max` ranges, ONE range over them all). `whole` = the
 * next upload sends the whole buffer (a new run, a reset) — noted as ONE range over all of it: an add() before that upload can never shrink it
 * (an EMPTY list meant "all", the first spark's add() made it "only me", and the warm-up's sprites stayed on the chip). Once it is up,
 * or the buffer is made, the list is empty again (three.js clears it after an update, never after the making).
 */
export function ranged(attr, max = 8) {
  const list = { length: 0 };
  for (let i = 0; i < max; i++) list[i] = { start: 0, count: 0 };
  attr.updateRanges = list;
  attr.clearUpdateRanges = attr.onUploadCallback = function clearRanges() { list.length = 0; };
  return {
    list,
    add(start, count) {
      if (!(count > 0)) return;
      const n = list.length;
      if (n) {
        const L = list[n - 1];
        if (L.start <= start && L.start + L.count >= start + count) { attr.needsUpdate = true; return; }
        if (L.start + L.count === start) { L.count += count; attr.needsUpdate = true; return; }
      }
      if (n >= max) {
        let lo = start, hi = start + count;
        for (let i = 0; i < n; i++) { const r = list[i]; if (r.start < lo) lo = r.start; if (r.start + r.count > hi) hi = r.start + r.count; }
        list[0].start = lo; list[0].count = hi - lo; list.length = 1;
      } else { list[n].start = start; list[n].count = count; list.length = n + 1; }
      attr.needsUpdate = true;
    },
    whole() { list[0].start = 0; list[0].count = attr.array.length; list.length = 1; attr.needsUpdate = true; },
  };
}

/**
 * THE UPLOAD METER (`?fps=2` — the test page + the lab): wraps a WebGL context's upload calls (bufferData · bufferSubData · texImage2D ·
 * texSubImage2D · texImage3D · texSubImage3D · compressed…) and counts the bytes + the calls of every frame. `frame(run)` closes one frame
 * (counted only while a run is on). Read: { frames, calls, bytes (this run's sums), maxBytes, maxCalls, last: [bytes, calls], big (frames
 * over 64 KB) }. Installed once a context; the wrapped calls do the same work (a counter add each).
 */
export function uploadMeter(gl) {
  const A = new Float64Array(8), LAST = new Float64Array(2);   // [0] this frame's bytes · [1] its calls · [2] frames · [3] calls · [4] bytes · [5] the most bytes · [6] the most calls · [7] frames over 64 KB
  const sizeOf = (args, from) => {
    for (let i = from; i < args.length; i++) { const v = args[i]; if (v && typeof v.byteLength === 'number') return v.byteLength; if (v && typeof v.width === 'number' && typeof v.height === 'number') return v.width * v.height * 4; }
    return 0;
  };
  const wrap = (name, from, subFrom) => {
    const f = gl && gl[name];
    if (typeof f !== 'function') return;
    gl[name] = function counted(...a) {
      let b = sizeOf(a, from);
      // (bufferSubData(target, offset, src, srcOffset, length) — WebGL2: only `length` elements of the source go up)
      if (subFrom != null && typeof a[subFrom] === 'number' && a[subFrom + 1] > 0 && a[subFrom - 1] && a[subFrom - 1].BYTES_PER_ELEMENT) b = a[subFrom + 1] * a[subFrom - 1].BYTES_PER_ELEMENT;
      else if (subFrom != null && typeof a[subFrom] === 'number' && a[subFrom - 1] && a[subFrom - 1].BYTES_PER_ELEMENT) b -= a[subFrom] * a[subFrom - 1].BYTES_PER_ELEMENT;
      A[0] += b; A[1]++;
      return f.apply(this, a);
    };
  };
  wrap('bufferData', 1); wrap('bufferSubData', 2, 3);
  for (const n of ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexSubImage2D']) wrap(n, 2);
  return {
    A,
    frame(run) {
      if (run) {
        A[2]++; A[3] += A[1]; A[4] += A[0];
        if (A[0] > A[5]) A[5] = A[0];
        if (A[1] > A[6]) A[6] = A[1];
        if (A[0] > 65536) A[7]++;
      }
      LAST[0] = A[0]; LAST[1] = A[1]; A[0] = 0; A[1] = 0;
    },
    reset() { for (let i = 2; i < 8; i++) A[i] = 0; },
    read() { const n = A[2] || 1; return { frames: A[2], bytesPerFrame: A[4] / n, callsPerFrame: A[3] / n, maxBytes: A[5], maxCalls: A[6], big: A[7], last: [LAST[0], LAST[1]] }; },
  };
}
/** "38.2 KB · 6.1 calls a frame (the most 251 KB)" */
export const uploadLine = u => `UPLOADS ${(u.bytesPerFrame / 1024).toFixed(1)} KB · ${u.callsPerFrame.toFixed(1)} calls a frame (the most ${(u.maxBytes / 1024).toFixed(0)} KB · ${u.maxCalls} calls; ${u.big} frames over 64 KB) · ${u.frames} frames`;
