// LIGHTS OUT — THE LAB's VIEW (docs/lightsout.md "THE LAB"): a plain 2D top-down canvas — circles + lines, no art: THE GRAY BOX (the models are
// P3's lab, the look P6 / P7). It only READS the engine's state. THE COLOUR RULES: the aliens one green family with glowing eyes · the
// players CYAN · BLUE · VIOLET · WHITE with a glowing ring · RED = danger only (a downed player, low health) · no gold.
// The world steps 20 times a second; the picture is drawn every frame BETWEEN the last two ticks (a view-only blend — floats are fine
// here: nothing drawn is ever read by the rules). Sizes come from a ResizeObserver, never from a layout read in the frame.
// P2, NET FEEL (docs/lightsout.md "THE INSTANT OWN TROOPER" · "ROLLBACK"): the world handed in is THE PICTURE's (lockstep.js#P — the
// predicted one with rollback on). A rollback's correction never jumps: every other trooper + every alien keeps its drawn spot and
// eases to the corrected one (feel.js#createEase — ≤ 150 ms, a big gap snaps). The player's OWN trooper is drawn where the lab says
// (`own` — feel.js#createOwn: the world's + the pending inputs), its shots + its aim line start from that drawn spot. Display only:
// nothing here writes the world.
import { FP, ARENA, GAP, BOXES, WRECK, BEAMS, HELIPAD, TROOPER, ALIEN, SHOT, WALKER, SWARMER, BRUTE, OVERLORD, GUNS, CRASH, TICK_MS, TICK_HZ, FX, GADGETS } from './tuning.js';
import { UP, DOWNED, OUT, K_WALKER, K_SWARMER, K_BRUTE, K_OVERLORD, A_DROP, A_WIND, A_DASH, A_WIND2, NGD, G_DRONE, X_GREN, X_HOLE, X_BOOM, X_RING, dronePos } from './engine.js';
import { createEase, createOwn } from './feel.js';

export const SEAT_COLORS = Object.freeze(['#35e0ff', '#4d7dff', '#b06bff', '#ffffff']);
export const SEAT_NAMES = Object.freeze(['CYAN', 'BLUE', 'VIOLET', 'WHITE']);
const GREEN = '#57f287', GREEN_DARK = '#0f5a2c', GREEN_DEEP = '#0a3a1e', EYE = '#eaffb0', RED = '#ff3b4f', WHITE = '#ffffff', CYAN = '#2de2ff';
const KRAD = Object.freeze([WALKER.r, SWARMER.r, BRUTE.r, OVERLORD.r]), TAU = 6.2832;
// (P5 — THE DECK's gray box: a burn = a cyan flicker on the alien (alien fire is never orange / red) · a blast: a grenade's landing ring
//  shrinking in, the flash of a kill / a grenade, a shockwave's ring, a black hole's dark swirl · a ZAP = the owner's colour, a line for 4
//  ticks (a bounce, an arc, a drone's or a turret's shot) · the drones = small dots round their trooper · the turret = a small square ·
//  a SHIELD = a second, white ring (blasts are RINGS, never big see-through discs: those are costly to paint) · the MINIGUN a thin tracer, the SHOTGUN a cone, a SPLIT BEAM its second line)
const VIOLET_DARK = '#1a0b33', HOLE_RIM = '#b06bff', BURN = '#9ff6ff', DRONE_N = GADGETS[G_DRONE].n;
// (P4: the gray box of THE REAL RUN — the two roofs + the gap + the walkway, the wreck, every alien kind and ITS TELEGRAPH (red = danger
//  only: where an attack is about to land), the laser's beam, the slugs, THE BLACKOUT (the floor goes dark; the aliens' glow, the rings and
//  the shots are what is left to see). Nothing is made in a frame: no array, no closure, no string — the colours are constants.)

export function createView(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 390, h = 844, dpr = 1, k = 1, ox = 0, oy = 0;
  // (the last tick's places — the blend's "from"; an alien's slot is checked by its serial so a re-used slot never slides across the roof)
  const ptx = new Float64Array(4), pty = new Float64Array(4), pax = new Float64Array(ALIEN.max), pay = new Float64Array(ALIEN.max), pas = new Int32Array(ALIEN.max);
  const ttx = new Float64Array(4), tty = new Float64Array(4), tax = new Float64Array(ALIEN.max), tay = new Float64Array(ALIEN.max), tas = new Int32Array(ALIEN.max);
  let stepAt = 0, lastTick = -1, heldTick = -1, lastDraw = 0;
  // (THE EASE: 4 troopers, then the aliens — an alien's offset belongs to its serial, never to a re-used slot)
  const NT = 4, NA = ALIEN.max, ease = createEase(NT + NA), eas = new Int32Array(NA), own = createOwn();
  // (the hit flash: an alien's health as last drawn + when it last dropped — the view's own memory, never the world's)
  const vhp = new Int32Array(NA), vfl = new Float64Array(NA), DASH = [5, 5], SOLID = [], DP = [0, 0], DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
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
    /** the world (sub-units) → the screen (CSS px inside the canvas) */
    toScreen: (x, y) => [ox + (x / FP) * k, oy + (y / FP) * k],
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
      const mine = o.own && me >= 0, pulse = 0.5 + 0.5 * Math.sin(now / 90);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#05030d'; ctx.fillRect(0, 0, w, h);
      // THE TWO ROOFS + their glowing railings; the gap between them; THE WALKWAY (from wave 4)
      const gy0 = oy + GAP.y0 * k, gy1 = oy + GAP.y1 * k, gx0 = ox + GAP.x0 * k, gx1 = ox + GAP.x1 * k, rail = stalled ? '#6b7393' : CYAN;
      ctx.fillStyle = '#0c1020'; ctx.fillRect(ox, oy, ARENA.w * k, GAP.y0 * k); ctx.fillRect(ox, gy1, ARENA.w * k, (ARENA.h - GAP.y1) * k);
      if (!S.gate) { ctx.fillStyle = '#141a30'; ctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0); }
      ctx.strokeStyle = rail; ctx.lineWidth = 2;
      ctx.strokeRect(ox + 1, oy + 1, ARENA.w * k - 2, GAP.y0 * k - 2); ctx.strokeRect(ox + 1, gy1 + 1, ARENA.w * k - 2, (ARENA.h - GAP.y1) * k - 2);
      if (!S.gate) { ctx.fillStyle = '#141a30'; ctx.fillRect(gx0 + 2, gy0 - 3, gx1 - gx0 - 4, 6); ctx.fillRect(gx0 + 2, gy1 - 3, gx1 - gx0 - 4, 6); ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.moveTo(gx1, gy0); ctx.lineTo(gx1, gy1); ctx.stroke(); }
      // the helipad + the beam points that are active (the helipad · the lower roof from wave 4 · beside the wreck once it has landed)
      ctx.strokeStyle = GREEN; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(ox + HELIPAD.x * k, oy + HELIPAD.y * k, HELIPAD.r * k, 0, TAU); ctx.stroke();
      if (!S.gate) { ctx.beginPath(); ctx.arc(ox + BEAMS[1][0] * k, oy + BEAMS[1][1] * k, 20 * k, 0, TAU); ctx.stroke(); }
      if (S.wreck) { ctx.beginPath(); ctx.arc(ox + BEAMS[2][0] * k, oy + BEAMS[2][1] * k, 16 * k, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // the cover (crates + vents) · THE WRECK (alien fire: green → cyan, never orange) or its warning (the corner glows red before it lands)
      ctx.fillStyle = '#1b2238'; ctx.strokeStyle = '#3a4466'; ctx.lineWidth = 1;
      for (let b = 0; b < BOXES.length; b++) { const B = BOXES[b]; ctx.fillRect(ox + B[0] * k, oy + B[1] * k, B[2] * k, B[3] * k); ctx.strokeRect(ox + B[0] * k + 0.5, oy + B[1] * k + 0.5, B[2] * k - 1, B[3] * k - 1); }
      if (S.wreck) {
        ctx.fillStyle = '#10161f'; ctx.fillRect(ox + WRECK[0] * k, oy + WRECK[1] * k, WRECK[2] * k, WRECK[3] * k);
        ctx.strokeStyle = pulse > 0.5 ? GREEN : CYAN; ctx.lineWidth = 2; ctx.strokeRect(ox + WRECK[0] * k + 1, oy + WRECK[1] * k + 1, WRECK[2] * k - 2, WRECK[3] * k - 2);
      }
      // THE BLACKOUT: the floor goes dark — everything drawn from here on glows through it
      if (S.dark) { ctx.fillStyle = '#000000'; ctx.globalAlpha = 0.78; ctx.fillRect(ox, oy, ARENA.w * k, ARENA.h * k); ctx.globalAlpha = 1; }
      if (S.crash > 0) {
        ctx.fillStyle = RED; ctx.globalAlpha = 0.15 + 0.25 * pulse; ctx.fillRect(ox + WRECK[0] * k, oy + WRECK[1] * k, WRECK[2] * k, WRECK[3] * k);
        ctx.globalAlpha = 1; ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.strokeRect(ox + WRECK[0] * k + 1, oy + WRECK[1] * k + 1, WRECK[2] * k - 2, WRECK[3] * k - 2);
        // (the falling ship's shadow closes in)
        const f = S.crash / CRASH.warn; ctx.beginPath(); ctx.arc(ox + (WRECK[0] + WRECK[2] / 2) * k, oy + (WRECK[1] + WRECK[3] / 2) * k, (10 + 60 * f) * k, 0, TAU); ctx.stroke();
      }
      // THE TELEGRAPHS (red = danger: where an attack is about to land) — under the bodies
      ctx.strokeStyle = RED; ctx.fillStyle = RED;
      for (let i = 0; i < NA; i++) {
        if (!S.aon[i]) continue;
        const st = S.ast[i], kd = S.akd[i];
        if (st !== A_WIND && st !== A_WIND2 && st !== A_DASH && !(st === A_DROP && kd === K_OVERLORD)) continue;
        const x = sx(S.ax[i]), y = sy(S.ay[i]);
        if (kd === K_WALKER) { ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, WALKER.hit * k, 0, TAU); ctx.stroke(); }
        else if (kd === K_SWARMER) { ctx.globalAlpha = st === A_DASH ? 0.9 : 0.55; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (S.apx[i] / FP) * k * SWARMER.dash * (st === A_DASH ? S.atm[i] / SWARMER.dash : 1), y + (S.apy[i] / FP) * k * SWARMER.dash * (st === A_DASH ? S.atm[i] / SWARMER.dash : 1)); ctx.stroke(); }
        else if (kd === K_BRUTE) {
          if (st === A_WIND2) { ctx.globalAlpha = 0.25 + 0.35 * (1 - S.atm[i] / BRUTE.stompWind); ctx.beginPath(); ctx.arc(x, y, BRUTE.stompHit * k, 0, TAU); ctx.fill(); }
          else {
            // THE BRUTE'S WARNING: the thin aim line, the blast's circle at its end — fainter while it still follows, solid once it HOLDS; the muzzle charges brighter
            const px = sx(S.apx[i]), py = sy(S.apy[i]), held = S.atm[i] <= BRUTE.lock, ch = 1 - S.atm[i] / (BRUTE.track + BRUTE.lock);
            ctx.globalAlpha = held ? 0.9 : 0.45; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, py); ctx.stroke();
            ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, BRUTE.blastR * k, 0, TAU); ctx.stroke();
            if (held) { ctx.globalAlpha = 0.18 + 0.3 * ch; ctx.fill(); }
            ctx.globalAlpha = 1; ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, (3 + 9 * ch) * k, 0, TAU); ctx.fill(); ctx.fillStyle = RED;
          }
        } else if (st === A_DROP) { ctx.globalAlpha = 0.2 + 0.3 * (1 - S.atm[i] / OVERLORD.land); ctx.beginPath(); ctx.arc(x, y, OVERLORD.landR * k, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.stroke(); }
        else if (st === A_WIND) { ctx.globalAlpha = 0.12 + 0.3 * (1 - S.atm[i] / OVERLORD.slamWind); ctx.beginPath(); ctx.arc(x, y, OVERLORD.slamR * k, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.9; ctx.lineWidth = 2; ctx.stroke(); }
        else { ctx.strokeStyle = GREEN; ctx.globalAlpha = 0.4 + 0.5 * pulse; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (OVERLORD.r + 10 + 14 * (1 - S.atm[i] / OVERLORD.castT)) * k, 0, TAU); ctx.stroke(); ctx.strokeStyle = RED; }
      }
      ctx.globalAlpha = 1;
      // THE BLASTS (P5): a grenade on its way (its ring closing in) · the flash · a shockwave's / LAST STAND's ring · a black hole
      for (let c = 0; c < FX.blasts; c++) {
        const kd = S.p.xk[c];
        if (!kd) continue;
        const x = sx(S.p.xx[c]), y = sy(S.p.xy[c]), r = (S.p.xr[c] / FP) * k, f = S.p.xm[c] > 0 ? S.p.xt[c] / S.p.xm[c] : 0;
        if (kd === X_GREN) { ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * (0.35 + 0.65 * f), 0, TAU); ctx.stroke(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
        else if (kd === X_BOOM) { ctx.strokeStyle = BURN; ctx.globalAlpha = 0.8 * f; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * (1.1 - 0.5 * f), 0, TAU); ctx.stroke(); }
        else if (kd === X_RING) { ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.8 * f; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * (1 - 0.6 * f), 0, TAU); ctx.stroke(); }
        else if (kd === X_HOLE) {
          // (rings only — a big see-through disc is costly to paint; the dark core + the rim + the swirl read as the hole)
          ctx.fillStyle = VIOLET_DARK; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill();
          ctx.strokeStyle = HOLE_RIM; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
          ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 0.45, now / 120, now / 120 + 2.4); ctx.stroke(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      // the slugs (the railgun's)
      ctx.strokeStyle = WHITE; ctx.lineWidth = 2.5; ctx.beginPath();
      // (where the own trooper is DRAWN, less where the world has it: its slugs start from the drawn one and fly into their true line)
      const leadX = mine ? own.x - (ptx[me] + (S.tx[me] - ptx[me]) * a) : 0, leadY = mine ? own.y - (pty[me] + (S.ty[me] - pty[me]) * a) : 0, ttl0 = mine ? Math.max(1, Math.ceil(S.trng[me] * TICK_HZ / SHOT.speed)) : 1;
      for (let s = 0; s < SHOT.max; s++) {
        if (!S.son[s]) continue;
        const f = mine && S.sow[s] === me ? Math.min(1, S.stl[s] / ttl0) : 0;
        const x = sx(S.sx[s] - S.svx[s] * SHOT.sub * (1 - a) + leadX * f), y = sy(S.sy[s] - S.svy[s] * SHOT.sub * (1 - a) + leadY * f);
        ctx.moveTo(x, y); ctx.lineTo(x - (S.svx[s] * SHOT.sub / FP) * k * 0.7, y - (S.svy[s] * SHOT.sub / FP) * k * 0.7);
      }
      ctx.stroke();
      // the aliens: one green family, glowing eyes — each kind its own size + shape; a hit flashes white; a drop comes down its beam
      const lock = me >= 0 ? S.tls[me] : -1;
      let lockX = 0, lockY = 0, locked = false;
      for (let i = 0; i < NA; i++) {
        if (!S.aon[i]) { vhp[i] = 0; continue; }
        if (eas[i] !== S.asr[i]) { ease.drop(NT + i); eas[i] = S.asr[i]; vhp[i] = S.ahp[i]; vfl[i] = 0; }
        if (S.ahp[i] < vhp[i]) vfl[i] = now;
        vhp[i] = S.ahp[i];
        const kd = S.akd[i], st = S.ast[i], from = pas[i] === S.asr[i], x = sx((from ? pax[i] + (S.ax[i] - pax[i]) * a : S.ax[i]) + ease.ox[NT + i]), y = sy((from ? pay[i] + (S.ay[i] - pay[i]) * a : S.ay[i]) + ease.oy[NT + i]);
        const flash = now - vfl[i] < 60, big = kd >= K_BRUTE;   // (a hit: the small ones flash white; a brute / the overlord only its rim — a beam on it would hold it white)
        let ar = KRAD[kd] * k;
        if (i === lock) { lockX = x; lockY = y; locked = true; }
        if (st === A_DROP) {
          // (the beam: a soft column of light, the body growing as it lands)
          const f = 1 - S.atm[i] / (kd === K_OVERLORD ? OVERLORD.land : ALIEN.drop);
          ctx.strokeStyle = GREEN; ctx.globalAlpha = 0.35; ctx.lineWidth = ar * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - (1 - f) * 90 * k - 6); ctx.stroke(); ctx.globalAlpha = 0.5 + 0.5 * f;
          ar *= 0.5 + 0.5 * f;
        }
        ctx.fillStyle = flash && !big ? WHITE : kd === K_BRUTE ? GREEN_DEEP : GREEN_DARK;
        ctx.beginPath();
        if (kd === K_SWARMER) ctx.ellipse(x, y, ar * 1.25, ar * 0.8, 0, 0, TAU); else ctx.arc(x, y, ar, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = flash && big ? WHITE : GREEN; ctx.lineWidth = big ? 3 : 2; ctx.stroke();
        ctx.fillStyle = EYE; ctx.fillRect(x - ar * 0.5, y - ar * 0.25, ar * 0.32, ar * 0.32); ctx.fillRect(x + ar * 0.18, y - ar * 0.25, ar * 0.32, ar * 0.32);
        if (kd === K_OVERLORD) { ctx.fillStyle = EYE; ctx.globalAlpha = 0.5 + 0.5 * pulse; ctx.beginPath(); ctx.arc(x, y - ar * 0.45, ar * 0.3, 0, TAU); ctx.fill(); }   // (the glowing brain)
        ctx.globalAlpha = 1;
        if (kd === K_BRUTE && S.ahp[i] < S.amx[i]) { ctx.fillStyle = GREEN_DEEP; ctx.fillRect(x - ar, y - ar - 7, ar * 2, 3); ctx.fillStyle = GREEN; ctx.fillRect(x - ar, y - ar - 7, ar * 2 * S.ahp[i] / S.amx[i], 3); }
        if (i === lock) { ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, ar + 6, 0, TAU); ctx.stroke(); }
      }
      // THE ZAPS (P5 — a bounce, an arc, a drone's / a turret's shot: the owner's colour, fading over 4 ticks) · a burning alien's flicker
      ctx.lineWidth = 2;
      for (let c = 0; c < FX.zaps; c++) {
        if (S.p.zt[c] <= 0) continue;
        ctx.strokeStyle = SEAT_COLORS[S.p.zo[c] & 3]; ctx.globalAlpha = S.p.zt[c] / 4;
        ctx.beginPath(); ctx.moveTo(sx(S.p.zx0[c]), sy(S.p.zy0[c])); ctx.lineTo(sx(S.p.zx1[c]), sy(S.p.zy1[c])); ctx.stroke();
      }
      ctx.fillStyle = BURN;
      for (let i = 0; i < NA; i++) if (S.aon[i] && S.d.abn[i] > 0) { ctx.globalAlpha = 0.5 + 0.5 * pulse; ctx.beginPath(); ctx.arc(sx(S.ax[i]), sy(S.ay[i]) - KRAD[S.akd[i]] * k, 3, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      // the troopers: their colour + a glowing ring; DOWNED = red (danger), OUT = a faint mark, AWAY (the drop-out rule) = a dashed, dim ring
      const tr = TROOPER.r * k;
      // (THE TURRETS, where each was dropped this wave · THE DRONES round their trooper)
      for (let i = 0; i < S.n; i++) {
        if (S.d.ton[i]) { const x = sx(S.d.tux[i]), y = sy(S.d.tuy[i]); ctx.fillStyle = '#05030d'; ctx.fillRect(x - 6, y - 6, 12, 12); ctx.strokeStyle = SEAT_COLORS[i]; ctx.lineWidth = 2; ctx.strokeRect(x - 6, y - 6, 12, 12); }
        const L = S.d.tgl[i * NGD + G_DRONE];
        if (L > 0 && S.tst[i] === UP) {
          ctx.fillStyle = SEAT_COLORS[i];
          for (let q = 0; q < DRONE_N[L - 1]; q++) { dronePos(S, i, q, DP); ctx.beginPath(); ctx.arc(sx(DP[0]), sy(DP[1]), 3.5, 0, TAU); ctx.fill(); }
        }
      }
      // (THE AIM LINE: the own lock-on, from the DRAWN trooper)
      if (mine && locked && S.tst[me] === UP) { ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.28; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx(own.x), sy(own.y)); ctx.lineTo(lockX, lockY); ctx.stroke(); ctx.globalAlpha = 1; }
      for (let i = 0; i < S.n; i++) {
        const self = mine && i === me, st = S.tst[i], c = SEAT_COLORS[i], away = S.taw[i] === 1;
        const x = sx(self ? own.x : ptx[i] + (S.tx[i] - ptx[i]) * a + ease.ox[i]), y = sy(self ? own.y : pty[i] + (S.ty[i] - pty[i]) * a + ease.oy[i]);
        if (st === OUT) { ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.25; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, tr, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; continue; }
        // THE LASER's beam (it fired within the last two ticks): from the drawn trooper to where it ends · the railgun's muzzle flash
        if (st === UP && S.tick - S.tft[i] <= 2 && S.tgun[i] >= 0) {
          const kind = GUNS[S.tgun[i]].shot;
          if (kind === 0 || kind === 2) {
            // (the LASER's beam · the MINIGUN's thin tracer — and a SPLIT BEAM's second line)
            ctx.strokeStyle = c; ctx.lineWidth = kind ? 1.5 : 3; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(sx(S.tex[i]), sy(S.tey[i]));
            if (S.d.tsx[i] || S.d.tsy[i]) { ctx.moveTo(x, y); ctx.lineTo(sx(S.d.tsx[i]), sy(S.d.tsy[i])); }
            ctx.stroke(); ctx.globalAlpha = 1;
          } else if (kind === 3) {
            // (the SHOTGUN's cone, to its range)
            const ex = sx(S.tex[i]) - x, ey = sy(S.tey[i]) - y, sp = GUNS[3].fan / 1000;
            ctx.fillStyle = c; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ex - ey * sp, y + ey + ex * sp); ctx.lineTo(x + ex + ey * sp, y + ey - ex * sp); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
          } else { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, tr * 0.5, 0, TAU); ctx.fill(); }
        }
        ctx.globalAlpha = st === DOWNED || away ? 0.45 : 1;
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, tr * 0.72, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        // (the glowing ring — at most four a frame: the only blur on the page)
        ctx.strokeStyle = st === DOWNED ? RED : c; ctx.lineWidth = i === me ? 3 : 2; ctx.shadowColor = st === DOWNED ? RED : c; ctx.shadowBlur = away ? 0 : 10;
        if (away) ctx.setLineDash(DASH);
        ctx.beginPath(); ctx.arc(x, y, tr + 3, 0, TAU); ctx.stroke();
        if (away) ctx.setLineDash(SOLID);
        ctx.shadowBlur = 0;
        if (S.tick - S.tht[i] <= 3) { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, tr + 5, 0, TAU); ctx.stroke(); }   // (it was just hurt)
        if (st === UP && S.d.tsh[i] > 0) { ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.75; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, tr + 12, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }   // (BARRIER: the shield)
        if (st === UP) {
          // (health: an arc of the ring's colour — red under a third)
          const hp = S.tmhp[i] > 0 ? S.thp[i] / S.tmhp[i] : 0;
          ctx.strokeStyle = hp < 0.34 ? RED : WHITE; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, tr + 7, -1.5708, -1.5708 + TAU * hp); ctx.stroke();
        } else {
          // (the bleed-out runs down red; a revive fills white)
          const left = 1 - S.tbl[i] / TROOPER.bleed, rev = S.trv[i] / TROOPER.revive;
          ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, tr + 7, -1.5708, -1.5708 + TAU * left); ctx.stroke();
          if (rev > 0) { ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, tr + 11, -1.5708, -1.5708 + TAU * rev); ctx.stroke(); }
        }
        if (i === me) { ctx.fillStyle = '#05030d'; ctx.beginPath(); ctx.arc(x, y, tr * 0.22, 0, TAU); ctx.fill(); }
      }
      // the floating stick (where the thumb went down)
      if (stick) {
        ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(stick.x0, stick.y0, stick.r || 44, 0, TAU); ctx.stroke();
        ctx.fillStyle = WHITE; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(stick.x, stick.y, stick.dot || 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (countdown > 0) {
        ctx.fillStyle = '#05030d'; ctx.globalAlpha = 0.6; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
        ctx.fillStyle = WHITE; ctx.font = '900 96px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(DIGITS[Math.min(9, Math.ceil(countdown / 1000))], w / 2, h / 2);
      }
    },
    close() { if (ro) ro.disconnect(); },
  };
}
