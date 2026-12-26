// BOT BLITZ — THE LAB's DOOR (P4E): the loading picture first, then the lab itself (lab.js: three.js + the whole game) — as on the site, where the picture stands there at the tap.
import { createLoading } from './loading.js';

/** the picture that stands there while everything else is on its way */
export const pic = createLoading(document.body);
import('./feed.js').then(F => F.ahead());
import('./lab.js').then(() => pic.set('code', 1), e => { console.warn('the lab', e); pic.off(); document.getElementById('app').textContent = 'Can’t open the lab — check the connection, then reload.'; });
