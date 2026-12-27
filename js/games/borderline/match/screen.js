// BORDERLINE — A MATCH ON THE PAGE (docs/borderline.md "A MATCH"): the game's own stage with a match for its `source`, the row of squares in the header, the small line that says who is waited for. The room's screen
// (view.js) and the lab's `?room=` (lab.js) both stand on it: they only say where the shared state comes from and where an answer goes.
//   env = { me, game(), done() → { uid: true } for the step that is on, ready() → { uid: true }, online() → { uid: true }, mine(k), lock(k, a, moved), may()?, here() (this phone has every map: once), signal? (signal.js: is this phone's own line alive), skew(), people: [{ uid, name, color }], tick(t)? }
import { createStage } from '../stage.js';
import { createMatchSource } from './source.js';
import { createSquares, faceOf } from './squares.js';
import { shorts, orderOf, packPut, unpackPut } from './logic.js';
import { lineOf, createBell } from './line.js';
import { stepOf } from '../steps.js';
import { FIND_AT, choiceIn, questionsOf } from './logic.js';
import { createPicks } from './picks.js';
import { h, reducedMotion } from '../../../ui/dom.js';
import { landFor } from '../continent.js';
import { lookBy } from '../look.js';
import { createFifty } from '../states-show.js';

export function mountMatch(host, env, o = {}) {
  const g0 = env.game(), look = lookBy(g0.look) || undefined, nameOf_ = Object.fromEntries(env.people.map(p => [p.uid, p.name])), playing = !!(g0.participants && g0.participants[env.me]), order = orderOf(g0), short = shorts(order.map(uid => ({ uid, name: nameOf_[uid] || (g0.names || {})[uid] || '?' })));
  const line = playing ? [env.me, ...order.filter(u => u !== env.me)] : order, calm = reducedMotion(), them = line.map(uid => ({ uid, short: short[uid], name: nameOf_[uid] || (g0.names || {})[uid] || '?', color: (env.people.find(p => p.uid === uid) || {}).color || '' })), squares = createSquares(them, playing ? env.me : null, calm);
  const KEY = `bl:put:${g0.matchId}`, kept = () => { try { return unpackPut(sessionStorage.getItem(KEY)); } catch { return []; } }, keep = put => { try { sessionStorage.setItem(KEY, packPut(put)); } catch { /* private mode: only a refresh forgets it */ } };
  /** WHAT IS PLAYED, said first: while the phones come together, and in the first moment of the first spin */
  const first = h('div.bl-first', h('b', choiceIn(g0).name), h('span', `${questionsOf(g0)} questions`)), SAID = 1500;
  let stage = null, told = null, here = false, dead = false, picks = null, hurried = false, marked = ''; const none = {}, bell_ = createBell();
  /** do the words stand in one line: in their own place over a question, beside the clock over the five states, across the opener? */
  let face = ''; const pen = document.createElement('canvas').getContext('2d'), fits = (words, where) => { const w = Math.min(stage ? stage.view().w : 375, 560); face ||= getComputedStyle(stage.hud().panel).getPropertyValue('--font-ui') || 'sans-serif'; pen.font = `600 ${where === 'open' ? 20 : 16}px ${face}`; return pen.measureText(words).width <= w - (where === 'open' ? 52 : where === 'small' ? 104 : 40); };
  const source = createMatchSource({
    me: env.me, game: env.game, skew: env.skew, draft: () => kept(), mine: k => (playing ? env.mine(k) : { a: k === FIND_AT ? ',,,,' : -1 }), lock: (k, a, moved) => { if (playing) env.lock(k, a, moved); }, may: () => playing && (!env.may || env.may()) && !(env.signal && env.signal.dead),
    /** once a frame: the squares, the small line, whether a reveal is on (the chat waits for one) */
    note(run, miss = false) {
      const Z = env.signal; if (Z) Z.tick(Date.now()); const game = env.game(), t = stage ? stage.clock() : 0, on = env.online() || none, done = env.done() || none, ready = env.ready() || none; if (!game) return null; if (!here && stage && stage.here()) { here = true; if (playing) env.here(); }
      first.classList.toggle('is-on', run.phase === 'open' || (run.i === 0 && run.phase === 'spin' && t - run.at < SAID && !run.leg));
      const bell = run.phase === 'open' ? null : bell_({ game, k: stepOf(run), now: t + env.skew(), done: run.pick >= 0 && !run.late && playing ? { ...done, [env.me]: true } : done, online: on });
      squares.paint(Object.fromEntries(line.map(u => [u, faceOf(game, run, t, u, { done, ready, bell })])), on, { t, asking: ['q', 'held', 'find', 'fheld'].includes(run.phase), gone: game.gone }); if (stage && run.phase !== 'open') { picks ||= createPicks(stage, them, playing ? env.me : null, calm); picks.paint(game, run, t, source.chance(run, t)); }
      const now = ['tell', 'turn', 'show', 'gold', 'home', 'end'].includes(run.phase); if (now !== told) { told = now; if (o.onTell) o.onTell(now); } const words = lineOf({ game, run, me: env.me, done, ready, online: on, nameOf: u => nameOf_[u] || (game.names || {})[u] || 'one more', watching: !playing, bell, free: !!(source.chance(run, t) || none).free, fits });
      // A DEAD LINE says so before anything else, also over a reveal; then a map that is still on its way
      const small = run.phase !== 'open' && stepOf(run) === FIND_AT, say = Z && Z.words(), own = say ? say.find(w => fits(w, run.phase === 'open' ? 'open' : small ? 'small' : 'own')) || say.at(-1) : miss ? 'Loading the map…' : null, cut = !!(Z && Z.dead);
      if (stage && `${!!own}${cut}` !== marked) { marked = `${!!own}${cut}`; stage.hud().panel.classList.toggle('is-line', !!own); stage.hud().panel.classList.toggle('is-cut', cut); }
      // THE LAST ONE ON THE MAP: the line jumps once as it comes, with one tick
      const hurry = run.phase === 'find' && playing && game.last === env.me; if (stage && hurry !== hurried) { hurried = hurry; const P = stage.hud().panel, s = P.querySelector('.bl-q-s'); P.classList.toggle('is-hurry', hurry); if (hurry) { if (!calm && s.animate) s.animate([{ transform: 'none' }, { transform: 'scale(1.12)', offset: 0.35 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); if (o.stage && o.stage.sound) o.stage.sound.play('tick', 1); } } return own || words;
    },
  });
  if (env.tick) source.tick = env.tick; squares.wear(look);
  let L = null; const land = world => (choiceIn(g0).kind === 'land' ? (L ||= landFor(choiceIn(g0).id, world)) : null);
  stage = createStage(host, { ...o.stage, look, source, land, fifty: choiceIn(g0).kind === 'states' ? createFifty() : null, room: true, podium: true, aside: true, who: squares.el, onPut: put => { if (playing) keep(put); }, onHome: () => {} });
  stage.hud().el.append(first); stage.hud().el.classList.add('is-match'); stage.hud().el.classList.toggle('is-watching', !playing);
  return { stage, squares, source, look, picks: () => picks, get dead() { return dead; }, destroy() { dead = true; if (told && o.onTell) o.onTell(false); stage.dispose(); } };
}
