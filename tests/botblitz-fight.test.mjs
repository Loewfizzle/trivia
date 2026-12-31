// BOT BLITZ — P4I: THE FIGHT (docs/botblitz.md "THE STREAM", "THE AMBUSH"). First what was broken: the bots that were never drawn, the word nobody could tap, two guns at once, MOVE! that never went away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, press, isOver } from '../js/games/botblitz/engine.js';
import * as K from '../js/games/botblitz/tuning.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';
import { createSwarm, bodiesOf, CAP, IN, BY_SIDE, BY_BEAM, BY_POINT, BY_CUT, BY_BURN, BY_FAN } from '../js/games/botblitz/swarm.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
/** the bodies through the events of a run, in the view's own order (view.js#event + #frame): the losses of a crowd or a beam gathered for LOSS seconds, THE UFO's + THE BRUTE's bots out of them FALL seconds after they are shot down */
const LOSS = 0.1, FALL = 0.42;
export function follow(run, make = createSwarm) {
  const S = make({ P: new Float32Array(CAP * 4), F: new Float32Array(CAP * 4), size: 1 }), later = []; let hurtN = 0, hurtT = 0, hurt = null, time = 0; S.stand(run.count, 0);
  const pour = (e, spray = 0) => { const born = bodiesOf(e.to) - bodiesOf(e.from); S.grow(e.to, e.x / K.FP || 0, 1.3, Math.max(0, Math.min(50, e.n) - born) * spray); };
  return { S, quiet: () => !hurtN && !later.length, frame(ev, dt = 1 / 60) {
    time += dt;
    for (const e of ev) {
      if (e.k === 'gate') { if (e.op === K.GUN) continue; if (K.isGood(e.op)) S.grow(e.to, 1, 1.5, Math.max(0, Math.min(60, Math.max(0, e.to - e.from)) - (bodiesOf(e.to) - bodiesOf(e.from)))); else S.shrink(e.to, e.side ? 1 : -1, Math.min(70, Math.max(0, e.from - e.to)), BY_SIDE); }
      else if (e.k === 'scorch') S.shrink(e.to, 0, Math.min(60, e.n), e.mega ? BY_FAN : BY_BURN, e.x / K.FP, e.w / K.FP); else if (e.k === 'slice') S.shrink(e.to, 0, Math.min(60, e.n), BY_CUT, e.x / K.FP, e.w / K.FP);
      else if (e.k === 'swept') S.shrink(e.to, 0, Math.min(12, e.n), BY_POINT, run.cx / K.FP, 1.2); else if (e.k === 'floodover') S.grow(e.to, 0, 3, 0, 3, 5);
      else if (e.k === 'smite' || e.k === 'bump' || e.k === 'clash') { if (e.n) S.shrink(e.to - (e.free || 0), 0, Math.min(30, e.n), BY_POINT, 0, 1); if (e.free) S.grow(e.to, 1, 1.2, 0, 1.4, 4); }
      else if (e.k === 'save') { hurtN = 0; S.smash(e.to); } else if (e.k === 'stray') pour(e);
      else if (['trade', 'lift', 'blast', 'trample', 'crash'].includes(e.k)) { if (e.from <= e.to) continue; if (e.k === 'trade' || e.k === 'lift') { hurtN += e.from - e.to; hurt = e; } else S.shrink(e.to, 0, Math.min(50, e.from - e.to), BY_POINT, e.x / K.FP, 1); }
      else if (e.k === 'down' && (e.kind === K.UFO || e.kind === K.BRUTE)) { if (e.n) later.push([time + FALL, () => S.grow(run.count, 0, 1.5, Math.min(60, e.n) >> 1)]); } else if ((e.k === 'down' || e.k === 'crush' || e.k === 'freed' || e.k === 'melted') && (e.n || e.rain) && e.to > e.from) pour(e, 1);
      else if (e.k === 'unmega') S.burst(); else if (e.k === 'stomp') { if (e.n) S.shrink(e.to, 0, Math.min(50, e.n), BY_POINT, e.sd * 2.25, 1.4); } else if (e.k === 'giantdown' || (e.k === 'stalk' && e.n)) S.grow(e.to, 0, 3, 0, 4, 5);
    }
    while (later.length && later[0][0] <= time) later.shift()[1]();
    if (hurtN && (hurtT += dt) >= LOSS) { S.shrink(run.count, 0, Math.min(8, hurtN), hurt.k === 'lift' ? BY_BEAM : BY_POINT, hurt.x / K.FP, 0.5); hurtN = hurtT = 0; }
    S.step(dt, run.cx / K.FP, 0, 0.12, time);
  } };
}
/** whole runs: at every tick with nothing on its way in, as many bodies stand as the count says → how many ticks were looked at + the worst gap */
function whole(make, runs = 4) {
  let seen = 0, worst = 0, falls = 0;
  for (const [who, opt] of [['BEN', BEN], ['human', {}]]) for (let r = 0; r < runs; r++) {
    const run = createRun({ seed: `hunt-${r}` }), hand = createHuman(opt), thumb = createPress('crowd'), ev = [], B = follow(run, make);
    while (!isOver(run) && run.t < 16000) { steer(run, hand(run)); ev.length = 0; if (thumb(run)) press(run, ev); step(run, ev); if (isOver(run)) break; falls += ev.some(e => e.k === 'down' && e.kind === K.UFO && e.n) ? 1 : 0; B.frame(ev); const s = B.S.states(); if (B.quiet() && s[1] + s[3] + s[5] === 0 && run.sp !== K.MEGA && !run.mk) { seen++; worst = Math.max(worst, Math.abs(s[IN] - bodiesOf(run.count))); } }
  }
  return { seen, worst, falls };
}
test('THE MISSING BOTS (P4I): whole runs of both test players in the view\'s own order — whenever nothing is on its way in, the bodies that stand are the ones the count says', () => {
  const v = whole(createSwarm); assert.ok(v.seen > 20000 && v.falls > 2, JSON.stringify(v)); assert.equal(v.worst, 0, JSON.stringify(v));
  const S = createSwarm({ P: new Float32Array(CAP * 4), F: new Float32Array(CAP * 4), size: 1 }); S.stand(60); S.shrink(140, 0, 8, BY_POINT, 0, 1); S.grow(140, 0, 1.5, 0); for (let i = 0; i < 240; i++) S.step(1 / 60, 0, 0, 0.12, i / 60); assert.equal(S.states()[IN], bodiesOf(140), 'a loss drawn while freed bots are in the count already');
  const src = read('js/games/botblitz/view.js'); for (const w of ['swarm.shrink(run.count, 0, Math.min(8, hurtN)', 'const to = run.count; count(0, to); army = to; bump = 1; swarm.grow(to, x, 1.5', `LOSS_S = ${LOSS}`]) assert.ok(src.includes(w), `the view does it differently now: ${w}`);
});
test('ONE GUN AT A TIME + THE WORD TOO (P4I): while the big gun hangs in the middle the plate is empty and dim, without TAP!; the place a finger can hit up there holds the word under it', () => {
  const r = read('js/games/botblitz/rage.js'), css = read('css/botblitz.css'); assert.match(r, /big = true; set\('is-empty', true\)/); assert.match(r, /big = false; set\('is-empty', false\)/); assert.match(css, /\.is-empty \.bb-rage-t \{ opacity: 0\.0019; animation: none; \}/); assert.match(r, /scale\(1, \$\{\(E\.slowed\(\) \? M\.tall : 1\)/); assert.match(css, /\.bb-rage-o \{[^}]*transform-origin: 50% 0/);
});
test('MOVE! GOES AWAY (P4I): a dodge counts once the missile lands more than 1.05 units from HIM, whatever his bots lost; not in the peace after a crack', () => {
  assert.equal(K.LEAD.blast, 1050); assert.match(read('js/games/botblitz/stage.js'), /e\.k === 'blast' && !quiet && Math\.abs\(e\.ax - run\.cx\) > LEAD\.blast && !run\.sf\) teach\.dodged\(\)/);
});
