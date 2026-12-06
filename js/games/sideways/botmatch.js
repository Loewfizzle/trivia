// SIDEWAYS's TEST PAGE — THE BOT ROOM (P4B — FREEFALL F4B's botmatch.js; docs/sideways.md "THE MATCH"): `/sideways-play?mode=match&rivals=N`
// (+ `&spectate=1`) — a match against the sims' bots (matchsim.js — each bot's run as its phone would send it), run by the SAME hands the
// cartridge's match screen drives the stage with (screen.js: count · setGhosts · adopt · feedGhost · the OUT card · watch · the watch line):
// the real 3 · 2 · 1 + the names, the bots from GO, after your out → THE LEADER (a tap = the next), when everyone is down → THE RESULTS +
// REMATCH. NOTHING COUNTS: no server, no database (the page's door is shut). Never in the cartridge (play.js loads it alone, lazily).
import { h } from '../../ui/dom.js';
import { createSim } from './matchsim.js';
import { follow, nextFollow } from './ghosts.js';
import { endWords, standings } from './logic.js';
import { TICK_HZ, MATCH_CAP_TICKS } from './tuning.js';
import { RULES } from './proof.js';

/** the most bots a page match takes (a room of 8: me + 7) */
export const RIVALS_MAX = 7;
/** the count's length before GO (ms) — 3 · 2 · 1 shows from 3 s out (a cold page's first frames never eat it: the count starts once warm) */
export const COUNT_MS = 3600;
const TICK_MS = 1000 / TICK_HZ, OUT_SHOW_MS = 2300, WATCH_AFTER_MS = OUT_SHOW_MS + 500, RESULTS_AFTER_MS = 1600;
const ordinal = n => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'TH' : ['TH', 'ST', 'ND', 'RD'][n % 10] || 'TH'}`;

/** startBotMatch(app, createStage, { opts, newSeed }, { rivals, spectate, seed }) → { state(), stage(), stop() } */
export function startBotMatch(app, createStage, base, { rivals = 3, spectate = false, seed: fixed = '' } = {}) {
  const N = Math.max(1, Math.min(RIVALS_MAX, Math.floor(Number(rivals)) || 1));
  let S = null, sim = null, seed = '', t0 = 0, playAt = 0, adopted = false, myRes = null, outAt = 0, outShown = false, followUid = '', followPick = '', watchKey = '', results = null, card = null, timer = 0, downAt = 0, gone = false, round = 0, warm = false, names = null;
  function begin() {
    round++;
    if (S) { try { S.destroy(); } catch { /* fine */ } }
    if (card) { card.remove(); card = null; }
    seed = fixed || base.newSeed();
    sim = createSim(seed, N); names = null;
    adopted = false; myRes = null; outAt = 0; outShown = false; followUid = ''; followPick = ''; watchKey = ''; results = null; downAt = 0; warm = false; playAt = 0;
    S = createStage(app, { ...base.opts, holds: 0, match: true, go: () => Promise.resolve(null), onEnd, onWatchTap });
    S.setMatch(true);
    S.ready.then(ok => { if (ok && !gone) { warm = true; S.setMatch(true); } });
    clearInterval(timer); timer = setInterval(pump, 100); pump();
  }
  const nameList = () => names || (names = [...(spectate ? [] : [{ name: 'YOU', hex: '#ff2fa0', me: true }]), ...sim.players.map((p, k) => ({ name: p.name, hex: '#ffffff', me: false, k }))]);
  function onEnd(res) { if (!myRes) { myRes = res; outAt = performance.now(); } }
  function onWatchTap() { const next = nextFollow(S.ghostRows(), followUid); if (next) { followPick = next; followUid = next; S.watch(next); } }
  function pump() {
    if (gone || !S) return;
    if (!warm) return;
    if (!playAt) playAt = performance.now() + COUNT_MS;
    const now = performance.now(), left = playAt - now;
    const txt = left <= 0 ? '' : left > 3000 ? '' : String(Math.ceil(left / 1000));   // (at '1' the GO is the page's own timeline)
    S.count(txt, txt ? nameList() : null, left);
    if (!adopted && left <= 1500) {
      // (the stage takes the match a moment before tick 0 — its car stands on the line until the clock says GO)
      adopted = true; t0 = playAt;
      S.setGhosts(sim.players.map((p, k) => ({ uid: p.uid, name: p.name, seat: k + 1 })));
      S.adopt({ seed, rs: RULES, t0, spectate });
    }
    if (!adopted || results) return;   // (the results are up: the watch line stays put away)
    const tick = Math.floor((now - t0) / TICK_MS), nodes = sim.reveal(tick);
    for (const p of sim.players) S.feedGhost(p.uid, nodes[p.uid]);
    const rows = S.ghostRows(), others = rows.filter(r => !r.me), live = others.filter(r => !r.over);
    if (myRes && !outShown) { outShown = true; S.outCard({ kicker: myRes.cause === 'cap' ? 'TIME’S UP' : 'OUT', words: myRes.cause === 'cap' ? 'THE BELL' : endWords(myRes.cause), corners: myRes.corners, ms: OUT_SHOW_MS }); }
    const watching = spectate || (myRes && now - outAt >= WATCH_AFTER_MS);
    if (watching && others.length) {
      const f = follow(others, followPick || followUid);
      if (f && f !== followUid) { followUid = f; followPick = ''; S.watch(f); }
      const F = others.find(x => x.uid === followUid), c = F && S.watching() === F.uid && S.watchCorners() >= 0 ? S.watchCorners() : F ? F.corners : 0;
      let line = F ? (live.length ? `WATCHING ${F.name} · ${c}` : `${F.name} · ${c} CORNERS`) : '';
      if (live.length > 1 || (F && F.over)) line += '\nTAP FOR THE NEXT';
      if (line !== watchKey) { watchKey = line; S.watchLine(line); }
    }
    const allDown = (!live.length || tick > MATCH_CAP_TICKS + 60) && (spectate || !!myRes);
    if (allDown && !downAt) downAt = now;
    if (downAt && !results && now - downAt >= RESULTS_AFTER_MS) showResults();
  }
  function showResults() {
    const rows = [...sim.runs.map(B => ({ uid: B.uid, name: B.name, corners: B.result.corners, tick: B.result.cornerTick, cause: B.result.cause })),
      ...(spectate || !myRes ? [] : [{ uid: 'me', name: 'YOU', corners: myRes.corners, tick: myRes.cornerTick, cause: myRes.cause, me: true }])];
    const ranked = standings(rows.map(r => ({ uid: r.uid, corners: r.corners, tick: r.tick })));
    const by = Object.fromEntries(rows.map(r => [r.uid, r]));
    results = ranked.map(x => ({ ...by[x.uid], rank: x.rank }));
    S.watchLine(''); watchKey = ''; S.hudOff(true);
    const mine = results.find(r => r.me);
    const head = spectate ? 'YOU WATCHED' : mine ? (mine.rank === 1 ? 'YOU WON' : `YOU FINISHED ${ordinal(mine.rank)}`) : 'THE MATCH';
    const again = h('button.final-bar.sw-bm-again', { type: 'button', onclick: () => { if (!gone) begin(); } }, h('span.final-bar-t', 'REMATCH'));
    card = h('div.sw-bm', { role: 'dialog', 'aria-label': 'The match' },
      h('div.sw-bm-k', 'THE MATCH · NOTHING COUNTS'),
      h('div.sw-bm-h', head),
      h('ol.sw-bm-list', ...results.map(r => h(`li${r.me ? '.is-me' : ''}${r.rank === 1 ? '.is-first' : ''}`,
        h('span.sw-bm-n', ordinal(r.rank)), h('span.sw-bm-name', r.name), h('b.sw-bm-v', `${r.corners}`), h('small.sw-bm-w', r.cause === 'cap' ? 'TIME’S UP' : 'CORNERS')))),
      h('div.sw-bm-foot', again));
    app.append(card);
  }
  begin();
  return {
    state: () => ({ round, seed, n: N, spectate, adopted, results, follow: followUid, watching: S ? S.watching() : '', line: watchKey, my: myRes ? { corners: myRes.corners, cause: myRes.cause } : null, rows: S ? S.ghostRows().map(r => ({ uid: r.uid, name: r.name, corners: r.corners, over: r.over, me: !!r.me })) : [], stage: S ? S.matchState() : null, truth: sim ? sim.runs.map(B => ({ uid: B.uid, corners: B.result.corners, end: B.result.end, cause: B.result.cause, log: B.log })) : [], seedNow: seed, t0 }),
    stage: () => S,
    stop() { gone = true; clearInterval(timer); if (S) S.destroy(); },
  };
}
