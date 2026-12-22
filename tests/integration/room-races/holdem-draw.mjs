// HOLD'EM — END GAME (the host, a TOURNAMENT) with equal chips: who does the end screen crown? REAL match.js → wire → logic.js#directorStep → final.js
import { REPO } from '../kit/room-rig/boot.mjs';
const M = await import(REPO + 'js/games/holdem/match.js'), L = await import(REPO + 'js/games/holdem/logic.js'), W = await import(REPO + 'js/games/holdem/wire.js');
const { nightPoints } = await import(REPO + 'js/core/night.js'); const { finalScene } = await import(REPO + 'js/games/holdem/final.js');
let bad = 0;
for (const n of [2, 3, 8]) {
  const ids = ['ANN', 'BOB', 'CAT', 'DAN', 'EVE', 'FAY', 'GUS', 'HAL'].slice(0, n);
  let r = M.createMatch({ id: 'm1', mode: 'tournament', players: ids, now: 1000 }); let m = r.match || r;
  try { const d = M.nextHand(m, { rng: Math.random, now: 1000 }); m = d.match || d; } catch (e) { console.log('deal', e.message); }
  const e = M.endTournament(m, 20_000); m = e.match;
  const places = m.places.map(p => `${p.id}:${p.place}`).join(' ');
  const pub = { id: 'm1', mode: 'tournament', ended: true, endAt: 20_000, rep: 'short', places: m.places, players: {}, hands: 1 };
  const game = { id: 'holdem', matchId: 'm1', phase: 'play', settings: { mode: 'tournament' }, participants: Object.fromEntries(ids.map(i => [i, true])) };
  const st = L.directorStep(game, { now: 30_000, pub }); Object.assign(game, st);
  const el = document.createElement('div'); finalScene(el, game, { uid: ids[1], players: Object.fromEntries(ids.map(i => [i, { name: i, color: 'cyan', avatar: 'ghost' }])) });
  const head = el.children.find(c => c.cl && c.cl.has('he-fs-win')), text = head ? head.textContent.replace(/\s+/g, ' ').trim() : '(none)';
  console.log(`${n} players: winner=${m.winner} places ${places} | night ${JSON.stringify(nightPoints(st.ranks, {}))} | the end screen says: "${text}"`);
  if (m.winner === null && /WINS/.test(text)) bad++;
  const p = el.children.find(c => c.cl && c.cl.has('he-fs-short')); if (p && n === 2) console.log('  the short line:', p.textContent);
}
console.log(bad ? 'FAIL — a full tie crowns the first row' : 'ok'); process.exit(bad ? 1 : 0);
