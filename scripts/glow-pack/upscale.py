# GLOW WORDS — THE PAD MACHINE: THE UPSCALE (offline, never on the site — docs/glow.md "THE PAD MACHINE"). Real-ESRGAN 4x through ncnn's
# Python package ON THE CPU (the Beelink's Radeon 780M refuses the Vulkan builds' memory — the radar pass, Dec 21; don't retry the GPU build):
# upscayl's ncnn model files (Downloads\NEON\tools\esrgan-models: ultrasharp-4x + remacri-4x), tiled 160 px + 12 px overlap, 16 threads.
#   <venv python> upscale.py <in.png> <out.png> <model>      (the venv: Downloads\NEON\tools\ncnn-venv — ncnn + numpy + Pillow)
import sys, os, time
import numpy as np
from PIL import Image
import ncnn

src, dst, model = sys.argv[1], sys.argv[2], sys.argv[3]
MD = os.path.expanduser('~/Downloads/NEON/tools/esrgan-models')
TILE, PAD, SCALE = 160, 12, 4

net = ncnn.Net()
net.opt.use_vulkan_compute = False
net.opt.num_threads = 16
net.load_param(os.path.join(MD, model + '.param'))
net.load_model(os.path.join(MD, model + '.bin'))
inp = net.input_names()[0]
out = net.output_names()[0]

im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255.0
H, W, _ = im.shape
res = np.zeros((H * SCALE, W * SCALE, 3), np.float32)
t0 = time.time()
ys = list(range(0, H, TILE)); xs = list(range(0, W, TILE))
for ty in ys:
    for tx in xs:
        y0, x0 = max(0, ty - PAD), max(0, tx - PAD)
        y1, x1 = min(H, ty + TILE + PAD), min(W, tx + TILE + PAD)
        tile = np.ascontiguousarray(im[y0:y1, x0:x1].transpose(2, 0, 1))
        ex = net.create_extractor()
        ex.input(inp, ncnn.Mat(tile))
        _, o = ex.extract(out)
        o = np.array(o).transpose(1, 2, 0)
        # keep only the tile's own area (the overlap thrown away)
        cy0, cx0 = (ty - y0) * SCALE, (tx - x0) * SCALE
        th, tw = (min(H, ty + TILE) - ty) * SCALE, (min(W, tx + TILE) - tx) * SCALE
        res[ty * SCALE:ty * SCALE + th, tx * SCALE:tx * SCALE + tw] = o[cy0:cy0 + th, cx0:cx0 + tw]
    print(f'{model} {os.path.basename(src)}: row {ty // TILE + 1}/{len(ys)} — {time.time() - t0:.0f} s', flush=True)
Image.fromarray((np.clip(res, 0, 1) * 255 + 0.5).astype(np.uint8)).save(dst)
print('wrote', dst, f'{time.time() - t0:.0f} s')
