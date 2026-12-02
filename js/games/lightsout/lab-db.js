// LIGHTS OUT — THE LAB's DATABASE ADAPTERS (P1 — docs/lightsout.md "THE LAB"). net.js takes a small `db` adapter; here are the two real ones:
//   pageDb()        the lab PAGE's — js/firebase.js's wrappers (every write through firebase.js#write: a refusal the net did not expect
//                   is reported like any other — THE RULES-LAG)
//   sdkDb(sdk, db)  a BOT's — the raw SDK of its own worker (its own app, its own anonymous user, its own socket: a real round trip
//                   through the database for every byte, never a shortcut through the page)
// The same eight calls either way (net.js's header lists them).
const once = (cur, ts) => (cur == null ? ts : undefined);

export async function pageDb() {
  const F = await import('../../firebase.js');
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

export function sdkDb(sdk, db) {
  let offset = 0;
  const ref = p => sdk.ref(db, p);
  sdk.onValue(ref('.info/serverTimeOffset'), s => { offset = Number(s.val()) || 0; });
  return {
    TS: sdk.serverTimestamp(),
    now: () => Date.now() + offset,
    expect() {},
    get: path => sdk.get(ref(path)).then(s => s.val()),
    set: (path, v) => sdk.set(ref(path), v),
    update: (path, patch) => sdk.update(ref(path), patch),
    remove: path => sdk.remove(ref(path)),
    stamp: path => sdk.runTransaction(ref(path), cur => once(cur, sdk.serverTimestamp()), { applyLocally: false }).then(r => { if (!r.committed) throw new Error('taken'); }),
    onAdded: (path, cb) => sdk.onChildAdded(ref(path), s => cb(s.key, s.val())),
    onLast: (path, cb) => sdk.onChildAdded(sdk.query(ref(path), sdk.limitToLast(1)), s => cb(s.key, s.val())),
    onValue: (path, cb) => sdk.onValue(ref(path), s => cb(s.val())),
  };
}
