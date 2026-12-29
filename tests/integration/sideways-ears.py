"""SIDEWAYS — THE EARS, the measuring half (sideways-ears.mjs records, this says whether it sounds as ordered: docs/sideways.md "THE SOUND").
     python -P -E tests/integration/sideways-ears.py <folder> [<ffmpeg>]        → a table (a … g), exit code 1 when a line is WRONG
Everything is measured on the RECORDING. "phone" = the build's own yardstick (scripts/build-sideways-assets.py `phone`): the K-weighted level of the loudest
100 ms, nothing much under 350 Hz. The page's own numbers are used for one thing only: WHEN something was asked for."""
import json, os, subprocess, sys
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
OUT = sys.argv[1]; RAW = os.path.join(OUT, 'raw')
FF = sys.argv[2] if len(sys.argv) > 2 else 'ffmpeg'
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
wrong, lines = [], 0
def say(good, what, points=''):
    global lines
    lines += 1
    print(('RIGHT ' if good else 'WRONG ') + what + ('' if good or not points else f'\n        → {points}'), flush=True)
    if not good: wrong.append(what)
def info(s): print('      ' + s, flush=True)
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
med = lambda a: float(np.median(a)) if len(a) else float('nan')

# ---- the yardstick: the build's own biquads, over a whole recording at once (their response, through an FFT)
def biquad(sr, kind, fc, q=0.7071, gain_db=0.0):
    A = 10 ** (gain_db / 40); w0 = 2 * np.pi * fc / sr; al = np.sin(w0) / (2 * q); c = np.cos(w0)
    if kind == 'hs':
        b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
        a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
    elif kind == 'lp': b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
    else: b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    return b, a
K_W = [('hs', 1681.97, 0.7072, 4.0), ('hp', 38.135, 0.5003)]
PHONE = [('hp', 350, 0.54), ('hp', 350, 1.31), ('lp', 9000)] + K_W
def filt(x, sr, chain):
    n = 1 << int(np.ceil(np.log2(len(x) + sr // 2)))
    z = np.exp(-2j * np.pi * np.arange(n // 2 + 1) / n); X = np.fft.rfft(x, n)
    for f in chain:
        b, a = biquad(sr, *f); X *= (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)
    return np.fft.irfft(X, n)[:len(x)]
class Level:
    """the level of any stretch of a signal: its loudest `win` s, or its mean"""
    def __init__(s, x, sr, chain=PHONE, win=0.1):
        s.sr = sr; s.n = int(win * sr); y = filt(x, sr, chain) if chain else x.astype(np.float64)
        s.c = np.concatenate([[0.0], np.cumsum(y ** 2)]); s.off = -0.691 if chain else 0.0
    def _r(s, a, b): return max(0, int(a * s.sr)), min(len(s.c) - 1, int(b * s.sr))
    def top(s, a, b):
        i, j = s._r(a, b)
        if j - i <= s.n: return s.mean(a, b)
        c = s.c[i:j + 1]; return s.off + 10 * np.log10((c[s.n:] - c[:-s.n]).max() / s.n + 1e-12)
    def mean(s, a, b): i, j = s._r(a, b); return s.off + 10 * np.log10((s.c[j] - s.c[i]) / max(1, j - i) + 1e-12)
    def series(s, a, b, hop): return np.array([s.mean(t, t + s.n / s.sr) for t in np.arange(a, b, hop)])

F = dict(zip('now perf run held slip tick rev soft rate eng bus siren music sk ch cg red0 red1 scr rail spd voices clock'.split(), range(23)))
class Rec:
    def __init__(s, name):
        s.name = name; s.j = json.load(open(os.path.join(RAW, f'{name}.json'), encoding='utf-8')); s.sr = s.j['sr']; s.t0 = s.j['t0']
        s.x = {t: np.fromfile(os.path.join(RAW, f'{name}.{t}.f32'), dtype=np.float32) for t in s.j['taps']}
        s.f = np.array(s.j['frames'], dtype=np.float64); s.f[:, 0] -= s.t0
        s.played = [dict(p, when=p['when'] - s.t0) for p in s.j['played']]
        s.ev = [(e[0], e[1] - s.t0, e[2], e[3]) for e in s.j['events']]
        s.L = {}
    def lev(s, tap, chain=PHONE, win=0.1):
        k = (tap, chain is PHONE, win)
        if k not in s.L: s.L[k] = Level(s.x[tap], s.sr, chain, win)
        return s.L[k]
    def col(s, k): return s.f[:, F[k]]
    def ids(s, *w): return [p for p in s.played if any(p['id'].startswith(q) for q in w)]
have = lambda n: os.path.exists(os.path.join(RAW, f'{n}.json'))
rec = {n: Rec(n) for n in ('single', 'easy', 'easy-off', 'hot', 'hot-off', 'tunnel-off') if have(n)}
drives = [n for n in ('easy', 'easy-off', 'hot', 'hot-off') if n in rec]; talks = drives + [n for n in ('tunnel-off',) if n in rec]
data = {}
src = open(os.path.join(ROOT, 'js', 'games', 'sideways', 'sound-data.js'), encoding='utf-8').read()
for ln in src.splitlines():
    if ln.startswith("  '") and 'Object.freeze(' in ln: data[ln.split("'")[1]] = json.loads(ln[ln.index('({') + 1:ln.rindex('})') + 1])
FILE = {'engine': 'engine-loop', 'screech': 'screech-loop', 'scrape': 'scrape-loop', 'chirp': 'grip-chirp', 'blip': 'corner-blip', 'siren': 'siren-loop'}
secs = lambda i: data.get(FILE.get(i, i), {'s': 0.9})['s']

# ============ a. THE ORDER OF LOUDNESS
print('\na. THE ORDER OF LOUDNESS (through a phone, the loudest 100 ms of what the speaker gets)')
GROUPS = [('1 the crash', ['crash (a car)', 'crash (the barrier)']), ('2 the announcer', ['say-busted', 'say-nuclear', 'say-nuclear-2', 'say-tunnel', 'say-unstoppable', 'say-impossible', 'say-record']),
          ('3 PERFECT, GEAR UP, NUCLEAR', ['PERFECT', 'PERFECT 5', 'PERFECT 3', 'GEAR UP', 'BIG GEAR', 'nuke-ignite']), ('4 whoop, air brake, siren', ['whoop', 'air-brake', 'siren up close']),
          ('5 gem, near miss, horns', ['gem', 'near-miss', 'near miss + horn', 'horn-car', 'horn-truck']), ('6 the pops', ['pop-small', 'pop-big', 'crackle']), ('7 the engine at full pull, the corner note', ['ENGINE', 'blip']), ('8 the screech', ['screech'])]
ENG = None
if 'single' in rec:
    R = rec['single']; P = R.lev('master'); Q = R.lev('pre'); M = R.j['marks']; alone, over, pre = {}, {}, {}
    for i, m in enumerate(M):
        a = m['at'] - R.t0; b = (M[i + 1]['at'] - R.t0 if i + 1 < len(M) else a + 1.5) - 0.02
        if m['name'] == 'ENGINE': ENG = P.top(a, a + 2.9); ENGM = P.mean(a, a + 2.9); alone['ENGINE'] = ENG; pre['ENGINE'] = Q.top(a, a + 2.9)
        elif m['over']: over[m['name']] = P.top(a, b)
        else: alone[m['name']] = P.top(a, b); pre[m['name']] = Q.top(a, b)
    base = alone['blip'] - pre['blip']                        # (the corner's note is far under both limiters: the chain's own gain)
    print(f'      {"sound":22}{"as mixed":>10}{"out":>8}{"over the engine at full pull":>30}{"both together − the engine":>28}{"what the limiters take":>25}')
    for g, ids in GROUPS:
        info(g)
        for k in ids: info(f'  {k:20}{pre[k] + base:10.1f}{alone[k]:8.1f}{alone[k] - ENG:+24.1f} dB{(over[k] - ENG if k in over else 0):+24.1f} dB{base - (alone[k] - pre[k]):22.1f} dB')
    rest = [k for k in alone if not any(k in ids for _, ids in GROUPS)]
    info('the others: ' + ' · '.join(f'{k} {alone[k] - ENG:+.1f}' for k in sorted(rest, key=lambda k: -alone[k])) + ' (dB over the engine)')
    for (g, a), (h, c) in zip(GROUPS, GROUPS[1:]):
        lo = min(a, key=lambda k: alone[k]); hi = max(c, key=lambda k: alone[k]); d = alone[lo] - alone[hi]
        say(d >= -0.3, f'"{g}" over "{h}": the softest of the one ({lo}) against the loudest of the other ({hi}) {d:+.1f} dB', f'sounds.js#LEVEL / MIX: {lo} up or {hi} down by {abs(d):.1f} dB')
    # (U6: what a bang IS — in bed with headphones it must not hurt; it stands further over a quieter engine. U5's biggest, recorded the same way: −11.1)
    big = max(alone, key=lambda k: alone[k]); d = alone[big] - ENG
    say(alone[big] <= -10.6, f'the biggest bang ({big}) is no louder than U5\'s: {alone[big]:.1f} dB (−11.1); {d:.1f} over the engine at full pull', 'sounds.js#LEVEL')
    info(f'the engine at full pull: {ENG:.1f} dB its loudest 100 ms, {ENGM:.1f} on average')
heard = {}
for n in ('easy-off', 'hot-off'):
    if n not in rec: continue
    R = rec[n]; P = R.lev('master')
    for p in R.played:
        a = p['when']; heard.setdefault(p['id'], []).append((P.top(a, a + min(secs(p['id']) + 0.05, 0.6)), P.top(a - 0.3, a - 0.02)))
if heard:
    info('IN THE DRIVES, as they really came (music off; the middle one of each): its loudest 100 ms · how far it stands over the 0.3 s before it')
    for k in sorted(heard, key=lambda k: -med([v[0] for v in heard[k]])): info(f'  {k:18}{len(heard[k]):4} ×{med([v[0] for v in heard[k]]):8.1f} dB{med([v[0] - v[1] for v in heard[k]]):+8.1f} dB')

# ============ b. HOW OFTEN
print('\nb. HOW OFTEN (a minute of driving)')
def runspan(R): r = R.f[R.col('run') == 1]; return r[0, 0], r[-1, 0]
for n in drives:
    if n.endswith('-off'): continue
    R = rec[n]; a, z = runspan(R); T = (z - a) / 60; cnt = {}
    for p in R.played: cnt[p['id']] = cnt.get(p['id'], 0) + 1
    info(f'{n}: {z - a:.1f} s driven, {len(R.played) / T:.0f} sounds a minute — ' + ' · '.join(f'{k} {v / T:.1f}' for k, v in sorted(cnt.items(), key=lambda e: -e[1])))
for n in drives:
    R = rec[n]; pops = [t for e, t, _, p in R.ev if e == 'pop' and p and p['i'] == 0]
    own = [t for e, t, _, p in R.ev if e in ('gear', 'near', 'land')]
    stray = [p['when'] for p in R.ids('pop-small', 'pop-big') if p['id'] != 'pop-ups' and not any(abs(p['when'] - t) < 0.05 for t in pops + own)]
    say(not stray, f'{n}: every pop is a release\'s, a GEAR UP\'s, or NUCLEAR\'s jets at a near miss / a landing — none into a slide ({len(stray)} without one)', 'sfx.js: the pop event')
    a, z = runspan(R); T = (z - a) / 60; info(f'{n}: a minute has {len([1 for p in R.ids("pop-small")]) / T:.0f} small pops, {len([1 for p in R.ids("pop-big")]) / T:.0f} big ones, {len(R.ids("chirp")) / T:.0f} chirps, {len(R.ids("crackle")) / T:.0f} crackles, {len(R.ids("perfect-blast", "nuke-ignite")) / T:.0f} blasts')
    for what, i, lo in (('crackle', 'crackle', 3.9), ('chirp', 'chirp', 1.95)):
        ts = [p['when'] for p in R.ids(i)]; g = np.diff(ts); say(len(g) == 0 or g.min() >= lo, f'{n}: {what} {len(ts)} ×, the closest two {g.min() if len(g) else float("nan"):.1f} s apart (at least {lo:.1f})', 'sounds.js#CRACKLE / CHIRP gap')
    bang = [p['when'] for p in R.ids('perfect-blast', 'nuke-ignite', 'gear-up')]; on = [p['when'] for p in R.ids('chirp') if any(-0.02 < p['when'] - t < 0.38 for t in bang)]
    say(not on, f'{n}: no chirp in the 0.4 s after a blast ({len(on)})', 'sounds.js#CHIRP blast')
    bl = [p['when'] for p in R.ids('perfect-blast')]; nk = [p['when'] for p in R.ids('nuke-ignite')]; pf = [t for e, t, _, _ in R.ev if e == 'perfect']
    miss = [t for t in pf if sum(abs(t - q) < 0.08 for q in bl + nk) != 1]
    extra = [q for q in bl if not any(abs(t - q) < 0.08 for t in pf)]
    say(not miss and not extra, f'{n}: a blast on every PERFECT — {len(pf)} PERFECTs, {len(bl)} blasts + {len(nk)} NUCLEAR in their place; missing or doubled {len(miss)}, without a PERFECT {len(extra)}', 'sfx.js#bangs / admit')
    every = sorted(p['when'] for p in R.played if p['id'] not in ('blip',)); a, z = runspan(R)
    say(all(sum(1 for p in R.played if p['id'] == i and abs(p['when'] - t) < 0.12) >= 1 for e, i in (('near', 'near-miss'), ('gem', 'gem'), ('chase', 'whoop'), ('brake', 'air-brake'), ('gear', 'gear-up'), ('jump', 'jump'), ('land', 'landing')) for ev, t, _, _ in R.ev if ev == e),
        f'{n}: every near miss, gem, whoop, air brake, GEAR UP, jump, landing was heard', 'sfx.js: a voice refused (admit) or a sound of the second set not decoded yet')

# ============ c. THE ANNOUNCER + THE MUSIC UNDER HIM
print('\nc. THE ANNOUNCER, THE MUSIC UNDER HIM')
SONG = {}
def song(R):
    """the music's own level, moment by moment: the bus against the very song it plays (its bass, under the sweep's filter) — [t], [gain]"""
    if R.name in SONG: return SONG[R.name]
    raw = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-i', os.path.join(ROOT, 'audio', 'sideways', 'night-drive.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(R.sr), '-'], capture_output=True).stdout
    lo = [('lp', 300, 0.54), ('lp', 300, 1.31), ('hp', 40)]
    s = filt(np.frombuffer(raw, dtype=np.float32).astype(np.float64), R.sr, lo); m = filt(R.x['music'], R.sr, lo); a, _ = runspan(R)
    i = int((a + 6) * R.sr); w = m[i:i + 2 * R.sr]; n = 1 << int(np.ceil(np.log2(len(s) + len(w))))
    c = np.fft.irfft(np.fft.rfft(s, n) * np.conj(np.fft.rfft(w, n)), n)[:len(s)]; k = int(np.argmax(c)) - i
    q = np.zeros(len(m)); u, v = max(0, -k), min(len(m), len(s) - k); q[u:v] = s[u + k:v + k]
    W = int(0.05 * R.sr); C = lambda y: np.concatenate([[0.0], np.cumsum(y)]); sm, ss = C(q * m), C(q * q); t = np.arange(0, len(m) - W, int(0.01 * R.sr))
    g = (sm[t + W] - sm[t]) / (ss[t + W] - ss[t] + 1e-9); SONG[R.name] = ((t + W / 2) / R.sr, g / np.median(g[(t / R.sr > a + 3) & (t / R.sr < a + 12)]) * med(R.col('music')[(R.f[:, 0] > a + 3) & (R.f[:, 0] < a + 12)]))
    return SONG[R.name]
for n in talks:
    R = rec[n]; a, z = runspan(R); L = sorted(R.ids('say-'), key=lambda p: p['when'])
    gap = [q['when'] - (p['when'] + secs(p['id'])) for p, q in zip(L, L[1:])]
    info(f'{n}: ' + (' · '.join(f"{p['id'][4:].upper()} at {p['when'] - a:.1f} s" for p in L) or 'no line'))
    # (the first 2 s are counted on THE GAME's OWN clock, as its rule does. TRAP: a frame's stamp on the audio clock is taken after that frame's work, and that
    #  clock moves in steps of 10.7 ms: the run's heavy first frame can push its stamp one step late, and a line at 2.000 s read 1.989)
    if R.f.shape[1] <= F['clock']: say(False, f'{n}: recorded without the game\'s own clock', 'an old recording: record it again'); continue
    c0 = R.col('clock')[R.col('run') == 1][0]; first = [p['clock'] - c0 for p in L]
    say(all(g > 0 for g in gap) and all(q >= 2 for q in first), f'{n}: {len(L)} line(s), never two together (the closest {min(gap) if gap else float("nan"):.2f} s after the one before), none in the first 2 s of the run (the first at {min(first) if first else float("nan"):.3f} s)', 'sounds.js#sayNext')
    if L:   # (and that clock is no faster than the real one: heard from the last frame before the run on — a step of the audio clock allowed)
        b0 = R.f[R.col('run') == 0, 0]; b0 = b0[b0 < a][-1]; say(all(p['when'] - b0 >= q - 0.011 for p, q in zip(L, first)), f'{n}: the game\'s clock against the audio clock: ' + ' · '.join(f"{q:.3f} s = {p['when'] - a:.3f} s" for p, q in zip(L, first)), 'stage.js: N[CLOCK]')
    if n.endswith('-off'): continue
    t, g = song(R); at = lambda u, v: g[(t >= u) & (t < v)]
    for p in L:
        s0 = p['when']; e0 = s0 + secs(p['id']); low, was = med(at(s0 + 0.35, e0 - 0.05)), med(at(s0 - 0.35, s0 - 0.05)); later = [q['when'] for q in R.played if (q['id'] in ('gear-up', 'barrier-hit') and s0 - 2.5 < q['when'] < e0 + 1.2) or (q['id'].startswith('say-') and s0 < q['when'] < e0 + 2)]   # (another duck, or the next line right behind: its way back is not this one's)
        after = med(at(e0 + 1.5, e0 + 2.0)); q = at(e0 - 0.05, e0 + 2); tt = np.arange(len(q)) * 0.01 - 0.05; up = tt[np.argmax(q > low + 0.9 * (after - low))] if after > low else float('nan')
        info(f'  {p["id"]}: the music {was:.2f} → {low:.2f} under it → {after:.2f}; back (90 %) {up:.2f} s after its last word{"  (another duck near: " + str(len(later)) + ")" if later else ""}')
        say(0.24 <= low <= 0.42, f'{n}: under {p["id"]} the music is at {low:.2f} (about a third)', 'sounds.js#DUCK.say')
        if not later: say(0.35 <= up <= 1.0, f'{n}: after {p["id"]} the music is back in {up:.2f} s (about 0.6)', 'sounds.js#DUCK.sayOut')

# ============ d. NO CLIPPING
print('\nd. NO CLIPPING')
for n in rec:
    R = rec[n]; pk = db(np.abs(R.x['master']).max()); ov = int((np.abs(R.x['master']) >= 1).sum()); i = int(np.argmax(np.abs(R.x['master']))) / R.sr
    near = [p['id'] for p in R.played if -0.02 < i - p['when'] < 0.6]
    say(pk < 0, f'{n}: the highest sample {pk:+.2f} dBFS at {i:.1f} s ({", ".join(near[-4:]) or "—"}); {ov} samples over full scale', f'sounds.js#TRIM down by {pk + 0.5:.1f} dB, or LIMITER harder')
    if n not in drives: continue
    d = R.f[(R.col('run') == 1) & (R.f[:, 0] > runspan(R)[0] + 1.5)]   # (a limiter's own meter starts at 16.6 dB and falls for a second: its first use, no real squeeze)
    for k, w in (('red1', "the game's own limiter"), ('red0', "the site's limiter")): v = -d[:, F[k]]; info(f'  {w}: the middle {np.median(v):.1f} dB, one frame in twenty over {np.percentile(v, 95):.1f}, the most {v.max():.1f}; over 3 dB {100 * np.mean(v > 3):.0f} % of the drive, over 6 dB {100 * np.mean(v > 6):.0f} %')

# ============ e. THE ENGINE'S PITCH IN THE RECORDING
print("\ne. THE ENGINE's PITCH (found in the recording: the loop's own wave, at every pitch, laid over it)")
SRD = 6000
BAND = [('lp', 2200, 0.54), ('lp', 2200, 1.31), ('hp', 60)]
def dec(file):
    raw = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-i', os.path.join(ROOT, 'assets', 'sideways', 'audio', f'{file}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
U5_ALL = {'by ear (K-weighted)': (K_W, -18.1), 'as it is': (None, -17.9)}      # U5's engine over a whole drive, no dip (this script's own recording of it, Dec 28 2026)
class Ear:
    """at which pitch the engine's loop fits a stretch of the recording best (every place in the loop, every pitch by 0.01)"""
    RATES = np.arange(0.55, 1.36, 0.01)
    def __init__(s, W=0.1):
        s.n = 1 << 16; s.W = int(W * SRD); s.m = s.n - s.W; Y, E = [], []; x = filt(dec('engine-loop'), 48000, BAND)
        for r in s.RATES:
            y = np.interp(np.arange(0, len(x) - 2, 48000 / SRD * r), np.arange(len(x)), x)[:s.m]
            c = np.concatenate([[0.0], np.cumsum(y ** 2)]); e = np.full(s.m, 1e9); q = np.sqrt(np.maximum(c[s.W:] - c[:-s.W], 1e-9)); e[:len(q)] = q
            Y.append(np.fft.rfft(y, s.n)); E.append(1 / e)
        s.Y, s.E = np.array(Y, dtype=np.complex64), np.array(E, dtype=np.float32)
    def hear(s, w):
        """→ (pitch, how sure 0 … 1)"""
        X = np.conj(np.fft.rfft(w, s.n)).astype(np.complex64); nw = np.sqrt((w ** 2).sum()) + 1e-9
        c = (np.fft.irfft(s.Y * X, s.n, axis=1)[:, :s.m] * s.E).max(axis=1); i = int(np.argmax(c)); return float(s.RATES[i]), float(c[i]) / nw
asked = lambda spd, soft: (0.74 + 0.28 * np.clip((spd - 25.2) / 15.3, 0, 1)) * (0.9 + 0.2 * soft)      # sounds.js#ENGINE
ear = Ear() if any(n.endswith('-off') for n in drives) else None
for n in drives:
    if not n.endswith('-off'): continue
    R = rec[n]; tt, held, run, slip, rev, spd = R.f[:, 0], R.col('held'), R.col('run'), np.abs(R.col('slip')), R.col('rev'), R.col('spd'); a, z = runspan(R); at = lambda k, t: float(np.interp(t, tt, R.col(k)))
    gears = [t for e, t, _, _ in R.ev if e == 'gear']; y = filt(R.x['eng'], R.sr, BAND)[::R.sr // SRD]
    # the pitch, every 0.1 s, out of the recording — against what its revs ask for
    T = [t for t in np.arange(a + 1.6, z - 0.1, 0.1)]; H = [ear.hear(y[max(0, int(t * SRD) - ear.W // 2):][:ear.W]) for t in T]
    good = [(t, q) for t, (q, v) in zip(T, H) if v >= 0.6]; calm = [(t, q) for t, q in good if not any(-0.1 < t - g < 1.0 for g in gears)]
    err = [q / asked(at('spd', t), at('soft', t + ear.W / SRD / 2 - 0.015)) - 1 for t, q in calm]
    say(len(good) > 0.6 * len(T) and abs(med(err)) <= 0.02 and np.percentile(np.abs(err), 80) <= 0.06, f'{n}: heard in the recording, its pitch is its speed\'s and its revs\' ({len(good)} of {len(T)} moments sure; the middle one {100 * med(err):+.1f} %, four in five within {100 * np.percentile(np.abs(err), 80):.1f} %)', 'sounds.js#ENGINE')
    qs = [q for _, q in good]; info(f'  from {np.percentile(qs, 2):.2f} to {np.percentile(qs, 98):.2f} (× the loop as it is)')
    # NEVER A DEAD NOTE: how long the asked pitch stays within 1 % — over 2 s only on a straight. (U5's line was 3 %, half a semitone: that engine swung over 60 %.
    # This one is ordered calm: its revs move it by 22 % in all, by 11 % in a drive — in a quick row of corners it may stay inside 3 % for 7 s)
    rate = R.col('rate'); idx = np.nonzero((run == 1) & (tt > a + 0.5) & (rate > 0))[0]; frm = idx[0]; runs = []
    for i in idx[1:]:
        if abs(rate[i] / rate[frm] - 1) > 0.01: runs.append((tt[i] - tt[frm], tt[frm], tt[i])); frm = i
    runs.append((tt[idx[-1]] - tt[frm], tt[frm], tt[idx[-1]])); long = [r for r in runs if r[0] > 2]
    slid = [r for r in long if ((slip > 0.105) & (held > 0.5) & (tt > r[1] + 0.3) & (tt < r[2] - 0.1)).any()]
    say(not slid, f'{n}: never a dead note: nothing over 2 s within 1 % but a straight: the longest {max(r[0] for r in runs):.1f} s; {len(long)} over 2 s ({", ".join(f"{r[1] - a:.0f} s: {r[0]:.1f}" for r in long[:6]) or "none"}), with a slide in it {len(slid)}', 'fx.js#REV')
    st = np.abs(np.diff(rate[idx]) / rate[idx][:-1]); say(st.max() <= 0.075, f'{n}: no jump in it: the biggest step between two frames {100 * st.max():.1f} %', 'fx.js#REV tau')
    # A SLIDE: where the revs are as it goes
    ins = [tt[i] for i in idx[1:] if held[i] > 0.5 and rev[i] < rev[i - 1] - 0.02 and rev[i - 1] >= rev[max(0, i - 2)] - 0.002 and slip[i] > 0.1]; info(f'  {len(ins)} slides pull the revs down ({60 * len(ins) / (z - a):.0f} a minute)')
    # NO CLICK in the engine's own tap: a burst over 9 kHz a millisecond long (TRAP: filter first, cut second — a cut wave's own edge reads as a click)
    q = filt(R.x['eng'], R.sr, [('hp', 9000, 0.54), ('hp', 9000, 1.31)])[int((a + 0.6) * R.sr):int((z - 0.1) * R.sr)]; w = R.sr // 1000; e = np.sqrt(np.add.reduceat(q ** 2, np.arange(0, len(q) - w, w)) / w)
    bg = np.array([np.median(e[max(0, i - 30):i + 30]) for i in range(len(e))]); hit = np.nonzero((e > bg * 12) & (e > 0.004))[0]
    say(len(hit) == 0, f'{n}: no click in the engine by itself ({len(hit)}{": " + ", ".join(f"{h / 1000 + 0.6:.2f} s" for h in hit[:6]) if len(hit) else ""})', 'sfx.js#ease')
    E = R.lev('eng', PHONE); lo, hi = [], []
    for t in np.arange(a + 1.6, z - 0.2, 0.1):
        if at('bus', t) > 0.98 and at('bus', t + 0.1) > 0.98: (hi if at('rev', t) > 0.95 else lo if at('rev', t) < 0.45 else []).append(E.mean(t, t + 0.1))
    # NEVER HIGH, NEVER LOUD (U6): its own tap, a third of a second at a time — its strongest tone, and whatever is its own above 1.5 kHz against it
    N = 1 << 14; w0 = np.hanning(N); fq = np.fft.rfftfreq(N, 1 / R.sr); by, hiss = {}, []
    for t in np.arange(a + 1.6, z - N / R.sr, 0.17):
        if at('bus', t) < 0.25: continue
        p = db(np.abs(np.fft.rfft(R.x['eng'][int(t * R.sr):][:N] * w0))); by.setdefault(f"{at('spd', t + N / R.sr / 2):.0f}", []).append(float(fq[np.argmax(p)])); hiss.append(p[fq >= 1500].max() - p.max())
    top = max(max(v) for v in by.values())
    say(top < 210, f'{n}: its strongest tone never over 210 Hz: {top:.0f} at the most (' + ' · '.join(f'{k} m/s: {min(v):.0f} – {max(v):.0f}' for k, v in sorted(by.items())) + ')', 'sounds.js#ENGINE lo, hi, span')
    say(max(hiss) <= -20, f'{n}: nothing of its own above 1.5 kHz within 20 dB of it: the nearest {max(hiss):.1f} dB, the middle one {med(hiss):.1f}', 'the loop: its bell at 620 Hz')
    i, j = int((a + 1.6) * R.sr), int((z - 0.1) * R.sr); free = np.interp(np.arange(i, j) / R.sr, tt, R.col('bus')) > 0.98
    for how, (chain, was) in U5_ALL.items():
        v = -0.691 * bool(chain) + 10 * np.log10(np.mean((filt(R.x['eng'].astype(np.float64), R.sr, chain) if chain else R.x['eng'].astype(np.float64))[i:j][free] ** 2))
        say(v <= was - 2, f'{n}: over ALL frequencies (headphones) it is 2 dB and more under U5\'s, {how}: {v:.1f} against {was} ({v - was:+.1f})', "sounds.js#LEVEL.engine down")
    if len(lo) > 3 and len(hi) > 3: info(f'  its level at full pull {med(hi):.1f} dB, low in its revs {med(lo):.1f} ({med(lo) - med(hi):+.1f})')

# ============ f. THE ENGINE UNDER THE MUSIC
print('\nf. THE ENGINE UNDER THE MUSIC (both buses, after their sliders, through a phone)')
for n in ('easy', 'hot'):
    if n not in rec: continue
    R = rec[n]; A, B = R.lev('sfx'), R.lev('music'); Af, Bf = R.lev('sfx', K_W), R.lev('music', K_W); a, z = runspan(R); tt = R.f[:, 0]; pull, off = [], []
    for t in np.arange(a + 2, z - 0.2, 0.1):
        k = np.searchsorted(tt, t)
        if any(-0.12 < t - p['when'] < secs(p['id']) + 0.1 for p in R.played if p['id'] != 'blip') or R.f[k, F['siren']] > 0 or R.f[k, F['music']] < 0.5: continue
        (pull if R.f[k, F['rev']] > 0.8 else off).append((A.mean(t, t + 0.1), B.mean(t, t + 0.1), Af.mean(t, t + 0.1), Bf.mean(t, t + 0.1), R.f[k, F['music']]))
    for what, v, lo in (('high in its revs', pull, 0), ('low (with the screech)', off, -4)):
        if len(v) < 5: info(f'{n}, {what}: too few moments with nothing else'); continue
        v = np.array(v); d = v[:, 0] - v[:, 1]
        say(np.median(d) >= lo, f'{n}: the engine {what} against the music: {np.median(d):+.1f} dB through a phone ({np.median(v[:, 0]):.1f} against {np.median(v[:, 1]):.1f}), one moment in ten under {np.percentile(d, 10):+.1f}; all frequencies {np.median(v[:, 2] - v[:, 3]):+.1f} ({len(v)} moments; the music at {np.median(v[:, 4]):.2f})', "sounds.js#LEVEL.engine up, or MIX.music down")

# ============ g. ANYTHING ELSE
print('\ng. ANYTHING ELSE')
if os.path.exists(os.path.join(RAW, 'loops.json')):
    for k, loop in json.load(open(os.path.join(RAW, 'loops.json'))).items():
        x = np.fromfile(os.path.join(RAW, f'loop.{k}.f32'), dtype=np.float32).astype(np.float64); L = loop * 48000; step = np.abs(np.diff(x)); E = Level(x, 48000, K_W, 0.02); J, D = [], []
        chg = lambda t: E.mean(t, t + 0.04) - E.mean(t - 0.04, t)
        for w in (1, 2): i = int(round(w * L)); J.append(step[i - 4:i + 4].max() / np.percentile(step, 99)); D.append(chg(w * loop))
        own = np.abs([chg(t) for t in np.arange(0.1, loop - 0.1, 0.02)])
        say(max(J) <= 2 and max(np.abs(D)) <= max(3, np.percentile(own, 99)), f'the {k} loop\'s seam: its biggest step {max(J):.2f} × the loop\'s own big ones (1 in 100), the level across it {max(D, key=abs):+.1f} dB (inside the loop 1 in 100 changes by {np.percentile(own, 99):.1f})', 'scripts/build-sideways-assets.py: the loop')
for n in ('easy-off', 'hot-off'):
    if n not in rec: continue
    R = rec[n]; a, z = runspan(R); P = R.lev('master'); s = P.series(a + 0.5, z - 0.1, 0.02); t = np.arange(a + 0.5, z - 0.1, 0.02); ref = np.median(s)
    say(s.min() >= ref - 14, f'{n}: never silent while driving: the softest 100 ms {s.min() - ref:.1f} dB under the middle one, at {t[int(np.argmin(s))] - a:.1f} s')
    # a cut or a start with a click: a burst over 9 kHz, a millisecond long, that no sound's own start explains
    y = filt(R.x['master'], R.sr, [('hp', 9000, 0.54), ('hp', 9000, 1.31)]); w = R.sr // 1000; e = np.sqrt(np.add.reduceat(y ** 2, np.arange(0, len(y) - w, w)) / w); bg = np.array([np.median(e[max(0, i - 30):i + 30]) for i in range(len(e))])
    hit = [i / 1000 for i in np.nonzero((e > bg * 12) & (e > 0.004))[0] if a < i / 1000 < z + 3]; hit = [h for h in hit if not any(-0.03 < h - p['when'] < secs(p['id']) for p in R.played)]; hit = [h for i, h in enumerate(hit) if i == 0 or h - hit[i - 1] > 0.02]
    say(len(hit) == 0, f'{n}: no click outside a sound of its own ({len(hit)}{": " + ", ".join(f"{h - a:.2f} s" for h in hit[:6]) if hit else ""})')
    rest = len(R.x['master']) / R.sr
    if any(e[0] == 'crash' for e in R.ev) and rest > z + 1.5:
        c = [e[1] for e in R.ev if e[0] == 'crash'][0]; q = P.series(c, rest - 0.1, 0.1); last = max(p['when'] + secs(p['id']) for p in R.played); quiet = np.nonzero(q > -60)[0]
        eng = R.lev('eng', K_W, 0.02).series(c, c + 0.5, 0.01); gone = np.nonzero(eng < R.lev('eng', K_W, 0.02).mean(c - 0.4, c - 0.1) - 30)[0]
        info(f'{n}: after the crash: the engine is gone (−30 dB) in {gone[0] * 10 if len(gone) else float("nan"):.0f} ms; heard until {quiet[-1] * 0.1:.1f} s after it (its last file ends at {last - c:.1f} s)')
    info(f'{n}: the most voices at once {int(R.col("voices").max())} of 10')
print(f'\n{lines - len(wrong)} of {lines} lines RIGHT' + (f'; WRONG: {len(wrong)}' if wrong else ''))
sys.exit(1 if wrong else 0)
