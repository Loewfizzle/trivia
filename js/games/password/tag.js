// THE PASSWORD — THE DOOR TAG (THE LOOK REDO — the owner, Dec 19; replaces LOOK PASS 1's two-lamp door row): ONE small engraved-style tag in
// the painted door between the panel and the plate — "THE FRONT DOOR · 3 OF 6 LEFT" (the stills': a near-black plate, a thin brass edge, a
// cream bold SANS in capitals — BIGGER TILES, Dec 20: the site's UI font, Chakra Petch 700, numbers included; no serif). It names the door in play + its line (logic.js#doorLine): "n OF 6 LEFT" while it is played, "n GUESSES" once it
// opened, "LOCKED OUT" for the door that stopped you. NO PILLS (a small radius). THE TEXT IS PAINTED on a canvas at the phone's density (a
// guess's landing changes it — a text node would lay the page out again: "no layout in play"); the words live in `data-line` + the tag's
// aria-label, each door's state + line in `data-d0` / `data-d1` ("on:4 OF 6 LEFT" — the tests read them). Its size is the fit's (view.js:
// the redo2 still's 222 × 24.3 pt at 430 (the back room's 217 — a scale across), the text 13.3 pt (the still's cap height, 9.3 pt) — never
// under 13 pt). It sits CENTRED between the panel's frame + the plate (the stills: fit.js#tagOf).
// THE JAPANESE MORNING (Dec 27): by day the same tag names the places (dress): THE GARDEN · 3 OF 6 LEFT / THE SHRINE · 4 OF 6 LEFT, set as the
// approved screens have it (a normal word space round the dot). Only the shown name changes with the look: the state, the line + the hooks don't.
//   createTag(names) → { el, set(run), say(line), layout({ w, h, font }), state(i), line(), dress({ names, day, back }), destroy() }
import { h } from '../../ui/dom.js';
import { doorState, doorLine, DOORS } from './logic.js';
import { SANS, sansReady } from './letters.js';

export const TAG_INK = '#fbf2d9';   // (the still's bright cream)
export const TAG_WEIGHT = 600, TAG_STROKE = 0.009;   // (THE REVIEW, rounds 1–3: the redo2 stills' tag ink, measured — 700 ran 15 % heavy, 600 15 % light: 600 + a 0.009-em hairline)
const fontOf = (ch, px) => `${TAG_WEIGHT} ${px}px ${SANS}`;
// (the redo2 stills' line: no tracking, the dot 1¼ em between the two halves (measured: 50 px at 3x) — Chakra Petch at the still's cap height
//  then spans THE FRONT DOOR · 3 OF 6 LEFT 204 pt at 430 (the still: 200.7 — its face a hair narrower) · THE BACK ROOM · … 197 (195.3))
export const TAG_DAY_INK = '#fcf3da', TAG_DAY_GAP = 0.40;
export const TAG_TRACK = 0.01, TAG_GAP_EM = 0.625;   // (THE REVIEW: + 0.01-em tracking at 600 — the two lines within ~2 % of the stills' widths)
const SEP = '·';

export function createTag(names) {
  const cv = h('canvas', { 'aria-hidden': 'true' });
  const el = h('div.pw-tag', { role: 'status', dataset: { line: '' } }, cv);
  let box = { w: 0, h: 0, font: 13.3 }, text = ['', ''], door = 0, st = [], said = false, day = false, back = 1, front = 1;
  const ink = () => (day ? TAG_DAY_INK : TAG_INK);
  function paint() {
    const dpr = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1));
    const W = Math.max(1, Math.round(box.w * dpr)), H = Math.max(1, Math.round(box.h * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = `${W / dpr}px`; cv.style.height = `${H / dpr}px`; }   // (whole device px — a canvas stretched to a fractional box is resampled soft)
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, box.w, box.h);
    if (!text[0] || !box.w) return;
    let f = box.font;
    const track = day ? 0 : TAG_TRACK, gapEm = day ? TAG_DAY_GAP : TAG_GAP_EM;
    const own = (ch, px) => { g.font = fontOf(ch, px); return g.measureText(ch).width; };
    const cw = (ch, px) => own(said && /\d/.test(ch) ? '0' : ch, px);   // (a ticking line: every digit as wide as a 0 — it never shifts)
    const widthAt = px => { const t = s => [...s].reduce((n, ch) => n + cw(ch, px) + px * track, 0) - px * track; return { a: t(text[0]), b: text[1] ? t(text[1]) : 0, gap: text[1] ? px * gapEm * 2 : 0 }; };
    let m = widthAt(f);
    while (m.a + m.b + m.gap > box.w - box.h * 0.5 && f > 8) { f -= 0.5; m = widthAt(f); }   // (a longer line than the still's fits its tag — ≥ ¼ of its height clear each side)
    el.dataset.px = f.toFixed(1); el.dataset.fit = m.a + m.b + m.gap <= box.w - box.h * 0.5 + 0.5 ? '1' : '0';   // (the drawn size + whether it fitted — the E2E reads them)
    g.font = `${TAG_WEIGHT} ${f}px ${SANS}`; g.fillStyle = ink(); g.textBaseline = 'alphabetic';
    const asc = g.measureText('H').actualBoundingBoxAscent || f * 0.7;
    const y = (box.h + asc) / 2;
    let x = (box.w - (m.a + m.b + m.gap)) / 2;
    // (the stills' ink between Chakra Petch's 600 + 700 (measured): 600 + a hairline of its own colour)
    g.strokeStyle = ink(); g.lineWidth = f * TAG_STROKE; g.lineJoin = 'round';
    const run = s => { for (const ch of s) { const w = cw(ch, f), dx = said ? (w - own(ch, f)) / 2 : 0; g.font = fontOf(ch, f); g.fillText(ch, x + dx, y); g.strokeText(ch, x + dx, y); x += w + f * track; } x -= f * track; };
    run(text[0]);
    if (text[1]) {
      const cx = x + m.gap / 2; g.beginPath(); g.arc(cx, y - asc * 0.42, Math.max(1.2, f * 0.09), 0, Math.PI * 2); g.fill();
      x += m.gap; run(text[1]);
    }
  }
  sansReady().then(() => { if (cv.isConnected || text[0]) paint(); });   // (the webfont landing after the first paint: painted again in it)
  const label = () => el.setAttribute('aria-label', el.dataset.line ? `${names[door]}: ${el.dataset.line.toLowerCase()}` : names[door]);
  return {
    el,
    /** the look on screen: its names (day = the approved day screens' setting) + how much narrower word two's box is (`back`: the view scales the
     *  box across; by day the letters are scaled back, so they keep their own width) */
    dress(o) {
      day = !!o.day; names = o.names; back = o.back; front = o.front || 1;
      this.square();
      if (said) return paint();
      if (text[0]) { text = [names[door], text[1]]; label(); }
      paint();
    },
    square() { cv.style.transform = day ? `scale(${door ? (1 / back).toFixed(4) : front === 1 ? 1 : (1 / front).toFixed(4)}, 1)` : ''; },   // (by day always a transform: from none to one lays the page out)
    /** the door in play (or the last one played) + its line, from the run */
    set(run) {
      st = Array.from({ length: DOORS }, (_, i) => doorState(run, i));
      door = run.done ? Math.max(0, st.reduce((k, s, i) => (s !== 'locked' ? i : k), 0)) : Math.min(DOORS - 1, run.door || 0);
      const line = doorLine(run, door), next = [names[door], line];
      for (let i = 0; i < DOORS; i++) { const v = `${st[i]}:${doorLine(run, i)}`; if (el.dataset[`d${i}`] !== v) el.dataset[`d${i}`] = v; }
      if (el.dataset.door !== String(door)) el.dataset.door = String(door);
      if (said || (next[0] === text[0] && next[1] === text[1])) return;
      text = next; el.dataset.line = line;
      label(); this.square();
      paint();
    },
    /** THE END SCREEN (the owner, Dec 24): the tag says ONE line of its own (NEXT PASSWORD IN …) in the room's place, from now on */
    say(line) {
      if (said && line === text[0]) return;
      if (!said) { said = true; el.setAttribute('role', 'timer'); }
      text = [line, '']; el.dataset.say = line; el.setAttribute('aria-label', line);
      paint();
    },
    /** its size (css px) + the text's (the fit's — a resize, the door changing) */
    layout(b) { box = { ...box, ...b }; paint(); },
    state: i => st[i] || 'locked',
    door: () => door,
    line: () => el.dataset.line,
    text: () => text.filter(Boolean).join(` ${SEP} `),
    destroy() { el.remove(); },
  };
}
