// BOT BLITZ — THE MIX, MEASURED (docs/botblitz.md "THE MIX"): the game's real rules, ears, sound.js + player played into an OfflineAudioContext, a tick at a time, then
// read: the peak + every clipped sample at the game's own way out and after the site's limiter with its slider full, what each class of sound weighs, and whether a
// warning stands over the rest. It says nothing about how it SOUNDS: --out keeps the mixes as WAVs for ears.
//   node botblitz-mix.mjs "<chromium>" [--base http://localhost:5173] [--out <dir>] [--secs 20] [--only fight,tour,jackpot,record]
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
const base = opt('base', process.env.E2E_BASE || 'http://localhost:5173'), out = opt('out', null), secs = Number(opt('secs', 20)), only = opt('only', 'fight,tour,jackpot,record').split(',');
const CH = ['say', 'warn', 'big', 'ding', 'foe', 'gun', 'game', 'site'], SR = 44100, db = v => 20 * Math.log10(Math.max(v, 1e-9));

/** in the page: one scene → its channels (each class after its duck · the game's way out · the site's with the slider full) as base64 floats */
async function render(scene, secs) {
  const B = '/js/games/botblitz/', [E, T, X, SN, SX, EA, CU, BO] = await Promise.all(['engine', 'tuning', 'course', 'sound', 'sfx', 'ears', 'cues', 'bot'].map(f => import(`${B}${f}.js`)));
  const SR = 44100, ctx = new OfflineAudioContext(8, Math.ceil(secs * SR), SR), M = ctx.createChannelMerger(8); M.connect(ctx.destination);
  const bus = ctx.createGain(), lim = ctx.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 8; lim.ratio.value = 4; lim.attack.value = 0.004; lim.release.value = 0.25;   // (audio/engine.js's own)
  bus.connect(M, 0, 6); bus.connect(lim); lim.connect(M, 0, 7);
  const sfx = SX.createSfx({ eng: { getContext: () => ctx, getSfxBus: () => bus, isUnlocked: () => true, effects: () => true, onRebuild() {}, onUnlock() {}, onHush() {}, holdBed() {} }, tap: L => L.forEach((g, i) => g.connect(M, 0, i)) });
  let mute = false; const files = await sfx.load(), warns = [], snd = SN.createSound(sfx, () => ctx.currentTime * 1000), tell = (n, e) => { if (mute) return; if (n === CU.CUES.WARN || n === CU.CUES.CHARGE) warns.push(ctx.currentTime); snd.cue(n, e); }, ears = EA.createEars(tell);
  const born = { fight: { seed: X.COMBAT_SEED, count: T.COUNT_MAX, gun: T.MINIGUN, special: T.ROCKETS, also: T.ARC }, tour: { seed: X.TOUR_SEED }, jackpot: { seed: 'bb-test-1', count: 60, gun: T.RIFLE }, record: { seed: X.TOUR_SEED } }[scene];
  let run = E.createRun(born), tick = 0, lost = 0, ended = 0, set = false; const ev = [], was = { count: 0, shots: 0 }, events = {};
  const one = loud => {
    if (scene === 'fight' && run.count < 5000) run.count = T.COUNT_MAX;
    if (scene === 'fight' && run.cr && !run.sf) run.cr = 0;   // (its scripted swing walks the leader into everything: cracked for his three safe seconds, then whole again, so the fight goes on)
    if (scene === 'jackpot') { const r = run.rows.find(q => q.l); if (r && r.n == null) { r.n = 1; r.l.op = T.SUB; r.l.n = run.gate ? 6 : 9; r.l.gun = null; } }
    E.steer(run, scene === 'fight' ? Math.round(Math.sin(tick / 80) * 2200) : scene === 'jackpot' ? -2300 : BO.autopilot(run, { from: run.x, rate: 90 }));
    ev.length = 0; was.count = run.count; was.shots = run.shots; E.step(run, ev);
    if (!loud) { ears.hear(run, [], was); return; }
    ears.hear(run, ev, was);
    for (const e of ev) { events[e.k] = (events[e.k] || 0) + 1; if (e.from > e.to && e.k !== 'gate') lost += Math.min(12, e.from - e.to); }
    if (lost > 0 && tick % 2) { lost--; tell(CU.CUES.LOST, { left: run.count }); }
  };
  if (scene === 'fight' || scene === 'tour') { mute = true; for (let i = 0; i < (scene === 'fight' ? 300 : 60 * 62); i++) one(false); mute = false; }
  const frame = () => {
    if (!set) { set = true; tell(CU.CUES.START); }
    if (scene === 'record' && tick === 240) { tell(CU.CUES.OUT, {}); ended = tick; }
    if (ended && tick === ended + 69) tell(CU.CUES.RECORD, {});
    if (!ended) one(true); tick++;
  };
  for (let k = 0, q = -1; k < secs * 60 - 1; k++) { const at = Math.ceil(k * SR / 60 / 128); if (at === q) continue; q = at; ctx.suspend(at * 128 / SR).then(() => { frame(); ctx.resume(); }); }
  const R = await ctx.startRendering(), b64 = []; for (let c = 0; c < 8; c++) { const u = new Uint8Array(R.getChannelData(c).buffer.slice(0)); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); b64.push(btoa(s)); }
  return { b64, files, warns, events, stats: sfx.stats(), count: run.count, gates: run.gate };
}
/** a phone's speaker: 4th-order high-pass at 200 Hz (two biquads) */
function phone(x) {
  let y = x; for (const Q of [0.5412, 1.3066]) { const w = 2 * Math.PI * 200 / SR, a = Math.sin(w) / (2 * Q), c = Math.cos(w), n = 1 + a, b0 = (1 + c) / 2 / n, b1 = -(1 + c) / n, a1 = -2 * c / n, a2 = (1 - a) / n, z = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < y.length; i++) { const v = b0 * y[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; z[i] = v; } y = z; } return y;
}
const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
function wav(x) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); return b; }

const br = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 170000 }); let bad = 0;
await Promise.all(only.map(async scene => {
  const p = await br.newPage(); await p.goto(`${base}/404.html`, { waitUntil: 'domcontentloaded' });
  const len = scene === 'jackpot' ? 9 : scene === 'record' ? 11 : secs, R = await p.evaluate(render, scene, len), C = R.b64.map(s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
  const line = [`\n${scene.toUpperCase()} — ${len} s · ${R.files} files · most voices at once ${R.stats.most} · events ${JSON.stringify(R.events)}`];
  for (const c of [6, 7]) { let pk = 0, clip = 0; for (const v of C[c]) { const a = Math.abs(v); if (a > pk) pk = a; if (a >= 0.999) clip++; } line.push(`  ${c === 6 ? 'THE GAME\'S WAY OUT' : 'AFTER THE SITE\'S LIMITER, the slider full'}: peak ${db(pk).toFixed(2)} dBFS · clipped samples ${clip}`); if (clip || (c === 6 && pk > 0.9)) bad++; }
  const P = C.slice(0, 6).map(phone); line.push(`  weight through a phone (dB, RMS of the whole): ${CH.slice(0, 6).map((n, i) => `${n} ${db(rms(P[i])).toFixed(1)}`).join(' · ')}`);
  if (scene === 'jackpot') { let pk = 0; for (let i = Math.round(1.6 * SR); i < C[2].length; i++) pk = Math.max(pk, Math.abs(C[2][i])); line.push(`  the flip, after the announcer has given the others back their level: peak ${db(pk).toFixed(1)} dB (its own: −3.7)`); if (db(pk) < -5) bad++; }
  const over = R.warns.filter(t => t + 0.9 < len).map(t => { let best = -99; for (let k = 0; k < 8; k++) { const a = Math.round((t + k * 0.1) * SR), b = a + Math.round(0.1 * SR); let rest = 0; for (const i of [2, 3, 4, 5]) rest += rms(P[i], a, b) ** 2; best = Math.max(best, db(rms(P[1], a, b)) - db(Math.sqrt(rest))); } return best; }).sort((a, b) => a - b);
  if (over.length) line.push(`  a warning against all but the announcer, at its clearest 0.1 s: the worst of ${over.length} ${over[0].toFixed(1)} dB, the middle one ${over[over.length >> 1].toFixed(1)} dB`);
  line.push(`  played ${JSON.stringify(R.stats.played)}`, `  held back ${JSON.stringify(R.stats.dropped)}`); console.log(line.join('\n'));
  if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, `mix-${scene}.wav`), wav(C[6])); }
  await p.close();
}));
await br.close(); console.log(bad ? `\nRED: ${bad}` : '\nGREEN: no clipping anywhere'); process.exit(bad ? 1 : 0);
