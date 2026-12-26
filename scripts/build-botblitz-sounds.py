# BOT BLITZ — THE SOUND SET (docs/botblitz.md "THE SOUND"): the owner's picked ElevenLabs takes (his paid plan: a commercial licence) made web-sized.
#   python -P -B scripts/build-botblitz-sounds.py [<source folder>] [--check]     (numpy from the user site; ffmpeg from the imageio-ffmpeg package)
# -> assets/botblitz/sound/<name>.mp3 (mono, 44.1 kHz, no ID3) + js/games/botblitz/sfx-set.js (GENERATED: each file's length, loop window, phone level).
# The source folder (Downloads\NEON\botblitz-audio) is only ever READ: raw/<id>__<take>.wav. RAW ART OFF GIT.
#   THE START   the silence before the attack is cut (0.1 ms kept, a 1 ms ramp); the end is cut where nothing is left, with a fade
#   THE BASS    what a phone's speaker loses (under 200 Hz) is turned down by as much as it loses, at most 9 dB: no power spent on what nobody hears
#   ONE LOUDNESS  every file's loudest moment (120 – 400 ms, as long as the sound really is) through a phone's speaker = -20 dB, its peaks held at -2 dBFS
#               by a look-ahead limiter. Who is louder than whom is THE MIX's (js/games/botblitz/mix.js), never a file's.
#   THE LOOPS   each is padded with its own wrap on both sides: ANY window one loop long inside the file is seamless, whatever delay an MP3 decoder adds.
#               rock-roll's loudness went up and down inside its loop: evened out first (EVEN).
#   THE ANNOUNCER  the versions the owner approved, WITH WEIGHT: the very chain that made them (a semitone deeper, compression + saturation, a big-room echo),
#               the redo takes' climb + last-word step too. --check holds each one against the approved take: the same length, envelope + spectrum.
import os, sys, wave, json, hashlib, subprocess
import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if ARGS else os.path.join(os.path.expanduser('~'), 'Downloads', 'NEON', 'botblitz-audio')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT, JS = os.path.join(ROOT, 'assets', 'botblitz', 'sound'), os.path.join(ROOT, 'js', 'games', 'botblitz', 'sfx-set.js')
FF, SR, LEVEL, CEIL, PAD = imageio_ffmpeg.get_ffmpeg_exe(), 48000, -20.0, -2.0, 0.2

# THE PICKS (the owner, Dec 24): name = id, or id-take where two takes of one sound are used in turn
WIRED = '''gate-ding 1, gate-flip 1, gate-good 2, gate-bad 2, gate-metal 1, gun-pistol 1, gun-rifle 2, gun-minigun 1, gun-up 1, gun-down 2, rock-boom 3, rock-hit 1, rock-roll 2,
 rock-crack 1, rock-gold 1, bots-join 1, bot-lost 2, bot-chirp 3, run-over 2, new-best 1, run-start 2, saucer-crash 1, saucer-beam 1, blob-splat 1, tripod-step 1, tripod-step 2,
 tripod-warn 1, tripod-stomp 2, tripod-death 1, rogue-charge 2, rogue-clash 2, pod-open 1, rocket-launch 1, rocket-boom 3, lightning 2, shield-up 1, shield-down 1, say-botblitz A2, say-record A2,
 mega-join 2, mega-stomp 3, mega-cannon 1, mega-burst 1, say-megabot A, laser-hum 1, laser-slice 1,
 ship-arrive 1, ship-bank 2, zone-warp 1, armor-crack 1, armor-fix 1, alone-heart 1,
 missile-lock 2, missile-fire 1,
 say-avalanche A, avalanche-rumble 2, say-rampage A, rampage-ready 1, say-getaway A2,
 boss-enter 1, boss-charge 1, boss-laser 3, boss-claw-break 2, boss-hit 1, boss-boom 3, say-boss A2, say-overtime A4'''
# built, never loaded (a later pass's): none since THE BOSS + OVERTIME moved up (P3F)
LATER = ''
parse = lambda t: [tuple(x.split()) for x in t.replace('\n', ' ').split(',') if x.strip()]
EVEN = {'rock-roll', 'avalanche-rumble'}
META = {x['id']: x for x in json.load(open(os.path.join(SRC, 'picker.json'), encoding='utf-8'))}
FX = 'asetrate=48000*0.94,aresample=48000,atempo=1.0638,acompressor=threshold=-20dB:ratio=4:attack=3:release=90:makeup=2,asoftclip=type=tanh:threshold=0.7,aecho=0.85:0.6:70|130|210:0.28|0.18|0.1,apad=pad_dur=0.35'
RIDE = {'say-record__A2': (6, 3), 'say-overtime__A4': (5, 4), 'say-boss__A2': (6, 0), 'say-botblitz__A2': (0, 4), 'say-getaway__A2': (3, 0)}      # (the first word climbs, dB · the last word lands, dB over it)
ONE = ('boss', 'getaway')   # (one climb over the first 60 %, no second word: BOSS! · HE'S GETTING AWAY!, P4F)

db = lambda v: 20 * np.log10(max(float(v), 1e-9))
rms = lambda x: np.sqrt(np.mean(x * x))
ramp = lambda n: 0.5 - 0.5 * np.cos(np.pi * (np.arange(n) + 0.5) / n)
def spectral(x, curve, ring=False, pad=4800):
    y = x if ring else np.concatenate([np.zeros(pad), x, np.zeros(pad)])
    z = np.fft.irfft(np.fft.rfft(y) * curve(np.fft.rfftfreq(len(y), 1 / SR)), len(y))
    return z if ring else z[pad:pad + len(x)]
phone = lambda x, ring=False: spectral(x, lambda f: 1 / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8), ring)
shelf = lambda x, g, ring=False: spectral(x, lambda f: 10 ** (g / 20 / (1 + (f / 150) ** 4)), ring)
def loudest(x):
    """the loudest moment (dB): its window = how long the sound really is (within 20 dB of its loudest 20 ms), 120 – 400 ms"""
    c = np.concatenate([[0], np.cumsum(x * x)]); e = np.diff(c[::960]); n = int(min(0.4, max(0.12, 0.02 * (e > e.max() * 0.01).sum())) * SR)
    x = np.concatenate([x, np.zeros(max(0, n - len(x) + 1))]); c = np.concatenate([[0], np.cumsum(x * x)]); i = np.arange(0, len(x) - n + 1, 480)
    return db(np.sqrt(((c[i + n] - c[i]) / n).max()))
def limit(x, c, ring):
    """a look-ahead peak limiter (4 ms, 60 ms release); a loop's wraps with it"""
    L = len(x); y = np.concatenate([x, x, x]) if ring else x; w = 192
    need = np.minimum(1, c / np.maximum(np.abs(y), 1e-9)); g = np.lib.stride_tricks.sliding_window_view(np.concatenate([need, np.ones(w)]), w + 1).min(axis=1)
    a = np.exp(-1 / (0.06 * SR)); o = []; cur = 1.0
    for v in g.tolist(): cur = v if v < cur else v + (cur - v) * a; o.append(cur)
    k = np.hanning(w + 1); k /= k.sum(); o = np.minimum(np.convolve(np.pad(np.array(o), w // 2, mode='edge'), k, 'valid')[:len(y)], 1); z = np.clip(y * o, -c, c)
    return z[L:2 * L] if ring else z
def pipe(x, *a): return subprocess.run([FF, '-loglevel', 'error', *a], input=x, capture_output=True, check=True).stdout
floats = lambda b: np.frombuffer(b, '<f4').astype(float)
decode = lambda p: floats(subprocess.run([FF, '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout)
def encode(x, p, kbps): subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-id3v2_version', '0', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), check=True)
def read(name):
    w = wave.open(os.path.join(SRC, 'raw', f'{name}.wav')); ch, sr = w.getnchannels(), w.getframerate(); assert w.getsampwidth() == 2, name; b = w.readframes(w.getnframes())
    if sr != SR: assert ch == 1, name; return floats(pipe(b, '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-f', 'f32le', '-ar', str(SR), '-'))
    x = np.frombuffer(b, '<i2').astype(float).reshape(-1, ch) / 32768; m = x.mean(axis=1)
    return x[:, 0] if rms(m) < 0.5 * rms(x) else m                                       # (two sides that cancel out: the left one)
def lead(x, t=0.1):
    """samples until the attack: the first 10 % of the first 120 ms' peak, past anything under 3 % of the whole peak"""
    a = np.abs(x); i = int(np.argmax(a > 0.03 * a.max())); q = a[i:i + 5760]; return i + int(np.argmax(q > t * q.max()))
CUT = {'missile-lock': 1.03, 'missile-fire': 0.95}   # (s: the missile lands 0.9 s after the lock, played at 1.1: its beeps run up to the bang, what comes after that would only lie on the boom; the same for the missile's own hiss)
def tail(x): a = np.abs(x); return x[:int(len(a) - np.argmax(a[::-1] > 0.004 * a.max()))].copy()
def level(x, ring, most=9):
    """up to LEVEL through the phone's speaker; the limiter never takes more than `most` dB"""
    c = 10 ** (CEIL / 20); tot = LEVEL - loudest(phone(x, ring)); y = x
    for _ in range(4):
        tot = min(tot, CEIL + most - db(np.abs(x).max())); y = limit(x * 10 ** (tot / 20), c, ring); e = LEVEL - loudest(phone(y, ring))
        if e < 0.2: break
        tot += e
    return y
def env(z, h=960): return np.array([db(rms(z[i:i + h])) for i in range(0, len(z) - h + 1, h)])

def even(x):
    """a loop's own loudness made level: each moment (80 ms, as a phone plays it) to the loop's mean, wrapped round its ends; at most 10 dB either way"""
    for _ in range(3):
        n = len(x); w = int(0.08 * SR); k = np.hanning(w); k /= k.sum(); p = phone(x, True) ** 2
        e = np.sqrt(np.convolve(np.concatenate([p[-w:], p, p[:w]]), k, 'same')[w:w + n]); x = x * np.clip(np.sqrt(np.mean(p)) / np.maximum(e, 1e-6), 10 ** (-10 / 20), 10 ** (10 / 20))
    return x
def swing(x): e = env(np.concatenate([phone(x, True)] * 2), 2400); return float(e.max() - e.min())

def effect(x, m, name):
    ring = m['loop']; note = ''
    if not ring:
        x = x[max(0, lead(x) - 48):].copy(); x[:48] *= ramp(48); x = tail(x); n = int(CUT.get(name, m['secs'] * 1.1) * SR); k = int(0.25 * m['secs'] * SR) if len(x) > n * 1.02 else int(0.012 * SR); x = x[:n].copy(); x[-k:] *= 1 - ramp(k)
    if name in EVEN: was = swing(x); x = even(x); note = f'evened out: {was:.1f} -> {swing(x):.1f} dB inside the loop'
    loss = loudest(x) - loudest(phone(x, ring)); g = -min(9, loss) if loss > 3 else 0
    if g: x = shelf(x, g, ring)
    return level(x, ring), note
def pause_of(x):
    """(from, to): the longest quiet run (20 dB under the loudest) in the middle"""
    e = env(phone(x)); q = e < e.max() - 20; best = (0, 0); i = 0; n = len(e)
    while i < n:
        j = i
        while j < n and q[j]: j += 1
        if j > i and i > n * .05 and j < n * .85 and j - i > best[1] - best[0]: best = (i, j)
        i = max(j, i + 1)
    return best[0] * 960, best[1] * 960
SHORT = {'say-rampage__A'}   # (its quiet end cut, as in the take the owner heard)
def announcer(x, name):
    """WITH WEIGHT, exactly as approved"""
    if name in SHORT: x = x[max(0, lead(x) - 48):]; e = env(phone(x)); x = x[:(int(np.nonzero(e > e.max() - 30)[0][-1]) + 3) * 960].copy()
    if name not in RIDE:
        y = floats(pipe(x.astype('<f4').tobytes(), '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', '-', '-af', FX, '-f', 'f32le', '-')); y = tail(y[max(0, lead(y) - 48):])
    else:
        x = x[max(0, lead(x) - 48):]; e = env(phone(x)); x = x[:(int(np.nonzero(e > e.max() - 30)[0][-1]) + 3) * 960].copy(); boss = any(q in name for q in ONE); cut = (0, 0) if boss else pause_of(x); assert boss or cut[1] > cut[0], name
        if cut[1] - cut[0] > 0.3 * SR: k = int(cut[0] + 0.2 * SR); x = np.concatenate([x[:k], x[cut[1] - 960:]]); cut = (cut[0], k + 960)
        y = floats(pipe(x.astype('<f4').tobytes(), '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', '-', '-af', FX, '-f', 'f32le', '-')); i = max(0, lead(y) - 48); climb, under = RIDE[name]; n = len(y); g = np.zeros(n)
        if boss: e = int(n * .6); g[:e] = climb * (np.linspace(0, 1, e) - 1)
        else:
            a, b = cut; lv = lambda q: loudest(phone(q)); g[:a] = climb * (np.linspace(0, 1, a) - 1); off = lv(y[b:]) - under - lv(y[:a] * 10 ** (g[:a] / 20)); g[:a] += off; g[a:b] = off * (1 - np.linspace(0, 1, b - a))
        y = tail((y * 10 ** (g / 20))[i:]); y[:24] *= ramp(24); y[-480:] *= 1 - ramp(480)
    g = min(LEVEL - loudest(phone(y)), CEIL + 9 - db(np.abs(y).max()))
    return limit(y * 10 ** (g / 20), 10 ** (CEIL / 20), False), 'with weight'
def alike(p, q):
    """two clips: the lengths' difference (ms), how alike their loudness runs (correlation), the mean gap between their spectra (dB, 24 bands)"""
    a, b = decode(p), decode(q); n = min(len(a), len(b)); ea, eb = env(a[:n]), env(b[:n]); m = min(len(ea), len(eb)); m2 = np.maximum(ea[:m], -60), np.maximum(eb[:m], -60); f = np.fft.rfftfreq(n, 1 / SR); A, B = np.abs(np.fft.rfft(a[:n])) ** 2, np.abs(np.fft.rfft(b[:n])) ** 2
    e = np.geomspace(60, 14000, 25); gap = [abs(10 * np.log10((A[(f >= u) & (f < v)].sum() + 1e-9) / (B[(f >= u) & (f < v)].sum() + 1e-9))) for u, v in zip(e, e[1:])]
    return (len(a) - len(b)) / 48, float(np.corrcoef(*m2)[0, 1]), float(np.mean(gap))

os.makedirs(OUT, exist_ok=True); rows = []; total = {0: 0, 1: 0}
picks = [(i, t, 0) for i, t in parse(WIRED)] + [(i, t, 1) for i, t in parse(LATER)]; twice = {i for i, _, _ in picks if sum(1 for q in picks if q[0] == i) > 1}
S = {x['id']: x for x in META.values()}
asked = json.load(open(os.path.join(SRC, 'tools', 'report.json')))
for i, t, later in picks:
    src, name, say = f'{i}__{t}', f'{i}-{t}' if i in twice else i, i.startswith('say-'); m = {'loop': S[i]['loop'], 'secs': asked[src]['secs'] / 1.1 if src in asked else 1}
    x, note = announcer(read(src), src) if say else effect(read(src), m, i); dur = len(x) / SR; core = x
    if m['loop']: p = int(PAD * SR); x = np.concatenate([x[-p:], x, x[:p]])
    path = os.path.join(OUT, f'{name}.mp3'); encode(x, path, 64 if name == 'avalanche-rumble' else 96); z = decode(path); size = os.path.getsize(path); total[later] += size
    if say: d = alike(path, os.path.join(SRC, 'takes', f'{src}.mp3')); note += f' · against the approved take: {d[0]:+.0f} ms, loudness alike {d[1]:.3f}, spectrum within {d[2]:.2f} dB'; assert abs(d[0]) < 30 and d[1] > 0.98 and d[2] < 1, (src, d)
    ph, pk = loudest(phone(core, m['loop'])), db(np.abs(z).max())
    if m['loop']: at = int(0.1 * SR); w = z[at:at + int(dur * SR)]; two = np.concatenate([w, w]); n = len(w); note += f' · the seam: a jump of {abs(w[0] - w[-1]) / np.percentile(np.abs(np.diff(w)), 99):.2f} of its own steepest step, {db(rms(two[n - 480:n + 480])) - db(rms(w)):+.1f} dB there'
    # (alone-heart: its two beats are 0.95 s apart, its loop a tenth of a second longer than that: cut there, in its silence, it beats evenly every 0.95 s — danger.js pulses with it)
    rows.append(dict(name=name, dur=round(dur, 3), phone=round(ph, 1), loop=[PAD / 2, round(dur - (0.1 if name == 'alone-heart' else 0), 6)] if m['loop'] else None, later=later, h=hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]))
    print(f'{name:16} {"later" if later else "     "} {size / 1024:5.1f} KB  {dur:5.2f} s  phone {ph:6.1f} dB  peak {pk:5.1f} dB  {note}')
v = hashlib.sha1(json.dumps(rows, sort_keys=True).encode()).hexdigest()[:10]
out = ['// BOT BLITZ — THE SOUND SET (docs/botblitz.md "THE SOUND"). GENERATED by scripts/build-botblitz-sounds.py — never edited by hand (tests/botblitz-sound.test.mjs holds',
       '// it against the files). dur = seconds · phone = its loudest moment through a phone\'s speaker, dB · loop = [where a seamless window starts, how long it is] (s).',
       f"export const SET_V = '{v}';", '/** the sounds of the game as it is */', 'export const SET = Object.freeze({']
line = lambda r: f"  '{r['name']}': Object.freeze({{ dur: {r['dur']}, phone: {r['phone']}, loop: {json.dumps(r['loop'])} }}),"
out += [line(r) for r in rows if not r['later']] + ['});', '/** built for later passes: never loaded (none now) */', 'export const LATER = Object.freeze({'] + [line(r) for r in rows if r['later']] + ['});', '']
open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(out))
print(f'THE GAME: {sum(1 for r in rows if not r["later"])} files, {total[0] / 1024:.0f} KB · LATER: {sum(1 for r in rows if r["later"])} files, {total[1] / 1024:.0f} KB -> {JS}')
