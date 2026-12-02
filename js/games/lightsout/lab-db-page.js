// LIGHTS OUT — THE LAB PAGE's DATABASE ADAPTER (P1 — docs/lightsout.md "THE LAB"): net.js's `db` over js/firebase.js's wrappers — every
// write through firebase.js#write (THE RULES-LAG's one write path: a refusal the net did not expect is reported like any other). Its own
// file: a bot's worker imports lab-db.js and must never pull the page's firebase.js in.
import * as F from '../../firebase.js';
import { once } from './lab-db.js';

export function pageDb() {
  const ref = p => F.dbRef(p);
  return {
    TS: F.serverTimestamp(),
    now: F.serverNow,
    expect: (path, label, ms = 8000) => F.expectRefusal(path, label, ms, 'none'),
    get: path => F.get(ref(path)).then(s => s.val()),
    set: (path, v) => F.set(ref(path), v),
    update: (path, patch) => F.update(ref(path), patch),
    remove: path => F.remove(ref(path)),
    stamp: path => F.runTransaction(ref(path), cur => once(cur, F.serverTimestamp()), { applyLocally: false }).then(r => { if (!r.committed) throw new Error('taken'); }),
    onAdded: (path, cb) => F.onChildAdded(ref(path), s => cb(s.key, s.val())),
    onLast: (path, cb) => F.onChildAdded(F.query(ref(path), F.limitToLast(1)), s => cb(s.key, s.val())),
    onValue: (path, cb) => F.onValue(ref(path), s => cb(s.val())),
  };
}
