// OVERCLOCK — THE SOLO GO (OC10 — THE SERVER GRADES OVERCLOCK SOLO; docs/overclock.md "OC10"): what the phone WRITES for a solo run's proof
// tree (proof.js has the shape + the judge). The host's start() asks THE GO before it deals: the stamp (kit/proof-io.js#stampT0 — the shared one:
// t0 + the room's tree counter + the match id's mark), then THE HEAD + THE GO in one write, read back — the run's seed is made of it. Inside the
// walk inside (no new wait on screen); a GO that doesn't come back in time = the run plays UNPROVEN (the old random seed — it pays nothing).
// The leaves: view.js writes each one when its challenge ends (the done write carries it; a challenge the clock closed — its own write; a leaf
// the page lost — sent again from this tab's copy, sessionStorage).
import { dbRef, onValue, update as dbUpdate, set as dbSet, serverTimestamp, expectRefusal } from '../../firebase.js';
import { stampT0 } from '../kit/proof-io.js';
import { OC_PROOF_NODE } from './proof.js';

export const treeOf = (code, matchId) => `rooms/${code}/${OC_PROOF_NODE}/${matchId}`;
export const nodeOf = (code, matchId, uid) => `${treeOf(code, matchId)}/${uid}`;
export const leafOf = (code, matchId, uid, ci) => `${nodeOf(code, matchId, uid)}/c/${ci}`;

/** → the GO (the server's time) | 0 — never past `budgetMs`, never throws */
export function soloGo({ code, matchId, uid, head, budgetMs = 3000 }) {
  if (!code || !matchId || !uid) return Promise.resolve(0);
  const path = nodeOf(code, matchId, uid);
  // (OC SOLO — BUG HUNT, Dec 22: the counter's read, the stamp, THE GO and its read back were FOUR round trips, one after the other, in the ~2 s a
  //  solo start leaves — a phone at 500 ms a trip or more played every run unproven. The GO now leaves right BEHIND the stamp: the
  //  database takes one line's messages in order, so the stamp is in when the GO arrives — TWO trips. A stamp refused the first time — the old
  //  rules' shape, a counter that moved — refuses that GO with it: asked again once the stamp has landed)
  const write = () => {
    expectRefusal(path, 'OVERCLOCK GO: already written, or the rules are not re-published yet (the run plays unproven)', 8000, 'none');
    // (read back by a LISTENER, and only once the write is answered: until then the SDK shows this phone's own GUESS of the time — a get() sent
    //  behind the write gives that guess too, and a run dealt from it is another run than the server's)
    let v = 0, acked = false, take;
    const seen = new Promise(r => { take = r; });
    const off = onValue(dbRef(`${path}/go`), s => { v = Number(s.val()) || 0; if (acked && v > 0) take(v); }, () => take(0));
    return dbUpdate(dbRef(path), { h: head, go: serverTimestamp() }).then(() => { acked = true; if (v > 0) take(v); return seen; }).catch(() => 0).finally(() => { try { off(); } catch { /* gone */ } });
  };
  const work = (async () => {
    // (t0 shows on this phone the moment the stamp's write has LEFT — the SDK's own guess of it: the GO goes right then)
    let first = null;
    const off = onValue(dbRef(`${treeOf(code, matchId)}/t0`), s => { if (!first && s.val() > 0) first = write(); }, () => {});
    await stampT0(treeOf(code, matchId), 'OVERCLOCK').finally(() => { try { off(); } catch { /* gone */ } });
    return (first && await first) || write();
  })().catch(() => 0);
  return Promise.race([work, new Promise(r => setTimeout(() => r(0), Math.max(500, budgetMs)))]);
}

// THE RUN's OWN COPY on this phone (OC SOLO — BUG HUNT, Dec 22): the leaves + the answers so far, in localStorage — ONE record, the last solo run's.
// They were in sessionStorage alone: a page closed (or killed by the phone) and opened again is a new tab, and an honest player's last challenge
// went up empty. kind: 'l' = a leaf · 'p' = the picks · 'v' = the taps / turns
const RUN = 'oc:solo';
const runOf = m => { try { const r = JSON.parse(localStorage.getItem(RUN) || 'null'); return r && r.m === m ? r : null; } catch { return null; } };
export function keepRun(m, kind, ci, v) { try { const r = runOf(m) || { m }; (r[kind] ||= {})[ci] = v; localStorage.setItem(RUN, JSON.stringify(r)); } catch { /* private mode: this tab only */ } }
export const keptRun = (m, kind, ci) => { const r = runOf(m); return (r && r[kind] && r[kind][ci]) || null; };

// THE LEAVES this tab built (sessionStorage — a reload of the run's page sends what never landed; private mode: memory only)
const KEY = (m, ci) => `oc:lf:${m}:${ci}`;
const mem = new Map();
export function keepLeaf(m, ci, leaf) { const s = JSON.stringify(leaf); mem.set(KEY(m, ci), s); try { sessionStorage.setItem(KEY(m, ci), s); } catch { /* memory only */ } keepRun(m, 'l', ci, leaf); }
export function keptLeaf(m, ci) { let s = mem.get(KEY(m, ci)); if (!s) { try { s = sessionStorage.getItem(KEY(m, ci)); } catch { s = null; } } try { return s ? JSON.parse(s) : keptRun(m, 'l', ci); } catch { return null; } }
/** a leaf on its own (a challenge the clock closed · one sent again): `at` = the server's now — never more than once in the air a leaf */
const flying = new Set();
export function sendLeaf(code, matchId, uid, ci, leaf) {
  const p = leafOf(code, matchId, uid, ci);
  if (flying.has(p)) return Promise.resolve(false);
  flying.add(p);
  expectRefusal(p, 'OVERCLOCK leaf: already sealed (a copy landed)', 8000, 'resent');
  return dbSet(dbRef(p), { ...leaf, at: serverTimestamp() }).then(() => true, () => false).finally(() => flying.delete(p));
}
