// THE ALIEN RUNNER — THE EARS (docs/alienrun.md "THE SOUNDS"): what plays when. One call a tick, after the rules': it only READS the run, nothing here is ever written back. Pure: the tests call this very file.
// THE RULE: the LOUDEST moment of a file lands on the moment in the game, never its start. The seconds until then = the way to the thing, walked at the speed the road has there (speedAt), so it is right at
// every trip's speed. Too late for its start = it starts inside the file. Once a row.
import { M, HZ, MOON, FLIGHT, CRASH, NY, TS, BEAM, KINDS, COW, SLOW_PCT } from './tuning.js';
import { SEG, TRIP_LEN, speedAt } from './course.js';
import { EV, flying } from './engine.js';
import { SET } from './sfx-set.js';
import { stationOf, SHUT, DOWN, OUT, CLOSE, SQUARE } from './places.js';
import { DUCK, WARNS, AHEAD, BEHIND, CROWD_M, CROWD_LOW, HORN_EVERY, EARLY, QUIET, GAP, noteOf, rateOf } from './mix.js';

/** out = sfx.js (or a test's book): play(name, { lands, rate }) → a voice · loop(name, 0 … 1) · duck([dB, s], in s) · quiet() */
export function createEars(out) {
  const said = new Map(), way = new Float64Array(260), ST = {}, FREEZE = 0.05;
  let n = 0, hornT = -9999, mooD = -1, skipD = -1, cellT = -99, cellK = 0, due = false, waits = [];
  /** seconds from now until he is at `d` (behind him: less than 0); Infinity = farther than `most` seconds */
  function until(run, d, most) {
    if (d <= run.d) return (d - run.d) / (run.v || 1) / HZ;
    if (!n) { way[0] = run.d; n = 1; } const top = Math.min(way.length - 1, Math.ceil(most * HZ) + 1);
    while (way[n - 1] < d) { if (n > top) return Infinity; const v = speedAt(way[n - 1]); way[n] = way[n - 1] + (n <= run.slow ? Math.floor(v * SLOW_PCT / 100) : v); n++; }
    let i = n - 1; while (i > 1 && way[i - 1] >= d) i--; return (i - 1 + (d - way[i - 1]) / (way[i] - way[i - 1])) / HZ;
  }
  /** `name` lands as he is at `d` (+ `off` seconds); `row` = what it belongs to, said once → true = it was handed over in this tick */
  function arm(run, name, d, row = d, off = 0) {
    if (said.get(name) >= row) return false; const P = SET[name].peak, s = until(run, d, P + EARLY + 0.45 - Math.min(0, off)) + off; if (s > P + EARLY + 0.35) return false;   // (0.35: a slow speaker needs it that much earlier; the player holds it back)
    if (s > P + EARLY + lag()) return false; said.set(name, row); if (s < -0.05) return false;
    const v = out.play(name, { lands: Math.max(0, s) }); if (v) { if (waits.length > 11) waits.shift(); waits.push([v, d, off, run.t]); } if (WARNS.has(name)) out.duck(DUCK.warn, Math.max(0, s - 0.08)); return true;
  }
  const lag = () => (out.late ? out.late() : 0);
  const now = (name, o) => out.play(name, o);
  function hear(run) {
    for (const [w, a, b] of run.ev) {
      if (w === EV.LANE) now(flying(run) ? 'ship-turn' : 'lane'); else if (w === EV.JUMP) now('jump'); else if (w === EV.DUCK) now('slide'); else if (w === EV.LAND) now(a === 1 ? 'slam' : 'land'); else if (w === EV.BOUNCE) now('cow-bounce');
      else if (w === EV.CLIMB) now('ship-climb'); else if (w === EV.DIVE) now('ship-dive');
      else if (w === EV.CELL) { if (b) { now('cell-big'); continue; } const gap = run.t - cellT; if (gap < GAP && gap >= 0) continue; cellK = gap > QUIET || gap < 0 ? 0 : cellK + 1; cellT = run.t; now('cell', { rate: rateOf(noteOf(cellK)) }); }
      else if (w === EV.TRIP) now('cell-big');   // (R9: the + 500 as the beam begins)
      else if (w === EV.NEAR) { if (KINDS[a].id !== 'fire') now('near-miss'); }   // (a rock that goes by close: the force field's flare says it)
      else if (w === EV.HIT && b > 0) {
        now('hit'); const id = KINDS[a].id; if (id === 'fence' || id === 'barricade') now(`${id}-break`); if (fielded(run)) now('field-flare'); out.duck(DUCK.hit);
        // (he is slower for a moment: what was on its way comes later)
        n = 0; for (const [v, d, off] of waits) if (d > run.d) { const s = until(run, d, 3) + off + FREEZE; if (s < 3) v.retime(s); }
      } else if (w === EV.SHIELD) { if (run.stage === CRASH) due = true; else if (!(said.get('shield-back') >= run.trip * TRIP_LEN + SEG[TS].from)) now('shield-back'); }
      else if (w === EV.OVER) { out.quiet(); waits = []; now('knockout'); }
    }
  }
  /** is the force field up? */
  const fielded = run => run.stage === FLIGHT && run.d - run.trip * TRIP_LEN - SEG[FLIGHT].from > station(run).m1 * M;
  const station = run => (ST.course === run.course ? ST : stationOf(run.course, ST));
  return {
    /** a new run, or back after 3 2 1: what is still ahead is armed again */
    reset() { said.clear(); waits = []; hornT = -9999; mooD = skipD = -1; cellT = -99; cellK = 0; },
    again() { said.clear(); waits = []; cellT = -99; },
    /** after the rules' tick */
    tick(run) {
      n = 0; if (run.ev.length) hear(run); if (run.over) return;
      while (waits.length && (waits[0][1] < run.d || run.t - waits[0][3] > 240)) waits.shift();
      const base = run.trip * TRIP_LEN, st = run.stage, at = i => base + SEG[i].from, v = run.v, far = v * 2.6 * HZ;
      // ---- the lines + the places of the track
      if (st === MOON && at(FLIGHT) - run.d < far) arm(run, 'ship-board', at(FLIGHT));
      else if (st === FLIGHT) { const x = at(FLIGHT) + Math.floor(station(run).m1 * M); if (Math.abs(x - run.d) < far) { arm(run, 'station-exit', x); arm(run, 'field-on', x, x, 0.35); } if (at(CRASH) - run.d < far) arm(run, 'ship-crash', at(CRASH) + Math.floor(SEG[CRASH].len * DOWN)); }
      else if (st === CRASH) { arm(run, 'ship-crash', at(CRASH) + Math.floor(SEG[CRASH].len * DOWN)); if (due && arm(run, 'shield-back', at(CRASH) + Math.floor(SEG[CRASH].len * OUT))) due = false; }
      else if (st === NY && at(TS) - run.d < far && run.shields < 3) arm(run, 'shield-back', at(TS));
      else if (st === TS || st === BEAM) arm(run, 'beam', at(BEAM) + Math.floor(SEG[BEAM].len * 0.9));
      // ---- the props
      const O = run.course.obs; let cut = 0, fly = 0;
      for (let i = run.o0; i < O.length; i++) {
        const o = O[i], dist = o.d - run.d; if (dist > v * 3.6 * HZ) break; const K = KINDS[o.k], id = K.id;
        if (id === 'duster') arm(run, 'plane', o.d); else if (id === 'bus') arm(run, 'bus-pass', o.d);
        else if (id === 'fire') { arm(run, 'meteor', o.d); if (dist <= 0 && dist > -run.v && !o.hit && Math.abs(o.x - run.x) < CLOSE * 1000 && !(said.get('field-flare') >= o.d)) { said.set('field-flare', o.d); now('field-flare'); } }
        else if (K.c === 'l' || K.c === 'h' || K.c === 'm') arm(run, 'station-door', o.d - Math.floor(o.v * SHUT) * HZ, o.d);
        else if (id === 'ball') arm(run, 'wrecking-ball', o.d - Math.floor(1.5 * speedAt(Math.max(0, o.d - Math.floor(1.5 * v) * HZ))) * HZ, o.d);
        else if (K.c === 'T') { if (run.t - hornT >= HORN_EVERY) { if (arm(run, 'taxi-horn', o.d - Math.floor(o.v * 1.6) * HZ, o.d)) hornT = run.t; } }
        else if (o.k === COW) { if (o.d > mooD && mooD > 0 && skipD <= mooD) skipD = o.d; if (o.d !== skipD && arm(run, 'cow-moo', o.d, o.d, -1)) mooD = o.d; }   // (one cow moos, the next one doesn't)
        else if (id === 'combine' || id === 'drone') {
          const end = o.d + Math.ceil(K.len * 100 / (100 + (K.k || 0))) * HZ, l = dist > 0 ? 1 - until(run, o.d, AHEAD) / AHEAD : run.d < end ? 1 : 1 - (run.d - end) / v / HZ / BEHIND; if (id === 'combine') cut = Math.max(cut, l); else fly = Math.max(fly, l);
        }
      }
      out.loop('combine', cut); out.loop('drone', fly);
      const inTo = run.d - at(FLIGHT); out.loop('ship-engine', st === FLIGHT ? Math.min(1, 0.15 + inTo / v / HZ) : st === CRASH && run.d - at(CRASH) < SEG[CRASH].len * DOWN ? 1 : 0);
      const left = (at(TS) - run.d) / M; out.loop('crowd', st === NY && left < CROWD_M ? CROWD_LOW * (1 - left / CROWD_M) : st === TS ? CROWD_LOW + (1 - CROWD_LOW) * Math.max(0, Math.min(1, (run.d - at(NY) - SQUARE.calm * M) / v / HZ)) : st === BEAM ? 1 - (run.d - at(BEAM)) / v / HZ / 0.5 : 0);
    },
    /** a foot lands (alien.js says so, in the pose that runs) */
    step(moon) { now(moon ? 'step-moon' : 'step-ground'); },
    /** the end card */
    card(best) { now(best ? 'new-best' : 'run-over'); },
  };
}
