// LIGHTS OUT — THE LAB's DATABASE ADAPTERS (P1 — docs/lightsout.md "THE LAB"). net.js takes a small `db` adapter; here are the two real ones:
//   pageDb()        the lab PAGE's (lab-db-page.js) — js/firebase.js's wrappers (every write through firebase.js#write: a refusal the
//                   net did not expect is reported like any other — THE RULES-LAG)
//   sdkDb(sdk, db)  a BOT's (here) — the raw SDK of its own worker (its own app, its own anonymous user, its own socket: a real round trip
//                   through the database for every byte, never a shortcut through the page)
// The same eight calls either way (net.js's header lists them).
/** the stamp's transaction: an empty leaf → the server's time; anything there → leave it */
export const once = (cur, ts) => (cur == null ? ts : undefined);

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
