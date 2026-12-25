// BORDERLINE — AMERICA'S OWN SHOW (docs/borderline.md "PLAYING AMERICA"): what each of the fifty states looks like now — how high it stands, how full, lit, the wrong pick — and the names
// on the map. stage.js says WHEN; the numbers go to the picture through flat.js's small table. Every one of them is a channel here too: a skip always lands right.
import { layout, placeOf, onTable, offTable, unproject, project, away, world, HIGH, apart } from './table.js';
import { gaps } from './casino.js';
import { stateNow, shownOf, toldAt } from './stop.js';
import { stateBy } from './states.js';
import { smooth, clamp } from './camera.js';

const KEYS = ['lift', 'fill', 'lit', 'pick', 'pale', 'flash'], spring = u => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
/** createAmerica({ usa (maps.js#loadUsa), F (flat.js), G (globe.js), hud, now, calm, snd, lines (table.js#outlines) }) */
export function createAmerica({ usa, F, G, hud, now, calm, snd, lines }) {
  const C = Array.from({ length: 51 }, () => KEYS.map(() => ({ v: 0, a: 0, b: 0, at: 0, ms: 0, e: smooth }))), idOf = key => usa.info.states[key].id, show = { show: 1, cur: 0, cap: [0, 0], from: [0, 0], heart: [0, 0] };
  const to = (key, k, b, ms = 0, wait = 0, e = smooth) => { const c = C[idOf(key)][KEYS.indexOf(k)]; c.a = c.v; c.b = b; c.at = now() + wait; c.ms = calm ? Math.min(ms, 200) : ms; c.e = e; if (!ms && !wait) c.v = b; };
  const api = { L: null, live: null, lines, edge: 0.95, look: show, close: 0 };
  let run = null, hov = null, shown = 0, path = [], hopAt = 0, hops = [0], lastHop = -1;
  const flash = (key, v = 1) => { to(key, 'lit', v, 0); }, dim = (key, ms = 260) => to(key, 'lit', 0, ms), looks = key => { const i = run.find.put.indexOf(key); hud.handle(key, i < 0 ? (hov === key ? 'on' : '') : hov === key ? 'on' : 'put'); };
  /** a small state's own shape, for its handle: an svg path in a square of 100 */
  const silhouette = key => {
    const all = lines.ne.find(o => o.key === key).rings, area = r => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a); }, most = Math.max(...all.map(area)), rs = all.filter(r => area(r) > most * 0.04); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const r of rs) for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); } const k = 100 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return rs.map(r => { let d = ''; for (let i = 0; i < r.length; i += 2) d += `${i ? 'L' : 'M'}${(50 + (r[i] - cx) * k).toFixed(1)} ${(50 - (r[i + 1] - cy) * k).toFixed(1)}`; return `${d}Z`; }).join('');
  };
  /** the table at this size */
  api.fit = view => { rooms.clear(); api.L = api.live = layout(usa.info, view); F.lay(api.L); hud.lay(api.L, Object.fromEntries(api.L.handles.map(q => [q.key, silhouette(q.key)]))); const m = api.L.pose; show.heart = [m.px, m.py - 0.05]; show.from = [m.px, m.py + 0.02]; if (run && run.phase === 'find') api.L.handles.forEach(q => looks(q.key)); };
  api.clear = () => { for (const c of C) for (const x of c) Object.assign(x, { v: 0, a: 0, b: 0 }); hov = null; run = null; shown = 0; show.cur = 0; path = []; };
  api.begin = r => { api.clear(); run = r; api.L.handles.forEach(q => hud.handle(q.key, '')); };
  /** a run that is taken up in the middle: the map as that step found it, at once (nothing told again, nothing heard) */
  api.back = r => {
    api.begin(r); if (r.smarks[0][0] == null) return; while (shown < r.states.length) reveal(r, shown++, true); api.gold(r);
    for (let j = 0; j < r.j; j++) { const s = r.states[r.order[j]], ok = r.smarks[r.order[j]][1]; to(s.key, 'fill', ok ? 1 : 0); to(s.key, 'pale', ok ? 0 : 1); } for (const c of C) for (const x of c) { x.v = x.b; }
  };
  api.sink = ms => { for (let i = 1; i <= 50; i++) C[i].forEach((c, k) => { if (c.v || c.b) { c.a = c.v; c.b = 0; c.at = now(); c.ms = ms; c.e = smooth; } }); };

  // ---- FINDING
  api.lit = () => hov;
  api.hover = key => { if (key === hov) return; const was = hov; hov = key; if (was) { dim(was, 160); looks(was); } if (key) { flash(key, 0.85); looks(key); } };
  /** the map says what `put` says: the placed ones stand, with the name the player gave them */
  api.placed = r => {
    const up = new Set(r.find.put.filter(Boolean)); for (let id = 1; id <= 50; id++) { const key = Object.keys(usa.info.states)[id - 1], c = C[idOf(key)][0]; if (up.has(key) && c.b !== 1) { to(key, 'pale', 1); to(key, 'fill', 1); to(key, 'lift', 1, 300, 0, spring); } else if (!up.has(key) && c.b) to(key, 'lift', 0, 200); }
    r.states.forEach((s, i) => { const on = r.find.put[i]; if (on) { if (!hud.tags[`s${i}`].on || api.at[i] !== on) hud.tag(`s${i}`, s.name); } else hud.tag(`s${i}`, null); api.at[i] = on; }); api.L.handles.forEach(q => looks(q.key));
  }; api.at = [null, null, null, null, null];

  // ---- THE REVEALS, one by one. Until its turn a placed state stands there pale; LIME = told as right, nothing else
  api.show = () => { shown = 0; };
  /** a miss has been told: its wrong pick goes, all of it — only a state that is one of the five itself stays, as it was told or as it waits */
  function pickOff(r, i) {
    const on = i >= 0 && !r.smarks[i][0] ? r.find.put[i] : null; if (!on) return; const j = r.states.findIndex(q => q.key === on); to(on, 'pick', 0, 220); hud.tag(`p${i}`, null); hud.handle(on, j >= 0 && j < i ? 'right' : '');
    if (j >= 0 && j < i) { to(on, 'pale', 0); to(on, 'fill', 1, 200); to(on, 'lift', 1, 300); hud.tag(`s${j}`, r.states[j].name, '', 'land'); }
  }
  function reveal(r, i, still = false) {
    const s = r.states[i], on = r.find.put[i], ok = on === s.key; pickOff(r, i - 1); hud.toldState(r, i); hud.markState(i, ok); snd.play('state', i, ok, still);
    if (ok) { to(s.key, 'pale', 0, 120); to(s.key, 'lift', 1.25, 140); to(s.key, 'lift', 1, 340, 150); hud.handle(s.key, 'right'); hud.tag(`s${i}`, s.name, '', 'land'); return; }
    // (A MISS: the true one stands up full, in the answer's colour, with its name — whoever stands there by mistake steps off its name until his own turn; the pick flashes once, then it is an outline)
    r.states.forEach((q, j) => { if (j > i && r.find.put[j] === s.key) hud.tag(`s${j}`, null); }); to(s.key, 'pale', 0, 120); to(s.key, 'fill', 1); to(s.key, 'lift', 1.25, 160); to(s.key, 'lift', 1, 340, 170); hud.tag(`s${i}`, s.name, '', 'land'); api.at[i] = s.key; hud.handle(s.key, 'right');
    if (on) { const j = r.states.findIndex(q => q.key === on); if (j >= 0 && j < i) hud.tag(`s${j}`, null); to(on, 'pick', 1, 200); to(on, 'flash', 1); to(on, 'flash', 0, 380, 60); to(on, 'fill', 0, 200); to(on, 'lift', 0, 260); hud.tag(`p${i}`, stateBy(on).name, 'your pick'); hud.handle(on, 'pick'); }
  }
  /** all are told: the missed ones empty out to a strong outline — which ones were they? */
  const rest = r => r.states.forEach((s, i) => { if (r.smarks[i][0]) return; to(s.key, 'pale', 1, 420); to(s.key, 'fill', 0, 420); to(s.key, 'lift', 1, 300); hud.handle(s.key, 'miss'); if (hud.tags[`s${i}`].on) hud.tag(`s${i}`, s.name); });
  /** all of them, now: five true states, the last one heard */
  api.showAll = r => { const n = r.states.length; while (shown < n) { reveal(r, shown, shown < n - 1); shown++; } pickOff(r, n - 1); rest(r); };

  // ---- THEIR CAPITALS: the five lie low, pale glass; the light hops between them; the one that is asked stands up, hollow; told, it is solid lime (right) or pale glass (missed)
  api.gold = r => { api.showAll(r); hud.tagsOff(); r.states.forEach(s => { to(s.key, 'pale', 1, 700); to(s.key, 'fill', 0, 700); to(s.key, 'lift', 0.32, 600); }); show.cur = 0; };
  api.hop = (r, ms) => {
    if (r.j) { const was = r.states[r.order[r.j - 1]], ok = r.smarks[r.order[r.j - 1]][1]; to(was.key, 'fill', ok ? 1 : 0); to(was.key, 'pale', ok ? 0 : 1, 200); to(was.key, 'lift', 0.32, 260); } show.cur = 0;
    const goal = stateNow(r), others = r.states.filter(s => s !== goal), n = r.j ? 5 : 8; path = []; for (let i = n - 1; i > 0; i--) path.unshift(others[(i * 3 + r.j) % others.length].key); path.push(goal.key); for (let i = 1; i < path.length; i++) if (path[i] === path[i - 1]) path[i - 1] = others[(others.findIndex(s => s.key === path[i]) + 1) % others.length].key; hopAt = now(); hops = [...gaps(n - 1, ms * 0.73, 1.2, 1.2), ms * 0.73]; lastHop = -1;
  };
  api.land = r => { lastHop = path.length; path = []; for (const s of r.states) if (s !== stateNow(r)) dim(s.key, 160); const s = stateNow(r); show.cur = idOf(s.key); to(s.key, 'pale', 0, 200); to(s.key, 'fill', 0); to(s.key, 'lift', 1, 320, 0, spring); to(s.key, 'lit', 0, 420); const c = usa.info.cities[s.key][0]; show.cap = [c[1], c[2]]; };
  api.tell = r => { const s = stateNow(r); show.cur = idOf(s.key); if (!r.ok) { to(s.key, 'pale', 1, 260); to(s.key, 'lift', 0.4, 520, 120); } const p = placeOf(api.L, usa.info, s.key, show.cap); show.from = p.at; };

  // ---- one frame
  api.frame = (r, t) => {
    if (r.phase === 'show') { const n = shownOf(r, t), all = r.states.length; while (shown < n) reveal(r, shown++); if (shown === all && t - r.at >= toldAt(r, all)) { shown++; pickOff(r, all - 1); rest(r); } }      // (the beat at the end: only the five true ones)
    if (r.phase === 'gold') show.from = [api.L.pose.px, api.L.pose.py + 0.02];
    if (r.phase === 'hop' && path.length) { let i = 0; while (i + 1 < hops.length && t - hopAt >= hops[i + 1]) i++; if (i !== lastHop) { if (lastHop >= 0) dim(path[lastHop], 220); lastHop = i; flash(path[i]); to(path[i], 'lift', i === path.length - 1 ? 1 : 0.7, 90); if (i < path.length - 1) to(path[i], 'lift', 0.32, 200, 100); snd.play('light', i, path.length); } }
    for (let id = 1; id <= 50; id++) for (let k = 0; k < 6; k++) { const c = C[id][k]; if (c.v !== c.b) { const u = c.ms ? (t - c.at) / c.ms : t >= c.at ? 1 : 0; c.v = u >= 1 ? c.b : u <= 0 ? c.a : c.a + (c.b - c.a) * c.e(u); } F.st[k < 4 ? id * 4 + k : (128 + id) * 4 + k - 4] = c.v; }
  };
  const at = (key, p, up = 0) => { const q = placeOf(api.L, usa.info, key, p || usa.info.states[key].label), lift = C[idOf(key)][0].v * HIGH; return G.at(world(q.at, up * lift)); };
  /** a state too small for a name: it stands at its handle, in the sea — under it, else to its left */
  const beside = (q, t) => { const next = api.L.handles[1].y - api.L.handles[0].y - q.s; return next >= t.hh - 3 ? [q.x + q.s - t.w / 2 + 2, q.y + q.s + t.hh / 2 + 1] : [q.x - t.w / 2 - 3, q.y + q.s / 2]; };
  /** A NAME NEVER HIDES ITS STATE where there is room beside it: covering more than a third, it stands off the land — over, under, left or right of it — if it finds a free place there.
   *  Worked out once a state (at rest), then kept */
  const rooms = new Map();
  const land = (x, y) => { const q = unproject(api.L, x, y); for (const s of ['main', 'ak', 'hi']) { const p = offTable(api.L.put[s], q); for (const o of lines[s]) if (p[0] > o.box[0] && p[0] < o.box[1] && p[1] > o.box[2] && p[1] < o.box[3] && away(o, p[0], p[1]) < 0) return true; } return false; };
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
  /** the names on the map: each over its own state (or beside it); two that would meet step apart. With the lens open only the big map's own names stay */
  api.labels = (r, G_, view) => {
    const tg = hud.tags; if (['find', 'fheld', 'show', 'fask'].includes(r.phase)) {
      const list = []; for (let i = 0; i < r.states.length; i++) for (const k of [`s${i}`, `p${i}`]) if (tg[k].on) { const key = k[0] === 's' ? api.at[i] : r.find.put[i], hd = key && api.L.handles.find(q => q.key === key), S_ = key && usa.info.states[key], away_ = api.close > 0.02 && key && (S_.ne || S_.sheet !== 'main'), side = !key || hd || away_ ? null : roomOf(key, tg[k], view, k[0] === 'p'), B = side && boxAt(key, p_ => at(key, p_, 1)); let p = away_ || !key ? null : hd ? beside(hd, tg[k]) : B ? near(B, side, tg[k].w, tg[k].hh) : at(key, null, 1); if (p && api.close > 0.02 && (p[0] < 8 || p[0] > view.w - 8 || p[1] < view.top + 6 || p[1] > view.bottom - 6)) p = null; if (!p) hud.place(k, null, view.w); else list.push({ k, x: Math.max(tg[k].w / 2 + 6, Math.min(view.w - tg[k].w / 2 - 6, p[0])), y: p[1], w: tg[k].w, h: tg[k].hh }); }
      // (while a miss is told, the names that still wait and would touch its two names step back)
      const told = list.filter(q => list.some(p => p.k[0] === 'p' && p.k[1] === q.k[1])), waits = told.length ? list.filter(q => !told.includes(q)) : [];
      for (let i = 0; i < r.states.length; i++) { const q = waits.find(w_ => w_.k === `s${i}`); hud.away(`s${i}`, !!q && told.some(t => Math.abs(t.x - q.x) < (t.w + q.w) / 2 + 3 && Math.abs(t.y - q.y) < (t.h + q.h) / 2 + 3)); }
      const firm = told.length ? told : list;
      for (let n = 0; n < 8; n++) for (let i = 0; i < firm.length; i++) for (let j = i + 1; j < firm.length; j++) { const a = firm[i], b = firm[j], dx = (a.w + b.w) / 2 + 3 - Math.abs(a.x - b.x), dy = (a.h + b.h) / 2 + 1 - Math.abs(a.y - b.y); if (dx > 0 && dy > 0) { const s = a.y <= b.y ? -1 : 1, by = a.k[0] === b.k[0] ? 0.5 : a.k[0] === 'p' ? 1 : 0; a.y += s * dy * by; b.y -= s * dy * (1 - by); } }
      for (const q of list) hud.place(q.k, [q.x, Math.max(view.top + q.h / 2 + 4, Math.min(view.bottom - q.h / 2 - 2, q.y))], view.w); return;
    }
    if (tg.city.on) { const s = stateNow(r), all = usa.info.cities[s.key], a = at(s.key, all[0].slice(1), 1), name = tg.wrong.on ? s.ask.choices[r.pick] : null, w_ = name ? at(s.key, all.find(c => c[0] === name).slice(1), 1) : null, up = !w_ || (a && a[1] <= w_[1]); hud.place('city', a, view.w, !up); if (name) hud.place('wrong', apart(a, w_), view.w, up); }
  };
  /** every shader compiled, every look drawn once, unseen */
  api.warm = (pose, s) => { const k = C.map(c => c.map(x => x.v)); F.st.fill(0.5, 4, 40); const u = { ...show, flat: 1, ne: 1, burst: 0.5, race: 0.5, kick: 0.5, cur: 3 }; G.frame(api.L.pose, { ...s, flat: 1, usa: u, spin: 0 }); F.st.fill(0, 4, 51 * 4); G.frame(pose, { ...s, flat: 0, usa: null }); return k; };
  return api;
}
