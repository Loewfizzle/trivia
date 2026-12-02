// LIGHTS OUT — THE LAB's VIEW (P1 — docs/lightsout.md "THE LAB"): a plain 2D top-down canvas — circles + lines, no art (the models come in
// P2, the look in P5 / P6). It only READS the engine's state. THE COLOUR RULES: the aliens one green family with glowing eyes · the
// players CYAN · BLUE · VIOLET · WHITE with a glowing ring · RED = danger only (a downed player, low health) · no gold.
// The world steps 20 times a second; the picture is drawn every frame BETWEEN the last two ticks (a view-only blend — floats are fine
// here: nothing drawn is ever read by the rules). Sizes come from a ResizeObserver, never from a layout read in the frame.
// P2, NET FEEL (docs/lightsout.md "THE INSTANT OWN TROOPER" · "ROLLBACK"): the world handed in is THE PICTURE's (lockstep.js#P — the
// predicted one with rollback on). A rollback's correction never jumps: every other trooper + every alien keeps its drawn spot and
// eases to the corrected one (feel.js#createEase — ≤ 150 ms, a big gap snaps). The player's OWN trooper is drawn where the lab says
// (`own` — feel.js#createOwn: the world's + the pending inputs), its shots + its aim line start from that drawn spot. Display only:
// nothing here writes the world.
import { FP, ARENA, BOXES, BEAMS, TROOPER, ALIEN, SHOT, TICK_MS } from './tuning.js';
import { UP, DOWNED, OUT } from './engine.js';
import { createEase, createOwn } from './feel.js';

export const SEAT_COLORS = Object.freeze(['#35e0ff', '#4d7dff', '#b06bff', '#ffffff']);
export const SEAT_NAMES = Object.freeze(['CYAN', 'BLUE', 'VIOLET', 'WHITE']);
const GREEN = '#57f287', GREEN_DARK = '#0f5a2c', EYE = '#eaffb0', RED = '#ff3b4f';

export function createView(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 390, h = 844, dpr = 1, k = 1, ox = 0, oy = 0;
  // (the last tick's places — the blend's "from"; an alien's slot is checked by its serial so a re-used slot never slides across the roof)
  const ptx = new Float64Array(4), pty = new Float64Array(4), pax = new Float64Array(ALIEN.max), pay = new Float64Array(ALIEN.max), pas = new Int32Array(ALIEN.max);
  const ttx = new Float64Array(4), tty = new Float64Array(4), tax = new Float64Array(ALIEN.max), tay = new Float64Array(ALIEN.max), tas = new Int32Array(ALIEN.max);
  let stepAt = 0, lastTick = -1, heldTick = -1, lastDraw = 0;
  // (THE EASE: 4 troopers, then the aliens — an alien's offset belongs to its serial, never to a re-used slot)
  const NT = 4, NA = ALIEN.max, ease = createEase(NT + NA), eas = new Int32Array(NA), own = createOwn();
  const fit = () => {
    k = Math.min(w / ARENA.w, h / ARENA.h); ox = (w - ARENA.w * k) / 2; oy = (h - ARENA.h * k) / 2;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { const r = es[0].contentRect; w = Math.max(1, r.width); h = Math.max(1, r.height); dpr = Math.min(2, globalThis.devicePixelRatio || 1); fit(); }) : null;
  if (ro) ro.observe(canvas);
  fit();
  const sx = x => ox + (x / FP) * k, sy = y => oy + (y / FP) * k;

  return {
    /** screen (CSS px, inside the canvas) → the world (sub-units) */
    toWorld: (px, py) => [((px - ox) / k) * FP, ((py - oy) / k) * FP],
    scale: () => k,
    size: () => [w, h],
    ease, own,
    /** the world's trooper i as the blend draws it (sub-units) → out[0], out[1] — what the own trooper is aimed at when nothing is predicted */
    at(S, i, a, out) { out[0] = ptx[i] + (S.tx[i] - ptx[i]) * a; out[1] = pty[i] + (S.ty[i] - pty[i]) * a; return out; },
    /** BEFORE the net's pump: keep where everything is now … */
    hold(S) {
      heldTick = S.tick;
      for (let i = 0; i < S.n; i++) { ttx[i] = S.tx[i]; tty[i] = S.ty[i]; }
      for (let a = 0; a < ALIEN.max; a++) { tax[a] = S.ax[a]; tay[a] = S.ay[a]; tas[a] = S.aon[a] ? S.asr[a] : 0; }
    },
    /**
     * … AFTER it: if the world stepped, that becomes the blend's "from". A ROLLBACK (L.fix): the truth moved under what is drawn — the
     * "from" moves with it (so the blend runs on the corrected line) and the same amount is handed to the ease (so nothing jumps).
     */
    stepped(S, now, L = null, me = -1) {
      if (S.tick !== heldTick) {
        ptx.set(ttx); pty.set(tty); pax.set(tax); pay.set(tay); pas.set(tas);
        stepAt = now; lastTick = S.tick;
      }
      if (!L || !L.fix) return;
      for (let i = 0; i < S.n; i++) {
        const cx = L.ctx[i], cy = L.cty[i];
        if (cx === 0 && cy === 0) continue;
        ptx[i] -= cx; pty[i] -= cy;
        if (i !== me) ease.push(i, cx, cy, now);   // (the own trooper has its own ease: feel.js#createOwn sees its target jump)
      }
      for (let a = 0; a < NA; a++) {
        const cx = L.cax[a], cy = L.cay[a];
        if (cx === 0 && cy === 0) continue;
        pax[a] -= cx; pay[a] -= cy;
        if (eas[a] !== S.asr[a]) { ease.drop(NT + a); eas[a] = S.asr[a]; }
        ease.push(NT + a, cx, cy, now);
      }
      L.taken();
    },
    /** `o.a` = the blend (0 … 1; the lab's: the clock's own fraction) · `o.own` = draw the own trooper at view.own.x / .y */
    draw(S, o) {
      const me = o.me, now = o.now, stick = o.stick, countdown = o.countdown, stalled = o.stalled;
      const a = o.a >= 0 ? o.a : lastTick === S.tick ? Math.max(0, Math.min(1, (now - stepAt) / TICK_MS)) : 1;
      if (lastDraw) ease.tick(lastDraw, now);
      lastDraw = now;
      // (where the own trooper is DRAWN, less where the world has it: its shots start from the drawn one and fly into their true line)
      const mine = o.own && me >= 0, leadX = mine ? own.x - (ptx[me] + (S.tx[me] - ptx[me]) * a) : 0, leadY = mine ? own.y - (pty[me] + (S.ty[me] - pty[me]) * a) : 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#05030d'; ctx.fillRect(0, 0, w, h);
      // the roof + its glowing railing
      ctx.fillStyle = '#0c1020'; ctx.fillRect(ox, oy, ARENA.w * k, ARENA.h * k);
      ctx.strokeStyle = stalled ? '#6b7393' : '#2de2ff'; ctx.lineWidth = 2; ctx.strokeRect(ox + 1, oy + 1, ARENA.w * k - 2, ARENA.h * k - 2);
      // the beam points (the helipad first)
      for (let b = 0; b < BEAMS.length; b++) {
        ctx.strokeStyle = 'rgba(87, 242, 135, 0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(ox + BEAMS[b][0] * k, oy + BEAMS[b][1] * k, (b === 0 ? 26 : 18) * k, 0, 6.2832); ctx.stroke();
      }
      // the boxes (crates + vents)
      ctx.fillStyle = '#1b2238'; ctx.strokeStyle = '#3a4466'; ctx.lineWidth = 1;
      for (const [bx, by, bw, bh] of BOXES) { ctx.fillRect(ox + bx * k, oy + by * k, bw * k, bh * k); ctx.strokeRect(ox + bx * k + 0.5, oy + by * k + 0.5, bw * k - 1, bh * k - 1); }
      // the shots
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath();
      for (let s = 0; s < SHOT.max; s++) {
        if (!S.son[s]) continue;
        const f = mine && S.sow[s] === me ? S.stl[s] / SHOT.ttl : 0;
        const x = sx(S.sx[s] - S.svx[s] * (1 - a) + leadX * f), y = sy(S.sy[s] - S.svy[s] * (1 - a) + leadY * f);
        ctx.moveTo(x, y); ctx.lineTo(x - (S.svx[s] / FP) * k * 0.45, y - (S.svy[s] / FP) * k * 0.45);
      }
      ctx.stroke();
      // the aliens: one green family, glowing eyes
      const ar = ALIEN.r * k, lock = me >= 0 ? S.tls[me] : -1;
      let lockX = 0, lockY = 0, locked = false;
      for (let i = 0; i < ALIEN.max; i++) {
        if (!S.aon[i]) continue;
        if (eas[i] !== S.asr[i]) { ease.drop(NT + i); eas[i] = S.asr[i]; }
        const from = pas[i] === S.asr[i], x = sx((from ? pax[i] + (S.ax[i] - pax[i]) * a : S.ax[i]) + ease.ox[NT + i]), y = sy((from ? pay[i] + (S.ay[i] - pay[i]) * a : S.ay[i]) + ease.oy[NT + i]);
        if (i === lock) { lockX = x; lockY = y; locked = true; }
        ctx.fillStyle = GREEN_DARK; ctx.beginPath(); ctx.arc(x, y, ar, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = EYE; ctx.fillRect(x - ar * 0.5, y - ar * 0.25, ar * 0.32, ar * 0.32); ctx.fillRect(x + ar * 0.18, y - ar * 0.25, ar * 0.32, ar * 0.32);
        if (i === lock) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, ar + 6, 0, 6.2832); ctx.stroke(); }
      }
      // the troopers: their colour + a glowing ring; DOWNED = red (danger), OUT = a faint mark
      const tr = TROOPER.r * k;
      // (THE AIM LINE: the own lock-on, from the DRAWN trooper)
      if (mine && locked && S.tst[me] === UP) { ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx(own.x), sy(own.y)); ctx.lineTo(lockX, lockY); ctx.stroke(); }
      for (let i = 0; i < S.n; i++) {
        const self = mine && i === me, st = S.tst[i], c = SEAT_COLORS[i];
        const x = sx(self ? own.x : ptx[i] + (S.tx[i] - ptx[i]) * a + ease.ox[i]), y = sy(self ? own.y : pty[i] + (S.ty[i] - pty[i]) * a + ease.oy[i]);
        if (st === OUT) { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, tr, 0, 6.2832); ctx.stroke(); continue; }
        ctx.globalAlpha = st === DOWNED ? 0.45 : 1;
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, tr * 0.72, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = 1;
        // (the glowing ring — at most four a frame: the only blur on the page)
        ctx.strokeStyle = st === DOWNED ? RED : c; ctx.lineWidth = i === me ? 3 : 2; ctx.shadowColor = st === DOWNED ? RED : c; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, tr + 3, 0, 6.2832); ctx.stroke();
        ctx.shadowBlur = 0;
        if (st === UP) {
          // (health: an arc of the ring's colour — red under a third)
          const hp = S.thp[i] / TROOPER.hp;
          ctx.strokeStyle = hp < 0.34 ? RED : '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, tr + 7, -1.5708, -1.5708 + 6.2832 * hp); ctx.stroke();
        } else {
          // (the bleed-out runs down red; a revive fills white)
          const left = 1 - S.tbl[i] / TROOPER.bleed, rev = S.trv[i] / TROOPER.revive;
          ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, tr + 7, -1.5708, -1.5708 + 6.2832 * left); ctx.stroke();
          if (rev > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, tr + 11, -1.5708, -1.5708 + 6.2832 * rev); ctx.stroke(); }
        }
        if (i === me) { ctx.fillStyle = '#05030d'; ctx.beginPath(); ctx.arc(x, y, tr * 0.22, 0, 6.2832); ctx.fill(); }
      }
      // the floating stick (where the thumb went down)
      if (stick) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(stick.x0, stick.y0, 44, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(stick.x, stick.y, 20, 0, 6.2832); ctx.fill();
      }
      if (countdown > 0) {
        ctx.fillStyle = 'rgba(5, 3, 13, 0.6)'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffffff'; ctx.font = '900 96px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(Math.ceil(countdown / 1000)), w / 2, h / 2);
      }
    },
    close() { if (ro) ro.disconnect(); },
  };
}
