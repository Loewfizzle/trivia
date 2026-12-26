// NEON SPEAKEASY service worker — deliberately minimal.
// Network-first for our own static files (so players always get the newest version);
// the cache is only a fallback when the network is down. Firebase, fonts, CDNs and the
// music files are never touched: cross-origin requests, /audio and the /api functions pass straight through.
const CACHE = 'na-static-v1';
// FR7 FIXES B — THE EDGE CACHE (FR7-A D2; the owner's decision: a repeat visit no longer re-asks Vercel for every file — each ask was one of
// the free plan's million edge requests a month, 328 a warm visit). ONE COPY PER DEPLOY: on every page load (a navigation) the worker asks
// /api/time for the deploy's build id (`v` — the commit, the same number THE SKEW WRAPPER reads). The SAME build as the copies it holds →
// every static file comes from its own copy (BUILD MODE: no request leaves the phone); a NEW build → a fresh cache named for it, every file
// from the network (+ a copy kept), the old build's cache dropped; NO build id (an old deploy, localhost, /api/time slow or down) → exactly
// as before (network-first, revalidated). A copy is only ever kept from the network in the build it is named for, so one page never mixes
// two deploys' files; the network fetches stay `no-cache` (the edge header's 5-minute + stale-while-revalidate window is for a page the
// worker doesn't control yet — never a copy the worker keeps). The HTML is always the network's (one request), /api + /audio never pass.
const BUILD_PREFIX = 'na-b-';
const META = 'na-meta';
const BUILD_WAIT_MS = 1200;   // (the most a static request waits for its page's build check — then the network, as before)
// PLAY NOW — Group 0a: ONE BUILD PER PAGE (Nov 13 — C2 found the owner's iPhone running an OLD music.js beside the NEW radio-ledger.js).
// Every page is PINNED to the build it booted on (clientId → { v, cache }, kept in META too, so a worker the phone stopped + restarted still
// knows); EVERY /js + /css request of that page — the boot graph and every lazy chunk, any time later — comes from THAT build:
//   - a copy held → served (no request leaves the phone)
//   - a miss → the network ONLY while the network is still that build (/api/time's `v`, an answer ≤ LIVE_FRESH_MS old); each burst of misses
//     is checked again once it settles (VERIFY_MS) — a deploy that landed mid-burst = those copies dropped + the pages on it told
//   - the network has moved on (THE BUILD IS GONE) → the page is asked (ns:build-gone): no match on screen → it reloads ONCE (THE SKEW
//     WRAPPER's guard) and the file is refused; a match on screen → it answers `mix`: the network's files for that page until the podium, then
//     the reload (a match never dies for it)
//   - a build's cache is kept while a live page is pinned to it (never dropped under an open page)
// A page this worker never saw boot (the first visit, a worker update) is ASKED its boot build, then pinned to it (THE TWO GIFTS PASS — it was
// adopted by the live build at its first file: an old page took a new deploy's lazy chunks). The edge header on
// /js + /css is `max-age=300` with NO stale-while-revalidate (it was a day): a load the worker doesn't control never boots on a day-old copy.
const LIVE_FRESH_MS = 3e3, VERIFY_MS = 2500, ASK_MS = 700, PIN_KEEP_MS = 10e3;
// CITY A — item 14, THE PHONE KEEPS ITS FILES (no build step kept): a new build started on an EMPTY cache — every file downloaded again. Each
// build's list of its files' hashes (/file-hashes.json — scripts/build-file-hashes.mjs, committed + checked current by a unit test) is kept in
// META; when a new build arrives, every file whose hash did NOT change is CARRIED from the old build's cache into the new one (the same bytes —
// ONE DEPLOY AT A TIME still holds: a page only ever runs one build's code), and only the changed files come over the network. The old cache is
// dropped once the carry is done. /audio: a song is kept BY ITS URL (its name + music.js#REV) in its own cache — fetched whole once (music.js's
// prefetch), the media element's range requests answered from that copy — never downloaded again per deploy; a new REV replaces it.
const HASH_URL = '/file-hashes.json', AUDIO = 'na-audio-v1', CARRY_WAIT_MS = 2500, NET_STALL_MS = 12000;
const carries = new Map();   // new build cache → the running carry (a miss waits for it, bounded)   // (a miss trusts a build answer ≤ 3 s old — a boot's first wave; later misses ask again)
const CODE_RE = /^\/((js|css)\/|boot-bundle\.json$)/;   // (THE FIX PASS — P6: the boot bundle is pinned to its build like a module — its own build's copy, kept, carried)
const modes = new Map();      // clientId → Promise<{ mode: 'build' | 'net', cache, v }>
const pins = new Map();       // clientId → { v, cache, at }  (persisted: META /__pins)
const mixOk = new Set();      // clientIds that answered `mix` (a match on screen): the network's files until their reload
let lastMode = null;          // (a request with no client id — or a browser without resultingClientId: the latest page load's)
// LOAD FIX 4 (Grok's boot audit #11): every load revalidated ~300 files (right) and then REWROTE each one into Cache Storage (~6 MB of flash
// writes a visit, nothing changed), and a URL with a throwaway query (a sheet's ?again= retry) or a page's own query (every invite link
// /?room=…) piled up as one more copy forever. Now: a copy is written only when it CHANGED (its ETag / Last-Modified — the server's own
// validators, which the browser's revalidation keeps); a page is kept ONCE under its path (any query); a static file with a query other
// than ?v= (a real version) is never kept; the cache is capped (the oldest copies trimmed). Still network-first, same-origin static only,
// never /api or /audio; offline = the last good copy (tests/integration/sw-cache.mjs).
const MAX_ENTRIES = 700;
const stats = { puts: 0, same: 0, notKept: 0, trimmed: 0, hits: 0, misses: 0, net: 0, build: null, mode: null, fresh: 0, gone: 0, refused: 0, dropped: 0, carried: 0, carryMs: 0, audioHits: 0, audioKept: 0, audioEvicted: 0 };
const keepable = url => [...url.searchParams.keys()].every(k => k === 'v');
const keyOf = (req, url) => (req.mode === 'navigate' ? `${url.origin}${url.pathname}` : keepable(url) ? req : null);
const sameCopy = (a, b) => {
  const e1 = a.headers.get('etag'), e2 = b.headers.get('etag');
  if (e1 && e2) return e1 === e2;
  const m1 = a.headers.get('last-modified'), m2 = b.headers.get('last-modified');
  return !!(m1 && m2 && m1 === m2 && a.headers.get('content-length') === b.headers.get('content-length'));
};
// THE HOTFIX PASS — THE CAP NEVER EATS THE BOOT (Dec 26): the oldest copies are the boot files (they were kept first), so past 700 files the cap threw away exactly
// what the site needs to open: offline no city, online the whole boot fetched again. Never trimmed now: (1) what the kept page itself names — index.html's BOOT PRELOAD
// list, its sheets + icons, the bundle; (2) what the site asked for in the first BOOT_MS after a page load (the city's pictures: day, night, snow …), noted in META,
// the newest BOOT_MAX of them. The others go, the oldest first. No page kept + nothing noted yet = nothing is trimmed.
const BOOT_MS = 20e3, BOOT_MAX = 450, BOOT_URL = '/__boot';
let bootAt = 0, opened = new Set(), bootT = null, bootP = null;
const placeOf = u => u.pathname + u.search;
/** the files noted so far: [path …], the newest opening's last */
const bootList = () => bootP || (bootP = within(caches.open(META).then(c => c.match(BOOT_URL)).then(r => (r ? r.json() : null)), STORE_WAIT_MS, null).then(j => (Array.isArray(j) ? j : [])));
/** PURE: the noted files after one more opening (nothing new in it = the same list, nothing to write) */
const bootNext = (list, files) => { const L = new Set(list), f = [...files]; return f.every(p => L.has(p)) ? list : [...list.filter(p => !files.has(p)), ...f].slice(-BOOT_MAX); };
/** PURE: the files a page's HTML names: the BOOT PRELOAD list, js/app.js, the sheets + icons, the bundle, the page */
function pageNeeds(html) {
  const out = new Set(['/', '/js/app.js', '/boot-bundle.json']), l = /__bootPre\.l="([^"]+)"/.exec(html);
  if (l) for (const n of l[1].split(' ')) out.add(`/js/${n}.js`);
  for (const m of html.matchAll(/\b(?:href|src)="\/?((?:css|js|assets)\/[^"]+|manifest\.webmanifest)"/g)) out.add(`/${m[1]}`);
  return out;
}
/** PURE: which copies go (paths, the oldest first), `over` of them, never one the site needs to open */
const trimPick = (paths, over, need) => (over > 0 ? paths.filter(p => !need.has(p)).slice(0, over) : []);
async function saveBoot(files) {
  try { const was = await bootList(), now = bootNext(was, files); if (now === was) return; bootP = Promise.resolve(now); await within(caches.open(META).then(c => c.put(BOOT_URL, new Response(JSON.stringify(now)))), STORE_WAIT_MS, null); } catch { /* polish: the list in memory holds */ }
}
function noteBoot(place, load) {
  if (load) { if (opened.size) { clearTimeout(bootT); saveBoot(opened); } bootAt = Date.now(); opened = new Set(); }
  if (Date.now() - bootAt > BOOT_MS || opened.has(place)) return;
  opened.add(place); clearTimeout(bootT); const mine = opened;
  bootT = setTimeout(() => saveBoot(mine), 1500);
}
async function trim(c) {
  const keys = await c.keys(), over = keys.length - MAX_ENTRIES; if (over <= 0) return;
  const page = await (await caches.open(CACHE)).match(`${self.location.origin}/`), noted = await bootList(); if (!page && !noted.length && !opened.size) return;
  const need = new Set([...(page ? pageNeeds(await page.text()) : []), ...noted, ...opened]), by = new Map(keys.map(k => [placeOf(new URL(k.url)), k]));
  for (const p of trimPick([...by.keys()], over, need)) { await c.delete(by.get(p)); stats.trimmed++; }
}
let trimAt = 0;
async function keep(key, res, name = CACHE) {
  const c = await caches.open(name);
  const old = await c.match(key);
  if (old && sameCopy(old, res)) { stats.same++; return; }
  await c.put(key, res); stats.puts++;
  if (stats.puts - trimAt >= 50) { trimAt = stats.puts; await trim(c); }
}

const wait = ms => new Promise(r => setTimeout(r, ms));
// (FR7 FIXES B — THE TWO-TAB HANG: Safari's storage process can stop answering after Safari sat in the background with two tabs of the site
//  open — an open / match on Cache Storage then NEVER settles until every tab is closed. Every wait on it here is bounded: past STORE_WAIT_MS
//  the file comes from the network, as before; a page never waits on a stuck store)
const STORE_WAIT_MS = 800, ACTIVATE_STORE_MS = 2000;
const within = (p, ms, dflt) => Promise.race([Promise.resolve(p).catch(() => dflt), wait(ms).then(() => dflt)]);
/** a file handed to a page this worker controls: `no-cache` — the page's own memory cache (WebKit's) then always asks the worker again
 *  (free: no network) instead of keeping it fresh 5 min by the edge header, which reused an OLDER deploy's module after a deploy on a
 *  reload (wk-edge.mjs caught it: the new HTML, the old config.js); the edge header stays for a page the worker doesn't control yet */
function toPage(res) {
  if (!res || res.type === 'opaque' || res.status !== 200) return res;
  try { const h = new Headers(res.headers); h.set('cache-control', 'no-cache'); return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h }); } catch { return res; }
}
/** the deploy's build id (null: none / slow / down) */
async function buildNow() {
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), BUILD_WAIT_MS);
    const r = await fetch('/api/time', { cache: 'no-store', signal: ctl.signal });
    clearTimeout(t);
    const j = r.ok ? await r.json() : null;
    return j && typeof j.v === 'string' && /^[0-9a-z]{4,40}$/i.test(j.v) ? j.v : null;
  } catch { return null; }
}
/** the live build, shared + cached ≤ LIVE_FRESH_MS (force = ask now); null = unknown */
let liveAns = { v: null, at: 0 }, liveP = null, liveFresh = LIVE_FRESH_MS;   // (liveFresh: THE BOOT HANG's rig may set it — a local test host only)
function liveBuild(force = false) {
  if (!force && liveAns.at && Date.now() - liveAns.at < liveFresh) return Promise.resolve(liveAns.v);
  if (!liveP) liveP = buildNow().then(v => { liveAns = { v, at: Date.now() }; liveP = null; return v; }, () => { liveP = null; return null; });
  return liveP;
}
let pinsRead = null;
function readPins() {
  if (!pinsRead) {
    pinsRead = within(caches.open(META).then(c => c.match('/__pins')).then(r => (r ? r.json() : {})), STORE_WAIT_MS, {})
      .then(o => { for (const [id, x] of Object.entries(o || {})) if (!pins.has(id) && x && typeof x.v === 'string') pins.set(id, x); })
      .catch(() => {});
  }
  return pinsRead;
}
let saveT = null;
/** the pins of live pages (+ any set in the last minute — a page mid-navigation isn't a client yet) → META, debounced */
function savePins() {
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try {
      const live = new Set((await self.clients.matchAll({ type: 'window' })).map(c => c.id)), t = Date.now();
      for (const [id, x] of pins) if (!live.has(id) && t - (x.at || 0) > PIN_KEEP_MS) { pins.delete(id); mixOk.delete(id); }
      await within(caches.open(META).then(c => c.put('/__pins', new Response(JSON.stringify(Object.fromEntries(pins))))), STORE_WAIT_MS, null);
    } catch { /* polish: the in-memory pins still hold */ }
  }, 800);
}
function pin(id, M) { if (id && M && M.mode === 'build' && M.v) { pins.set(id, { v: M.v, cache: M.cache, at: Date.now() }); savePins(); } }
/** the build caches a live page is pinned to (never dropped under an open page) */
async function pinnedCaches() {
  await readPins();
  let live = null;
  try { live = new Set((await self.clients.matchAll({ type: 'window' })).map(c => c.id)); } catch { /* keep every pinned one */ }
  return new Set([...pins].filter(([id, x]) => !live || live.has(id) || Date.now() - (x.at || 0) < PIN_KEEP_MS).map(([, x]) => x.cache));
}
async function dropUnpinned(name) {
  const keepC = await pinnedCaches();   // (ONE BUILD PER PAGE: an older build's cache stays while a page is still on it)
  for (const k of await caches.keys()) if (k.startsWith(BUILD_PREFIX) && k !== name && !keepC.has(k)) await caches.delete(k);
}
const SILENT = { silent: true };   // (within's answer when the store didn't — never a real value)
async function heldBuild() { try { const r = await within(caches.open(META).then(c => c.match('/__build')), STORE_WAIT_MS, SILENT); if (r === SILENT) return undefined; return r ? (await within(r.text(), STORE_WAIT_MS, '')) || null : null; } catch { return undefined; } }
// ---- CITY A — item 14: the hash lists + THE CARRY
const hashKey = v => `/__hashes/${v}`;
/** build v's list of hashes: META's copy, else the network's (it IS build v's while v is live), kept */
async function hashesFor(v) {
  const m = await caches.open(META), hit = await m.match(hashKey(v));
  if (hit) return (await hit.json()).files || null;
  const r = await fetch(`${HASH_URL}?b=${encodeURIComponent(v)}`, { cache: 'no-store' });
  if (!r.ok) return null;
  const j = await r.json();
  if (!j || !j.files) return null;
  if ((await liveBuild()) !== v) return null;   // (the network moved on while it answered: not this build's list — never kept as it)
  await m.put(hashKey(v), new Response(JSON.stringify(j)));
  for (const k of await m.keys()) { const p = new URL(k.url).pathname; if (p.startsWith('/__hashes/') && p !== hashKey(v)) { const b = p.slice(10); if (!(await caches.has(BUILD_PREFIX + b))) await m.delete(k); } }
  return j.files;
}
// THE CITY POLISH PASS — THE BOOT HANG (iPhone Safari, Nov 22 2:00 pm, 7 min after a deploy: 313 files re-fetched, one never came): the carry
// copied ~313 files ONE AT A TIME and every boot request waited ≤ CARRY_WAIT_MS for the WHOLE carry — on an iPhone's Cache Storage the carry
// outlasts that wait, so the whole boot went to the network at once while the carry + 313 copies being kept fought over the store. Now a miss
// asks the LISTS (ready in two reads): an unchanged file is answered from the OLD build's copy at once (and kept into the new cache), a
// changed one goes straight to the network (no wait at all); the carry itself runs a few files at a time in the background
const carryLists = new Map();   // new build cache → Promise<{ oldH, newH, src } | null>
let slowCarry = { ms: 0, old: false };   // (tests on localhost only: each carried copy delayed — an iPhone's store; old = the pre-pass path)
async function listsFor(from, v) {
  const m = await caches.open(META), oldR = await m.match(hashKey(from));
  if (!oldR || !(await caches.has(BUILD_PREFIX + from))) return null;
  const oldH = (await oldR.json()).files || {}, newH = await hashesFor(v);
  return newH ? { oldH, newH, src: await caches.open(BUILD_PREFIX + from) } : null;
}
/** a miss during a carry: 'same' (+ the old build's copy) · 'changed' (the network, no wait) · null (unknown: wait for the carry as before) */
async function carryLookup(cache, path, key) {
  const lp = carryLists.get(cache);
  if (!lp || slowCarry.old) return null;
  const L = await within(lp, CARRY_WAIT_MS, null);
  if (!L) return null;
  if (!L.oldH[path] || !L.newH[path]) return null;
  if (L.oldH[path] !== L.newH[path]) return { changed: true };
  const hit = await within(L.src.match(key), STORE_WAIT_MS, null);
  return hit ? { hit } : null;
}
/** every file of the OLD build whose hash is the same in the NEW build: its copy carried into the new cache → how many */
async function carryUnchanged(from, to, v, lp = listsFor(from, v)) {
  const t0 = Date.now(), L = await lp;
  if (!L) return 0;
  const { oldH, newH, src } = L, dst = await caches.open(to);
  let n = 0;
  const reqs = (await src.keys()).filter(req => { const p = new URL(req.url).pathname; return oldH[p] && oldH[p] === newH[p]; });
  const one = async req => {
    if (slowCarry.ms) await wait(slowCarry.ms);
    if (await dst.match(req)) return;
    const res = await src.match(req);
    if (res) { await dst.put(req, res); n++; }
  };
  for (let i = 0; i < reqs.length; i += 6) await Promise.all(reqs.slice(i, i + 6).map(r => one(r).catch(() => {})));   // (a few at a time)
  stats.carried += n; stats.carryMs = Date.now() - t0;
  return n;
}
/** a page load's mode: the same build as the copies held → 'build' (its copies); a new one → 'build' on a FRESH cache; none → 'net' */
async function modeFor() {
  const v = await liveBuild(true);
  stats.build = v;
  if (!v) return { mode: 'net', cache: CACHE, v: null };
  const name = BUILD_PREFIX + v;
  const held = await heldBuild();
  if (held === undefined) return { mode: 'net', cache: CACHE, v: null };   // (the store isn't answering: the network, as before)
  if (held !== v) {
    stats.fresh++;
    try {
      await within((async () => {
        await (await caches.open(META)).put('/__build', new Response(v));
      })(), STORE_WAIT_MS * 2, null);
    } catch { /* polish: the network path still works */ }
    // (CITY A — item 14: THE CARRY first — the unchanged files from the old build's cache — then the old cache goes (unless a page is still on
    //  it). The page's files don't wait for the whole carry: a miss waits for it ≤ CARRY_WAIT_MS, then the network)
    const lp = held ? listsFor(held, v).catch(() => null) : null;
    if (lp) carryLists.set(name, lp);
    const c = (held ? carryUnchanged(held, name, v, lp) : hashesFor(v).then(() => 0)).catch(() => 0).then(n => { carries.delete(name); carryLists.delete(name); return n; });
    carries.set(name, c);
    c.then(() => within(dropUnpinned(name), STORE_WAIT_MS * 2, null)).catch(() => {});
  } else {
    within(dropUnpinned(name), STORE_WAIT_MS * 2, null).catch(() => {});   // (an older build whose pages have all gone)
    hashesFor(v).catch(() => {});   // (CITY A: this build's list kept — the NEXT deploy carries from it)
  }
  return { mode: 'build', cache: name, v };
}

/** a page's mode for a file: its own load's (this worker saw it) · its pin (a worker restarted) · adopted by the live build (never seen boot) */
function pageMode(clientId) {
  if (!clientId) return lastMode;
  const m = modes.get(clientId);
  if (m) return m;
  const p = (async () => {
    await readPins();
    const x = pins.get(clientId);
    if (x) return { mode: 'build', cache: x.cache, v: x.v };
    const v = await liveBuild();
    if (!v) return { mode: 'net', cache: CACHE, v: null };
    // THE TWO GIFTS PASS — THE ADOPTED PAGE: a page this worker never saw boot (a first visit, a page that booted before the worker took it over)
    // is ASKED the build it booted on (its first /api/time answer — ui/lazy-import.js#noteDeploy) before it is adopted: the live build only when
    // it IS the live build (or it can't say — it booted just now); an older build = pinned to IT (its copies; a miss = THE BUILD IS GONE's flow —
    // never the live build's files quietly served into an old page: the gap a deploy between a boot and a lazy chunk went through)
    const own = adoptBuild(await askBoot(clientId), v);
    const M = { mode: 'build', cache: BUILD_PREFIX + own, v: own, adopted: true };
    pin(clientId, M);
    return M;
  })().catch(() => ({ mode: 'net', cache: CACHE, v: null }));
  modes.set(clientId, p);
  if (modes.size > 40) modes.delete(modes.keys().next().value);
  return p;
}

/** PURE: the build an adopted page is pinned to — its own boot build when it names one, else the live build */
function adoptBuild(own, live) { return typeof own === 'string' && /^[\w.-]{4,40}$/.test(own) ? own : live; }
/** ask a page the build it booted on (ns:boot? → ns:boot { v }) — null when it can't say within ASK_MS */
const boots = new Map();   // clientId → resolve
async function askBoot(clientId) {
  const c = await self.clients.get(clientId).catch(() => null);
  if (!c) return null;
  return new Promise(r => {
    const t = setTimeout(() => { boots.delete(clientId); r(null); }, ASK_MS);
    boots.set(clientId, v => { clearTimeout(t); boots.delete(clientId); r(v ? String(v) : null); });
    try { c.postMessage({ t: 'ns:boot?' }); } catch { clearTimeout(t); boots.delete(clientId); r(null); }
  });
}
/** ask the page whether its build may be left (ns:build-gone): true = `mix` (a match on screen — the network's files until its reload) */
const asks = new Map();   // clientId → { r, p }
async function askPage(clientId, v, live) {
  if (mixOk.has(clientId)) return true;
  const open = asks.get(clientId);
  if (open) return open.p;
  let r = null;
  const p = new Promise(res => { r = res; });
  asks.set(clientId, { r, p });
  // THE BOOT HANG PASS (the owner's /admin, Dec 10: a booting iPhone's EVERY stylesheet + /js/app.js "failed to load" at 214 ms — a FATAL
  // module graph): a page that can't answer — still booting (its listener is in a module not loaded yet), no client yet, frozen — gets what
  // it would say (ui/lazy-import.js#goneAnswer ALWAYS says `mix` since CITY A item 10): the live files. Silence never refuses a file
  // (Response.error() for every file of a boot = a dead page). wk-swdead.mjs D4
  const t = setTimeout(() => r(true), ASK_MS);
  try {
    const c = await self.clients.get(clientId);
    if (c) c.postMessage({ t: 'ns:build-gone', v, live }); else r(true);
  } catch { r(true); }
  const mix = await p;
  clearTimeout(t); asks.delete(clientId); stats.gone++;
  if (mix) mixOk.add(clientId);
  return mix;
}
/** tell every page pinned to build v that it's gone (a deploy landed mid-burst — no answer needed: it reloads unless a match is on) */
async function tellGone(v, live) {
  try { for (const c of await self.clients.matchAll({ type: 'window' })) { const x = pins.get(c.id); if (x && x.v === v && !mixOk.has(c.id)) c.postMessage({ t: 'ns:build-gone', v, live, tell: true }); } } catch { /* polish */ }
}
/** the misses kept into a build's cache, checked once they settle: the network moved mid-burst → those copies dropped + the pages told */
const bursts = new Map();
function noteKept(M, key) {
  let b = bursts.get(M.cache);
  if (!b) { let end = null; b = { v: M.v, keys: [], done: new Promise(r => { end = r; }) }; b.end = end; bursts.set(M.cache, b); }
  b.keys.push(key);
  clearTimeout(b.t);
  b.t = setTimeout(async () => {
    bursts.delete(M.cache);
    try {
      const live = await liveBuild(true);
      if (live && live !== b.v) {
        stats.dropped += b.keys.length;
        const c = await caches.open(M.cache);
        for (const k of b.keys) await c.delete(k);
        await tellGone(b.v, live);
      }
    } catch { /* polish */ }
    b.end();
  }, VERIFY_MS);
  return b.done;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  // (FR7 FIXES B — THE TWO-TAB HANG: every fetch of every page this worker controls WAITS until its activation ends — a clean-up stuck on a
  //  store that stopped answering held them all: the boot's modules never came, STEPPING INSIDE forever. The clean-up gets ACTIVATE_STORE_MS,
  //  then the worker takes over anyway; whatever it didn't clean waits for the next activation)
  event.waitUntil((async () => {
    await within((async () => {
      for (const key of await caches.keys()) if (key !== CACHE && key !== META && key !== AUDIO && !key.startsWith(BUILD_PREFIX)) await caches.delete(key);
      // (LOAD FIX 4: the pile an older worker left — throwaway queries + a copy per page query — goes, then the cap)
      try { const c = await caches.open(CACHE); for (const r of await c.keys()) { const u = new URL(r.url); if (u.search && !keepable(u)) { await c.delete(r); stats.trimmed++; } } await trim(c); } catch { /* polish */ }
    })(), ACTIVATE_STORE_MS, null);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // (VERCEL WEB ANALYTICS, Nov 12 night: /_vercel/* — the analytics' script + beacon — passes straight through like /api, never kept)
  if (url.pathname.startsWith('/audio/')) { event.respondWith(audioFetch(req, url, event)); return; }   // (CITY A — item 14: kept by version)
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/') || req.headers.has('range')) return;
  // (FR7 FIXES B — a page load decides its mode ONCE, in parallel with its HTML; its files wait for it ≤ BUILD_WAIT_MS)
  let modeP = null;
  if (req.mode === 'navigate') {
    modeP = modeFor().catch(() => ({ mode: 'net', cache: CACHE, v: null }));
    lastMode = modeP;
    if (event.resultingClientId) { const id = event.resultingClientId; modes.set(id, modeP); modeP.then(M => pin(id, M)); }
    if (modes.size > 40) modes.delete(modes.keys().next().value);
  }
  event.respondWith((async () => {
    const key = keyOf(req, url);
    if (key) noteBoot(req.mode === 'navigate' ? url.pathname : placeOf(url), req.mode === 'navigate');
    let M = { mode: 'net', cache: CACHE, v: null };
    const code = CODE_RE.test(url.pathname), cid = event.clientId;
    if (req.mode !== 'navigate' && key) {
      const p = pageMode(cid);
      if (p) M = await Promise.race([p, wait(BUILD_WAIT_MS + 300).then(() => M)]).catch(() => M);
      // BUILD MODE: this page's own build's copy — no request leaves the phone
      if (M.mode === 'build') {
        try { const hit = await within(caches.open(M.cache).then(c => c.match(key)), STORE_WAIT_MS, null); if (hit) { stats.hits++; stats.mode = 'build'; return toPage(hit); } } catch { /* the network */ }
        // (CITY A — item 14: a new build's CARRY still running — the file may be on its way from the old build's cache: wait for it, bounded)
        const cr = carries.get(M.cache);
        const look = cr ? await carryLookup(M.cache, url.pathname, key).catch(() => null) : null;   // (THE BOOT HANG: the lists first — never the whole carry)
        if (look && look.hit) {
          stats.hits++; stats.carryHits = (stats.carryHits || 0) + 1; stats.mode = 'build';
          const copy = look.hit.clone();
          event.waitUntil(within(caches.open(M.cache).then(c => c.match(key).then(x => x || c.put(key, copy))), STORE_WAIT_MS * 2, null));
          return toPage(look.hit);
        }
        if (cr && !(look && look.changed)) { try { await within(cr, CARRY_WAIT_MS, 0); const hit = await within(caches.open(M.cache).then(c => c.match(key)), STORE_WAIT_MS, null); if (hit) { stats.hits++; stats.mode = 'build'; return toPage(hit); } } catch { /* the network */ } }
        stats.misses++;
      }
    }
    // ONE BUILD PER PAGE: a miss reaches the network only while the network is still this page's build
    let keepIt = M.mode === 'build';
    if (keepIt && mixOk.has(cid)) keepIt = false;
    else if (keepIt && code) {
      const live = await liveBuild();
      if (live && live !== M.v) {
        keepIt = false;
        // THE DEC 15 PASS — A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS (the owner's /admin, Dec 14 12:17 AM: an iPhone on 338306b's worker,
        // every boot file "failed to load" at once — that worker refused a page whose build question found no client). The page is still asked
        // (it queues its ONE reload for its next return — ui/lazy-import.js#goneAnswer), whatever it answers it gets the network's file:
        // a dead page is never better than a mixed one (THE STALE COPY heals a link error). wk-swfail.mjs E7 + E9
        if (!await askPage(cid, M.v, live)) stats.refused++;
      } else if (!live) keepIt = false;   // (the build can't be checked: the network's file, never kept as this build's)
    }
    try {
      // (LOAD FIX 3 — THE FREEZE: one failed request among the boot's ~310 module files held the boot screen forever — a Wi-Fi blip gets
      //  ONE more try on the network before the cache's copy, which may be an older deploy's)
      // (THE CITY POLISH PASS — THE BOOT HANG: a module request whose answer never STARTS is given up after NET_STALL_MS and asked once more —
      //  one stuck request no longer holds the boot until the watchdog; a body already flowing is never cut)
      const bound = code && req.mode !== 'navigate' && url.pathname !== '/boot-bundle.json';
      const net = () => {
        if (!bound) return fetch(req, { cache: 'no-cache' });
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), NET_STALL_MS);
        return fetch(req, { cache: 'no-cache', signal: ctl.signal }).finally(() => clearTimeout(t));
      };
      // (THE DEC 15 PASS — THE COLD RADIO: a phone back from a long idle refuses at once for a moment — a page's FILE keeps being asked while each
      //  try fails FAST: 250 → 500 → 1000 → 1500 ms apart (~3.3 s), then the page's own request as it came (the browser's defaults), before any
      //  copy or a failure; a slow failure (a stall — its NET_STALL_MS) stops the waiting; a page load as before)
      const patient = async () => {
        for (const gap of [0, 250, 500, 1000, 1500]) {
          if (gap) await wait(gap);
          const t = Date.now();
          try { return await net(); } catch (e) { if (gap && Date.now() - t > 2000) throw e; }
        }
        return fetch(req);
      };
      const res = req.mode === 'navigate' ? await net().catch(() => wait(250).then(net)) : await patient();
      stats.net++; if (req.mode !== 'navigate') stats.mode = M.mode;
      if (res.ok && res.type === 'basic') {
        if (key && (req.mode === 'navigate' || M.mode !== 'build' || keepIt)) {
          const copy = res.clone(), kept = keep(key, copy, req.mode === 'navigate' ? CACHE : M.cache).catch(() => {});
          if (req.mode !== 'navigate' && M.mode === 'build' && code) event.waitUntil(kept.then(() => noteKept(M, key)));
        } else stats.notKept++;
      }
      return req.mode === 'navigate' ? res : toPage(res);
    } catch {
      const cached = (M.mode === 'build' && key ? await within(caches.open(M.cache).then(c => c.match(key)), STORE_WAIT_MS, null) : null) || (M.mode === 'build' && code ? null : await within(caches.match(req, { ignoreSearch: req.mode === 'navigate' || !keepable(url) }), STORE_WAIT_MS, null));
      return cached ? (req.mode === 'navigate' ? cached : toPage(cached)) : (req.mode === 'navigate' ? within(caches.match('/'), STORE_WAIT_MS, null).then(r => r || Response.error()) : Response.error());
    }
  })().catch(() => fetch(req)));   // (THE DEC 15 PASS: anything this worker didn't foresee = the network's answer, never a failure of its own)
});

// CITY A — item 14: /audio BY VERSION — a whole song fetched once (music.js#prefetch, the lobby's synced song) is kept under its URL (the file's
// name + its ?v= REV); a range request (the media element) is answered from that copy (a 206 slice); a miss is the network's, as before. Any
// failure here = the network's answer: audio is polish, never a dependency.
const RANGE_RE = /^bytes=(\d*)-(\d*)$/, audioWhole = new Set();
// THE HOUSEKEEPING + AUDIO PASS (Nov 25) — THE SONG CAP (docs/audio.md): this cache kept EVERY song a phone ever heard, for good (the catalog is
// ~242 MB). The SONGS (/audio/music/) are now capped at AUDIO_SONG_MAX bytes, the least recently USED out first; the AUDIO_KEEP_NEWEST most
// recently used are never evicted whatever their size (the song playing — each of its range requests is a use — and the station's next, kept
// whole by music.js's prefetch). The effects (/audio/* but music: ~35 MB in all, each game's small set) are not capped. The index — href →
// { t: last use, z: bytes } — lives in META (/__ause), saved a moment after a change; a song kept before this rule is counted by its
// Content-Length and is the oldest.
const SONG_RE = /^\/audio\/music\//;
let AUDIO_SONG_MAX = 60 * 1048576, AUDIO_KEEP_NEWEST = 3;
let ause = null, auseT = 0;
async function auseRead() {
  if (ause) return ause;
  try { const m = await within(caches.open(META), STORE_WAIT_MS, null), r = m ? await within(m.match('/__ause'), STORE_WAIT_MS, null) : null; ause = (r ? await r.json() : null) || {}; } catch { ause = {}; }
  return ause;
}
function auseSave() { clearTimeout(auseT); auseT = setTimeout(async () => { try { const m = await within(caches.open(META), STORE_WAIT_MS, null); if (m && ause) await m.put('/__ause', new Response(JSON.stringify(ause))); } catch { /* polish */ } }, 1200); }
/** a song was USED (answered from its copy, or just kept): its time (+ its size when known) */
async function audioTouch(href, size) { try { const A = await auseRead(), e = A[href] || (A[href] = { t: 0, z: 0 }); e.t = Date.now(); if (size > 0) e.z = size; auseSave(); } catch { /* polish */ } }
/** PURE: the index → the hrefs to evict: newest use first, the first `keep` always stay, then whatever no longer fits in `max` bytes */
function audioEvictions(index, max, keep) {
  const rows = Object.keys(index).map(href => ({ href, t: Number(index[href].t) || 0, z: Number(index[href].z) || 0 })).sort((a, b) => b.t - a.t || (a.href < b.href ? -1 : 1));
  const out = [];
  let total = 0;
  for (let i = 0; i < rows.length; i++) { total += rows[i].z; if (i >= keep && total > max) out.push(rows[i].href); }
  return out;
}
/** after a song was kept: every kept song has its row, the rows of songs no longer kept go, the cap is applied */
async function audioTrim(c) {
  try {
    const A = await auseRead(), have = new Set();
    for (const k of await c.keys()) {
      const u = new URL(k.url);
      if (!SONG_RE.test(u.pathname)) continue;
      have.add(u.href);
      // (its size: the response's Content-Length; none (a chunked answer) → the kept copy's own bytes, read once)
      if (!A[u.href] || !A[u.href].z) { const r = await c.match(k); let z = Number(r && r.headers.get('content-length')) || 0; if (!z && r) { try { z = (await r.blob()).size; } catch { z = 0; } } A[u.href] = { t: (A[u.href] && A[u.href].t) || 0, z: z || 3e6 }; }
    }
    for (const h of Object.keys(A)) if (!have.has(h)) delete A[h];
    for (const h of audioEvictions(A, AUDIO_SONG_MAX, AUDIO_KEEP_NEWEST)) { await c.delete(h); delete A[h]; stats.audioEvicted++; }
    auseSave();
  } catch { /* polish: the next kept song trims */ }
}
/** has this song + REV been asked for by an EARLIER page load? (META /__aseen/… holds the page that first asked — another page = a return) */
async function audioSeenBefore(url, cid) {
  try {
    const m = await within(caches.open(META), STORE_WAIT_MS, null); if (!m) return false;
    const k = `/__aseen${url.pathname}${url.search}`, was = await within(m.match(k), STORE_WAIT_MS, null);
    if (!was) { await m.put(k, new Response(String(cid || ''))); return false; }
    return (await was.text()) !== String(cid || '');
  } catch { return false; }
}
/** a whole /audio file kept under its URL; a SONG is then a use + the cap is applied (THE SONG CAP) */
async function keptSong(c, url, res) {
  const size = Number(res.headers.get('content-length')) || 0;
  await c.put(url.href, res); stats.audioKept++;
  if (SONG_RE.test(url.pathname)) { await audioTouch(url.href, size); await audioTrim(c); }
}
async function audioFetch(req, url, event) {
  try {
    const c = await within(caches.open(AUDIO), STORE_WAIT_MS, null);
    const hit = c ? await within(c.match(url.href), STORE_WAIT_MS, null) : null;
    const range = req.headers.get('range');
    if (hit) {
      stats.audioHits++;
      if (SONG_RE.test(url.pathname)) event.waitUntil(audioTouch(url.href, 0));   // (THE SONG CAP: a use)
      if (!range) return hit;
      const m = RANGE_RE.exec(range.trim()), blob = await hit.blob(), size = blob.size;
      if (!m || (!m[1] && !m[2])) return fetch(req);
      let a = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), b = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
      if (!(a <= b && a < size)) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
      return new Response(blob.slice(a, b + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('content-type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
    }
    const res = await fetch(req);
    // (a range miss — the media element playing a song this phone hasn't kept: on the song's SECOND visit (a returning phone — a one-time
    //  visitor never pays twice for it) the WHOLE file is fetched once in the background + kept, so every later visit / deploy answers its
    //  ranges here; one copy a song + REV, never twice at once)
    if (range && c && !audioWhole.has(url.href) && res.ok && await audioSeenBefore(url, event.clientId)) { audioWhole.add(url.href); event.waitUntil(fetch(url.href).then(full => (full.status === 200 && full.type === 'basic' ? keptSong(c, url, full) : null)).catch(() => {}).finally(() => audioWhole.delete(url.href))); }
    if (!range && res.status === 200 && res.type === 'basic' && c) {
      const copy = res.clone();
      event.waitUntil((async () => {
        await keptSong(c, url, copy);
        for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === url.pathname && u.href !== url.href) await c.delete(k); }   // (a new REV replaces the old copy)
      })().catch(() => {}));
    }
    return res;
  } catch { return fetch(req); }
}

// (LOAD FIX 4: the cache's counts for the test — tests/integration/sw-cache.mjs)
self.addEventListener('message', e => {
  const d = e.data, src = e.source;
  if (d === 'ns:sw-stats' && src) { src.postMessage({ t: 'ns:sw-stats', ...stats, pins: pins.size, mix: mixOk.size }); return; }
  if (!d || typeof d !== 'object' || !src) return;
  // (ONE BUILD PER PAGE: the page asks which build it is on — the truest answer: the build its files come from)
  if (d.t === 'ns:build?') e.waitUntil(Promise.resolve(pageMode(src.id)).then(M => src.postMessage({ t: 'ns:build', v: (M && M.v) || null })).catch(() => {}));
  // (its answer to ns:build-gone: mix = a match on screen — the network's files until its reload; else it reloads now)
  if (d.t === 'ns:boot') { const f = boots.get(src.id); if (f) f(d.v); return; }   // (THE ADOPTED PAGE: its boot build)
  if (d.t === 'ns:build-gone-ans') { const a = asks.get(src.id); if (a) a.r(!!d.mix); else if (d.mix) mixOk.add(src.id); }
  // (THE BOOT HANG's rig — wk-edge.mjs --slowcarry: an iPhone's slow store, only ever on a local test host)
  if (d.t === 'ns:test-slow-carry' && /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname)) slowCarry = { ms: Math.max(0, Number(d.ms) || 0), old: !!d.old };
  // (THE BOOT HANG PASS's rig — wk-swdead.mjs: the live build asked afresh for every file, so a deploy can land INSIDE a boot; local only)
  if (d.t === 'ns:test-live-fresh' && /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname)) liveFresh = Math.max(0, Number(d.ms) || 0);
  // (THE SONG CAP's rig — tests/integration/sw-audio-cap.mjs: a small cap, only ever on a local test host; answers with the index)
  if (d.t === 'ns:test-audio-cap' && /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname)) {
    if (d.max > 0) AUDIO_SONG_MAX = Number(d.max); if (d.keep >= 0) AUDIO_KEEP_NEWEST = Number(d.keep);
    e.waitUntil(auseRead().then(A => src.postMessage({ t: 'ns:audio-cap', max: AUDIO_SONG_MAX, keep: AUDIO_KEEP_NEWEST, index: A, evicted: stats.audioEvicted })));
  }
});

// CITY CONTROLS B — "A ROOM JUST OPENED" (the owner's phone only: api/_lib/push.js sends it — Web Push, a site added to the Home Screen on
// iOS 16.4+). The payload is { title, body, url, tag }; a tap opens (or focuses) the site.
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { title: 'NEON SPEAKEASY', body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'NEON SPEAKEASY', { body: d.body || '', tag: d.tag || 'ns', renotify: true, icon: '/assets/icon-192.png', badge: '/assets/icon-192.png', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil((async () => {
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) if (c.url.startsWith(self.location.origin) && 'focus' in c) { try { await c.navigate(url); } catch { /* fine */ } return c.focus(); }
    return self.clients.openWindow(url);
  })());
});
