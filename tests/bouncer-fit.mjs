// THE BOUNCER — THE AUTOMATIC CHECK (B2a-FIX 1: FAIR TO JUDGE — docs/bouncer.md "THE AUTOMATIC CHECK"). PURE: a pack's manifest in,
// a list of what is WRONG out. Per body × prop: the prop's SOLID box (`b` — alpha over 110, never its glow edge) against that body's
// own part, MEASURED WITHOUT HAIR (`parts` — the face brows → chin and cheek → cheek, the eyes, the skull's top, the ears, the upper
// lip, the hand, the wrist; scripts/bouncer-render/bn_fit.py → render_props.py → pack.py):
//   REAL SIZE     a thing WORN is as big as the part it is worn on allows (sunglasses = the face's width; a hat = the head's; a band =
//                 the wrist's); a thing HELD is the size the real thing is (a phone 15 cm, a ticket 15 cm, a board 80 cm …)
//   ON ITS PART   a hat ON the skull (its brim comes down over the skull's top, never over the eyes) · headphones: a band over the
//                 skull + a cup on each ear · shades ON the eyes · a moustache ON the upper lip · a band ON the wrist · a held thing
//                 IN the hand
//   ITS SHARE     no prop covers more of the face than its share (`fc`, per mille of the face's box: a phone 2 %, a hat 12 % …)
//   OR BANNED     a pair the rig could not fit (`nofit`) or that THE BAN TABLE bans is not checked — but a `nofit` pair MUST be
//                 banned, and a pair that is NOT banned must have its sprite.
// Used by tests/bouncer-lab.test.mjs (the pack in assets/bouncer) and by `node scripts/bouncer-render/fit_check.mjs <guests.json>`.
import { PROPS, BODIES, BAN, BAN_T, TRAIT_KEYS, SL_TORSO } from '../js/games/bouncer/tuning.js';

const W = b => b[2] - b[0], H = b => b[3] - b[1], CX = b => (b[0] + b[2]) / 2, CY = b => (b[1] + b[3]) / 2;
const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const r1 = v => Math.round(v * 10) / 10;

/** every (body, key) the line can show: a prop a body does not ban · a trait a body does not ban */
export function pairs() {
  const out = [];
  BODIES.forEach((body, bi) => {
    PROPS.forEach((p, k) => { if (p.slot !== SL_TORSO && !((BAN[bi] >> k) & 1)) out.push([body, p.id]); });
    TRAIT_KEYS.forEach((t, k) => { if (t && !((BAN_T[bi] >> k) & 1)) out.push([body, t]); });
  });
  return out;
}
const bannedKey = (body, key) => {
  const bi = BODIES.indexOf(body), k = PROPS.findIndex(p => p.id === key), t = TRAIT_KEYS.indexOf(key);
  return k >= 0 ? ((BAN[bi] >> k) & 1) === 1 : t >= 0 ? ((BAN_T[bi] >> t) & 1) === 1 : false;
};

/**
 * THE CHECK of one manifest → { fails: ['rex · cowboy: …'], n: pairs checked }. `opts.all` = check every sprite that is in the
 * pack, banned or not (looking at an old pack); `opts.bans` = false → do not hold `nofit` + the missing sprites to THE BAN TABLE.
 */
export function checkFit(man, opts = {}) {
  const fails = [], px = man.pxm;
  let n = 0;
  const say = (body, key, what) => fails.push(`${body} · ${key}: ${what}`);
  for (const body of BODIES) {
    const g = man.guests[body];
    if (!g) continue;
    if (!g.parts) { fails.push(`${body}: the pack holds no body parts (measured without hair) to check a prop against`); continue; }
    // ---- OR BANNED: what the rig could not fit is banned; what is not banned is in the pack
    if (opts.bans !== false) {
      for (const key of g.nofit || []) if (!bannedKey(body, key)) say(body, key, 'the rig could not fit it on this body — THE BAN TABLE must ban it');
      for (const [b2, key] of pairs()) if (b2 === body && !g.props[key]) say(body, key, 'not banned, but it has no sprite');
    }
    // the hair's top = the top of the standing body sprite (px from the ground: up is negative)
    const hairTop = g.sprites['n-idle'] ? g.sprites['n-idle'][6] : null;
    for (const [key0, p] of Object.entries(g.props)) {
      const key = key0.replace(/-l$/, ''), left = key0.endsWith('-l');
      if (!opts.all && bannedKey(body, key)) continue;
      if (!TRAIT_KEYS.includes(key) && !PROPS.some(q => q.id === key)) continue;   // (a sprite the game no longer asks for)
      const P = g.parts[p.ref];
      if (!P || !p.b) { say(body, key0, 'no solid box / no parts on its frame'); continue; }
      n++;
      const B = p.b, bw = W(B), bh = H(B), m = v => v * px;   // (metres at the rope → master px)
      const face = P.face, fw = W(face), fh = H(face), eyes = P.eyes, ears = P.ears, ew = W(ears), fcx = CX(face);
      const hand = left ? P.handL : P.handR, wrist = left ? P.wristL : P.wristR;
      const bad = what => say(body, key0, what);
      const share = lim => { if (p.fc > lim) bad(`covers ${r1(p.fc / 10)} % of the face (its share: ${r1(lim / 10)} %)`); };
      const inHand = () => { if (!hit(B, hand)) bad(`not in the hand (its box ${B.map(Math.round)} · the hand ${hand.map(Math.round)})`); };
      const size = (v, lo, hi, what) => { if (v < m(lo) || v > m(hi)) bad(`${what} is ${r1(v / px * 100)} cm at the rope (real size: ${lo * 100}–${hi * 100} cm)`); };
      switch (key) {
        case 'sunglasses':
          if (B[0] > eyes[0] + 2 || B[2] < eyes[2] - 2) bad(`does not span both eyes (x ${Math.round(B[0])}…${Math.round(B[2])} · the eyes ${Math.round(eyes[0])}…${Math.round(eyes[2])})`);
          if (CY(eyes) < B[1] || CY(eyes) > B[3]) bad(`not ON the eyes (y ${Math.round(B[1])}…${Math.round(B[3])} · the eyes' middle ${Math.round(CY(eyes))})`);
          if (bw < 0.85 * fw || bw > 1.4 * fw) bad(`${r1(bw / fw)} × the face's width (face-width: 0.85–1.4)`);
          if (bh > 0.6 * fh) bad(`${r1(bh / fh)} × the face's height`);
          share(330); break;
        case 'roundglasses':
          if (CY(eyes) < B[1] || CY(eyes) > B[3] || CX(eyes) < B[0] || CX(eyes) > B[2]) bad('not ON the eyes');
          if (bw > 1.45 * Math.max(fw, ew)) bad(`${r1(bw / fw)} × the face's width (glasses-sized: at most the head's)`);
          if (bh > Math.max(0.55 * fh, 2.2 * H(eyes))) bad(`${r1(bh / fh)} × the face's height (glasses-sized: a lens covers an eye, no more)`);
          share(300); break;
        case 'headphones':
          if (B[0] > ears[0] + 0.1 * ew || B[2] < ears[2] - 0.1 * ew) bad('no cup on each ear (it does not reach both ears)');
          if (bw > 1.3 * ew) bad(`${Math.round(bw / ew * 100) / 100} × the head's width at the ears (a band ON the head, a cup OVER each ear: at most 1.3 — wider is a hoop round the head)`);
          if (B[1] < P.top[1] - m(0.11)) bad(`its band is ${r1((P.top[1] - B[1]) / px * 100)} cm over the skull's top (a band ON the head: at most 11)`);
          if (B[1] > P.top[1] + m(0.03)) bad('its band does not go over the skull');
          if (B[3] < CY(ears) - m(0.01)) bad('its cups do not come down to the ears');
          if (B[3] > CY(ears) + m(0.075) * Math.max(1, g.m.hs)) bad(`its cups hang ${r1((B[3] - CY(ears)) / px * 100)} cm under the ears (a cup ON each ear)`);
          share(170); break;
        case 'cowboy': case 'cap': {
          const seat = P.top[1] + 0.35 * (P.brow[1] - P.top[1]);
          if (B[3] < seat) bad(`floats: its lowest edge is ${r1((seat - B[3]) / px * 100)} cm over where a hat sits on the skull`);
          if (B[3] > eyes[1] + (key === 'cap' ? 0.12 * fh : 0.04 * fh)) bad('comes down over the eyes');
          const [lo, hi] = key === 'cowboy' ? [1.25, 2.3] : [0.85, 1.8];
          if (bw < lo * ew || bw > hi * ew) bad(`${r1(bw / ew)} × the head's width at the ears (real size: ${lo}–${hi})`);
          if (Math.abs(CX(B) - fcx) > (key === 'cowboy' ? 0.16 : 0.42) * ew) bad('not centred on the head');
          if (hairTop != null && B[1] > hairTop + m(0.045)) bad(`the hair stands ${r1((B[1] - hairTop) / px * 100)} cm over the hat (it sits on the SKULL: hair that tall → ban the pair)`);
          share(key === 'cowboy' ? 130 : 200); break;
        }
        case 'parrot':
          size(bh, 0.16, 0.40, 'the parrot');
          if (!hit(B, [P.shR[0] - m(0.14), P.shR[1] - m(0.40), P.shR[0] + m(0.14), P.shR[1] + m(0.06)])) bad('not on the shoulder');
          share(120); break;
        case 'green': case 'pink': case 'blue': case 'orange': case 'vip': {
          const R = Math.max(wrist[2], wrist[3] / 2), d = Math.hypot(CX(B) - wrist[0], CY(B) - wrist[1]), vip = key === 'vip';
          if (d > (vip ? 1.5 : 1.0) * R + m(0.01)) bad(`not ON the wrist (its middle is ${r1(d / px * 100)} cm from the wrist's)`);
          if (Math.max(bw, bh) > (vip ? 3.4 : 2.5) * R + m(0.02)) bad(`${r1(Math.max(bw, bh) / px * 100)} cm across at the rope (wrist-sized: the wrist is ${r1(2 * wrist[2] / px * 100)} cm)`);
          if (Math.min(bw, bh) < m(0.03)) bad('thinner than a band');
          share(0); break;
        }
        case 'phone': size(Math.max(bw, bh), 0.11, 0.22, 'the phone'); size(Math.min(bw, bh), 0.05, 0.14, 'the phone\'s width'); inHand(); share(25); break;
        case 'ticket': size(Math.max(bw, bh), 0.09, 0.22, 'the ticket'); inHand(); share(25); break;
        case 'glow': size(Math.max(bw, bh), 0.14, 0.36, 'the glow sticks'); inHand(); share(40); break;
        case 'boombox':
          size(bw, 0.30, 0.58, 'the boombox'); inHand();
          // (touching the body: over the chest — or ON THE SHOULDER, against the head: within 7 cm of the shoulder's joint)
          if (B[2] < Math.min(P.shR[0], P.shL[0]) - m(0.07) || B[0] > Math.max(P.shR[0], P.shL[0]) + m(0.07)) bad('floats beside the body (it does not touch it)');
          share(40); break;
        case 'skateboard': size(Math.max(bw, bh), 0.60, 1.05, 'the skateboard'); size(Math.min(bw, bh), 0.15, 0.40, 'the skateboard\'s width'); inHand(); share(50); break;
        case 'balloon': size(bw, 0.20, 0.42, 'the balloon'); inHand(); share(70); break;
        case 'umbrella': size(bw, 0.45, 0.95, 'the umbrella'); if (bh < m(0.30)) bad(`only ${r1(bh / px * 100)} cm tall: not a whole umbrella`); inHand(); share(90); break;
        case 'moustache':
          if (CY(B) < P.sub[1] - 3 || CY(B) > P.mouth[1] + 3) bad(`not ON the upper lip (its middle y ${Math.round(CY(B))} · the lip ${Math.round(P.sub[1])}…${Math.round(P.mouth[1])})`);
          if (B[1] < P.nose[1] - 4) bad('reaches over the nose\'s tip');
          if (B[1] < eyes[3]) bad('over the eyes');
          if (bw > 0.85 * Math.max(fw, W(P.band))) bad(`${r1(bw / fw)} × the face's width`);
          share(140); break;
        case 'beard':
          if (B[1] < eyes[3] - 2) bad('reaches over the eyes');      // (its sides climb the jaw to the ears: never higher than the eyes)
          if (B[3] < P.chin[1] - 0.12 * fh) bad('does not reach the chin');
          if (Math.abs(CX(B) - fcx) > 0.2 * Math.max(fw, ew)) bad('not centred under the mouth');
          break;
        case 'bandana':
          if (P.band[1] < B[1] - m(0.02) || P.band[1] > B[3] + m(0.02)) bad('not on the hat band\'s line');
          if (bw > 2.0 * ew) bad(`${r1(bw / ew)} × the head's width`);
          share(200); break;
        case 'mohawk':
          if (B[3] < P.top[1] - m(0.05)) bad('floats over the skull');
          if (bh > m(0.34)) bad(`${r1(bh / px * 100)} cm tall`);
          share(60); break;
        case 'afro': if (bw > 2.4 * ew) bad(`${r1(bw / ew)} × the head's width`); share(160); break;
        case 'bowtie':
          size(bw, 0.07, 0.19, 'the bow tie');
          if (CY(B) < P.chin[1] - m(0.05) || CY(B) > P.neck[1] + m(0.16)) bad('not at the collar');
          share(60); break;
        case 'scarf': if (B[1] < P.mouth[1]) bad('reaches over the mouth'); if (bw > m(0.5)) bad(`${r1(bw / px * 100)} cm wide`); break;
        default: break;
      }
    }
  }
  return { fails, n };
}
