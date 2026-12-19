# BREACH — P1: THE EIGHT FRAMES (docs/breach.md "THE RENDER RIG") — run by SYSTEM Python:
#   python br_render.py <folder under ART/out> [pct=100] [spp=640] [only=off,lit0,…,empty] [post=1]
#   P3b: + THE ROOM's states (br_common.ROOM: signs · cables · eye1…5), each joined into the all-off frame the same way.
#   ONE full frame (all off), then each LIT key and the EMPTY monitor rendered ONLY inside its own window of that frame (a border
#   render: same camera, same geometry, same seed — only the light differs), joined into the all-off frame and put through the lens
#   (br_post.py). A lit key's window is wide enough for its light to die out before the window's feathered edge.
import os, subprocess, sys, time
import br_common as C

BLENDER = os.environ.get('BLENDER', r'C:\Users\benja\tools\blender-5.3.1-windows-x64\blender.exe')
HERE = os.path.dirname(os.path.abspath(__file__))

def frac(x0, y0, x1, y1):
    """a window in world units -> the fractions of the frame Blender's border wants (clamped)"""
    fx = lambda x: min(1.0, max(0.0, x / C.VIEW_W + 0.5)); fy = lambda y: min(1.0, max(0.0, y / C.VIEW_H + 0.5))
    return '%.4f,%.4f,%.4f,%.4f' % (fx(x0), fy(y0), fx(x1), fy(y1))

def window(state):
    if state == 'off': return None
    if state == 'empty': return frac(C.CX - C.HW - 2.6, C.CY - C.HH - 2.8, C.CX + C.HW + 2.6, C.CY + C.HH + 3.2)
    if state == 'signs': return frac(-5.7, -1.35, 5.7, 7.9)                         # P3b — the strips beside the monitor + the band under it (the join feathers ~0.9 units in from the window's edge: the signs stand clear of it)
    if state == 'cables': return None                                              # (the cables run round the whole frame)
    if state.startswith('eye'): return frac(C.EYE_X - C.EYE_W - 1.6, C.EYE_Y - C.EYE_H - 2.6, C.EYE_X + C.EYE_W + 1.6, C.VIEW_H)        # (the wall is 3.6 deep: the eye is drawn at 0.9 of its place — its lower lid ~1 unit higher on the frame than in the world)
    i = int(state[3:]); x, y = C.KX[i % 3], C.KY[i // 3]
    return frac(x - C.KW - 3.6, y - C.KH - 2.6, x + C.KW + 3.6, y + C.KH + 2.6)

if __name__ == '__main__':
    out = C.OUT + '/' + sys.argv[1]; os.makedirs(out, exist_ok=True)
    opt = dict(a.split('=', 1) for a in sys.argv[2:]); pct = opt.get('pct', '100'); spp = opt.get('spp', '640')
    states = opt['only'].split(',') if 'only' in opt else C.STATES + C.ROOM
    for s in states:
        t = time.time(); raw = f'{out}/{s}-raw.png'; cmd = [BLENDER, '-b', '--factory-startup', '--disable-autoexec', '--python', HERE + '/br_scene.py', '--', s, pct, spp, raw]
        w = window(s)
        if w: cmd.append('border=' + w)
        if s == 'off' and opt.get('blend') == '1': cmd.append('blend=' + out + '/breach.blend')
        with open(f'{out}/{s}.log', 'w') as log: r = subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT, cwd=HERE)
        ok = r.returncode == 0 and os.path.exists(raw) and os.path.getmtime(raw) >= t
        print(f'{s:6s} {"ok" if ok else "FAILED"}  {time.time() - t:6.0f} s  {w or "the whole frame"}', flush=True)
        if not ok: sys.exit(1)
        if opt.get('post', '1') == '1':
            cmd = [sys.executable, HERE + '/br_post.py', raw, f'{out}/{s}.png'] + ([] if s == 'off' else ['base=' + out + '/off-raw.png']) + (['lit=' + s[3:]] if s.startswith('lit') else [])
            subprocess.run(cmd, check=True, cwd=HERE)
