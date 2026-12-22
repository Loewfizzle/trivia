// FIVE REMATCHES IN A ROW (SCORE RUSH, three phones): a guest leaves on one podium, a new guest sits down on the next, the HOST leaves on another (the next host deals the rematch), the
// line of a phone dies on a fourth. Every match: its own id, one podium, one night record = that podium's points, everybody in the room dealt in.
import { createParty } from '../kit/room-rig/party.mjs';
import { REPO } from '../kit/room-rig/boot.mjs';
const { nightPoints } = await import(REPO + 'js/core/night.js'), { standings } = await import(REPO + 'js/games/prism/logic.js');
const P = createParty({ lat: 60 }), bad = [], ph = {}, T0 = Date.now(), say = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1).padStart(6), ...a);
for (const u of ['ann', 'bob', 'cat', 'dan']) ph[u] = await P.phone(u);
const code = (await ph.ann.do('create')).v, R = `rooms/${code}`, G = () => P.at(`${R}/game`), until = async (f, ms, what) => { for (const t = Date.now(); Date.now() - t < ms; await P.sleep(150)) if (f()) return true; bad.push(`never: ${what}`); return false; };
for (const u of ['bob', 'cat']) await ph[u].do('join', code);
let inn = ['ann', 'bob', 'cat'], host = 'ann'; const ids = [];
await P.sleep(1500); if ((await ph.ann.do('start')).v !== true) bad.push('the first start refused');
for (let k = 0; k < 6; k++) {
  if (!await until(() => G() && G().phase === 'count' && !ids.includes(G().matchId), 40_000, `match ${k + 1} dealt`)) break;
  const m = G().matchId; ids.push(m); P.put(`${R}/game/endAt`, G().playStartAt + 12_000);
  const dealt = Object.keys(G().participants).sort(); if (dealt.join() !== [...inn].sort().join()) bad.push(`match ${k + 1}: dealt [${dealt}], in the room [${inn}]`);
  if (!await until(() => G() && G().phase === 'final', 90_000, `match ${k + 1}'s podium`)) break;
  await P.sleep(4000); const g = G(), N = P.at(`${R}/night/${m}`), want = nightPoints(standings(g).map(q => ({ uid: q.uid, rank: q.rank })), {});
  say(`match ${k + 1} ${m} · in it: ${dealt} · points ${JSON.stringify(N && N.p)}`);
  if (!N || JSON.stringify(Object.entries(N.p).sort()) !== JSON.stringify(Object.entries(want).sort())) bad.push(`match ${k + 1}: the night ${JSON.stringify(N && N.p)}, the podium ${JSON.stringify(want)}`);
  if (Object.keys(P.at(`${R}/night`) || {}).length !== ids.length) bad.push(`match ${k + 1}: ${Object.keys(P.at(`${R}/night`)).length} night records for ${ids.length} matches`);
  if (k === 0) { await ph.cat.do('leave'); inn = ['ann', 'bob']; }
  if (k === 1) { await ph.dan.do('join', code); inn = ['ann', 'bob', 'dan']; await P.sleep(1500); }
  if (k === 2) { await ph.ann.do('leave'); inn = ['bob', 'dan']; await until(() => P.at(`${R}/meta/hostId`) !== 'ann', 10_000, 'the room handed on'); host = P.at(`${R}/meta/hostId`); await P.sleep(1500); }
  if (k === 3) { P.cutLine(ph[inn.find(u => u !== host)]); await P.sleep(6000); }
  if (k < 5) { const v = await ph[host].do('rematch'); if (v.v !== true) bad.push(`rematch ${k + 1}: ${JSON.stringify(v)}`); }
}
if (new Set(ids).size !== 6) bad.push(`${new Set(ids).size} matches of 6`);
if (P.refused.length) say('refused writes:', [...new Set(P.refused)].slice(0, 5).join(' · '));
console.log(bad.length ? `FAIL ${bad.join('\n     ')}` : `ok — ${ids.length} matches in a row`); await P.stop(); process.exit(bad.length ? 1 : 0);
