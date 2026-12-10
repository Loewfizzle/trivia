// THE LEGENDS PASS (Dec 10 — docs/harbor/passes/legends.md; the owner's inbox Dec 8 10:05 – 10:21 pm) — NO QUARTER + THE REAPER, the motion of the
// two LEGENDARY cards on the SHARED surface (js/fx/renderer.js — never a canvas per card) through THE GL PAINTER. The art (Grok's master) is the
// card's material (css/vault.css .vl-s-ml-*); this draws what moves over it, in ART px mapped exactly like the CSS crop (ml-specs.js#mlMap).
// THE SMOKE — FULL-CARD + LIVE, LIKE INFERNO (the owner, 10:20 + 10:21 pm): the whole bottom half edge to edge, billowing up, wisps reaching higher.
// Built the INFERNO way (js/fx/flames.js): a baked flipbook of a real smoke FIELD (js/fx/smokebook.js), two layers crossing (a tall slow one
// behind, a quicker one in front), each in the card's own palette — NO QUARTER toxic acid-green, THE REAPER moonlit blue-grey. Grok's plates FEED
// it (the pass's call): his billow / wisps plate rising slowly behind the field (the master's own smoke keeps moving) + his ground mist / fog
// ROLLING sideways along the foot (mirror-tiled — no seam). The LEFT RULE does NOT apply: the smoke runs under the text the INFERNO way (the
// plates' glass + the text washes read over it).
// THE EYES (additive, from Grok's eye plates): NO QUARTER = a slow pulse + a quick flare every ~5.6 s (nqEyesAt) · THE REAPER = a heartbeat, two
// thumps, then a bigger flare at the loop's end, every ~4.2 s (rpEyesAt). THE BORDER LASER (every legendary) in the card's own light.
// The slim strip: the smoke along its bottom edge, the eyes clear (they sit in the strip's middle band), calmer under the plate. Reduced motion =
// the still frame (each waits for its images — sg-kit.js#image calls renderer.js#fxAssetIn when one lands).
import { stamp, glow, unit, wob, fract } from './kit.js';
import { image } from './sg-kit.js';
import { rrect } from './renderer.js';
import { drawLaser } from './laser.js';
import { drawSmoke } from './smokebook.js';
import { ML_SPECS, PLATES, mlMap, nqEyesAt, rpEyesAt } from './ml-specs.js';

export const ML_ART = new URL('../../assets/vault/ml/', import.meta.url).href;
const img = n => image(`${ML_ART}ml-${n}.webp`);
/** plate `n` drawn at its own place on the art (its box), scaled k, nudged (dx, dy) slot px, at alpha a */
function plate(c, n, M, a, dx = 0, dy = 0, sc = 1) {
  const im = img(n); if (!im || a <= 0.003) return;
  const [bx, by, bw, bh] = PLATES[n], k = M.k, W = bw * k * sc, H = bh * k * sc;
  const x = M.ox + (bx + bw / 2) * k - W / 2 + dx, y = M.oy + (by + bh) * k - H + dy;   // (scaled about its foot's centre: the smoke grows UP)
  c.globalAlpha = Math.min(1, a); c.drawImage(im, x, y, W, H);
}
/** the ground mist / fog ROLLING sideways: the plate's band mirror-tiled across the whole slot (each copy flipped — the edges meet, no seam) */
function bed(c, n, M, s, t, a, speed) {
  const im = img(n); if (!im || a <= 0.003) return;
  const [, by, bw, bh] = PLATES[n], k = M.k, W = bw * k, y = M.oy + by * k, H = Math.max(bh * k, s.h + 2 - y);   // (stretched to the slot's foot: the art's own bottom edge never shows)
  const off = fract(t * speed / (2 * W)) * 2 * W;
  c.globalAlpha = Math.min(1, a);
  for (let x = -off, i = 0; x < s.w; x += W, i++) {
    if (x + W < 0) continue;
    if (i % 2 === 0) c.drawImage(im, x, y, W, H);
    else { c.save(); c.translate(x + W, y); c.scale(-1, 1); c.drawImage(im, 0, 0, W, H); c.restore(); }
  }
}
const LOOK = {
  'card-noquarter': { eyes: nqEyesAt, plateA: 0.2, smoke: 'nq-smoke', bed: 'nq-mist', bedV: 9, laser: ['140,235,110', '50,200,50'],
    pal: { k: 'nq', lo: '24,96,26', hi: '178,255,120', a: 0.82 }, palB: { k: 'nq-b', lo: '10,50,14', hi: '110,220,80', a: 0.75 } },
  'card-reaper': { eyes: rpEyesAt, plateA: 0.4, smoke: 'rp-smoke', bed: 'rp-fog', bedV: 6, laser: ['160,190,240', '90,125,210'],
    pal: { k: 'rp', lo: '46,60,86', hi: '206,220,244', a: 0.8 }, palB: { k: 'rp-b', lo: '22,30,48', hi: '140,162,200', a: 0.72 } },
};
const RISE = 11;   // (Grok's plate rising: one lap every 11 s, two copies a half-lap apart, each fading in at the foot + out as it climbs)

function draw(id) {
  const S = ML_SPECS[id], L = LOOK[id];
  return (c, s, t, Q) => {
    const full = !!s.opts.full, still = !!Q.still, rad = s.opts.radius || 12, { w, h } = s, U = unit(s);
    const M = mlMap(w, h, full ? S.full : S.strip), k = M.k, X = x => M.ox + x * k, Y = y => M.oy + y * k;
    const seed = s.opts.seed || 0, q = Q.q == null ? 1 : Q.q, calm = s.opts.calm ? 0.85 : 1;
    c.save(); rrect(c, 0, 0, w, h, rad); c.clip();
    c.globalCompositeOperation = 'source-over';
    // 1 · GROK's PLATE rising behind the field — two copies a half-lap apart: each fades in low, climbs ~18 % of the art, fades out
    for (let i = 0; i < 2; i++) {
      const u = fract(t / RISE + i * 0.5), env = Math.sin(u * Math.PI);   // (the still = the live frame at stillT: THE INVISIBLE SWAP)
      plate(c, L.smoke, M, (full ? L.plateA : L.plateA * 0.8) * env, wob(t * 0.2, i) * 6 * k, -u * 130 * k, 1 + u * 0.08);
    }
    // 2 · THE BED: the ground mist / fog rolling sideways along the foot (both directions: two speeds, the far one slower)
    bed(c, L.bed, M, s, t, full ? 0.5 : 0.42, L.bedV * k * 10);
    bed(c, L.bed, M, s, -t * 0.6 + 37, full ? 0.26 : 0.2, L.bedV * k * 10);
    // 3 · THE SMOKE (the field — two layers crossing: a tall slow one behind, a quicker one in front, the whole bottom half edge to edge)
    const band = (full ? h * 0.62 : h * 1.05) * calm, base = h + U * 0.06;
    drawSmoke(c, 0, w, base, band, t, L.palB, { loop: 7.5, a: 0.5 + 0.1 * q, seed: seed + 0.2, drift: -U * 0.05, stretch: 1.35 });
    drawSmoke(c, 0, w, base + U * 0.02, band * 0.72, t, L.pal, { loop: 5.2, a: 0.55, seed: seed + 0.7, drift: U * 0.08, stretch: 1.05 });
    if (q > 0.5) drawSmoke(c, 0, w, base + U * 0.04, band * 0.46, t, L.pal, { loop: 3.9, a: 0.34, seed: seed + 0.45, drift: -U * 0.12, stretch: 0.9 });
    // 4 · THE WISPS reaching higher: a TALL, faint layer of the same field behind — its top torn into wisps (the field thins to nothing at its top)
    drawSmoke(c, 0, w, base, (full ? h * 1.02 : h * 1.5) * calm, t, L.palB, { loop: 9.5, a: full ? 0.3 : 0.22, seed: seed + 0.9, drift: U * 0.03, stretch: 1.7 });
    // 5 · the strip's calm under the plate (INFERNO's way — one wash: the name always reads)
    if (!full) {
      const g = c.createLinearGradient(0, 0, w * 0.6, 0); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(0.65, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w * 0.6, h);
    }
    // 6 · THE EYES (additive): Grok's plate on the sockets + a glow round each + a hot core
    c.globalCompositeOperation = 'lighter';
    const E = L.eyes(t + seed * 0.7, false), r = S.eyeR * k;   // (the still = the live curve at stillT — the eyes lit mid-flare: THE INVISIBLE SWAP)
    plate(c, id === 'card-noquarter' ? 'nq-eyes' : 'rp-eyes', M, 0.82 * E.i);
    for (const [ex, ey] of S.eyes) {
      stamp(c, glow(S.ember, 0.18), X(ex), Y(ey), r * (2.4 + 1.6 * E.flare), 0.36 * E.i);
      stamp(c, glow('255,236,200', 0.3), X(ex), Y(ey), r * (0.55 + 0.35 * E.flare), 0.5 * E.i * E.i);
    }
    c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // 7 · THE BORDER LASER (every legendary) in the card's own light
    c.save(); drawLaser(c, w, h, t, { rgb: L.laser[0], rgb2: L.laser[1], still, radius: rad }); c.restore();
  };
}

// (stillT — THE INVISIBLE SWAP: a list's first live frame lands a beat off the still moment, so the still sits where the eyes change slowly — for
//  the strip's seed (+0.7 s) AND the full card's (+2.1 s): NO QUARTER near its pulse's top, THE REAPER between the heartbeat and the flare)
export const mlNoQuarter = { id: 'mlNoQuarter', tier: 'legendary', bleed: 0, stillT: 0.4, draw: draw('card-noquarter') };
export const mlReaper = { id: 'mlReaper', tier: 'legendary', bleed: 0, stillT: 0.4, draw: draw('card-reaper') };
