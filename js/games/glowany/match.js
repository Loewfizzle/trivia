// GLOW WORDS ANY TIME — A MATCH ON THE PAGE (docs/glow.md "ANY TIME"): three rounds, the same board for everybody at the same moment. The room says which round is on, the SERVER deals the
// boards and judges the words: this phone asks for a board (the host's; the others when none comes), opens it at its GO, keeps its words in localStorage and hands them in at TIME.
import { dbRef, goOffline, goOnline, serverNow, serverTimestamp, update as dbUpdate } from '../../firebase.js';
import { isHost } from '../../store.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { createFinal } from '../../ui/final.js';
import { colorHex } from '../../config.js';
import { api } from '../../profile/api.js';
import { liveKeyFor } from '../registry.js';
import { plateTitle } from '../glow/sign.js';
import { ASK_AT_MS, CLOSE_MS, HEAR_MS, LEAD_MS, OTHERS_ASK_MS, STAND_MS, endAt, gameStandings } from './logic.js';
import { foundOf, loadRound, saveRound, sweepRounds } from './keep.js';
import { standCard } from './stand.js';
import { keepColours, standFinal } from './podium.js';
import { createLine } from './line.js';
import { createSquares } from './live.js';
import { isOnline } from '../../core/room-logic.js';
import { HOW, REDUCED } from './table.js';

/** TIME stands on the green screen at least this long before anything covers it */
export const TIME_MS = 1200;
/** a phone that hears nothing asks for the next board itself (the server's answer is a board, whatever the line to the database does) */
export const ALONE_MS = CLOSE_MS + HEAR_MS + STAND_MS;

export function mountMatch(host, table, { code, uid, matchId, key, state: st0 }) {
  let st = st0, gone = false, final = null, wrap = null, card = null, cardOf = -1, opened = -1, overAt = 0, B = {}, tick = 0, asking = false, askNext = 0, lateRow = -1; const mountedAt = serverNow(), sending = new Set();
  const G = () => st.game, playing = !!((st.game.participants || {})[uid]), rounds = st.game.rounds, label = r => `ROUND ${r + 1} OF ${rounds}`;
  const nameOf = u => ((st.players || {})[u] || {}).name || ((G() || {}).names || {})[u] || 'GHOST', hue = {}, colorOf = u => { const c = ((st.players || {})[u] || {}).color; if (c) hue[u] = c; return colorHex(hue[u]); };   // (who has left keeps his colour)
  for (const u of Object.keys(st0.game.participants || {})) colorOf(u);
  const line = createLine({
    /** the shared state must have moved by: the end of the round + the server's 4 s · the end of the standings + the next board */
    due: () => { const g = G(); if (!g || g.phase === 'final') return null; const b = B[g.r], skew = serverNow() - Date.now(); return (g.phase === 'stand' ? g.phaseStartAt + STAND_MS + 1000 : b ? endAt(b) + CLOSE_MS + HEAR_MS + 1000 : Infinity) - skew; },
    ask: () => dbUpdate(dbRef(`rooms/${code}/presence/${uid}`), { lastSeen: serverTimestamp() }), again: () => { goOffline(); goOnline(); },
    count: () => { lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.countQuiet('line-dead')).catch(() => {}); },
  });

  // ---- THE BOARDS
  /** what the room shows, and what the server answered this phone directly */
  function take(list) { if (!list) return; for (const r of [0, 1, 2]) if (list[r] && !B[r]) B[r] = list[r]; }
  async function ask(r) {
    if (asking) return; asking = true;
    try { const x = await api('report', { gwGo: matchId, code, r }, { timeout: 6000 }); if (x && x.ok) { take({ [r]: { grid: x.grid, salt: x.salt, fp: x.fp, go: x.go } }); askNext = 0; } else askNext = serverNow() + Math.max(300, (x && x.retryAfter) || 1500); } catch { askNext = serverNow() + 1500; }
    asking = false; if (!gone) run();
  }
  /** which board is missing, and is it this phone's turn to ask? The host asks first; the others when none has come */
  function wanted(now) {
    const g = G(); if (!playing || !g || g.phase === 'final') return -1; const r = Number(g.r) || 0, host_ = isHost();
    if (!B[r]) return now >= Math.max(mountedAt, r > 0 ? g.phaseStartAt : 0) + (host_ ? 0 : OTHERS_ASK_MS) ? r : -1;
    const n = r + 1; if (n >= rounds || B[n]) return -1;
    if (g.phase === 'stand') return now >= g.phaseStartAt + ASK_AT_MS + (host_ ? 0 : OTHERS_ASK_MS) ? n : -1;
    return now >= endAt(B[r]) + ALONE_MS ? n : -1;
  }

  // ---- A ROUND
  function open(r) {
    opened = r; overAt = 0; const kept = loadRound(key, r) || { w: [], go: B[r].go }; if (playing) saveRound(key, r, kept);
    table.open(B[r], { found: playing ? foundOf(kept.w) : new Map(), label: label(r), watch: !playing }); live.round(r, B[r], kept.w.length);
  }
  /** the words of a round, handed in once its 80 s are over; again until the server has them or the match is final */
  async function handIn(r) {
    const k = loadRound(key, r); if (!playing || !k || k.sent || sending.has(r)) return; sending.add(r);
    const early = endAt({ go: k.go }) + 150 - serverNow(); if (early > 0) await new Promise(res => setTimeout(res, early));
    for (;;) {
      let x = null, stop = false; try { x = await api('report', { gwEnd: matchId, code, r, l: k.w.join(',') }, { timeout: 6000 }); } catch (e) { stop = !!e && e.status >= 400 && e.status < 500 && ![401, 408, 425, 429].includes(e.status); }
      if (x && x.ok) { k.sent = 1; saveRound(key, r, k); if (x.lt) { lateRow = r; if (card && cardOf === r) card.late(true); } break; }
      if (stop || (x && !x.retry)) { k.sent = 2; break; }   // (the server wants none of it: not asked again)
      const g = G(); if (gone || !g || g.matchId !== matchId || g.phase === 'final') break;
      await new Promise(res => setTimeout(res, x && x.retryAfter ? x.retryAfter + 80 : 2000));
    }
    sending.delete(r);
  }

  // ---- WHAT THE ROOM SAYS → WHAT IS ON THE SCREEN
  const live = createSquares(host, { can: r => { const g = G(); return !!g && g.phase === 'play' && g.r === r; }, path: `rooms/${code}/gwl/${matchId}`, me: uid, playing, people: Object.keys(st0.game.participants || {}).sort((a, b) => (nameOf(a) < nameOf(b) ? -1 : nameOf(a) > nameOf(b) ? 1 : a < b ? -1 : 1)).map(u => ({ uid: u, name: nameOf(u), color: colorOf(u) })) });
  function run() {
    if (gone || final) return; const g = G(), now = serverNow(); if (!g || g.matchId !== matchId) return;
    if (st.live && st.liveKey === liveKeyFor(g)) { take(st.live.boards); live.paint(st.live.counts, u => isOnline(st.presence, u)); }
    const held = overAt && performance.now() - overAt < TIME_MS;
    if (g.phase === 'final') { if (!held) showFinal(); return; }
    const w = now >= askNext ? wanted(now) : -1; if (w >= 0) ask(w);
    // (the newest board there is: a phone that slept through a round goes on in the one that is on)
    let r = -1; for (const n of [0, 1, 2]) if (B[n] && n >= g.r) r = n;
    if (r > opened && !(g.phase === 'stand' && r === g.r)) { if (now >= B[r].go - 3100 || opened < 0 || cardOf < 0) { dropCard(); open(r); } }
    else if (g.phase === 'stand' && cardOf !== g.r && !held && opened <= g.r) { table.close(); if (opened < g.r) table.idle('TIME', { label: label(g.r) }); cardOf = g.r; card = standCard(table, host, { game: g, me: uid, nameOf, colorOf, still: now - g.phaseStartAt > 2500, next: g.r + 1 < rounds ? () => (B[g.r + 1] || {}).go : null }); if (lateRow === g.r) card.late(true); }
    if (opened < 0 && cardOf < 0) table.idle(line.dead ? 'RECONNECTING' : 'GET READY', { label: label(g.r), foot: playing ? HOW : 'YOU PLAY IN THE NEXT MATCH' });
    for (let n = 0; n < rounds; n++) { const k = loadRound(key, n); if (k && !k.sent && now > endAt({ go: k.go })) handIn(n); }
    line.tick(Date.now(), document.visibilityState !== 'hidden'); host.classList.toggle('is-cut', line.dead);
  }
  function dropCard() { if (card) { card.off(); card = null; } }
  function showFinal(all = false) {
    if (final || gone) return; const g = G(), rows = gameStandings(g); table.close(); live.off(); keepColours(hue);
    final = createFinal({ game: g, rows, players: st.players, me: uid, presence: st.presence, kicker: 'GLOW WORDS · MATCH', mode: 'MATCH', winnerLine: n => n });
    dropCard(); wrap = standFinal(final.el, { all: all || REDUCED() }); host.append(wrap.el); host.classList.add('is-final');
  }

  table.machine.title(plateTitle({ buzz: false })); sweepRounds(key);
  if (st.game.phase === 'final') showFinal(true); else { run(); tick = setInterval(run, 250); }
  return {
    onWord(packed, n) { const k = loadRound(key, opened); if (k) { k.w.push(packed); saveRound(key, opened, k); live.say(n); } },
    onOver() { overAt = performance.now(); handIn(opened); },
    onFit() { if (card) card.fit(); },
    onLook() {},
    update(s) { st = s; if (final) { final.refresh(); return; } run(); },
    holdsRun: () => false,
    test: { opened: () => opened, card: () => card, boards: () => B, line, squares: () => live.test(), final: () => final, wanted: () => wanted(serverNow()), lead: LEAD_MS },
    unmount() { gone = true; clearInterval(tick); live.off(); dropCard(); if (final) final.destroy(); if (wrap) wrap.el.remove(); },
  };
}
