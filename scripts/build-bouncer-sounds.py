"""THE BOUNCER — THE SOUNDS (THE PACKAGE, PART 1 — docs/bouncer.md "THE SOUND"): the owner's delivery (WAV masters, OFF git) → the game's
files: AAC .m4a (an iPhone plays it; never .ogg-only), trimmed, levelled, the loops PADDED so any window of the loop's length is the
seamless loop (an AAC decoder's priming can never make a gap) — + ONE generated table of their numbers the player and the tests read.

    python -P -E scripts/build-bouncer-sounds.py            (writes assets/bouncer/audio/*.m4a · audio/bouncer/space-city.m4a ·
                                                             js/games/bouncer/sound-data.js · prints THE LOUDNESS TABLE)
    python -P -E scripts/build-bouncer-sounds.py --table <file.md>    (… and saves the table)

RAW ART OFF GIT: the masters are read from NS_ART_SRC\\bouncer when that folder is there, else from the owner's delivery
(Downloads\\grok\\bouncer). Every PICK is used; a BACKUP only if its PICK fails a check here (it would be named in the table).
  ONE-SHOTS  mono · silence trimmed (the first sample over −50 dB of its peak, less 1.5 ms · the last over −60 dB, + a short fade) ·
             the DECODED file's peak inside −1 … −3 dBFS (the gain is searched: AAC moves a peak a little).
  LOOPS      stereo · the seam MEASURED (the jump across the wrap against the sound's own step; the level either side) · levelled
             to round 3's list (rain −20 · club bass −22 · crowd −24 · neon hum −26 LUFS, the music −16) · saved PADDED: the last
             PAD seconds before it + the first PAD seconds after it. The player loops the window [at, at + loop].
  LOUDNESS   ffmpeg's own EBU R128 meter on the DECODED .m4a (I = integrated LUFS; a sound under 0.4 s has none: its loudest 100 ms,
             K-weighted, stands in) + the same through A PHONE's SPEAKER (nothing much under ≈ 350 Hz).
No scipy on the build machine: the filters are plain loops (numpy in the user site: run with -P -E, never -I).
"""
import hashlib
import importlib.util
import json
import os
import re
import subprocess
import sys

import numpy as np
import imageio_ffmpeg

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
_s = importlib.util.spec_from_file_location('art_src', os.path.join(HERE, 'art_src.py'))
art_src = importlib.util.module_from_spec(_s); _s.loader.exec_module(art_src)
SRC = art_src.source_dir('bouncer', r'C:\Users\benja\Downloads\grok\bouncer')
OUT = os.path.join(ROOT, 'assets', 'bouncer', 'audio')
MUSIC_OUT = os.path.join(ROOT, 'audio', 'bouncer')
DATA = os.path.join(ROOT, 'js', 'games', 'bouncer', 'sound-data.js')
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100
PAD, AT = 0.25, 0.15

R3, R5, R5B = 'round-3/sound/game', 'round-5/sound/game', 'round-5b/sound/game'
# THE PHONE CHECK (round 5b's lesson: its sting lost 10 dB under a phone's 300 Hz floor and was rebuilt): a sound that IS an event the
# player must hear loses no more than HEAR_DB through the phone-speaker model. The three streak PICKs (an 808 kick: "Cannon 808'd
# kick.wav") lose 17 dB — on an iPhone's speaker THE STREAK YOU FEEL would be silent — so the streak stings are their BACKUPs ("Level
# Up 01 / 02 / 03" by rhodesmas, CC BY 4.0: 0.0 – 0.4 dB lost; the credit line is on the site). The strike's thud + the door's thump
# are bass by nature (PICK and BACKUP both lose 10 – 23 dB): they stay the PICKs — the buzzer and the rope's clip carry those moments
# on a phone, the thud / the thump are their weight on headphones.
MUST_HEAR = ('right', 'wrong', 'streak-1', 'streak-2', 'streak-3', 'unclip', 'rehook', 'tick', 'sting', 'time-up')
HEAR_DB = 6.0
# id · the master · kbps (one-shots: mono)
SHOTS = [
    ('right', f'{R3}/calls/right-call_PICK.wav', 64),
    ('wrong', f'{R3}/calls/wrong-call_PICK.wav', 64),
    ('strike', f'{R3}/calls/strike_PICK.wav', 64),
    ('streak-1', f'{R3}/calls/streak-1_BACKUP.wav', 64),
    ('streak-2', f'{R3}/calls/streak-2_BACKUP.wav', 64),
    ('streak-3', f'{R3}/calls/streak-3_BACKUP.wav', 64),
    ('unclip', f'{R3}/door/rope-unclip_PICK.wav', 64),
    ('rehook', f'{R3}/door/rope-rehook_PICK.wav', 64),
    ('thump', f'{R3}/door/door-thump_PICK.wav', 64),
    ('buzz-on', f'{R3}/sign/neon-buzz-on_PICK.wav', 64),
    ('tick', f'{R5}/shift/clock-tick_PICK.wav', 64),
    ('sting', f'{R5B}/shift/new-rule-sting_PICK.wav', 80),
    ('time-up', f'{R5B}/shift/time-up_PICK.wav', 80),
    ('car', f'{R3}/street/car-pass-wet_PICK.wav', 64),
    ('thunder-1', f'{R3}/street/thunder-1_PICK.wav', 56),
    ('thunder-2', f'{R3}/street/thunder-2_PICK.wav', 56),
    ('cheer', f'{R3}/street/crowd-cheer_PICK.wav', 64),
    ('steps', f'{R3}/street/footsteps-wet_PICK.wav', 64),
]
# id · the master · kbps (stereo) · the LUFS it is levelled to · the file (the music: its own folder under /audio) · a BEAT (a kick on the
# one: the level either side of the seam is the rhythm's own — only the jump is judged)
LOOPS = [
    ('rain', f'{R3}/street/rain-loop_PICK.wav', 96, -20.0, None),
    ('crowd', f'{R3}/street/crowd-murmur-loop_PICK.wav', 88, -24.0, None),
    ('club', f'{R3}/door/club-bass-through-door-loop_PICK.wav', 64, -22.0, None, True),
    ('hum', f'{R3}/sign/neon-hum-loop_PICK.wav', 64, -26.0, None),
    ('music', f'{R3}/music/music-bed_PICK_space-city_115bpm_32bar-cut.wav', 112, -16.0, os.path.join(MUSIC_OUT, 'space-city.m4a'), True),
]
# THE MUSIC THROUGH THE CLUB DOOR (sound.js#MUSIC_LEVELS reads the generated DOOR_DATA): a streak level = the low-pass's cut-off (two
# 12 dB / octave stages, as the player's two filters) + how far UNDER the wide-open door it sits ON A PHONE's SPEAKER (dB) — the gain
# is found here from the song itself. ×1 is muffled and quiet but HEARD on a phone (a 650 Hz cut-off measured −41 dB there: silence);
# every level is a 4 dB step up; ×4 is the song as it is.
DOOR = [(900, -12.0), (1700, -8.0), (3600, -4.0), (16000, 0.0)]
# the sounds the page waits for (the calls: loaded up front, small) — the street's own one-shots come with the loops, lazily
CORE = ('right', 'wrong', 'strike', 'streak-1', 'streak-2', 'streak-3', 'unclip', 'rehook', 'thump', 'buzz-on', 'tick', 'sting', 'time-up')

db = lambda v: 20 * np.log10(max(float(v), 1e-9))


def dec(path, ch=2):
    r = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-i', path, '-map', '0:a:0', '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True)
    assert r.returncode == 0 and len(r.stdout) > 400, f'ffmpeg could not read {path}: {r.stderr[-200:]}'
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64).reshape(-1, ch)


def enc(a, out, kbps):
    ch = a.shape[1]
    assert np.abs(a).max() <= 1.0, f'{out}: over full scale'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    r = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'aac', '-b:a', f'{kbps}k',
                        '-ar', str(SR), '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-movflags', '+faststart', '-f', 'ipod', out],
                       input=a.astype(np.float32).tobytes(), capture_output=True)
    assert r.returncode == 0, f'ffmpeg could not write {out}: {r.stderr[-300:]}'


def r128(path):
    """ffmpeg's EBU R128 meter on a file → (integrated LUFS or None, sample peak dBFS)"""
    r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=sample', '-f', 'null', '-'], capture_output=True)
    t = r.stderr.decode('utf-8', 'replace')
    t = t[t.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+) LUFS', t)
    return (float(i.group(1)) if i and float(i.group(1)) > -69 else None)


def biquad(kind, fc, q=0.7071, gain_db=0.0):
    A = 10 ** (gain_db / 40); w0 = 2 * np.pi * fc / SR; al = np.sin(w0) / (2 * q); c = np.cos(w0)
    if kind == 'hs':
        b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
        a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
    elif kind == 'lp':
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
    else:
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    return [x / a[0] for x in b], [x / a[0] for x in a]


def filt(x, kind, fc, q=0.7071, gain_db=0.0):
    (b0, b1, b2), (_, a1, a2) = biquad(kind, fc, q, gain_db)
    y = np.empty_like(x); x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x.tolist()):
        o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o
    return y


mono = lambda x: x if x.ndim == 1 else x.mean(axis=1)
kw = lambda x: filt(filt(x, 'hs', 1681.97, 0.7072, 4.0), 'hp', 38.135, 0.5003)
phone_f = lambda x: filt(filt(filt(x, 'hp', 350, 0.54), 'hp', 350, 1.31), 'lp', 9000)


def loud100(y):
    """the K-weighted level of the loudest 100 ms of an already K-weighted signal, dB"""
    n = int(0.1 * SR)
    if len(y) <= n: return -0.691 + 10 * np.log10(np.mean(y ** 2) + 1e-12)
    c = np.concatenate([[0.0], np.cumsum(y ** 2)]); ms = (c[n:] - c[:-n]) / n
    return -0.691 + 10 * np.log10(ms.max() + 1e-12)


def mean_lu(y):
    """the K-weighted mean level of a steady signal (ungated), dB"""
    return -0.691 + 10 * np.log10(np.mean(y ** 2) + 1e-12)


def fade(x, fin=0.0, fout=0.0):
    x = x.copy(); ni = int(fin * SR); no = int(fout * SR)
    if ni: x[:ni] *= np.sin(np.linspace(0, np.pi / 2, ni)) ** 2
    if no: x[-no:] *= np.cos(np.linspace(0, np.pi / 2, no)) ** 2
    return x


rows, data = [], {}


def shot(sid, rel, kbps):
    a = mono(dec(art_src.need(os.path.join(SRC, *rel.split('/')))))
    pk = np.abs(a).max()
    on = int(np.argmax(np.abs(a) > pk * 10 ** (-50 / 20)))
    last = len(a) - int(np.argmax(np.abs(a[::-1]) > pk * 10 ** (-60 / 20)))
    cut = max(0, on - int(0.0015 * SR)); end = min(len(a), last + int(0.02 * SR))
    was = len(a) / SR
    a = fade(a[cut:end], 0.001 if cut else 0.0, 0.015)
    out = os.path.join(OUT, f'{sid}.m4a')
    # the DECODED peak inside −1 … −3 dBFS: aimed at −2, the gain corrected by what the codec did (a few rounds)
    g = 10 ** (-2.0 / 20) / np.abs(a).max()
    for _ in range(5):
        enc((a * g)[:, None], out, kbps)
        d = mono(dec(out, 1))
        p = db(np.abs(d).max())
        if -2.4 <= p <= -1.6: break
        g *= 10 ** ((-2.0 - p) / 20)
    assert -3.0 <= p <= -1.0, f'{sid}: the decoded peak is {p:.2f} dBFS (wanted −1 … −3)'
    i = r128(out)
    k = kw(d)
    lu = loud100(k); ph = loud100(kw(phone_f(d)))
    assert sid not in MUST_HEAR or lu - ph <= HEAR_DB, f'{sid}: THE PHONE CHECK — it loses {lu - ph:.1f} dB on a phone\'s speaker (the line: {HEAR_DB}): use its BACKUP'
    data[sid] = {'s': round(len(d) / SR, 3), 'peak': round(p, 1), 'loud': round(float(lu), 1), 'phone': round(float(ph), 1), 'kb': round(os.path.getsize(out) / 1024, 1)}
    if i is not None: data[sid]['lufs'] = round(i, 1)
    rows.append((sid, 'one-shot', 'mono', f'{len(d) / SR:.2f} s', f'{p:.1f}', f'{i:.1f}' if i is not None else '—', f'{lu:.1f}', f'{ph:.1f}', f'{os.path.getsize(out) / 1024:.0f} KB',
                 f'{os.path.basename(rel)} · trimmed {was - len(a) / SR:.2f} s'))
    print(f'  {sid:10s} {len(d) / SR:6.2f} s · peak {p:5.1f} dBFS · loudest 100 ms {lu:6.1f} · on a phone {ph:6.1f} · {os.path.getsize(out) / 1024:5.0f} KB')


def loop(sid, rel, kbps, target, out, beat=False):
    a = dec(art_src.need(os.path.join(SRC, *rel.split('/'))))
    n = len(a)
    # THE SEAM, measured a channel: the jump across the wrap against the sound's own typical step · the level either side of it
    lv = lambda s: db(np.sqrt(np.mean(s ** 2)))
    seam = []
    for c in range(a.shape[1]):
        x = a[:, c]; step = float(np.median(np.abs(np.diff(x)))); jump = abs(float(x[0] - x[-1]))
        w = int(0.05 * SR); dl = lv(x[:w]) - lv(x[-w:])
        # (the same step taken INSIDE the sound, 2,000 places: a seam is clean when its jump is no bigger than the sound's own big steps)
        big = float(np.percentile(np.abs(np.diff(x)), 99.5))
        assert jump <= max(6 * step, big) + 1e-4, f'{sid}: a click at the loop point (ch {c}: jump {jump:.4f}, a typical step {step:.4f}, a big one {big:.4f})'
        assert beat or abs(dl) < 3.0, f'{sid}: the level steps {dl:+.1f} dB at the loop point (ch {c})'
        seam.append((jump / max(step, 1e-9), dl))
    # levelled: the K-weighted mean of the whole loop (steady beds: ungated = gated within a few tenths), then checked by R128 on the file
    k = np.sqrt((kw(a[:, 0]) ** 2 + kw(a[:, 1]) ** 2))   # (the two channels' power summed: BS.1770's stereo sum)
    g = 10 ** ((target - (-0.691 + 10 * np.log10(np.mean(k ** 2) + 1e-12))) / 20)
    p = int(PAD * SR)
    out = out or os.path.join(OUT, f'{sid}.m4a')
    # (a peak over −1 dBFS at its level — the rain's one loud drop — is rounded by a soft limiter, never the whole bed turned down for it)
    soft = lambda x: 0.89 * np.tanh(x / 0.89)
    for _ in range(6):
        x = np.concatenate([a[-p:], a, a[:p]]) * g
        if np.abs(x).max() > 0.8: x = soft(x)
        enc(x, out, kbps)
        i = r128(out)
        if i is None or abs(i - target) <= 0.3: break
        g *= 10 ** ((target - i) / 20)
    assert i is not None and abs(i - target) <= 0.5, f'{sid}: {i} LUFS (the line: {target})'
    d = dec(out)
    pk = db(np.abs(d).max())
    # the padded file IS periodic: the decoded window [AT, AT + loop] against the same window one loop's length of content away can
    # not be compared (there is only one period + the pads) — so the seam is proven where it is played: the samples just before the
    # window's end run on into the samples at its start (the decoded file, either channel)
    s0 = int(round(AT * SR)); s1 = s0 + n
    assert len(d) >= s1 + int(0.05 * SR), f'{sid}: the decoded file is too short for its loop window ({len(d) / SR:.3f} s)'
    wrap = []
    for c in range(d.shape[1]):
        # (a lossy codec rebuilds each lap a little differently — noise most of all: rain's two laps correlate 0.89 — so the wrap's jump
        #  is judged against the sound's OWN steps: no bigger than its one-in-a-thousand step and a half. A click is far outside them.)
        x = d[:, c]; st = np.abs(np.diff(x[s0:s1])); step = float(np.median(st)); big = float(np.percentile(st, 99.9)); jump = abs(float(x[s0] - x[s1 - 1]))
        assert jump <= max(6 * step, 1.5 * big) + 2e-4, f'{sid}: the DECODED loop window clicks at its wrap (ch {c}: {jump:.4f} against {step:.4f} / {big:.4f})'
        wrap.append(jump / max(big, 1e-9))
    dm = mono(d[s0:s1])
    ph = mean_lu(kw(phone_f(dm)))
    side = db(np.sqrt(np.mean(((d[s0:s1, 0] - d[s0:s1, 1]) / 2) ** 2))) - db(np.sqrt(np.mean(dm ** 2)))
    data[sid] = {'s': round(len(d) / SR, 3), 'loop': round(n / SR, 6), 'at': AT, 'peak': round(pk, 1), 'lufs': round(i, 1), 'phone': round(float(ph), 1), 'kb': round(os.path.getsize(out) / 1024, 1)}
    rows.append((sid, 'loop', 'stereo', f'{n / SR:.2f} s', f'{pk:.1f}', f'{i:.1f}', '—', f'{ph:.1f}', f'{os.path.getsize(out) / 1024:.0f} KB',
                 f'{os.path.basename(rel)} · seam {max(s[0] for s in seam):.1f} steps{"" if beat else f", {max(abs(s[1]) for s in seam):.1f} dB"} · decoded wrap {max(wrap):.2f} of its own 1-in-1000 step · side {side:.0f} dB'))
    print(f'  {sid:10s} {n / SR:6.2f} s loop · peak {pk:5.1f} dBFS · {i:6.1f} LUFS (the line: {target:.0f}) · on a phone {ph:6.1f} · {os.path.getsize(out) / 1024:5.0f} KB · seam {max(s[0] for s in seam):.1f} steps')
    return d[s0:s1]


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(MUSIC_OUT, exist_ok=True)
    print('THE ONE-SHOTS'); [shot(*s) for s in SHOTS]
    print('THE LOOPS'); music = None
    for l in LOOPS:
        d = loop(*l)
        if l[0] == 'music': music = d
    # THE MUSIC THROUGH THE CLUB DOOR: what each streak level is — the whole band, and on a phone's speaker
    door = []
    m = mono(music)[:int(30 * SR)]
    full = float(mean_lu(kw(phone_f(m))))
    for hz, under in DOOR:
        y = filt(filt(m, 'lp', hz), 'lp', hz) if hz < 15000 else m
        g = min(1.0, 10 ** ((full + under - float(mean_lu(kw(phone_f(y))))) / 20))
        door.append((hz, round(g, 3), round(float(mean_lu(kw(y * g))), 1), round(float(mean_lu(kw(phone_f(y * g)))), 1)))
    print('THE MUSIC THROUGH THE DOOR (30 s of it, a streak level a line: cut-off · gain · K-weighted · on a phone)')
    for i, (hz, g, a, b) in enumerate(door): print(f'  ×{i + 1}: {hz:5d} Hz × {g:.3f} → {a:6.1f} dB · on a phone {b:6.1f} dB')
    assert all(door[i + 1][3] - door[i][3] >= 3.0 and door[i + 1][2] > door[i][2] for i in range(3)), 'each streak level is a clear step up (≥ 3 dB on a phone)'
    # ---- the generated table
    h = hashlib.sha1()
    files = [os.path.join(OUT, f'{s[0]}.m4a') for s in SHOTS] + [l[4] or os.path.join(OUT, f'{l[0]}.m4a') for l in LOOPS]
    for f in files: h.update(open(f, 'rb').read())
    rev = h.hexdigest()[:8]
    first = sum(data[k]['kb'] for k in CORE); total = sum(v['kb'] for v in data.values())
    lines = ['// THE BOUNCER — THE SOUNDS\' NUMBERS (THE PACKAGE, PART 1 — docs/bouncer.md "THE SOUND"). GENERATED by scripts/build-bouncer-sounds.py —',
             '// never edited by hand. A file: `s` its seconds (decoded) · `peak` dBFS · `lufs` its integrated loudness (EBU R128 on the decoded',
             '// .m4a; a sound too short has none) · `loud` a one-shot\'s loudest 100 ms, K-weighted · `phone` the same through a phone\'s speaker',
             '// (nothing under ≈ 350 Hz; a loop: its mean) · `kb` on the wire · a LOOP: `loop` its own length (s) + `at` where the player\'s loop',
             '// window starts (the file is the loop PADDED either side: any window of that length is the seamless loop).',
             f"export const SOUND_REV = '{rev}';",
             f'export const SOUND_KB = Object.freeze({{ first: {round(first)}, all: {round(total)} }});',
             '/** the sounds loaded up front (the calls); every other one comes lazily, with the loops */',
             f'export const SOUND_CORE = Object.freeze({json.dumps(list(CORE))});',
             '/** THE MUSIC THROUGH THE CLUB DOOR as measured: a streak level = [cut-off Hz, gain, K-weighted dB, on a phone dB] (sound.js#MUSIC_LEVELS reads the first two) */',
             f'export const DOOR_DATA = Object.freeze({json.dumps([list(d) for d in door])});',
             'export const SOUND_DATA = Object.freeze({']
    for k, v in data.items(): lines.append(f"  '{k}': Object.freeze({json.dumps(v)}),")
    lines.append('});'); lines.append('')
    with open(DATA, 'w', newline='\n', encoding='utf-8') as f: f.write('\n'.join(lines))
    print(f'  → {os.path.relpath(DATA, ROOT)} (rev {rev}) · the calls, up front {first:.0f} KB · everything {total:.0f} KB')
    # ---- THE LOUDNESS TABLE (the owner can't hear a review: this is the proof)
    md = ['# THE BOUNCER — THE LOUDNESS TABLE (scripts/build-bouncer-sounds.py; every number measured on the DECODED .m4a)', '',
          'One-shots: the peak inside −1 … −3 dBFS. Loops: levelled to round 3\'s list (rain −20 · club bass −22 · crowd −24 · neon hum −26 LUFS; the music −16).',
          '"on a phone" = through a phone-speaker model (nothing much under ≈ 350 Hz).', '',
          '| sound | kind | ch | length | peak dBFS | LUFS (R128) | loudest 100 ms | on a phone | on the wire | from |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |']
    md += ['| ' + ' | '.join(r) + ' |' for r in rows]
    md += ['', '## THE MUSIC THROUGH THE CLUB DOOR (a streak level: the low-pass opens + the level rises)', '', '| streak | cut-off | gain | K-weighted | on a phone |', '| --- | --- | --- | --- | --- |']
    md += [f'| ×{i + 1} | {hz} Hz | {g:.3f} | {a:.1f} dB | {b:.1f} dB |' for i, (hz, g, a, b) in enumerate(door)]
    md += ['', f'The calls (loaded up front): {first:.0f} KB · everything: {total:.0f} KB · rev {rev}.', '']
    if '--table' in sys.argv:
        p = sys.argv[sys.argv.index('--table') + 1]
        os.makedirs(os.path.dirname(os.path.abspath(p)), exist_ok=True)
        with open(p, 'w', newline='\n', encoding='utf-8') as f: f.write('\n'.join(md))
        print(f'  → {p}')


main()
