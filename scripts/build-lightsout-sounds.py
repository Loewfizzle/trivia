# LIGHTS OUT — THE SOUND SET (P8 — docs/lightsout.md "THE SOUND"): the owner's ElevenLabs picks (Dec 20) made web-sized + levelled.
#   python -P -E scripts/build-lightsout-sounds.py [<picks folder>]     (numpy from the user site; ffmpeg from the imageio-ffmpeg package)
# -> audio/lightsout/<id>.mp3 (mono, 44.1 kHz, no ID3) + js/games/lightsout/sound-data.js (GENERATED: length, loop window, impact, levels, the
#    revision — never edited by hand). Deterministic. The WAVs stay outside the repo (RAW ART OFF GIT). dash.wav is skipped (no dash is built).
#
# ONE LOUDNESS: every file leaves here at the SAME level — its loudest 400 ms THROUGH A PHONE's SPEAKER (a 200 Hz high-pass, 4th order: an
#   iPhone plays almost nothing under it) at LEVEL, its peaks held at CEIL by a look-ahead limiter. So a sound's `gain` in sounds.js IS its
#   place in the mix, in dB, and the mix is changed there without a new bake. A loop's level is its whole ring's. (Two are mostly one hard
#   click, alien-hit + blackout: the limiter never takes more than 4.5 dB, so they stay under LEVEL; sounds.js reads `phone` + makes it up.)
# THE BASS: brute-blast + overlord-slam are 91 % under 200 Hz: a phone would play a rustle. LOW = a shelf cut under ~150 Hz (dB), just enough
#   that what a phone CAN play gets loud before the limiter bites. Nothing is added to a sound.
# THE START: the takes' first near-silent ms go (START: the first moment at 10 % of the first 120 ms' peak) — a gun sounds on its own frame.
# THE TAILS: KEEP = [from, over] s: full until `from`, gone `over` later (a raised cosine).
# THE TWO LOOPS are one file each: [the start, once][the loop, PADDED with its own wrap on both sides] — one buffer source plays the start and
#   then circles [loop.at, loop.at + loop.len]; any window of that length in the periodic part is seamless, whatever delay a decoder adds.
#   laser    the take is a 1.8 s zap that dies away at once: its first 0.13 s = the start; the loop = pieces of its body (0.12-0.75 s, its fall
#            evened out in four bands) laid round a RING, each where it fits the one before best (cross-correlation), so no piece repeats at a beat.
#   minigun  the take fires from its first ms (no spin-up is in it): the loop = ten of its own bursts (~94.6 ms each), closed on itself; the
#            SPIN-UP = the same firing part slowed down (0.42 x -> 1 x speed over 0.8 s), and it runs into the loop on the very same sample.
# brute-charge = exactly the warning (tuning.js BRUTE.track + BRUTE.lock = 20 ticks = 1.000 s): the take's whole 1.42 s climb, shortened without
#   touching its pitch (WSOLA), its level climbing to the last ms. crash: the take begins AT its impact; the time is measured + written out.
import os, sys, wave, json, hashlib, subprocess
import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'last-call', 'sounds', 'picks')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'audio', 'lightsout')
JS = os.path.join(ROOT, 'js', 'games', 'lightsout', 'sound-data.js')
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR, OUT_SR = 48000, 44100
LEVEL, CEIL, CHARGE_S, PAD = -16.0, -2.0, 1.0, 0.12

#        id                low dB  keep [from, over]   kbps
SET = [('railgun',          0,   (0.62, 0.60),   80),
       ('laser',            0,   None,           80),
       ('minigun',         -4,   None,           80),
       ('shotgun',         -5,   (0.80, 0.50),   80),
       ('alien-hit',        0,   None,           80),
       ('alien-death',      0,   (0.45, 0.50),   80),
       ('beam-drop',        0,   None,           80),
       ('brute-charge',    -5,   None,           80),
       ('brute-blast',     -9,   (0.72, 0.80),   80),
       ('brute-death',     -3,   (2.05, 0.85),   80),   # the roar, then the body's thud (2.1 s) — and out
       ('overlord-slam',   -9,   (0.45, 0.50),   80),   # the blow — then out of the way of the next warning
       ('overlord-cast',    0,   None,           80),
       ('player-hurt',     -4,   (0.45, 0.45),   80),
       ('downed',          -4,   (1.30, 1.00),   80),
       ('revive',           0,   None,           80),
       ('wave-start',      -3,   None,           80),
       ('wave-clear',       0,   (1.00, 0.50),   80),
       ('card-pick',        0,   (0.55, 0.50),   80),
       ('crash',           -6,   (1.20, 1.00),   80),
       ('blackout',         0,   None,           80),
       ('run-over',         0,   (1.70, 0.75),   80),
       ('overlord-beaten', -4,   (1.90, 1.00),   80)]

def read(name):
    w = wave.open(os.path.join(SRC, f'{name}.wav')); n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    assert sw == 2 and sr == SR, f'{name}: 16-bit 48 kHz expected'
    return np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float64).reshape(-1, ch).mean(axis=1) / 32768.0

def spectral(x, curve, pad=4800):
    """a zero-phase filter, offline (padded: nothing wraps round)"""
    y = np.concatenate([np.zeros(pad), x, np.zeros(pad)]); f = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(np.fft.rfft(y) * curve(f), len(y))[pad:pad + len(x)]
def phone(x): return spectral(x, lambda f: 1 / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8))
def low_shelf(x, g): return x if not g else spectral(x, lambda f: 10 ** (g / 20 / (1 + (f / 150) ** 4)))
def db(v): return 20 * np.log10(max(float(v), 1e-9))
def rms(x): return np.sqrt(np.mean(x * x))
def loudest(x, win=0.4, hop=0.02):
    n, h = int(win * SR), int(hop * SR)
    if len(x) <= n: x = np.concatenate([x, np.zeros(n - len(x) + 1)])
    c = np.concatenate([[0], np.cumsum(x * x)]); i = np.arange(0, len(x) - n + 1, h)
    return db(np.sqrt(((c[i + n] - c[i]) / n).max()))
def ramp(n): return 0.5 - 0.5 * np.cos(np.pi * (np.arange(n) + 0.5) / n)

def limit(x, ceiling, ahead=0.004, release=0.06):
    """a look-ahead peak limiter: down before the peak, back up slowly"""
    need = np.minimum(1.0, ceiling / np.maximum(np.abs(x), 1e-9)); w = int(ahead * SR)
    g = np.lib.stride_tricks.sliding_window_view(np.concatenate([need, np.ones(w)]), w + 1).min(axis=1)
    a = np.exp(-1 / (release * SR)); out = np.empty_like(g); cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else v + (cur - v) * a
        out[i] = cur
    k = np.hanning(w // 2 * 2 + 1); k /= k.sum()                  # (the steps down rounded inside the look-ahead: never a click of its own)
    out = np.minimum(np.convolve(np.pad(out, w // 2, mode='edge'), k, 'valid')[:len(x)], 1.0)
    return np.clip(x * out, -ceiling, ceiling), db(out.min())

def start(x):
    p = np.abs(x[:int(0.12 * SR)]).max(); i = int(np.argmax(np.abs(x) > 0.1 * p)); i = max(0, i - 48)
    y = x[i:].copy(); y[:48] *= ramp(48); return y
def keep(x, k):
    if not k: n = int(0.03 * SR); y = x.copy(); y[-n:] *= 1 - ramp(n); return y
    a, n = int(k[0] * SR), int(k[1] * SR); y = x[:min(len(x), a + n)].copy(); m = len(y) - a; y[a:] *= (1 - ramp(n))[:m]; return y

def corr(a, b): return float(np.dot(a, b) / np.sqrt(np.dot(a, a) * np.dot(b, b) + 1e-12))
def mix(a, b, r):
    """a crossfade that keeps the POWER whatever the two have in common (r = their correlation)"""
    n = len(a); q = ramp(n); p = 1 - q; r = max(-0.5, min(1.0, r))
    return (a * p + b * q) / np.sqrt(p * p + q * q + 2 * p * q * r)

def even(x, edges=(300, 1500, 5000), win=0.12):
    """each band's own fall taken out: a steady texture"""
    out = np.zeros_like(x); lo = 0.0; n = int(win * SR); k = np.hanning(n); k /= k.sum()
    for hi in (*edges, 1e9):
        s = lambda c, f: 1 / (1 + (np.maximum(f, 1e-3) / c) ** 8)
        b = spectral(x, lambda f, lo=lo, hi=hi: (s(hi, f) if hi < 1e9 else 1.0) - (s(lo, f) if lo else 0.0))
        e = np.sqrt(np.convolve(np.pad(b * b, n // 2, mode='reflect'), k, 'valid')[:len(b)])
        out += b / np.maximum(e, e.max() * 0.02) * rms(b[:int(0.25 * SR)]); lo = hi
    return out

def ring_of(x, secs, piece=0.11, fade=0.05, seed=7):
    """pieces of x round a ring of `secs`: each starts where it continues the one before best, never where a recent one did"""
    N = int(round(secs / piece)); L = int(secs * SR); hop = L // N; L = hop * N; F = int(fade * SR); n = hop + F; ring = np.zeros(L); used = []; rng = np.random.default_rng(seed)
    first = tail = None; last = len(x) - n - 1; seg = []; rs = []
    for i in range(N):
        cand = rng.integers(0, last, 1500)
        cand = [c for c in cand if all(abs(int(c) - u) > 0.03 * SR for u in used[-3:])]
        best = (-9, 0)
        for c in cand:
            if tail is None: v = 0.0
            else: v = corr(tail, x[c:c + F])
            if i == N - 1: v += corr(x[c + hop:c + n], first)
            if v > best[0]: best = (v, int(c))
        c = best[1]; used.append(c); s = x[c:c + n]; seg.append(s)
        if first is None: first = s[:F]
        tail = s[hop:]
    for i, s in enumerate(seg):
        prev = seg[i - 1][hop:]; r = corr(prev, s[:F]); rs.append(r)
        ring[i * hop:(i + 1) * hop] = s[:hop]; ring[i * hop:i * hop + F] = mix(prev, s[:F], r)
    return ring, min(rs)

def closed(x, a, lo, hi, X):
    """the loop of x from sample a whose end runs into its own beginning best (length lo … hi) → (ring, correlation)"""
    ref = x[a:a + X]; best = max(((corr(ref, x[a + L:a + L + X]), L) for L in range(lo, hi, 3)))
    L = best[1]; ring = x[a:a + L].copy(); ring[:X] = mix(x[a + L:a + L + X], ref, best[0]); return ring, best[0]

def spin_up(x, end, secs=0.8, r0=0.42):
    """x played slowed, r0 → 1, arriving at sample `end` at full speed after `secs`"""
    n = int(secs * SR); r = r0 + (1 - r0) * ramp(n); pos = np.cumsum(r); pos = end - (pos[-1] + 1 - pos)
    assert pos[0] > 2, f'the spin-up needs {-pos[0] / SR:.3f} s more'
    i = pos.astype(int); t = pos - i; p0, p1, p2, p3 = x[i - 1], x[i], x[i + 1], x[i + 2]
    y = p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)))
    y *= 10 ** (-6 * (1 - ramp(n)) / 20); y[:480] *= ramp(480); return y

def wsola(x, n_out, frame=0.06, seek=0.012):
    """x stretched to n_out samples, its pitch untouched"""
    F = int(frame * SR) // 2 * 2; H = F // 2; S = int(seek * SR); w = np.hanning(F + 1)[:F]; k = (len(x) - F - S) / max(1, n_out - F)
    y = np.zeros(n_out + F); nrm = np.zeros(n_out + F); prev = None; o = 0
    while o < n_out:
        c = int(o * k)
        if prev is not None and prev + F <= len(x):
            tgt = x[prev:prev + F]; c = max(((corr(tgt, x[j:j + F]), j) for j in range(max(0, c - S), min(len(x) - F, c + S), 4)))[1]
        c = min(c, len(x) - F); y[o:o + F] += x[c:c + F] * w; nrm[o:o + F] += w; prev = c + H; o += H
    return (y / np.maximum(nrm, 1e-3))[:n_out]

def encode(x, path, kbps):
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(OUT_SR),
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-id3v2_version', '0', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', path], input=np.clip(x, -1, 1).astype('<f4').tobytes(), check=True)
def decode(path):
    return np.frombuffer(subprocess.run([FFMPEG, '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(OUT_SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(np.float64)

def seam(y, at, ln):
    """the loop's seam in the DECODED file, at the window [at, at + ln]: the jump in value + in slope over what any two neighbours differ by
    there (1 = like everywhere), and the level of the 20 ms across the seam against the loop's own spread (dB from its mean; its min … max)"""
    a, n = int(round(at * OUT_SR)), int(round(ln * OUT_SR)); w = y[a:a + n]; d = np.abs(np.diff(w)); d2 = np.abs(np.diff(w, 2))
    jump = abs(w[0] - w[-1]); slope = abs((w[1] - w[0]) - (w[-1] - w[-2])); two = np.concatenate([w, w]); q = int(0.01 * OUT_SR)
    lev = lambda i: db(rms(two[i - q:i + q])); mean = db(rms(w)); all_ = [lev(i) - mean for i in range(q, n - q, q)]
    return {'jump': round(jump / np.percentile(d, 99), 2), 'slope': round(slope / np.percentile(d2, 99), 2), 'dip': round(lev(n) - mean, 1), 'spread': [round(min(all_), 1), round(max(all_), 1)]}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.mp3'): os.remove(os.path.join(OUT, f))
    rows, ceil = {}, 10 ** (CEIL / 20)
    print(f"{'sound':16} {'in s':>5} {'out s':>6} {'full dB':>8} {'phone dB':>9} {'peak':>6} {'limiter':>8} {'KB':>5}")
    for name, low, k, kbps in SET:
        src = read(name); x = low_shelf(src, low); loop = None; intro = 0.0; note = ''
        if name == 'laser':
            body = even(x[int(0.12 * SR):int(0.75 * SR)]); ring, r = ring_of(body, 2.0); head = start(x)[:int(0.17 * SR)]; F = int(0.05 * SR); h = len(head) - F
            ring *= rms(head[int(0.05 * SR):]) / rms(ring)        # (the start hands over at the loop's own level)
            j = max(((corr(head[h:], np.roll(ring, -s)[:F]), s) for s in range(0, len(ring), 24))); ring = np.roll(ring, -j[1])
            x = np.concatenate([head[:h], mix(head[h:], ring[:F], j[0]), ring[F:]]); intro = h; body_at = h + F; note = f'pieces fit at worst r {r:.2f}'
        if name == 'minigun':
            a, X = int(0.52 * SR), int(0.06 * SR); ring, r = closed(x, a, int(0.9455 * SR), int(0.9490 * SR), X)
            end = a + X; head = spin_up(x, end); ring = np.roll(ring, -X); x = np.concatenate([head, ring]); intro = len(head); body_at = intro; note = f'closes at r {r:.2f}'
        if name in ('laser', 'minigun'):
            L = len(ring); P = int(PAD * SR); n0 = body_at; tail = np.resize(np.roll(ring, -((len(x) - intro) % L)), 2 * P + (body_at - intro))
            x = np.concatenate([x, tail]); loop = {'at': (n0 + P) / SR, 'len': L / SR}; ln = L
        elif name == 'brute-charge':
            x = wsola(x[int(0.02 * SR):int(1.44 * SR)], int(CHARGE_S * SR)); n = len(x); e = np.sqrt(np.convolve(np.pad(x * x, 2400, mode='reflect'), np.ones(4801) / 4801, 'valid')[:n])
            x = x / np.maximum(e, e.max() * 0.1) * 10 ** ((-9 + 9 * np.arange(n) / n) / 20)   # an even climb: 9 dB up to the blast
            x[:96] *= ramp(96); x[-240:] *= 1 - ramp(240)
        else: x = keep(start(x), k)
        meas = (lambda y: db(rms(phone(np.concatenate([y[int(loop['at'] * SR):][:ln]] * 3))[ln:2 * ln]))) if loop else (lambda y: loudest(phone(y)))
        g = 10 ** ((LEVEL - meas(x)) / 20)
        for _ in range(5): y, gr = limit(x * g, ceil); g *= 10 ** ((LEVEL - meas(y)) / 20)
        y, gr = limit(x * g, ceil)
        while gr < -4.5: g *= 0.94; y, gr = limit(x * g, ceil)     # (a click with nothing behind it is never crushed to the level: it stays under it)
        if loop and gr < 0:                                       # (the limiter's state must circle too: the periodic part = one settled lap, repeated)
            a = int(loop['at'] * SR); lap = y[a:a + ln]; b0 = body_at; y[b0:] = np.resize(np.roll(lap, a - b0), len(y) - b0)
        path = os.path.join(OUT, f'{name}.mp3'); encode(y, path, kbps); dec = decode(path); data = open(path, 'rb').read()
        row = {'s': round(len(y) / SR, 3), 'phone': round(meas(y), 1), 'peak': round(db(np.abs(dec).max()), 1), 'kb': round(len(data) / 1024, 1)}
        if loop:
            row['loop'] = {'at': round(loop['at'], 6), 'len': round(loop['len'], 6)}
            sm = [seam(dec, loop['at'] + d, loop['len']) for d in (0, 0.0125, 0.026, 0.05)]; note += f' · the seam after the MP3, at 4 decoder delays: {json.dumps(sm)}'
        if name == 'crash':
            e = np.array([rms(phone(y)[i:i + 480]) for i in range(0, int(0.4 * SR), 48)]); row['impact'] = round(int(np.argmax(e > 0.7 * e.max())) * 0.001 + 0.005, 3); note = f"its impact at {row['impact']} s"
        row['h'] = hashlib.sha1(data).hexdigest()[:8]; rows[name] = row
        full = db(rms(y[int(loop['at'] * SR):][:ln])) if loop else loudest(y)
        print(f"{name:16} {len(src) / SR:5.2f} {len(y) / SR:6.2f} {full:8.1f} {row['phone']:9.1f} {row['peak']:6.1f} {gr:8.1f} {row['kb']:5.0f}  {note}")
    rev = hashlib.sha1(json.dumps(rows, sort_keys=True).encode()).hexdigest()[:8]
    js = ["// LIGHTS OUT — THE SOUNDS' NUMBERS (P8 — docs/lightsout.md \"THE SOUND\"). GENERATED by scripts/build-lightsout-sounds.py — never edited by hand.",
          '// s = its length (s) · phone = its loudest 400 ms (a loop: its mean) through a phone\'s speaker (a 200 Hz high-pass), dBFS — -16 but for two clicky ones ·',
          '// peak = dBFS, decoded · kb = on the wire · loop = the seamless window (s): the file plays from its start, then circles it · impact = the moment',
          '// it HITS (s into the file) · h = the file\'s sha1. THE MIX is sounds.js\'s.', f"export const SOUND_REV = '{rev}';", 'export const SOUND_DATA = Object.freeze({']
    for n, r in rows.items():
        q = ', '.join(f"{a}: " + (f"Object.freeze({{ at: {b['at']}, len: {b['len']} }})" if a == 'loop' else f"'{b}'" if isinstance(b, str) else f'{b}') for a, b in r.items())
        js.append(f"  '{n}': Object.freeze({{ {q} }}),")
    open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(js + ['});', '']))
    print(f"{len(rows)} files, {sum(r['kb'] for r in rows.values()):.0f} KB, revision {rev}")
