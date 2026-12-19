# THE PASSWORD — LOOK PASS 1: THE FULL SET (docs/password.md "THE RENDER RIG") — run by SYSTEM Python:
#   python pw_render.py <folder under ART/out> [pct=100] [spp=256] [only=back-front-night,panel-front-day,…]
#   Every job of the set, one Blender run each (the same camera, geometry + seed in a stage — only the light changes between the looks):
#   the four backdrops + the four WIDE backdrops (desktop / iPad), then each brass part in both looks (the wheel in THE BACK ROOM's light).
import os, subprocess, sys, time
import pw_common as C

BLENDER = os.environ.get('BLENDER', r'C:\Users\benja\tools\blender-5.3.1-windows-x64\blender.exe')
HERE = os.path.dirname(os.path.abspath(__file__))

def jobs():
    out = []
    for st in C.STAGES:
        for lk in C.LOOKS: out += [('back', st, lk), ('wide', st, lk)]
    for name, (w, h, sl, mg, st, _) in C.PARTS.items():
        for lk in C.LOOKS: out.append((name, st, lk))
    return out

if __name__ == '__main__':
    out = C.OUT + '/' + sys.argv[1]; os.makedirs(out, exist_ok=True)
    opt = dict(a.split('=', 1) for a in sys.argv[2:]); pct = opt.get('pct', '100'); spp = opt.get('spp', '256')
    only = set(opt['only'].split(',')) if 'only' in opt else None
    for job, st, lk in jobs():
        name = f'{job}-{st}-{lk}'
        if only and name not in only: continue
        t = time.time(); png = f'{out}/{name}.png'
        n = spp if job in ('back', 'wide') else str(max(128, int(spp) // 2))
        cmd = [BLENDER, '-b', '--factory-startup', '--disable-autoexec', '--python', HERE + '/pw_scene.py', '--', job, st, lk, pct if job in ('back', 'wide') else '100', n, png]   # (a part is always whole: its pixels ARE its size)
        with open(f'{out}/{name}.log', 'w') as log: r = subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT, cwd=HERE)
        ok = r.returncode == 0 and os.path.exists(png) and os.path.getmtime(png) >= t
        print(f'{name:24s} {"ok" if ok else "FAILED"}  {time.time() - t:6.0f} s', flush=True)
        if not ok: sys.exit(1)
