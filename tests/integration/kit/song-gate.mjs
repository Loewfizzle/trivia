// THE SONG GATE (BORDERLINE PINCH AND DRAG's cloud red, Dec 26) — QUICK START's hand-over, with a line that obeys the test instead of the machine's speed: the REAL
// player (audio/synced-songs.js) in the page, its song handed over by a gate: `first` seconds of it at 140 KB/s, the rest only when the gate opens.
//   · opened with a long piece in hand → the whole song takes over on one sample (a swap: never two voices at the end, never a silence)
//   · opened once the piece ran DRY → the player's other rule (synced-songs.js#swap "too late for this part"): the voice starts again from the whole song, at the room
//     clock's place, with no swap counted. On a slow line both happen; which one is the line's doing, so e2e-prism.mjs asks each of them here.
/** → { dry, swaps0, swaps, restarts, failures, silent (looks without a voice after the first), most (voices at once), end (the piece's), off (s: the voice's place − the room's) } */
export const songGate = (page, { id, first, dry }) => page.evaluate(async ({ id, first, dry }) => {
  const { createSyncedSongs, speakerLead } = await import('/js/audio/synced-songs.js'), { serverNow } = await import('/js/firebase.js'), { getContext } = await import('/js/audio/engine.js'), { ctxAtServer } = await import('/js/games/pulse/clock.js');
  const url = `/audio/music/${id}.mp3?gate=${dry ? 'dry' : 'full'}`, real = window.fetch, bytes = new Uint8Array(await (await real(url)).arrayBuffer()), cut = Math.min(bytes.length, Math.round(first * 14_000) + 4096), nap = ms => new Promise(r => setTimeout(r, ms));
  let open; const gate = new Promise(r => { open = r; });
  window.fetch = (u, o) => (String(u).includes(url) ? nap(300).then(() => new Response(new ReadableStream({ async start(c) { for (let n = 0; n < cut; n += 28_000) { c.enqueue(bytes.slice(n, Math.min(cut, n + 28_000))); await nap(200); } await gate; c.enqueue(bytes.slice(cut)); c.close(); } }), { headers: { 'content-length': String(bytes.length) } })) : real(u, o));   // (an answer after 300 ms, then 140 KB/s: slow enough for the player to cut pieces, its length told as a server does)
  const out = { dry, silent: 0, most: 0 }, p = createSyncedSongs({ urlFor: () => url, quick: true, label: 'gate', connect: ctx => { const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination); return g; } });
  try {
    const game = { matchId: `gate-${dry}`, songs: [id], songStartAt: serverNow() + 300, sd: [133_000] }; p.setGame(game);
    const look = () => { p.tick(); return p.debug(); }, until = async (f, ms) => { for (const t = performance.now(); performance.now() - t < ms;) { const d = look(); if (f(d)) return d; await nap(20); } return null; };
    let d = await until(x => x.slots.length && x.parts.length, 20_000); if (!d) return { ...out, why: 'never sounded' };
    out.end = Number(d.parts[0].split('@')[1]);
    if (dry) { d = await until(x => !x.slots.length, 40_000); if (!d) return { ...out, why: 'never ran dry' }; } else { d = await until(x => Number((x.parts[0] || '@0').split('@')[1]) >= 29, 20_000); if (!d) return { ...out, why: 'never a long piece' }; }
    out.swaps0 = d.swaps; open();
    d = await until(x => { out.most = Math.max(out.most, x.slots.length); if (!x.slots.length) out.silent++; return x.decoded.length && !x.parts.length && x.slots.length && (dry || x.swaps > out.swaps0); }, 30_000); if (!d) return { ...out, why: 'the whole song never took over', last: p.debug() };
    d = await until(x => x.slots.length && x.slots[0].gain > 0.99, 5000); if (!d) return { ...out, why: 'never at full level' };
    const v = p.debug().slots, at = (serverNow() - game.songStartAt) / 1000; return { ...out, swaps: d.swaps, restarts: d.restarts, failures: d.failures, voices: v.length, off: +(v[0].t + ctxAtServer(serverNow()) - getContext().currentTime - at - speakerLead()).toFixed(3)   /* (the player starts early by the way to the speaker) */ };
  } finally { window.fetch = real; open(); p.stop(0.05); }
}, { id, first, dry });
