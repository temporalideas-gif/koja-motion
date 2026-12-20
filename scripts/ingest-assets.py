#!/usr/bin/env python3
"""Turn a Gemini asset package into animation-ready layers.

  python3 scripts/ingest-assets.py <project-id>

Reads   projects/<id>/package/*.png|jpg|webp  (+ optional package/anchors.json)
Writes  public/illustrated/<id>/<asset>.png   (transparent, trimmed)
        public/illustrated/<id>/manifest.json

Naming (see docs/ASSET_PACKAGE.md): bg_*  → full-frame background, resized/cropped to 1080x1920, no keying
                                     char_* / prop_* / fx_* → background removed, trimmed, anchor bottom-centre
                                     brand_* → logo (only an approved file)
Background removal: solid magenta (#FF00FF) key if the corners are magenta, otherwise flood-fill of the
near-white area connected to the image border (keeps white highlights inside the drawing).
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

W, H = 1080, 1920


def corners(a):
    h, w = a.shape[:2]
    k = 8
    return np.concatenate([a[:k, :k].reshape(-1, a.shape[2]), a[:k, -k:].reshape(-1, a.shape[2]), a[-k:, :k].reshape(-1, a.shape[2]), a[-k:, -k:].reshape(-1, a.shape[2])])


def key_magenta(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) for i in range(3)]
    mag = np.minimum(r, b) - g  # high on magenta
    alpha = 1 - np.clip((mag - 60) / 120, 0, 1)
    # despill: pull magenta fringe toward neutral
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (1 - alpha)
    out = rgb.astype(np.float32)
    out[..., 0] -= spill * 0.8
    out[..., 2] -= spill * 0.8
    return np.clip(out, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)


def face_box(rgba):
    """Bounding box of skin pixels in the upper part of a character image (the face)."""
    a = rgba.astype(np.int32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    skin = (r > 170) & (g > 110) & (g < 215) & (b > 70) & (b < 175) & (r > g + 15) & (g > b) & (al > 200)
    h = skin.shape[0]
    skin[int(h * 0.5):] = False
    from scipy import ndimage  # largest skin blob = the face (hands, rod grips and fish are smaller/split)
    skin = ndimage.binary_opening(skin, iterations=2)
    lab, n = ndimage.label(skin)
    if n == 0:
        return None
    sizes = ndimage.sum(skin, lab, range(1, n + 1))
    ys, xs = np.nonzero(lab == (int(np.argmax(sizes)) + 1))
    if len(ys) < 50:
        return None
    return xs.min(), ys.min(), xs.max(), ys.max()


def mouth_only(base, talk, search=10):
    """Talk twin = base image with only the lower face taken from the talk drawing (aligned first),
    so the body never shimmers when the two frames alternate."""
    fb = face_box(base)
    if fb is None:
        return talk, 'no face found, full twin kept'
    x0, y0, x1, y1 = fb
    gb = base[y0:y1, x0:x1, :3].mean(2)
    best, bd = (0, 0), None
    for dy in range(-search, search + 1, 2):
        for dx in range(-search, search + 1, 2):
            sh = np.roll(np.roll(talk, dy, 0), dx, 1)[y0:y1, x0:x1, :3].mean(2)
            d = np.abs(sh - gb).mean()
            if bd is None or d < bd:
                bd, best = d, (dy, dx)
    t = np.roll(np.roll(talk, best[0], 0), best[1], 1).astype(np.float32)
    h, w = base.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    cx, cy = (x0 + x1) / 2, y0 + (y1 - y0) * 0.72
    rx, ry = (x1 - x0) * 0.42, (y1 - y0) * 0.38
    dist = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    m = np.clip((1.15 - dist) / 0.3, 0, 1)[..., None]
    out = base.astype(np.float32) * (1 - m) + t * m
    return np.clip(out, 0, 255).astype(np.uint8), f'mouth-only twin (shift {best[1]},{best[0]} px)'


def open_alpha(alpha, it=3):
    """Morphological opening: removes strokes thinner than ~2*it px (frame lines), keeps solid shapes."""
    m = alpha > 128
    def step(x, op):
        y = x.copy()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(np.roll(x, dy, 0), dx, 1)
            y = op(y, sh)
        return y
    e = m
    for _ in range(it): e = step(e, np.logical_and)
    for _ in range(it): e = step(e, np.logical_or)
    return np.where(e, alpha, 0).astype(np.uint8)


def remove_pink_cast(rgb, alpha):
    """Opaque pixels tinted by the magenta key colour (translucent drops, motion streaks) → cool neutral.
    Only near-magenta hues (r ≈ b, both well above g) change; reds, oranges and blues are untouched."""
    a = rgb.astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    pink = (np.abs(r - b) < 45) & (np.minimum(r, b) - g > 25) & (alpha > 8)
    out = a.copy()
    out[..., 0] = np.where(pink, g, r)
    out[..., 2] = np.where(pink, np.minimum(255, g + 18), b)
    return np.clip(out, 0, 255).astype(np.uint8)


def key_white(rgb, thr=236):
    near = (rgb.min(axis=2) >= thr)
    region = np.zeros_like(near)
    region[0, :] = near[0, :]; region[-1, :] = near[-1, :]; region[:, 0] = near[:, 0]; region[:, -1] = near[:, -1]
    while True:  # flood fill by repeated dilation inside the near-white mask
        grown = region.copy()
        grown[1:] |= region[:-1]; grown[:-1] |= region[1:]; grown[:, 1:] |= region[:, :-1]; grown[:, :-1] |= region[:, 1:]
        grown &= near
        if (grown == region).all():
            break
        region = grown
    alpha = np.where(region, 0, 255).astype(np.uint8)
    # soften the edge by one pixel
    soft = alpha.astype(np.float32)
    soft[1:-1, 1:-1] = (alpha[1:-1, 1:-1] * 4.0 + alpha[:-2, 1:-1] + alpha[2:, 1:-1] + alpha[1:-1, :-2] + alpha[1:-1, 2:]) / 8.0
    return rgb, np.where(alpha == 255, alpha, soft.astype(np.uint8))


def main(pid):
    src = Path('projects') / pid / 'package'
    dst = Path('public/illustrated') / pid
    dst.mkdir(parents=True, exist_ok=True)
    anchors = json.loads((src / 'anchors.json').read_text()) if (src / 'anchors.json').exists() else {}
    assets, warn = [], []
    files = sorted(p for p in src.iterdir() if p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'))
    stems = {p.stem.lower(): p for p in files}
    pending = []  # keyed layers, saved after all crop boxes are known
    if not files:
        sys.exit(f'no images in {src}')
    for p in files:
        aid = p.stem.lower().replace(' ', '_').replace('-', '_')
        kind = aid.split('_')[0]
        if kind == 'ref':
            continue  # reference sheets (e.g. ref_bangkoja_sheet) are for Gemini, not animated
        if kind not in ('bg', 'char', 'prop', 'fx', 'brand'):
            warn.append(f'{p.name}: unknown prefix, treated as prop'); kind = 'prop'
        im = Image.open(p)
        if kind == 'bg':
            im = im.convert('RGB')
            s = max(W / im.width, H / im.height)
            im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
            l, t = (im.width - W) // 2, (im.height - H) // 2
            im = im.crop((l, t, l + W, t + H))
            if abs(im.width / im.height - W / H) > 0.01:
                warn.append(f'{p.name}: not 9:16, centre-cropped')
            out = dst / f'{aid}.png'
            im.save(out, optimize=True)
            assets.append({'id': aid, 'file': str(out.relative_to('public')), 'w': W, 'h': H, 'anchor': [0, 0], 'kind': 'bg'})
            continue
        base_id = aid[:-5] if aid.endswith('_talk') else None
        if base_id and base_id in stems:
            base_size = Image.open(stems[base_id]).size
            if im.size != base_size:
                warn.append(f'{p.name}: size {im.size} differs from {base_id} {base_size}; resized to match (check mouth alignment)')
                im = im.convert('RGB').resize(base_size, Image.LANCZOS)
        rgba = np.array(im.convert('RGBA'))
        if rgba[..., 3].min() < 250:
            rgb, alpha = rgba[..., :3], rgba[..., 3]  # real transparency already
            mode = 'alpha'
        else:
            rgb = rgba[..., :3]
            c = corners(rgb).astype(int)
            mag_share = ((np.minimum(rgb[..., 0], rgb[..., 2]).astype(int) - rgb[..., 1]) > 120).mean()
            if ((np.minimum(c[:, 0], c[:, 2]) - c[:, 1]) > 120).mean() > 0.8:
                rgb, alpha = key_magenta(rgb); mode = 'magenta'
            else:
                if (c.min(axis=1) < 200).mean() > 0.3:
                    warn.append(f'{p.name}: background is neither magenta nor white (checkerboard?); check the cut-out')
                rgb, alpha = key_white(rgb); mode = 'white'
                if mag_share > 0.2:  # white frame around a magenta field (Gemini sometimes adds a border)
                    rgb, a2 = key_magenta(rgb); alpha = np.minimum(alpha, a2); mode = 'white+magenta'
                    alpha = open_alpha(alpha)  # drop the thin outline of the removed frame
            rgb = remove_pink_cast(rgb, alpha)
        ys, xs = np.nonzero(alpha > 8)
        if len(xs) == 0:
            warn.append(f'{p.name}: empty after keying'); continue
        pad = 4
        x0, x1 = max(0, xs.min() - pad), min(rgb.shape[1], xs.max() + pad + 1)
        y0, y1 = max(0, ys.min() - pad), min(rgb.shape[0], ys.max() + pad + 1)
        pending.append((p.name, aid, base_id or aid, kind, rgb, alpha, [x0, y0, x1, y1], mode))
    # pass 2: a pose and its _talk twin share one crop box, so swapping frames never jumps
    union = {}
    for _, aid, key, kind, _, _, b, _ in pending:
        u = union.get(key, b)
        union[key] = [min(u[0], b[0]), min(u[1], b[1]), max(u[2], b[2]), max(u[3], b[3])]
    cropped = {}
    for name, aid, key, kind, rgb, alpha, b, mode in pending:
        x0, y0, x1, y1 = union[key] if kind == 'char' else b
        cropped[aid] = np.dstack([rgb, alpha])[y0:y1, x0:x1]
    for name, aid, key, kind, rgb, alpha, b, mode in pending:
        arr = cropped[aid]
        if kind == 'char' and aid != key and key in cropped and cropped[key].shape == arr.shape:
            arr, note = mouth_only(cropped[key], arr)
            print(f'  {aid}: {note}')
        out_im = Image.fromarray(arr, 'RGBA')
        out = dst / f'{aid}.png'
        out_im.save(out, optimize=True)
        w, h = out_im.size
        anchor = anchors.get(aid, anchors.get(key, [w // 2, h]))
        assets.append({'id': aid, 'file': str(out.relative_to('public')), 'w': w, 'h': h, 'anchor': anchor, 'kind': kind})
        print(f'{name:40s} → {out.name:36s} {w}x{h} key={mode}')
    (dst / 'manifest.json').write_text(json.dumps({'project': pid, 'assets': assets}, indent=2))
    for w_ in warn:
        print('WARN', w_)
    print(f'{len(assets)} assets → {dst}/manifest.json')


if __name__ == '__main__':
    main(sys.argv[1])
