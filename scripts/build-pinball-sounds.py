# PINBALL — THE SOUND SET (docs/pinball.md "THE SOUNDS"): the owner's picked ElevenLabs takes (his paid plan: a commercial licence).
#   python -P -E scripts/build-pinball-sounds.py [<source folder>]     (numpy from the user site; ffmpeg from the imageio-ffmpeg package)
# -> assets/pinball/sound/<id>.mp3 + js/games/pinball/sfx-set.js (GENERATED: each file's length, its loudest moment, its loop window).
# The source folder (Downloads\NEON\pinball-sounds) is only ever READ. RAW ART OFF GIT.
#   ONE-SHOTS   byte for byte the take he picked (they are all one loudness through a phone's speaker already: -20 dB)
#   THE LOOPS   made again from the same take's raw file, the same steps as the take (its bass turned down by what a phone loses, the same level), then padded with
#               their own wrap on both sides: ANY window one loop long inside the file is seamless, whatever delay an MP3 decoder adds
#   peak        the middle of the loudest 60 ms, as a phone's speaker plays it (s from the file's start): only a number here: every sound of this game is a hit, it starts at once
import os, sys, json, wave, hashlib, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if ARGS else os.path.join(os.path.expanduser('~'), 'Downloads', 'NEON', 'pinball-sounds')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT, JS = os.path.join(ROOT, 'assets', 'pinball', 'sound'), os.path.join(ROOT, 'js', 'games', 'pinball', 'sfx-set.js')
FF, SR, LEVEL, CEIL, PAD = imageio_ffmpeg.get_ffmpeg_exe(), 48000, -20.0, -2.0, 0.2
MOST, EACH = 900 * 1024, 500 * 1024   # (all of them together · no single file)

# THE PICKS (the owner, Jan 1 2027): the 20 that P1 plays, then P2's 30 (FREE THE ALIEN; say-* = the announcer)
PICKS = [p.split() for p in '''flip-up 1, flip-down 2, plunger-pull 2, launch 2, ball-roll 1, wall-tap 2, sling 3, bumper-1 3, bumper-2 2, bumper-3 3, drop-hit 2, lane-ding 2, kickback 1, drain 3,
 rail-roll 1, rail-drop 3, ramp-made 1, skill-shot 2, ball-saved 2, game-over 3,
 drop-reset 3, spin-tick 1, hole-in 1, hole-kick 3, ball-clack 2, laser-fire 3, clamp-break 1, clamp-lock 2, ship-strain 2, beam-on 2, beam-hum 2, ball-lift 3, ship-arrive 2, door-open 1, ship-escape 3,
 alien-worried 3, alien-excited 2, alien-cheer 3, alien-sad 3, alien-knock 3, multiball-start 2, jackpot 1, super-jackpot 1, new-best 3,
 say-multiball 1, say-jackpot 2, say-super 1, say-saved 1, say-free 1, say-record 2'''.replace('\n', ' ').split(',')]
LOOPS = {'ball-roll', 'rail-roll', 'beam-hum'}

db = lambda v: 20 * np.log10(max(float(v), 1e-9))
def spectral(x, curve, ring=False):
    """a filter; the fast size (a clip's own length may be a prime: minutes)"""
    if ring: n = len(x); return np.fft.irfft(np.fft.rfft(x) * curve(np.fft.rfftfreq(n, 1 / SR)), n)
    n = 1 << int(np.ceil(np.log2(len(x) + 9600))); return np.fft.irfft(np.fft.rfft(np.concatenate([np.zeros(4800), x]), n) * curve(np.fft.rfftfreq(n, 1 / SR)), n)[4800:4800 + len(x)]
phone = lambda x, ring=False: spectral(x, lambda f: 1 / np.sqrt(1 + (200 / np.maximum(f, 1e-3)) ** 8), ring)
shelf = lambda x, g: spectral(x, lambda f: 10 ** (g / 20 / (1 + (f / 150) ** 4)), True)
def loudest(x, s=0.4):
    n = int(s * SR); c = np.concatenate([[0], np.cumsum(x * x)]); return db(np.sqrt(((c[n:] - c[:-n]) / n).max()))
def peak(x):
    n = int(0.06 * SR); y = phone(x); y = np.concatenate([np.zeros(n // 2), y, np.zeros(n)]); c = np.concatenate([[0], np.cumsum(y * y)]); return int(np.argmax(c[n:] - c[:-n])) / SR
def limit(x, c):
    """a look-ahead peak limiter for a loop (4 ms, 60 ms release): its wraps with it"""
    L = len(x); y = np.concatenate([x, x, x]); w = 192; g = np.lib.stride_tricks.sliding_window_view(np.concatenate([np.minimum(1, c / np.maximum(np.abs(y), 1e-9)), np.ones(w)]), w + 1).min(axis=1)
    a = np.exp(-1 / (0.06 * SR)); o = []; cur = 1.0
    for v in g.tolist(): cur = v if v < cur else v + (cur - v) * a; o.append(cur)
    k = np.hanning(w + 1); k /= k.sum(); o = np.minimum(np.convolve(np.pad(np.array(o), w // 2, mode='edge'), k, 'valid')[:len(y)], 1); return np.clip(y * o, -c, c)[L:2 * L]
def decode(p): return np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout, '<f4').astype(float)
def encode(x, p): subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', '-id3v2_version', '0', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), check=True)
def raw(p):
    w = wave.open(p); assert w.getframerate() == SR; x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()) / 32768; m = x.mean(axis=1)
    return x[:, 0] if np.sqrt(np.mean(m * m)) < 0.5 * np.sqrt(np.mean(x * x)) else m

def one(pick):
    i, t = pick; src = os.path.join(SRC, 'takes', f'{i}_{t}.mp3'); out = os.path.join(OUT, f'{i}.mp3'); loop = None; note = ''
    if i not in LOOPS: b = open(src, 'rb').read(); open(out, 'wb').write(b); z = decode(out); dur = len(z) / SR
    else:
        x = raw(os.path.join(SRC, 'raw', f'{i}_{t}.wav')); loss = loudest(x) - loudest(phone(x, True)); x = shelf(x, -min(9, loss)) if loss > 3 else x; c = 10 ** (CEIL / 20); y = x; tot = LEVEL - loudest(phone(x, True))
        for _ in range(4):
            tot = min(tot, CEIL + 9 - db(np.abs(x).max())); y = limit(x * 10 ** (tot / 20), c); e = LEVEL - loudest(phone(y, True))
            if e < 0.2: break
            tot += e
        p = int(PAD * SR); dur = len(y) / SR; encode(np.concatenate([y[-p:], y, y[:p]]), out); z = decode(out); loop = [PAD / 2, round(dur, 6)]
        q = z[int(SR * PAD / 2):][:len(y)]; two = np.concatenate([q, q]); n = len(q); jump = abs(q[0] - q[-1]) / np.percentile(np.abs(np.diff(q)), 99); lift = loudest(two[n - 2400:n + 2400], 0.05) - loudest(q, 0.05); note = f' · the seam: a jump of {jump:.2f} of its own steepest step, {lift:+.1f} dB there'; assert jump < 1.5 and lift < 1, (i, note)
    lv = loudest(phone(np.concatenate([z, np.zeros(SR // 2)])), 0.12); return dict(id=i, take=int(t), dur=round(dur, 3), peak=0 if loop else round(peak(z), 3), loop=loop, size=os.path.getsize(out), h=hashlib.sha1(open(out, 'rb').read()).hexdigest()[:8], lv=lv, top=db(np.abs(z).max()), note=note)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); assert len(PICKS) == 50
    with ThreadPoolExecutor(6) as ex: R = list(ex.map(one, PICKS))
    for r in R: print(f"{r['id']:16} take {r['take']} {r['size'] / 1024:5.1f} KB {r['dur']:5.2f} s  loudest at {r['peak']:.3f}  phone {r['lv']:5.1f} dB  top {r['top']:5.1f} dB{r['note']}")
    total = sum(r['size'] for r in R); assert total < MOST, total; assert max(r['size'] for r in R) < EACH
    v = hashlib.sha1(json.dumps([[r['id'], r['h']] for r in R]).encode()).hexdigest()[:10]
    out = ['// PINBALL — THE SOUND SET (docs/pinball.md "THE SOUNDS"). GENERATED by scripts/build-pinball-sounds.py — never edited by hand (tests/pinball-sounds.test.mjs holds it against the files).',
           '// take = the one the owner picked · dur = seconds · peak = its loudest moment, seconds from its start · loop = [where a seamless window starts, how long it is] (s).',
           f"export const SET_V = '{v}';", 'export const SET = Object.freeze({']
    out += [f"  '{r['id']}': Object.freeze({{ take: {r['take']}, dur: {r['dur']}, peak: {r['peak']}, loop: {json.dumps(r['loop'])}, h: '{r['h']}' }})," for r in R] + ['});', '']
    open(JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(out)); print(f'{len(R)} files, {total / 1024:.0f} KB -> {JS}')
