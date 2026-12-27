// BORDERLINE — AMERICA'S OWN SHOW (docs/borderline.md "PLAYING AMERICA"): what each of the fifty states looks like now — how high it stands, how full, lit, the wrong pick — and the names
// on the map. stage.js says WHEN; the numbers go to the picture through flat.js's small table. Every one of them is a channel here too: a skip always lands right.
import { layout, placeOf, onTable, offTable, unproject, project, inside, world, within, HIGH, LOWER, MARK, CLOSE, apart, toldNames } from './table.js';
import { gaps } from './casino.js';
import { stateNow, shownOf, toldAt } from './stop.js';
import { stateBy } from './states.js';
import { smooth, clamp, lerp } from './camera.js';
import { createGround, placePick, seatNames } from './pick-spot.js';

const KEYS = ['lift', 'fill', 'lit', 'pick', 'pale', 'flash'], spring = u => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
/** THEIR CAPITALS: how high a state floats there over its ground, always low, or it is seen twice: the one that is asked · the four others · the light as it jumps · a missed one once it is told */
export const FLOAT = Object.freeze({ asked: 0.35, wait: 0.1, light: 0.25, missed: 0.14 });
/** createAmerica({ usa (maps.js#loadUsa), F (flat.js), G (globe.js), hud, now, calm, snd, lines (table.js#outlines), aside (the name of a wrong pick keeps off the asked state: pick-spot.js; false: as it was before Dec 26) }) */
export function createAmerica({ usa, F, G, hud, now, calm, snd, lines, aside = true }) {
  const C = Array.from({ length: 51 }, () => KEYS.map(() => ({ v: 0, a: 0, b: 0, at: 0, ms: 0, e: smooth }))), idOf = key => usa.info.states[key].id, show = { show: 1, cur: 0, cap: [0, 0], from: [0, 0], heart: [0, 0] };
  const to = (key, k, b, ms = 0, wait = 0, e = smooth) => { const c = C[idOf(key)][KEYS.indexOf(k)]; c.a = c.v; c.b = b; c.at = now() + wait; c.ms = calm ? Math.min(ms, 200) : ms; c.e = e; if (!ms && !wait) c.v = b; };
  const api = { L: null, live: null, lines, edge: 0.95, look: show, close: 0, open: 0, eight: 0 };      // (close: the lens is open · open: the Northeast's box is · eight: in it the eight small ones stand out, 0 … 1)
  let seek = null, moved = true;      // (the names while one places them: `seatAll`)
  let plated = false, jobs = [], run = null, hov = null, shown = 0, path = [], hopAt = 0, hops = [0], lastHop = -1;
  const flash = (key, v = 1) => { to(key, 'lit', v, 0); }, dim = (key, ms = 260) => to(key, 'lit', 0, ms);
  /** the table at this size */
  /** THE LOOK OF A STATE THAT LIES (STUDY: states-study.js): won (0 … 1) or missed (0 … −1), painted flat on the ground */
  api.paint = (key, v) => { F.st[(128 + idOf(key)) * 4 + 3] = v; }; /* the checks': how high, how full, how lit, picked */ api.stands = key => [...F.st.subarray(idOf(key) * 4, idOf(key) * 4 + 4)];
  api.to = to;      // (THE 50 STATES say themselves what a state looks like: states-show.js)
  api.fit = view => { rooms.clear(); spots.clear(); edges.clear(); grounds.clear(); placed_.clear(); seats.clear(); seatsFor.clear(); seek = null; moved = true; jobs = []; api.L = api.live = layout(usa.info, view); F.lay(api.L); hud.lay(api.L); const m = api.L.pose; show.heart = [m.px, m.py - 0.05]; show.from = [m.px, m.py + 0.02]; };
  api.clear = () => { for (const c of C) for (const x of c) Object.assign(x, { v: 0, a: 0, b: 0 }); hov = null; run = null; jobs = []; seek = null; moved = true; shown = 0; show.cur = 0; path = []; };
  api.begin = r => { api.clear(); run = r; };
  /** a run that is taken up in the middle: the map as that step found it, at once (nothing told again, nothing heard) */
  api.back = r => {
    api.begin(r); if (r.smarks[0][0] == null) return; while (shown < r.states.length) reveal(r, shown++, true); api.gold(r);
    for (let j = 0; j < r.j; j++) { const s = r.states[r.order[j]], ok = r.smarks[r.order[j]][1]; to(s.key, 'fill', ok ? 1 : 0); to(s.key, 'pale', ok ? 0 : 1); } for (const c of C) for (const x of c) { x.v = x.b; }
  };
  api.sink = ms => { for (let i = 1; i <= 50; i++) C[i].forEach((c, k) => { if (c.v || c.b) { c.a = c.v; c.b = 0; c.at = now(); c.ms = ms; c.e = smooth; } }); };

  // ---- FINDING
  api.lit = () => hov;
  api.hover = key => { if (key === hov) return; const was = hov; hov = key; if (was) dim(was, 160); if (key) flash(key, 0.85); };
  /** the map says what `put` says: the placed ones stand, with the name the player gave them */
  api.placed = r => {
    const up = new Set(r.find.put.filter(Boolean)); for (let id = 1; id <= 50; id++) { const key = Object.keys(usa.info.states)[id - 1], c = C[idOf(key)][0]; if (up.has(key) && c.b !== 1) { to(key, 'pale', 1); to(key, 'fill', 1); to(key, 'lift', 1, 300, 0, spring); } else if (!up.has(key) && c.b) to(key, 'lift', 0, 200); }
    r.states.forEach((s, i) => { const on = r.find.put[i]; if (on) { if (!hud.tags[`s${i}`].on || api.at[i] !== on) hud.tag(`s${i}`, s.name); } else hud.tag(`s${i}`, null); api.at[i] = on; }); moved = true;
  }; api.at = [null, null, null, null, null];

  // ---- THE REVEALS, one by one. Until its turn a placed state stands there pale, without the name the player gave it (no name stands on the map twice: only a told state and "you tapped" have one); LIME = told as right, nothing else
  api.show = r => { shown = 0; plated = hud.plated(); r.states.forEach((s, i) => hud.tag(`s${i}`, null)); };
  /** a miss has been told: its wrong pick goes, all of it — only a state that is one of the five itself stays, as it was told or as it waits */
  function pickOff(r, i) {
    const on = i >= 0 && !r.smarks[i][0] ? r.find.put[i] : null; if (!on) return; const j = r.states.findIndex(q => q.key === on); to(on, 'pick', 0, 220); hud.tag(`p${i}`, null);
    if (j >= 0 && j < i) { to(on, 'pale', 0); to(on, 'fill', 1, 200); to(on, 'lift', 1, 300); hud.tag(`s${j}`, r.states[j].name, '', 'land'); }
  }
  function reveal(r, i, still = false) {
    const s = r.states[i], on = r.find.put[i], ok = on === s.key; pickOff(r, i - 1); hud.toldState(r, i); hud.markState(i, ok); snd.play('state', i, ok, still);
    if (ok) { to(s.key, 'pale', 0, 120); to(s.key, 'lift', 1.25, 140); to(s.key, 'lift', 1, 340, 150); hud.tag(`s${i}`, s.name, '', 'land'); return; }
    // (A MISS: the true one stands up full, in the answer's colour, with its name; the pick flashes once, then it is an outline)
    to(s.key, 'pale', 0, 120); to(s.key, 'fill', 1); to(s.key, 'lift', 1.25, 160); to(s.key, 'lift', 1, 340, 170); hud.tag(`s${i}`, s.name, '', 'land'); api.at[i] = s.key;
    if (on) { const j = r.states.findIndex(q => q.key === on); if (j >= 0 && j < i) hud.tag(`s${j}`, null); to(on, 'pick', 1, 200); to(on, 'flash', 1); to(on, 'flash', 0, 380, 60); to(on, 'fill', 0, 200); to(on, 'lift', 0, 260); hud.tag(`p${i}`, stateBy(on).name, 'you tapped', usa.info.states[on].ne ? 'little' : ''); }
  }
  /** all are told: the missed ones empty out to a strong outline — which ones were they? */
  const rest = r => r.states.forEach((s, i) => { if (r.smarks[i][0]) return; to(s.key, 'pale', 1, 420); to(s.key, 'fill', 0, 420); to(s.key, 'lift', 1, 300); if (hud.tags[`s${i}`].on) hud.tag(`s${i}`, s.name); });
  /** all of them, now: five true states, the last one heard */
  /** A MISS IN THE NORTHEAST IS TOLD IN THE OPEN BOX: is that the one on now (the true state and the picked one both stand on its sheet; two shapes of 12 pt side by side read at no size of the small one)? `on`: it is open
   *  already, and the next one is of the Northeast too: it stays */
  const inOpen = (a, b) => { const whole = k => { const p = shown_[k] && project(api.L.open, inBox(k)); return !!p && within(api.L.open.frame, p[0], p[1], -24); }; return !!(usa.info.states[a].ne || usa.info.states[b].ne) && whole(a) && whole(b); };
  api.wide = (r, t, on) => {
    const i = shownOf(r, t) - 1, s = r.states[i]; if (!s || t - r.at >= toldAt(r, r.states.length)) return false; const pick = r.find.put[i], ne = k => usa.info.states[k].ne;
    return (!r.smarks[i][0] && !!pick && inOpen(s.key, pick)) || (on && !!r.smarks[i][0] && !!ne(s.key));
  };
  api.showAll = r => { const n = r.states.length; while (shown < n) { reveal(r, shown, shown < n - 1); shown++; } pickOff(r, n - 1); rest(r); hud.turnOf(-1); };

  // ---- THEIR CAPITALS: the five lie low, pale glass; the light hops between them; the one that is asked pops up as it lands, and floats low, hollow (no spring on the way down: it would dip under its place); told, it is solid lime (right) or pale glass (missed)
  api.gold = r => { api.showAll(r); hud.tagsOff(); r.states.forEach(s => { to(s.key, 'pale', 1, 700); to(s.key, 'fill', 0, 700); to(s.key, 'lift', FLOAT.wait, 600); }); show.cur = 0; };
  api.hop = (r, ms) => {
    if (r.j) { const was = r.states[r.order[r.j - 1]], ok = r.smarks[r.order[r.j - 1]][1]; to(was.key, 'fill', ok ? 1 : 0); to(was.key, 'pale', ok ? 0 : 1, 200); to(was.key, 'lift', FLOAT.wait, 260); } show.cur = 0;
    const goal = stateNow(r), others = r.states.filter(s => s !== goal), n = r.j ? 5 : 8; path = []; for (let i = n - 1; i > 0; i--) path.unshift(others[(i * 3 + r.j) % others.length].key); path.push(goal.key); for (let i = 1; i < path.length; i++) if (path[i] === path[i - 1]) path[i - 1] = others[(others.findIndex(s => s.key === path[i]) + 1) % others.length].key; hopAt = now(); hops = [...gaps(n - 1, ms * 0.73, 1.2, 1.2), ms * 0.73]; lastHop = -1;
  };
  api.land = r => { lastHop = path.length; path = []; for (const s of r.states) if (s !== stateNow(r)) { dim(s.key, 160); to(s.key, 'lift', FLOAT.wait, 160); } const s = stateNow(r); show.cur = idOf(s.key); to(s.key, 'pale', 0, 200); to(s.key, 'fill', 0); to(s.key, 'lift', FLOAT.asked, 320); to(s.key, 'lit', 0, 420); const c = usa.info.cities[s.key][0]; show.cap = [c[1], c[2]]; };
  api.tell = r => { const s = stateNow(r); show.cur = idOf(s.key); if (!r.ok) { to(s.key, 'pale', 1, 260); to(s.key, 'lift', FLOAT.missed, 520, 120); } const p = placeOf(api.L, usa.info, s.key, show.cap); show.from = p.at; };

  // ---- one frame
  api.frame = (r, t) => {
    if (jobs.length) jobs.shift()(); else if (PLACING.includes(r.phase)) { if (moved) { moved = false; seek = seatAll(r.find.put.map((key, i) => key && { key, name: r.states[i].name, tag: `s${i}` }).filter(Boolean)); } else if (seek) { const till = performance.now() + SLICE; do if (seek.next().done) seek = null; while (seek && performance.now() < till); } }      // (never in the tap's own frame: a few small pieces a frame, a name comes when its place is found)
    if (r.phase === 'show') { const n = shownOf(r, t), all = r.states.length; while (shown < n) reveal(r, shown++); if (shown === all && t - r.at >= toldAt(r, all)) { shown++; pickOff(r, all - 1); rest(r); hud.turnOf(-1); } }      // (the beat at the end: only the five true ones)
    if (r.phase === 'gold') show.from = [api.L.pose.px, api.L.pose.py + 0.02];
    if (r.phase === 'hop' && path.length) { let i = 0; while (i + 1 < hops.length && t - hopAt >= hops[i + 1]) i++; if (i !== lastHop) { if (lastHop >= 0) { dim(path[lastHop], 220); to(path[lastHop], 'lift', FLOAT.wait, 200); } lastHop = i; flash(path[i]); to(path[i], 'lift', i === path.length - 1 ? 1 : FLOAT.light, 90); snd.play('light', i, path.length); } }
    for (let id = 1; id <= 50; id++) for (let k = 0; k < 6; k++) { const c = C[id][k]; if (c.v !== c.b) { const u = c.ms ? (t - c.at) / c.ms : t >= c.at ? 1 : 0; c.v = u >= 1 ? c.b : u <= 0 ? c.a : c.a + (c.b - c.a) * c.e(u); } F.st[k < 4 ? id * 4 + k : (128 + id) * 4 + k - 4] = c.v; }
  };
  const high = () => HIGH * (1 - LOWER * api.open), at = (key, p, up = 0) => { const q = placeOf(api.L, usa.info, key, p || usa.info.states[key].label), lift = C[idOf(key)][0].v * high(); return G.at(world(q.at, up * lift)); };
  /** IN THE BOX: who is on its sheet (the eight, and the big ones round them as far as it shows them) · where that state's name-place stands on the page now */
  const shown_ = Object.fromEntries(lines.ne.map(o => [o.key, o])), inBox = key => onTable(api.L.put.ne, usa.info.states[key].label), boxAtNow = key => G.at(world(inBox(key), C[idOf(key)][0].v * high()));
  /**
   * WHERE A SMALL STATE'S NAME STANDS: beside it, never on it where that would hide it, over the sea or the big neighbours rather than over another small one, whole inside its frame. `Q` = the small box
   * (api.L) or the open one (api.L.open), at rest → how far from its name-place [dx, dy]. Worked out once a state, a name and a box, then kept
   */
  const spots = new Map(), edges = new Map();
  /** a state's outline on the page, in the small box or the open one, a point every 5 pt at the most, and the box round it */
  function edgeOf(key, Q) {
    const big = Q !== api.L, id = `${key} ${big}`; if (edges.has(id)) return edges.get(id); const at_ = [], box = [1e9, -1e9, 1e9, -1e9], z = HIGH * (big ? 1 - LOWER : 1);
    for (const r of shown_[key].rings) { let was = null; for (let i = 0; i < r.length; i += 2) {
      const q = project(Q, onTable(api.L.put.ne, [r[i], r[i + 1]]), z), n = was ? Math.hypot(q[0] - was[0], q[1] - was[1]) : 0; if (was && n < 0.8 && i < r.length - 2) continue; for (let k = 1; k < n / 5; k++) at_.push(was[0] + (q[0] - was[0]) * k * 5 / n, was[1] + (q[1] - was[1]) * k * 5 / n);
      at_.push(q[0], q[1]); was = q; box[0] = Math.min(box[0], q[0]); box[1] = Math.max(box[1], q[0]); box[2] = Math.min(box[2], q[1]); box[3] = Math.max(box[3], q[1]);
    } } const out = { at: at_, box }; edges.set(id, out); return out;
  }
  const spotOf = (key, t, Q) => { const id = `${key} ${t.w} ${t.hh} ${Q !== api.L}`; if (!spots.has(id)) spots.set(id, spotsOf(key, t, Q).reduce((a, b) => (b.cost < a.cost ? b : a)).d); return spots.get(id); };
  /** A MISS IN THE OPEN BOX: the true state's name and the picked one's, placed TOGETHER: neither on one of the two shapes nor on the other name, each nearer its own shape → [its spot, the other's] */
  function pairOf(a, ta, b, tb, Q) {
    const id = `${a} ${ta.w} ${ta.hh} + ${b} ${tb.w} ${tb.hh}`; if (spots.has(id)) return spots.get(id); const A_ = half(a, ta, b, Q), B_ = half(b, tb, a, Q); let best = null, least = 1e9;
    for (const p of A_) for (const q of B_) { const dx = (ta.w + tb.w) / 2 + 6 - Math.abs(p.at[0] - q.at[0]), dy = (ta.hh + tb.hh) / 2 + 6 - Math.abs(p.at[1] - q.at[1]), c = p.cost + q.cost + (dx > 0 && dy > 0 ? 8 : 0); if (c < least) { least = c; best = [p.d, q.d]; } }
    spots.set(id, best); return best;
  }
  function half(key, t, other, Q) { const id = `${key} ${t.w} ${t.hh} by ${other}`; if (!spots.has(id)) spots.set(id, spotsOf(key, t, Q, other)); return spots.get(id); }
  /** AHEAD OF THE ANSWERS (from LOCK IN on, one small piece a frame): where the names of the ones that were mixed up will stand — worked out in the frame that shows them it would be a hitch */
  api.ahead = r => {
    jobs = []; if (aside) {
      plated = hud.plated(); const slow = g => () => { if (!g.next().done) jobs.unshift(slow(g)); }; r.states.forEach((s, i) => { const on = r.find.put[i]; if (!on || on === s.key) return; jobs.push(() => { hud.tag(`p${i}`, stateBy(on).name, 'you tapped', usa.info.states[on].ne ? 'little' : ''); hud.tag(`p${i}`, null); hud.sizeOf(`s${i}`, s.name); }, () => jobs.unshift(slow(placeOne(r, i)))); });
      if (jobs.length) jobs.unshift(() => {}, () => {});
    } else r.states.forEach((s, i) => {
      const on = r.find.put[i]; if (!on || on === s.key || !shown_[on]) return; const S = api.L, O = api.L.open, T = hud.tags; jobs.push(() => { hud.tag(`p${i}`, stateBy(on).name, 'you tapped', usa.info.states[on].ne ? 'little' : ''); hud.tag(`p${i}`, null); });
      for (const Q of [O, S]) for (const k of [s.key, on]) if (shown_[k]) jobs.push(() => edgeOf(k, Q)); const own = [[on, `p${i}`], [s.key, `s${i}`]];
      if (shown_[s.key]) jobs.push(() => half(s.key, T[`s${i}`], on, O), () => half(on, T[`p${i}`], s.key, O), () => pairOf(s.key, T[`s${i}`], on, T[`p${i}`], O)); for (const [k, t] of own) if (usa.info.states[k].ne) jobs.push(() => spotOf(k, T[t], S));
    });
    if (!jobs.length) return; if (!aside) jobs.unshift(() => {}, () => {});      // (LOCK IN's own two frames have enough to do) — and the others that stand in the box have their place in the open one too
    r.states.forEach((s, i) => { for (const k of new Set([r.find.put[i], s.key])) if (k && shown_[k]) jobs.push(() => spotOf(k, hud.tags[`s${i}`], api.L.open)); });
  };
  function spotsOf(key, t, Q, other = null) {
    const big = Q !== api.L, z = HIGH * (big ? 1 - LOWER : 1), put = api.L.put.ne, F_ = Q.frame, page = p => project(Q, onTable(put, p), z), p0 = page(usa.info.states[key].label), corner = big ? CLOSE + 12 : MARK + 8;
    const [x0, x1, y0, y1] = edgeOf(key, Q).box, O = other && [edgeOf(key, Q).at, edgeOf(other, Q).at], from_ = (S, x, y, w, h) => { let l = 1e9; for (let i = 0; i < S.length; i += 2) { const u = Math.max(Math.abs(S[i] - x) - w, 0), v = Math.max(Math.abs(S[i + 1] - y) - h, 0), d = u * u + v * v; if (d < l) l = d; } return Math.sqrt(l); }, off_ = (B, x, y, w, h) => Math.hypot(Math.max(x - w - B[1], B[0] - x - w, 0), Math.max(y - h - B[3], B[2] - y - h, 0));
    const w = t.w / 2, h = t.hh / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, on = [], g = 3, own = (x, y) => { const p = offTable(put, unproject(Q, x, y)); for (const k of lines.ne) if (inside(k, p[0], p[1])) return k.key; return null; };
    if (big) on.push([...p0, 0]); for (const [a, b] of [[1, 0], [-1, 0], [0, -1], [0, 1], [1, 0.6], [1, -0.6], [-1, 0.6], [-1, -0.6], [0.6, 1], [-0.6, 1], [0.6, -1], [-0.6, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) on.push([Math.abs(a) === 1 ? (a > 0 ? x1 + g + w : x0 - g - w) : cx + a * w, Math.abs(b) === 1 ? (b > 0 ? y1 + g + h : y0 - g - h) : cy + b * h * 2, 1]);
    return on.map(([x_, y_, off]) => {
      const x = Math.max(F_.x + w + 3, Math.min(F_.x + F_.w - w - 3, x_)), y = Math.max(F_.y + h + 3, Math.min(F_.y + F_.h - h - 3, y_)); let mine = 0, his = 0, small = 0, land = 0, n = 0;
      for (let i = 0; i <= 10; i++) for (let j = 0; j <= 2; j++) { const k = own(x - w + t.w * i / 10, y - h + 1 + (t.hh - 2) * j / 2); n++; if (k === key) mine++; else if (k && k === other) his++; else if (k && usa.info.states[k].ne) small++; else if (k) land++; }
      const hides = mine / n * t.w * t.hh / Math.max(1, (x1 - x0) * (y1 - y0) * 0.6), far = off_([x0, x1, y0, y1], x, y, w, h), theirs = big && !O && mine < n / 2 && lines.ne.some(q => q.key !== key && usa.info.states[q.key].ne && off_(edgeOf(q.key, Q).box, x, y, w, h) < 14 && from_(edgeOf(q.key, Q).at, x, y, w, h) < from_(edgeOf(key, Q).at, x, y, w, h) + 4) ? 1.5 : 0, mark = x + w > F_.x + F_.w - corner && y + h > F_.y + F_.h - corner ? 1 : 0, two = O ? (his ? 4 + his / n * 4 : 0) + (mine ? 2.5 : 0) + (I => (I[0] < 1.5 ? 4 : 0) + (I[1] < 1.5 ? 4 : 0) + Math.max(0, Math.min(3, 1 + (I[0] - I[1]) / 3)))(O.map(e => from_(e, x, y, w, h))) : 0, cost = two + (hides > 0.34 ? 3 + hides * 4 : hides * 2) + small / n * (O ? 1.2 : 2.2) + land / n * 0.5 + far / 26 + theirs + mark * 2 + off * 0.1;
      return { cost, at: [x, y], d: [x - p0[0], y - p0[1]] };
    });
  }
  /** A NAME NEVER HIDES ITS STATE where there is room beside it: covering more than a third, it stands off the land — over, under, left or right of it — if it finds a free place there.
   *  Worked out once a state (at rest), then kept */
  const rooms = new Map();
  const land = (x, y) => { const q = unproject(api.L, x, y); for (const s of ['main', 'ak', 'hi']) { const p = offTable(api.L.put[s], q); for (const o of lines[s]) if (inside(o, p[0], p[1])) return true; } return false; };
  const boxAt = (key, at_) => { const s = usa.info.states[key], b = s.box; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) { const q = at_(p); if (!q) return null; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return [x0, x1, y0, y1]; };
  const near = (B, side, w, hh) => (side === 'n' ? [(B[0] + B[1]) / 2, B[2] - hh / 2 - 1] : side === 's' ? [(B[0] + B[1]) / 2, B[3] + hh / 2 + 3] : side === 'w' ? [B[0] - w / 2 - 3, (B[2] + B[3]) / 2] : [B[1] + w / 2 + 3, (B[2] + B[3]) / 2]);
  function roomOf(key, t, view, pick) {      // (`pick`: the wrong one is red, and it has to be SEEN — no free sea beside it: its name stands under it, over whoever lives there)
    const id = `${key} ${t.w} ${t.hh} ${pick}`; if (rooms.has(id)) return rooms.get(id); let side = null; const s = usa.info.states[key];
    if (!s.ne) {
      const B = boxAt(key, p => project(api.L, onTable(api.L.put[s.sheet], p), HIGH)), F_ = api.L.frame, bw = B[1] - B[0], bh = B[3] - B[2];
      if (Math.min(t.w, bw) * Math.min(t.hh, bh) > bw * bh / 3) side = (['n', 's', 'w', 'e'].find(d => { const c = near(B, d, t.w, t.hh); c[0] = Math.max(t.w / 2 + 6, Math.min(view.w - t.w / 2 - 6, c[0])); const x0 = c[0] - t.w / 2, x1 = c[0] + t.w / 2, y0 = c[1] - t.hh / 2, y1 = c[1] + t.hh / 2; if (((d === 'w' && x1 > B[0]) || (d === 'e' && x0 < B[1])) || y0 < view.top - 1 || y1 > view.bottom - 4 || (x1 > F_.x - 4 && y1 > F_.y - 4)) return false; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 2; j++) if (land(x0 + t.w * i / 8, y0 + 2 + (t.hh - 4) * j / 2)) return false; return true; }) || (pick ? (B[3] + t.hh < view.bottom - 8 ? 's' : 'n') : null));
    }
    rooms.set(id, side); return side;
  }
  /** the box zoomed: a name beside its state stays beside it as that grows (`d`: how far off it stood, `half`: half the name) — a state outside the frame has none */
  const wide = (d, half, Z) => d + Math.sign(d) * Math.max(0, Math.abs(d) - half) * (Z - 1);
  /**
   * THE NAME OF A WRONG PICK (`aside`: pick-spot.js): on its state or beside it, never on the asked state nor on its name, with a line into its state if it stands off it. Three pictures: the map ('main'), the Northeast's small box ('box'), the open
   * one ('open': there the asked state's name is placed with it, as in pairOf). It hangs on the asked state, on the ones that wait and on those told before → { at, line, name: the asked one's middle in the open box }, kept
   */
  const grounds = new Map(), placed_ = new Map(), groundOf = kind => { if (!grounds.has(kind)) grounds.set(kind, createGround({ Q: kind === 'open' ? api.L.open : api.L, sheets: kind === 'main' ? ['main', 'ak', 'hi'] : ['ne'], lines, put: api.L.put, big: kind === 'open' })); return grounds.get(kind); };
  const MOVES = [10, -10, 18, -18, 26, -26, 34, -34].flatMap(d => [[d, 0], [d, 6], [d, -6]]).concat([[0, 9], [0, -9]]), kindOf = (asked, on) => (inOpen(asked, on) ? 'open' : usa.info.states[on].ne ? 'box' : 'main'), box_ = (x, y, t) => [x - t.w / 2, y - t.hh / 2, x + t.w / 2, y + t.hh / 2];
  /** where a state's own name stands, the map at rest (api.labels says the same, a frame at a time) → its box, or null: it is not in that picture */
  function nameAt(key, t, kind, view) {
    const s = usa.info.states[key], L = api.L; if (!t.w) return null; if (kind !== 'main' || s.ne) { const Q = kind === 'open' ? L.open : L; if (!shown_[key] || (kind === 'main') || (kind === 'box' && !s.ne)) return null; const p = project(Q, inBox(key), HIGH * (kind === 'open' ? 1 - LOWER : 1)), d = spotOf(key, t, Q); return within(Q.frame, p[0], p[1]) ? box_(p[0] + d[0], p[1] + d[1], t) : null; }
    const side = roomOf(key, t, view, false), at_ = p => project(L, onTable(L.put[s.sheet], p), HIGH), p = side ? near(boxAt(key, at_), side, t.w, t.hh) : at_(s.label); return box_(clamp(p[0], t.w / 2 + 8, view.w - t.w / 2 - 8), clamp(p[1], view.top + t.hh / 2 + 4, view.bottom - t.hh / 2 - 2), t);
  }
  const pickId = (r, i) => { const T = hud.tags, a = T[`s${i}`], p = T[`p${i}`]; return `${r.states[i].key} ${a.w} ${a.hh} ${r.find.put[i]} ${p.w} ${p.hh} ${r.find.put.slice(i + 1)} ${r.states.slice(0, i).map(q => q.key)} ${plated}`; };
  function* placeOne(r, i) {
    const id = pickId(r, i); if (placed_.has(id)) return placed_.get(id); const T = hud.tags, view = api.L.view, asked = r.states[i].key, pick = r.find.put[i], kind = kindOf(asked, pick), Q = kind === 'open' ? api.L.open : api.L, F_ = Q.frame, tA = { w: T[`s${i}`].w, hh: T[`s${i}`].hh }, tP = { w: T[`p${i}`].w, hh: T[`p${i}`].hh }, g = groundOf(kind);
    if (!grounds.get(`${kind} ready`)) { let n = 0; for (const k of g.keys) { g.cells(k, false); if (++n % 5 === 0) yield; } g.land(); grounds.set(`${kind} ready`, true); yield; }
    const waits = r.find.put.slice(i + 1).filter(k => k && k !== asked && k !== pick && g.has(k)), told = r.states.slice(0, i).map(q => q.key).filter(k => k !== pick && g.has(k)), others = []; for (let j = 0; j < i; j++) { const k = r.states[j].key, [w, hh] = hud.sizeOf(`s${j}`, r.states[j].name), b = k !== asked && k !== pick ? nameAt(k, { w, hh }, kind === 'open' ? kind : usa.info.states[k].ne ? 'box' : 'main', view) : null; if (b) others.push({ k: `s${j}`, x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, w, h: hh }); }
    partAway(others, plated ? 11 : 3, plated ? 11 : 1); const names = others.map(q => [q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2]);
    const mark = kind === 'open' ? CLOSE + 12 : MARK + 8, corner = [F_.x + F_.w - mark, F_.y + F_.h - mark, F_.x + F_.w, F_.y + F_.h], inFrame = [F_.x + 3, F_.y + 3, F_.x + F_.w - 3, F_.y + F_.h - 3], put = api.L.put, s = usa.info.states[pick], label = project(Q, onTable(put[kind === 'main' ? s.sheet : 'ne'], s.label));
    const o = { g, t: tP, pick, asked, label, plated, waits, told, names, bounds: kind === 'main' ? [8, view.top + 4, view.w - 8, view.bottom - 2] : inFrame, shut: kind === 'main' ? [[F_.x - 4, F_.y - 4, F_.x + F_.w + 8, F_.y + F_.h + 8]] : [corner] }; let best = null;
    if (kind !== 'open') { const b = nameAt(asked, tA, kind, view); best = yield* placePick({ ...o, name: b });
      // (the asked state's own name lies over all that is to be seen of the picked one — VIRGINIA over West Virginia: it moves along its own state until the line has somewhere to end)
      if (b && (!best || best.bare)) for (const [dx, dy] of MOVES) { const at = [(b[0] + b[2]) / 2 + dx, (b[1] + b[3]) / 2 + dy], n_ = box_(at[0], at[1], tA); if (n_[0] < 8 || n_[2] > view.w - 8 || n_[1] < view.top + 4 || !api.isOn(asked, at[0], at[1])) continue; const q = yield* placePick({ ...o, name: n_ }); if (q && !q.bare) { best = { ...q, name: at }; break; } } }
    else {
      const spots_ = half(asked, tA, pick, Q).filter(p => p.at[1] > F_.y).sort((a, b) => a.cost - b.cost); yield; for (const p of spots_.slice(0, 6)) { if (best && p.cost >= best.sum) break; const q = yield* placePick({ ...o, name: box_(p.at[0], p.at[1], tA) }); if (q && (!best || p.cost + q.cost < best.sum)) best = { ...q, name: p.at, sum: p.cost + q.cost }; }
    }
    placed_.set(id, best && { ...best, kind }); return placed_.get(id);
  }
  const placeNow = (r, i) => { const id = pickId(r, i); if (!placed_.has(id)) { const g = placeOne(r, i); while (!g.next().done); } return placed_.get(id); };
  /** in the open box, how far the two names stand from their states' name-places (on the way there they ride along) */
  const offOf = (r, i, R_) => { const O = api.L.open, a = project(O, inBox(r.states[i].key), HIGH * (1 - LOWER)), b = project(O, inBox(r.find.put[i])); return [[R_.name[0] - a[0], R_.name[1] - a[1]], [R_.at[0] - b[0], R_.at[1] - b[1]]]; };
  api.pickSpot = placeNow; api.opens = inOpen;
  /** two names that would meet step apart, up and down: two of a kind both, a wrong pick's alone from a state's own */
  function partAway(firm, gx, gy) { for (let n = 0; n < 8; n++) for (let i = 0; i < firm.length; i++) for (let j = i + 1; j < firm.length; j++) { const a = firm[i], b = firm[j], dx = (a.w + b.w) / 2 + gx - Math.abs(a.x - b.x), dy = (a.h + b.h) / 2 + gy - Math.abs(a.y - b.y); if (dx > 0 && dy > 0) { const s = a.y <= b.y ? -1 : 1, by = a.k[0] === b.k[0] ? 0.5 : a.k[0] === 'p' ? 1 : 0; a.y += s * dy * by; b.y -= s * dy * (1 - by); } } }
  /**
   * THE NAMES WHILE ONE PLACES THEM (pick-spot.js#seatNames): on the state, over water, over a state that is not placed. `on` = who stands, which name the player gave him and its tag, and nothing else: which five are asked is not known here. Three pictures:
   * the map, the Northeast's small box, the open one → for each a map: state → { name, d: how far from its name-place, px, w, hh }
   */
  const seats = new Map(), seatsFor = new Map(), PLACING = ['fask', 'find', 'fheld'], SLICE = 2.5;      // (ms a frame)
  function* seatAll(on) {
    const list = [...on].sort((a, b) => idOf(a.key) - idOf(b.key)), view = api.L.view, plates = hud.plated(), px = hud.stateSize(); yield; for (const kind of api.open > 0.5 ? ['open', 'box', 'main'] : ['main', 'box', 'open']) {
      const Q = kind === 'open' ? api.L.open : api.L, z = HIGH * (kind === 'open' ? 1 - LOWER : 1), F_ = Q.frame, g = groundOf(kind); if (!grounds.get(`${kind} ready`)) { let n = 0; for (const k of g.keys) { g.cells(k, false); if (++n % 3 === 0) yield; } g.land(); grounds.set(`${kind} ready`, true); yield; }
      const place = (key, up) => { const s = usa.info.states[key]; return project(Q, onTable(api.L.put[kind === 'main' ? s.sheet : 'ne'], s.label), up); }, mark = kind === 'open' ? CLOSE + 12 : MARK + 8, mine = list.filter(o => (kind === 'main' ? !usa.info.states[o.key].ne : kind === 'box' ? usa.info.states[o.key].ne : shown_[o.key] && within(F_, ...place(o.key, z))));
      const id = plates + list.filter(o => g.has(o.key)).map(o => `${o.key} ${mine.includes(o) ? o.name : ''}`).join(); if (seatsFor.get(kind) === id) continue; if (!mine.length) { seats.set(kind, new Map()); seatsFor.set(kind, id); continue; } const want = mine.map(o => { const [w, hh] = hud.sizeOf(o.tag, o.name), at = place(o.key, z); return { key: o.key, w, hh, px, at, rise: place(o.key, 0)[1] - at[1] }; }); yield;
      const got = yield* seatNames({ g, list: want, placed: list.map(o => o.key), plated: plates, sea: kind === 'main' ? 14 : 40, bounds: kind === 'main' ? [8, view.top + 4, view.w - 8, view.bottom - 2] : [F_.x + 3, F_.y + 3, F_.x + F_.w - 3, F_.y + F_.h - 3], shut: kind === 'main' ? [[F_.x - 4, F_.y - 4, F_.x + F_.w + 8, F_.y + F_.h + 8]] : [[F_.x + F_.w - mark, F_.y + F_.h - mark, F_.x + F_.w, F_.y + F_.h]] });
      seats.set(kind, new Map(mine.filter(o => got.has(o.key)).map(o => { const q = got.get(o.key), at = want.find(n => n.key === o.key).at; return [o.key, { ...q, name: o.name, d: [q.x - at[0], q.y - at[1]] }]; }))); seatsFor.set(kind, id); yield;
    }
  }
  /** … where that name stands now: the box may be opening, the map may be near (`Z` times): what stands on its state stays on it, what stands beside it stays beside it → [x, y, its frame], or null: no place is found yet */
  function seatOf(key, name, t, i) {
    const s = usa.info.states[key], e = api.open, of = kind => { const q = seats.get(kind) && seats.get(kind).get(key); return q && q.name === name ? q : null; }, far = (q, Z) => (q.on ? [q.d[0] * Z, q.d[1] * Z] : [wide(q.d[0], q.w / 2, Z), wide(q.d[1], q.hh / 2, Z)]), wear = q => { hud.stateFont(`s${i}`, q.px); t.w = q.w; t.hh = q.hh; };
    if (s.ne || (e > 0.02 && shown_[key])) {
      const o = of('open'), b = s.ne ? of('box') : o && { ...o, d: [0, 0] }, q = e > 0.5 ? o : b; if ((api.close > 0.02 && !e) || !q) return null; wear(q); const Z = e >= 1 ? api.live.pt / api.L.open.pt : 1, a = boxAtNow(key), d0 = far(b || o, 1), d1 = far(o || b, Z), W_ = api.pane || api.L.frame; let p = [a[0] + lerp(d0[0], d1[0], e), a[1] + lerp(d0[1], d1[1], e)];
      if (Z > 1.01) p = within(W_, a[0], a[1]) ? [clamp(p[0], W_.x + t.w / 2 + 3, W_.x + W_.w - t.w / 2 - 3), clamp(p[1], W_.y + t.hh / 2 + 3, W_.y + W_.h - t.hh / 2 - 3)] : null; else if (!s.ne && !within(W_, p[0], p[1])) p = null; return p && [...p, s.ne ? W_ : null];
    }
    const q = of('main'); if (!q || e >= 0.02 || (api.close > 0.02 && s.sheet !== 'main')) return null; wear(q); const a = at(key, null, 1), B = api.close > 0.02 && boxAt(key, p_ => at(key, p_, 1)), B0 = B && boxAt(key, p_ => project(api.L, onTable(api.L.put[s.sheet], p_), HIGH)), Z = B ? (B[1] - B[0]) / (B0[1] - B0[0]) : 1, d = far(q, Z); return a && [a[0] + d[0], a[1] + d[1], null];
  }
  /** the names on the map: each over its own state (or beside it); two that would meet step apart. With the lens open only the big map's own names stay */
  api.labels = (r, G_, view) => {
    const tg = hud.tags; if (['find', 'fheld', 'show', 'fask'].includes(r.phase)) {
      const list = [], e = api.open, seated = PLACING.includes(r.phase); let wire = null, wired = ''; for (let i = 0; i < r.states.length; i++) for (const k of [`s${i}`, `p${i}`]) if (tg[k].on) {
        const key = k[0] === 's' ? api.at[i] : r.find.put[i], S_ = key && usa.info.states[key], t = tg[k]; let p = null, F_ = null; const R_ = aside && r.phase === 'show' && tg[`p${i}`].on ? placeNow(r, i) : null, set = !!R_ && api.close <= 0.02 && (R_.kind === 'open' ? e >= 1 && api.live.pt / api.L.open.pt < 1.01 && !!(k[0] === 'p' || R_.name) : e <= 0 && !!(k[0] === 'p' || R_.name));
        if (seated) { const q = key && k[0] === 's' && seatOf(key, r.states[i].name, t, i); if (q) { p = [q[0], q[1]]; F_ = q[2]; } } else
        if (set) { p = k[0] === 'p' ? R_.at : R_.name; F_ = R_.kind === 'main' ? null : R_.kind === 'open' ? api.L.open.frame : api.L.frame; if (k[0] === 'p' && R_.line) { wire = R_.line; wired = `${i} ${R_.line}`; } } else
        if (key && (S_.ne || (e > 0.02 && shown_[key]))) {      // (on the Northeast's sheet: in its box, wherever that stands now)
          if (api.close <= 0.02 || e > 0) { const a = boxAtNow(key), Z = e >= 1 ? api.live.pt / api.L.open.pt : 1, s = S_.ne ? spotOf(key, t, api.L) : [0, 0], i_ = tg[`p${i}`].on && r.find.put[i], pair = R_ && R_.kind === 'open' ? offOf(r, i, R_) : e > 0 && i_ && api.at[i] && shown_[i_] && shown_[api.at[i]] ? pairOf(api.at[i], tg[`s${i}`], i_, tg[`p${i}`], api.L.open) : null, b = pair ? pair[k[0] === 's' ? 0 : 1] : spotOf(key, t, api.L.open); p = [a[0] + lerp(s[0], wide(b[0], t.w / 2, Z), e), a[1] + lerp(s[1], wide(b[1], t.hh / 2, Z), e)]; const W_ = api.pane || api.L.frame; if (Z > 1.01) p = within(W_, a[0], a[1]) ? [clamp(p[0], W_.x + t.w / 2 + 3, W_.x + W_.w - t.w / 2 - 3), clamp(p[1], W_.y + t.hh / 2 + 3, W_.y + W_.h - t.hh / 2 - 3)] : null; else if (!S_.ne && !within(W_, p[0], p[1])) p = null; F_ = S_.ne ? W_ : null; }
        } else if (key && !(api.close > 0.02 && S_.sheet !== 'main') && e < 0.02) { const side = roomOf(key, t, view, k[0] === 'p'), B = side && boxAt(key, p_ => at(key, p_, 1)); p = B ? near(B, side, t.w, t.hh) : at(key, null, 1); }
        if (p && api.close > 0.02 && !e && (p[0] < 8 || p[0] > view.w - 8 || p[1] < view.top + 6 || p[1] > view.bottom - 6)) p = null;
        if (!p) hud.place(k, null, view.w); else list.push({ k, F: F_, x: Math.max(t.w / 2 + 6, Math.min(view.w - t.w / 2 - 6, p[0])), y: p[1], w: t.w, h: t.hh });
      }
      const part_ = (firm, gap) => partAway(firm, plated ? 11 : 3, plated ? 11 : gap);
      // (while a miss is told, the names that still wait keep apart as they stood, and those that would touch its two names step back)
      const told = list.filter(q => list.some(p => p.k[0] === 'p' && p.k[1] === q.k[1])), waits = told.length ? list.filter(q => !told.includes(q)) : []; part_(waits, 1); const air = aside && plated ? 8 : 3;      // (a name's plate stands 5 pt out)
      for (let i = 0; i < r.states.length; i++) { const q = waits.find(w_ => w_.k === `s${i}`); hud.away(`s${i}`, !!q && told.some(t => Math.abs(t.x - q.x) < (t.w + q.w) / 2 + air && Math.abs(t.y - q.y) < (t.h + q.h) / 2 + air)); }
      if (!seated || (e > 0 && e < 1) || api.close > 0.02 || (e >= 1 && api.live.pt / api.L.open.pt > 1.01)) part_(told.length ? told : list, told.length ? 6 : 1);      // (the names one places have their places apart already, the map at rest)
      for (const q of list) hud.place(q.k, [q.x, Math.max(view.top + q.h / 2 + 4, Math.min(view.bottom - q.h / 2 - 2, q.y))], view.w); hud.pickLine(wire, wired); return;
    }
    if (tg.city.on) { const s = stateNow(r); api.cities(s.key, s.ask, r.pick, view); }
  };
  /** a told capital's name, and the picked city's, each at its place in the state */
  api.cities = (key, ask, pick, view) => { const tg = hud.tags; if (!tg.city.on) return; const all = usa.info.cities[key], a = at(key, all[0].slice(1), 1), name = tg.wrong.on ? ask.choices[pick] : null, w_ = name ? at(key, all.find(c => c[0] === name).slice(1), 1) : null, q = apart(a, w_), P = toldNames(a, q, tg.city, tg.wrong, !!name, view.bottom, view.w); hud.place('city', a, view.w, !P.up, P.city); if (name) hud.place('wrong', q, view.w, P.up, P.wrong); };
  /** A MATCH: WHERE A STATE LIES ON THE PAGE NOW, the camera at rest → { at: its name's place, box: [x0, x1, y0, y1], ne: on the Northeast's sheet, frame (that sheet's window) }, or null: it is not to be seen (the box stands open and it is not in it) */
  api.whereIs = key => {
    const s = usa.info.states[key]; if (!s) return null; const open = api.open >= 1, Q = open ? api.L.open : api.L; if (open || s.ne) { if (!shown_[key]) return null; const p = project(Q, inBox(key)); return within(Q.frame, p[0], p[1]) ? { at: p, box: edgeOf(key, Q).box, ne: true, frame: Q.frame } : null; }
    return { at: project(api.L, onTable(api.L.put[s.sheet], s.label)), box: boxAt(key, p => project(api.L, onTable(api.L.put[s.sheet], p))), ne: false, frame: null };
  };
  /** … is that place of the page on that state? */
  api.isOn = (key, x, y) => { const s = usa.info.states[key], open = api.open >= 1, Q = open ? api.L.open : api.L, sheet = open || s.ne ? 'ne' : s.sheet, o = lines[sheet].find(l => l.key === key); if (!o) return false; const p = offTable(api.L.put[sheet], unproject(Q, x, y)); return !!inside(o, p[0], p[1]); };
  /** every shader compiled, every look drawn once, unseen */
  api.warm = (pose, s) => { const k = C.map(c => c.map(x => x.v)); F.st.fill(0.5, 4, 40); const u = { ...show, flat: 1, ne: 1, burst: 0.5, race: 0.5, kick: 0.5, cur: 3 }; G.frame(api.L.pose, { ...s, flat: 1, usa: u, spin: 0 }); F.st.fill(0, 4, 51 * 4); G.frame(pose, { ...s, flat: 0, usa: null }); return k; };
  return api;
}
