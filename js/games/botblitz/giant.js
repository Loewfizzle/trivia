// BOT BLITZ — THE GIANT (P4L, the owner: "giant, towering above everything … you shoot the chunks of its feet out and it keeps getting lower"; docs/botblitz.md "THE GIANT"): once a run he rises out of the second flood. PURE + integers, part of the rules: engine.js runs his clock once a tick, does the
// shooting + takes the bots; bot.js + the picture (giantview.js) only read it. NO SUM in it: dodge his foot, run over the blue plate, shoot what glows.
// THREE ROUNDS: he stomps left, right, left (the half of the road that turns red is where the foot lands) · with the round's last warning a blue plate drops in front of him, rides along, then comes at the leader · who runs over it freezes him. The piece that glows is shot off: a foot, the other foot, the knee —
// then he crashes down and the eye lies before the guns. What a piece holds is TIME in line with it (thirds of a tick), so it is the same fight with 1 bot and with 2,000; the number on it is made of the fire he really has.
// `run.gi` = null until his flood is on the course ahead, then { i: its beat · ph + t: the phase + the ticks in it · r: the round · s: how many stomps of it began · q: … of the whole fight · sd: the half this one is for (−1, 1) · o: the first one's · a: the side of the foot that goes first · b: on which side the later plates lie (bits) ·
// n: the pieces that are gone · h: what the next one has taken · pl: the plate (0 none · 1 it rides along · 2 it comes · 3 it is behind him), pt its ticks, px + py where · u: the press that took its piece · w: how often he was hit · g: the plates he got · z: 1 he was beaten }
import { GI, LEAD } from './tuning.js';
import { hashString } from '../../core/rng.js';

export const WAIT = 0, RISE = 1, FIGHT = 2, FROZEN = 3, FALLEN = 4, DEAD = 5, LEAVE = 6, OFF = 7;
/** its numbers, for the hash */
export const GFIELDS = Object.freeze(['i', 'ph', 't', 'r', 's', 'q', 'sd', 'o', 'a', 'b', 'n', 'h', 'pl', 'pt', 'px', 'py', 'u', 'w', 'g', 'z']);
const say = (ev, e) => { if (ev) ev.push(e); };
export function newGiant(i, seed) { const v = hashString(`${seed}:giant ${i}`), o = v & 1 ? 1 : -1; return { i, ph: WAIT, t: 0, r: 0, s: 0, q: 0, sd: 0, o, a: o, b: v >>> 1 & 3, n: 0, h: 0, pl: 0, pt: 0, px: 0, py: 0, u: 0, w: 0, g: 0, z: 0 }; }
/** does he stand there (the pink behind him waits, every gun is on him or on nothing)? */
export const stands = G => !!G && G.ph >= RISE && G.ph <= FALLEN;
export const giantOn = run => stands(run.gi);
const warns = G => GI.warn[Math.max(0, G.r - 1)];
/** the tick of this round the foot comes down · how long it is told, while it is told (else 0) */
export const landOf = G => (G.s ? GI.lead + (G.s - 1) * (warns(G) + GI.after) + warns(G) : -1000);
export const warnOf = G => (G.ph === FIGHT && G.s && G.t < landOf(G) ? warns(G) : 0);
/** what is shot off next: k 0 a foot · 1 the other one · 2 the knee · 3 the eye, on which side */
export const pieceOf = G => { const k = Math.min(3, G.n); return { k, sd: k === 3 ? 0 : k === 1 ? -G.a : G.a }; };
export const holds = G => (G.n > 2 ? GI.eye : GI.hold) * 3;
/** what is left of it (thirds of a tick), as long as it can be hit: frozen · a second after each stomp · the eye once he lies there. Else 0 */
export function needOf(G) { return G.ph === FROZEN || (G.ph === FIGHT && G.s && G.t >= landOf(G) && G.t < landOf(G) + GI.after) || (G.ph === FALLEN && G.t >= GI.crash) ? holds(G) - G.h : 0; }
/** does the leader stand before it? A foot, a knee: well inside its half · the eye: the middle of the road */
export const inLine = (G, x) => { const { sd } = pieceOf(G); return sd ? x * sd >= GI.line : x >= -GI.wide && x <= GI.wide; };
/** can he hit it right now? */
export const aimed = run => giantOn(run) && needOf(run.gi) > 0 && inLine(run.gi, run.cx);
/** (the lab) the fight from round `r` on, the pieces before it gone (4 = he lies there) */
export function toRound(G, r) { G.n = Math.min(3, r - 1); G.h = 0; G.r = r - 1; G.q = [0, 2, 4, 7][r - 1]; if (r > 3) { G.r = 3; G.ph = FALLEN; G.t = G.s = G.sd = G.pl = 0; } else round(G); }
function round(G) { G.t = G.s = G.sd = G.pl = G.pt = 0; if (G.r >= GI.stomps.length) { G.ph = LEAVE; return; } G.r++; G.ph = FIGHT; }
/** a piece is gone → is he down? A freeze ends with it */
export function lost(G, ev) {
  const p = pieceOf(G); G.h = 0; G.n++; say(ev, { k: 'piece', n: G.n, sd: p.sd }); if (G.n > 3) return;
  if (G.n === 3) { G.ph = FALLEN; G.t = G.pl = G.sd = G.s = 0; say(ev, { k: 'fallen' }); } else if (G.ph === FROZEN) { say(ev, { k: 'thaw' }); round(G); if (G.ph === LEAVE) say(ev, { k: 'stalk' }); }
}
/** ONE tick of his clock → 'slam' as a foot lands · 'up' as he gets up again (his eye was not shot in time) */
export function giantTick(run, ev) {
  const G = run.gi; G.t++;
  if (G.ph === RISE) { if (G.t >= GI.rise) round(G); return ''; }
  if (G.ph === FROZEN) { if (G.t >= GI.freeze) { say(ev, { k: 'thaw' }); round(G); if (G.ph === LEAVE) say(ev, { k: 'stalk' }); } return ''; }
  if (G.ph === FALLEN) { if (G.t < GI.crash + GI.time) return ''; G.ph = LEAVE; G.t = 0; return 'up'; }
  if (G.ph === DEAD) { if (G.t >= GI.die) G.ph = OFF; return ''; }
  if (G.ph === LEAVE) { if (G.t >= GI.leave) G.ph = OFF; return ''; }
  const most = GI.stomps[G.r - 1], w = warns(G);
  if (G.s < most && G.t === GI.lead + G.s * (w + GI.after)) {
    G.s++; G.sd = G.q++ % 2 ? -G.o : G.o; say(ev, { k: 'warnfoot', sd: G.sd, q: G.q, last: G.s === most ? 1 : 0 });
    if (G.s === most) { G.pl = 1; G.pt = 0; G.px = (G.r === 1 ? -G.sd : G.b >> G.r - 2 & 1 ? 1 : -1) * GI.px; say(ev, { k: 'plate', x: G.px }); }
  }
  if (G.pl === 1) { G.pt++; G.py = run.y + GI.pd; if (G.pt >= GI.ride) G.pl = 2; }
  else if (G.pl === 2 && G.py <= run.y) {
    G.pl = 3; if (Math.abs(run.cx - G.px) <= GI.pw + LEAD.half) { G.ph = FROZEN; G.t = 0; G.g++; say(ev, { k: 'freeze', x: G.px }); return ''; }
    say(ev, { k: 'missed', x: G.px });
  }
  if (G.s && G.t === landOf(G)) return 'slam';
  if (G.s === most && G.pl === 3 && G.t >= landOf(G) + GI.after) { round(G); if (G.ph === LEAVE) say(ev, { k: 'stalk' }); }
  return '';
}
