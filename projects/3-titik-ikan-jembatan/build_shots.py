import json, sys
P = sys.argv[1]
proj = json.load(open(P))
TEAL, ORANGE, INK, PAPER, WATER, SHADE = '#005A5C', '#F0680C', '#151515', '#FAF6EC', '#BCD3D6', '#EFEDE6'
DUR = {'S01':165,'S02':195,'S03':360,'S04':210,'S05':360,'S06':255,'S07':270,'S08':330,'S09':240,'S10':180}

def lab(text, at, i=0, out=None):
    t = {"text": text, "role": "label", "at": at, "in": i}
    if out is not None: t["out"] = out
    return t
def arrow(d, i=None, out=None, draw=None, color=TEAL, w=7, flow=1.6, dash=(26, 16)):
    v = {"kind": "path", "d": d, "stroke": color, "width": w, "arrow": True, "dash": list(dash), "flow": flow}
    if i is not None: v["in"] = i
    if out is not None: v["out"] = out
    if draw: v["draw"] = list(draw)
    return v
def mirror(d):
    import re
    out, toks = [], re.findall(r'[A-Za-z]|-?\d+(?:\.\d+)?', d)
    k = 0
    for t in toks:
        if t.isalpha(): out.append(t); continue
        out.append(str(int(1080 - float(t))) if k % 2 == 0 else t); k += 1
    return ' '.join(out)

# --- close-up diagram (one piling, current left -> right) ---
PILLAR = {"asset": "prop_tiang_jembatan", "at": [540, 1230], "scale": 0.72}
WATER_V = {"kind": "ellipse", "c": [540, 1200], "r": [530, 260], "fill": WATER, "opacity": 0.55}
LANES = ["M40 1000 C 400 990 700 990 1040 1000",            # far lane (behind the piling)
         "M40 1180 C 150 1180 220 1176 280 1170",            # incoming toward the piling face
         "M280 1170 C 330 1090 760 1070 1040 1090",          # split: behind the piling
         "M280 1170 C 330 1290 760 1300 1040 1280",          # split: in front of the piling
         "M40 1390 C 400 1400 700 1400 1040 1390"]           # near lane
def lanes(rev=False, i=None, out=None, draw=None):
    vs = []
    for k, d in enumerate(LANES):
        dd = mirror(d) if rev else d
        v = {"kind": "path", "d": dd, "stroke": TEAL, "width": 7, "dash": [26, 16], "flow": 1.6, "arrow": k != 1}
        if i is not None: v["in"] = i
        if out is not None: v["out"] = out
        if draw: v["draw"] = [draw[k][0], draw[k][1]] if isinstance(draw[0], (list, tuple)) else list(draw)
        vs.append(v)
    return vs
def pocket(rev=False, i=None, out=None, seam=None):
    c = [190, 1185] if rev else [890, 1185]
    v = {"kind": "ellipse", "c": c, "r": [125, 55], "fill": TEAL, "opacity": 0.18}
    o = {"kind": "ellipse", "c": c, "r": [125, 55], "stroke": seam or TEAL, "width": 5, "dash": [14, 10], "opacity": 0.9}
    for x in (v, o):
        if i is not None: x["in"] = i
        if out is not None: x["out"] = out
    return [v, o]
FISH_R = [890, 1235]; FISH_L = [190, 1235]
def fish(at, flip=False, anim=None, moves=None, scale=0.26):
    l = {"asset": "prop_ikan_baramundi", "at": at, "scale": scale, "flip": flip, "anim": anim or ["sway"]}
    if moves: l["moves"] = moves
    return l

# --- wide day shot ---
WIDE_CURRENT = ["M600 1170 C 610 1250 630 1340 650 1430", "M830 1120 C 845 1200 865 1290 885 1370", "M330 1300 C 340 1350 355 1400 370 1450"]
SPOTS = [(470, 1368, "1"), (720, 1262, "2"), (330, 1185, "3")]
def spots(t0, gap):
    vs, ts = [], []
    for k, (x, y, n) in enumerate(SPOTS):
        vs.append({"kind": "ellipse", "c": [x, y], "r": [36, 36], "fill": PAPER, "stroke": ORANGE, "width": 6, "in": t0 + k * gap, "front": True})
        ts.append(lab(n, [x - 11, y - 30], t0 + k * gap))
    return vs, ts

LIGHT_EDGE = "M920 1085 L 380 1365"

shots = {}
# S01 hook
shots['S01'] = {"bg": "bg_jembatan_siang", "camera": {"from": [1, 540, 960], "to": [1.03, 540, 990]},
  "layers": [{"asset": "char_bangkoja_casting", "at": [190, 1480], "scale": 0.4, "anim": ["in:rise@0", "breathe"], "talk": True},
             {"asset": "fx_seru", "at": [640, 1180], "scale": 0.16, "anim": ["in:pop@70", "wiggle"]}],
  "vectors": [{"kind": "path", "d": "M130 1090 Q 400 820 560 1245", "stroke": ORANGE, "width": 5, "dash": [12, 10], "draw": [18, 30], "front": True},
              {"kind": "path", "d": "M538 1222 L 582 1266 M582 1222 L 538 1266", "stroke": ORANGE, "width": 9, "draw": [52, 12], "front": True}],
  "texts": [{"text": "3 Titik Ikan di Bawah *Jembatan*", "role": "title", "in": 0}]}
# S02 three spots
v2, t2 = spots(45, 30)
shots['S02'] = {"bg": "bg_jembatan_siang",
  "layers": [{"asset": "char_bangkoja_nunjuk", "at": [170, 1500], "scale": 0.42, "anim": ["in:rise@0", "breathe"], "talk": True}],
  "vectors": [arrow(d, draw=(110 + 8 * k, 30)) for k, d in enumerate(WIDE_CURRENT)] + v2,
  "texts": [lab("3 titik, pindah *ikut arus*", [84, 440], 0)] + t2}
# S03 behind the piling
shots['S03'] = {"layers": [PILLAR,
    {"asset": "prop_ikan_kecil", "at": [20, 1205], "scale": 0.12, "anim": ["in:fade@250", "bob", "out:fade@338"], "moves": [{"to": [300, 1255], "at": 255, "len": 30}, {"to": [760, 1320], "at": 285, "len": 40}, {"to": [1100, 1310], "at": 325, "len": 30}]},
    fish(FISH_R, anim=["in:fade@205", "sway"], moves=[{"to": [850, 1262], "at": 318, "len": 10}, {"to": FISH_R, "at": 332, "len": 20}])],
  "vectors": [WATER_V] + lanes(draw=[(0, 30), (25, 25), (55, 40), (55, 40), (5, 30)]) + pocket(i=135),
  "texts": [lab("1. Belakang *tiang*", [84, 440], 0), lab("arus", [84, 925], 15), lab("air tenang", [720, 1062], 150)]}
# S04 cast up-current, drift into the seam
shots['S04'] = {"layers": [PILLAR, fish(FISH_R, moves=[{"to": [835, 1262], "at": 160, "len": 10}, {"to": FISH_R, "at": 178, "len": 22}])],
  "vectors": [WATER_V] + lanes() + pocket(seam=ORANGE) + [
     {"kind": "path", "d": "M-60 650 Q 60 700 150 1160", "stroke": ORANGE, "width": 5, "dash": [12, 10], "draw": [10, 25], "out": 150, "front": True},
     {"kind": "dot", "c": [150, 1168], "r": [13, 13], "fill": ORANGE, "stroke": INK, "width": 3, "in": 32, "out": 162, "front": True,
      "moves": [{"to": [280, 1180], "at": 45, "len": 25}, {"to": [600, 1295], "at": 70, "len": 45}, {"to": [800, 1240], "at": 115, "len": 40}]}],
  "texts": [lab("Lempar ke *hulu arus*", [84, 440], 0), lab("arus", [84, 925], 0), lab("air tenang", [720, 1062], 0)]}
# S05 shadow line at night
shots['S05'] = {"bg": "bg_jembatan_malam",
  "layers": [{"asset": "prop_udang", "at": [690, 1300], "scale": 0.14, "anim": ["in:pop@255", "float"]},
             {"asset": "prop_ikan_kecil", "at": [790, 1245], "scale": 0.14, "anim": ["in:pop@275", "bob"]},
             {"asset": "fx_kilau", "at": [600, 1270], "scale": 0.12, "anim": ["in:pop@175", "out:fade@230"]}],
  "vectors": [{"kind": "path", "d": LIGHT_EDGE, "stroke": PAPER, "width": 7, "dash": [22, 14], "draw": [95, 40], "front": True}],
  "texts": [lab("2. Garis *bayangan*", [84, 440], 0), lab("gelap", [720, 1080], 175), lab("terang", [560, 1328], 195)]}
# S06 predator waits in the dark, drift across the line
shots['S06'] = {"bg": "bg_jembatan_malam",
  "layers": [{"asset": "prop_udang", "at": [690, 1300], "scale": 0.14, "anim": ["float"]},
             {"asset": "prop_ikan_kecil", "at": [790, 1245], "scale": 0.14, "anim": ["bob"]},
             fish([610, 1185], flip=True, scale=0.22, anim=["in:fade@0", "sway"], moves=[{"to": [650, 1212], "at": 175, "len": 10}, {"to": [610, 1185], "at": 195, "len": 25}]),
             {"asset": "fx_cipratan", "at": [690, 1225], "scale": 0.16, "anim": ["in:pop@180", "out:fade@215"]}],
  "vectors": [{"kind": "path", "d": LIGHT_EDGE, "stroke": PAPER, "width": 7, "dash": [22, 14], "front": True},
              {"kind": "path", "d": "M780 1335 C 740 1300 700 1250 660 1222", "stroke": ORANGE, "width": 5, "dash": [10, 10], "draw": [95, 60], "arrow": True, "out": 175, "front": True},
              {"kind": "dot", "c": [780, 1335], "r": [12, 12], "fill": ORANGE, "stroke": INK, "width": 3, "in": 90, "out": 178, "front": True,
               "moves": [{"to": [665, 1225], "at": 100, "len": 75}]}],
  "texts": [lab("Hanyutkan *lewati garis*", [84, 440], 0), lab("gelap", [720, 1080], 0), lab("terang", [560, 1328], 0)]}
# S07 tide turns: pocket swaps sides
shots['S07'] = {"layers": [PILLAR,
    fish(FISH_R, anim=["sway", "out:fade@168"], moves=[{"to": FISH_L, "at": 105, "len": 60}]),
    fish(FISH_L, flip=True, anim=["in:fade@160", "sway"])],
  "vectors": [WATER_V] + lanes(out=50) + lanes(rev=True, i=70) + pocket(out=55) + pocket(rev=True, i=90),
  "texts": [lab("3. Arus *berbalik*", [84, 440], 0), lab("arus", [84, 925], 0, out=50), lab("arus", [700, 925], 70),
            lab("air tenang", [720, 1062], 0, out=55), lab("air tenang", [84, 1062], 95)]}
# S08 slack water: fish spread, current resumes: stack up again
shots['S08'] = {"layers": [PILLAR,
    {"asset": "char_bangkoja_mikir", "at": [920, 960], "scale": 0.4, "anim": ["in:rise@215", "breathe"], "talk": True},
    fish(FISH_L, flip=True, moves=[{"to": [430, 1410], "at": 35, "len": 50}, {"to": FISH_L, "at": 165, "len": 50}]),
    fish([880, 1410], scale=0.2, anim=["in:fade@45", "sway", "out:fade@212"], moves=[{"to": [250, 1205], "at": 165, "len": 50}]),
    fish([250, 1040], flip=True, scale=0.2, anim=["in:fade@55", "sway", "out:fade@212"], moves=[{"to": [170, 1215], "at": 165, "len": 50}])],
  "vectors": [WATER_V] + lanes(rev=True, out=20) + lanes(rev=True, i=150) + pocket(rev=True, out=20) + pocket(rev=True, i=175),
  "texts": [lab("Air mati: ikan *menyebar*", [84, 440], 0), lab("arus", [700, 925], 0, out=20), lab("arus", [700, 925], 150),
            lab("air tenang", [84, 1062], 0, out=20), lab("Cek jadwal *pasang surut*", [84, 520], 225)]}
# S09 checklist
items = [("Belakang tiang", 45), ("Garis bayangan", 100), ("Arus berbalik: *pindah sisi*", 150)]
card = "M110 660 H 914 Q 940 660 940 686 V 1034 Q 940 1060 914 1060 H 110 Q 84 1060 84 1034 V 686 Q 84 660 110 660 Z"
v9 = [{"kind": "path", "d": card, "fill": SHADE, "stroke": INK, "width": 5}]
t9 = [lab("Di jembatan, ingat:", [84, 440], 0)]
for k, (txt, t0) in enumerate(items):
    y = 712 + k * 120
    v9.append({"kind": "path", "d": f"M120 {y} h 52 v 52 h -52 Z", "stroke": INK, "width": 5, "fill": PAPER})
    v9.append({"kind": "path", "d": f"M128 {y + 26} L 143 {y + 44} L 178 {y - 6}", "stroke": ORANGE, "width": 9, "draw": [t0, 10]})
    t9.append(lab(txt, [200, y - 2], t0))
shots['S09'] = {"layers": [{"asset": "char_bangkoja_jempol", "at": [540, 1640], "scale": 0.45, "anim": ["in:rise@165", "breathe"], "talk": True}], "vectors": v9, "texts": t9}
# S10 CTA
v10, t10 = spots(10, 8)
shots['S10'] = {"bg": "bg_jembatan_siang",
  "layers": [{"asset": "char_bangkoja_nunjuk", "at": [170, 1500], "scale": 0.42, "anim": ["breathe"], "talk": True},
             {"asset": "fx_hati", "at": [330, 1020], "scale": 0.14, "anim": ["in:pop@60", "bob"]}],
  "vectors": [arrow(d) for d in WIDE_CURRENT] + v10,
  "texts": [lab("Kirim ke *teman mancingmu*", [84, 440], 0)] + t10}

t = 0
for s in proj['scenes']:
    n = DUR[s['id']]
    s['src'] = [t, t + n - 1]; t += n
    s['maxStretch'] = 1.25
    s['shot'] = shots[s['id']]
proj['version'] = 'draft-2'
json.dump(proj, open(P, 'w'), ensure_ascii=False, indent=2)
print('frames', t)
