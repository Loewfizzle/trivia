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

F = dict(zip('now perf run held slip tick gas mix rate eng bus siren music sk ch cg red0 red1 scr rail spd voices'.split(), range(22)))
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
FILE = {'screech': 'screech-loop', 'scrape': 'scrape-loop', 'chirp': 'grip-chirp', 'blip': 'corner-blip', 'siren': 'siren-loop'}
secs = lambda i: data.get(FILE.get(i, i), {'s': 0.9})['s']

# ============ a. THE ORDER OF LOUDNESS
print('\na. THE ORDER OF LOUDNESS (through a phone, the loudest 100 ms of what the speaker gets)')
GROUPS = [('1 the crash', ['crash (a car)', 'crash (the barrier)']), ('2 the announcer', ['say-busted', 'say-nuclear', 'say-tunnel', 'say-record']),
          ('3 PERFECT, GEAR UP, NUCLEAR', ['PERFECT', 'PERFECT 5', 'PERFECT 3', 'GEAR UP', 'BIG GEAR', 'nuke-ignite']), ('4 whoop, air brake, siren', ['whoop', 'air-brake', 'siren up close']),
          ('5 gem, near miss, horns', ['gem', 'near-miss', 'near miss + horn', 'horn-car', 'horn-truck']), ('6 the pops', ['pop-small', 'pop-big', 'crackle']), ('7 the engine at full pull', ['ENGINE']), ('8 screech, corner note', ['screech', 'blip'])]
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
    big = max(alone, key=lambda k: alone[k]); d = alone[big] - ENG
    say(d <= 10.5, f'the biggest bang ({big}) is {d:.1f} dB over the engine at full pull (at most about 10); with the engine under it {over.get(big, alone[big]) - ENG:.1f}', 'sounds.js#LEVEL')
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
    into = [p['when'] for p in R.ids('pop-small') if not any(abs(p['when'] - t) < 0.03 for t in pops)]
    for what, ts in (('pops into slides', into), ('crackle', [p['when'] for p in R.ids('crackle')]), ('surge', [p['when'] for p in R.ids('engine-surge')])):
        g = np.diff(ts); say(len(g) == 0 or g.min() >= 3.9, f'{n}: {what} {len(ts)} ×, the closest two {g.min() if len(g) else float("nan"):.1f} s apart (at least 4)', 'sounds.js#POPS / CRACKLE / SURGE gap')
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
    g = (sm[t + W] - sm[t]) / (ss[t + W] - ss[t] + 1e-9); SONG[R.name] = ((t + W / 2) / R.sr, g / np.median(g[(t / R.sr > a + 3) & (t / R.sr < a + 12)]) * 0.72)
    return SONG[R.name]
for n in talks:
    R = rec[n]; a, z = runspan(R); L = sorted(R.ids('say-'), key=lambda p: p['when'])
    gap = [q['when'] - (p['when'] + secs(p['id'])) for p, q in zip(L, L[1:])]
    info(f'{n}: ' + (' · '.join(f"{p['id'][4:].upper()} at {p['when'] - a:.1f} s" for p in L) or 'no line'))
    say(all(g > 0 for g in gap) and all(p['when'] - a >= 1.99 for p in L), f'{n}: {len(L)} line(s), never two together (the closest {min(gap) if gap else float("nan"):.2f} s after the one before), none in the first 2 s', 'sounds.js#sayNext')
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
print("\ne. THE ENGINE's PITCH OVER A SLIDE (found in the recording: the loops' own wave, at every pitch, laid over it)")
SRD = 6000
BAND = [('lp', 2200, 0.54), ('lp', 2200, 1.31), ('hp', 120)]
def dec(file):
    raw = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-i', os.path.join(ROOT, 'assets', 'sideways', 'audio', f'{file}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
class Ear:
    """which of the engine's two loops, at which pitch, fits a stretch of the recording best (every place in the loop, every pitch by 0.01)"""
    RATES = np.arange(0.66, 1.42, 0.01)
    def __init__(s, W=0.05):
        s.n = 1 << 16; s.W = int(W * SRD); s.m = s.n - s.W; s.bank = []
        for f in ('engine-on', 'engine-off'):
            x = filt(dec(f), 48000, BAND); Y, E = [], []
            for r in s.RATES:
                y = np.interp(np.arange(0, len(x) - 2, 48000 / SRD * r), np.arange(len(x)), x)[:s.m]
                c = np.concatenate([[0.0], np.cumsum(y ** 2)]); e = np.full(s.m, 1e9); q = np.sqrt(np.maximum(c[s.W:] - c[:-s.W], 1e-9)); e[:len(q)] = q
                Y.append(np.fft.rfft(y, s.n)); E.append(1 / e)
            s.bank.append((np.array(Y, dtype=np.complex64), np.array(E, dtype=np.float32)))
    def hear(s, w):
        """→ (pitch, how sure 0 … 1, 0 = the on loop / 1 = the off loop)"""
        X = np.conj(np.fft.rfft(w, s.n)).astype(np.complex64); nw = np.sqrt((w ** 2).sum()) + 1e-9; best = (0.0, 0.0, 0)
        for k, (Y, E) in enumerate(s.bank):
            c = (np.fft.irfft(Y * X, s.n, axis=1)[:, :s.m] * E).max(axis=1); i = int(np.argmax(c)); v = float(c[i]) / nw
            if v > best[1]: best = (float(s.RATES[i]), v, k)
        return best
gear = lambda spd: 0.96 + 0.12 * np.clip((spd - 24) / 8.6, 0, 1)
ear = Ear() if any(n.endswith('-off') for n in drives) else None
for n in drives:
    if not n.endswith('-off'): continue
    R = rec[n]; f = R.f; tt, g, held, run = f[:, 0], R.col('gas'), R.col('held'), R.col('run')
    ins = [tt[i] for i in range(1, len(f)) if g[i] == 0 and g[i - 1] == 1 and run[i] == 1]; ons = [tt[i] for i in range(1, len(f)) if g[i] == 1 and g[i - 1] == 0 and run[i] == 1]
    outs = [tt[i] for i in range(1, len(f)) if held[i] < 0.5 <= held[i - 1] and run[i] == 1]; gears = [t for e, t, _, _ in R.ev if e == 'gear']; end = runspan(R)[1]
    S = []
    for a in ins:
        on = next((t for t in ons if t > a), None)
        if on is None: continue
        nxt = min([t for t in ins if t > on] + [end]); lets = [t for t in outs if a < t < on]; frm = max([t for t in ons if t < a] + [runspan(R)[0]])
        if lets and on - a > 0.5 and a - frm > 0.35 and not any(frm < t < nxt and (a - 0.7 < t < on + 1.4) for t in gears): S.append((any(on - 0.05 < p['when'] < on + 0.1 for p in R.ids('engine-surge')), -min(nxt - on, 1.4), a, lets[-1], on, nxt))
    S = sorted(S)[:6]; info(f'{n}: {len(ins)} slides took the gas off; listened to {len(S)} (no gear near; those with no surge over the climb first: {sum(1 for q in S if not q[0])})')
    if not S: continue
    # (the engine's own tap is listened to for the numbers; the master for the proof that it comes out)
    y = {k: filt(R.x[k], R.sr, BAND)[::R.sr // SRD] for k in ('eng', 'master')}
    H = lambda t, tap: ear.hear(y[tap][max(0, int(t * SRD) - ear.W // 2):][:ear.W])
    bins, two, sure, tot = {}, {}, 0, 0
    for surge, _, a, out, on, nxt in S:
        G = gear(float(np.interp(a, tt, R.col('spd')))); line = []
        pts = [('in', a, d) for d in (-0.05, 0.03, 0.06, 0.09, 0.12, 0.16, 0.2, 0.3)] + [('hold', a, out - a - 0.03), ('wait', on, -0.13), ('wait', on, -0.04)] + [('up', on, d) for d in (0.06, 0.12, 0.2, 0.4, 0.6, 0.9, 1.2, 1.35) if on + d < nxt - 0.03]
        for w, z0, d in pts:
            q, v, k = H(z0 + d, 'eng'); tot += 1
            if v < 0.6: continue
            sure += 1; bins.setdefault((w, d if w in ('in', 'up') else 0), []).append(q / G) if not (surge and w == 'up') else two.setdefault(d, []).append(q / G); line.append(f'{w} {d:+.2f} {q / G:.2f}{"" if k == 0 else "°"}')
        for w, t in (('m hold', out - 0.03), ('m top', on + 1.2 if on + 1.25 < nxt else None)):
            if t is not None:
                q, v, k = H(t, 'master')
                if v > 0.5 and not (surge and w == 'm top'): bins.setdefault((w, 0), []).append(q / G)
        info(f'  the slide at {a:.1f} s ({out - a:.2f} s held, the gas {on - out:.2f} s after it{", a surge" if surge else ""}): ' + ' · '.join(line))
    B = lambda w, d=0: med(bins.get((w, d), [])); wait = med([q[4] - q[3] for q in S])
    ds = [d for w, d in sorted(bins) if w == 'in']; vs = [B('in', d) for d in ds]; there = next((d for d, v in zip(ds, vs) if d > 0 and v <= 0.79), float('nan'))
    info('  the middle of them, ° = the off loop: into it ' + ' '.join(f'{d:+.2f}:{v:.2f}' for d, v in zip(ds, vs)) + ' | up again ' + ' '.join(f'{d:+.2f}:{B("up", d):.2f}' for w, d in sorted(bins) if w == 'up') + f' (sure of {sure} of {tot})')
    say(there <= 0.17 and 0.72 <= B('in', 0.3) <= 0.78, f'{n}: into the slide {vs[0]:.2f} → {B("in", 0.3):.2f}, there {there:.2f} s after it began (about 0.75 within 0.12; a 50 ms ear)', 'sounds.js#GAS low / drop')
    say(abs(B('hold') - 0.75) <= 0.04 and abs(B('wait') - 0.75) <= 0.04, f'{n}: held down while it slides {B("hold"):.2f}, and until the gas {B("wait"):.2f}', 'sounds.js#GAS')
    say(0.2 <= wait <= 0.33, f'{n}: the gas {wait:.2f} s after the release (about 0.25)', 'sounds.js#GAS wait')
    top = next((B('up', d) for d in (1.35, 1.2) if ('up', d) in bins), float('nan'))
    if 1.2 in two: top = med(two.get(1.35, two[1.2]))   # (the surge is over by then: the loop is alone)
    if ('up', 0.12) in bins: say(0.83 <= B('up', 0.12) <= 0.95, f'{n}: the climb begins at {B("up", 0.12):.2f} (0.12 s in)', 'sounds.js#GAS from')
    if top == top: say(1.15 <= top <= 1.25, f'{n}: … and gets to {top:.2f} in about 1.2 s (to 1.2)', 'sounds.js#GAS to / climb')
    info(f'  the same in what the speaker gets: {B("m hold"):.2f} in the slide, {B("m top"):.2f} at the top')
    ds = [d for d in sorted(two) if d <= 0.6 and ('up', d) in bins]
    if ds:
        off = med([B('up', d) / med(two[d]) for d in ds])
        say(abs(off - 1) <= 0.08, f'{n}: THE SURGE climbs with the engine under it: ' + ' · '.join(f'{d:+.2f} s {med(two[d]):.2f} against {B("up", d):.2f}' for d in ds) + f' — the loop runs {off:.2f} × higher', f"sfx.js: engShot('engine-surge', gearRate(spd, 0) × {off:.2f}, …)")
    # THE CROSS-FADE: 20 ms levels of the engine alone, against how deep its own growl dips when nothing is faded
    E = R.lev('eng', PHONE, 0.02); x = R.x['eng']; rs = R.sr; calm = [t for t in np.arange(runspan(R)[0] + 2, end - 0.3, 0.25) if not any(-0.1 < t - u < 0.5 or -0.4 < t - u < 0 for u in ins + ons + gears) and not any(-0.1 < t - p['when'] < 1.1 for p in R.ids('engine-', 'gear-up', 'gem', 'near', 'whoop', 'air', 'say'))]
    dip = lambda u, v: E.mean(u - 0.2, u - 0.02) - E.series(u, v, 0.005).min()
    own = [dip(t, t + 0.25) for t in calm]; jump = lambda u, v: float(np.abs(np.diff(x[int(u * rs):int(v * rs)])).max()); ownj = [jump(t, t + 0.25) for t in calm]
    clean = lambda t: not any(-0.3 < p['when'] - t < 0.3 for p in R.ids('gear-up', 'gem', 'near', 'whoop', 'air', 'say', 'engine-surge'))
    for what, T, ln in (('off the gas', [t for t in ins if clean(t) and t + 0.3 < end], 0.12), ('on the gas', [t for t in ons if clean(t) and t + 0.3 < end], 0.22)):
        if not T: info(f'  {what}: every one had another sound at it'); continue
        d = []
        for t in T: b4, af, low = E.mean(t - 0.2, t - 0.02), E.mean(t + ln, t + ln + 0.2), E.series(t, t + ln, 0.005).min(); d.append(min(b4, af) - low)
        js = [jump(t - 0.02, t + ln) for t in T]
        say(med(d) <= max(3.0, med(own) + 1.0), f'{n}: the cross-fade {what} ({len(T)} ×): under the softer side it dips {med(d):.1f} dB (20 ms; the worst {max(d):.1f}); the growl by itself {med(own):.1f} (the worst {max(own):.1f})', 'sounds.js#gasOn / gasOff, sfx.js ease(…, 0.015)')
        say(max(js) <= max(ownj) * 1.3, f'{n}: no click at it: the biggest step from sample to sample {max(js):.4f}, the engine by itself {max(ownj):.4f}', 'sfx.js#ease')

# ============ f. THE ENGINE UNDER THE MUSIC
print('\nf. THE ENGINE UNDER THE MUSIC (both buses, after their sliders, through a phone)')
for n in ('easy', 'hot'):
    if n not in rec: continue
    R = rec[n]; A, B = R.lev('sfx'), R.lev('music'); Af, Bf = R.lev('sfx', K_W), R.lev('music', K_W); a, z = runspan(R); tt = R.f[:, 0]; pull, off = [], []
    for t in np.arange(a + 2, z - 0.2, 0.1):
        k = np.searchsorted(tt, t)
        if any(-0.12 < t - p['when'] < secs(p['id']) + 0.1 for p in R.played if p['id'] != 'blip') or R.f[k, F['siren']] > 0 or R.f[k, F['music']] < 0.5: continue
        (pull if R.f[k, F['gas']] == 1 else off).append((A.mean(t, t + 0.1), B.mean(t, t + 0.1), Af.mean(t, t + 0.1), Bf.mean(t, t + 0.1), R.f[k, F['music']]))
    for what, v, lo in (('on the gas', pull, -6), ('off it (with the screech)', off, -12)):
        if len(v) < 5: info(f'{n}, {what}: too few moments with nothing else'); continue
        v = np.array(v); d = v[:, 0] - v[:, 1]
        say(np.median(d) >= lo, f'{n}: the engine {what} against the music: {np.median(d):+.1f} dB through a phone ({np.median(v[:, 0]):.1f} against {np.median(v[:, 1]):.1f}), one moment in ten under {np.percentile(d, 10):+.1f}; all frequencies {np.median(v[:, 2] - v[:, 3]):+.1f} ({len(v)} moments; the music at {np.median(v[:, 4]):.2f})', "sounds.js#LEVEL['engine-on'] up, or MIX.music down")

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
        eng = R.lev('eng', K_W, 0.02).series(c, c + 0.5, 0.01); gone = np.nonzero(eng < eng[0] - 30)[0]
        info(f'{n}: after the crash: the engine is gone (−30 dB) in {gone[0] * 10 if len(gone) else float("nan"):.0f} ms; heard until {quiet[-1] * 0.1:.1f} s after it (its last file ends at {last - c:.1f} s)')
    info(f'{n}: the most voices at once {int(R.col("voices").max())} of 10')
print(f'\n{lines - len(wrong)} of {lines} lines RIGHT' + (f'; WRONG: {len(wrong)}' if wrong else ''))
sys.exit(1 if wrong else 0)
