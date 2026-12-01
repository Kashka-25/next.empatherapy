"""
Cassidy's title artwork (source/wordmark.png: "Empatherapy" in brown serif letters, a vine from the "y", leaves and a
daisy) split into layers, so the name can take any colour while the daisy keeps its own.

The artwork was cut from a white background and keeps a thin white outline around every shape. On parchment it cannot
be seen; on the dark footer it would. So:
  1. The outline is removed: light pixels reached from the transparent outside within OUTLINE_PX pixels.
  2. The letters and the vine: every pixel on the line from the artwork's brown to white, weighted by how brown it is
     (so their soft edges stay soft). Written as a mask (white, with that alpha).
  3. The daisy and the leaves: everything else in their area (the daisy box, and green pixels with their outline),
     in its own colours.
Outputs (run from this folder: python wordmark_layers.py):
  ../../public/brand/name-letters.webp   the mask for the letters and vine (any colour, via CSS mask)
  ../../public/brand/name-flower.webp    the daisy and leaves, in colour
  ../../public/golden-pause/wordmark.webp  the whole title, outline removed, in its own brown (the film's title)
  work/name-preview.png                  the layers recombined over parchment and the footer green, for checking
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'source', 'wordmark.png')
PUB = os.path.join(HERE, '..', '..', 'public')

TITLE_DAISY = False      # Cassidy, 1 Dec 2026: the film's title without the chamomile flower
LOGO_DAISY = True        # the logo in the header and footer keeps it
OUTLINE_PX = 12          # the white outline is a few pixels wide; never flood further than this
LIGHT = 185.0            # luminance above which a pixel can be outline
BROWN_AXIS_TOL = 38.0    # distance from the brown-to-white line that still counts as letter or outline
DAISY_BOX = (1672, 176)  # x, y from which the daisy sits (to the right edge and the bottom)
BRANCH_TAPER = (1660, 1700)   # without the daisy, its branch tapers from this x to a tip at this x
LEAVES = [(1588, 222, 1636, 306), (1588, 306, 1714, 354)]   # the two leaves' boxes (x0, y0, x1, y1): upper, lower
LETTERS_W = 1200         # the mask and flower are drawn at most ~700 px wide on screen (3x a 230 px logo)


def main():
    a = np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float64)
    rgb, al = a[..., :3], a[..., 3] / 255.0
    H, W = al.shape
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722])

    solid = al > 0.98
    brown = np.median(rgb[solid & (lum < 90)], axis=0)
    white = np.array([255.0, 251.0, 242.0])
    axis = white - brown
    t = np.clip(((rgb - brown) @ axis) / (axis @ axis), 0, 1)                 # 0 = brown, 1 = white
    resid = np.linalg.norm(rgb - (brown + t[..., None] * axis), axis=-1)      # how far off that line
    on_axis = resid < BROWN_AXIS_TOL

    # 1. the white outline: light pixels connected to the transparent outside, within OUTLINE_PX
    outside = al < 0.04
    light = (lum > LIGHT) & ~outside
    halo = np.zeros_like(outside)
    front = outside.copy()
    for _ in range(OUTLINE_PX):
        grown = front.copy()
        grown[1:, :] |= front[:-1, :]; grown[:-1, :] |= front[1:, :]
        grown[:, 1:] |= front[:, :-1]; grown[:, :-1] |= front[:, 1:]
        new = grown & light & ~halo & ~outside
        if not new.any():
            break
        halo |= new
        front = outside | halo

    # 3. the daisy and leaves area: the daisy box, and green pixels (leaves) grown by 4 px to take their outline
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (al > 0.15) & (g > r + 12) & (g > b + 12)
    green[:, :1450] = False
    for _ in range(4):
        gg = green.copy()
        gg[1:, :] |= green[:-1, :]; gg[:-1, :] |= green[1:, :]
        gg[:, 1:] |= green[:, :-1]; gg[:, :-1] |= green[:, 1:]
        green = gg
    flower_area = green.copy()
    flower_area[DAISY_BOX[1]:, DAISY_BOX[0]:] = True

    # 2. the letters and vine: brown-ness along the brown-to-white line (not the outline; in the flower area only
    # the darker, clearly brown pixels, which are the vine)
    letter_w = np.where(on_axis, 1.0 - t, 0.0)
    letter_w[halo] = 0.0
    letter_w[flower_area & (t > 0.55)] = 0.0
    letters_a = al * letter_w

    flower_w = np.where(flower_area & ~halo, 1.0 - letter_w, 0.0)
    flower_a = al * flower_w

    # Without the daisy: the leaves stay (the green pixels), the daisy goes, and the short branch that ran into it,
    # cut off where the petals covered it, tapers to a stem tip instead.
    def without_daisy(letters_a, flower_a):
        la, fa = letters_a.copy(), np.zeros_like(flower_a)
        for x0, y0, x1, y1 in LEAVES:                     # the two leaves, and nothing of the daisy
            fa[y0:y1, x0:x1] = (flower_a * green)[y0:y1, x0:x1]
        dark = (al > 0.5) & (np.linalg.norm(rgb - brown, axis=-1) < 60)
        xs, cs, hs = [], [], []
        for x in range(1642, 1691):                       # the branch: the lowest dark run in rows 268..310
            rows = np.nonzero(dark[268:311, x])[0] + 268
            if not len(rows): continue
            run = [rows[-1]]
            for y in rows[::-1][1:]:
                if y == run[-1] - 1: run.append(y)
                else: break
            xs.append(x); cs.append((run[0] + run[-1]) / 2); hs.append((run[0] - run[-1] + 1) / 2)
        slope, icpt = np.polyfit(xs, cs, 1)
        h0 = float(np.median(hs))
        x_from, tip = BRANCH_TAPER
        yy = np.arange(H)[:, None]
        for x in range(x_from, min(W, tip + 24)):
            yc = icpt + slope * x
            w = h0 * max(0.0, (tip - x) / (tip - x_from)) ** 0.9
            near = np.abs(yy[:, 0] - yc) <= 12             # only the branch, never the y above it
            keep = np.clip(w + 0.6 - np.abs(yy[:, 0] - yc), 0, 1) if x < tip else np.zeros(H)
            la[near, x] *= keep[near]
        # In the daisy's area, the letters layer also caught a few soft pixels of the petals' gold outline (the daisy
        # covered them). Keep only what lies within 2 px of the solid brown of the "y" and the branch.
        solid_brown = dark.copy()
        for _ in range(2):
            g2 = solid_brown.copy()
            g2[1:, :] |= solid_brown[:-1, :]; g2[:-1, :] |= solid_brown[1:, :]
            g2[:, 1:] |= solid_brown[:, :-1]; g2[:, :-1] |= solid_brown[:, 1:]
            solid_brown = g2
        box = np.zeros_like(solid_brown); box[DAISY_BOX[1]:, DAISY_BOX[0]:] = True
        la[box & ~solid_brown] = 0.0
        return la, fa

    def save_rgba(rgb_, alpha, path, width=None):
        im = Image.fromarray(np.dstack([np.clip(rgb_, 0, 255), np.clip(alpha * 255, 0, 255)]).round().astype(np.uint8), 'RGBA')
        if width and width < im.width:
            # resize premultiplied, so soft edges keep their colour
            pm = np.asarray(im).astype(np.float64)
            pm[..., :3] *= pm[..., 3:4] / 255.0
            h = round(im.height * width / im.width)
            ch = [np.asarray(Image.fromarray(pm[..., i].astype(np.float32), 'F').resize((width, h), Image.LANCZOS)) for i in range(4)]
            A = np.clip(ch[3], 0, 255)
            C = np.where(A[..., None] > 0.5, np.dstack(ch[:3]) * 255.0 / np.maximum(A[..., None], 1e-6), 0)
            im = Image.fromarray(np.dstack([np.clip(C, 0, 255), A]).round().astype(np.uint8), 'RGBA')
        im.save(path, 'WEBP', lossless=True, quality=100, method=6)
        return im

    def trimmed_width(*alphas):
        """Without the daisy the artwork ends sooner: keep as much room on the right as on the left, so the image's
        centre stays the name's centre."""
        cols = np.nonzero(np.maximum.reduce(alphas).max(axis=0) > 0.02)[0]
        return int(min(W, cols[-1] + 1 + cols[0]))

    os.makedirs(os.path.join(PUB, 'brand'), exist_ok=True)
    white_rgb = np.full_like(rgb, 255.0)
    logo_l, logo_f = (letters_a, flower_a) if LOGO_DAISY else without_daisy(letters_a, flower_a)
    lw = trimmed_width(logo_l, logo_f)
    lm = save_rgba(white_rgb[:, :lw], logo_l[:, :lw], os.path.join(PUB, 'brand', 'name-letters.webp'), round(LETTERS_W * lw / W))
    fl = save_rgba(rgb[:, :lw], logo_f[:, :lw], os.path.join(PUB, 'brand', 'name-flower.webp'), round(LETTERS_W * lw / W))

    # the film's title: the letters in the artwork's own brown over the leaves (and the daisy, if it has one),
    # outline removed, at full size
    title_l, title_f = (letters_a, flower_a) if TITLE_DAISY else without_daisy(letters_a, flower_a)
    la, fa = title_l[..., None], title_f[..., None]
    out_a = fa + la * (1 - fa)
    out_c = np.where(out_a > 0, (rgb * fa + brown * la * (1 - fa)) / np.maximum(out_a, 1e-6), brown)
    tw = trimmed_width(title_l, title_f)
    title = save_rgba(out_c[:, :tw], out_a[:, :tw, 0], os.path.join(PUB, 'golden-pause', 'wordmark.webp'))

    # a check picture: letters green on parchment, brown on parchment, cream on the footer green
    def over(bg, letter_col, scale_w=LETTERS_W):
        L = np.asarray(lm).astype(np.float64) / 255.0
        F = np.asarray(fl).astype(np.float64) / 255.0
        h = L.shape[0]
        out = np.empty((h, scale_w, 3)); out[:] = np.array(bg) / 255.0
        out = out * (1 - L[..., 3:4]) + np.array(letter_col) / 255.0 * L[..., 3:4]
        out = out * (1 - F[..., 3:4]) + F[..., :3] * F[..., 3:4]
        return (out * 255).round().astype(np.uint8)
    rows = [over((251, 247, 238), (68, 88, 63)), over((251, 247, 238), (79, 54, 24)), over((47, 62, 43), (251, 247, 238))]
    os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
    Image.fromarray(np.vstack(rows)).save(os.path.join(HERE, 'work', 'name-preview.png'))

    print('brown', brown.round(1), 'outline px removed', int(halo.sum()), 'letters px', int((letters_a > 0.5).sum()),
          'flower px', int((flower_a > 0.5).sum()), 'logo size', lm.size, 'title size', title.size,
          'title aspect', round(title.size[0] / title.size[1], 4))
    for p in ('brand/name-letters.webp', 'brand/name-flower.webp', 'golden-pause/wordmark.webp'):
        print(p, os.path.getsize(os.path.join(PUB, p)), 'B')


if __name__ == '__main__':
    main()
