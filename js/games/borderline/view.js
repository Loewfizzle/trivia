// BORDERLINE — THE ROOM'S SCREEN (docs/borderline.md "A MATCH"): what the shared state says goes to the match on the page (match/screen.js), an answer goes to the database: the pick into the seal, `true` into the room, in ONE write.
// One player: solo.js. The end: the console's podium frame over the turning globe.
import { h, reducedMotion } from '../../ui/dom.js';
import { toast } from '../../ui/toast.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { createFinal } from '../../ui/final.js';
import { colorHex } from '../../config.js';
import { setState, isHost } from '../../store.js';
import { backToLobby } from '../../host.js';
import { dbRef, get as dbGet, update as dbUpdate, goOffline, goOnline, serverNow, serverTimestamp, expectRefusal } from '../../firebase.js';
import { isOnline } from '../../core/room-logic.js';
import { liveKeyFor } from '../registry.js';
import { pageSfx } from './sfx.js';
import { createSound } from './sound.js';
import { cssOf } from './look.js';
import { mountMatch } from './match/screen.js';
import { mountSolo } from './solo.js';
import { NODE } from './match/director.js';
import { rowsOf, standFinal, paintLeft } from './match/podium.js';
import { questionsOf, closeOf, dueOf } from './match/logic.js';
import { createSignal } from './match/signal.js';

const FONT = 'https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@700;800&display=swap', SOON = 'Solo run on. You play in the next one.', OLD = 'BORDERLINE needs the new database rules.';
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');

/** the page's own marks (body classes, the look's colours, the chat's word) belong to the match that was opened LAST: a rematch in place opens the next one before the old one goes (js/app.js) */
let page = 0;
/** the database's rules know no change yet (they are published by hand): a change is not offered any more until the page is loaded again */
let fixed = false;
export function createView() {
  let host = null, st = null, gone = false, M = null, solo = null, final = null, wrap = null, sfx = null, look = null, saidOld = false; const sent = new Map(), none = {}, body = document.body;
  /** THIS match, to its last frame: the room may hold the next one already, or none */
  let match = null; const my = ++page, last = () => my === page, G = () => { const g = st && st.game; if (g && (!match || g.matchId === match.matchId)) match = g; return match; }, id = () => G().matchId;
  /** the room's live data for the step the shared state is at (else: not here yet) */
  let keyOf = null, key = null; const live = () => { const g = G(); if (g !== keyOf) { keyOf = g; key = liveKeyFor(g); } return st.liveKey && st.liveKey === key ? st.live : null; };
  let on = none, onOf = null; const online = () => { if (st.presence !== onOf || !on) { onOf = st.presence; on = Object.fromEntries(Object.keys(G().participants || {}).filter(u => isOnline(st.presence, u)).map(u => [u, true])); } return on; };
  /** a refusal: too late is no news (a quiet count); before the first question it means the database does not know this game yet */
  const refused = first => { if (first && !saidOld && !gone && G() && G().phase === 'ready') { saidOld = true; toast(OLD, 'warn'); } };
  function put(w, path, first) { const say = first ? [path] : Object.keys(w).filter(k => !k.endsWith('/at')).map(k => k.replace(/\/a$/, '')); for (const p of say) expectRefusal(p, 'borderline: an answer after its question', 60_000, 'late-round');      // (every path of the write, the room's mark too: one that is not named makes the whole refusal an error row)
    return dbUpdate(dbRef(), w).then(() => true, () => { refused(first); return false; }); }
  /** what the database has taken, by step · the answers on their way: { k, a, moved, at, path, end (a promise: did it go in) } */
  const sure = new Map(), way = new Set(); let nth = 0, W = null; const openStill = k => { const g = G(); return !!g && g.phase === 'play' && Number(g.k) === k && !(g.unseal && String(g.unseal[NODE]) === String(k)) && serverNow() < closeOf(g); };
  /** what the seal really says about a step: that counts (a first copy may have arrived before the line died, its second one is refused) */
  const read = async w => { const v = (await dbGet(dbRef(w.path))).val(); if (gone) return null; if (v && v.a != null) { sure.set(w.k, v.a); sent.set(w.k, v.a); } return v && v.a != null ? v.a : null; };
  /** an answer: the pick into the seal and `true` into the room, in one write · `moved`: another pick for the same question = the seal ALONE (the room's mark goes in once: with it the rules would refuse all of it) */
  function lock(k, a, moved = false) {
    const g = G(), code = st.code, at = `${NODE}/${g.matchId}/${k}/${st.uid}`, n = ++nth, w = { k, a, moved, at: Date.now(), path: `seal/${code}/${at}` }; sent.set(k, a); W = w; way.add(w);
    w.end = put({ [`${w.path}/a`]: a, [`${w.path}/at`]: serverTimestamp(), ...(moved ? {} : { [`rooms/${code}/${at}`]: true }) }, w.path, false); w.end.then(ok => {
      way.delete(w); if (ok) sure.set(k, a); else if (moved && n === nth) setTimeout(() => { if (gone || n !== nth) return; if (openStill(k)) fixed = true; if (sure.has(k)) sent.set(k, sure.get(k)); }, 1000);      // (refused, and its question is still open a second later: rules without a change; a tap in the very last moment is no news)
    });
  }
  /** THE LINE (match/signal.js): the test write is the phone's own presence stamp, as js/room.js#freshSeat makes it; hanging up and dialling again sends what waits once more, by itself */
  let died = null; const some = a => (typeof a === 'number' ? a >= 0 : /[A-Z]/.test(a || ''));
  const signal = createSignal({
    visible: () => document.visibilityState !== 'hidden', pending: () => { let t = null; for (const w of way) if (t == null || w.at < t) t = w.at; return t; }, due: () => { const g = G(), d = g && dueOf(g); return d == null || !Number.isFinite(d) ? null : d - (serverNow() - Date.now()); },
    ask: () => dbUpdate(dbRef(`rooms/${st.code}/presence/${st.uid}`), { lastSeen: serverTimestamp() }),
    again: () => { died = way.size ? W : died; body.classList.add('bl-own-line'); for (const p of new Set([...way].flatMap(w => (w.moved ? [w.path] : [w.path, w.path.replace(/^seal/, 'rooms')])))) expectRefusal(p, 'borderline: an answer that waited for its line', 120_000, 'late-round'); goOffline(); goOnline(); },
    async back() {
      const w = died; if (w) { await w.end; if (!sure.has(w.k) || sure.get(w.k) !== w.a) await read(w); } died = null; if (gone) return null; setTimeout(() => { if (last() && !signal.dead) body.classList.remove('bl-own-line'); }, 4500);
      return !w || !some(w.a) ? null : !sure.has(w.k) ? 'answer' : sure.get(w.k) !== w.a ? 'change' : null;
    },
    count: () => { lazyImport(import('../../errlog.js'), '../../errlog.js', import.meta.url).then(m => m.countQuiet('line-dead')).catch(() => {}); },
  });
  const here = () => { const g = G(); if (g.phase !== 'ready') return; const p = `rooms/${st.code}/${NODE}/${g.matchId}/ready/${st.uid}`; put({ [p]: true }, p, true); };
  const mine = k => { if (sent.has(k)) return { a: sent.get(k) }; const g = G(), l = Number(g.k) === k && live(), v = l && l.my_picks; return v && v.a != null ? { a: v.a } : null; };
  const tell = v => { if (!last()) return; const m = v ? id() : null; if (globalThis.__blTell === m) return; globalThis.__blTell = m; setState({}); };      // (the chat's lock reads it: metas.js)
  function sounds() { try { sfx = pageSfx(); } catch { sfx = null; } return sfx ? createSound(sfx) : null; }
  function paintOn(l) { look = l; body.classList.remove('bl-gold', 'bl-over-now'); body.classList.add('bl-in-room'); }
  const leave = () => { const P = globalThis.__nsPlayNow; if (P && P.isSolo && P.isSolo()) P.leave(); else if (isHost()) backToLobby().catch(() => {}); };
  function open() {
    if (gone) return; const g = G(); if (!document.querySelector('link[data-bl-font]')) document.head.append(h('link', { rel: 'stylesheet', href: FONT, 'data-bl-font': '1' }));
    const gold = v => last() && body.classList.toggle('bl-gold', v);
    if (g.mode === 'solo') {
      if (!g.participants[st.uid]) { host.append(h('p.bl-wait', SOON)); return; }
      solo = mountSolo(host, { sound: sounds(), paintOn: body, onBack: leave, stage: { onGold: gold } }); paintOn(solo.look()); if (TEST) globalThis.__blRoom = { solo, view: api }; return;
    }
    if (g.phase === 'final') { showFinal(true); return; }      // (a refresh: told already)
    const people = Object.keys(g.participants).map(uid => ({ uid, name: ((st.players || {})[uid] || {}).name || (g.names || {})[uid], color: colorHex(((st.players || {})[uid] || {}).color) }));
    M = mountMatch(host, { me: st.uid, people, game: G, online, done: () => (live() || none).done, ready: () => (live() || none).ready, mine, may: () => !fixed, knows: k => sent.has(k) || Number(G().k) !== k || G().phase !== 'play' || !!live(), lock, here, signal, skew: () => serverNow() - Date.now() }, { onTell: tell, stage: { sound: sounds(), paintOn: body, onGold: gold } });
    paintOn(M.look); if (TEST) globalThis.__blRoom = { M, stage: M.stage, view: api };
  }
  function showFinal(all = false) {
    if (final || gone) return; const g = G(), rows = rowsOf(g, u => ((st.players || {})[u] || {}).name); tell(false);
    final = createFinal({ game: g, rows: rows.map(r => ({ uid: r.uid, rank: r.rank, score: r.right, scoreText: `${r.right} of ${questionsOf(g)}` })), players: st.players, me: st.uid, presence: st.presence, kicker: 'BORDERLINE · MATCH', mode: 'MATCH', winnerLine: n => n });
    wrap = standFinal(final.el, { all: all || reducedMotion(), width: host.clientWidth || 375, look: g.look }); host.append(wrap.el); body.classList.remove('bl-gold'); body.classList.add('bl-over-now');
  }
  const api = {
    mount(el, s) { st = s; host = h('div.bl-app.bl-room'); el.append(host); open(); },
    update(s) {
      st = s; if (!st.game || gone || G() !== st.game) return; if (final) { final.refresh(); paintLeft(final.el, u => isOnline(st.presence, u)); return; }
      if (st.game.phase === 'final' && st.game.mode !== 'solo') showFinal();
    },
    unmount() {
      gone = true; signal.end(); if (final) final.destroy(); if (M) M.destroy(); if (solo) solo.dispose(); if (sfx) sfx.quiet();
      if (last()) { if (globalThis.__blTell) globalThis.__blTell = null; body.classList.remove('bl-in-room', 'bl-gold', 'bl-over-now', 'bl-own-line'); for (const k of look ? Object.keys(cssOf(look)) : []) body.style.removeProperty(k); if (TEST) delete globalThis.__blRoom; } if (host) host.remove();
    },
  };
  return api;
}
