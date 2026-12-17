// FREEFALL — WHAT'S NEW (MAGMA A, Dec 16 · MAGMA B, Dec 17 — docs/freefall.md "MAGMA B"): FREEFALL's use of THE KIT's sheet
// (js/games/kit/whats-new.js) — OVERDRIVE ONLY (how to earn it + what it does), short, readable at a real iPhone's size, ONE dismiss button,
// and a HERO the game draws itself: the ball charging plasma blue → THE ARC-FLASH → it slams through 5 floors → again (a ~3 s loop, 60 fps,
// stopped when the sheet closes; ONE still frame — the full charge — under prefers-reduced-motion). Nothing about floor 250, the Magma
// Core or the crumbling floors. A LAZY chunk (stage.js opens it at a calm moment — never in a match, never mid-run). Seen per game + update
// id: the CALLER's memory (WN_MEMORY — the cartridge + the daily; the stage marks it as it opens).
import { openWhatsNew as openKit, wnMemory } from '../kit/whats-new.js';

/** the update: its id (a NEW id shows the sheet once more — MAGMA A's was 'ff:new:overdrive') + its date */
export const WN_ID = 'magma-b', WN_DATE = 'DEC 17';
export const WN_MEMORY = () => wnMemory('freefall', WN_ID);
export const WN_LINES = Object.freeze([
  [{ b: 'FALL 10 FLOORS WITHOUT A BOUNCE.' }],
  ['Your ball charges up, then ', { b: 'SLAMS DOWN 5 FLOORS' }, ' — gaps or red.'],
  ['It always lands safe. Blaze smashes count.'],
]);

// ---- THE HERO: the game's own ball + floors, drawn live (Canvas 2D — the stage's WebGL stays the stage's)
const LOOP = 3, CHARGE = 1, FLASH = 0.18, SLAM = 1, FLOORS = 7;
const smooth = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** draw the hero into `box` → stop() */
export function heroOverdrive(box) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.className = 'gk-wn-cv'; box.append(cv);
  if (!g) return () => {};
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1, raf = 0, t0 = 0, dead = false;
  // (each floor's shards, made ONCE: [angle, speed, spin] × 9)
  const SH = Array.from({ length: FLOORS }, (_, f) => Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * Math.PI * 2 + f; return [a, 0.6 + ((k * 37 + f * 11) % 10) / 14, (k & 1 ? 1 : -1) * (2 + (k % 3))]; }));
  // (the sizes come from a ResizeObserver — never a layout read in the frame)
  const fit = (w, hh) => { dpr = Math.min(3, window.devicePixelRatio || 1); W = w; H = hh; cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(hh * dpr)); if (reduce) { draw(CHARGE * 0.92); cv.__frames = 1; } };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { const r = es[es.length - 1].contentRect; fit(r.width, r.height); }) : null;
  if (ro) ro.observe(box); else fit(300, 180);
  function slab(cx, y, rx, ry, top, rim, side) {
    g.fillStyle = side; g.beginPath(); g.ellipse(cx, y + ry * 0.55, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, y); g.ellipse(cx, y, rx, ry, 0, Math.PI, 0, true); g.fill();
    g.fillStyle = top; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  }
  function arcs(x, y, r, n, len, seed) {
    g.strokeStyle = 'rgba(200, 230, 255, 1)'; g.lineWidth = 2.5; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      let s = (seed * 131 + i * 977) % 1009, a = (i / n) * Math.PI * 2 + (s % 60) / 30, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      g.beginPath(); g.moveTo(px, py);
      for (let k = 1; k <= 4; k++) { s = (s * 73 + 41) % 1009; const d = r + len * k / 4, j = ((s % 100) / 100 - 0.5) * 0.9; px = x + Math.cos(a + j) * d; py = y + Math.sin(a + j) * d; g.lineTo(px, py); }
      g.stroke();
    }
  }
  function draw(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b0820'); bg.addColorStop(1, '#1a0f3a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const cx = W / 2, rx = Math.min(W * 0.34, 120), ry = rx * 0.3, gap = H * 0.2, rb = Math.max(8, rx * 0.13), yTop = H * 0.3;
    const slam = t < CHARGE + FLASH ? 0 : smooth(Math.min(1, (t - CHARGE - FLASH) / SLAM)), scroll = slam * 5 * gap;
    const charge = t < CHARGE ? t / CHARGE : t < CHARGE + FLASH + SLAM ? 1 : Math.max(0, 1 - (t - CHARGE - FLASH - SLAM) / 0.6);
    const fade = t > LOOP - 0.35 ? (LOOP - t) / 0.35 : 1;
    g.globalAlpha = fade;
    // the pillar, then the floors from the lowest up (the nearer covers the further)
    g.fillStyle = '#2b2470'; g.fillRect(cx - rx * 0.16, 0, rx * 0.32, H);
    for (let f = FLOORS - 1; f >= 0; f--) {
      const y = yTop + f * gap - scroll, gone = f >= 1 && f <= 5 && slam * 5 >= f - 0.15;
      if (y > H + ry * 2) continue;
      if (!gone) {
        slab(cx, y, rx, ry, f === 6 ? '#3a34a8' : '#4a40c0', '#d6b0ff', '#241c66');
        // a red slice on the floors it smashes through: red is danger — the slam takes it anyway
        if (f >= 2 && f <= 4) { g.fillStyle = '#ff1a3c'; g.beginPath(); g.moveTo(cx, y); g.ellipse(cx, y, rx, ry, 0, Math.PI * (0.15 + f * 0.11), Math.PI * (0.42 + f * 0.11)); g.closePath(); g.fill(); }
        g.fillStyle = '#2b2470'; g.beginPath(); g.ellipse(cx, y, rx * 0.16, ry * 0.16, 0, 0, Math.PI * 2); g.fill();
      } else {
        // its shards fly off, in its own violet + the slam's blue
        const k = Math.min(1, (slam * 5 - f + 0.15) * 0.9);
        for (const [a, v, sp] of SH[f]) {
          const d = k * v * rx * 0.9, sx = cx + Math.cos(a) * (rx * 0.6 + d), sy = y + Math.sin(a) * ry * 0.8 + k * k * gap * 1.4;
          g.save(); g.translate(sx, sy); g.rotate(sp * k); g.globalAlpha = fade * (1 - k);
          g.fillStyle = sp > 0 ? '#9a8cff' : '#5aa6ff'; g.beginPath(); g.moveTo(-6, -3); g.lineTo(7, -1); g.lineTo(-1, 5); g.closePath(); g.fill(); g.restore();
        }
        g.globalAlpha = fade;
      }
    }
    // THE BALL: at the front of its floor, the camera follows it down
    const shake = t < CHARGE ? Math.sin(t * 95) * charge * 1.6 : 0, bx = cx + shake, by = yTop + ry * 0.78 - rb * 0.6;
    if (charge > 0.01) {
      const ar = rb * (2.4 + 2.8 * charge), aura = g.createRadialGradient(bx, by, rb * 0.5, bx, by, ar);
      aura.addColorStop(0, `rgba(150, 205, 255, ${0.9 * charge})`); aura.addColorStop(0.45, `rgba(70, 140, 255, ${0.45 * charge})`); aura.addColorStop(1, 'rgba(40, 90, 255, 0)');
      g.fillStyle = aura; g.beginPath(); g.arc(bx, by, ar, 0, Math.PI * 2); g.fill();
      if (t < CHARGE + FLASH + SLAM) arcs(bx, by, rb * 1.15, 3 + Math.round(3 * charge), rb * (1.1 + 1.4 * charge), Math.floor(t * 14));
    }
    const core = g.createRadialGradient(bx - rb * 0.3, by - rb * 0.3, rb * 0.1, bx, by, rb);
    core.addColorStop(0, '#ffffff'); core.addColorStop(0.5, charge > 0.3 ? '#bfe0ff' : '#ffe6f6'); core.addColorStop(1, charge > 0.3 ? '#3f86ff' : '#ff4fa8');
    g.fillStyle = core; g.beginPath(); g.arc(bx, by, rb, 0, Math.PI * 2); g.fill();
    // THE ARC-FLASH: a blue-white ring runs out + the picture flashes
    if (t >= CHARGE && t < CHARGE + FLASH * 3) {
      const k = (t - CHARGE) / (FLASH * 3);
      g.strokeStyle = `rgba(200, 230, 255, ${1 - k})`; g.lineWidth = 4 * (1 - k) + 1; g.beginPath(); g.ellipse(bx, by, W * 0.62 * k, W * 0.3 * k, 0, 0, Math.PI * 2); g.stroke();
      if (t < CHARGE + FLASH) { g.fillStyle = `rgba(210, 232, 255, ${0.32 * (1 - (t - CHARGE) / FLASH)})`; g.fillRect(0, 0, W, H); }
    }
    g.globalAlpha = 1;
  }
  cv.__frames = 0;   // (the checks: frames drawn — a JS property, never a DOM write a frame)
  const frame = now => { if (dead) return; if (!t0) t0 = now; if (W) { draw(((now - t0) / 1000) % LOOP); cv.__frames++; } raf = requestAnimationFrame(frame); };
  if (!reduce) raf = requestAnimationFrame(frame);
  return () => { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
}

/** open it → the sheet (a swipe, the scrim, Esc or GOT IT close it) */
export function openWhatsNew({ onClose = null } = {}) {
  return openKit({ game: 'freefall', date: WN_DATE, title: 'NEW: OVERDRIVE', lines: WN_LINES, hero: heroOverdrive, onClose });
}
