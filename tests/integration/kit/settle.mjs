// WAIT FOR THE THING, NOT FOR A WHILE (Dec 22 — the cloud's two reds of OVERCLOCK SOLO SCORES — BUG HUNT; docs/testing.md "NO FLAT WAITS"): a test that sleeps
// 300 ms and then reads ONCE is a coin toss on a machine that draws a frame every 300 ms. The checks themselves are unchanged: what is read is still judged by
// the check's own words — a value that never comes right is still red, only later.
//   settle(read, good)   reads until good(value), at most `ms`; hands back the last value read either way → `ok(value === want, …)` as before
//   frames(page)         the page has drawn n more frames (what was just asked of it is on its screen)
// NEVER for a "nothing happens" check (it must keep its full watch), nor where the time itself is what is checked.
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function settle(read, good, ms = 30_000, every = 120) {
  const end = Date.now() + ms;
  let v, got = false, err = null;
  for (;;) {
    try { v = await read(); got = true; if (await good(v)) return v; } catch (e) { err = e; }   // (a page on its way to another document answers with a throw)
    if (Date.now() >= end) { if (!got) throw err; return v; }
    await sleep(every);
  }
}
export const frames = (page, n = 2, ms = 20_000) => page.evaluate((k, cap) => new Promise(r => {
  const t = setTimeout(r, cap), f = () => (k-- > 0 ? requestAnimationFrame(f) : (clearTimeout(t), r()));
  f();
}), n, ms);
