// BREACH P3 — THE TONES + K1 AGAINST THE OWNER'S CLIPS (docs/breach.md "THE SOUND"): the six key tones (OPTION B, the dark analog synth)
// and K1 (the screen-text sound) are RENDERED OFFLINE in a real browser from the GAME's OWN code (js/games/breach/tones.js — keyVoice +
// k1Patch through the game's bus + its echo, an OfflineAudioContext) and measured beside the owner's reference clips:
//   THE TONES   the clip's first six tones (skull · pyramid · alien · Saturn · Bitcoin · bolt, 1 s apart from 0.3 s): each tone's PITCH
//               (the strongest peak near its note), its LENGTH (to -30 dB of its own peak), its BRIGHTNESS (the spectral centroid of its
//               first 300 ms) and its share of energy ABOVE 200 Hz (the phone speaker's floor — >= 89 %, the owner's line).
//   K1          the clip's first line ("> INITIATING BREACH", typed from 0.25 s at 40 ms a letter / 60 a space): the blips' two notes
//               (1200 / 2200 Hz), the "verified" (660 then 990 Hz, ~50 ms after the last letter), the pace (a blip each 40 ms), and the
//               LEVEL: K1 clearly quieter than a key tone (>= 6 dB under it), as the game plays them.
//   node tests/integration/breach-sound.mjs "<chromium>" [--base http://localhost:5173] [--refs <folder>]   (a plain scripts/serve.mjs)
// The owner's clips live OUTSIDE the repo (default: Downloads\grok\breach\tones); ffmpeg = the FFMPEG env or the imageio-ffmpeg package's.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { homedir } from 'node:os';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const REFS = arg('--refs') || join(homedir(), 'Downloads', 'grok', 'breach', 'tones');
const SR = 48000;
const FFMPEG = process.env.FFMPEG || execFileSync('python', ['-P', '-E', '-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'], { encoding: 'utf8' }).trim();
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };

const decode = f => { const b = execFileSync(FFMPEG, ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
// ---- the measures (a plain radix-2 FFT)
function spectrum(x, n = 16384) {
  const re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < Math.min(n, x.length); i++) re[i] = x[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (Math.min(n, x.length) - 1)));
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
      const wr = Math.cos(a * k), wi = Math.sin(a * k), xr = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi, xi = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr;
      re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi;
    }
  }
  const P = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) P[i] = re[i] * re[i] + im[i] * im[i];
  return { P, hz: SR / n };
}
const band = ({ P, hz }, lo, hi) => { let s = 0; for (let i = Math.ceil(lo / hz); i <= Math.min(P.length - 1, hi / hz); i++) s += P[i]; return s; };
const peakNear = ({ P, hz }, f) => { let best = 0, at = 0; for (let i = Math.floor(f * 0.94 / hz); i <= f * 1.06 / hz; i++) if (P[i] > best) { best = P[i]; at = i; } return at * hz; };
const centroid = ({ P, hz }) => { let a = 0, b = 0; for (let i = 1; i < P.length; i++) { a += i * hz * P[i]; b += P[i]; } return a / b; };
const slice = (x, t0, t1) => x.subarray(Math.round(t0 * SR), Math.round(t1 * SR));
const peak = x => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
/** the onset (first sample past 5 % of the window's peak), then the length to -30 dB of the peak (10 ms frames' RMS) */
function shape(x) {
  const p = peak(x); let on = 0; while (on < x.length && Math.abs(x[on]) < p * 0.05) on++;
  const fr = SR / 100, rms = []; for (let i = on; i + fr <= x.length; i += fr) { let s = 0; for (let j = 0; j < fr; j++) s += x[i + j] * x[i + j]; rms.push(Math.sqrt(s / fr)); }
  const top = Math.max(...rms); let last = 0; rms.forEach((v, i) => { if (v >= top * 10 ** (-30 / 20)) last = i; });
  return { on: on / SR, len: (last + 1) / 100 };
}

const NOTES = { skull: 220.0, pyramid: 261.63, alien: 311.13, saturn: 349.23, bitcoin: 415.3, bolt: 523.25 }, ORDER = ['skull', 'pyramid', 'alien', 'saturn', 'bitcoin', 'bolt'], KEY = { bolt: 0, alien: 1, bitcoin: 2, skull: 3, saturn: 4, pyramid: 5 };
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'] });
try {
  const p = await b.newPage();
  await p.goto(guardUrl(`${BASE}/breach-lab?keys`, 'breach-lab'), { waitUntil: 'load' });
  const game = await p.evaluate(async (keys, ord) => {
    const T = await import('/js/games/breach/tones.js');
    // the six tones exactly as the clip lays them out (0.3 s + 1 s each), through the GAME's bus (dry + its echo)
    const c1 = new OfflineAudioContext(1, 48000 * 7, 48000), bus1 = T.bus(c1, c1.destination);
    ord.forEach((name, i) => T.keyVoice(c1, bus1, keys[name], 0.3 + i));
    const tones = Array.from((await c1.startRendering()).getChannelData(0));
    // K1's first line as the clip types it (40 ms a letter, 60 a space, from 0.25 s; the "verified" 50 ms after the last letter) + ONE key
    // tone at 2.5 s through the same bus: the level between them as the game plays both
    const text = '> INITIATING BREACH', at = []; let t = 250;
    for (const ch of text) { at.push(t); t += ch === ' ' ? 60 : 40; }
    const c2 = new OfflineAudioContext(1, 48000 * 3.5, 48000), bus2 = T.bus(c2, c2.destination);
    T.k1Patch(c2, bus2, 0, text, at, at[at.length - 1] + 50);
    T.keyVoice(c2, bus2, keys.bitcoin, 2.5);
    const k1 = Array.from((await c2.startRendering()).getChannelData(0));
    return { tones, k1, lastLetter: at[at.length - 1] / 1000 };
  }, KEY, ORDER);
  const G = Float32Array.from(game.tones), R = decode(join(REFS, 'BREACH-tones-B-synth.mp3'));
  console.log('     THE TONES (the game | the owner\'s clip):');
  ORDER.forEach((name, i) => {
    const g = slice(G, 0.3 + i - 0.02, 0.3 + i + 0.95), r = slice(R, 0.3 + i - 0.02, 0.3 + i + 0.95), sg = shape(g), sr = shape(r);
    const Sg = spectrum(slice(g, sg.on, sg.on + 0.3)), Sr = spectrum(slice(r, sr.on, sr.on + 0.3));
    const pg = peakNear(Sg, NOTES[name]), pr = peakNear(Sr, NOTES[name]), cg = centroid(Sg), cr = centroid(Sr);
    const Fg = spectrum(slice(g, sg.on, sg.on + 0.7)), above = band(Fg, 200, SR / 2) / band(Fg, 0, SR / 2), Fr = spectrum(slice(r, sr.on, sr.on + 0.7)), aboveR = band(Fr, 200, SR / 2) / band(Fr, 0, SR / 2);
    console.log(`     ${name.padEnd(8)} pitch ${pg.toFixed(1)} | ${pr.toFixed(1)} Hz · length ${sg.len.toFixed(2)} | ${sr.len.toFixed(2)} s · brightness ${cg.toFixed(0)} | ${cr.toFixed(0)} Hz · above 200 Hz ${(above * 100).toFixed(1)} | ${(aboveR * 100).toFixed(1)} %`);
    ok(Math.abs(pg / NOTES[name] - 1) < 0.01 && Math.abs(pg / pr - 1) < 0.012, `${name}: the pitch is its note (${NOTES[name]} Hz) — as the clip's`);
    ok(sg.len >= 0.25 && sg.len <= 0.75 && Math.abs(sg.len - sr.len) <= Math.max(0.12, sr.len * 0.3), `${name}: gone by ~0.6 s like the clip's (${sg.len.toFixed(2)} vs ${sr.len.toFixed(2)} s) — no long ring`);
    ok(Math.abs(cg / cr - 1) <= 0.3, `${name}: as bright as the clip's (${cg.toFixed(0)} vs ${cr.toFixed(0)} Hz, within 30 %)`);
    ok(above >= 0.89, `${name}: ${(above * 100).toFixed(1)} % of its energy above 200 Hz (a phone speaker hears it — the owner's line: 89 %)`);
  });
  // ---- K1
  const K = Float32Array.from(game.k1), RK = decode(join(REFS, 'screen-text-K1.mp3'));
  const typeG = spectrum(slice(K, 0.25, game.lastLetter + 0.04), 32768), typeR = spectrum(slice(RK, 0.25, game.lastLetter + 0.04), 32768);
  const notes = S => ({ lo: band(S, 1150, 1250), hi: band(S, 2150, 2250), all: band(S, 300, 6000) });
  const nG = notes(typeG), nR = notes(typeR);
  console.log(`     K1 typing: 1200 + 2200 Hz = ${((nG.lo + nG.hi) / nG.all * 100).toFixed(0)} % | ${((nR.lo + nR.hi) / nR.all * 100).toFixed(0)} % of the 300–6000 Hz band`);
  ok((nG.lo + nG.hi) / nG.all > 0.6 && nG.lo > 0 && nG.hi > 0, 'K1: the blips are the two notes (1200 + 2200 Hz), as the clip\'s');
  const vG = spectrum(slice(K, game.lastLetter + 0.05, game.lastLetter + 0.45), 16384), vR = spectrum(slice(RK, game.lastLetter + 0.05, game.lastLetter + 0.45), 16384);
  const ver = S => band(S, 640, 680) + band(S, 970, 1010), verAll = S => band(S, 300, 6000);
  console.log(`     K1 verified: 660 + 990 Hz = ${(ver(vG) / verAll(vG) * 100).toFixed(0)} % | ${(ver(vR) / verAll(vR) * 100).toFixed(0)} %`);
  ok(ver(vG) / verAll(vG) > 0.5 && ver(vR) / verAll(vR) > 0.5, 'K1: "verified" = 660 then 990 Hz right after the last letter, as the clip\'s');
  const first = band(spectrum(slice(K, game.lastLetter + 0.05, game.lastLetter + 0.13), 4096), 640, 680), second = band(spectrum(slice(K, game.lastLetter + 0.14, game.lastLetter + 0.22), 4096), 970, 1010);
  ok(first > 0 && second > 0, 'K1: the two notes go UP (660 first, 990 ~90 ms later)');
  // the pace: a blip every 40 ms (letters) — count the onsets in the typing window of the 1–3 kHz band's envelope
  const onsets = x => { const fr = SR / 1000 * 5, e = []; for (let i = 0; i + fr < x.length; i += fr) { let s = 0; for (let j = 0; j < fr; j++) s += x[i + j] * x[i + j]; e.push(s); } let n = 0; const m = Math.max(...e); for (let i = 1; i < e.length; i++) if (e[i] > m * 0.15 && e[i - 1] <= m * 0.15) n++; return n; };
  const hp = x => { const y = new Float32Array(x.length); let a = 0, b2 = 0; const k = Math.exp(-2 * Math.PI * 900 / SR); for (let i = 0; i < x.length; i++) { a = k * (a + x[i] - b2); b2 = x[i]; y[i] = a; } return y; };
  const oG = onsets(hp(slice(K, 0.24, game.lastLetter + 0.04))), oR = onsets(hp(slice(RK, 0.24, game.lastLetter + 0.04)));
  console.log(`     K1 blips in the line: ${oG} | ${oR} (17 letters)`);
  ok(Math.abs(oG - 17) <= 3 && Math.abs(oR - 17) <= 4, `K1: a blip a letter (${oG} in the game, ${oR} in the clip, 17 letters)`);
  const k1Peak = peak(slice(K, 0.2, 2.2)), keyPeak = peak(slice(K, 2.45, 3.3)), db = 20 * Math.log10(k1Peak / keyPeak);
  console.log(`     K1's loudest ${db.toFixed(1)} dB against a key tone`);
  ok(db <= -6, `K1 CLEARLY QUIETER than the key tones (${db.toFixed(1)} dB under one) — never mistaken for a key`);
} catch (e) { fails++; console.log('FAIL', e && e.stack || e); } finally { await b.close(); }
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
