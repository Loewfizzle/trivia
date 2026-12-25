// BOT BLITZ — STORM WORLD's LIGHTNING (P4C — docs/botblitz.md "STORM WORLD"): WHEN it strikes, which bolt, where — pure numbers, no picture (world.js draws them in the sky's own shader). No sound, no rule.
/** a strike every 5 to 8 s · every third one lights up the clouds only · a bolt = on, half, on, gone in BOLT s · the light in the clouds fades over FADE s */
export const STORM = Object.freeze({ min: 5, max: 8, third: 3, bolt: 0.35, fade: 0.8, side: 0.26, edge: 0.1 });
/** where each of the three bolts comes down, beside the middle of its picture (a share of the picture's width — scripts/build-botblitz-assets.py prints it) */
export const FOOT = Object.freeze([0.01, 0.125, 0.31]);
/** a bolt's light `t` s after it struck: on, half, on, gone (two flashes, never more in a second) */
export const flickerOf = t => (t < 0 || t >= STORM.bolt ? 0 : t < 0.09 ? 1 : t < 0.16 ? 0.5 : t < 0.27 ? 1 : 1 - (t - 0.27) / 0.08);
/** the light in the clouds: up at once, never flickering, gone over FADE s (`soft` = reduced motion: it comes up slowly too) */
export const cloudOf = (t, soft) => { const up = soft ? 0.5 : 0.05, gone = up + STORM.bolt * 0.5 + STORM.fade; if (t < 0 || t >= gone) return 0; if (t < up) return t / up; const k = Math.max(0, (t - gone + STORM.fade) / STORM.fade); return (1 - k) * (1 - k); };

/** `every` s between two (the lab: 2) or 0 = the game's own; `soft` = reduced motion: only the soft light in the clouds */
export function createStorm({ every = 0, soft = false, seed = 7 } = {}) {
  let q = seed, at = -9, next = -1, n = 0, last = -1;
  const rnd = () => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  /** kind: 0 … 2 = the bolt, −1 = the clouds only · x: across the screen (0 … 1), never in the middle · flip: mirrored · fresh: it struck on this frame · bolt / cloud: how bright they are now */
  const S = { kind: -1, x: 0.2, flip: false, fresh: false, bolt: 0, cloud: 0, n: 0 };
  return Object.assign(S, {
    /** `calm` = nothing but the light in the clouds (the end card stands over the sky) */
    frame(time, calm = false) {
      S.fresh = false; if (next < 0 || time < at) { at = -9; next = time + (every ? 0.5 : 1.5 + 2 * rnd()); }
      if (time >= next) {
        at = time; next = time + (every || STORM.min + (STORM.max - STORM.min) * rnd()); n++; S.n = n; S.fresh = true;
        const side = rnd() < 0.5; S.x = STORM.edge + (STORM.side - STORM.edge) * rnd(); if (side) S.x = 1 - S.x;
        if (n % STORM.third === 0 || soft || calm) S.kind = -1; else { let k = Math.floor(rnd() * 3); if (k === last) k = (k + 1 + Math.floor(rnd() * 2)) % 3; S.kind = last = k; }
        S.flip = S.kind === 2 ? !side : rnd() < 0.5;   // (the slanted one always leans outwards, away from the score)
      }
      S.bolt = S.kind < 0 || calm ? 0 : flickerOf(time - at); S.cloud = cloudOf(time - at, soft);
      return S;
    },
  });
}
