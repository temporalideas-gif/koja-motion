#!/usr/bin/env python3
"""Placeholder 'Gemini package' for the demo project (simple ink shapes, NOT final art).
Exercises both keying paths: magenta and white backgrounds.  python3 scripts/make-demo-package.py"""
from pathlib import Path
from PIL import Image, ImageDraw

out = Path('projects/demo-ilustrasi/package'); out.mkdir(parents=True, exist_ok=True)
INK, MAG, WHITE = (21, 21, 21), (255, 0, 255), (255, 255, 255)

def canvas(w, h, bg):
    im = Image.new('RGB', (w, h), bg); return im, ImageDraw.Draw(im)

# background: paper, water, dock planks, grass (9:16)
im, d = canvas(1080, 1920, (250, 250, 247))
d.rectangle([0, 1080, 1080, 1920], fill=(214, 228, 230))
for i in range(6):
    y = 1130 + i * 60; d.arc([60 + i * 40, y, 360 + i * 40, y + 40], 200, 340, fill=(140, 170, 175), width=4)
d.polygon([(180, 1300), (1080, 1180), (1080, 1720), (60, 1800)], fill=(196, 160, 118), outline=INK)
for i in range(1, 6):
    d.line([(180 - i * 24, 1300 + i * 100), (1080, 1180 + i * 108)], fill=INK, width=3)
d.polygon([(760, 1720), (1080, 1600), (1080, 1920), (700, 1920)], fill=(143, 163, 90), outline=INK)
im.save(out / 'bg_dermaga.png')

# character placeholder (magenta key): head, glasses, hoodie body
im, d = canvas(520, 760, MAG)
d.rounded_rectangle([90, 300, 430, 740], 60, fill=(43, 51, 70), outline=INK, width=8)
d.ellipse([150, 60, 370, 300], fill=(231, 180, 143), outline=INK, width=8)
d.pieslice([140, 40, 380, 230], 180, 360, fill=INK)
for x in (200, 290):
    d.ellipse([x, 160, x + 60, 210], outline=INK, width=6)
d.arc([215, 215, 305, 265], 10, 170, fill=INK, width=7)
d.text((150, 480), 'KARAKTER\n(placeholder)', fill=(250, 250, 247))
im.save(out / 'char_bangkoja_duduk.png')
# talk frame: mouth open
d.ellipse([235, 225, 285, 275], fill=(120, 40, 40), outline=INK, width=6)
im.save(out / 'char_bangkoja_duduk_talk.png')

# props on white background (white key path)
im, d = canvas(420, 300, WHITE)
d.rounded_rectangle([20, 90, 400, 280], 24, fill=(60, 120, 130), outline=INK, width=8)
d.rounded_rectangle([40, 20, 380, 110], 20, fill=(235, 235, 230), outline=INK, width=8)
d.rectangle([180, 150, 240, 190], fill=(240, 104, 12), outline=INK, width=5)
im.save(out / 'prop_tacklebox.png')
im, d = canvas(140, 900, WHITE)
d.line([(70, 880), (70, 20)], fill=INK, width=10); d.line([(70, 880), (70, 300)], fill=(185, 143, 98), width=6)
d.ellipse([40, 640, 100, 700], fill=(120, 120, 120), outline=INK, width=6)
im.save(out / 'prop_joran.png')
im, d = canvas(220, 220, MAG)
for a in range(0, 360, 45):
    import math
    x, y = 110 + 90 * math.cos(math.radians(a)), 110 + 90 * math.sin(math.radians(a))
    d.line([(110 + 40 * math.cos(math.radians(a)), 110 + 40 * math.sin(math.radians(a))), (x, y)], fill=(240, 104, 12), width=10)
im.save(out / 'fx_kilau.png')
print('demo package →', out)
