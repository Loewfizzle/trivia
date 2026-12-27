// The look-review camera: screenshots of the title (or any URL state) at the sizes that matter, in one command.
// Replaces the throwaway _something-shots scripts. Needs scripts/serve.mjs (--emu for anything that opens a room).
//
//   node shots.mjs "<browser>" [--scenes night,day,halloween] [--sizes phones|desktop|pass|wide|ipad|sideways|desk-pass|all|390x844,412x915] [--place gr|ny|none]
//                  [--crop dock,corner,sign | --crop 0,1400,780,300] [--qs "wx=rain&force=lightning"] [--out ./shots-review]
//                  [--wait 2600] [--guest] [--preview] [--city 2] [--safe] [--tier 0|1|2] [--zoom 3 [--zx 0.5]]
// --tier: CITY 2.0 — the scene forced to that quality tier (setTier) before the shot. --zoom N: each crop's device pixels blown
//   up N × N (nearest neighbour: no blur), its width cut to 1/N around --zx (0..1 across, default the middle) — seams, ripples
//   and tubes looked at pixel by pixel. A custom crop in pt: --crop XxYxWxH (a comma separates crops).
// --page <path?query>: shoot any page of the site instead of the title (e.g. tests/integration/clouds-preview.html?looks=noon), full
//   length, once its body has data-ready (or after --wait); one shot per size, named by --name (default "page").
//   --el <selector> [--eli i]: scroll that element into view + crop to it (THE VAULT 2B — slots draw only on screen).
//   --js runs first; --scrolls N = N more shots a viewport lower each, for a page that scrolls inside its own box (THE VAULT 1A).
// --preview: shoot title-preview.html (the real title, no Firebase / emulators needed; HOST and JOIN don't open rooms there).
// --city 2: CITY 2.0, THE HARBOR (docs/harbor.md): adds &city=2 (any extra flag via --qs, e.g. "grid=1" or "force=demo");
//   --sizes harbor = the six review sizes (four phones upright, a phone sideways, desktop); --safe emulates the iPhone's
//   safe areas (62 / 34 pt upright, 21 pt at the bottom sideways); --crop stage = the near stage (the road to the dock);
//   --crop skyline = the skyline close up (above the crowns to the far quay); skyl / skyr = its left / right half (signs + neon
//   up close); logo = the NEON logo; water = the harbor's water close up (Part 4: from 60 pt above the waterline to the road).
//   bill = THE BILLBOARD close up (its lamps, the poster, the steel; M3). shop = the barbershop's front close up (FP2's lights);
//   pole = the barber pole alone (with --every 16 --count 12 --zoom 4 --dsf 3: its turn frame by frame, at an iPhone's dpr).
//   e.g. node shots.mjs "<browser>" --preview --city 2 --safe --sizes harbor --scenes day,golden,night,party,rain,snow
//
// Scenes (built in; or name=YYYY-MM-DDTHH:MM for any moment): night day ramp catch dawn first join halloween christmas
// valentine rejoin sun rain rainbow rainbow2 moonbow neonbow blossom summer autumn autumn-night winter plow owl day-bus golden
// street-party street-rain umbrellas party-line hail small-hours halloween-kids nye-sparklers door door-day party snow. --crop street: the street strip (the towers' feet down to the dock).  --crop crossing: the crosswalk close up (C4a). --crop shop: the barbershop front. "first" has no profile; --guest makes every scene a first-time visitor.
// --crop boardsky (CITY E): the full width from under the logo to the far quay — THE BOARD's background (scene board-sky, --webp q).
// --idle: the screen AT REST before the shot (the dock + the tagline faded away: title.js#goIdle, then the 1.8 s fade) — FP2's
//   street under the dock. --crop band = the band under the dock (the promenade's front edge down to the screen's foot).
// --load: FP3a — THE LOAD GATE's burst: the shots start at the navigation itself (--every ms --count n from t = 0, no wait for the
//   intro), so the reveal is seen frame by frame. --net 3g|4g: a cellular network (Fast 3G 1.6 Mbps / 150 ms; 4G 9 Mbps / 60 ms) —
//   a fresh context has no cache: a first visit on a phone. --cpu N: the CPU slowed N × (4 ≈ a phone's worst moments).
//   e.g. node shots.mjs "<browser>" --city 2 --scenes day --sizes 402x874 --load --net 3g --cpu 4 --every 250 --count 24
// --until "<expr>": SP5 — wait until the expression is truthy in the page (≤ --until-ms, 90 s) before the shot — e.g. --until "__district.harbor().speakeasy.life.boss.watch"
// --cast ms: C2 — a TRUE frame burst: a CDP screencast for ms after the wait (+ --js), every frame the page paints saved as
//   <scene>-<w>x<h>-cast-<nnn>-<t ms>.jpg (t from the cast's start) — a flicker a 200 ms screenshot burst steps over shows here
//   (e.g. the TR-3B's power coming back: --qs "force=tr3b" --js "__district.harbor().legend.start('tr3b',{at:Date.now()-32000})" --cast 9000)
// Each shot gets its own browser context (no profile leaking between shots). Files: <scene>-<w>x<h>[-<crop>].png
import puppeteer from './kit/puppeteer.mjs'; // (+ --mute-audio, the 60 fps fix: kit/puppeteer.mjs)
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { guardUrl } from './kit/live-guard.mjs';   // (FR7 FIXES B: the --wk path's guard)

const argv = process.argv.slice(2);
const BROWSER = argv[0];
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = String(opt('out', './shots-review')).replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const WAIT = Number(opt('wait', 2600));
// --every ms --count n: a burst of n shots of each scene, ms apart (motion: the lighthouse's beam, the wheel's bulb show, a boat)
const EVERY = Number(opt('every', 0)), COUNT = EVERY ? Number(opt('count', 4)) : 1;
const GUEST = !!opt('guest', false);
const PREVIEW = !!opt('preview', false);
const PLACES = { gr: '&tz=America/Detroit&at=42.96,-85.67', ny: '&tz=America/New_York', none: '' };
const PLACE = PLACES[opt('place', 'gr')] ?? PLACES.gr;
const CITY = opt('city', '') ? `&city=${opt('city')}` : '';
const SAFE = !!opt('safe', false);
const TIER = opt('tier', '') === '' ? null : Number(opt('tier')), ZOOM = Number(opt('zoom', 0)) || 0, ZX = Number(opt('zx', 0.5));
const IDLE = !!opt('idle', false);
// --sheet [cols]: DESKTOP — a burst (--every --count) laid out as ONE contact sheet per scene + size + crop (<scene>-<w>x<h>[-crop]-sheet.png),
//   each frame labelled with its time — a scene's motion judged at a glance (the frames stay too)
const SHEET = opt('sheet', false) ? (Number(opt('sheet')) || 5) : 0;
// --dsf N: the device scale factor (default 2 on a phone size, 1 on desktop) — FP2: the barber pole's frame burst at dpr 3 (an iPhone)
const DSF = Number(opt('dsf', 0)) || 0;
// --webp q (CITY E): each crop saved as WebP at quality q (a still the site ships — THE BOARD's background) instead of a PNG
const WEBP = Number(opt('webp', 0)) || 0;
const EXTRA = opt('qs', '') ? `&${opt('qs')}` : '';
// --when 2026-10-26T06:00:30: every scene at that moment instead of its own (8b1: a worker's show, a wildlife moment)
const WHEN = opt('when', '') || '';
const LOAD = !!opt('load', false), NET = { '3g': { latency: 150, down: 1.6e6, up: 0.75e6 }, '4g': { latency: 60, down: 9e6, up: 3e6 } }[opt('net', '')] || null, CPU = Number(opt('cpu', 0)) || 0;
// (DESKTOP, Nov 2 — THE STANDING RULE: every pass checks ONE desktop size (desktop = 1440×900) beside the three phone widths; sideways +
//  og = THE LINK-PREVIEW IMAGE (1200 × 630 — saved as assets/og.jpg, JPEG q92 ≤ 300 KB — FRIENDS B; SHELL 2.0 B2)
//  iPad only in a desktop pass + FR6: wide = the big monitors, ipad = upright + sideways, sideways = two phones on their side, desk-pass = all)
const SIZE_SETS = { phones: '390x844,393x852,430x932,412x915', desktop: '1440x900', all: '390x844,393x852,430x932,412x915,1440x900', quick: '390x844,1440x900', harbor: '390x844,402x874,412x915,430x932,874x402,1440x900',
  pass: '390x844,402x874,430x932,1440x900', wide: '1920x1080,2560x1080,1280x720', ipad: '820x1180,1180x820', sideways: '874x402,932x430', 'desk-pass': '1440x900,1920x1080,2560x1080,1280x720,820x1180,1180x820,874x402',
  // SHELL 2.0 B2 — THE LINK-PREVIEW IMAGE (assets/og.jpg since FRIENDS B — the shot re-encoded JPEG q92, ≤ 300 KB; 1200 × 630): --preview --city 2 --sizes og --idle --scenes og=2026-06-12T22:30 (a plain summer night, no holiday)
  og: '1200x630' };
const SIZES = String(SIZE_SETS[opt('sizes', 'quick')] || opt('sizes')).split(',').map(s => s.split('x').map(Number));
// [when, options] — dates are Grand Rapids' 19 Oct 2026 unless the scene is a holiday
const SCENE = {
  night: ['2026-10-19T22:30'], day: ['2026-10-19T13:30'], ramp: ['2026-10-19T18:20'], catch: ['2026-10-19T18:56'],
  dawn: ['2026-10-20T08:20'], first: ['2026-10-19T22:30', { guest: true }], join: ['2026-10-19T22:30', { act: 'join' }],
  halloween: ['2026-10-31T21:30'], christmas: ['2026-12-24T21:30'], valentine: ['2027-02-14T21:00'],
  rejoin: ['2026-10-19T22:30', { act: 'rejoin' }], sun: ['2026-10-19T13:30', { act: 'sun' }], rain: ['2026-10-19T22:30', { qs: 'wx=rain' }],
  // RAINBOWS (forced: they fade in over 8 s — use --wait 10000; the fade itself: --wait 4500)
  rainbow: ['2026-10-19T17:15', { qs: 'force=rainbow' }], rainbow2: ['2026-10-19T17:15', { qs: 'force=rainbow2' }],
  moonbow: ['2026-10-26T22:00', { qs: 'force=moonbow' }], neonbow: ['2026-10-23T22:30', { qs: 'force=neonbow' }],
  // THE STREET (lamps + trees through the year, buses, the stop light, plows, shadows, the street's party night)
  blossom: ['2026-04-05T20:30'], summer: ['2026-07-10T22:15'], autumn: ['2026-10-24T16:30', { qs: 'wind=11&force=gust' }],
  'autumn-night': ['2026-10-24T22:00'], winter: ['2026-12-18T19:00'], plow: ['2027-01-15T19:00', { qs: 'wx=snow&force=plow' }],
  owl: ['2026-10-22T01:10', { qs: 'force=owl' }], 'day-bus': ['2026-10-20T11:00', { qs: 'force=bus' }], dogwalk: ['2026-10-30T19:12', { qs: 'wx=clear&force=dogwalk' }], 'dogwalk-day': ['2026-10-30T11:00', { qs: 'wx=clear&force=dogwalk' }], golden: ['2026-10-20T18:15'],   // (HOTFIX Oct 29: dogwalk + dogwalk-day — the dog's eased turn, --cast)
  'street-party': ['2026-10-23T23:00', { qs: 'force=partybus,chase' }], 'street-rain': ['2026-10-23T23:00', { qs: 'wx=rain&force=partybus' }],
  // THE STREET, Part 2 (the people)
  umbrellas: ['2026-10-21T21:30', { qs: 'wx=rain&force=peds,umbrellas' }], 'party-line': ['2026-10-23T23:15', { qs: 'force=line,door' }],
  hail: ['2026-10-21T21:30', { qs: 'force=hail,peds' }], 'small-hours': ['2026-10-22T03:00'], 'halloween-kids': ['2026-10-31T19:30', { qs: 'force=halloween-kids' }],
  // NIGHT-A — THE NIGHT LIGHT's review set (compare with --qs light=old | light=new): a plain Thursday, a party peak, a wet night, Halloween,
  // a Thanksgiving build-up night (the harvest display), a snowy night, the dusk as the lamps catch
  'na-night': ['2026-10-29T22:00', { qs: 'wx=clear' }], 'na-party': ['2026-10-24T23:00', { qs: 'wx=clear' }], 'na-wet': ['2026-10-29T22:00', { qs: 'wx=rain' }],
  'na-halloween': ['2026-10-31T21:30', { qs: 'wx=clear' }], 'na-thanks': ['2026-11-19T21:00', { qs: 'wx=clear' }], 'na-snow': ['2026-12-18T21:00', { qs: 'wx=snow' }],
  'na-dusk': ['2026-10-29T19:05', { qs: 'wx=clear' }],
  // party nights (a Saturday at the peak) and real snow — both cities
  party: ['2026-10-24T23:00'], snow: ['2026-12-18T21:00', { qs: 'wx=snow' }],
  // THE WATER (City 2.0, Part 4): a calm night (a crisp mirror), a windy one (broken columns), the moon's path (a waxing gibbous
  // high in the south-east at 21:00 on Oct 24), sunset's gold path
  calm: ['2026-10-19T22:30', { qs: 'wind=0.5' }], windy: ['2026-10-19T22:30', { qs: 'wind=13' }], moon: ['2026-10-25T20:30', { qs: 'wind=3' }], sunset: ['2026-10-20T18:30', { qs: 'wind=3' }],
  'nye-sparklers': ['2027-01-01T00:01'], door: ['2026-10-21T22:00', { qs: 'force=door,hint' }], 'door-day': ['2026-10-21T13:00'],
  // CITY 2.0, Part 6a — THE EVERYDAY SKY (each forced piece; wait: how long it flies before the shot). --crop sky = the sky lanes
  'sky-day': ['2026-10-21T13:00', { qs: 'force=planes' }], 'sky-night': ['2026-10-21T22:00', { qs: 'force=approach' }],
  'sky-golden': ['2026-10-20T18:20', { qs: 'force=planes' }],
  banner: ['2026-10-21T13:00', { qs: 'force=banner&text=FRESH%20LEMONADE|AT%20THE%20PIER', wait: 15000 }],
  skywrite: ['2026-10-21T13:00', { qs: 'force=skywrite&text=HELLO&wind=2', wait: 26000 }],
  skytype: ['2026-10-21T13:00', { qs: 'force=skytype&text=HAPPY%20BIRTHDAY%20STEVE&wind=2', wait: 24000 }],
  helicopter: ['2026-10-21T22:00', { qs: 'force=helicopter', wait: 20000 }], 'helicopter-day': ['2026-10-21T13:00', { qs: 'force=helicopter', wait: 20000 }],
  'balloons-dawn': ['2026-10-21T08:40', { qs: 'force=balloons&wind=1', wait: 9000 }], 'balloons-dusk': ['2026-07-10T21:20', { qs: 'force=balloon-festival&wind=1', wait: 9000 }],
  gulls: ['2026-10-21T15:00', { wait: 4000 }], geese: ['2026-10-21T15:00', { qs: 'force=geese', wait: 14000 }], swifts: ['2026-07-10T21:25', { qs: 'force=swifts,bats-dusk', wait: 6000 }],
  moonrise: ['2026-10-26T19:40'], harvest: ['2026-09-26T20:05'], crescent: ['2026-11-14T19:30'], 'crescent-dawn': ['2026-10-07T06:00'], eclipse: ['2026-10-26T22:30', { qs: 'force=eclipse', wait: 20000 }],
  aurora: ['2026-10-21T23:30', { qs: 'force=aurora', wait: 5000 }],
  // CITY 2.0 — THE DAY PASS (Oct 22 2026, Grand Rapids): morning, high noon, afternoon, golden hour, a fair-weather + an overcast day,
  // and the night + the party to compare side by side (--sizes 402x874 --crop skyl,skym,skyr)
  'd-morn': ['2026-10-22T09:00'], 'd-noon': ['2026-10-22T12:30'], 'd-aft': ['2026-10-22T16:00'], 'd-golden': ['2026-10-22T18:20'],
  'd-clouds': ['2026-10-22T13:00', { qs: 'wx=clouds' }], 'd-overcast': ['2026-10-22T13:00', { qs: 'wx=overcast' }],
  'd-night': ['2026-10-22T22:00'], 'd-party': ['2026-10-24T23:00'],
  // FP2 (Oct 24): the party's earlier night (the warm-up from 8:30, the peak from 9:30) + spring noon (the crabapple's blossom)
  'fp-warm': ['2026-10-24T20:45'], 'fp-peak': ['2026-10-24T21:45'], 'fp-spring': ['2026-10-22T12:30', { qs: 'force=season-spring' }],
  // (8a — the trees through a season, by the real date: the crabapple's buds, its full blossom, the maples' late autumn thinning)
  'tr-bud': ['2026-04-16T11:00'], 'tr-bloom': ['2026-05-05T11:00'], 'tr-early': ['2026-10-01T11:00'], 'tr-late': ['2026-11-15T11:00'],
  // (7a §0: the title's ☰ menu open — the split corners: it drops from the top-left)
  'menu-open': ['2026-10-22T22:00', { act: 'menu' }],
  // PLAY NOW (Nov 13): the dock's PLAY → THE GAMES SHELF; each game's CARD; a solo run's podium foot (PLAY AGAIN + BACK TO THE CITY)
  // (CITY PASS 2 — THE ROOF BOARD turns the newest 8 games (+ the champion): --crop bill --every 8000 --count 6; the board-<face>-<look> scenes below
  //  hold it on ONE face for the look review — e.g. --scenes board-sideways-night,board-champ-3-day --crop bill)
  'tri-bl-night': ['2026-12-26T21:30', { qs: 'wx=clear&force=trivision,no-hints' }], 'tri-bl-day': ['2026-12-26T13:30', { qs: 'wx=clear&force=trivision,no-hints' }],   // (BORDERLINE's day: its face first, HOLD'EM off)
  'tri-night': ['2026-12-20T21:30', { qs: 'wx=clear&force=trivision,board-champ,no-hints' }], 'tri-day': ['2026-12-20T13:30', { qs: 'wx=clear&force=trivision,board-champ,no-hints' }],
  // (THE CITY POLISH PASS: THE BOARD's sideways tab row — opened on XP (the left end) + on HIGH RISE (the right end: scrolled into view))
  'bd-tabs-xp': ['2026-11-10T20:30', { act: 'board', game: 'xp' }], 'bd-tabs-hr': ['2026-11-10T20:30', { act: 'board', game: 'highrise' }], 'bd-tabs-jw': ['2026-11-10T20:30', { act: 'board', game: 'jaywalk' }],
  'pn-shelf': ['2026-11-10T20:30', { act: 'shelf' }], 'pn-prism': ['2026-11-10T20:30', { act: 'card', game: 'prism' }],
  'pn-overclock': ['2026-11-10T20:30', { act: 'card', game: 'overclock' }], 'pn-holdem': ['2026-11-10T20:30', { act: 'card', game: 'holdem' }],
  'pn-podium': ['2026-11-10T20:30', { act: 'solo-podium', game: 'prism' }],
  // (THE JAYWALK GO-LIVE PASS: its card, night + day; HOW TO PLAY on its tab — act help = ui/help.js#openHelp(game))
  'pn-jaywalk': ['2026-11-10T20:30', { act: 'card', game: 'jaywalk' }], 'pn-jaywalk-day': ['2026-11-10T13:30', { act: 'card', game: 'jaywalk' }],
  'jw-help': ['2026-11-10T20:30', { act: 'help', game: 'jaywalk' }], 'jw-help-day': ['2026-11-10T13:30', { act: 'help', game: 'jaywalk' }], 'jw-help-end': ['2026-11-10T20:30', { act: 'help', game: 'jaywalk', end: true }],
  // (HIGH RISE's GO-LIVE: the shelf, its card night + day, HOW TO PLAY on its tab + its end)
  'pn-highrise': ['2026-11-10T20:30', { act: 'card', game: 'highrise' }], 'pn-highrise-day': ['2026-11-10T13:30', { act: 'card', game: 'highrise' }],
  'hr-help': ['2026-11-10T20:30', { act: 'help', game: 'highrise' }], 'hr-help-day': ['2026-11-10T13:30', { act: 'help', game: 'highrise' }], 'hr-help-end': ['2026-11-10T20:30', { act: 'help', game: 'highrise', end: true }],
  // (SIDEWAYS P4D — THE CHEVRONS: its card on the shelf night + day (a preview game: on localhost the shelf lists it) + HOW TO PLAY's tab)
  'pn-sideways': ['2026-11-10T20:30', { act: 'card', game: 'sideways', owner: true }], 'pn-sideways-day': ['2026-11-10T13:30', { act: 'card', game: 'sideways', owner: true }],
  // (SIDEWAYS P5B — THE CHEVRONS TILE beside FREEFALL's + JAYWALK's cards, night + day)
  'pn-freefall': ['2026-11-10T20:30', { act: 'card', game: 'freefall' }], 'pn-freefall-day': ['2026-11-10T13:30', { act: 'card', game: 'freefall' }],
  'pn-borderline': ['2026-12-26T20:30', { act: 'card', game: 'borderline' }], 'pn-borderline-day': ['2026-12-26T13:30', { act: 'card', game: 'borderline' }], 'bl-shelf': ['2026-12-26T20:30', { act: 'shelf' }], 'bl-shelf-day': ['2026-12-26T13:30', { act: 'shelf' }], 'bl-help': ['2026-12-26T20:30', { act: 'help', game: 'borderline' }],
  // (THE ROOF SIGNS — COAST CLEAR's new lighthouse on its real screens: the card, the list, HOW TO PLAY)
  'pn-glowany': ['2026-12-27T20:30', { act: 'card', game: 'glowany' }], 'pn-glowany-day': ['2026-12-27T13:30', { act: 'card', game: 'glowany' }], 'ga-help': ['2026-12-27T20:30', { act: 'help', game: 'glowany' }], 'ga-help-day': ['2026-12-27T13:30', { act: 'help', game: 'glowany' }],
  'pn-ccsolo': ['2026-12-27T20:30', { act: 'card', game: 'ccsolo' }], 'pn-ccsolo-day': ['2026-12-27T13:30', { act: 'card', game: 'ccsolo' }], 'cc-shelf': ['2026-12-27T20:30', { act: 'shelf' }], 'cc-shelf-day': ['2026-12-27T13:30', { act: 'shelf' }], 'cc-help': ['2026-12-27T20:30', { act: 'help', game: 'ccsolo' }], 'cc-help-day': ['2026-12-27T13:30', { act: 'help', game: 'ccsolo' }],
  'pn-shelf-owner': ['2026-11-10T20:30', { act: 'shelf', owner: true }], 'pn-shelf-owner-day': ['2026-11-10T13:30', { act: 'shelf', owner: true }],
  'sw-help': ['2026-11-10T20:30', { act: 'help', game: 'sideways' }], 'sw-help-day': ['2026-11-10T13:30', { act: 'help', game: 'sideways' }],
  // (FREEFALL F5C: HOW TO PLAY on its tab — the city's night + day behind the sheet)
  // (THE END-BOARD SWITCH-ON — ONE ICON PER GAME: HOW TO PLAY's tabs = the neon marks; PRISM DROP's + HOLD'EM's tab night + day)
  'pd-help': ['2026-11-10T20:30', { act: 'help', game: 'prism' }], 'pd-help-day': ['2026-11-10T13:30', { act: 'help', game: 'prism' }], 'he-help': ['2026-11-10T20:30', { act: 'help', game: 'holdem' }],
  'ff-help': ['2026-11-10T20:30', { act: 'help', game: 'freefall' }], 'ff-help-day': ['2026-11-10T13:30', { act: 'help', game: 'freefall' }], 'ff-help-end': ['2026-11-10T20:30', { act: 'help', game: 'freefall', end: true }],
  // (PD-6 — THE SOLO PODIUM FITS: the podium AS IT LANDS (no scroll) — Safari WITH its toolbars = --sizes 390x650,402x690,430x746 (no --safe):
  //  PRISM DROP's solo (night + day, SCORE RUSH + SURVIVAL), OVERCLOCK's solo, a ROOM OF ONE (HOST → play alone); the multiplayer podium untouched)
  'pd6-pod': ['2026-11-10T20:30', { act: 'solo-podium', game: 'prism', top: 1 }], 'pd6-pod-day': ['2026-11-10T13:30', { act: 'solo-podium', game: 'prism', top: 1 }],
  'pd6-pod-surv': ['2026-11-10T20:30', { act: 'solo-podium', game: 'prism', top: 1, mode: 'survival' }],
  'pd6-pod-oc': ['2026-11-10T20:30', { act: 'solo-podium', game: 'overclock', top: 1 }], 'pd6-pod-oc-day': ['2026-11-10T13:30', { act: 'solo-podium', game: 'overclock', top: 1 }],
  'pd6-pod-one': ['2026-11-10T20:30', { act: 'solo-podium', game: 'prism', top: 1, one: 1 }],
  'wo-sheet': ['2026-11-10T20:30', { act: 'whos-on' }], 'wo-sheet-4': ['2026-11-10T20:30', { act: 'whos-on', long: 1 }],   // (THE POOL FIXES Group 3: WHO'S ON — two rows, the city + a room, a fake answer)
  // (THE ROOM NOTE — the owner's add-on, Nov 13: a guest in a room while PRISM DROP is on (stepped out: the one-line WATCH pill + its ×) · the
  //  host's room 8 minutes from its idle close (the pill, no ×) — needs serve.mjs --emu + the emulators; the room built through the emulator's REST)
  'rn-watch': ['2026-11-10T20:30', { act: 'room-note', kind: 'live' }], 'rn-watch-day': ['2026-11-10T13:30', { act: 'room-note', kind: 'live' }],
  'rn-idle': ['2026-11-10T20:30', { act: 'room-note', kind: 'idle' }], 'rn-idle-day': ['2026-11-10T13:30', { act: 'room-note', kind: 'idle' }],
  'rn-idle-mid': ['2026-11-10T20:30', { act: 'room-note', kind: 'idle', mid: 1 }],
  // CITY H1 — LEAVE ON THE DOCK: the host's dock (the LEAVE ring + GUESTS glowing alone) · THE LEAVE SHEET · GUESTS with INVITE on top · ☰ in a room
  //  (LEAVE first) · the REMATCH ring (RE / MATCH) + GAMES breathing · the chat's squared quick replies — night + day
  'h1-dock': ['2026-11-10T20:30', { act: 'room-h1', kind: 'dock' }], 'h1-dock-day': ['2026-11-10T13:30', { act: 'room-h1', kind: 'dock' }],
  'h1-leave': ['2026-11-10T20:30', { act: 'room-h1', kind: 'leave' }], 'h1-leave-day': ['2026-11-10T13:30', { act: 'room-h1', kind: 'leave' }],
  'h1-guests': ['2026-11-10T20:30', { act: 'room-h1', kind: 'guests' }], 'h1-guests-day': ['2026-11-10T13:30', { act: 'room-h1', kind: 'guests' }],
  'h1-menu': ['2026-11-10T20:30', { act: 'room-h1', kind: 'menu' }], 'h1-menu-day': ['2026-11-10T13:30', { act: 'room-h1', kind: 'menu' }],
  'h1-rematch': ['2026-11-10T20:30', { act: 'room-h1', kind: 'rematch' }], 'h1-rematch-day': ['2026-11-10T13:30', { act: 'room-h1', kind: 'rematch' }],
  'h1-chat': ['2026-11-10T20:30', { act: 'room-h1', kind: 'chat' }], 'h1-chat-day': ['2026-11-10T13:30', { act: 'room-h1', kind: 'chat' }],   // (+ a guest mid-daily: the PLAY ring's MID-DAILY line — the pill lifts over it)
  'pn-shelf-day': ['2026-11-10T13:30', { act: 'shelf' }], 'pn-overclock-day': ['2026-11-10T13:30', { act: 'card', game: 'overclock' }],   // (THE POOL FIXES 0a: OVERCLOCK's icon by day)
  'pn-prism-day': ['2026-11-10T13:30', { act: 'card', game: 'prism' }], 'pn-holdem-day': ['2026-11-10T13:30', { act: 'card', game: 'holdem' }],   // (THE LEGENDS PASS: every game card's tile = its neon mark, by day)
  // (the owner's add-on: SHARE YOUR RUN — the card drawn on the phone, shown at Messages size + full; a real PRISM DROP run by the test bot, night + day)
  'pn-share-night': ['2026-11-10T20:30', { act: 'share-card', game: 'prism', look: 'night' }], 'pn-share-day': ['2026-11-10T13:30', { act: 'share-card', game: 'prism', look: 'day' }],
  'pn-share-oc': ['2026-11-10T20:30', { act: 'share-card', game: 'overclock', look: 'night' }], 'pn-share-oc-day': ['2026-11-10T13:30', { act: 'share-card', game: 'overclock', look: 'day' }],
  // CITY 2.0 — SKY POLISH (Oct 23 2026): the owner's review list (--sizes 402x874 --crop sky,skyl3,skym,skyr3); sp-plane: a forced
  // airliner with its contrail; sp-cirrus / sp-veil: the high cloud by its height (&wx=cirrus / &wx=veil — the moon's 22° halo)
  'sp-morn': ['2026-10-22T09:00'], 'sp-noon': ['2026-10-22T12:30'], 'sp-cloudy': ['2026-10-22T13:00', { qs: 'wx=clouds' }],
  'sp-overcast': ['2026-10-22T13:00', { qs: 'wx=overcast' }], 'sp-golden': ['2026-10-22T18:20', { qs: 'wx=clouds' }],
  'sp-sunset': ['2026-10-22T18:45', { qs: 'wx=clouds' }], 'sp-dawn': ['2026-10-23T07:45'], 'sp-night': ['2026-10-22T22:00', { qs: 'wx=clouds' }],
  'sp-party': ['2026-10-24T23:00', { qs: 'wx=clouds' }], 'sp-plane': ['2026-10-22T11:00', { qs: 'force=planes', wait: 16000 }],
  'sp-cirrus': ['2026-10-22T11:00', { qs: 'wx=cirrus' }], 'sp-cirrus-set': ['2026-10-22T18:45', { qs: 'wx=cirrus' }], 'sp-veil': ['2026-10-26T23:30', { qs: 'wx=veil' }],
  // CITY 2.0 — THE PREVIEW PANEL (the owner's test remote; --city 2 --preview): the sheet open (JUST ME / EVERYONE, events on,
  // scrolled down to the time + weather, the bottom with the tools). PART 7a §0: the categories — cats: the open ones (none = all
  // collapsed; '*' = every one); panel-on: two open with things on; panel-dots: collapsed, the dots + what's on; panel-end: all open, the bottom
  panel: ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel' }], 'panel-on': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', cats: ['sky', 'signs'], on: { force: ['drones', 'spell', 'neon-scheme'], text: 'HI THERE', show: 'heart', colours: 'ff2e97,2ee6ff', scheme: 'halloween' } }],
  'panel-dots': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', on: { force: ['aurora', 'road-pass', 'neon-scheme'], scheme: 'halloween', wx: 'rain', when: '2026-10-24T23:00', speed: 20 } }],
  'panel-all': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', mode: 'all', cats: ['time'] }], 'panel-time': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', cats: ['time', 'weather'], on: { wx: 'snow' } }],
  'panel-end': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', scroll: 1, mode: 'all', cats: '*' }],
  // (9d: the rows with their hint lines — the WINTER section open, scrolled to it)
  'panel-rows': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', cats: ['winter'], scroll: 0.72 }],
  'panel-towers': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', cats: ['lights'], scroll: 0.36, on: { force: ['spell'], text: 'HAPPY BIRTHDAY SAM &', tower: 'wordA,wordB,wordV' } }],
  // C2 — THE PANEL REWORK (full screen, nine sections): the legendaries + the people open; LIGHTS + MUSIC with the party on. The search
  // and the 3-2-1 chip: --js "__district.remote().search('rain')" / --js "__district.remote().close(), __district.remote().previewCountdown('me', 3)"
  'panel-legend': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', cats: ['legendary', 'people'], on: { force: ['ufo', 'work-milk'] } }],
  'panel-lights': ['2026-10-22T21:30', { qs: 'panel=1', act: 'panel', cats: ['lightsmusic'], on: { party: 'on', scene: 'climb+crowns', force: ['searchlights'] } }],
  // THE UFO BAKE (the abduction's craft from sebslom's model; &ufo=classic = the hand-drawn saucer): held at a second of the event
  // (&lgs) — the approach, the hover as the beam opens, the lift, the exit; -classic the same moment hand-drawn; -pumpkin beside the
  // giant ₿ pumpkin (SP6's spot). --crop ufo = the craft close up at its real size (no zoom: the phone rule)
  'ufo-approach': ['2026-09-15T23:00', { qs: 'force=ufo&lgs=3' }], 'ufo-hover': ['2026-09-15T23:00', { qs: 'force=ufo&lgs=7' }],
  'ufo-lift': ['2026-09-15T23:00', { qs: 'force=ufo&lgs=14' }], 'ufo-leave': ['2026-09-15T23:00', { qs: 'force=ufo&lgs=25.4' }],
  'ufo-classic': ['2026-09-15T23:00', { qs: 'force=ufo&lgs=7&ufo=classic' }], 'ufo-lift-classic': ['2026-09-15T23:00', { qs: 'force=ufo&lgs=14&ufo=classic' }],
  'ufo-pumpkin': ['2026-10-29T22:00', { qs: 'force=ufo&lgs=14' }],
  // CITY E — THE BOARD's BACKGROUND (assets/board-sky.webp): a plain clear Tuesday night in June (no holiday dressing, no party, no show), the
  // promenade + the roof empty, no legendary; act 'bare' hides every page layer but the city's canvases (no logo, no dock, no corners).
  //   CITY H2 — LAYOUT B's SHORT STRIP: the city at 760 × 520 (JAY / WALK, OVER / CLOCK, HOLDEM + PRISM in ONE line — no named sign under the
  //   title, none cut at a desk; the signs ALL LIT — a moment the JAY / WALK sign isn't mid-flicker: check it):
  //   node shots.mjs "<browser>" --preview --city 2 --sizes 760x520 --dsf 2 --idle --wait 4200 --scenes board-sky --crop skyline --webp 74 --out <dir>
  'board-sky': ['2026-06-09T23:20', { qs: 'wx=clear&wind=1&force=no-people,no-legend', act: 'bare' }],
  drones: ['2026-10-21T22:00', { qs: 'force=drones&text=HELLO&show=heart', wait: 26000 }], 'drones-launch': ['2026-10-21T22:00', { qs: 'force=drones&text=HELLO&show=heart', wait: 9000 }], 'drones-text': ['2026-10-21T22:00', { qs: 'force=drones&text=HELLO&show=heart', wait: 40000 }],
};
// CITY PASS 2 — THE ROOF BOARD's LOOK REVIEW: every face held still (&force=board-face&face=…) by night, by day and in falling snow; the champion's five
// styles with a 12-letter name (&force=board-champ&champ=…; --qs "champ=SHORT" for another) — e.g. --scenes board-holdem-snow --crop bill
for (const f of ['ccsolo', 'botblitz', 'glowany', 'borderline', 'sideways', 'freefall', 'highrise', 'jaywalk', 'holdem', 'champ-0', 'champ-1', 'champ-2', 'champ-3', 'champ-4'])
  for (const [look, when, wx] of [['night', '2026-12-20T21:30', 'clear'], ['day', '2026-12-20T13:30', 'clear'], ['snow', '2026-12-18T21:00', 'snow']])
    SCENE[`board-${f}-${look}`] = [when, { qs: `wx=${wx}&force=board-face,board-champ,no-hints&face=${f}&champ=CHAMPIONNAME` }];
const scenes = String(opt('scenes', 'night,day')).split(',').filter(Boolean).map(s => {
  const [name, when] = s.split('=');
  if (when) return [name, when, {}];
  if (!SCENE[name]) throw new Error(`unknown scene "${name}" (known: ${Object.keys(SCENE).join(' ')}, or name=YYYY-MM-DDTHH:MM)`);
  return [name, SCENE[name][0], SCENE[name][1] || {}];
});
const CROPS = String(opt('crop', '') || '').split(',').filter(Boolean);
// crop presets: an element's box, padded (the dock: the whole group; the corner: both buttons; the sign: logo + tagline)
const PRESET = { dock: ['.nd-actions', 24], corner: ['.menu-btn, .music-btn', 10], sign: ['.nd-sign', 16] };

const sleep = ms => new Promise(r => setTimeout(r, ms));
// --zoom: the shot's own pixels drawn N × N on a page of their own (image-rendering: pixelated — no blur) and shot again
async function magnify(ctx, buf, k, path) {
  buf = Buffer.from(buf);   // (ATM-B: newer puppeteer hands back a Uint8Array)
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20), q = await ctx.newPage();
  await q.setViewport({ width: w * k, height: h * k, deviceScaleFactor: 1 });
  await q.setContent(`<body style="margin:0;background:#000"><img src="data:image/png;base64,${buf.toString('base64')}" style="display:block;width:${w * k}px;height:${h * k}px;image-rendering:pixelated"></body>`);
  await q.waitForFunction(() => document.images[0].complete);
  await q.screenshot({ path }); await q.close();
}
const PAGE = opt('page', '');
// --wk (THE VAULT 2A): a --page shot in WEBKIT (Safari's engine — Playwright 1.56 in ~/wk or WK_PLAYWRIGHT) as an iPhone: isMobile + touch,
// --dsf (default 3); --every / --count bursts the whole viewport (no crops). Judges LOOKS (headless WebKit on Windows runs ~10 fps).
if (PAGE && process.argv.includes('--wk')) {
  const { homedir } = await import('node:os'); const { join: pj } = await import('node:path'); const { pathToFileURL } = await import('node:url');
  const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || pj(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  const wb = await webkit.launch();
  for (const [w, h] of SIZES) {
    const ctx = await wb.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: DSF || 3, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto(guardUrl(`${BASE}/${String(PAGE).replace(/^\/+/, '')}`, 'shots --wk'));   // (FR7 FIXES B: THE LIVE-SITE GUARD on the WebKit path too)
    await p.waitForFunction(() => document.body && document.body.dataset.ready, null, { timeout: 60000 }).catch(() => {});
    await sleep(opt('wait', 0) ? WAIT : 1200);
    // (OC8: --js on a WebKit --page too — open an app screen (setup, the profile, THE BOARD) before the shot, as the Chromium --page does)
    if (opt('js', '')) { await p.evaluate(String(opt('js'))).catch(e => console.log('JS', e.message)); await sleep(Number(opt('js-wait', 1500))); }
    for (let k = 0; k < (EVERY ? COUNT : 1); k++) {
      await p.screenshot({ path: `${OUT}${opt('name', 'page')}-wk-${w}x${h}${EVERY ? `-${String(k).padStart(2, '0')}` : ''}.png`, fullPage: !EVERY });
      if (EVERY && k < COUNT - 1) await sleep(EVERY);
    }
    await ctx.close();
  }
  console.log(`${SIZES.length} WebKit page shot(s) in ${OUT}`);
  await wb.close(); process.exit(0);
}
// (BOT BLITZ P1: a --fps run is a TIMING run — it takes the machine for itself: kit/run-lock.mjs — and it draws on the REAL
//  compositor, as load-frames / vault-bench do: the software one reads a whole WebGL canvas back every frame, and --cpu multiplies that wait)
const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'], timing: !!opt('fps', 0), realCompositor: !!opt('fps', 0) });
if (PAGE) {
  for (const [w, h] of SIZES) {
    const p = await browser.newPage();
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.setViewport({ width: w, height: h, deviceScaleFactor: DSF || 1 });   // (11a-1: --dsf on a --page too)
    // (THE PASSWORD LOOK PASS 1 — --safe on a --page: the iPhone's notch + home bar as the page's --safe-t / --safe-b — the home-screen app's view)
    if (SAFE && h > w) await p.evaluateOnNewDocument(() => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':root{--safe-t:47px !important;--safe-b:34px !important}'; document.head.appendChild(s); }); });
    await p.goto(`${BASE}/${String(PAGE).replace(/^\/+/, '')}`);
    await p.waitForFunction(() => document.body && document.body.dataset.ready, { timeout: 60000 }).catch(() => {});
    await sleep(opt('wait', 0) ? WAIT : 300);
    // (OC2 — THE MOTION PROOF: --cast <ms> on a --page = a CDP screencast of every painted frame for that long, STARTED BEFORE --js (so --js
    //  can start the motion being filmed); --strip N = N frames evenly spaced in time, one labelled row (<name>-<w>x<h>-strip.png);
    //  --webm = the frames encoded at their real times into <name>-<w>x<h>.webm (MediaRecorder in the browser — no ffmpeg needed))
    const PCAST = Number(opt('cast', 0)) || 0;
    let castClip = null;
    if (PCAST && opt('cast-el', '')) {
      const pad = Number(opt('cast-pad', 14));
      castClip = await p.evaluate((sel, pad, W, H) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const x = Math.max(0, r.left - pad), y = Math.max(0, r.top - pad); return { x, y, width: Math.min(W - x, r.width + 2 * pad), height: Math.min(H - y, r.height + 2 * pad) }; }, String(opt('cast-el')), pad, w, h).catch(() => null);
      if (!castClip) console.log('cast-el: no element for', opt('cast-el'));
    }
    if (PCAST) {
      const frames = [], cdp = await p.target().createCDPSession(), t0 = Date.now();
      cdp.on('Page.screencastFrame', f => { frames.push({ t: Date.now() - t0, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1, maxWidth: w * (DSF || 1), maxHeight: h * (DSF || 1) });
      if (opt('js', '')) await p.evaluate(String(opt('js', ''))).catch(e => console.log('JS', e.message));
      await sleep(PCAST); await cdp.send('Page.stopScreencast');
      const base = `${OUT}${opt('name', 'page')}-${w}x${h}`;
      console.log(`${opt('name', 'page')} ${w}x${h}: ${frames.length} frames in ${PCAST} ms`);
      const q = await browser.newPage();
      const STRIP = Number(opt('strip', 0)) || 0;
      // (OC4 — --cast-el <selector> [--cast-pad pt]: the strip CROPPED to that element (its rect when the cast started, + the pad) at REAL
      //  size (1 pt = 1 px of the strip, × --dsf) — a crack on a 56-pt tile judged the way the phone shows it; --cast-from ms: the strip's
      //  frames from then on (the motion, not the wait before it))
      if (STRIP && frames.length) {
        const FROM = Number(opt('cast-from', 0)) || 0, SPAN = PCAST - FROM;
        const pickAt = i => { const t = FROM + (SPAN * i) / Math.max(1, STRIP - 1); return frames.reduce((b, f) => (Math.abs(f.t - t) < Math.abs(b.t - t) ? f : b)); };
        const sel = Array.from({ length: STRIP }, (_, i) => pickAt(i));
        const D = DSF || 1;
        const cr = castClip ? castClip : { x: 0, y: 0, width: w, height: h };
        const k = castClip ? D : Math.min(1, 2400 / (STRIP * w)) * 1;
        const fw = cr.width * k, fh = cr.height * k;
        await q.setViewport({ width: Math.ceil(STRIP * (fw + 6)), height: Math.ceil(fh + 24), deviceScaleFactor: 1 });
        await q.setContent(`<body style="margin:0;background:#111;display:flex;font:13px monospace;color:#ccc">${sel.map(f => `<div style="margin:0 3px"><div style="height:20px">${f.t} ms</div><div style="width:${fw}px;height:${fh}px;overflow:hidden;position:relative"><img src="data:image/jpeg;base64,${f.data}" style="position:absolute;left:${-cr.x * k}px;top:${-cr.y * k}px;display:block;width:${w * k}px;height:${h * k}px"></div></div>`).join('')}</body>`);
        await q.waitForFunction(() => [...document.images].every(i => i.complete));
        await q.screenshot({ path: `${base}-strip.png` });
      }
      if (opt('webm', false) && frames.length) {
        await q.goto('about:blank');
        const b64 = await q.evaluate(async (fr, W, H) => {
          const c = document.createElement('canvas'); c.width = W; c.height = H; document.body.append(c); const g = c.getContext('2d');
          const imgs = await Promise.all(fr.map(f => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/jpeg;base64,${f.data}`; })));
          const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
          const rec = new MediaRecorder(c.captureStream(60), { mimeType: mime, videoBitsPerSecond: 8e6 }), parts = [];
          rec.ondataavailable = e => parts.push(e.data);
          g.drawImage(imgs[0], 0, 0, W, H); rec.start();
          const t0 = performance.now(), end = fr[fr.length - 1].t + 400;
          await new Promise(res => { let k = 0; const tick = () => { const t = performance.now() - t0; while (k < fr.length - 1 && fr[k + 1].t <= t) k++; g.drawImage(imgs[k], 0, 0, W, H); if (t < end) requestAnimationFrame(tick); else res(); }; tick(); });
          rec.stop(); await new Promise(r => { rec.onstop = r; });
          const buf = new Uint8Array(await new Blob(parts, { type: 'video/webm' }).arrayBuffer());
          let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          return btoa(s);
        }, frames, w * (DSF || 1), h * (DSF || 1));
        writeFileSync(`${base}.webm`, Buffer.from(b64, 'base64'));
      }
      await q.close(); await p.close(); continue;
    }
    // (BOT BLITZ P3F: --steps <file.json> on a --page = [{ n: name, js, wait }]: each step's js runs, then its picture <name>-<n>.png — many moments of ONE run)
    if (opt('steps', '')) { for (const s of JSON.parse(readFileSync(String(opt('steps', '')), 'utf8'))) { const r = await p.evaluate(s.js).catch(e => `JS ${e.message}`); await sleep(s.wait || 120); if (r != null) console.log(s.n, JSON.stringify(r)); if (s.n) await p.screenshot({ path: `${OUT}${opt('name', 'page')}-${s.n}.png` }); } await p.close(); continue; }
    if (opt('js', '')) { await p.evaluate(String(opt('js', ''))).catch(e => console.log('JS', e.message)); await sleep(Number(opt('js-wait', 400))); }
    // (THE END-BOARD SWITCH-ON — --probe <expr> on a --page: the page's own numbers printed beside each shot, e.g. the end screens' no-scroll
    //  proof: --probe "__ebEnd()" → PROBE <name> 375x667 {"scroll":0,…})
    if (opt('probe', '')) console.log(`PROBE ${opt('name', 'page')} ${w}x${h} ${JSON.stringify(await p.evaluate(String(opt('probe', ''))).catch(e => ({ error: e.message })))}`);
    // (OC1 — --fps <ms> on a --page: the page's own frame pacing for that long (rAF intervals; --cpu N throttles first) → p50 / p95 / fps /
    //  long frames printed — a game screen's 60 fps check; --js can start the motion being judged)
    if (opt('fps', 0)) {
      const cdp = await p.target().createCDPSession();
      if (Number(opt('cpu', 0)) > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(opt('cpu', 0)) });
      const f = await p.evaluate(ms => new Promise(res => { const d = []; let t0 = performance.now(), last = t0; const tick = t => { d.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(tick); else { d.sort((a, b) => a - b); const q = k => +d[Math.min(d.length - 1, Math.floor(d.length * k))].toFixed(1); res({ n: d.length, p50: q(0.5), p95: q(0.95), fps: +(1000 * d.length / (t - t0)).toFixed(1), long: d.filter(x => x > 25).length, over20: +(100 * d.filter(x => x > 20).length / d.length).toFixed(2) }); } }; requestAnimationFrame(tick); }), Number(opt('fps', 0)));
      console.log(`FPS ${opt('name', 'page')} ${w}x${h}${Number(opt('cpu', 0)) > 1 ? ` cpu ${opt('cpu')}x` : ''}: ${f.fps} fps · p50 ${f.p50} ms · p95 ${f.p95} ms · ${f.long} frames > 25 ms (${f.n}) · ${f.over20} % over 20 ms`);
      if (Number(opt('cpu', 0)) > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    // (--crop XxYxWxH in pt + --every ms --count n on a --page: a close-up burst — THE VAULT 1A's strips judged moving)
    const pc = CROPS.map(c2 => c2.split('x').map(Number)).filter(v => v.length === 4 && v.every(Number.isFinite));
    // (--el <css selector> (THE VAULT 2B): scroll that element into the middle of the viewport + crop to it (a pad of 8 pt) — a slot on the
    //  shared effect surface draws only while it's ON SCREEN, so a full-page crop below the fold shows it blank; --el i = the i-th match)
    if (opt('el', '')) {
      const box = await p.evaluate((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left - 8, r.top + scrollY - 8, r.width + 16, r.height + 16].map(v => Math.round(Math.max(0, v))); }, String(opt('el')), Number(opt('eli', 0)));
      if (box) { pc.push(box); await sleep(EVERY ? 600 : 1200); } else console.log('EL not found', opt('el'));
    }
    if (pc.length || EVERY) {
      for (let k = 0; k < COUNT; k++) {
        for (const [cx, cy, cw, ch] of pc.length ? pc : [[0, 0, w, h]]) await p.screenshot({ path: `${OUT}${opt('name', 'page')}-${w}x${h}${pc.length ? `-c${cx}x${cy}` : ''}${EVERY ? `-${String(k).padStart(2, '0')}` : ''}.png`, clip: { x: cx, y: cy, width: cw, height: ch } });
        if (EVERY && k < COUNT - 1) await sleep(EVERY);
      }
      await p.close(); continue;
    }
    await p.screenshot({ path: `${OUT}${opt('name', 'page')}-${w}x${h}.png`, fullPage: true });
    // (--scrolls N: a page whose content scrolls inside its own box (a sheet, the profile's shell) — N more shots, a viewport lower each)
    for (let i = 1; i <= Number(opt('scrolls', 0)); i++) {
      const moved = await p.evaluate(() => { const els = [document.scrollingElement, ...document.querySelectorAll('*')].filter(e => e && e.scrollHeight > e.clientHeight + 8 && (getComputedStyle(e).overflowY !== 'visible' || e === document.body || e === document.scrollingElement));
        const el = els.sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; if (!el) return false; const y0 = el.scrollTop; el.scrollTop += el.clientHeight * 0.85; return el.scrollTop > y0; });
      if (!moved) break;
      await sleep(350);
      await p.screenshot({ path: `${OUT}${opt('name', 'page')}-${w}x${h}-s${i}.png` });
    }
    await p.close();
  }
  console.log(`${SIZES.length} page shot(s) in ${OUT}`);
  await browser.close(); process.exit(0);
}
let n = 0;
for (const [w, h] of SIZES) for (const [name, when, o] of scenes) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log(`${name} ${w}x${h} PAGEERROR`, e.message));
  const mobile = w < 1000;
  await p.setViewport({ width: w, height: h, deviceScaleFactor: DSF || (mobile ? 2 : 1), isMobile: mobile, hasTouch: mobile });
  if (SAFE) await p.evaluateOnNewDocument((st, sb) => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `:root{--safe-t:${st}px !important;--safe-b:${sb}px !important}`; document.head.appendChild(s); }); }, mobile && h > w ? 62 : 0, mobile ? (h > w ? 34 : 21) : 0);
  await p.evaluateOnNewDocument(guest => {
    try { localStorage.setItem('nd:entered', '1'); if (!guest) localStorage.setItem('na:sh:profile', JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ }
  }, GUEST || !!o.guest);
  const qs = `when=${WHEN || when}${PLACE}${o.qs ? `&${o.qs}` : ''}${CITY}${EXTRA}`;
  if (NET || CPU) {
    const cdp = await p.target().createCDPSession();
    if (NET) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: NET.latency, downloadThroughput: NET.down / 8, uploadThroughput: NET.up / 8 }); }
    if (CPU) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  }
  const nav = p.goto(PREVIEW ? `${BASE}/tests/integration/title-preview.html?${qs}${GUEST || o.guest ? '&guest=1' : ''}` : `${BASE}/?emu&slot=sh&${qs}`, { timeout: 90000 });
  if (!LOAD) {
    await nav;
    await p.waitForFunction(() => window.__district && window.__district.phase().done, { timeout: 25000 });
    if (TIER !== null) await p.evaluate(t => window.__district.setTier(t), TIER);
    await sleep(o.wait && !opt('wait', 0) ? o.wait : WAIT);
  } else nav.catch(() => {});
  if (o.act === 'join') { await p.evaluate(() => window.__district.dock.join(true)); await sleep(500); await p.type('.nd-code-in', 'mi'); await sleep(400); }
  if (o.act === 'rejoin') { await p.evaluate(() => window.__district.dock.preview({ rejoin: 'MINT' })); await sleep(700); }
  if (o.act === 'panel') {
    await p.waitForFunction(() => window.__district.remote && window.__district.remote(), { timeout: 15000 });
    await p.evaluate(o => { const r = window.__district.remote(); r.setMode(o.mode || 'me'); if (o.on) r.setMine(o.on); r.open(); if (r.openCats) r.openCats(o.cats || []); }, o);
    await sleep(700);
    if (o.scroll) { await p.evaluate(k => { const s = document.querySelector('.hr-sheet'); s.scrollTop = (s.scrollHeight - s.clientHeight) * k; }, o.scroll); await sleep(200); }
  }
  if (o.act === 'bare') { await p.addStyleTag({ content: 'body * { visibility: hidden !important; } canvas { visibility: visible !important; }' }); await sleep(300); }
  if (o.act === 'menu') { await p.click('.menu-btn'); await p.waitForSelector('.gm .sh-panel'); await sleep(500); }
  if (o.act === 'help') { await p.evaluate(g => import('/js/ui/help.js').then(m => m.openHelp(g)), o.game); await p.waitForSelector('.help-sheet .help-body li'); await sleep(600);
    if (o.end) { await p.evaluate(() => { const b = document.querySelector('.help-sheet .help-body'); b.scrollTop = b.scrollHeight; }); await sleep(400); } }   // (THE POLISH PASS: `end` — the help scrolled to its last line)
  // (PLAY NOW: the shelf · a card (the shelf → its row) · a solo run played to its podium — the clock pushed past its end)
  if (o.act === 'board') { await p.evaluate(g => import('/js/store.js').then(m => m.setState({ view: 'board', boardGame: g, boardBoard: null, boardPeriod: null })), o.game); await p.waitForSelector('.bd-tabs .nt-tab.is-on'); await sleep(1600); }
  if (o.act === 'shelf' || o.act === 'card') {
    // (`owner`: THE OWNER'S LIVE TEST — a preview game's row on the shelf, as the owner's phone sees it: config.js#setOwnerPhone)
    if (o.owner) await p.evaluate(() => import('/js/config.js').then(m => m.setOwnerPhone(true)));
    await p.evaluate(() => document.querySelector('.nd-tab-play').click()); await p.waitForSelector('.nd-shelf-sheet.is-in .nd-shelf-row'); await sleep(450);
    if (o.act === 'card') { await p.evaluate(g => document.querySelector(`.nd-shelf-row[data-game="${g}"]`).click(), o.game); await p.waitForSelector(`.nd-card-sheet.is-in .nd-card[data-game="${o.game}"]`); await sleep(650); }
  }
  // (WHO'S ON — the REAL sheet (ui/whos-on.js) on a fake owner's answer: BEN in the city, DIME TIME in a room; every card ONE width)
  if (o.act === 'whos-on') {
    await p.evaluate(async o => {
      const [W, S] = await Promise.all([import('/js/ui/whos-on.js'), import('/js/ui/sheet.js')]);
      const now = Date.now();
      const rows = [
        { card: { id: 'b1', n: 'BEN', l: 41, cd: 'card-closeencounter', es: null, a: null, c: '#ff4fa3' }, where: { k: 'city' }, at: now - 20e3, t: 1 },   // (CITY PART 2: + t — THE OWNER'S NAME TAG)
        { card: { id: 'b2', n: 'BOI', l: 18, cd: 'card-gift-buzzed', es: null, a: null, c: '#36e6ff' }, where: { k: 'room', code: 'GULF', g: 'prism', p: 'playing' }, at: now - 120e3, t: 4821 },
        { card: { id: 'b5', n: 'BOI', l: 2, cd: 'card-midnight', es: null, a: null, c: '#36e6ff' }, where: { k: 'solo', g: 'jaywalk' }, at: now - 30e3, t: 2207 },
        ...(o.long ? [{ card: { id: 'b3', n: 'ALEXANDRIA12', l: 9, cd: 'card-gilded' }, where: { k: 'daily', d: 'password' }, at: now - 200e3 },
          { card: { id: 'b4', n: 'KIM', l: 3, cd: 'card-midnight' }, where: { k: 'solo', g: 'overclock' }, at: now - 40e3 }] : []),
      ];
      W.openWhosOn({ api: async () => ({ rows, guests: { n: 1, city: 1, rooms: 0, daily: 0 }, now }), openSheet: S.openSheet });
    }, o);
    await p.waitForSelector('.wo-sheet.is-in .wo-row'); await sleep(900);
  }
  // (THE ROOM NOTE: live = this phone a GUEST of a room whose match it stepped out of (quit = the match, set BEFORE the match lands — never the
  //  game screen); idle = this phone HOSTS, the room's activeAt pushed back 52 min (ROOM CLOSES IN 8 MIN). The pill read from the room's debug)
  if (o.act === 'room-h1') {
    const DBH = 'http://127.0.0.1:9000/', NS = '?ns=demo-arcade-default-rtdb';
    const rest = (method, path, v) => fetch(`${DBH}${path}.json${NS}`, { method, headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify(v) });
    await p.evaluate(() => document.querySelector('.nd-hostbtn').click());
    await p.waitForFunction(() => window.__arcade.state.code && window.__district.room && window.__district.room() && document.querySelector('.rdk-dock'), { timeout: 20000 });
    const code = await p.evaluate(() => window.__arcade.state.code), now = Date.now();
    await sleep(400);
    await p.evaluate(() => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1; });   // (the host card: a press away closes it)
    if (o.kind !== 'dock') await rest('PATCH', `rooms/${code}`, { 'players/shg1': { name: 'KIM', color: 'yellow', avatar: 'star', joinedAt: now - 30000, ln: 'R' }, 'presence/shg1': { online: true, lastSeen: now, v: 2, c: { k1: true } } });
    if (o.kind === 'rematch') await rest('PATCH', `rooms/${code}/meta`, { back: { m: 'shm1', g: 'overclock', rm: true, at: now - 60000 } });
    await sleep(1800);
    if (o.kind === 'leave') { await p.evaluate(() => document.querySelector('.rdk-dock .rdk-leave').click()); await p.waitForSelector('.lv-sheet .lv-go'); }
    if (o.kind === 'guests') { await p.evaluate(() => document.querySelector('.rdk-guests').click()); await p.waitForSelector('.rg-sheet .rg-invite-btn'); }
    if (o.kind === 'menu') { await p.click('.menu-btn'); await p.waitForSelector('.gm .gm-leave'); }
    if (o.kind === 'chat') { await p.evaluate(() => document.querySelector('.rdk-chat').click()); await p.waitForSelector('.chat-chip'); }
    await sleep(900);
  }
  if (o.act === 'room-note') {
    const DBH = 'http://127.0.0.1:9000/', NS = '?ns=demo-arcade-default-rtdb';
    const rest = (method, path, v) => fetch(`${DBH}${path}.json${NS}`, { method, headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify(v) });
    const now = Date.now();
    let code;
    if (o.kind === 'live') {
      code = Array.from({ length: 4 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]).join('');
      await rest('PUT', `rooms/${code}`, { meta: { hostId: 'shhost', status: 'lobby', createdAt: now, activeAt: now },
        players: { shhost: { name: 'DIME TIME', color: 'cyan', avatar: 'crown', joinedAt: now - 60000, ln: 'L' } },
        presence: { shhost: { online: true, lastSeen: now, v: 2, c: { k0: true } } } });
      await p.evaluate(c => Promise.all([import('/js/room.js'), import('/js/identity.js')]).then(([R, I]) => R.joinRoom(c, I.loadProfile())), code);
    } else await p.evaluate(() => document.querySelector('.nd-hostbtn').click());
    await p.waitForFunction(() => window.__arcade.state.code && window.__district.room && window.__district.room(), { timeout: 20000 });
    code = await p.evaluate(() => window.__arcade.state.code);
    if (o.kind === 'live') {
      await p.evaluate(() => import('/js/store.js').then(m => m.setState({ quit: 'shm1' })));
      await rest('PATCH', `rooms/${code}`, { 'meta/status': 'playing', 'meta/hostBeat': now + 3600e3, game: { id: 'prism', matchId: 'shm1', phase: 'play', participants: { shhost: true } } });
    } else {
      if (o.mid) await rest('PATCH', `rooms/${code}`, { 'players/shmid': { name: 'KIM', color: 'yellow', avatar: 'star', joinedAt: now - 30000, ln: 'R', dy: true }, 'presence/shmid': { online: true, lastSeen: now, v: 2, c: { k1: true } } });
      await rest('PATCH', `rooms/${code}/meta`, { activeAt: now - 52 * 60000 });
    }
    await p.waitForFunction(() => { const r = window.__district.room(); return r && r.note && r.note.on; }, { timeout: 15000 }).catch(() => console.log(`${name} ${w}x${h}: the room note never came up`));
    if (o.kind !== 'live') {   // (the host's hush-word card: any press away closes it)
      await sleep(400);
      const left = await p.evaluate(() => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return new Promise(r => setTimeout(() => r(!!document.querySelector('.rc-hostcard:not(.is-out)')), 500)); }).catch(e => String(e));
      if (left) console.log(`${name} ${w}x${h}: the host card stayed (${left})`);
    }
    await sleep(1600);
    console.log(`${name} ${w}x${h}: ${JSON.stringify(await p.evaluate(() => { const r = window.__district.room().note, e = document.querySelector('.rc-note'), b = e.getBoundingClientRect(), d = document.querySelector('.rdk-dock').getBoundingClientRect(), x = document.querySelector('.rc-note-x'), xb = x && !x.hidden ? x.getBoundingClientRect() : null;
      return { ...r, pill: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], dockTop: Math.round(d.top), gap: Math.round(d.top - b.bottom), lines: Math.round(document.querySelector('.rc-note-w').getBoundingClientRect().height), x: xb ? [Math.round(xb.width), Math.round(xb.height)] : null }; }))}`);
  }
  if (o.act === 'share-card') {
    await p.evaluate(l => { try { localStorage.setItem('ns:look', l); } catch { /* fine */ } }, o.look || 'auto');
    if (o.game === 'prism') {
      await p.evaluate(() => import('/js/host.js').then(m => m.playSolo('prism', { settings: { mode: 'survival' } })));
      await p.waitForFunction(() => { const s = window.__arcade.state; return s.game && s.game.phase === 'play' && window.__prism && window.__prism.engine && window.__prism.engine() && window.__prism.engine().cur; }, { timeout: 40000 });
      await p.evaluate(() => window.__prism.bot({ skill: 0.85, every: 90, seed: 71 })); await sleep(14000);
      await p.evaluate(async () => { const s = window.__arcade.state, f = await import('/js/firebase.js'), g = s.game, n = f.serverNow(), sh = (g.endAt || n + 1) - n + 2000; const patch = {}; for (const k of ['songStartAt', 'playStartAt', 'endAt', 'startAt', 'at']) if (typeof g[k] === 'number') patch[k] = g[k] - sh; await f.update(f.dbRef('rooms/' + s.code + '/game'), patch); }).catch(() => {});
      await p.waitForSelector('.final .final-foot', { timeout: 90000 }); await sleep(1500);
    }
    await p.evaluate(async ([game, forced]) => {
      const S = window.__arcade.state, look = game === 'prism' ? (document.body.dataset.look === 'day' ? 'day' : 'night') : forced, K = await import('/js/games/kit/share-run.js');
      let cv;
      if (game === 'prism') { const m = await import('/js/games/prism/share.js'); const node = S.live && S.live.boards && S.live.boards[S.uid]; cv = K.drawRunCard(m.prismRunCard(S.game, { uid: S.uid, name: (S.players[S.uid] || {}).name, board: node && node.b, look }), m.drawBoardMiddle); }
      else { const m = await import('/js/games/overclock/share.js'); await m.ocNumFace(); const res = {};
        // (OC10 GROUP 0 — THE FACE PROOF: the number's face is in, and drawing with it is NOT the fallback's pixels — logged as the shot's line)
        const px = f => { const c = document.createElement('canvas'); c.width = 600; c.height = 260; const x = c.getContext('2d'); x.font = f; x.fillText('1,234', 10, 220); return c.toDataURL(); };
        window.__ocFace = { name: m.OC_NUM_FACE, check: document.fonts.check(`italic 900 100px "${m.OC_NUM_FACE}"`), notFallback: px(m.OC_NUM_FONT) !== px('italic 900 230px "Chakra Petch", system-ui, sans-serif') }; [1, 1, 0, 1, 1, 1].forEach((ok, i) => { res[i] = { me: { pts: ok ? 240 + i * 37 : 0, ok: !!ok } }; }); cv = K.drawRunCard(m.ocRunCard({ order: [1, 2, 3, 4, 5, 6], results: res, participants: { me: true }, settings: { mode: 'quick' } }, { uid: 'me', name: 'AVA', look }), m.drawScoreMiddle); }
      const url = cv.toDataURL('image/png');
      const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;display:flex;gap:18px;align-items:flex-start;justify-content:center;padding:70px 12px;font:15px system-ui;color:#000';
      o.innerHTML = `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><div style="background:#e9e9eb;border-radius:18px;padding:8px 14px">my run 👇</div><img src="${url}" style="width:236px;border-radius:18px"><div style="background:#0b84ff;color:#fff;border-radius:18px;padding:8px 14px;max-width:236px">${'neonspeakeasy.com'}</div></div><img src="${url}" class="full" style="width:min(46vw, 560px);border-radius:8px;box-shadow:0 0 0 1px #ccc">`;
      document.body.append(o);
    }, [o.game, o.look || 'night']);
    if (o.game === 'overclock') console.log('OC10 THE FACE PROOF', JSON.stringify(await p.evaluate(() => window.__ocFace)));
    await sleep(800);
  }
  if (o.act === 'solo-podium') {
    const settings = o.mode ? { mode: o.mode } : null;
    if (o.one) {   // (PD-6: a ROOM OF ONE — HOST → the room → start alone)
      await p.evaluate(() => document.querySelector('.nd-hostbtn').click());
      await p.waitForFunction(() => { const s = window.__arcade.state; return s.code && s.meta && s.meta.hostId === s.uid && Object.keys(s.players || {}).length === 1; }, { timeout: 30000 });
      await sleep(1200);
      await p.evaluate(([g, st]) => import('/js/host.js').then(m => m.startGame(g, st || { mode: 'rush' })), [o.game, settings]);
    } else await p.evaluate(([g, st]) => import('/js/host.js').then(m => m.playSolo(g, st ? { settings: st } : {})), [o.game, settings]);
    await p.waitForFunction(() => { const s = window.__arcade.state; return s.game && s.game.phase && s.game.phase !== 'final'; }, { timeout: 30000 });
    await sleep(2500);
    if (o.game === 'prism') {   // (a real board for YOUR LAST BOARD: the test bot plays ~14 s; SURVIVAL then tops out)
      await p.waitForFunction(() => window.__prism && window.__prism.engine && window.__prism.engine() && window.__prism.engine().cur, { timeout: 40000 });
      await p.evaluate(() => window.__prism.bot({ skill: 0.85, every: 90, seed: 71 })); await sleep(14000);
      if (o.mode === 'survival') { await p.evaluate(() => { window.__prism.stopBot(); window.__prism.topOut(); }); }
    }
    if (o.game === 'prism' && o.mode !== 'survival') await p.evaluate(async () => { const s = window.__arcade.state, f = await import('/js/firebase.js'), g = s.game, n = f.serverNow(), sh = (g.endAt || n) - n + 2000; const patch = {}; for (const k of ['songStartAt', 'playStartAt', 'endAt', 'startAt', 'at']) if (typeof g[k] === 'number') patch[k] = g[k] - sh; await f.update(f.dbRef('rooms/' + s.code + '/game'), patch); });
    else await p.evaluate(async () => { const s = window.__arcade.state, f = await import('/js/firebase.js'); await f.update(f.dbRef('rooms/' + s.code + '/game'), { phase: 'final', ci: s.game.ci || 0, phaseStartAt: f.serverNow() - 120000 }); });   // (OVERCLOCK: straight to its podium — no answers = its NOBODY SCORED / a 0 run)
    await p.waitForSelector('.final .final-foot', { timeout: 60000 }); await sleep(3200);
    if (!o.top) { await p.evaluate(() => { const f = document.querySelector('.final'); if (f) f.scrollTop = f.scrollHeight; }); await sleep(400); }
    console.log(`  ${name} ${w}x${h}:`, JSON.stringify(await p.evaluate(() => { const f = document.querySelector('.final'); const a = f && f.querySelector('.final-actions'); const r = el => el && el.getBoundingClientRect(); return f && { more: f.classList.contains('has-more'), over: Math.round(f.scrollHeight - f.clientHeight), actTop: Math.round(r(a).top), vh: innerHeight }; })));
  }
  if (o.act === 'sun') { await p.evaluate(() => { const r = document.querySelector('.music-btn').getBoundingClientRect(); window.__district.dock.sunAt(r.left + r.width * 0.4, r.top + r.height * 0.55); }); await sleep(300); }
  // (THE TOWER MOVE: --tap x,y — a real touch there first (the title's first tap: a link's held legendary / the implosion starts after it))
  if (opt('tap', '')) { const [tx, ty] = String(opt('tap')).split(',').map(Number); if (mobile) await p.touchscreen.tap(tx, ty); else await p.mouse.click(tx, ty); await sleep(300); }
  // (POL4: --js "<expression>": run in the page before the shot — e.g. "__district.harbor().speakeasy.power(0)")
  if (opt('js', '')) { await p.evaluate(String(opt('js'))); await sleep(400); }
  // (SP5: --until "<expression>": wait (≤ --until-ms, default 90 s) until it is truthy in the page before the shot — a seeded moment, a stand at the shade)
  if (opt('until', '')) { const ms = Number(opt('until-ms', 90000)) || 90000; await p.waitForFunction(String(opt('until')), { timeout: ms, polling: 100 }).catch(e => console.warn(`  --until never came true within ${ms} ms`)); }
  if (IDLE) { await p.evaluate(() => window.__district.idle()); await p.waitForFunction(() => window.__district.isIdle(), { timeout: 5000 }).catch(() => {}); await sleep(2100); }
  const CAST = Number(opt('cast', 0)) || 0;
  if (CAST) {
    const cdp = await p.target().createCDPSession(), t0 = Date.now(); let k = 0;
    cdp.on('Page.screencastFrame', f => { writeFileSync(`${OUT}${name}-${w}x${h}-cast-${String(k++).padStart(3, '0')}-${Date.now() - t0}.jpg`, Buffer.from(f.data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1, maxWidth: w * (DSF || (mobile ? 2 : 1)), maxHeight: h * (DSF || (mobile ? 2 : 1)) });
    await sleep(CAST); await cdp.send('Page.stopScreencast'); n += k; console.log(`${name} ${w}x${h}: ${k} frames in ${CAST} ms`);
    await ctx.close(); continue;
  }
  const written = [];
  for (let shot = 0; shot < COUNT; shot++) {
  if (shot) await sleep(EVERY);
  const file = `${OUT}${name}-${w}x${h}${IDLE ? '-idle' : ''}${TIER !== null ? `-t${TIER}` : ''}${COUNT > 1 ? `-${shot}` : ''}`;
  if (!CROPS.length) { await p.screenshot({ path: `${file}.png` }); n++; written.push(['', `${file}.png`, shot]); }
  for (const c of CROPS) {
    let clip;
    if (c === 'tower') {
      // THE TOWER MOVE: the construction slot (the far-left EMPIRE) + the SPEAKEASY line beside its crown — from the screen's left edge past
      // the line's ornament, from above the line down to the slot's foot
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(), f = hb && hb.tower && hb.tower.fx, w = document.querySelector('.nd-sign .nd-word'); if (!f || !w) return null;
        const r = w.getBoundingClientRect(), y = Math.max(0, Math.min(f.top, r.top) - 40), x1 = Math.min(innerWidth, Math.max(f.x + 90, r.left + r.width * 0.42));
        return { x: Math.max(0, f.x - 90), y, width: x1 - Math.max(0, f.x - 90), height: Math.min(innerHeight - y, f.foot - y + 12) }; });
    } else if (c === 'street') {
      clip = await p.evaluate(() => { const s = window.__district.street(); if (!s || !s.HZ) return null; const k = s.K || 1; const y = Math.max(0, s.HZ - 78 * k); return { x: 0, y, width: innerWidth, height: Math.min(innerHeight - y, 120 * k) }; });
    } else if (c === 'stage') {
      // CITY 2.0: the near stage — from above the road's stop lights down to the dock's top
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; const c = hb.cam, k = c.F / 600; const y = Math.max(0, c.VPY + c.F * c.CAMH / 64 - 70 * k); return { x: 0, y, width: innerWidth, height: Math.min(innerHeight, c.dock.y + 8) - y }; });
    } else if (c === 'news' || c === 'treel' || c === 'compass') {
      // CITY 2.0 (POL4): the newsboy's stand's spot close up (130 × 100 pt round it — THE SCHOOL-BOOK FIX: the old stall's crop, renamed) / the tree left of the crossing (behind the blade) + the
      // bench under it (the hidden lamp + its uplight)
      clip = await p.evaluate(cc => { const hb = window.__district.harbor && window.__district.harbor(); const pr = hb && hb.promenade; if (!pr) return null;
        if (cc === 'compass') { const [x, y] = pr.medallion; return { x: Math.max(0, x - 100), y: Math.max(0, y - 75), width: Math.min(200, innerWidth - Math.max(0, x - 100)), height: 100 }; }
        if (cc === 'news') { const [x, y] = pr.news; return { x: Math.max(0, x - 75), y: Math.max(0, y - 80), width: Math.min(150, innerWidth - Math.max(0, x - 75)), height: 100 }; }
        const t = [...pr.trees].sort((a, b) => a.at[0] - b.at[0])[0]; if (!t) return null; const [x, y] = t.at, r = t.r;
        return { x: Math.max(0, x - r * 1.6), y: Math.max(0, y - r * 3.4), width: Math.min(innerWidth, r * 3.6), height: r * 4 }; }, c);
    } else if (c === 'crossing') {
      // CITY 2.0 (C4a): THE CROSSWALK close up — the back road from the railing to the curb, the crossing's pools + the stop lights over it
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); const cr = hb && hb.promenade && hb.promenade.crossing; if (!cr) return null; const k = hb.cam.F / 600;
        const x0 = Math.max(0, cr[0][0]), x1 = Math.min(innerWidth, cr[1][0]), y0 = Math.max(0, cr[0][1] - 46 * k), y1 = Math.min(innerHeight, cr[1][1] + 10 * k); return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }; });
    } else if (c === 'ufo') {
      // CITY 2.0 (the UFO bake): the craft close up at its real size — 3.4 hull radii wide (min 220 pt), from above its dome to under its belly
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); const lg = hb && hb.legend && hb.legend.state; const cr = lg && lg.craft; if (!cr) return null;
        const w = Math.min(innerWidth, Math.max(220, cr.R * 3.4)), h = Math.max(120, cr.R * 2.2), x = Math.max(0, Math.min(innerWidth - w, cr.x - w / 2)), y = Math.max(0, cr.y - h * 0.5);
        return { x, y, width: w, height: Math.min(innerHeight - y, h) }; });
    } else if (c === 'band') {
      // CITY 2.0 (FP2): the band under the dock — from a little above the promenade's front edge to the screen's foot
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; const y = Math.max(0, hb.cam.dock.y - 40); return { x: 0, y, width: innerWidth, height: innerHeight - y }; });
    } else if (c === 'shop' || c === 'pole') {
      // CITY 2.0 (FP2): the barbershop's front close up (the window, the pole, the side door + its sconce, the cobbles under them) /
      // the barber pole alone (padded 8 pt: its glass, halo + the brick beside it — the frame burst's crop)
      clip = await p.evaluate(cc => { const hb = window.__district.harbor && window.__district.harbor(); const sp = hb && hb.speakeasy; if (!sp || !sp.poleRect) return null; const r = sp.poleRect, k = hb.cam.F / 600;
        if (cc === 'pole') return { x: Math.max(0, r.x - 8), y: Math.max(0, r.y - 8), width: r.w + 16, height: r.h + 16 };
        const sx = sp.glowAt && sp.glowAt.sconce ? sp.glowAt.sconce[0] : r.x, x1 = Math.min(innerWidth, Math.max(r.x + r.w, sx) + 40 * k), y = Math.max(0, r.y - 44 * k);
        return { x: 0, y, width: x1, height: Math.min(innerHeight - y, r.h + 100 * k) }; }, c);
    } else if (c.startsWith('win-')) {
      // DESKTOP Group 1: ONE speakeasy window by its id (win-jazz = the bottom right, win-bar = the bottom middle, win-back = the top middle,
      // win-boss …), padded 4 pt — a window scene judged at its real size (+ --zoom N to look closer)
      clip = await p.evaluate(id => { const hb = window.__district.harbor && window.__district.harbor(); const sp = hb && hb.speakeasy; const w = sp && sp.windows().find(x => x.id === id || x.room === id); if (!w) return null; const r = w.rect; return { x: Math.max(0, r.x - 4), y: Math.max(0, r.y - 4), width: r.w + 8, height: r.h + 8 }; }, c.slice(4));
    } else if (c === 'facade' || c === 'upper' || c === 'crest') {
      // CITY 2.0 (7b): THE SPEAKEASY's facade close up — facade: the whole front from the crest + its string lights down to the
      // pavement; upper: the six windows (the moments' stage). With --zoom the device pixels are blown up whole (no width cut).
      clip = await p.evaluate(cc => { const hb = window.__district.harbor && window.__district.harbor(); const sp = hb && hb.speakeasy; if (!sp || !sp.box) return null; const b = sp.box, k = hb.cam.F / 600;
        if (cc === 'upper') { const ws = sp.windows(); const x0 = 0, y0 = Math.min(...ws.map(w => w.rect.y)) - 10 * k, x1 = Math.max(...ws.map(w => w.rect.x + w.rect.w)) + 12 * k, y1 = Math.max(...ws.map(w => w.rect.y + w.rect.h)) + 8 * k; return { x: x0, y: Math.max(0, y0), width: Math.min(innerWidth, x1), height: y1 - Math.max(0, y0) }; }
        if (cc === 'crest') { const y = Math.max(0, b.y - 6 * k); return { x: 0, y, width: Math.min(innerWidth, b.x + b.w * 0.75), height: b.h * 0.2 }; }   // (POL4: the crest + the date stone)
        const y = Math.max(0, b.y - 26 * k); return { x: 0, y, width: Math.min(innerWidth, b.x + b.w + 6 * k), height: Math.min(innerHeight - y, b.h + 30 * k) }; }, c);
    } else if (c === 'boardsky') {
      // CITY E: THE BOARD's background — the whole width, from under the logo's sign (its unlit tubes are on the city's canvas) down to the far quay
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; const c = hb.cam, lg = document.querySelector('.nd-logo-wrap'), y = Math.max(0, lg ? lg.getBoundingClientRect().bottom + 24 : c.limitY - 60); return { x: 0, y, width: innerWidth, height: Math.min(innerHeight, c.VPY + c.F * c.CAMH / 230 + 14) - y }; });
    } else if (c === 'skyline') {
      // CITY 2.0: the skyline close up — from above the tallest crown down to the far quay
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; const c = hb.cam, y = Math.max(0, c.limitY - 24); return { x: 0, y, width: innerWidth, height: c.VPY + c.F * c.CAMH / 230 + 14 - y }; });
    } else if (c === 'water') {
      // CITY 2.0: the water close up — the city's foot (what it mirrors) down to the road
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb || !hb.water) return null; const y = Math.max(0, hb.water.y0 - 60); return { x: 0, y, width: innerWidth, height: Math.min(innerHeight, hb.water.y1 + 12) - y }; });
    } else if (c === 'sky') {
      // CITY 2.0 (Part 6a): the sky lanes — from the safe top to a little under the skyline's limit
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; return { x: 0, y: 0, width: innerWidth, height: Math.min(innerHeight, hb.cam.limitY + 60) }; });
    } else if (c === 'skyl' || c === 'skyr' || c === 'skym' || c === 'logo') {
      // CITY 2.0: close-ups — the skyline's left / right half (its signs + neon up close), the NEON logo; the Day Pass's thirds:
      // skyl3 / skym / skyr3 (left, middle, right third)
      clip = await p.evaluate(cc => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; const c = hb.cam;
        if (cc === 'logo') { const r = document.querySelector('.nd-logo-wrap').getBoundingClientRect(); return { x: Math.max(0, r.left - 20), y: Math.max(0, r.top - 30), width: Math.min(innerWidth, r.width + 40), height: r.height + 60 }; }
        const y = Math.max(0, c.limitY - 24), hh = c.VPY + c.F * c.CAMH / 230 + 14 - y, w = innerWidth / 2;
        if (cc === 'skym') return { x: innerWidth / 3, y, width: innerWidth / 3, height: hh };
        return { x: cc === 'skyl' ? 0 : w, y, width: w, height: hh }; }, c);
    } else if (c === 'skyl3' || c === 'skyr3') {
      clip = await p.evaluate(cc => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb) return null; const c = hb.cam;
        const y = Math.max(0, c.limitY - 24), hh = c.VPY + c.F * c.CAMH / 230 + 14 - y, w = innerWidth / 3; return { x: cc === 'skyl3' ? 0 : w * 2, y, width: w, height: hh }; }, c);
    } else if (c === 'blade') {
      // CITY 2.0: THE GAME BLADE close up (n-blade + what stands around / in front of it)
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); const b = hb && hb.neon.signs.find(s => s.id === 'n-blade'); if (!b) return null; const r = b.rect, k = hb.cam.F / 600;
        return { x: Math.max(0, r.x - 40 * k), y: Math.max(0, r.y - 30 * k), width: r.w + 80 * k, height: r.h + 60 * k }; });
    } else if (c === 'bill') {
      // CITY 2.0: THE BILLBOARD close up (its lamps, the poster, the steel down to the roof)
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(); const b = hb && hb.neon.boards[0]; if (!b || !b.rect) return null; const r = b.rect, k = hb.cam.F / 600;
        return { x: Math.max(0, r.x - 30 * k), y: Math.max(0, r.y - 24 * k), width: r.w + 60 * k, height: r.h + 44 * k }; });
    } else if (['wheel', 'lighthouse', 'rosie', 'harbor', 'boats'].includes(c) || c.startsWith('boat-')) {
      // CITY 2.0 (Part 5): close-ups of the harbor's hero pieces — the wheel (with its legs on the pier), the lighthouse (+ the
      // beam's sweep), Rosie (wherever she is now), the harbor strip (the wheel's top to the road)
      clip = await p.evaluate(cc => { const hb = window.__district.harbor && window.__district.harbor(); if (!hb || !hb.wheel) return null; const w = hb.wheel, k = hb.cam.F / 600, box = (x, y, ww, hh) => ({ x: Math.max(0, x), y: Math.max(0, y), width: Math.min(innerWidth - Math.max(0, x), ww), height: Math.min(innerHeight - Math.max(0, y), hh) });
        if (cc === 'wheel') return box(w.x - w.r * 1.35, w.y - w.r * 1.2, w.r * 2.7, w.deck - w.y + w.r * 1.2 + 40 * k);
        if (cc === 'lighthouse') { const l = hb.lighthouse; return box(l.x - 90 * k, l.y - 60 * k, 180 * k, 190 * k); }
        if (cc === 'rosie') { const b = hb.boats.boats.find(o => o.id === 'rosie'); return b ? box(b.x - 75 * k, w.y - 10 * k, 150 * k, 120 * k) : null; }
        // (8b2 Group 3: any other boat, close — boat-taxi / boat-tug / boat-fish / boat-sail / boat-sail2: a box round it wherever it is)
        if (cc.startsWith('boat-')) { const b = hb.boats.boats.find(o => o.id === cc.slice(5)); return b && b.y != null ? box(b.x - 40 * k, b.y - 44 * k, 80 * k, 56 * k) : null; }
        return box(0, w.y - w.r - 12, innerWidth, hb.water.y1 + 10 - (w.y - w.r - 12)); }, c);
    } else if (c === 'heli') {
      // SKY-A: the helicopter + its beam down to its pool (the break's) or the water (the patrol's) — 240 × 220 pt round it, where it is now
      clip = await p.evaluate(() => { const hb = window.__district.harbor && window.__district.harbor(), h = hb && hb.heli, u = h && h.up; if (!u || u.off) return null;
        const b = h.beam, y1 = b ? Math.max(u.y, b.y) + 30 : u.y + 150, x0 = Math.max(0, Math.min(u.x, b ? b.x : u.x) - 90);
        return { x: x0, y: Math.max(0, u.y - 60), width: Math.min(innerWidth - x0, 240), height: Math.min(innerHeight - Math.max(0, u.y - 60), y1 - u.y + 60) }; });
    } else if (PRESET[c]) {
      clip = await p.evaluate(([sel, pad]) => {
        const rs = [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(r => r.width);
        if (!rs.length) return null;
        const x0 = Math.min(...rs.map(r => r.left)) - pad, y0 = Math.min(...rs.map(r => r.top)) - pad;
        const x1 = Math.max(...rs.map(r => r.right)) + pad, y1 = Math.max(...rs.map(r => r.bottom)) + pad;
        return { x: Math.max(0, x0), y: Math.max(0, y0), width: Math.min(innerWidth, x1) - Math.max(0, x0), height: Math.min(innerHeight, y1) - Math.max(0, y0) };
      }, PRESET[c]);
    } else { const [x, y, cw, ch] = c.split(/[,x]/).map(Number); clip = { x, y, width: cw, height: ch }; }
    if (!clip) { console.log(`${name} ${w}x${h}: nothing to crop for "${c}"`); continue; }
    if (ZOOM > 1 && !['shop', 'pole', 'facade', 'upper', 'crest', 'news', 'treel', 'compass'].includes(c) && !c.startsWith('win-')) { const cw = clip.width / ZOOM; clip = { ...clip, x: clip.x + (clip.width - cw) * Math.max(0, Math.min(1, ZX)), width: cw }; }   // (shop / pole: already close — zoomed whole)
    const path = `${file}-${PRESET[c] || ['street', 'stage', 'band', 'shop', 'crossing', 'pole', 'facade', 'upper', 'skyline', 'boardsky', 'sky', 'skyl', 'skyr', 'skym', 'skyl3', 'skyr3', 'logo', 'water', 'wheel', 'lighthouse', 'rosie', 'harbor', 'boats', 'blade', 'bill', 'crest', 'news', 'treel', 'compass', 'heli'].includes(c) || c.startsWith('boat-') || c.startsWith('win-') ? c : /^\d/.test(c) ? `c${c}` : 'crop'}${ZOOM > 1 ? `-z${ZOOM}` : ''}.png`;
    if (WEBP) { const wp = path.replace(/\.png$/, '.webp'); await p.screenshot({ path: wp, clip, type: 'webp', quality: WEBP }); n++; written.push([c, wp, shot]); continue; }   // (CITY E: --webp q — a baked still for the site)
    if (ZOOM > 1) await magnify(ctx, await p.screenshot({ clip }), ZOOM, path); else await p.screenshot({ path, clip });
    n++; written.push([c, path, shot]);
  }
  }
  if (SHEET && written.length > 1) for (const crop of [...new Set(written.map(x => x[0]))]) {
    const list = written.filter(x => x[0] === crop), b0 = readFileSync(list[0][1]), iw = b0.readUInt32BE(16), ih = b0.readUInt32BE(20);
    const k = Math.min(1, 2400 / (SHEET * iw)), cols = Math.min(SHEET, list.length), rows = Math.ceil(list.length / cols), q = await ctx.newPage();
    await q.setViewport({ width: Math.ceil(cols * (iw * k + 6)), height: Math.ceil(rows * (ih * k + 22)), deviceScaleFactor: 1 });
    await q.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;font:12px monospace;color:#ccc">${list.map(([, f, s]) => `<div style="margin:0 3px 4px"><div>${(s * EVERY / 1000).toFixed(1)} s</div><img src="data:image/png;base64,${readFileSync(f).toString('base64')}" style="display:block;width:${iw * k}px;height:${ih * k}px"></div>`).join('')}</body>`);
    await q.waitForFunction(() => [...document.images].every(i => i.complete));
    await q.screenshot({ path: `${OUT}${name}-${w}x${h}${crop ? `-${crop}` : ''}-sheet.png`, fullPage: true }); await q.close();
  }
  await ctx.close();
}
await browser.close();
console.log(`${n} shot(s) in ${OUT}`);
