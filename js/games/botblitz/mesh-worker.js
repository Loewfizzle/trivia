// BOT BLITZ — a model's maths off the page's own thread (mesh.js; asked by feed.js): { id, name, buf } → { id, g } · { id, bad }
import { cook, partsOf } from './mesh.js';

self.onmessage = e => { const { id, name, buf } = e.data; try { const g = cook(name, buf); self.postMessage({ id, g }, partsOf(g)); } catch (x) { self.postMessage({ id, bad: String((x && x.message) || x) }); } };
