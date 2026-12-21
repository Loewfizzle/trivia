// OVERCLOCK — THE SOLO GO (OC10 — THE SERVER GRADES OVERCLOCK SOLO; docs/overclock.md "OC10"): what the phone WRITES for a solo run's proof
// tree (proof.js has the shape + the judge). The host's start() asks THE GO before it deals: the stamp (kit/proof-io.js#stampT0 — the shared one:
// t0 + the room's tree counter + the match id's mark), then THE HEAD + THE GO in one write, read back — the run's seed is made of it. Inside the
// walk inside (no new wait on screen); a GO that doesn't come back in time = the run plays UNPROVEN (the old random seed — it pays nothing).
// The leaves: view.js writes each one when its challenge ends (the done write carries it; a challenge the clock closed — its own write; a leaf
// the page lost — sent again from this tab's copy, sessionStorage).
import { dbRef, get as dbGet, update as dbUpdate, set as dbSet, serverTimestamp, expectRefusal } from '../../firebase.js';
import { stampT0 } from '../kit/proof-io.js';
import { OC_PROOF_NODE } from './proof.js';

export const treeOf = (code, matchId) => `rooms/${code}/${OC_PROOF_NODE}/${matchId}`;
export const nodeOf = (code, matchId, uid) => `${treeOf(code, matchId)}/${uid}`;
export const leafOf = (code, matchId, uid, ci) => `${nodeOf(code, matchId, uid)}/c/${ci}`;

/** → the GO (the server's time) | 0 — never past `budgetMs`, never throws */
export function soloGo({ code, matchId, uid, head, budgetMs = 3000 }) {
  if (!code || !matchId || !uid) return Promise.resolve(0);
  const path = nodeOf(code, matchId, uid);
  const work = (async () => {
    await stampT0(treeOf(code, matchId), 'OVERCLOCK');
    expectRefusal(path, 'OVERCLOCK GO: already written, or the rules are not re-published yet (the run plays unproven)', 8000, 'none');
    await dbUpdate(dbRef(path), { h: head, go: serverTimestamp() });
    const v = (await dbGet(dbRef(`${path}/go`))).val();
    return typeof v === 'number' && v > 0 ? v : 0;
  })().catch(() => 0);
  return Promise.race([work, new Promise(r => setTimeout(() => r(0), Math.max(500, budgetMs)))]);
}

// THE LEAVES this tab built (sessionStorage — a reload of the run's page sends what never landed; private mode: memory only)
const KEY = (m, ci) => `oc:lf:${m}:${ci}`;
const mem = new Map();
export function keepLeaf(m, ci, leaf) { const s = JSON.stringify(leaf); mem.set(KEY(m, ci), s); try { sessionStorage.setItem(KEY(m, ci), s); } catch { /* memory only */ } }
export function keptLeaf(m, ci) { let s = mem.get(KEY(m, ci)); if (!s) { try { s = sessionStorage.getItem(KEY(m, ci)); } catch { s = null; } } try { return s ? JSON.parse(s) : null; } catch { return null; } }
/** a leaf on its own (a challenge the clock closed · one sent again): `at` = the server's now — never more than once in the air a leaf */
const flying = new Set();
export function sendLeaf(code, matchId, uid, ci, leaf) {
  const p = leafOf(code, matchId, uid, ci);
  if (flying.has(p)) return Promise.resolve(false);
  flying.add(p);
  expectRefusal(p, 'OVERCLOCK leaf: already sealed (a copy landed)', 8000, 'resent');
  return dbSet(dbRef(p), { ...leaf, at: serverTimestamp() }).then(() => true, () => false).finally(() => flying.delete(p));
}
