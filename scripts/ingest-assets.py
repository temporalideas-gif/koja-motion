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
    if not files:
        sys.exit(f'no images in {src}')
    for p in files:
        aid = p.stem.lower().replace(' ', '_').replace('-', '_')
        kind = aid.split('_')[0]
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
        rgba = np.array(im.convert('RGBA'))
        if rgba[..., 3].min() < 250:
            rgb, alpha = rgba[..., :3], rgba[..., 3]  # real transparency already
            mode = 'alpha'
        else:
            rgb = rgba[..., :3]
            c = corners(rgb).astype(int)
            if ((np.minimum(c[:, 0], c[:, 2]) - c[:, 1]) > 120).mean() > 0.8:
                rgb, alpha = key_magenta(rgb); mode = 'magenta'
            else:
                if (c.min(axis=1) < 200).mean() > 0.3:
                    warn.append(f'{p.name}: background is neither magenta nor white (checkerboard?); check the cut-out')
                rgb, alpha = key_white(rgb); mode = 'white'
        ys, xs = np.nonzero(alpha > 8)
        if len(xs) == 0:
            warn.append(f'{p.name}: empty after keying'); continue
        pad = 4
        x0, x1 = max(0, xs.min() - pad), min(rgb.shape[1], xs.max() + pad + 1)
        y0, y1 = max(0, ys.min() - pad), min(rgb.shape[0], ys.max() + pad + 1)
        out_im = Image.fromarray(np.dstack([rgb, alpha])[y0:y1, x0:x1], 'RGBA')
        out = dst / f'{aid}.png'
        out_im.save(out, optimize=True)
        w, h = out_im.size
        anchor = anchors.get(aid, [w // 2, h])
        assets.append({'id': aid, 'file': str(out.relative_to('public')), 'w': w, 'h': h, 'anchor': anchor, 'kind': kind})
        print(f'{p.name:40s} → {out.name:32s} {w}x{h} key={mode}')
    (dst / 'manifest.json').write_text(json.dumps({'project': pid, 'assets': assets}, indent=2))
    for w_ in warn:
        print('WARN', w_)
    print(f'{len(assets)} assets → {dst}/manifest.json')


if __name__ == '__main__':
    main(sys.argv[1])
