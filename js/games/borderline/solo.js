// BORDERLINE — SOLO (docs/borderline.md "SOLO"): the same game with one player, as often as you like. Nothing is ranked, nothing leaves the phone. The room's screen (view.js) and the lab (?solo=1) both show this. It opens on a START screen
// (start.js) that says what is played and lets you change it (choices.js; the phone remembers). The clock stands still while the page is hidden. The look: a visit's first is any but the last one this phone had, then one step round the circle.
import { createStage } from './stage.js';
import { createStart } from './start.js';
import { phoneHad } from './had.js';
import { nextLook, lookBy } from './look.js';
import { choiceOf, dealChoice, timesOf } from './choices.js';
import { landFor } from './continent.js';
import { createStudy } from './study-show.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { studyBook } from './study.js';
import { rng } from './questions.js';
import { createFifty } from './states-show.js';

const LOOK = 'bl:look', WHAT = 'bl:what', HOW = 'bl:how', KEPT = 'bl:study', OUTLINED = 'bl:outlined', SAID = { africa: 'Africa', asia: 'Asia + Oceania', europe: 'Europe', americas: 'The Americas' }; let wore = null, hinted = false; const best = new Map();      // (this visit's: gone with the page; the best = each choice on its own)
const read = k => { try { return localStorage.getItem(k); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: this visit */ } }, wear = () => { wore = nextLook(wore, read(LOOK)); write(LOOK, wore); return lookBy(wore); };
/** o = { sound, paintOn, onBack, look, what (the lab: starts with this one; else the phone's last), stage (the lab's switches), study (the lab: null = as the phone remembers, true, false), records (the lab's own { get, set }: never the phone's) } */
export function mountSolo(host, o = {}) {
  const had = phoneHad(), lands = new Map(); let what = choiceOf(o.what || read(WHAT)), round = 0, page = null, all = o.study ?? read(HOW) === 'study';
  const book = studyBook(o.records || { get: () => read(KEPT), set: v => write(KEPT, v) }), dice = o.stage && o.stage.seed ? rng(`study ${o.stage.seed}`) : Math.random, on = () => (all && what.kind === 'land' ? what.id : null), all50 = () => all && what.kind === 'states', toPage = open => { page.fresh(); stage.toStart(); page.open(open); };
  const lab = !!o.records; let told = false; const first = () => { if (told || (!lab && read(OUTLINED))) return false; told = true; if (!lab) write(OUTLINED, '1'); return true; };
  const study = createStudy({ book, first, on, r: () => dice, name: k => SAID[k], onAgain: () => { stage.again(); }, onBack: () => toPage(false) });
  /** STUDY OF ALL FIFTY STATES (states-study.js: the same page and the same count, its own map): fetched as soon as solo opens, asked for until it is here; a match never loads it. START waits for it: a tap in between is kept */
  const fifty = createFifty(); let begun = false, asked = 0; const late = () => all50() && !opts.study50, fetch50 = () => (asked++ ? lazyImport(import(`./states-study.js?retry=${asked}`), './states-study.js', import.meta.url) : lazyImport(import('./states-study.js'), './states-study.js', import.meta.url)).then(m => { opts.study50 = m.createStatesStudy({ book, first, r: () => dice, study, fifty }); if (!all50()) return; stage.change(); if (begun) stage.go(0); begun = false; page.paint(); }, () => { setTimeout(() => { if (host.isConnected) fetch50(); }, 1500 * Math.min(6, asked)); });
  const opts = {
    look: o.look || wear(), paintOn: o.paintOn, sound: o.sound, room: true, still: true, straight: true, aside: true, count: true, hint: () => { const first = !hinted; hinted = true; return first; }, again: 'PLAY AGAIN', leave: 'BACK', onAgain: wear,
    study, fifty, round: seed => { if (on()) return study.deal(on(), dice); if (all50() && opts.study50) return opts.study50.deal(dice); const d = dealChoice(seed, what, had.had, (o.stage && o.stage.state) || null); round = d.n; return { stops: d.stops, states: d.states, times: timesOf(what) }; },
    land: world => { if (what.kind !== 'land') return null; if (!lands.has(what.id)) lands.set(what.id, landFor(what.id, world)); return lands.get(what.id); },
    onHad: (kind, key) => (what.code ? had.addLand(what.id, round, key) : had.add(kind, key)),
    sure: () => { if (page && !page.sure()) return false; begun = late(); if (begun) page.paint(); return !begun; }, onHome: end => { if (!end) { o.onBack(); return; } toPage(true); },      // (the end's BACK: here again, with the list open)
    endLine: E => { best.set(what.id, Math.max(best.get(what.id) || 0, E.right)); return `Practice · Best tonight: ${best.get(what.id)}`; }, ...o.stage,
  }, stage = createStage(host, opts); fetch50();
  const H = stage.hud(); page = createStart(H.open, H.start, { loading: () => begun && late(), study: { on: () => all, rec: id => book.of(id), set: v => { begun = false; all = v; write(HOW, v ? 'study' : 'five'); stage.change(); }, over: id => { book.over(id); stage.change(); } }, what: () => what, onBack: () => o.onBack(), tap: () => { if (o.sound) { try { o.sound.play('tap'); } catch { /* polish */ } } }, onPick: c => { begun = false; what = c; write(WHAT, c.id); stage.change(); } });
  const { loaded } = stage; return Object.assign(stage, { page, loaded: () => !late() && loaded(), what: () => what, book, how: v => { all = !!v; stage.change(); page.paint(); } });
}
