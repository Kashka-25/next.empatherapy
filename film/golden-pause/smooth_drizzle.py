"""Smooth the honey drizzle (Cassidy, 22 Dec 2026): "so a user can't see where the honey drizzle cuts off".
1. Under the dipper, the modelled drip and the drawn honey thread met in a visible step (a change of width and colour
   in one row) that also showed as a flat, square end once the stream let go. Here the two are blended over a short
   distance: colour and coverage are eased vertically around the step, over the original background.
2. A post-process on the finished film. For the frames where the stream is attached to the script (cues: contact 3.2 s
to break 7.4 s), the sharp inside corners where the stream meets the letter are filled the way liquid would pool
(a smooth union of the two shapes), coloured from the honey right beside them. Only a small feathered window around
the join changes; every other pixel and frame is the original.
usage: blend.py in.mp4 out.mp4 W H landing_x landing_y kbps [debug_dir]"""
import subprocess, sys, json, numpy as np
src, dst, W, H, lx, ly, kbps = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), int(sys.argv[7])
debug = sys.argv[8] if len(sys.argv) > 8 else None
FPS, C0, C1, FADE = 24, 3.2, 7.4, 0.2

def smooth(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def honey_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ((r > 190) & (b < 110) & (r - g > 35)).astype(np.float32)
def kern(s):
    n = max(1, int(3 * s)); x = np.arange(-n, n + 1); k = np.exp(-x * x / (2 * s * s)); return k / k.sum()
def blur(img, s):
    k = kern(s); pad = len(k) // 2
    ax = img if img.ndim == 3 else img[..., None]
    p = np.pad(ax, ((pad, pad), (pad, pad), (0, 0)), mode='edge')
    t = sum(k[i] * p[i:i + ax.shape[0], :, :] for i in range(len(k)))
    out = sum(k[i] * t[:, i:i + ax.shape[1], :] for i in range(len(k)))
    return out if img.ndim == 3 else out[..., 0]

def run_at(hm, y, c, gap=7, reach=60):
    """The run of honey around column c in row y, bridging small gaps (the white glints on the thread)."""
    lo, hi = max(0, c - reach), min(W, c + reach + 1)
    xs = np.nonzero(hm[y, lo:hi] > 0.5)[0]
    if not len(xs): return None
    xs = xs + lo
    runs = np.split(xs, np.nonzero(np.diff(xs) > gap)[0] + 1)
    near = [r for r in runs if r[0] - gap <= c <= r[-1] + gap]
    if not near: return None
    r = near[0]
    return int(r[0]), int(r[-1])

def fix_seam(frame, t, hm):
    if t < 0.5 or t > 8.7: return frame, None
    X = int(lx * W)
    # follow the honey down the middle from the dipper's head: widths and centres per row
    y_lo, y_hi = int(0.33 * H), int(0.56 * H)
    wid, cen = {}, {}
    c = X
    for y in range(y_lo, y_hi):
        r = run_at(hm, y, c)
        if r is None: continue
        wid[y] = r[1] - r[0] + 1; cen[y] = (r[0] + r[1]) / 2; c = int(round(cen[y]))
    if len(wid) < 20: return frame, None
    # the seam: below the dipper's head (where the honey is a narrow drip), where the colour turns from the modelled
    # drip's deeper amber to the drawn thread's lighter gold within a few rows
    gmed = {}
    for y in wid:
        l, r = int(cen[y] - wid[y] / 2), int(cen[y] + wid[y] / 2)
        if wid[y] < 0.06 * W: gmed[y] = float(np.median(frame[y, l:r + 1, 1]))
    best, yS = 0, None
    for y in sorted(gmed):   # the top-most clear jump (lower ones are glints on the thread's end)
        if y - 4 in gmed and y + 4 in gmed and wid.get(y + 4, 0) > 12:
            d = gmed[y + 4] - gmed[y - 4]
            if d >= 14:
                # settle on the strongest row of this jump
                cand = [(gmed[z + 4] - gmed[z - 4], z) for z in range(y, y + 6) if z - 4 in gmed and z + 4 in gmed]
                best, yS = max(cand)
                break
    if yS is None: return frame, None
    cx = cen[yS]; half = max(wid.get(y, 0) for y in range(yS - 24, yS + 25) if y in wid) / 2 + 10
    x0, x1 = int(max(0, cx - half)), int(min(W, cx + half + 1))
    y0, y1 = int(max(0, yS - 20)), int(min(H, yS + 21))
    a = frame[y0:y1, x0:x1].astype(np.float32)
    A = blur(hm[y0:y1, x0:x1], 0.6)
    # the background behind: blended across from the window's left and right edges, row by row
    left = a[:, :3].mean(axis=1); right = a[:, -3:].mean(axis=1)
    u = np.linspace(0, 1, x1 - x0)[None, :, None]
    bg = left[:, None, :] * (1 - u) + right[:, None, :] * u
    honey = (a - bg * (1 - A[..., None])) / np.maximum(A[..., None], 1e-3)   # un-mix the edge pixels
    # a pale, half-clear bit of honey (as the thread retracts) is neither honey nor background here: leave those frames
    pale = (a[..., 2] < bg[..., 2] - 22) & (A < 0.3)
    hrows = np.nonzero(A[:, A.shape[1] // 2] > 0.5)[0]
    if t > 7.45 and len(hrows) and pale[hrows.max() + 1:].sum() > 25: return frame, None
    # ease colour and coverage vertically (only), so the step becomes a smooth taper
    def vblur(img, s):
        k = kern(s); pad = len(k) // 2
        p = np.pad(img, ((pad, pad),) + ((0, 0),) * (img.ndim - 1), mode='edge')
        return sum(k[i] * p[i:i + img.shape[0]] for i in range(len(k)))
    # after the stream lets go, its end is a short stub: round its square corners too
    A2 = vblur(blur(A, 3.0) if t > 7.4 else A, 5.0)
    # colour from the inside of the honey only, so the soft edge pixels never tint the result
    Ai = (A > 0.92).astype(np.float32)
    num = vblur(honey * Ai[..., None], 5.0); den = vblur(Ai, 5.0)
    # spread inner colour sideways to the edges (a short horizontal reach) before dividing
    k = kern(2.5); pad = len(k) // 2
    hp = lambda img: sum(k[i] * np.pad(img, ((0, 0), (pad, pad)) + ((0, 0),) * (img.ndim - 2), mode='edge')[:, i:i + img.shape[1]] for i in range(len(k)))
    C2 = hp(num) / np.maximum(hp(den)[..., None], 1e-3)
    # keep a clean edge: the eased coverage is sharpened again, so the outline moves smoothly but never goes soft
    A2 = smooth((A2 - 0.32) / 0.36)
    new = bg * (1 - A2[..., None]) + np.clip(C2, 0, 255) * A2[..., None]
    yy = np.arange(y0, y1)[:, None, None]
    fy = smooth((np.minimum(yy - y0, y1 - 1 - yy)) / 10.0)   # eased in and out at the window's top and bottom
    out = frame.copy()
    out[y0:y1, x0:x1] = np.clip(a * (1 - fy) + new * fy + 0.5, 0, 255).astype(np.uint8)
    return out, dict(t=round(t, 3), seam=yS, dG=round(best, 1), cx=round(cx, 1))

def find_join(hm):
    X, Y = int(lx * W), int(ly * H)
    rows = []
    for y in range(Y - int(0.09 * H), Y - int(0.035 * H)):
        seg = hm[y, max(0, X - int(0.06 * W)):X + int(0.06 * W)]
        xs = np.nonzero(seg > 0.5)[0]
        if len(xs) < 3: continue
        xs = xs + max(0, X - int(0.06 * W))
        runs = np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1)
        run = min(runs, key=lambda s: abs((s[0] + s[-1]) / 2 - X))
        if 3 <= len(run) <= 0.05 * W: rows.append((y, run[0], run[-1]))
    if len(rows) < 6: return None
    w = float(np.median([b - a + 1 for _, a, b in rows])); cx = float(np.median([(a + b) / 2 for _, a, b in rows]))
    c = int(round(cx))
    for y in range(max(r[0] for r in rows), min(H - 2, Y + int(0.05 * H))):
        if hm[y, c] < 0.5: continue
        l = r_ = c
        while l > 0 and hm[y, l - 1] > 0.5: l -= 1
        while r_ < W - 1 and hm[y, r_ + 1] > 0.5: r_ += 1
        if (r_ - l + 1) > w + 5: return cx, w, y
    return None

def fix(frame, t):
    k = smooth((t - C0) / FADE) * smooth((C1 - t) / FADE)
    if k <= 0: return frame, None
    hm = honey_mask(frame)
    j = find_join(hm)
    if not j: return frame, None
    cx, w, yW = j
    # a window around the join: from a little above where the stream first meets the letter to past the crossbar
    x0, x1 = int(max(0, cx - 3.5 * w)), int(min(W, cx + 3.5 * w))
    y0, y1 = int(max(0, yW - 2.0 * w)), int(min(H, yW + 2.8 * w))
    a = frame[y0:y1, x0:x1].astype(np.float32)
    A = blur(hm[y0:y1, x0:x1], 0.7)
    B = blur(A, 0.32 * w)
    U = np.maximum(A, smooth((B - 0.40) / 0.16))     # smooth union: fills the inside corners, keeps the outside
    add = np.clip(U - A, 0, 1)
    num = blur(a * A[..., None], 0.45 * w); den = blur(A, 0.45 * w)[..., None]
    col = num / np.maximum(den, 1e-3)
    # a soft vignette over the window so nothing changes at its border
    yy, xx = np.mgrid[y0:y1, x0:x1]
    fx = smooth((np.minimum(xx - x0, x1 - 1 - xx)) / (0.8 * w)); fy = smooth((np.minimum(yy - y0, y1 - 1 - yy)) / (0.8 * w))
    alpha = (add * fx * fy * k)[..., None]
    out = frame.copy()
    out[y0:y1, x0:x1] = np.clip(a * (1 - alpha) + col * alpha + 0.5, 0, 255).astype(np.uint8)
    return out, dict(t=round(t, 3), cx=round(cx, 1), w=round(w, 1), yW=yW, k=round(float(k), 2), px=int((add > 0.5).sum()))

dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-b:v', f'{kbps}k',
                        '-maxrate', f'{int(kbps * 1.25)}k', '-bufsize', f'{kbps * 2}k', '-movflags', '+faststart', '-an', dst], stdin=subprocess.PIPE)
n, log, seams, size = 0, [], [], W * H * 3
while True:
    buf = dec.stdout.read(size)
    if len(buf) < size: break
    f = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    f, info1 = fix_seam(f, n / FPS, honey_mask(f))
    f2, info = fix(f, n / FPS)
    if info1: seams.append(info1)
    if info: log.append(info)
    enc.stdin.write(f2.tobytes()); n += 1
enc.stdin.close(); enc.wait(); dec.wait()
print(json.dumps({'frames': n, 'joins': len(log), 'seams': len(seams), 'seam_sample': seams[::24]}))
