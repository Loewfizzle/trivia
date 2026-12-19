// BREACH — THE STATUS LINES (P2 PLAYABLE, P3 — docs/breach.md "THE SCREEN"): PURE. One small line under the bar so the machine always
// seems to be working. It TYPES BETWEEN rounds only (never while the code plays or while you tap — the owner's order: the last good tap
// -> layer-clear -> the line types with its blips -> its "verified" -> the beat -> the playback): one line a layer, drawn from the group
// of that layer, never the same line twice in a run, stranger the deeper you go. Seeded by the run's own seed (the same run shows the
// same lines). THE GROUPS ON 15 LAYERS (P3 — the owner's new length): 1–3 · 4–6 · 7–9 · 10–12 · 13–15 (P3b's room: 7–9 sparks + dust ·
// 10–12 lights fail + glitches · 13–15 the carved eye opens). From LAYER 7 a few letters glitch while it types; from LAYER 10 one or two
// letters stay corrupted.
export const GROUPS = Object.freeze([
  Object.freeze({ from: 1, glitch: 0, lines: ['ESTABLISHING UPLINK', 'HANDSHAKE ACCEPTED', 'DECRYPTING SIGNAL', 'BYPASSING LOCK', 'ROUTING THROUGH PROXY', 'INJECTING PAYLOAD'] }),
  Object.freeze({ from: 4, glitch: 0, lines: ['FIREWALL BREACHED', 'ESCALATING ACCESS', 'ROOT KEY FOUND', 'CLEARING THE LOGS', 'MASKING THE SIGNAL', 'SECTOR 7 OPEN'] }),
  Object.freeze({ from: 7, glitch: 1, lines: ['TRACE DETECTED', 'COUNTERMEASURES ACTIVE', 'UNKNOWN PROTOCOL', 'SIGNAL ORIGIN: BELOW', 'FILE IS NOT EMPTY', 'THEY KNOW'] }),
  Object.freeze({ from: 10, glitch: 2, lines: ['SIGNAL UNKNOWN', 'THE SIGNAL IS OLDER THAN THE MACHINE', 'DO NOT LOOK AT THE EYE', 'YOU WERE EXPECTED', 'STOP'] }),
  Object.freeze({ from: 13, glitch: 3, lines: ['IT SEES YOU', 'WE SEE YOU', 'KEEP GOING', 'ALMOST'] }),
]);
/** the group of a layer (1-based) */
export const groupOf = layer => { let g = 0; for (let i = 0; i < GROUPS.length; i++) if (layer >= GROUPS[i].from) g = i; return g; };

function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; }; }

/** every layer's line for a run of `layers` layers: [{ text, glitch, stuck: [indices of letters that stay corrupted] }] — no repeat
 *  in a run while a group has a line left (a run longer than the groups allow — the tuning panel — starts the group over) */
export function linesFor(seed, layers) {
  const r = dice((seed ^ 0x51a7e5) >>> 0), used = new Set(), out = [];
  for (let l = 1; l <= layers; l++) {
    const g = GROUPS[groupOf(l)];
    let free = g.lines.filter(t => !used.has(t));
    if (!free.length) { for (const t of g.lines) used.delete(t); free = g.lines.slice(); }
    const text = free[r() % free.length]; used.add(text);
    const stuck = [];
    if (g.glitch >= 2) {
      const letters = [...text].map((c, i) => (/[A-Z]/.test(c) ? i : -1)).filter(i => i >= 0);
      for (let k = 0; k < g.glitch - 1 && letters.length; k++) stuck.push(letters.splice(r() % letters.length, 1)[0]);
    }
    out.push(Object.freeze({ text, glitch: g.glitch, stuck: Object.freeze(stuck.sort((a, b) => a - b)) }));
  }
  return Object.freeze(out);
}

/** a line broken into rows of at most `width` letters (at a space; a word longer than a row is cut) */
export function wrap(text, width) {
  const rows = [];
  let rest = text;
  while (rest.length > width) {
    let cut = rest.lastIndexOf(' ', width);
    if (cut <= 0) cut = width;
    rows.push(rest.slice(0, cut)); rest = rest.slice(cut).trim();
  }
  rows.push(rest);
  return rows;
}
/** the NARROWEST font that fits a line in `maxRows` rows: the row's width in letters, from `base` up to `most` (the reviewer's
 *  LAYER 13: "> THE SIGNAL IS OLDER THAN THE MACHINE_" ran off the glass at 20 letters a row) */
export function fitWidth(text, base = 20, most = 26, maxRows = 2) {
  for (let w = base; w <= most; w++) if (wrap(text, w).length <= maxRows) return w;
  return most;
}

// ---------------------------------------------------------------------------------------------- THE TYPING (the LINE phase's own clock)
/** K1's pace (the owner's screen-text sound): a letter every 40 ms, a space 60 ms; the "verified" ~50 ms after the last letter */
export const TYPE = Object.freeze({ letterMs: 40, spaceMs: 60, verifyGap: 50, tailMs: 300 });
/** when each character of `text` appears, in ms from the LINE phase's start (`lineMs` long): the line ENDS typing `tailMs` before the
 *  phase ends (the "verified", then the beat), so it is RIGHT-ALIGNED in time — a short line waits behind a blinking cursor, a long one
 *  types faster to fit. → { at: [ms of each char], end (the last letter), verify (the two notes) } */
export function typing(text, lineMs, T = TYPE) {
  const steps = [...text].map(c => (c === ' ' ? T.spaceMs : T.letterMs)), dur = steps.reduce((a, b) => a + b, 0);
  const room = Math.max(1, lineMs - T.tailMs), k = dur > room ? room / dur : 1, from = Math.max(0, room - dur * k);
  const at = []; let t = from;
  for (const d of steps) { at.push(Math.round(t)); t += d * k; }
  const end = at.length ? at[at.length - 1] : room;
  return { at, end, verify: end + T.verifyGap };
}
/** how many characters have typed `ms` into the line */
export const typedAt = (ty, ms) => { let n = 0; while (n < ty.at.length && ty.at[n] <= ms) n++; return n; };
