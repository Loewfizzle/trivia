// js/firebase.js's stand-in: the REAL SDK (tests/integration/node_modules) over srv.mjs
import './srv.mjs';
import { createRequire } from 'node:module';
const req = createRequire(new URL('../../package.json', import.meta.url));
const A = req('firebase/app'), D = req('firebase/database');
const app = A.initializeApp({ databaseURL: 'http://x.local:9000?ns=t', projectId: 't', apiKey: 'k', appId: 'a' });
export const db = D.getDatabase(app);
D.setLogLevel && D.setLogLevel('silent');
export const { ref, get, set, update, remove, onValue, onChildAdded, off, onDisconnect, serverTimestamp, runTransaction, query, orderByChild, endAt, limitToFirst, limitToLast, push } = D;
export const goOffline = () => D.goOffline(db), goOnline = () => D.goOnline(db);
export const dbRef = p => D.ref(db, p);
let offset = 0; export const serverNow = () => Date.now() + offset; export const setSkew = v => { offset = v; };
export const firebaseReady = Promise.resolve();
export async function initFirebase() { return 'x'; }
export const idToken = () => Promise.reject(new Error('no'));
const noop = () => {};
export const GRACE_MS = 3e4, HIDDEN_MS = 12e4, isConfigured = true;
export { noop as want, noop as release, noop as setHostGone, noop as setRoomGone, noop as setProofLive, noop as setRoomGame, noop as setWoke, noop as expectRefusal, noop as setRoomCheck, noop as setProofRefused, noop as setDailyLate };
export const hostRefusals = () => [], refusals = () => [], goneRefusals = () => 0, lineInfo = () => ({ net: 'online', wants: [] }), syncTimeNoSocket = async () => {};
