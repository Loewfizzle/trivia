#!/usr/bin/env node
// PINBALL — HIS GAMES, PLAYED AGAIN (docs/pinball.md "MY GAMES"): node scripts/pinball-replay.mjs <file with the text of COPY FOR CLAUDE> [--json]     (or the text on stdin: … | node scripts/pinball-replay.mjs)
//   each game again from its seed + its presses, its end's hash checked; then the speed off the flippers, the shots, the flips into nothing, and for every lost ball: where it went, the last three things it
//   touched, how long before the end a flipper could still have reached it, whether he flipped early, late or not at all. Only Node + the pure files of the game.
// HOW "STILL REACHED" IS FOUND: from the moment the ball comes down past y70 for the last time, every 4 ms, each flipper is tried in a copy of the game as it really was, from rest. It counts when it sends the ball back
// up over y68. The times of those tries are the window; his own flips are laid beside it.
import { readFileSync } from 'node:fs';
import { createGame, step, press, plunge, stateHash, EV, PLAY, LIMITS } from '../js/games/pinball/engine.js';
import { FINE } from '../js/games/pinball/num.js';
import { HZ } from '../js/games/pinball/tuning.js';
import { Y, WALLS, SEG } from '../js/games/pinball/table.js';
import { copyOf } from '../js/games/pinball/bot.js';
import { gamesOf, versionOf } from '../js/games/pinball/record.js';

const ms = n => Math.round(n * 1000 / HZ), SIDE = ['left', 'right'], yOf = b => b.y / FINE, q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] ?? 0;
const NAME = { outside: 'the left wall', divider: 'the right wall', 'left guide post': "the left guide's post", 'right guide post': "the right guide's post", 'ship face': "the ship's rubber face", 'lane gate': "the top lanes' gate", gate: 'the gate at the top', 'left sling': 'the left slingshot', 'right sling': 'the right slingshot' };
const nameOf = (w, x, y) => (w.shape === 'outside' && y < 22 ? 'the arch at the top' : w.shape === 'outside' && y > 66 && y < 70 ? 'the roof of the left side lane' : w.shape === 'divider' && y > 66 && y < 70 ? 'the roof of the right side lane' : NAME[w.shape] || `the ${w.shape}`);
/** how far a ball is from a wall (only to say WHICH of two balls hit it) */
const away = (b, w) => { const x = b.x / FINE, y = yOf(b); if (w.t !== SEG) return Math.abs(Math.hypot(x - w.cx, y - w.cy) - w.R); const k = w.l2 ? Math.max(0, Math.min(1, ((x - w.ax) * w.dx + (y - w.ay) * w.dy) / w.l2)) : 0; return Math.hypot(x - w.ax - w.dx * k, y - w.ay - w.dy * k); };
const does = (g, c) => (c === 'P' || c === 'p' || c === 'x' ? plunge(g, c === 'P' ? 1 : c === 'p' ? 0 : null) : press(g, c.toLowerCase(), c < 'a' ? 1 : 0));

/** the time in which a flip would still have saved ball `id`. `way` = copies of the real game, one every 2 steps since the ball came down past y70: in each one a flipper AT REST is pressed, held 125 ms, and the game played on.
 *  → the last such time { k, from, to } in steps of the game (at least 8 ms long, or the longest there is), or null */
function windowOf(way, id) {
  const runs = []; for (const c of way) { const b = c.balls.find(o => o.id === id); if (!b || yOf(b) < Y(78)) continue;
    for (const k of [0, 1]) { const t = copyOf(c); for (const f of t.flip) { f.on = 0; f.a = LIMITS.REST; f.w = f.d = 0; f.up = 0; } press(t, 'lr'[k], 1); let ok = false; for (let j = 0; j < 260; j++) { if (j === 60) press(t, 'lr'[k], 0); step(t); const o = t.balls.find(r => r.id === id); if (!o || o.ph !== PLAY) break; if (o.vy < 0 && yOf(o) < Y(68) && o.metT >= c.t) { ok = true; break; } }
      if (ok) { const l = runs.findLast(r => r.k === k); if (l && c.t - l.to <= 4) l.to = c.t; else runs.push({ k, from: c.t, to: c.t }); } } }
  const good = runs.filter(r => r.to - r.from >= 4), L = good.length ? good : runs; return L.sort((a, b) => (good.length ? b.to - a.to || b.from - a.from : b.to - b.from - a.to + a.from))[0] || null;
}

/** one game again → everything there is to say about it */
export function study(r) {
  const g = createGame(r.seed, { bounce: r.b }), S = {}, flips = [], off = [], lost = []; let i = 0, both = 0, kicks = 0; const down = [null, null];
  const flipAt = (k, t) => { const f = { k, t, to: null, met: false }; flips.push(f); down[k] = f; };
  while (!g.over && g.t < r.t) {
    while (i < r.log.length && r.log[i][0] === g.t) { const c = r.log[i++][1]; if (!does(g, c)) continue; const k = 'Ll'.includes(c) ? 0 : 'Rr'.includes(c) ? 1 : -1; if (k < 0) continue; if (c < 'a') { flipAt(k, g.t); const o = down[1 - k]; if (o && g.t - o.t <= 0.06 * HZ) both++; } else if (down[k]) { down[k].to = g.t; down[k] = null; } }
    // (a ball on its way down: where the last chance begins)
    const before = new Map(g.balls.map(b => [b.id, { y: yOf(b), ph: b.ph, b }])); step(g);
    for (const b of g.balls) S[b.id] ??= { last: [], way: null, run: null, metAt: -1, metK: -1 };
    const own = (ws, fixed) => { const P = g.balls.filter(b => b.ph === PLAY); if (P.length < 2 || fixed) return P[0]; return P.sort((a, b) => Math.min(...ws.map(w => away(a, w))) - Math.min(...ws.map(w => away(b, w))))[0]; }, told = (b, t) => { if (b && S[b.id] && S[b.id].last.at(-1) !== t) S[b.id].last.push(t); };
    for (const e of g.ev) { const [w, a] = e, by = f => WALLS.filter(f);
      if (w === EV.WALL) { const b = own([WALLS[a]]); told(b, b ? nameOf(WALLS[a], b.x / FINE / 4570, yOf(b) / 11200) : ''); } else if (w === EV.BUMPER) told(own(by(o => o.bumper === a)), 'a bumper'); else if (w === EV.SLING) told(own(by(o => o.sling === a)), `the ${SIDE[a]} slingshot`); else if (w === EV.TARGET) told(own(by(o => o.target === a)), 'a target');
      else if (w === EV.SHOT) told(own([WALLS[0]]), `the ${['left ramp', 'right loop', 'left loop', 'right ramp'][a]} (made)`); else if (w === EV.OFF) told(g.balls.find(b => b.ph === PLAY), `the end of the ${SIDE[a]} rail`); else if (w === EV.KICK) told(g.balls.find(b => b.ph === PLAY), 'the bunker'); else if (w === EV.CLACK) for (const b of g.balls) told(b, 'the other ball'); else if (w === EV.KICKBACK) { kicks++; told(g.balls.find(b => b.out === a + 1) || g.balls[0], `the ${SIDE[a]} kickback`); }
      if (w === EV.DRAIN || w === EV.SAVED) { // (which ball it was: the one that is no longer where it was)
        const gone = [...before].find(([id, o]) => { const n = g.balls.find(b => b.id === id); return o.ph === PLAY && o.y > Y(90) && (!n || n.ph !== PLAY); }); if (!gone) continue; const [id, o] = gone, s = S[id], way = ['middle', 'left', 'right'][w === EV.DRAIN ? a : o.b.out] || 'middle';
        const L = { at: g.t, way, back: w === EV.SAVED, two: w === EV.DRAIN && e[2] === 1, last: s.last.slice(-3), chance: null, his: '', metAgo: s.metAt >= 0 ? g.t - s.metAt : null, metK: s.metK };
        if (s.way && s.way.length) { const W = windowOf(s.way, id), t0 = s.way[0].t; if (W) { const { k, from, to } = W; L.chance = { k, from, to, ago: g.t - to, wide: to - from };
          const far = f => Math.max(from - f.t, f.t - to, 0), mine = flips.filter(f => f.k === k && f.t < g.t && (f.to ?? g.t) >= t0).sort((a, b) => far(a) - far(b))[0], other = flips.some(f => f.k !== k && f.t >= t0 && f.t < g.t);
          L.ms = mine ? (mine.t < from ? -ms(from - mine.t) : mine.t > to ? ms(mine.t - to) : 0) : null;
          L.his = !mine ? (other ? `he did not flip it, only the ${SIDE[1 - k]} one` : 'he did not flip') : L.ms < 0 ? `he flipped ${-L.ms} ms EARLY` : L.ms > 0 ? `he flipped ${L.ms} ms LATE` : 'he flipped in that time, but the flipper was not at rest or let go too soon'; } }
        lost.push(L); s.last = []; s.way = null; s.metAt = -1; s.run = null; } }
    for (const b of g.balls) { const s = S[b.id], p = before.get(b.id); if (b.ph !== PLAY) { s.run = null; if (!p || p.ph === PLAY) { s.last = []; s.way = null; s.metAt = -1; } continue; } if (p && p.y <= Y(70) && yOf(b) > Y(70)) s.way = []; else if (yOf(b) < Y(70)) s.way = null; if (s.way && g.t % 2 === 0) { s.way.push(copyOf(g)); if (s.way.length > 750) s.way.shift(); }
      if (b.metT === g.t - 1) { const k = b.x / FINE < 46.5 * 4570 ? 0 : 1; if (b.metT - s.metAt > 40) s.last.push(`the ${SIDE[k]} flipper`); s.metAt = b.metT; s.metK = k; for (const f of [down[k], flips.findLast(o => o.k === k)]) if (f && g.t - f.t < 0.12 * HZ) f.met = true; if (!s.run || g.t - s.run.t > 60) s.run = { t: g.t, v: 0, k }; if (b.vy < 0) s.run.v = Math.max(s.run.v, Math.hypot(b.vx, b.vy) / 1e6); } else if (s.run && g.t - s.run.t > 30) { if (s.run.v > 1) off.push(s.run.v); s.run = null; } }
  }
  return { over: g.over, same: stateHash(g) === r.h && g.score === r.s, g, off, flips, both, kicks, lost };
}

const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function report(text) {
  const games = gamesOf(text), out = [], say = s => out.push(s); let bad = 0; if (!games.length) return { out: 'No games in this text. It must be what COPY FOR CLAUDE copied, from "MY LAST GAMES" to the last "END".', bad: 1, games: [] };
  const all = [];
  for (const r of games) {
    say(`\n======== GAME ${r.no}: ${r.at}, ${r.b}, seed ${r.seed}`); if (r.bad) { bad++; say(`THE TEXT IS DAMAGED: ${r.bad}. This game can't be played again.`); continue; }
    if (r.v !== versionOf()) { bad++; say(`ANOTHER VERSION: played with ${r.v}, these files are ${versionOf()}. The same presses would give another game here: check out the commit of that version (git log -S "RULES = '${r.v.split('x')[0]}'" js/games/pinball/tuning.js) and run this there.`); continue; }
    const R = study(r), g = R.g; if (!R.same) { bad++; say(`THE HASH DOES NOT MATCH: ${stateHash(g)} here, ${r.h} on the phone (score ${g.score} here, ${r.s} there). Don't trust what follows.`); } else say(`the same game to the last step (hash ${r.h})`); all.push({ ...r, log: undefined, ...R, g: undefined });
    const none = R.flips.filter(f => !f.met).length; say(`score ${g.score.toLocaleString('en-US')} · ${clock(g.t / HZ)}${R.over ? '' : ' (not finished)'} · ships freed ${g.freed}, clamps hit ${g.cuts}, beams ${g.beams}, jackpots ${g.jackpots}`);
    say(`off the flippers: in the middle ${q(R.off, 0.5).toFixed(2)} m/s, a tenth over ${q(R.off, 0.9).toFixed(2)}, the hardest ${Math.max(0, ...R.off).toFixed(2)} (${R.off.length} shots)`);
    say(`lit shots: ${g.litMade} made of ${g.tried} tried · left ramp ${g.made[0]}, right loop ${g.made[1]}, left loop ${g.made[2]}, right ramp ${g.made[3]}`);
    say(`flips: ${R.flips.length}, of them ${none} (${Math.round(100 * none / Math.max(1, R.flips.length))} %) hit nothing · both flippers at once: ${R.both} times · kicked back: ${R.kicks}`); let n = 0;
    for (const L of R.lost) { say(`${L.back ? '  a ball that came back (BALL SAVED)' : L.two ? '  one of two balls lost' : `  BALL ${++n} LOST`} at ${clock(L.at / HZ)}: ${L.way === 'middle' ? 'down the MIDDLE' : `down the ${L.way.toUpperCase()} side`} · last touched: ${L.last.join(', then ') || 'nothing'}`);
      say(L.chance ? `     the ${SIDE[L.chance.k]} flipper could still have sent it up until ${ms(L.chance.ago)} ms before it was gone (for ${ms(L.chance.wide + 2)} ms): ${L.his}` : `     no flipper could reach it on its last way down${L.metAgo != null ? `; a flipper last touched it ${(L.metAgo / HZ).toFixed(1)} s before` : ''}`); }
  }
  return { out: out.join('\n'), bad, games: all };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('pinball-replay.mjs')) {
  const file = process.argv.slice(2).find(a => !a.startsWith('--')), R = report(readFileSync(file || 0, 'utf8')); console.log(process.argv.includes('--json') ? JSON.stringify(R.games, null, 1) : R.out); process.exitCode = R.bad ? 1 : 0;
}
