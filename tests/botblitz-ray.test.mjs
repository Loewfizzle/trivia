// BOT BLITZ — HIS LASERS AS BEAMS (P4C; docs/botblitz.md "THE BOSS'S BEAMS"): what you see at the army is what the rules hit · HE'S GETTING AWAY! only when it is true, once · his shut core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAM, RAY, raysOf, rigFor, bendFor, widthFor } from '../js/games/botblitz/look.js';
import { halfWidth } from '../js/games/botblitz/army.js';
import { createRun, step, steer, atShutters } from '../js/games/botblitz/engine.js';
import { CORE, GONE, isOpen, lastOpening, targetOf } from '../js/games/botblitz/fight.js';
import { autopilot } from '../js/games/botblitz/bot.js';
import { createEars } from '../js/games/botblitz/ears.js';
import { CUES } from '../js/games/botblitz/cues.js';
import { BS, FP, LANE_HALF } from '../js/games/botblitz/tuning.js';

const code = f => readFileSync(new URL(`../js/games/botblitz/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

/** the lens, said once more (view.js#aim + #spotPx): a page of W × H, an army of `n`, the leader at `cx` units */
function lens(W, H, n, cx = 0) {
  const w = Math.min(widthFor(halfWidth(n) / FP), 11.6), g = rigFor(w, W / H), b = bendFor(g.h, g.b).bend, a = CAM.pitch * Math.PI / 180, t = Math.tan(CAM.fov * Math.PI / 360), x0 = cx * CAM.follow;
  return (x, y, f, out) => { const Y = y - (f > 0 ? f * f * b : 0) - g.h, Z = f + g.b, d = Z * Math.cos(a) - Y * Math.sin(a), u = Y * Math.cos(a) + Z * Math.sin(a); out[0] = W / 2 + (x - x0) / d / t * H / 2; out[1] = H / 2 - u / d / t * H / 2; return out; };
}

test('THE DEADLY WIDTH YOU SEE = THE RULES\' WIDTH at the army: 1, 50, 200, 500 bots, on 390 × 844 + 402 × 676, both lanes, all three gaps; the inner edges of the two fans meet the gap exactly there', () => {
  for (const [W, H] of [[390, 844], [402, 676]]) for (const n of [1, 50, 200, 500]) for (const cx of [-2, 0, 2.6]) {
    const spot = lens(W, H, n, cx), px = x => spot(x / FP, 0, 0, [0, 0]), k = W / 390, from = [W * 0.8, 170], R = [];
    assert.ok(Math.abs(px(cx * FP)[1] / H - CAM.armyAt) < 0.001, 'the army stands on its row'); assert.ok(H * RAY.end > px(0)[1] + 40, 'it ends behind him');
    for (const s of [-1, 1]) { assert.equal(raysOf(1, s * BS.mid, from, k, spot, R), 1); const [x0, y0, h0, xA, yA, hA] = R[0]; assert.deepEqual([x0, y0, 2 * h0], [from[0], from[1], 14 * k]); assert.ok(Math.abs(xA - hA - px(s * BS.mid - BS.lane)[0]) < 0.01 && Math.abs(xA + hA - px(s * BS.mid + BS.lane)[0]) < 0.01 && Math.abs(yA - px(0)[1]) < 0.01); assert.ok(2 * RAY.white <= 40); }
    for (const g of BS.gaps) { assert.equal(raysOf(2, g, from, k, spot, R), 2); const [l, r] = R; assert.ok(Math.abs(l[3] + l[5] - px(g - BS.gap)[0]) < 0.01 && Math.abs(r[3] - r[5] - px(g + BS.gap)[0]) < 0.01, 'the gap'); assert.ok(Math.abs(l[3] - l[5] - px(-LANE_HALF)[0]) < 0.01 && Math.abs(r[3] + r[5] - px(LANE_HALF)[0]) < 0.01, 'the whole road'); assert.ok(l[0] + l[2] <= r[0] - r[2] + 1e-9, 'side by side out of the core'); }
  }
  // (straight on the screen, its own width in the army's row whatever wobbles; full within two ticks; nothing of the burn painted on the road)
  const r = code('ray.js'), b = code('bossview.js'); assert.match(r, /full = mix\(vT\.z, vA\.z, s\), h = full \* uGrow/); assert.match(r, /grow = 0\.4; U\.uGrow\.value = grow; grow = Math\.min\(1, grow \+ 0\.3\)/); assert.match(r, /min\(h \* 0\.32, \$\{RAY\.white/); assert.doesNotMatch(r, /BEND|drop\(/, 'no bend in it');
  assert.match(b, /uKind > 0\.5 && uKind < 1\.5 && uBurn < 0\.5 && d < 1\.5/); assert.match(b, /\* \(1\.0 - uBurn\); \} \}/); assert.match(r, /renderOrder = 4\.05/, 'over the crowd (2 – 4), under the ring (4.2), the gap\'s chevrons (6.2), the leader (6.6) + every number'); assert.doesNotMatch(r.replace(/precision highp float/g, ''), /0\.5, 0\.0, 1\.0|purple/);
});

/** a run that lives for ever, its core never breaks: the whole fight up to his leaving */
function wholeFight(seed, claws = true, on = () => {}) {
  const run = createRun({ seed }), ev = []; let was = false;
  for (let i = 0; i < 26000; i++) { run.sf = 99; run.count = Math.max(run.count, 60); if (run.boss) { was = true; run.boss.C = BS.core; if (!claws && run.boss.ph === 1) run.boss.L = run.boss.R = Math.min(run.boss.L, 1); if (run.boss.ph === GONE) return was; } steer(run, autopilot(run, { from: run.cx, rate: 90 })); ev.length = 0; step(run, ev); on(run, ev); }
  return was;
}

test('HE\'S GETTING AWAY!: said as the core opens for the last time — true every time (the next opening would start under a second before he goes, or after it), never said while there is another', () => {
  let said = 0; const starts = new Set();
  for (const [seed, claws] of [['last-1', true], ['last-2', false], ['last-3', true]]) {
    const L = []; wholeFight(seed, claws, (run, ev) => { for (const e of ev) if (e.k === 'open') L.push([run.boss.t, lastOpening(run.boss)]); }); assert.ok(L.length >= 2, `${seed}: ${L.length}`); starts.add(L[0][0]);
    const at = L.findIndex(l => l[1]); assert.ok(at >= 0, 'it is said'); said++; for (let i = 0; i + 1 < L.length; i++) assert.equal(L[i][1], L[i + 1][0] > BS.away - 60, `${seed} ${i}: ${L}`);
  }
  assert.equal(said, 3); assert.ok(starts.size > 1, 'fights that reach the core early + late');
  const s = code('stage.js'); assert.match(s, /e\.k === 'open' && !chance && lastOpening\(run\.boss\)\) chance = 1/, 'once'); assert.match(s, /chance === 1 && !big\.saved\.classList\.contains\('is-on'\) && !\(shout\.classList\.contains\('is-on'\) && shout\.classList\.contains\('is-gold'\) && run\.t - shoutAt < 45\)\) \{ chance = 2; if \(run\.boss && isOpen\(run\.boss\)\)/, 'behind BOTS SAVED YOU! + a fresh RAMPAGE! (P4F)'); assert.match(s, /hintAt = chance = tapT = 0/); assert.match(readFileSync(new URL('../css/botblitz.css', import.meta.url), 'utf8'), /\.bb-shout\.is-chance \{ top: 43%;/);
});

test('THE SHUT CORE: your bolts bounce off its shutters (a picture + a quiet clang) only while nothing can be hit; no hit event, the rules know nothing of it', () => {
  let shut = 0, clang = 0, open = 0; const was = { count: 0, shots: 0 }; let E = null, now = null;
  for (const seed of ['shut-1', 'shut-2']) wholeFight(seed, false, (run, ev) => {
    if (!E) E = createEars((n) => { if (n === CUES.KNOCK) { clang++; assert.ok(atShutters(now)); } }); now = run; const on = atShutters(run); E.hear(run, ev, was); was.count = run.count; was.shots = run.shots;
    if (on) { shut++; assert.equal(run.boss.ph, CORE); assert.equal(targetOf(run), 0); assert.ok(!isOpen(run.boss)); assert.ok(!ev.some(e => e.k === 'bhit' && e.q === 3) || run.boss.pt > 0); } if (run.boss && isOpen(run.boss)) { open++; assert.equal(on, false); }
  });
  assert.ok(shut > 400 && open > 800 && clang > 14 && clang < shut / 10, `${shut} ${open} ${clang}`); assert.doesNotMatch(code('fight.js'), /atShutters/); assert.match(code('bossview.js'), /B\.pt \+ a - lit \+ 30\) \/ 30/, 'they glow half a second before they open');
});
