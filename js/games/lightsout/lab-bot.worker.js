// LIGHTS OUT — A BOT IN ITS OWN WORKER (P1, THE LAB's `?bots=N` — docs/lightsout.md "THE LAB"). Each bot is a whole player as the database
// sees one: its OWN Firebase app, its OWN anonymous sign-in (kept in memory — never the page's account), its OWN socket. It takes a seat,
// runs the same net + lockstep + engine as a phone and plays through the bot brain. Nothing is handed to it by the page but the match id:
// every input it sends and every input it hears makes the real round trip through the database.
import { installWsMeter } from './wsmeter.js';
import { sdkDb } from './lab-db.js';
import { createNet, takeSeat } from './net.js';
import { botInput, botMemory } from './bot.js';
import { STOP_BYTE } from './engine.js';
import { firebaseConfig } from '../../firebase-config.js';

const meter = installWsMeter(self);
const SDK = 'https://www.gstatic.com/firebasejs/11.10.0';
const EMU_CONFIG = { apiKey: 'demo-key', authDomain: 'demo-arcade.firebaseapp.com', projectId: 'demo-arcade', databaseURL: 'http://127.0.0.1:9000?ns=demo-arcade-default-rtdb', appId: 'demo' };
let sdk = null, raw = null, db = null, uid = '', net = null, timer = 0, asleep = false, skill = 2, id = 0;
const post = (ev, data) => self.postMessage({ ev, id, ...data });

async function boot(emu) {
  const [a, b, c] = await Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-database.js`)]);
  sdk = { ...a, ...b, ...c };
  const app = sdk.initializeApp(emu ? EMU_CONFIG : firebaseConfig, `lo-bot-${id}`);
  const auth = sdk.initializeAuth(app, { persistence: sdk.inMemoryPersistence });
  raw = sdk.getDatabase(app);
  if (emu) { sdk.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); sdk.connectDatabaseEmulator(raw, '127.0.0.1', 9000); }
  uid = (await sdk.signInAnonymously(auth)).user.uid;
  db = sdkDb(sdk, raw);
}
const snapshot = () => {
  if (!net) return null;
  const s = net.stats;
  return { state: s.state, me: s.me, tick: s.tick, wall: s.wall, live: s.live, stalls: s.stalls, lates: s.lates, longest: s.longest, stallMs: s.stallMs, bySeat: s.bySeat, writes: s.writes, chunks: s.chunks,
    refused: s.refused, hashOk: s.hashOk, hashBad: s.hashBad, desync: s.desync, over2s: s.over2s, idleMarks: s.idleMarks, liveMs: s.liveMs(), rtt: Array.from(s.rtt.raw()), ack: Array.from(s.ack.raw()),
    hash: net.L ? net.L.hash() : 0, wave: net.L ? net.L.S.wave : 0, mode: net.L && s.me >= 0 ? net.L.mode[s.me] : 0, meter: { ...meter } };
};
async function play(match) {
  if (net) { net.close(); net = null; }
  const seat = await takeSeat(db, match, uid);
  post('seat', { seat, uid });
  if (seat < 0) return;
  const mem = botMemory();
  net = createNet({ db, match, uid, input: () => (net && net.L && net.stats.me >= 0 ? botInput(net.L.S, net.stats.me, mem, skill) : STOP_BYTE),
    onEvent: (name, data) => post('event', { name, data: name === 'over' ? { ...data, stats: snapshot() } : data }) });
  await net.start();
}
self.onmessage = async e => {
  const m = e.data || {};
  try {
    if (m.cmd === 'boot') {
      id = m.id; skill = m.skill === undefined ? 2 : m.skill;
      await boot(!!m.emu);
      clearInterval(timer);
      timer = setInterval(() => { if (net && !asleep) net.pump(); }, 16);
      setInterval(() => { const s = snapshot(); if (s) post('stats', { stats: s }); }, 1000);
      post('ready', { uid });
    } else if (m.cmd === 'play') await play(m.match);
    // (`?drop=N`: the phone VANISHES — its socket closed, nothing pumped; with `back`, it returns after that long: a locked phone waking)
    else if (m.cmd === 'drop') { asleep = true; sdk.goOffline(raw); if (m.back > 0) setTimeout(() => { asleep = false; sdk.goOnline(raw); }, m.back); }
    else if (m.cmd === 'skill') skill = m.skill;   // (a measured session's time is up: the bots stand still, so the run ends by itself and is verified whole)
    else if (m.cmd === 'stats') post('stats', { stats: snapshot(), final: !!m.final });
  } catch (err) { post('error', { message: String(err && err.message || err) }); }
};
