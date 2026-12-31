// BOT BLITZ P4D — EVERY TEST RUN IS KEPT, the PURE half (docs/botblitz.md "THE KEPT RUNS"). THE WATCHER looks on while the judge replays a run (api/_lib/botblitz.js#judge: ONE replay for
// the count + the record): everything is read beside the engine, from its events + its state; nothing is written into the run, no hash changes. What it saw is stored with the
// row: after a rules change a run replays only with the code of its commit. No fb.js here (THE UNIT JOB INSTALLS NOTHING — tests/botblitz-kept.test.mjs).
import { warnOf, isOver } from '../../js/games/botblitz/engine.js';
import { planAt, lineOf, firstOf } from '../../js/games/botblitz/course.js';
import { BY, GUN, SUB, DIV, BLOB, UFO, BRUTE, ROGUES, ROCK, STEEL, LASER, BOSS, MEGA } from '../../js/games/botblitz/tuning.js';

/** kept so long, so many a player · a run whose end never came is LEFT after so long */
export const KEEP_MS = 30 * 86_400_000, KEEP_N = 200, OPEN_MS = 30 * 60_000;
/** what a run can lose bots to within one stretch of 15 seconds */
export const LOSS_TICKS = 900;
/** a big thing is met when it is this far ahead (scripts/botblitz-hunt.mjs --orders: the same) */
const SEEN_AT = 26000;
const n = (v, top = 1e9) => Math.max(0, Math.min(top, Math.floor(Number(v) || 0))), when = v => n(v, 1e14), str = (v, k) => String(v == null ? '' : v).slice(0, k);

/** the big things of the course, by their beat */
export const bigOf = b => (b.danger === 'U' ? 'ufo' : b.plan === 'm' ? 'minigun' : b.plan === 'o' ? 'pod' : b.av ? 'avalanche' : b.plan === 'H' ? 'wall' : b.plan === 'O' ? 'megabot' : b.plan === 'W' ? 'storm' : b.plan === 'Q' ? 'boss' : b.plan === 'I' ? 'barrier' : b.flood ? 'flood' : b.plan === 'T' ? 'ship' : '');
const KIND = Object.freeze({ [BY + BLOB]: 'jelly', [BY + UFO]: 'ufo', [BY + BRUTE]: 'brute', [BY + ROGUES]: 'magenta', [BY + LASER]: 'laser gate', [BY + BOSS]: 'boss' });
/** WHAT IT WAS (a cause of the engine's + the thing's number + the course) → one word. `run.mp.i` = the beat of MEGA BOT's pod: what stands in his stretch is numbered from there on */
export function whatOf(seed, by, id, mp = -1) {
  if (by === SUB) return 'minus gate'; if (by === DIV) return 'divide gate'; if (by !== BY + STEEL && by !== BY + ROCK) return KIND[by] || `kind ${by}`;
  const beat = id >> 4, P = beat >= 0 ? planAt(seed, beat) : null, his = mp >= 0 && id > mp * 16 && beat - mp < 4;
  if (by === BY + ROCK) return P && P.plan === 'H' ? 'the wall' : 'rock';
  return !P ? 'steel' : P.plan === 'A' ? 'avalanche' : P.plan === 'W' ? 'rock storm' : P.danger === 'z' ? 'steel, two at once' : P.danger === 'y' ? 'steel at a pair' : his ? 'steel, MEGA BOT' : 'steel';
}

/** THE WATCHER of one run: `step(run, ev)` after every tick, `done(run)` → what is stored. It reads, never writes */
export function createWatch(seed) {
  const from = firstOf(2), army = [], order = [], losses = [], win = [], press = []; let seen = from, gates = 0, right = 0, red = 0, streak = 0, last = 0, best = null, B = null, end = null, prev = -1, P = null, his = 0;
  return {
    step(run, ev) {
      const t = run.t, now = run.count;
      if (t % 3600 === 0) army.push(now);
      if (warnOf(run) === 1) { red++; streak++; } else if (!isOver(run)) streak = 0;
      while (lineOf(seen) - SEEN_AT < run.y) { const w = bigOf(planAt(seed, seen++)); if (w && w !== 'ship') order.push([w, Math.floor(t / 60)]); }
      // (EACH RAMPAGE, P4F: [the second it was pressed, green, pink, all else it shot down, what it took off THE BOSS])
      const hp = run.boss ? run.boss.L + run.boss.R + run.boss.C : 0; if (P || ev.some(e => e.k === 'rampage')) for (const e of ev) { if (e.k === 'rampage') { P = [Math.floor(t / 60), 0, 0, 0, 0]; if (press.length < 60) press.push(P); } else if (e.k === 'down' && P && run.sp !== MEGA) P[e.kind === BLOB ? 1 : e.kind === ROGUES ? 2 : 3]++; else if (e.k === 'bhit' && P) P[4] += Math.max(0, his - hp); if (e.k === 'bhit') his = hp; else if (e.k === 'calm') P = null; }
      his = hp;
      for (const e of ev) {
        if (e.k === 'gate' && e.op !== GUN) { gates++; if (!(e.miss > 0)) right++; if (e.to < e.from) losses.push([t, e.op === DIV ? 'divide gate' : 'minus gate', e.from - e.to]); }
        else if (e.from > e.to && e.kind) losses.push([t, whatOf(seed, BY + e.kind, e.id, run.mp ? run.mp.i : -1), e.from - e.to]);
        else if (e.k === 'clash') losses.push([t, 'barrier squad', e.from - e.to]); else if (e.k === 'swept') losses.push([t, 'flood', e.from - e.to]);
        else if (e.k === 'giant') order.push(['giant', Math.floor(t / 60)]); else if (e.k === 'stomp' && e.n > 0) losses.push([t, 'the giant', e.n]);
        else if (e.k === 'boss') B = { at: Math.floor(t / 60), n: now, cr: run.cr ? 1 : 0, cl: 0, st: 'met' };
        else if (e.k === 'claw' && B) B.cl++; else if (e.k === 'bossdown' && B) { B.st = 'beaten'; B.end = Math.floor(t / 60); B.core = 0; } else if (e.k === 'away' && B) { B.st = 'away'; B.end = Math.floor(t / 60); B.core = n(run.boss && run.boss.C); }
        else if (e.k === 'out') end = { what: whatOf(seed, e.by, e.id, run.mp ? run.mp.i : -1), by: e.by, left: n(e.left), beat: e.id >= 0 ? e.id >> 4 : run.gate, x: Math.round(run.cx) };
      }
      if (B && B.st === 'met' && run.boss) B.core = n(run.boss.C);
      // (THE BIGGEST LOSS: the highest count of the last 900 ticks against this one — `win` holds only counts that can still be the highest)
      while (win.length && win[0][0] < t - LOSS_TICKS) win.shift(); const top = win.length ? win[0] : null; if (top && top[1] - now > (best ? best.from - best.to : 0)) best = { t0: top[0], t1: t, from: top[1], to: now };
      if (now !== prev || !win.length) { while (win.length && win[win.length - 1][1] <= now) win.pop(); win.push([t, now]); prev = now; } else win[win.length - 1][0] = t;
      last = streak;
    },
    done(run) {
      let loss = null; if (best) { const by = {}; for (const [t, w, k] of losses) if (t > best.t0 && t <= best.t1) by[w] = (by[w] || 0) + k; loss = { at: Math.floor(best.t1 / 60), from: best.from, to: best.to, by: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 2) }; }
      return { army, gates, right, rams: n(run.rams), saves: n(run.saves), cracks: n(run.cracks), ...(press.length ? { press } : {}), order: order.slice(0, 80), end: end || { what: 'the clock', by: 0, left: n(run.count), beat: run.gate, x: 0 }, red: [Math.round(red / 6) / 10, Math.round(last / 6) / 10], ...(loss ? { loss } : {}), ...(B ? { boss: B } : {}) };
    },
  };
}

/** (P4E) the models that can come too late, or never */
const LATE = ['mothership', 'megabot', 'ufo', 'brute', 'boss'];
/** FROM THE PHONE (a note, never believed): its kind · screen · quality level · typical + worst frame (ms) · the first start (ms) · graphics lost + brought back · the models that were late */
export function phoneOf(p) {
  if (!p || typeof p !== 'object') return null; const kind = String(p.k || ''), num = (v, top) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? Math.min(top, Math.round(x * 10) / 10) : null; };
  const o = { k: /^[A-Za-z0-9 .,_-]{1,24}$/.test(kind) ? kind : '?', w: num(p.w, 9999), h: num(p.h, 9999), q: num(p.q, 9), f: num(p.f, 9999), m: num(p.m, 99999), s: num(p.s, 600000), lo: num(p.lo, 99), ba: num(p.ba, 99), lt: LATE.filter(n => typeof p.lt === 'string' && p.lt.slice(0, 80).split(' ').includes(n)).join(' ') || null }; for (const k of Object.keys(o)) if (o[k] == null) delete o[k]; return o;
}
/** the row as it opens at GO */
export const openRow = ({ num, go, sd, rs, commit }) => ({ st: 'open', n: n(num), go: when(go), sd: str(sd, 40), rs: n(rs), cm: str(commit, 12) });
/** the row as it closes: `J` = the judge's answer, `W` = the watcher's · counted waits for the count itself ('judged' until then) */
export function closeRow(cur, { num, go, sd, rs, commit, J, W, l, off, now }) {
  const base = cur || openRow({ num, go, sd, rs, commit }), R = (J && J.R) || {};
  const r = { ...base, st: !J || !J.ok ? 'refused' : off ? 'off' : J.held ? 'held' : 'judged', en: when(now), lb: String(l || '').length }; delete r.lt;
  if (!J || !J.ok) return { ...r, why: str(J && J.why, 24) || 'refused' };
  return { ...r, ...(J.held ? { why: str(J.held, 24) } : {}), sc: n(R.score), t: n(R.ticks), pk: n(R.peak), ...(W || {}) };
}
/** a finished row stays as it is (once each, never twice) */
export const isClosed = r => !!r && !['open', 'left', 'shut'].includes(r.st);
/** what a row is NOW: nobody heard of its end for 30 minutes = LEFT */
export const stateOf = (r, now) => (r.st === 'open' && now - r.go > OPEN_MS ? 'left' : r.st);
/** a player's index { key: its GO } → the keys to delete: past 30 days, past his newest 200 */
export function toDrop(ix, now) { const all = Object.entries(ix || {}).sort((a, b) => b[1] - a[1]); return all.filter(([, at], i) => i >= KEEP_N || !(Number(at) > now - KEEP_MS)).map(([k]) => k); }

const mid = L => { const S = [...L].sort((a, b) => a - b); return S.length ? S[S.length >> 1] : 0; };
/** THE LINE of one player: his runs, the left ones, typical + best length, best score, what ends him most */
export function lineOfPlayer(rows, now) {
  const L = rows.map(r => ({ ...r, st: stateOf(r, now) })), done = L.filter(r => r.t > 0), ends = {}; for (const r of done) if (r.end) ends[r.end.what] = (ends[r.end.what] || 0) + 1;
  const top = Object.entries(ends).sort((a, b) => b[1] - a[1])[0];
  return { runs: done.length, left: L.filter(r => r.st === 'left').length, typ: Math.floor(mid(done.map(r => r.t)) / 60), best: Math.floor(Math.max(0, ...done.map(r => r.t)) / 60), top: Math.max(0, ...done.filter(r => r.st === 'counted').map(r => r.sc)), ends: top ? [top[0], top[1]] : null };
}
