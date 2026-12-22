// JAYWALK — a few real hops, then the kid STANDS ON GRASS (JAYWALK's LEFTOVERS, Dec 21): THE STEADY BOT past `lane` (the lazy one can die on the way), let go the moment it stands on a grass lane —
// nothing there runs a kid over, so whatever is checked next has the whole wait until the blackout, on every course (let go anywhere, the course decided:
// 1 run in 3 ended under a car before the check). In the page, every 10 ms: a script's own round trip would let the bot hop on. → the lane, 0: never / already out.
export const hopsThenStand = (page, { lane = 4, ms = 40000, bot = { steady: true } } = {}) => page.evaluate(async (lane, ms, bot) => {
  const { createCourse } = await import('/js/games/jaywalk/course.js');
  const G = window.__jwGame, s0 = G.state(), course = createCourse(s0.seed, { cv: s0.cv }), end = performance.now() + ms;
  G.bot(true, bot);
  try {
    while (performance.now() < end) {
      const s = G.state();
      if (s.over) return 0;
      if (s.best >= lane && Number.isInteger(s.y) && course.lane(s.y).type === 'grass') return s.y;
      await new Promise(r => setTimeout(r, 10));
    }
    return 0;
  } finally { G.bot(false); }
}, lane, ms, bot);
