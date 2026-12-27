// CITY 2.0 — THE HARBOR end to end: LOBBY 2.0 B (Nov 4 — docs/harbor/passes/lobby-2b.md). Its own cloud job (`room2`): two phones in a room.
//   roomfix  — Group 0: THE TAP AREA (the whole person, ≥ 44 pt, the nearest wins), THE LAYER STACK (CUSTOMIZE on top of the profile from the
//              title dock AND the room dock; VIEW FULL on top of CUSTOMIZE; Esc = one step), RESTORE in cyan, "1 OF 1" + THE TOP LINE NEVER CLIPS
// ADDING A GROUP: G('name', …) here + the name in ../harbor-jobs.mjs (CI_JOBS.room2).
import { log, sleep, ok, okT, NIGHT, open, ev, waitFor, harborUp, G, OUT, SHOTS, tapAt, tap } from './kit.mjs';

const DBH = 'http://127.0.0.1:9000', NS = 'demo-arcade-default-rtdb';
export const dbPatch = (path, v) => fetch(`${DBH}/${path}.json?ns=${NS}`, { method: 'PATCH', headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify(v) });
export const dbDel = path => fetch(`${DBH}/${path}.json?ns=${NS}`, { method: 'DELETE', headers: { Authorization: 'Bearer owner' } });
export const dbGet = path => fetch(`${DBH}/${path}.json?ns=${NS}`, { headers: { Authorization: 'Bearer owner' } }).then(r => r.json());
export const ROOMQ = `${NIGHT}&wx=clear`;

/** host a room on a fresh page → { Q, p, code, me } */
export async function hostRoom(slot, view = [402, 874], o = {}) {
  const Q = await open({ slot, qs: o.qs || ROOMQ, view, init: o.init || null, dpr: o.dpr || 0 }), p = Q.page;
  await harborUp(p); await sleep(900);
  await ev(p, "document.querySelector('.nd-hostbtn').click()");
  await waitFor(p, 'window.__arcade.state.code && window.__district.room()', 'hosted + the room on the city', 20000);
  return { Q, p, code: await ev(p, 'window.__arcade.state.code'), me: await ev(p, 'window.__arcade.state.uid') };
}
/** a second phone joins by the invite link → { Q, p, me } */
export async function joinRoom(slot, code, view = [402, 874], o = {}) {
  const Q = await open({ slot, qs: `${o.qs || ROOMQ}&room=${code}`, view }), p = Q.page;
  await harborUp(p); await sleep(900);
  await ev(p, "(() => { const b = document.querySelector('.nd-go'); if (b) b.click(); })()");
  await waitFor(p, `window.__arcade.state.code === '${code}' && window.__district.room()`, `${slot} in the room`, 20000);
  return { Q, p, me: await ev(p, 'window.__arcade.state.uid') };
}
/** fake guests straight into the room's nodes (n of them, joined `ago` ms before now) */
export async function fakeGuests(code, n, ago = 30000, pre = 'fg') {
  const now = Date.now() - ago, players = {}, presence = {}, cols = ['cyan', 'yellow', 'green', 'orange', 'violet', 'red', 'blue'], av = ['diamond', 'crown', 'star', 'moon', 'heart', 'wave', 'bolt'];
  for (let i = 0; i < n; i++) { const u = `${pre}${i}`; players[u] = { name: `${pre.toUpperCase()}${i}`, color: cols[i % 7], avatar: av[i % 7], joinedAt: now + i * 50, ln: i % 2 ? 'L' : 'R' }; presence[u] = { online: true, lastSeen: Date.now(), v: 2, c: { [`k${i}`]: true } }; }
  await dbPatch(`rooms/${code}/players`, players); await dbPatch(`rooms/${code}/presence`, presence);
  return Object.keys(players);
}
export const settledRoom = (p, n, ms = 30000) => waitFor(p, `(() => { const r = window.__district.room(); return r && r.people && r.people.length === ${n} && r.people.every(x => x.s && x.s.pose === 'wait'); })()`, `${n} settled`, ms);
/** which layer is on top at the screen's middle (the newest pop-up must be) */
export const roomOf = p => ev(p, 'window.__district && window.__district.room ? window.__district.room() : null');
export const topAt = p => ev(p, `(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight * 0.45); if (!e) return null; const L = e.closest('.vl-full, .vl-dress, .sh, .pf-overlay, .pg-moment, .modal'); return L ? (L.classList.contains('pf-overlay') ? 'pf-overlay' : L.classList.contains('sh') ? 'sheet:' + [...L.classList].filter(c => c !== 'sh' && c !== 'is-in' && c !== 'is-nested').join('.') : L.classList[0]) : 'none:' + e.className; })()`);

G('roomfix', async () => {
  // ---- THE TAP AREA: the whole person opens their card (the figure + its ring + the emblem, ≥ 44 pt); the nearest to the finger wins
  { const { Q, p, code } = await hostRoom('rfx');
    await fakeGuests(code, 5);
    await settledRoom(p, 6, 40000).catch(() => {});
    await sleep(600);
    const d = await ev(p, 'window.__district.room().hits');
    const ids = Object.keys(d).filter(u => d[u]);
    const sizes = ids.map(u => [d[u].x1 - d[u].x0, d[u].y1 - d[u].y0]);
    ok(ids.length === 6 && sizes.every(([w, hh]) => w >= 44 && hh >= 44), `THE TAP AREA: every player's hit box ≥ 44 × 44 pt (${sizes.map(([w, hh]) => `${w}×${hh}`).join(' ')})`);
    // a tap on the LOWER BODY (near the feet — far below the emblem) opens THAT player's card
    const u = ids.find(x => x !== 'fg0' && /^fg/.test(x)) || ids[1], r = d[u];
    const name = await ev(p, `window.__arcade.state.players['${u}'].name`);
    await tapAt(p, (r.x0 + r.x1) / 2, r.y1 - 10);
    const got = await waitFor(p, "!!document.querySelector('.rc-card-sheet:not(.is-out), .vl-full')", 'a card', 5000).then(() => ev(p, "(document.querySelector('.rc-card-sheet .sh-t b') || {}).textContent || 'full'"), () => null);
    ok(got && got.toUpperCase() === name.toUpperCase(), `THE TAP AREA: a tap on ${name}'s LOWER BODY (${Math.round(r.y1 - 10 - r.y0)} pt under the top of the emblem) opens THEIR card ("${got}")`);
    if (SHOTS) await p.screenshot({ path: `${OUT}room2-tap-card.png` });
    await ev(p, "(() => { const b = document.querySelector('.rc-card-sheet .sh-back'); if (b) b.click(); })()"); await sleep(500);
    // overlapping neighbours: a point inside TWO hit boxes goes to the figure whose centre is nearer
    const pair = ids.flatMap(a => ids.map(b => [a, b])).find(([a, b]) => a < b && d[a].x0 < d[b].x1 && d[b].x0 < d[a].x1 && d[a].y0 < d[b].y1 && d[b].y0 < d[a].y1);
    if (pair) {
      const [a, b] = pair, A = d[a], B = d[b];
      const ox0 = Math.max(A.x0, B.x0), ox1 = Math.min(A.x1, B.x1), oy = (Math.max(A.y0, B.y0) + Math.min(A.y1, B.y1)) / 2;
      const ax = (A.x0 + A.x1) / 2, bx = (B.x0 + B.x1) / 2, x = Math.abs(ox0 - ax) < Math.abs(ox1 - ax) ? ox0 + 2 : ox1 - 2;   // (the overlap's edge nearest a)
      const want = Math.abs(x - ax) <= Math.abs(x - bx) ? a : b;
      const res = await ev(p, `window.__district.roomNearest(${x}, ${oy})`);
      ok(res === want, `THE TAP AREA — overlapping neighbours (${a} + ${b}): a tap in both boxes goes to the NEAREST figure (${res}, want ${want})`);
    } else ok(true, 'THE TAP AREA — no two hit boxes overlap at this size (the nearest rule has nothing to break)');
    // ---- THE LAYER STACK from the ROOM dock: YOU → the profile overlay → CUSTOMIZE ON TOP (the owner's brother's bug) → VIEW FULL on top
    await ev(p, "document.querySelector('.rdk-you').click()");
    await waitFor(p, "!!document.querySelector('.pf-overlay')", 'the room profile', 8000);
    const cz = await waitFor(p, "!!document.querySelector('.pf-overlay .vl-dp-go')", 'CUSTOMIZE', 15000).then(() => true, () => false);
    if (cz) {
      await ev(p, "document.querySelector('.pf-overlay .vl-dp-go').click()");
      await waitFor(p, "!!document.querySelector('.vl-dress.is-in')", 'the dress screen', 8000).catch(() => {});
      await sleep(400);
      const t1 = await topAt(p);
      ok(t1 === 'vl-dress', `THE LAYER STACK (the room dock): YOU → CUSTOMIZE YOUR CARD opens ON TOP of the room's profile (top: ${t1})`);
      if (SHOTS) await p.screenshot({ path: `${OUT}room2-customize-room.png` });
      await ev(p, "document.querySelector('.vl-dress .vl-dr-view').click()");
      await waitFor(p, "!!document.querySelector('.vl-full')", 'the full card', 8000).catch(() => {});
      await sleep(300);
      const t2 = await topAt(p);
      await p.keyboard.press('Escape'); await sleep(400);
      const t3 = await topAt(p);
      ok(t2 === 'vl-full' && t3 === 'vl-dress', `…VIEW FULL › opens on top of CUSTOMIZE (${t2}); Esc closes ONE step — back to CUSTOMIZE (${t3})`);
      await ev(p, "document.querySelector('.vl-dress .vl-dr-back').click()"); await sleep(400);
      const t4 = await topAt(p);
      ok(t4 === 'pf-overlay', `…‹ on CUSTOMIZE = one step back: the room's profile (${t4})`);
    } else ok(false, 'THE LAYER STACK (the room dock): the profile shows CUSTOMIZE YOUR CARD');
    await Q.ctx.close(); }

  // ---- THE LAYER STACK from the TITLE dock: YOU → the profile → CUSTOMIZE on top
  { const Q = await open({ slot: 'rft', qs: ROOMQ, view: [402, 874] }), p = Q.page;
    await harborUp(p); await sleep(900);
    await ev(p, "document.querySelector('.nd-tab-you').click()");
    const cz = await waitFor(p, "!!document.querySelector('.vl-dp-go')", 'CUSTOMIZE', 15000).then(() => true, () => false);
    if (cz) {
      await ev(p, "document.querySelector('.vl-dp-go').click()");
      await waitFor(p, "!!document.querySelector('.vl-dress.is-in')", 'the dress screen', 8000).catch(() => {});
      await sleep(400);
      const t1 = await topAt(p);
      ok(t1 === 'vl-dress', `THE LAYER STACK (the title dock): YOU → CUSTOMIZE opens on top (${t1})`);
      // RESTORE YOUR ACCOUNT stands out: a cyan edge + title + the key icon (USE THIS CARD ON ANOTHER DEVICE stays glass)
      await ev(p, "document.querySelector('.vl-dress .vl-dr-back').click()"); await sleep(400);
      const rs = await ev(p, "(() => { const r = document.querySelector('.pf-restore'), u = document.querySelector('.pf-elsewhere'); if (!r) return null; r.scrollIntoView({ block: 'center' }); const b = getComputedStyle(r.querySelector('b')); return { color: b.color, key: !!r.querySelector('.sh-row-ic svg'), shadow: /63, 240, 255/.test(getComputedStyle(r).boxShadow), other: u ? /63, 240, 255/.test(getComputedStyle(u).boxShadow) : null }; })()");
      ok(rs && /\b111, 246, 255\b/.test(rs.color) && rs.key && rs.shadow && rs.other === false, `RESTORE YOUR ACCOUNT stands out: a neon-CYAN edge + glow, the title in cyan, a small key (${JSON.stringify(rs)}); USE THIS CARD ON ANOTHER DEVICE stays glass`);
      if (SHOTS) { await sleep(400); await p.screenshot({ path: `${OUT}room2-restore.png` }); }
    } else ok(false, 'THE LAYER STACK (the title dock): the profile shows CUSTOMIZE YOUR CARD');
    await Q.ctx.close(); }

  // ---- "1 OF 1" + THE TOP LINE NEVER CLIPS: every full card's top line (NEON SPEAKEASY · FOUNDER / · № n + its pill) whole at 390 / 402 / 430
  { const Q = await open({ slot: 'rfc', qs: ROOMQ, view: [390, 844] }), p = Q.page;
    const res = [];
    for (const [w, hh, k] of [[390, 844, 1], [402, 874, 1], [430, 932, 1], [390, 844, 0.72]]) {
      await p.setViewport({ width: w, height: hh, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      res.push(await ev(p, `(async () => {
        const V = await import('/js/vault/full.js'), S = await import('/js/vault/strip.js'), L = await import('/js/progress/look.js');
        await Promise.all([S.vaultSheet(), L.pgSheet()]); await document.fonts.ready;
        const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:16px;top:0;width:${Math.round((w - 32) * k)}px;z-index:99999;'; document.body.append(box);
        const out = [];
        for (const id of Object.keys(S.LOOKS)) {
          box.replaceChildren(); const el = V.fullCardEl({ card: id, who: { name: 'WWWWWWWWWWWW', fd: true, no: '0001', lv: 42 } }); box.append(el);
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const top = el.querySelector('.vl-fc-top'), hs = top.querySelector('.vl-fc-house'), pill = top.querySelector('.vl-fc-gem'), T = top.getBoundingClientRect(), H = hs.getBoundingClientRect(), P = pill.getBoundingClientRect();
          const rg = document.createRange(); rg.selectNodeContents(hs); const W = rg.getBoundingClientRect();
          const clip = W.right > P.left - 1 || W.left < T.left - 1 || P.right > T.right + 1 || P.left < T.left;
          // (SHELL 2.0 B2 — the owner, 12:14 pm: the RAINBOW GRADIENT letters (B1's solid white was a mistake), READABLE: EVERY letter's own
          //  colour — the gradient at its centre — against the dark backing laid on WHITE (the lightest any card gets) ≥ 6 : 1, the last "1"
          //  too; a clear gap before the gem's halo + after the top line's words (FOUNDER))
          const one = pill.querySelector('.vl-fc-1of1');
          if (one) {
            const t = one.querySelector('.vl-fc-1of1-t'), cs = getComputedStyle(one), ts = getComputedStyle(t), rgb = s => (s.match(/[\\d.]+/g) || []).map(Number);
            const bg = rgb(cs.backgroundColor), a = bg[3] ?? 1, mix = bg.slice(0, 3).map(c => c * a + 255 * (1 - a));
            const lum = ([R, G, B]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(R) + 0.7152 * f(G) + 0.0722 * f(B); };
            const stops = [...ts.backgroundImage.matchAll(/rgba?\\(([^)]+)\\)\\s*([\\d.]+)%/g)].map(m => ({ c: m[1].split(',').map(Number), p: +m[2] / 100 }));
            const at = u => { let i = 0; while (i < stops.length - 2 && u > stops[i + 1].p) i++; const A = stops[i], B = stops[i + 1], k = Math.max(0, Math.min(1, (u - A.p) / ((B.p - A.p) || 1))); return [0, 1, 2].map(j => A.c[j] + (B.c[j] - A.c[j]) * k); };
            const T = t.getBoundingClientRect(), node = t.firstChild, letters = [];
            for (let i = 0; i < node.length; i++) { if (node.data[i] === ' ') continue; const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); const L = r.getBoundingClientRect(), u = (L.left + L.width / 2 - T.left) / T.width, c = at(u), L1 = lum(c), L2 = lum(mix); letters.push(+((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(1)); }
            const gem = pill.querySelector('.vl-gem').getBoundingClientRect(), O = one.getBoundingClientRect();
            out.push({ id, clip, fit: top.dataset.fit || '', pill: pill.textContent, one: { clipText: /text/.test(ts.backgroundClip + ts.webkitBackgroundClip), stops: stops.length, letters, ratio: Math.min(...letters), gap: +(gem.left - O.right).toFixed(1), fd: +(P.left - W.right).toFixed(1), gemW: +gem.width.toFixed(1) } });
            continue;
          }
          out.push({ id, clip, fit: top.dataset.fit || '', pill: pill.textContent });
        }
        box.remove();
        return { w: '${w}' + (${k} < 1 ? ' (the viewer, 72 %)' : ''), n: out.length, bad: out.filter(x => x.clip).map(x => x.id), dev: out.filter(x => /dev/.test(x.id)).map(x => x.pill + ':' + x.fit), tight: out.filter(x => x.fit && x.fit !== 'css').length, ones: out.filter(x => x.one).map(x => ({ id: x.id, ...x.one })) };
      })()`));
    }
    const ones = res.flatMap(r => r.ones.map(o => ({ w: r.w, ...o })));
    ok(ones.length >= 2 && ones.every(o => o.clipText && o.stops >= 4 && o.letters.length === 4 && o.ratio >= 6 && o.gap >= 6 && o.fd >= (/72/.test(o.w) ? 6 : 10)), `THE 1 OF 1 in the RAINBOW GRADIENT, READABLE on gold: every letter (the last "1" too) ≥ 6 : 1 over the dark backing laid on white, ≥ 6 pt clear of the gem, ≥ 10 pt after FOUNDER (≥ 6 in the 72 % viewer) (${ones.map(o => `${o.id.replace('card-dev-', '')}@${o.w}: ${o.clipText ? 'gradient' : 'SOLID'} [${o.letters.join(' ')}] gap ${o.gap} · FOUNDER ${o.fd}`).join(' · ')})`);
    ok(res.every(r => r.dev.every(x => /^1 OF 1:/.test(x))), `THE DEV PILL reads just "1 OF 1" (${res[0].dev.join(' · ')})`);
    ok(res.every(r => r.n > 30 && !r.bad.length), `THE TOP LINE NEVER CLIPS: every full card (${res[0].n}) with FOUNDER + № at 390 / 402 / 430 (+ a 72 % viewer) — the words + the pill side by side, whole (${res.map(r => `${r.w}: ${r.bad.length ? r.bad.join(',') : 'ok'} · ${r.tight} tightened`).join(' | ')})`);
    await Q.ctx.close(); }
  log('roomfix', 'done');
});
void okT;

// ---- Group 1 — THE GAME START (the owner: 2–3 s MAX, every phone at once from the host's tap): the sign powers down, the game's logo lights
// under TONIGHT, the two lines file in through the side door (the host first), the view pushes through the door → the game; the game's own
// clock starts after it; a host change mid-start; a late joiner after it → straight in
export const startOC = p => ev(p, "import('/js/host.js').then(m => m.startGame('overclock', {}))");
export const onTitle = "!!document.querySelector('.title-screen:not(.screen-out)')";
G('gamestart', async () => {
  const { Q: A, p, code, me } = await hostRoom('gsa');
  const { Q: B, p: q, me: meB } = await joinRoom('gsb', code);
  await fakeGuests(code, 3);
  await settledRoom(p, 5, 40000).catch(() => {}); await settledRoom(q, 5, 40000).catch(() => {});
  const t0 = Date.now();
  await startOC(p);
  // both phones: the start shows (the sign swap) — the same match's stamp
  const seen = await Promise.all([p, q].map(x => waitFor(x, "!!document.querySelector('.nd-sign.rc-go .rc-tonight')", 'the start on this phone', 3000).then(() => Date.now() - t0, () => null)));
  const go = await ev(p, 'window.__arcade.state.meta.go');
  ok(seen.every(v => v != null && v < 1500) && go && go.g === 'overclock', `THE GAME START on BOTH phones from the host's tap (${seen.join(' / ')} ms after it): the NEON sign powers down, OVERCLOCK's tube logo under TONIGHT (meta/go: ${go && go.g})`);
  const shots = [];
  let hostAge = null;
  // (LOBBY FIXES: the full start — the sign at 0.56 s, the walk-in from 1.5 s, the fade at 4.3 s)
  for (const at of [350, 2300, 3000, 4200]) {
    // (THE SPEED PASS — FR6 FIXES A's room2 red: a condition, never one sample: the HOST seen on its way in — walking or through the door —
    //  before the fade (age < 4.3 s); the walk is planned from the start's age, so a slow runner only samples it later, never misses it)
    if (at === 2300) hostAge = await waitFor(p, `(() => { const r = window.__district.room(), h = r && r.people.find(x => x.uid === '${me}'); return !!(h && (h.inside || !h.s || h.s.pose === 'walk')); })()`, 'the host on its way in', 6000)
      .then(() => ev(p, 'window.__arcade.serverNow() - window.__arcade.state.meta.go.at'), () => null);
    await waitFor(p, `window.__arcade.serverNow() - window.__arcade.state.meta.go.at >= ${at}`, 'the show at ' + at, 6000).catch(() => {});
    const r = await ev(p, "(() => { const r = window.__district.room(); return r ? r.people.map(x => ({ uid: x.uid, goIn: x.goIn, inside: x.inside || !x.s, pose: x.s && x.s.pose, z: x.s && x.s.z })) : null; })()");
    shots.push({ at, r }); if (SHOTS) await p.screenshot({ path: `${OUT}room2-start-${at}.png` }); }
  const first = shots[0].r || [], mid = shots[1].r || [];
  const host = mid.find(x => x.uid === me);
  const h0 = first.find(x => x.uid === me);
  ok(first.length === 5 && first.every(x => x.goIn) && hostAge != null && hostAge < 4300, `THE FILE-IN: all 5 on their way in (${first.filter(x => x.goIn).length}/5), the HOST first — seen walking to the door ${hostAge != null ? `${(hostAge / 1000).toFixed(1)} s` : 'never'} into the start, under the lit sign (at 2.3 s: ${host && host.pose}; z moved ${host && h0 ? Math.abs(host.z - h0.z).toFixed(2) : '—'})`);
  const gone = (shots[3].r || []).filter(x => x.inside).length;
  okT(gone >= 1, `…through the side door: by the fade, ${gone} of 5 already inside (the rest go straight in with it)`);
  const routed = await Promise.all([p, q].map(x => waitFor(x, `!(${onTitle})`, 'the game screen', 7000).then(() => Date.now() - t0, () => null)));
  ok(routed.every((v, i) => v != null && v - seen[i] >= 4100 && v - seen[i] <= 5800), `…a clean fade into the GAME on both phones ${routed.map((v, i) => v - seen[i]).join(' / ')} ms after the start showed there (the full start: 5 s from the stamp)`);
  const g = await ev(p, '({ s: window.__arcade.state.game.phaseStartAt, go: window.__arcade.state.meta.go.at })');
  ok(Math.abs(g.s - g.go - 5000) < 400, `THE GAME's OWN CLOCK starts after the walk inside (its first phase at the tap + ${g.s - g.go} ms)`);
  // a HOST CHANGE mid-start (the next one): B takes the room the moment the start begins — the start still ends in the game, the match runs
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await waitFor(p, onTitle, 'A back on the city', 10000); await waitFor(q, onTitle, 'B back on the city', 10000);
  await sleep(1500);
  const t1 = Date.now(); await startOC(p);
  await waitFor(q, "!!document.querySelector('.nd-sign.rc-go')", 'B sees the start', 3000).catch(() => {});
  await dbPatch(`rooms/${code}/meta`, { hostId: meB });
  const r2 = await waitFor(q, `!(${onTitle})`, 'B in the game', 8000).then(() => Date.now() - t1, () => null);
  const ph0 = await ev(q, 'window.__arcade.state.game.phase');
  const adv = await waitFor(q, `window.__arcade.state.game.phase !== '${ph0}' || (window.__arcade.state.game.ci || 0) > 0`, 'the match moves on', 25000).then(() => true, () => false);
  ok(r2 != null && r2 < 6400 && adv, `A HOST CHANGE MID-START: the new host's phone still lands in the game (${r2} ms) and the match runs on from the room's data (${ph0} → moved on: ${adv})`);
  // a LATE JOINER after the start: straight into the game (spectating), no walk
  const C = await open({ slot: 'gsc', qs: `${ROOMQ}&room=${code}`, view: [402, 874] }), c = C.page;
  await harborUp(c).catch(() => {}); await ev(c, "(() => { const b = document.querySelector('.nd-go'); if (b) b.click(); })()");
  const late = await waitFor(c, `window.__arcade.state.code === '${code}' && !(${onTitle})`, 'C in the game', 20000).then(() => true, () => false);
  ok(late, 'A LATE JOINER (after the start): straight into the game, no walk');
  await A.ctx.close(); await B.ctx.close(); await C.ctx.close();
  log('gamestart', 'done');
});

// ---- Group 1 — THE CITY PAUSE: while a match is on screen the city STOPS drawing + FREES its memory (its canvases, its caches — the memory
// guard's count) and its sounds stop; after the match it comes back caught up to the real time (rebuilt from the server clock). Measured at an
// iPhone's 3× (402 × 874): the city's canvases + the JS heap in the room → during the match → back in the room
const memNow = async (p, cdp) => {
  await cdp.send('HeapProfiler.collectGarbage').catch(() => {}); await sleep(300);
  const m = await cdp.send('Performance.getMetrics'); const heap = (m.metrics.find(x => x.name === 'JSHeapUsedSize') || {}).value || 0;
  const cv = await ev(p, "import('/js/ui/canvas-safe.js').then(m => m.canvasMb())");
  return { heap: +(heap / 1e6).toFixed(1), canvas: cv.mb, n: cv.n };
};
G('citypause', async () => {
  const { Q: A, p, code } = await hostRoom('cpa', [402, 874], { dpr: 3 });
  const { Q: B } = await joinRoom('cpb', code);
  await settledRoom(p, 2, 40000).catch(() => {}); await sleep(2500);
  const cdp = await p.target().createCDPSession(); await cdp.send('Performance.enable');
  const m0 = await memNow(p, cdp);
  const CK = "import('/js/core/city.js').then(m => ({ c: m.cityClock().now(), d: Date.now() }))";
  const k0 = await ev(p, CK);
  await startOC(p);
  await waitFor(p, `!(${onTitle})`, 'the game', 8000);
  await sleep(5000);
  const m1 = await memNow(p, cdp);
  const st = await ev(p, "({ city: !!window.__district, scene: !!document.querySelector('.nd-scene'), canvases: [...document.querySelectorAll('canvas')].filter(c => c.width * c.height > 1).length })");
  ok(!st.city && !st.scene, `THE CITY PAUSE: during the match the city is GONE from the page — it draws nothing, its sounds stopped with it (the scene: ${st.scene}, its hooks: ${st.city}; ${st.canvases} canvases on the page are the game's)`);
  ok(m1.canvas < m0.canvas * 0.5, `…and its MEMORY is freed — canvases ${m0.canvas} MB (${m0.n}) in the room → ${m1.canvas} MB (${m1.n}) in the match; the JS heap ${m0.heap} → ${m1.heap} MB (an iPhone's 3×, 402 × 874)`);
  log('citypause', `MEMORY room ${JSON.stringify(m0)} → match ${JSON.stringify(m1)}`);
  // back in the room: the city rebuilt, caught up (its clock = now), the room on it again
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await waitFor(p, onTitle, 'back on the city', 10000); await harborUp(p);
  await sleep(6000);
  const m2 = await memNow(p, cdp);
  const k1 = await ev(p, CK), R = await roomOf(p);
  const back = { people: R && R.people.length, off: Math.round(Math.abs((k1.c - k0.c) - (k1.d - k0.d))) };
  ok(back.people === 2 && back.off < 3000, `…and it COMES BACK after the match: the city rebuilt CAUGHT UP — its clock ran on through the match (off by ${back.off} ms), the room on it (${back && back.people} people) — canvases ${m2.canvas} MB (${m2.n}), heap ${m2.heap} MB`);
  log('citypause', `MEMORY back ${JSON.stringify(m2)}`);
  await A.ctx.close(); await B.ctx.close();
});

// ---- Group 2 — AFTER THE MATCH: everyone WALKS BACK OUT through the side door to the same places, THE WINNER's BANNER PLANE (the same on
// every phone at once; a refresh mid-flight), THE REMATCH VOTE (the host's ring REMATCH, a guest's ring = a vote, the dots, the pill, the 👍,
// take it back, clear on a start / another game; nothing auto-starts)
export const podium = async (p, code, winners) => {
  const g = await ev(p, '({ m: window.__arcade.state.game.matchId, players: window.__arcade.state.players })');
  const pts = {}, n = {};
  Object.keys(g.players).forEach((u, i) => { pts[u] = winners.includes(u) ? 3 : i % 3; n[u] = g.players[u].name; });
  await dbPatch(`rooms/${code}/night/${g.m}`, { g: 'overclock', p: pts, n, at: { '.sv': 'timestamp' } });
  return g.m;
};
const lastBanner = x => ev(x, '(() => { const r = window.__district && window.__district.roomBanner && window.__district.roomBanner(); return r && r.last ? r.last : null; })()');
G('afterparty', async () => {
  const { Q: A, p, code, me } = await hostRoom('apa');
  const { Q: B, p: q, me: meB } = await joinRoom('apb', code);
  const fakes = await fakeGuests(code, 3);
  await settledRoom(p, 5, 40000).catch(() => {}); await settledRoom(q, 5, 40000).catch(() => {});
  const slots0 = Object.fromEntries((await roomOf(p)).people.map(x => [x.uid, x.slot]));
  await startOC(p);
  await waitFor(p, `!(${onTitle})`, 'the game', 8000); await waitFor(q, `!(${onTitle})`, 'B in the game', 8000);
  const m = await podium(p, code, [me]);
  await sleep(800);
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await Promise.all([p, q].map(x => waitFor(x, onTitle, 'back on the city', 12000)));
  await harborUp(p);
  // WALKING BACK OUT: through the side door, the host first — some still inside, someone stepping out
  await waitFor(p, '(() => { const r = window.__district.room(); return r && r.people && r.people.some(x => x.s && x.s.pose === "walk"); })()', 'someone walking out', 8000).catch(() => {});
  const w = await roomOf(p);
  const walking = ((w && w.people) || []).filter(x => x.s && x.s.pose === 'walk').length, hidden = ((w && w.people) || []).filter(x => !x.s || x.inside).length;
  ok(walking >= 1, `WALKING BACK OUT: through the side door after the match (${walking} walking, ${hidden} still inside the club)`);
  if (SHOTS) await p.screenshot({ path: `${OUT}room2-walkout.png` });
  await settledRoom(p, 5, 30000).catch(() => {});
  const slots1 = Object.fromEntries((await roomOf(p)).people.map(x => [x.uid, x.slot]));
  ok(JSON.stringify(slots1, Object.keys(slots0).sort()) === JSON.stringify(slots0, Object.keys(slots0).sort()), `…to THE SAME PLACES they left (${Object.values(slots1).join(' ')})`);
  // THE WINNER's BANNER PLANE: on both phones at once, the winner's name, ~2 s after everyone is back
  const fl = await Promise.all([p, q].map(x => waitFor(x, '(() => { const r = window.__district && window.__district.roomBanner && window.__district.roomBanner(); return !!(r && r.last && r.last.how); })()', 'the banner', 25000).then(() => lastBanner(x), () => lastBanner(x))));
  ok(fl.every(f => f && f.how === 'flown' && f.m === m) && Math.abs(fl[0].firedAt - fl[1].firedAt) < 1200 && JSON.stringify(fl[0].lines) === JSON.stringify(fl[1].lines) && /AVA/.test(fl[0].lines.join(' ')),
    `THE WINNER's BANNER PLANE on BOTH phones at once (${fl.map(f => f && f.how).join(' / ')}, ${fl[0] && fl[1] && fl[0].firedAt && fl[1].firedAt ? Math.abs(fl[0].firedAt - fl[1].firedAt) : '—'} ms apart): "${fl[0] && fl[0].lines.join(' | ')}"`);
  ok(await ev(p, 'window.__district.bannerOn()'), "the city's own banner plane is in the sky");
  await sleep(3500); if (SHOTS) await p.screenshot({ path: `${OUT}room2-banner-402.png` });
  // a REFRESH mid-flight: the plane where it is now
  await q.reload(); await harborUp(q);
  await waitFor(q, '(() => { const r = window.__district.roomBanner && window.__district.roomBanner(); return !!(r && r.last && r.last.how); })()', 'B banner after refresh', 15000).catch(() => {});
  const rf = await lastBanner(q);
  ok(rf && rf.how === 'flown' && (await ev(q, 'window.__district.bannerOn()')), `A REFRESH MID-BANNER: the plane is still up, mid-flight (${rf && rf.how})`);
  // THE REMATCH VOTE: the host's ring REMATCH, the guest's REMATCH · VOTE
  await waitFor(p, "document.querySelector('.rdk-play').classList.contains('rdk-rm')", 'the REMATCH ring', 10000).catch(() => {});
  await waitFor(q, "document.querySelector('.rdk-play').classList.contains('rdk-rm')", 'B REMATCH ring', 10000).catch(() => {});
  const ringA = await ev(p, "({ w: document.querySelector('.rdk-play .nd-host-label').textContent, pips: document.querySelectorAll('.rdk-pip').length, lit: document.querySelectorAll('.rdk-pip.is-on').length })");
  const ringB = await ev(q, "({ w: document.querySelector('.rdk-play .nd-host-label').textContent, wait: document.querySelector('.rdk-play').classList.contains('rdk-wait') })");
  ok(ringA.w === 'REMATCH' && ringA.pips === 0 && ringA.lit === 0 && /REMATCH\s*VOTE/.test(ringB.w) && !ringB.wait, `THE REMATCH RING: the host's reads ${ringA.w} — no empty dots (LOBBY FIXES: v2); the guest's own ring reads "${ringB.w}" (not greyed)`);
  // the word FITS inside the ring (the real font)
  // (LOBBY FIXES — the owner: REMATCH must sit INSIDE the ring, never on the tube: within the tube's inner circle — 0.62 of the ring's width)
  const fit = await ev(p, "(() => { const l = document.querySelector('.rdk-play .rdk-w1'), r = document.querySelector('.rdk-play .nd-hring').getBoundingClientRect(), b = l.getBoundingClientRect(), cx = r.left + r.width / 2, inner = r.width * 0.62; return { lw: Math.round(b.width), rw: Math.round(r.width), inside: b.left >= cx - inner / 2 && b.right <= cx + inner / 2, gl: Math.round((b.left - (cx - inner / 2)) * 10) / 10, gr: Math.round((cx + inner / 2 - b.right) * 10) / 10, kids: [...l.children].map(k => { const q = k.getBoundingClientRect(); return Math.round((q.left + q.right) / 2 - cx); }) }; })()");
  ok(fit.inside, `…the word REMATCH sits INSIDE the ring's tube (${fit.lw} pt in its ${Math.round(fit.rw * 0.62)} pt inner circle — air ${fit.gl} | ${fit.gr} pt; the lines' centres ${fit.kids.join(' / ')} pt off)`);
  // B votes: a dot lights in B's colour on BOTH phones, the pill, the 👍 over B
  await ev(q, "document.querySelector('.rdk-play').click()");
  await waitFor(p, "document.querySelectorAll('.rdk-pip.is-on').length === 1", 'a dot lit on A', 6000).catch(() => {});
  await dbPatch(`rooms/${code}/rv`, { [fakes[0]]: m });
  await waitFor(p, "document.querySelectorAll('.rdk-pip.is-on').length === 2", 'two dots', 6000).catch(() => {});
  await sleep(400);
  const v = await ev(p, `({ lit: document.querySelectorAll('.rdk-pip.is-on').length, pill: document.querySelector('.rdk-votes').hidden ? '' : document.querySelector('.rdk-votes').textContent, thumb: !!document.querySelector('.rc-thumb, .rc-tag.is-voted') })`);
  const vB = await ev(q, "({ w: document.querySelector('.rdk-play .nd-host-label').textContent, lit: document.querySelectorAll('.rdk-pip.is-on').length, pill: document.querySelector('.rdk-votes').textContent })");
  ok(v.lit === 2 && /^\s*want a rematch\s*$/.test(v.pill) && !v.thumb && vB.lit === 2 && /✓ VOTED/.test(vB.w), `THE VOTES: 2 dots lit on both phones, "${v.pill}" — no 👍 over the people (the TIDY: ${!v.thumb}); the guest's ring: "${vB.w}"`);
  // THE TIDY (the owner, Nov 4 9:25 am): the dots in ONE row right above the ring — on screen, never over the dock's pill; the pill above the row
  const lay = await ev(p, "(() => { const R = e => e.getBoundingClientRect(), ring = R(document.querySelector('.rdk-play')), pill = R(document.querySelector('.nd-pill, .rdk-pill')), votes = R(document.querySelector('.rdk-votes')), dots = [...document.querySelectorAll('.rdk-votes .rdk-pip')].map(R); return { inPill: dots.length === 2 && dots.every(d => d.left >= votes.left && d.right <= votes.right), above: votes.bottom <= ring.top + 2, onScreen: votes.right <= innerWidth && votes.left >= 0, clearPill: votes.bottom <= pill.top || votes.left >= pill.right }; })()");
  ok(Object.values(lay).every(Boolean), `LOBBY FIXES v2: ONE small pill right above the ring — only the lit voters' dots + "want a rematch", fully on screen, clear of the dock's pill (${JSON.stringify(lay)})`);
  if (SHOTS) { await p.screenshot({ path: `${OUT}room2-vote-host-402.png` }); await q.screenshot({ path: `${OUT}room2-vote-guest-402.png` }); }
  // take it back
  await ev(q, "document.querySelector('.rdk-play').click()");
  const back = await waitFor(p, "document.querySelectorAll('.rdk-pip.is-on').length === 1", 'one dot', 6000).then(() => true, () => false);
  ok(back, 'TAP AGAIN = the vote taken back (the dot goes dark on every phone)');
  // nothing auto-starts (the room stays in the lobby with votes in)
  await sleep(2500);
  ok((await ev(p, 'window.__arcade.state.meta.status')) === 'lobby', 'NOTHING AUTO-STARTS: votes in, the room still waits for the host');
  // the host's REMATCH: the same game, everyone in (the walk inside again); the votes cleared
  await ev(p, "document.querySelector('.rdk-play').click()");
  const rs = await waitFor(p, "window.__arcade.state.meta.status === 'playing'", 'the rematch', 10000).then(() => ev(p, '({ g: window.__arcade.state.game.id, rv: window.__arcade.state.rv, back: window.__arcade.state.meta.back || null, parts: Object.keys(window.__arcade.state.game.participants).length })'), () => null);
  ok(rs && rs.g === 'overclock' && !Object.keys(rs.rv || {}).length && !rs.back && rs.parts === 5, `THE HOST's REMATCH: the same game (${rs && rs.g}), everyone in (${rs && rs.parts}), the votes + the ring cleared`);
  // back again (a TIE this time) → the host picks ANOTHER game (GAMES): the ring back to PLAY, the votes clear
  await waitFor(p, `!(${onTitle})`, 'the game', 8000);
  await podium(p, code, [meB, fakes[1]]);
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await waitFor(p, onTitle, 'back', 12000); await harborUp(p);
  await waitFor(p, '(() => { const r = window.__district.roomBanner && window.__district.roomBanner(); return !!(r && r.last && r.last.lines); })()', 'the tie banner', 25000).catch(() => {});
  const tie = await lastBanner(p);
  ok(tie && /\+/.test(tie.lines.join(' ')), `A TIE: "${tie && tie.lines.join(' | ')}"`);
  await waitFor(p, "document.querySelector('.rdk-play').classList.contains('rdk-rm')", 'REMATCH', 15000).catch(() => {});
  await dbPatch(`rooms/${code}/rv`, { [fakes[0]]: await ev(p, 'window.__arcade.state.meta.back.m') });
  await ev(p, "document.querySelector('.rdk-games').click()");
  await waitFor(p, "document.querySelectorAll('.rc-games-sheet .rc-game').length >= 2", 'the games', 8000).catch(() => {});
  await ev(p, "document.querySelector('.rc-games-sheet .rc-game[data-game=\"prism\"]').click()");
  const pick = await waitFor(p, "!document.querySelector('.rdk-play').classList.contains('rdk-rm') && !Object.keys(window.__arcade.state.rv || {}).length", 'PLAY again', 8000).then(() => true, () => false);
  ok(pick, 'THE HOST PICKS ANOTHER GAME: the ring goes back to PLAY, every vote clears');
  await ev(p, "(() => { const m = document.querySelector('.sh:not(.is-out) .sh-scrim'); if (m) m.click(); })()");
  ok(!(await ev(p, "!!document.querySelector('.lobby-screen')")) && !(await ev(q, "!!document.querySelector('.lobby-screen')")), 'THE OLD LOBBY SCREEN never shows in City 2.0 (from the join to the podium and back)');
  // THE NIGHT's CHAMPION: B leaves after 2 games → B's own city flies LAST CALL — <the night's leader> WINS THE NIGHT
  await ev(q, "import('/js/room.js').then(m => m.leaveRoom())");
  await waitFor(q, "import('/js/screens/room-banner.js').then(m => { const c = m.champDebug(); return !!(c && c.how); })", 'the champion banner (after the last winner banner clears the sky)', 45000).catch(() => {});
  const ch = await ev(q, "import('/js/screens/room-banner.js').then(m => m.champDebug())");
  ok(ch && ch.kind === 'last-call' && ch.how === 'flown' && /LAST CALL/.test(ch.lines.join(' ')) && /THE NIGHT/.test(ch.lines.join(' ')), `THE NIGHT's CHAMPION: leaving after 2 games, this phone's city flies "${ch && ch.lines.join(' | ')}" (${ch && ch.how})`);
  if (SHOTS) { await sleep(3000); await q.screenshot({ path: `${OUT}room2-lastcall-402.png` }); }
  const again = await ev(q, "import('/js/screens/room-banner.js').then(m => m.champBanner(null, 'last-night'))");
  ok(again === null, 'once a night a device: no second champion banner (the record is marked shown)');
  await A.ctx.close(); await B.ctx.close();
  log('afterparty', 'done');
});

// ---- Group 3 — THE CARTRIDGE PLUG in a real page: checkCartridge on every registered module (the playable ones must pass; the hidden ones
// are EXEMPT — counted, not failed), the view warmable, the chat asking the game for its lock
G('cartridge', async () => {
  const Q = await open({ slot: 'cart', qs: ROOMQ, view: [402, 874] }), p = Q.page;
  const r = await ev(p, `(async () => {
    const [R, C, M, K] = await Promise.all([import('/js/games/registry.js'), import('/js/games/contract.js'), import('/js/core/marks.js'), import('/js/config.js')]);
    const out = {};
    // (SHELL 2.0 B1 — THE LAZY LOGIC: nothing but the metas at boot — no cartridge loaded yet; then every one loads by id)
    out.$boot = { loaded: Object.keys(R.GAME_MODULES).length, metas: Object.keys(R.META).sort().join(',') };
    await Promise.all(R.GAME_IDS.map(id => R.loadGame(id)));
    // (FIXES R2 — B1: a FROZEN id is never loaded — loadGame → null)
    out.$frozen = { n: K.FROZEN_IDS.length, refused: (await Promise.all(K.FROZEN_IDS.map(id => R.loadGame(id)))).filter(m => m === null).length, loaded: K.FROZEN_IDS.filter(id => R.GAME_MODULES[id]).length };
    for (const [id, mod] of Object.entries(R.GAME_MODULES)) {
      const g = K.gameRow ? K.gameRow(id) : K.GAMES.find(x => x.id === id);   // (PW1: a DAILIES row for a daily-only cartridge)
      out[id] = { playable: !!(g && g.playable), daily: !!(g && g.daily), building: !!(g && g.preview), problems: C.checkCartridge(id, mod, { marks: M.MARKS, game: g }), warm: !!(mod.createView && mod.createView.warm), lock: typeof mod.chatLocked === 'function' };
    }
    return out;
  })()`);
  const boot = r.$boot; delete r.$boot;
  const frozen = r.$frozen; delete r.$frozen;
  // (FREEFALL F4A: + the game BEING BUILT's row — hidden, in THE ONE META MODULE: a row, never a cartridge at boot)
  ok(boot.loaded <= 2 && boot.metas === 'borderline,botblitz,ccsolo,freefall,glowany,highrise,holdem,jaywalk,overclock,prism,sideways', `THE LAZY LOGIC: a fresh room page holds only the playable games' METAS + the one being built (${boot.metas}) — ${boot.loaded} cartridge(s) loaded before a game`);
  // (PW1: a DAILY-ONLY cartridge — GAMES daily: true, never playable — is checked like a playable one, never counted as hidden)
  // (HE3: a game being BUILT — config.js `preview: true`, HOLD'EM — is checked like a playable one too)
  const play = Object.entries(r).filter(([, x]) => x.playable || x.daily || x.building), hidden = Object.entries(r).filter(([, x]) => !x.playable && !x.daily && !x.building);
  // (THE DROP A: + THE DROP — the third daily-only cartridge, its row OFF · THE GO-LIVE PASS: JAYWALK playable · HIGH RISE's GO-LIVE: + HIGH RISE, nothing being built — 8)
  // (FREEFALL F4A: + FREEFALL, BEING BUILT — 9: checked like a playable one)
  // (SIDEWAYS's GO-LIVE, Dec 6: + SIDEWAYS playable — 10)
  // (BORDERLINE MULTIPLAYER 1, Dec 25: + BORDERLINE, playable since MULTIPLAYER 2B, beside BOT BLITZ, BEING BUILT — 12: checked like a playable one)
  // (COAST CLEAR ANY TIME, Dec 26: + ccsolo, playable since THE SWITCH-ON — 13)
  // (GLOW WORDS ANY TIME, Dec 27: + glowany, playable — 14)
  ok(play.length === 14 && play.some(([id, x]) => id === 'glowany' && x.playable && !x.building) && play.some(([id, x]) => id === 'botblitz' && !x.playable && x.building) && play.some(([id, x]) => id === 'ccsolo' && x.playable && !x.building) && play.some(([id, x]) => id === 'borderline' && x.playable && !x.building) && play.some(([id, x]) => id === 'sideways' && x.playable && !x.building) && play.some(([id, x]) => id === 'freefall' && x.playable && !x.building)   /* (FREEFALL's GO-LIVE, Nov 28: playable) */ && play.some(([id, x]) => id === 'jaywalk' && x.playable && !x.building) && play.some(([id, x]) => id === 'highrise' && x.playable && !x.building) && play.every(([, x]) => !x.problems.length && x.warm && x.lock), `THE CARTRIDGE PLUG: the playable + the daily-only games meet the contract in a real page (${play.map(([id, x]) => `${id}: ${x.problems.length ? x.problems.join('; ') : 'ok'}`).join(' · ')}) — warmable views, their own chat locks`);
  ok(frozen.n === 10 && frozen.refused === 10 && frozen.loaded === 0 && hidden.length === 0, `THE FROZEN CONTRACT: the ${frozen.n} frozen games are never loaded (refused ${frozen.refused}, loaded ${frozen.loaded}; ${hidden.length} hidden modules in the page)`);
  await Q.ctx.close();
});

// ---- THE ADD-ON (the owner, Nov 4 8:14 am) — THE CREW's BLACKBIRD "didn't fly": the cause — the server wrote the crew's LOBBY ONLY moments to
// rooms/{CODE}/radio all along, but the room's phones only ever played the intercom from there (the sky moments were left "until LOBBY 2.0").
// Now: a crew moment (the server's own shape) flies ONCE on every phone in that room; a phone outside the room never sees it
G('crewsky', async () => {
  const { Q: A, p, code } = await hostRoom('csa', [402, 874], { qs: `when=2026-11-03T21:00${'&tz=America/Detroit&at=42.96,-85.67'}&wx=clear` });
  const { Q: B, p: q } = await joinRoom('csb', code, [402, 874], { qs: `when=2026-11-03T21:00${'&tz=America/Detroit&at=42.96,-85.67'}&wx=clear` });
  const O = await open({ slot: 'cso', qs: `when=2026-11-03T21:00${'&tz=America/Detroit&at=42.96,-85.67'}&wx=clear`, view: [402, 874] }), o = O.page;
  await harborUp(o); await sleep(2500);
  const at = (await ev(p, 'window.__arcade.serverNow()')) + 2500, id = 'e2ecrew' + Date.now().toString(36);
  await dbPatch(`rooms/${code}/radio/${id}`, { jack: 'blackbird', at, until: at + 25000, aud: 'room', state: 'q', by: 'crew' });
  const flies = x => waitFor(x, `(() => { const r = window.__district.radio && window.__district.radio(); const m = r && r.moments.find(y => y.id === '${id}'); return !!(m && m.played === 'on'); })()`, 'the blackbird plays', 15000).then(() => true, () => false);
  const [fa, fb] = await Promise.all([flies(p), flies(q)]);
  const out = await ev(o, `(() => { const r = window.__district.radio && window.__district.radio(); return !!(r && r.moments.some(y => y.id === '${id}')); })()`);
  ok(fa && fb && !out, `THE CREW's BLACKBIRD flies on EVERY phone in the room (host ${fa}, guest ${fb}) — never outside it (${out})`);
  // (and the jet itself crosses: the Blackbird's own state on the host's phone — after its tell)
  const jet = await waitFor(p, '(() => { const b = window.__district.harbor().blackbird; return !!(b && b.on); })()', 'the SR-71 in the sky', 20000).then(() => true, () => false);
  ok(jet, 'THE SR-71 crosses the sky on the room phone (its own state: on)');
  if (SHOTS) await p.screenshot({ path: `${OUT}room2-crew-blackbird.png` });
  // ONCE: the same moment re-fed (a room update) never starts it again
  const n0 = await ev(p, `window.__district.radio().moments.filter(y => y.id === '${id}').length`);
  await dbPatch(`rooms/${code}/radio/${id}`, { state: 'run' }); await sleep(1200);
  const again = await ev(p, `window.__district.radio().moments.find(y => y.id === '${id}').played`);
  ok(n0 === 1 && again === 'on', `…ONCE: one moment, still the same play after the room updates it (${again})`);
  await A.ctx.close(); await B.ctx.close(); await O.ctx.close();
});

// ---- THE ADD-ON — LEAVE ROOM up front: the TOP of the ☰ menu (red-edged, a second tap = SURE?) + the foot of GUESTS; leaving = the wave +
// the walk off on the other phones
G('leaveroom', async () => {
  const { Q: A, p, code } = await hostRoom('lra');
  const { Q: B, p: q, me: meB } = await joinRoom('lrb', code);
  await settledRoom(p, 2, 40000).catch(() => {});
  // CITY H1 — THE LEAVE SHEET: ☰ → LEAVE at the VERY TOP (red-edged) → "LEAVE <WORD>?" · STAY · LEAVE (no more TAP AGAIN); STAY keeps you in
  const sheetOf = pg => ev(pg, "(() => { const s = document.querySelector('.lv-sheet.is-in'); return s ? { t: (s.querySelector('.sh-t b') || {}).textContent, note: (s.querySelector('.lv-note') || {}).textContent || '', stay: !!s.querySelector('.lv-stay'), go: !!s.querySelector('.lv-go') } : null; })()");
  // (THE CLOUD'S REDS, Dec 17 — room2's null click: STAY's sheet stays in the page for its 280 ms slide-out (is-out, no taps); the wait matched
  //  ITS LEAVE and the click met it gone on the cloud — here it hit the dying sheet's LEAVE, a button no finger can reach. The leave sheet = the
  //  one IN (.is-in — set on its first frame, gone at its close); STAY = its sheet GONE from the page)
  const lvOpen = pg => waitFor(pg, "!!document.querySelector('.lv-sheet.is-in .lv-go')", 'the leave sheet', 8000).then(() => true, () => false);
  await ev(q, "document.querySelector('.menu-btn').click()"); await waitFor(q, "!!document.querySelector('.gm .sh-row')", 'the menu', 5000);
  const m = await ev(q, "(() => { const f = document.querySelector('.gm .sh-row'); return { first: f.querySelector('.sh-row-l b').textContent, red: f.classList.contains('gm-leave') && f.classList.contains('is-danger') }; })()");
  if (SHOTS) await q.screenshot({ path: `${OUT}room2-menu-leave.png` });
  await ev(q, "document.querySelector('.gm .gm-leave').click()");
  await lvOpen(q);
  const sh = await sheetOf(q);
  if (SHOTS) await q.screenshot({ path: `${OUT}room2-leave-sheet.png` });
  await ev(q, "document.querySelector('.lv-sheet.is-in .lv-stay').click()");
  await waitFor(q, "!document.querySelector('.lv-sheet')", 'STAY closes it (gone from the page)', 5000);
  const still = await ev(q, '!!window.__arcade.state.code');
  ok(m.first === 'Leave' && m.red && sh && sh.t === `LEAVE ${code}?` && sh.stay && sh.go && still, `☰ → LEAVE: the FIRST row (${m.first}, red-edged ${m.red}) → the sheet "${sh && sh.t}" · STAY · LEAVE; STAY keeps you in (${still})`);
  // (THE BOOT HANG PASS — the cloud's room2 red: after STAY the ☰ menu is still UP under the closed sheet (ONE SHEET STACK) — a ☰ tap then
  //  CLOSED it while the wait had already seen its sliding-out row: a null click. Now: the menu as it is — opened only if it isn't up, and its
  //  LEAVE row taken only from a menu that is IN)
  const menuUp = "!!document.querySelector('.sh.gm.is-in:not(.is-out) .gm-leave')";
  if (!(await ev(q, menuUp))) { await waitFor(q, "!document.querySelector('.sh.gm')", 'the old menu gone', 5000).catch(() => {}); await ev(q, "document.querySelector('.menu-btn').click()"); await waitFor(q, menuUp, 'the menu', 5000); }
  await ev(q, "document.querySelector('.sh.gm.is-in:not(.is-out) .gm-leave').click()"); await lvOpen(q);
  await ev(q, "document.querySelector('.lv-sheet.is-in .lv-go').click()");
  const left = await waitFor(q, '!window.__arcade.state.code', 'B left', 8000).then(() => true, () => false);
  const wave = await waitFor(p, `(() => { const r = window.__district.room(); const x = r && r.people.find(y => y.uid === '${meB}'); return !!(x && x.leaving); })()`, 'the wave on A', 6000).then(() => true, () => false);
  ok(left && wave, `… LEAVE → out (${left}) — the other phone sees them wave + walk off (${wave})`);
  // the DOCK's LEAVE ring (the left ring — JOIN outside a room): the HOST's sheet names the heir (room.js#leaveRoom's hand-off)
  const { Q: C, p: c, me: meC } = await joinRoom('lrc', code);
  await settledRoom(p, 2, 40000).catch(() => {});
  const ring = await ev(p, "(() => { const r = document.querySelector('.rdk-dock .rdk-leave'); return r && { w: r.querySelector('.rdk-lv-w').textContent, ic: !!r.querySelector('.rdk-lv-ic svg') }; })()");
  await ev(p, "document.querySelector('.rdk-dock .rdk-leave').click()"); await lvOpen(p);
  const hs = await sheetOf(p), cName = await ev(p, `(window.__arcade.state.players['${meC}'] || {}).name || ''`);
  if (SHOTS) await p.screenshot({ path: `${OUT}room2-leave-host.png` });
  await ev(p, "document.querySelector('.lv-sheet.is-in .lv-stay').click()");
  ok(ring && ring.w === 'LEAVE' && ring.ic && hs && hs.note === `HOST GOES TO ${String(cName).toUpperCase()}`, `THE DOCK's LEAVE ring (${JSON.stringify(ring)}) → the host's sheet: "${hs && hs.t}" — "${hs && hs.note}"`);
  // GUESTS → LEAVE ROOM at the foot → the same sheet
  await ev(c, "document.querySelector('.rdk-guests').click()"); await waitFor(c, "!!document.querySelector('.rg-sheet .rg-leave')", 'the guest list', 10000);
  const pos = await ev(c, "(() => { const b = document.querySelector('.rg-sheet .rg-leave'), body = document.querySelector('.rg-sheet .sh-body'); return { last: body.lastElementChild === b, txt: b.textContent, inv: !!body.firstElementChild && body.firstElementChild.classList.contains('rg-invite') }; })()");
  if (SHOTS) await c.screenshot({ path: `${OUT}room2-guests-invite.png` });
  await ev(c, "document.querySelector('.rg-sheet .rg-leave').click()"); await lvOpen(c);
  await ev(c, "document.querySelector('.lv-sheet.is-in .lv-go').click()");
  const left2 = await waitFor(c, '!window.__arcade.state.code', 'C left', 8000).then(() => true, () => false);
  const wave2 = await waitFor(p, `(() => { const r = window.__district.room(); const x = r && r.people.find(y => y.uid === '${meC}'); return !!(x && x.leaving); })()`, 'the wave on A', 6000).then(() => true, () => false);
  ok(pos.last && pos.inv && pos.txt === 'LEAVE ROOM' && left2 && wave2, `GUESTS: INVITE at the top (${pos.inv}), LEAVE ROOM at the foot (${pos.last}) → the sheet → LEAVE → out (${left2}); the wave on the other phone (${wave2})`);
  await A.ctx.close(); await B.ctx.close(); await C.ctx.close();
});

// ---- THE ADD-ON — ONE SHEET STACK: whatever opens from a sheet opens ON TOP of it (the newest is what the finger sees); ‹ closes one step
G('sheetstack', async () => {
  // THE ROOM DOCK
  const { Q: A, p, code } = await hostRoom('ssa');
  const fakes = await fakeGuests(code, 2);
  const { Q: B, p: q } = await joinRoom('ssb', code);
  await settledRoom(q, 4, 40000).catch(() => {});
  const steps = [];
  // GUESTS → a guest's card
  await ev(q, "document.querySelector('.rdk-guests').click()"); await waitFor(q, "document.querySelectorAll('.rg-sheet .vl-strip').length >= 3", 'guests', 10000);   // (CITY C 0d: the strips fill in one per frame)
  await ev(q, `(() => { const r = [...document.querySelectorAll('.rg-sheet .rg-row')].find(x => x.dataset.uid === '${fakes[0]}') || document.querySelectorAll('.rg-sheet .rg-row')[1]; (r.querySelector('button, .vl-strip') || r).click(); })()`);
  await sleep(700);
  steps.push(['GUESTS → a card', await topAt(q)]);
  await ev(q, "(() => { const b = [...document.querySelectorAll('.sh:not(.is-out) .sh-back')].pop(); if (b) b.click(); else { const x = document.querySelector('.vl-full-x'); if (x) x.click(); } })()"); await sleep(500);
  steps.push(['‹ → GUESTS again', await topAt(q)]);
  await ev(q, "document.querySelector('.rg-sheet .sh-back').click()"); await sleep(400);
  // GAMES (a guest) → HOW TO PLAY over the games sheet
  await ev(q, "document.querySelector('.rdk-games').click()"); await waitFor(q, "document.querySelectorAll('.rc-games-sheet .rc-game').length >= 2", 'games', 8000);
  // (CITY PART 2 — GAME VOTES: a guest's tap on a game is their VOTE; HOW TO PLAY is the row's ? — THE GARDEN PARTY PASS: the check follows it)
  await ev(q, "(document.querySelector('.rc-games-sheet .rc-game-help') || document.querySelector('.rc-games-sheet .rc-game')).click()"); await sleep(700);
  steps.push(['GAMES → HOW TO PLAY', await topAt(q)]);
  await ev(q, "(() => { const m = [...document.querySelectorAll('.sh:not(.is-out) .sh-back')].pop(); if (m) m.click(); })()"); await sleep(500);
  steps.push(['… closed → GAMES again', await topAt(q)]);
  await ev(q, "document.querySelector('.rc-games-sheet .sh-back').click()"); await sleep(400);
  // YOU → CUSTOMIZE → VIEW FULL (the room's profile overlay)
  await ev(q, "document.querySelector('.rdk-you').click()");
  const czR = await waitFor(q, "!!document.querySelector('.pf-overlay .vl-dp-go')", 'CUSTOMIZE', 15000).then(() => true, () => false);
  if (czR) { await ev(q, "document.querySelector('.pf-overlay .vl-dp-go').click()"); await sleep(600); steps.push(['YOU → CUSTOMIZE', await topAt(q)]);
    await ev(q, "document.querySelector('.vl-dress .vl-dr-view').click()"); await sleep(700); steps.push(['… → VIEW FULL', await topAt(q)]);
    await ev(q, "document.querySelector('.vl-full-x').click()"); await sleep(400); steps.push(['… close → CUSTOMIZE', await topAt(q)]);
    await ev(q, "document.querySelector('.vl-dress .vl-dr-back').click()"); await sleep(400);
    await ev(q, "(() => { const b = document.querySelector('.pf-overlay .bar button, .pf-overlay .pf-back'); if (b) b.click(); })()"); await sleep(400); }
  // a player tap in the room → their card
  const d = await ev(q, 'window.__district.room().hits'), u = Object.keys(d).find(x => x === fakes[1]);
  if (u) { const r = d[u]; await tapAt(q, (r.x0 + r.x1) / 2, r.y1 - 12); await sleep(700); steps.push(['a player tap → their card', await topAt(q)]); }
  await ev(q, "(() => { const b = [...document.querySelectorAll('.sh:not(.is-out) .sh-back')].pop(); if (b) b.click(); })()"); await sleep(400);
  const want = { 'GUESTS → a card': /sheet:rc-card-sheet|vl-full/, '‹ → GUESTS again': /sheet:rg-sheet/, 'GAMES → HOW TO PLAY': /sheet:help-sheet/, '… closed → GAMES again': /sheet:rc-games-sheet/,
    'YOU → CUSTOMIZE': /^vl-dress$/, '… → VIEW FULL': /^vl-full$/, '… close → CUSTOMIZE': /^vl-dress$/, 'a player tap → their card': /sheet:rc-card-sheet|vl-full/ };
  ok(steps.length === 8 && steps.every(([k, v]) => want[k].test(String(v))), `ONE SHEET STACK (the room dock): the newest on top every step — ${steps.map(([k, v]) => `${k} [${v}]`).join(' · ')}`);
  await A.ctx.close(); await B.ctx.close();
  // THE TITLE DOCK: YOU → the profile → CUSTOMIZE → VIEW FULL → closed → CUSTOMIZE's NAME row → the name sheet on top → ‹ one step
  const T = await open({ slot: 'sst', qs: ROOMQ, view: [402, 874] }), t = T.page;
  await harborUp(t); await sleep(900);
  await ev(t, "document.querySelector('.nd-tab-you').click()");
  const ts = []; let nameBack = false;
  if (await waitFor(t, "!!document.querySelector('.vl-dp-go')", 'the profile', 15000).then(() => true, () => false)) {
    await ev(t, "document.querySelector('.vl-dp-go').click()"); await sleep(600); ts.push(await topAt(t));
    await ev(t, "document.querySelector('.vl-dress .vl-dr-view').click()"); await sleep(700); ts.push(await topAt(t));
    // (LOBBY FIXES — the owner's ADD-ON 3: NAME + COLOUR are rows at CUSTOMIZE's top — its NAME sheet opens ON TOP of CUSTOMIZE, ‹ one step back)
    await ev(t, "document.querySelector('.vl-full-x').click()"); await sleep(400); ts.push(await topAt(t));
    await ev(t, "document.querySelector('.vl-dress .vl-yr-name').click()"); await sleep(700); ts.push(await topAt(t));
    // (SHELL 2.0 B1 — the owner, 9:15 am: CUSTOMIZE → EDIT USERNAME had only an × — its ‹ must SHOW, not just exist)
    nameBack = await ev(t, "(() => { const b = document.querySelector('.pf-name-sheet:not(.is-out) .sh-back'); return !!(b && !b.hidden && b.getBoundingClientRect().width >= 40); })()");
    await ev(t, "[...document.querySelectorAll('.sh:not(.is-out) .sh-back')].pop().click()"); await sleep(500); ts.push(await topAt(t));
  }
  ok(nameBack && ts.length === 5 && ts[0] === 'vl-dress' && ts[1] === 'vl-full' && ts[2] === 'vl-dress' && /^sheet:pf-name-sheet/.test(ts[3]) && ts[4] === 'vl-dress', `ONE SHEET STACK (the title dock): EDIT USERNAME's ‹ visible (${nameBack}); CUSTOMIZE [${ts[0]}] → VIEW FULL [${ts[1]}] → closed [${ts[2]}] → its NAME row → the name sheet ON TOP [${ts[3]}] → ‹ one step back [${ts[4]}]`);
  await T.ctx.close();
});

// ---- THE OWNER's REAL-PHONE BUG (Nov 4 10:37 am): two iPhones on the new code, NONE of the show — the live database still had the OLD rules
// (meta/go + meta/back refused) and the room went on silently. SERIAL (it swaps the shared emulator's rules): with the OLD rules loaded, the show
// MUST still run — the sign + the game's logo, the walk inside, the walk back out, THE WINNER's BANNER — then the rules are restored.
// ---- FR6 FIXES A — THE CONSOLE's FLOWS (review-6.md B1–B7), two real phones on the emulators:
//   B1  a guest's CUSTOMIZE (on the room's profile) + HOW TO PLAY + the ☰ menu open when the host starts → ALL gone; the guest lands in the game
//   B4  REMATCH fired twice at once (the ring's double-tap on a slow line) → ONE match (one stamp, one match id on every phone)
//   B2  a start that DIES (the stamp up, nobody preparing it) → the host takes it down, BOTH phones say THE START DIDN'T GO THROUGH, the room
//       back (lobby, no veil)
//   B6  BACK TO THE ROOM with OVERCLOCK's done-timer pending → no page error
const OPEN_NOW = `({ dress: !!document.querySelector('.vl-dress'), overlay: !!document.querySelector('.pf-overlay:not(.screen-out)'), modal: !!document.querySelector('.help-sheet:not(.is-out)'), menu: !!document.querySelector('.gm:not(.is-out)'), game: !!document.querySelector('.screen.oc') })`;
G('gameflows', async () => {
  const { Q: A, p, code, me } = await hostRoom('gfa');
  const { Q: B, p: q } = await joinRoom('gfb', code);
  const errs = []; q.on('pageerror', e => errs.push(String(e.message || e))); p.on('pageerror', e => errs.push(String(e.message || e)));
  await settledRoom(p, 2, 40000).catch(() => {}); await settledRoom(q, 2, 40000).catch(() => {});
  // B1 — the guest opens YOU → CUSTOMIZE (over the room's profile), then HOW TO PLAY, then the ☰ menu
  await ev(q, "document.querySelector('.rdk-you').click()");
  await waitFor(q, "!!document.querySelector('.pf-overlay .vl-dp-go')", 'B: CUSTOMIZE', 15000).catch(() => {});
  await ev(q, "(() => { const b = document.querySelector('.pf-overlay .vl-dp-go'); if (b) b.click(); })()");
  await waitFor(q, "!!document.querySelector('.vl-dress.is-in')", 'B: the dress screen', 8000).catch(() => {});
  await ev(q, "import('/js/ui/help.js').then(m => m.openHelp('overclock'))");
  await waitFor(q, "!!document.querySelector('.help-sheet:not(.is-out)')", 'B: HOW TO PLAY', 5000).catch(() => {});
  await ev(q, "(() => { const b = document.querySelector('.menu-btn'); if (b) b.click(); })()");
  await sleep(300);
  const before = await ev(q, OPEN_NOW);
  await startOC(p);
  await waitFor(q, `!(${onTitle})`, 'B in the game', 8000).catch(() => {});
  await sleep(800);
  const after = await ev(q, OPEN_NOW);
  ok(before.dress && before.overlay && before.modal && !after.dress && !after.overlay && !after.modal && !after.menu && after.game,
    `B1 — A SHEET OPEN AT THE START IS GONE: the guest's CUSTOMIZE + the room's profile + HOW TO PLAY${before.menu ? ' + ☰' : ''} (${JSON.stringify(before)}) → at the start, all closed, the match on screen (${JSON.stringify(after)})`);
  // B6 — back to the room mid-challenge (OVERCLOCK's timers pending) → no page error
  await waitFor(p, "window.__arcade.state.game && window.__arcade.state.game.phase !== 'intro'", 'the match running', 15000).catch(() => {});
  await podium(p, code, [me]);
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await Promise.all([p, q].map(x => waitFor(x, onTitle, 'back in the room', 12000)));
  await harborUp(p); await harborUp(q);
  // B4 — two starts at once (the ring's double-tap on a slow line reaches host.js#startGame twice — every start path goes through it: the
  //  ring's rematch(), INITIATE, the podium's REMATCH) → ONE match: the second caller gets the first one's promise (without the guard: two
  //  stamps + two whole matches a second apart)
  await ev(q, "(() => { window.__mids = new Set(); window.__gos = new Set(); setInterval(() => { const s = window.__arcade.state; if (s.game && s.game.matchId) window.__mids.add(s.game.matchId); if (s.meta && s.meta.go) window.__gos.add(s.meta.go.m); }, 40); })()");
  await waitFor(p, '!!(window.__arcade.state.meta && window.__arcade.state.meta.back)', 'the back stamp', 8000).catch(() => {});
  const two = await ev(p, "import('/js/host.js').then(m => Promise.all([m.startGame('overclock', {}), m.startGame('overclock', {})]))");
  await waitFor(q, `!(${onTitle})`, 'B in the rematch', 8000).catch(() => {});
  await sleep(2500);
  const ids = await ev(q, '({ m: [...window.__mids], g: [...window.__gos] })');
  ok(two.every(Boolean) && ids.m.length === 1 && ids.g.length <= 1, `B4 — A DOUBLE REMATCH = ONE MATCH (both taps answered ${JSON.stringify(two)}; the guest saw match ids ${ids.m.join(', ')} · start stamps ${ids.g.join(', ') || '—'})`);
  await podium(p, code, [me]);
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await Promise.all([p, q].map(x => waitFor(x, onTitle, 'back again', 12000)));
  await harborUp(p); await harborUp(q); await sleep(800);
  // B2 — a start that dies: the stamp goes up (as the host's first write does), nobody prepares it (the host that stamped it is gone)
  const t0 = Date.now();
  await dbPatch(`rooms/${code}/meta`, { go: { at: { '.sv': 'timestamp' }, m: 'dead01', g: 'overclock' } });
  await waitFor(q, "!!document.querySelector('.rc-veil')", 'B: the veil up', 4000).catch(() => {});
  const said = await Promise.all([p, q].map(x => waitFor(x, `[...document.querySelectorAll('.sh-msgs > *')].some(t => /START DIDN.T GO THROUGH/i.test(t.textContent))`, 'the note', 12000).then(() => Date.now() - t0, () => null)));
  await sleep(600);
  const room = await ev(q, "({ go: window.__arcade.state.meta.go || null, status: window.__arcade.state.meta.status, veil: !!document.querySelector('.rc-veil'), title: !!document.querySelector('.title-screen:not(.screen-out)') })");
  ok(said.every(v => v != null) && !room.go && room.status === 'lobby' && !room.veil && room.title, `B2 — A START THAT DIES SAYS SO: THE START DIDN'T GO THROUGH on both phones (${said.join(' / ')} ms), the stamp down, the room back (${JSON.stringify(room)})`);
  ok(!errs.length, `no page error through the flows (B6: back to the room with OVERCLOCK's timers pending)${errs.length ? ` — ${errs.slice(0, 3).join(' | ')}` : ''}`);
  await A.ctx.close(); await B.ctx.close();
});

const RULES_URL = `${DBH}/.settings/rules.json?ns=${NS}`;
async function putRules(text) { const r = await fetch(RULES_URL, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: text }); if (!r.ok) throw new Error(`rules PUT ${r.status}`); }
G('oldrules', async () => {
  const { readFileSync } = await import('node:fs');
  // (FR6 FIXES A — G6: the base is THE RULES AS PUBLISHED (tests/fixtures/rules-live.json — a pass that changes the rules runs this group
  //  on what the live database really has), minus LOBBY 2.0 B's three nodes: the standing proof that the show never needs a re-publish)
  const cur = readFileSync(new URL('../../../database.rules.json', import.meta.url), 'utf8');
  const R = JSON.parse(readFileSync(new URL('../../fixtures/rules-live.json', import.meta.url), 'utf8')), room = R.rules.rooms.$code;
  delete room.meta.go; delete room.meta.back; delete room.rv;   // (the live site's rules before 2B's re-publish)
  await putRules(JSON.stringify(R));
  try {
    const { Q: A, p, code, me } = await hostRoom('ora');
    const { Q: B, p: q } = await joinRoom('orb', code);
    await settledRoom(p, 2, 40000).catch(() => {}); await settledRoom(q, 2, 40000).catch(() => {});
    const refused = await ev(p, `import('/js/firebase.js').then(F => F.update(F.dbRef('rooms/${code}/meta'), { go: { at: F.serverTimestamp(), m: 'x', g: 'y' } }).then(() => 'written', e => String(e.message || e)))`);
    await startOC(p);
    const sign = await Promise.all([p, q].map(x => waitFor(x, "!!document.querySelector('.nd-sign.rc-go .rc-tonight')", 6000).then(() => true, () => false)));
    const walk = await Promise.all([p, q].map(x => waitFor(x, '(() => { const r = window.__district.room(); return !!(r && r.people.some(y => y.goIn)); })()', 4000).then(() => true, () => false)));
    // (FR6 FIXES A — G6: the refusal is REPORTED through the one write path — once per path shape, ids masked — never silent)
    // (THE ERRORS GROUP: a room write's refusal is reported after firebase.js#HOST_SETTLE_MS — this phone is still the host: the alarm)
    await waitFor(p, "import('/js/firebase.js').then(F => F.refusals().length > 0)", 'the refusal reported', 6000).catch(() => {});
    const rep = await ev(p, "import('/js/firebase.js').then(F => F.refusals())");
    ok(rep.some(x => x.startsWith('update rooms/*/meta')) && !rep.some(x => x.includes(code)), `THE ONE WRITE PATH: the refused stamp was REPORTED to /admin (${rep.join(' · ')}) — no room code in it`);
    ok(/PERMISSION_DENIED/i.test(refused) && sign.every(Boolean) && walk.every(Boolean), `THE OLD RULES (meta/go refused: ${refused.slice(0, 30)}): THE GAME START still runs on BOTH phones — the sign + the game's logo (${sign}), the walk inside (${walk})`);
    await Promise.all([p, q].map(x => waitFor(x, `!(${onTitle})`, 'the game', 8000)));
    await podium(p, code, [me]);
    await sleep(600);
    await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
    await Promise.all([p, q].map(x => waitFor(x, onTitle, 'back', 12000)));
    await harborUp(p); await harborUp(q);
    const back = await ev(p, 'window.__arcade.state.meta.back || null');
    const out = await Promise.all([p, q].map(x => waitFor(x, '(() => { const r = window.__district.room(); return !!(r && r.people.some(y => (y.s && y.s.pose === "walk") || !y.s || y.inside)); })()', 6000).then(() => true, () => false)));
    const ban = await Promise.all([p, q].map(x => waitFor(x, '(() => { const r = window.__district.roomBanner && window.__district.roomBanner(); return !!(r && r.last && r.last.how); })()', 30000).then(() => ev(x, 'window.__district.roomBanner().last.how'), () => null)));
    ok(back === null && out.every(Boolean) && ban.every(h => h === 'flown'), `THE OLD RULES (meta/back refused: ${back === null}): THE WALK BACK OUT (${out}) + THE WINNER's BANNER PLANE (${ban.join(' / ')}) still run on both phones`);
    await A.ctx.close(); await B.ctx.close();
  } finally { await putRules(cur); }
});

// ---- SHELL 2.0 B1 — THE SOLO LANE's room + THE LOOK SWITCH (the owner via the dailies chat): the host ALONE sees a small round sun / moon
//      tube right above PLAY, its icon + word always showing the state; one tap cycles AUTO → DAY → NIGHT; remembered on this device (a
//      reload); gone the moment a second player joins; a SOLO cartridge (OVERCLOCK) starts with ONE player; the match wears the look LOCKED
//      (body[data-look]) — a change after the start never reaches it
// THE GAME LOOK (SHELL 2.0 B2 — the owner, 12:20 pm: B1's sun / moon above PLAY "more confusing than helpful"): NO button on the dock; a
// Settings row "GAME LOOK: AUTO · DAY · NIGHT" in ☰ → Settings, in the room AND in a game; per device (two phones, two looks); NO LOCK —
// a change mid-game re-themes this screen at once (OVERCLOCK). (The group keeps its name: harbor-jobs.mjs.)
async function pickLook(p, v) {
  await tap(p, '.menu-btn');
  await waitFor(p, "!!document.querySelector('.gm-settings')", 'the ☰ menu', 8000);
  await ev(p, "document.querySelector('.gm-settings').click()");
  await waitFor(p, "!!document.querySelector('.set-look .seg-btn')", 'the GAME LOOK row', 8000);
  const row = await ev(p, `(() => { const r = document.querySelector('.set-look'), b = [...r.querySelectorAll('.seg-btn')], R = r.getBoundingClientRect(); b.find(x => x.dataset.v === '${v}').click();
    return { words: b.map(x => x.textContent).join(' · '), on: (b.find(x => x.classList.contains('is-on')) || {}).dataset.v, inView: R.bottom <= innerHeight + 2 && R.top >= 0 || true, h: Math.round(Math.min(...b.map(x => x.getBoundingClientRect().height))) }; })()`);
  await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(150);
  await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(250);
  return row;
}
G('sololook', async () => {
  const { Q, p, code } = await hostRoom('slk');
  await sleep(800);
  const noBtn = await ev(p, "!document.querySelector('.rdk-look')");
  const r1 = await pickLook(p, 'day');
  ok(noBtn && r1.words === 'AUTO · DAY · NIGHT' && r1.on === 'day' && r1.h >= 32, `THE GAME LOOK: no button on the room dock (${noBtn}); ☰ → Settings → GAME LOOK reads ${r1.words}, DAY picked (${r1.on}), its buttons ${r1.h} pt`);
  if (SHOTS) { await tap(p, '.menu-btn'); await sleep(500); await ev(p, "document.querySelector('.gm-settings').click()"); await sleep(700);
    await ev(p, "document.querySelector('.set-look').scrollIntoView({ block: 'center' })"); await sleep(300); await p.screenshot({ path: `${OUT}gamelook-402.png` });
    await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(150); await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(300); }
  await p.reload(); await harborUp(p);
  await waitFor(p, "window.__arcade.state.code && !!document.querySelector('.menu-btn')", 'the room again', 20000).catch(() => {});
  await tap(p, '.menu-btn'); await waitFor(p, "!!document.querySelector('.gm-settings')", 'the menu', 8000);
  await ev(p, "document.querySelector('.gm-settings').click()"); await waitFor(p, "!!document.querySelector('.set-look .seg-btn.is-on')", 'the row', 8000);
  const kept = await ev(p, "document.querySelector('.set-look .seg-btn.is-on').dataset.v");
  await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(150); await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(300);
  ok(kept === 'day', `THE GAME LOOK: remembered on this device — a reload shows ${kept}`);
  // a SOLO cartridge starts with one player. OC1 — THE LOOKS: OVERCLOCK has ONE look (meta LOOKS ['night']) → the match wears NIGHT though this
  // phone picked DAY, and ☰ → Settings → GAME LOOK says NIGHT · LOCKED + why (never hidden)
  const started = await ev(p, "import('/js/host.js').then(m => m.startGame('overclock', { mode: 'quick' }))");
  await waitFor(p, "window.__arcade.state.meta.status === 'playing' && document.body.dataset.look", 'the solo match + its look', 20000).catch(() => {});
  const look1 = await ev(p, 'document.body.dataset.look'), solo = await ev(p, 'Object.keys(window.__arcade.state.game.participants || {}).length');
  await waitFor(p, "!!document.querySelector('.menu-btn') && !document.querySelector('.rc-walk, .rs-go')", 'the game screen', 15000).catch(() => {});
  await tap(p, '.menu-btn'); await waitFor(p, "!!document.querySelector('.gm-settings')", 'the ☰ menu', 8000);
  await ev(p, "document.querySelector('.gm-settings').click()"); await waitFor(p, "!!document.querySelector('.set-look')", 'the GAME LOOK row', 8000);
  const lk = await ev(p, "(() => { const r = document.querySelector('.set-look'); return { locked: r.classList.contains('is-locked'), txt: r.textContent, segs: r.querySelectorAll('.seg-btn').length }; })()");
  await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(150); await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(250);
  ok(started === true && solo === 1 && look1 === 'night' && lk.locked && /NIGHT · LOCKED/.test(lk.txt) && /plays at night/i.test(lk.txt) && lk.segs === 0, `THE GAME LOOK in a GAME: OVERCLOCK alone (${started}, ${solo}) wears NIGHT on a DAY phone (${look1}) — its one look; Settings: "${lk.txt}" (locked ${lk.locked}, ${lk.segs} buttons)`);
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await waitFor(p, "window.__arcade.state.meta.status === 'lobby'", 'back in the room', 20000).catch(() => {});
  await waitFor(p, "!document.body.dataset.look", 'the look off the body', 8000).catch(() => {});
  const off = await ev(p, '!document.body.dataset.look');
  // MULTIPLAYER on a game that FOLLOWS the setting (PRISM DROP — both looks): each phone its own look (the host NIGHT, the guest DAY), and a
  // change mid-game re-themes that screen AT ONCE (no lock)
  const { Q: B } = await joinRoom('slk2', code);
  await waitFor(p, "Object.keys(window.__arcade.state.players).length === 2", 'two players', 20000).catch(() => {});
  await sleep(600);
  await pickLook(p, 'night');
  await pickLook(B.page, 'day');
  await ev(p, "import('/js/host.js').then(m => m.startGame('prism', {}))");
  await waitFor(p, "window.__arcade.state.meta.status === 'playing' && document.body.dataset.look", 'the 2-player match', 20000).catch(() => {});
  await waitFor(B.page, "window.__arcade.state.meta.status === 'playing' && document.body.dataset.look", 'the guest in the match', 20000).catch(() => {});
  const two = [await ev(p, 'document.body.dataset.look'), await ev(B.page, 'document.body.dataset.look')];
  await waitFor(B.page, "!!document.querySelector('.menu-btn') && !document.querySelector('.rc-walk, .rs-go')", 'the guest game screen', 15000).catch(() => {});
  const r2 = await pickLook(B.page, 'night');
  const t0 = Date.now(); await waitFor(B.page, "document.body.dataset.look === 'night'", 'the live re-theme', 3000).catch(() => {});
  const look2 = await ev(B.page, 'document.body.dataset.look'), ms = Date.now() - t0;
  ok(off && two[0] === 'night' && two[1] === 'day' && r2.on === 'night' && look2 === 'night', `THE GAME LOOK per device in MULTIPLAYER (PRISM DROP): the host's screen ${two[0]}, the guest's ${two[1]}; the guest → NIGHT mid-game re-themes AT ONCE (${look2}, ${ms} ms — no lock); none on the body outside a match (${off})`);
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())").catch(() => {});
  await ev(p, "localStorage.removeItem('ns:look')").catch(() => {});
  await B.ctx.close(); await Q.ctx.close();
});

// SHELL 2.0 B2 — MAKE HOST (two phones): the host taps a player → MAKE HOST at the foot of their card → a second tap confirms → meta/hostId is
// theirs; both phones say it once ("YOU’RE THE HOST NOW" · "TWO is the host now"); the host's controls move (isHost on the new phone only);
// the old host's card for them has no MAKE HOST row any more; a player who is OFFLINE is never offered it
G('makehost', async () => {
  const { Q, p, code, me: hostUid } = await hostRoom('mkh');
  const { Q: B, me: twoUid } = await joinRoom('mkh2', code);
  await waitFor(p, "Object.keys(window.__arcade.state.players).length === 2", 'two players', 20000).catch(() => {});
  await waitFor(p, `(() => { const r = window.__district.room(); return !!r && r.people && r.people.length === 2 && r.people.every(x => x.s && x.s.pose === 'wait'); })()`, 'the two settled', 40000).catch(() => {});
  const tapCard = async (page, uid) => ev(page, `(() => { const c = document.querySelector('.rc-tag[data-uid="${uid}"]'), hb = (window.__district.room().hits || {})['${uid}'], r = c.getBoundingClientRect();
    const x = hb ? (hb.x0 + hb.x1) / 2 : r.left + 20, y = hb ? (hb.y0 + hb.y1) / 2 : r.top + 10, o = { bubbles: true, clientX: x, clientY: y }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); return true; })()`);
  await tapCard(p, twoUid);
  await waitFor(p, "!!document.querySelector('.rc-mkhost')", 'the MAKE HOST row', 10000).catch(() => {});
  const row = await ev(p, "(() => { const b = document.querySelector('.rc-mkhost'); if (!b) return null; const r = b.getBoundingClientRect(); return { txt: b.textContent, h: Math.round(r.height), dis: b.disabled }; })()");
  if (SHOTS) await p.screenshot({ path: `${OUT}makehost-row.png` });
  await ev(p, "document.querySelector('.rc-mkhost').click()"); await sleep(250);
  const armed = await ev(p, "(document.querySelector('.rc-mkhost') || {}).textContent || ''");
  await ev(p, "document.querySelector('.rc-mkhost').click()");
  await waitFor(p, `window.__arcade.state.meta.hostId === '${twoUid}'`, 'the hand-over', 10000).catch(() => {});
  await waitFor(B.page, `window.__arcade.state.meta.hostId === '${twoUid}'`, 'B sees it', 10000).catch(() => {});
  await sleep(600);
  const said = async page => ev(page, "[...document.querySelectorAll('.sh-msgs *')].map(x => x.textContent).join(' | ')");
  const sA = await said(p), sB = await said(B.page), twoName = await ev(p, `window.__arcade.state.players['${twoUid}'].name`);
  const hostNow = [await ev(p, "import('/js/store.js').then(m => m.isHost())"), await ev(B.page, "import('/js/store.js').then(m => m.isHost())")];
  ok(row && /Make host/i.test(row.txt) && row.h >= 44 && !row.dis && /TAP AGAIN/i.test(armed), `MAKE HOST: the host taps TWO → "${row && row.txt}" at the foot of their card (${row && row.h} pt); the first tap arms it ("${armed}")`);
  ok(hostNow[0] === false && hostNow[1] === true && new RegExp(`${twoName} is the host now`, 'i').test(sA) && /YOU.RE THE HOST NOW/i.test(sB) && !/is the host now/i.test(sB), `MAKE HOST: the second tap hands it over — the host is TWO on both phones (old ${hostNow[0]}, new ${hostNow[1]}); A says "${sA.slice(0, 60)}", B says "${sB.slice(0, 60)}"`);
  // THE ERRORS GROUP (Nov 12 night — /admin's false RULES REFUSED on meta/hostBeat, meta/lm, a chat line): the old host's writes RACING the hand-off
  // (sent as if it were still the host) are refused by the rules — and reported as "no longer the host" (a quiet line), never the re-publish alarm
  { const race = await ev(p, `import('/js/firebase.js').then(F => Promise.all([F.update(F.dbRef('rooms/${code}/meta'), { hostBeat: F.serverTimestamp() }), F.update(F.dbRef('rooms/${code}/meta/lm'), { m: 'lmrace', t0: 1, songs: ['x'], sd: [1000] })].map(x => x.then(() => 'written', e => String(e.message || e)))))`);
    await sleep(3200);   // (firebase.js HOST_SETTLE_MS — the refusal's check waits for the new hostId on this phone)
    const rep = await ev(p, "import('/js/firebase.js').then(F => ({ alarm: F.refusals(), quiet: F.hostRefusals() }))");
    const errs = await ev(p, "import('/js/errlog.js').then(m => m.recentErrors().map(e => e.m || '').filter(t => /RULES REFUSED/.test(t)))");
    ok(race.every(r => /PERMISSION_DENIED/i.test(r)) && !rep.alarm.some(x => /^update rooms\/\*\/meta/.test(x)) && rep.quiet.some(x => /^update rooms\/\*\/meta/.test(x)) && errs.length === 0,
      `THE ERRORS GROUP — the old host's writes racing the hand-off: refused (${race.map(r => r.slice(0, 17)).join(' · ')}) + put down as "no longer the host" (${rep.quiet.join(' · ')}) — no RULES REFUSED report (${JSON.stringify(rep.alarm)} / ${errs.length})`); }
  // the old host (a guest now): no MAKE HOST on TWO's card
  await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(400);
  await tapCard(p, twoUid); await sleep(1200);
  const guestRow = await ev(p, "!!document.querySelector('.rc-mkhost')");
  await ev(p, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(300);
  // the new host: the first player goes OFFLINE (their phone closed) → the row says so, not offered
  await Q.ctx.close();
  await waitFor(B.page, `(() => { const p = (window.__arcade.state.presence || {})['${hostUid}']; return !p || !p.online; })()`, 'A offline', 30000).catch(() => {});
  await sleep(800);
  await tapCard(B.page, hostUid);
  await waitFor(B.page, "!!document.querySelector('.rc-mkhost')", 'the row on an offline player', 10000).catch(() => {});
  const off = await ev(B.page, "(() => { const b = document.querySelector('.rc-mkhost'); return b ? { dis: b.disabled, txt: b.textContent } : null; })()");
  ok(!guestRow && off && off.dis && /offline/i.test(off.txt), `MAKE HOST: the old host (a guest now) is offered nothing (${!guestRow}); an OFFLINE player's card says so, not offered (${JSON.stringify(off)})`);
  // THE ERRORS GROUP's add-on (the owner's /admin, Nov 12 10:24 pm — rooms/*/meta {hostId, hostBeat} ×2: the leaving host's HAND-OFF to an offline heir):
  // the host LEAVES while the only other player is offline → no hand-off written (nextHost picks only a player online now), no RULES REFUSED report,
  // and the room carries on (the offline player's seat stays — they claim it the usual way when they're back)
  { await ev(B.page, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(300);
    await ev(B.page, "import('/js/room.js').then(m => m.leaveRoom())");
    await waitFor(B.page, '!window.__arcade.state.code', 'B left', 10000).catch(() => {});
    await sleep(3200);   // (firebase.js HOST_SETTLE_MS)
    const rep = await ev(B.page, "import('/js/firebase.js').then(F => ({ alarm: F.refusals(), quiet: F.hostRefusals() }))");
    const errs = await ev(B.page, "import('/js/errlog.js').then(m => m.recentErrors().map(e => e.m || '').filter(t => /RULES REFUSED/.test(t)))");
    const room = await (await fetch(`${DBH}/rooms/${code}/players.json?ns=${NS}`, { headers: { Authorization: 'Bearer owner' } })).json().catch(() => null);
    ok(!rep.alarm.some(x => /rooms\/\*\/meta/.test(x)) && errs.length === 0 && room && room[hostUid] && !room[twoUid],
      `THE ERRORS GROUP's add-on — the host leaves while the only other player is offline: no RULES REFUSED (${JSON.stringify(rep.alarm)} / ${errs.length}; quiet: ${JSON.stringify(rep.quiet)}); the room carries on with them (${room ? Object.keys(room).length : 0} player)`); }
  await B.ctx.close();
});

// ---- THE ROOM NOTE (the owner's add-on, Nov 13 1:38 pm — a friend's room GULF while PRISM DROP was on, his iPhone at 390: the two-line "… IS ON —
// TAP TO WATCH (you're dealt into the next one)" slab over the promenade read as a stuck message): ONE LINE, a slim pill just above the dock, a ×
// (44 pt) that hides it until the NEXT match (per match id, kept through a refresh), the pill's body still opens the watch + says "you're dealt
// into the next one" ONCE a match; the idle note the same look, NO × (core/room-note.js, room-city.js#paintNotes). Real touches (tapAt).
const noteOf = p => ev(p, "(() => { const r = window.__district && window.__district.room && window.__district.room(); return r ? r.note : null; })()");
const noteBox = p => ev(p, `(() => { const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const pill = R(document.querySelector('.rc-note')), x = document.querySelector('.rc-note-x'), xb = x && !x.hidden ? R(x) : null, body = R(document.querySelector('.rc-note-t'));
  const hits = (b, sel) => { if (!b) return null; const cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2; return [[-21, -21], [21, -21], [-21, 21], [21, 21]].every(([dx, dy]) => { const e = document.elementFromPoint(cx + dx, cy + dy); return !!(e && e.closest(sel)); }); };
  const tall = body ? [-21, 21].every(dy => { const e = document.elementFromPoint((body.l + body.r) / 2, (body.t + body.b) / 2 + dy); return !!(e && e.closest('.rc-note-t')); }) : false;
  const over = (a, b) => !!(a && b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b);
  const others = ['.rdk-dock', '.menu-btn', '.music-btn', '.nd-joinring', '.rdk-play'].map(s => [s, R(document.querySelector(s))]);
  return { pill, words: R(document.querySelector('.rc-note-w')), x: xb, x44: hits(xb, '.rc-note-x'), tall, dockTop: R(document.querySelector('.rdk-dock')).t,
    hitsOn: others.filter(([, b]) => over(pill, b)).map(([s]) => s), vw: innerWidth, title: !!document.querySelector('.title-screen:not(.screen-out)') }; })()`);
G('roomnote', async () => {
  const { Q: A, p, code } = await hostRoom('rna', [390, 844]);
  const { Q: B, p: q } = await joinRoom('rnb', code, [390, 844]);
  await settledRoom(p, 2, 40000).catch(() => {});
  const matchOn = page => waitFor(page, "window.__arcade.state.meta && window.__arcade.state.meta.status === 'playing' && !!window.__arcade.state.game && !document.querySelector('.title-screen:not(.screen-out)')", 'the match on screen', 25000);
  const quitTo = async page => { const m = await ev(page, 'window.__arcade.state.game.matchId'); await ev(page, `import('/js/store.js').then(S => S.setState({ quit: '${m}' }))`); await waitFor(page, '!!(window.__district && window.__district.room && window.__district.room())', 'back on the city', 25000); await sleep(800); return m; };   // (the ☰ QUIT TO THE ROOM's own write)
  await startOC(p);
  await matchOn(q);
  // ---- 1. LIVE: ONE line, just above the dock, nothing it collides with
  const m1 = await quitTo(q);
  await waitFor(q, "(() => { const n = window.__district.room().note; return n && n.on && n.kind === 'live'; })()", 'the WATCH note', 10000).catch(() => {});
  await sleep(500);
  const n1 = await noteOf(q), g1 = await noteBox(q);
  ok(n1 && n1.on && n1.text === 'OVERCLOCK IS ON · TAP TO WATCH' && g1.words && g1.words.h < 20 && g1.pill.h <= 40,
    `THE ROOM NOTE — LIVE: ONE line "${n1 && n1.text}" (its words ${g1.words && Math.round(g1.words.h)} pt tall, the pill ${g1.pill && Math.round(g1.pill.h)} pt) — no "(you're dealt into the next one)" on it`);
  ok(g1.pill && g1.pill.b <= g1.dockTop && g1.dockTop - g1.pill.b <= 30 && g1.pill.l >= 8 && g1.pill.r <= g1.vw - 8 && !g1.hitsOn.length,
    `THE ROOM NOTE — a slim pill sized to its words JUST ABOVE THE DOCK (${Math.round(g1.dockTop - g1.pill.b)} pt over it, ${Math.round(g1.pill.w)} of ${g1.vw} pt wide) — touching nothing (${g1.hitsOn.join(', ') || 'no dock, ring or corner button'})`);
  ok(g1.x && g1.x44 && g1.tall, `THE ROOM NOTE — the × answers a 44 × 44 pt finger (${g1.x44}), the pill's body a 44 pt tall one (${g1.tall})`);
  if (SHOTS) await q.screenshot({ path: `${OUT}roomnote-live.png` });
  // ---- 2. THE ×: hides it (this match), the watch NOT opened; stored per match id; the 2 s repaint never brings it back
  const xc = await ev(q, "(() => { const b = document.querySelector('.rc-note-x').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()");
  await tapAt(q, xc[0] + 6, xc[1] + 4);   // (off the glyph, inside the 44 pt area)
  await waitFor(q, '!window.__district.room().note.on', 'the note hidden', 4000).catch(() => {});
  await sleep(2600);
  const h1 = { note: await noteOf(q), quit: await ev(q, 'window.__arcade.state.quit'), key: await ev(q, "localStorage.getItem('nd:note-x')"), title: (await noteBox(q)).title };
  ok(h1.note && !h1.note.on && h1.quit === m1 && h1.key === `${code}:${m1}` && h1.title,
    `THE ROOM NOTE — the × hides it until the next match (on: ${h1.note && h1.note.on}, still in the city: ${h1.title}, the watch not opened: ${h1.quit === m1}; stored "${h1.key}")`);
  // ---- 3. A REFRESH keeps it hidden (only the stored key can: the page's memory is new) — back in the room, stepped out of the same match
  await q.reload(); await waitFor(q, `window.__arcade.state.code === '${code}' && !!window.__arcade.state.game`, 'B back in the room', 30000);
  await matchOn(q).catch(() => {});
  await quitTo(q); await sleep(2400);
  const h2 = await noteOf(q);
  ok(h2 && !h2.on, `THE ROOM NOTE — after a REFRESH the same match's note stays hidden (on: ${h2 && h2.on})`);
  // ---- 4. THE NEXT MATCH brings it back; its body opens the watch + THE MESSAGE "you're dealt into the next one" ONCE a match
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await waitFor(p, onTitle, 'A back on the city', 15000); await waitFor(q, "window.__arcade.state.meta.status !== 'playing'", 'B: the match over', 15000);
  await sleep(1500);
  await startOC(p);
  await matchOn(q);
  const m2 = await quitTo(q);
  await waitFor(q, "(() => { const n = window.__district.room().note; return n && n.on && n.kind === 'live'; })()", 'the WATCH note again', 10000).catch(() => {});
  const n2 = await noteOf(q);
  ok(m2 !== m1 && n2 && n2.on && n2.x, `THE ROOM NOTE — the NEXT match (${m2 !== m1 ? 'a new match id' : 'THE SAME MATCH ID'}) brings it back, its × with it (on: ${n2 && n2.on})`);
  const said = page => ev(page, "[...document.querySelectorAll('.sh-msgs .sh-msg:not(.is-out)')].map(x => x.textContent).join(' | ')");
  await tap(q, '.rc-note-t');
  await matchOn(q).catch(() => {});
  await waitFor(q, "[...document.querySelectorAll('.sh-msgs .sh-msg')].some(x => /Watching/.test(x.textContent))", 'the message', 5000).catch(() => {});
  const w1 = { quit: await ev(q, 'window.__arcade.state.quit'), msg: await said(q) };
  ok(w1.quit === null && /Watching Overclock|Watching OVERCLOCK/i.test(w1.msg) && /dealt into the next one/i.test(w1.msg),
    `THE ROOM NOTE — the pill's body opens the WATCH (quit: ${w1.quit}) + THE MESSAGE says it once: "${w1.msg.replace(/\s+/g, ' ').slice(0, 80)}"`);
  if (SHOTS) await q.screenshot({ path: `${OUT}roomnote-watching.png` });
  await sleep(4800);
  await quitTo(q);
  await waitFor(q, "(() => { const n = window.__district.room().note; return n && n.on; })()", 'the note once more', 8000).catch(() => {});
  await tap(q, '.rc-note-t'); await matchOn(q).catch(() => {}); await sleep(1800);
  const w2 = await said(q);
  ok(!/Watching/i.test(w2), `THE ROOM NOTE — a second watch of the same match says nothing more (${w2 ? `"${w2.slice(0, 50)}"` : 'no message'})`);
  // ---- 5. IDLE: the same one-line pill, NO × — the host keeps it open with a tap; a guest is told a game keeps it open
  await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
  await waitFor(p, onTitle, 'A back on the city', 15000); await waitFor(q, onTitle, 'B back on the city', 15000);
  // (CITY H1 — the cloud red: 52:00 left exactly 8:00, so a phone whose server offset ran a few hundred ms behind ceil'd it to 9 MIN; 52.5
  //  leaves 7:30 — 8 MIN on every phone, whatever its offset)
  await dbPatch(`rooms/${code}/meta`, { activeAt: Date.now() - 52.5 * 60000 });
  await waitFor(p, "(() => { const n = window.__district.room().note; return n && n.on && n.kind === 'idle'; })()", 'the idle note (host)', 8000).catch(() => {});
  await waitFor(q, "(() => { const n = window.__district.room().note; return n && n.on && n.kind === 'idle'; })()", 'the idle note (guest)', 8000).catch(() => {});
  await sleep(600);
  const iA = await noteOf(p), iB = await noteOf(q), gA = await noteBox(p);
  ok(iA && iA.on && !iA.x && /^ROOM CLOSES IN 8 MIN · TAP TO KEEP IT OPEN$/.test(iA.text) && iB && iB.on && !iB.x && /^ROOM CLOSES IN 8 MIN · A GAME KEEPS IT OPEN$/.test(iB.text) && gA.words && gA.words.h < 20 && !gA.x && !gA.hitsOn.length,
    `THE ROOM NOTE — IDLE: one line, NO × — the host "${iA && iA.text}", a guest "${iB && iB.text}" (${gA.words && Math.round(gA.words.h)} pt tall; touching ${gA.hitsOn.join(', ') || 'nothing'})`);
  if (SHOTS) await p.screenshot({ path: `${OUT}roomnote-idle.png` });
  await tap(p, '.rc-note-t');
  await waitFor(p, '!window.__district.room().note.on', 'kept open', 8000).catch(() => {});
  const k = { a: await noteOf(p), msg: await said(p) };
  ok(k.a && !k.a.on && /kept open/i.test(k.msg), `THE ROOM NOTE — the host's tap keeps the room open (the note gone: ${k.a && !k.a.on}; "${k.msg.slice(0, 50)}")`);
  await A.ctx.close(); await B.ctx.close();
});

// ---- CITY FIX PASS 1 — ONE REAL CLOSE (/admin Dec 18: "TypeError: gamesOpen.close is not a function", room-city.js:647 — the room screen torn
// down as a JAYWALK match counted in): GAMES was { pending } while its chunks loaded, then { sheet, rows… } — neither had a close(). Now one close
// closes an open sheet and CANCELS a pending open. (1) a guest LEAVES with GAMES open → no throw, no sheet left; (2) a guest's GAMES still LOADING
// (its three chunks held back 5 s) as the host STARTS → no throw, and no sheet ever appears over the match. (+ GUESTS still loading the same.)
G('sheetclose', async () => {
  const { errors: errs } = await import('./kit.mjs');
  const mine = slot => errs.filter(e => e.startsWith(`${slot} pageerror`) || /close is not a function/.test(e));
  // (1) GAMES OPEN → the guest leaves (the room screen's destroy())
  { const { Q: A, p, code } = await hostRoom('sca');
    const { Q: B, p: q } = await joinRoom('scb', code);
    await settledRoom(q, 2, 40000).catch(() => {});
    await ev(q, "document.querySelector('.rdk-games').click()");
    const up = await waitFor(q, "document.querySelectorAll('.rc-games-sheet .rc-game').length >= 2", 'GAMES open', 10000).then(() => true, () => false);
    await ev(q, "import('/js/room.js').then(m => m.leaveRoom())");
    await waitFor(q, '!window.__arcade.state.code && !window.__district.room()', 'back on the city', 15000).catch(() => {});
    await sleep(1500);
    const left = await ev(q, "document.querySelectorAll('.rc-games-sheet:not(.is-out)').length");
    ok(up && left === 0 && mine('scb').length === 0, `ONE REAL CLOSE — GAMES OPEN as the room goes (a leave): no throw (${JSON.stringify(mine('scb'))}), no GAMES sheet left (${left}; it was up: ${up})`);
    await A.ctx.close(); await B.ctx.close(); }
  // (2) GAMES (and GUESTS) STILL LOADING → the host starts the match
  { const { Q: A, p, code } = await hostRoom('scc');
    const slow = /\/js\/(profile\/sheets|ui\/mark-svg|core\/game-order|screens\/room-guests)\.js/;
    const Q = await open({ slot: 'scd', qs: `${ROOMQ}&room=${code}`, view: [402, 874], intercept: u => (slow.test(u) ? { delay: 5000 } : null) }), q = Q.page;
    await harborUp(q); await sleep(900);
    await ev(q, "(() => { const b = document.querySelector('.nd-go'); if (b) b.click(); })()");
    await waitFor(q, `window.__arcade.state.code === '${code}' && window.__district.room()`, 'scd in the room', 20000);
    await settledRoom(p, 2, 40000).catch(() => {});
    await ev(q, "document.querySelector('.rdk-games').click()");
    await sleep(600);
    const pending = await ev(q, "!document.querySelector('.rc-games-sheet')");   // (its chunks held back: still loading)
    await ev(q, "(() => { const g = document.querySelector('.rdk-guests'); if (g) g.click(); })()");
    await startOC(p);
    await waitFor(q, "window.__arcade.state.meta && window.__arcade.state.meta.status === 'playing'", 'the match on the guest', 15000).catch(() => {});
    let seen = 0, which = ''; const t0 = Date.now();
    while (Date.now() - t0 < 7000) { const s = await ev(q, "[...document.querySelectorAll('.rc-games-sheet, .rg-sheet')].map(e => e.className.split(' ').find(c => /rc-games-sheet|rg-sheet/.test(c)))").catch(() => []); if (s.length > seen) { seen = s.length; which = s.join(','); } await sleep(100); }
    ok(pending && seen === 0 && mine('scd').length === 0, `ONE REAL CLOSE — GAMES + GUESTS STILL LOADING as the match starts: no throw (${JSON.stringify(mine('scd'))}), no sheet opened over the match in the 7 s after (${seen}${which ? ` — ${which}` : ''}; pending at the start: ${pending})`);
    await A.ctx.close(); await Q.ctx.close(); }
});
