"""Fill scenes[].shot (and scene lengths) for kenapa-mancing-bikin-ketagihan.

    python3 projects/kenapa-mancing-bikin-ketagihan/build_shots.py

Scene lengths are sized for the ACC narration (~14.5 chars/s Edge Ardi + breathing room); the solver
still stretches/pauses to the measured narration. Sizes are given as on-screen heights in px and
converted to scale from the asset manifests (kit + project).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
P = ROOT / 'projects/kenapa-mancing-bikin-ketagihan/project.json'
proj = json.loads(P.read_text())
H = {}
for m in ('kit-koja', 'kenapa-mancing-bikin-ketagihan'):
    for a in json.loads((ROOT / f'public/illustrated/{m}/manifest.json').read_text())['assets']:
        H[a['id']] = a['h']

SUN, WATER = '#F4B860', '#BCD3D6'
CHAR_H = 560
GROUND = 1190
DOCK = 1075  # standing on the deck of bg_dermaga

DUR = {'S01': 315, 'S02': 110, 'S03': 430, 'S04': 290, 'S05': 305, 'S06': 250, 'S07': 220, 'S08': 165, 'END': 90}


def L(asset, at, h, anim=(), talk=False, moves=None, flip=False):
    l = {'asset': asset, 'at': list(at), 'scale': round(h / H[asset], 3), 'anim': list(anim)}
    if talk: l['talk'] = True
    if moves: l['moves'] = moves
    if flip: l['flip'] = True
    return l


def mv(to, at, ln):
    return {'to': list(to), 'at': at, 'len': ln}


def char(asset, x, anim=('breathe',), talk=True, h=CHAR_H, y=GROUND, **kw):
    return L(asset, (x, y), h, anim, talk, **kw)


def title(text, i=0, out=None):
    t = {'text': text, 'role': 'title', 'in': i}
    if out is not None: t['out'] = out
    return t


def cap(text, i, out=None):
    t = {'text': text, 'role': 'caption', 'in': i}
    if out is not None: t['out'] = out
    return t


def sun(c, r=62, i=None, moves=None):
    v = {'kind': 'ellipse', 'c': list(c), 'r': [r, r], 'fill': SUN, 'opacity': 0.85}
    if i is not None: v['in'] = i
    if moves: v['moves'] = moves
    return v


SHOTS = {
    # Hook: sun crosses the sky, empty cooler, frustration, then the next morning he is off again.
    'S01': {
        'bg': 'bg_kolam_pemancingan',
        'camera': {'from': [1, 540, 980], 'to': [1.04, 540, 1000]},
        'vectors': [sun((170, 760), moves=[mv((540, 700), 0, 90), mv((900, 790), 90, 100)])],
        'layers': [
            char('char_bangkoja_duduk', 430, anim=('breathe', 'out:fade@118'), talk=False),
            L('prop_cooler_kosong', (760, 1215), 210, ('in:drop@70', 'out:fade@205')),
            char('char_bangkoja_kesal', 430, anim=('in:pop@118', 'out:fade@205')),
            L('fx_keringat', (620, 760), 110, ('in:pop@130', 'out:fade@205', 'wiggle')),
            char('char_bangkoja_pulang_mancing', 330, anim=('in:slideL@212',), h=600,
                 moves=[mv((470, GROUND), 212, 60)]),
            L('fx_seru', (700, 760), 130, ('in:pop@262', 'wiggle')),
        ],
        'texts': [title('Udah *ZONK*, kok besok mancing lagi?', 0),
                  cap('Seharian, *nggak dapat* ikan', 30, 200), cap('Besoknya? *Berangkat lagi*', 214)],
    },
    'S02': {
        'bg': 'bg_kolam_pemancingan',
        'camera': {'from': [1.04, 540, 1000], 'to': [1.06, 540, 1000]},
        'layers': [char('char_bangkoja_nunjuk', 400, anim=('in:rise@0', 'breathe')),
                   L('fx_seru', (660, 760), 130, ('in:pop@18', 'wiggle'))],
        'texts': [title('Penjelasan *psikologinya*', 0)],
    },
    # 1. Unpredictable result: cast -> zonk -> strike -> "random reward" / "sure thing gets boring".
    'S03': {
        'bg': 'bg_dermaga',
        'camera': {'from': [1, 540, 980], 'to': [1.05, 560, 1000]},
        'layers': [
            char('char_bangkoja_casting', 560, anim=('in:rise@0', 'breathe', 'out:fade@122'), h=460, y=DOCK),
            L('prop_cooler_kosong', (830, 1060), 180, ('in:drop@84', 'out:fade@122')),
            char('char_bangkoja_strike', 580, anim=('in:pop@124', 'breathe'), h=460, y=DOCK),
            L('fx_cipratan', (190, 1150), 190, ('in:pop@130', 'out:fade@260')),
            L('fx_kilau', (860, 860), 110, ('in:pop@170', 'float')),
        ],
        'texts': [title('1. Hasilnya nggak bisa *ditebak*', 0),
                  cap('Kadang *ZONK*…', 84, 122), cap('…kadang *strike!*', 126, 160),
                  cap('Hadiah *acak* paling bikin nagih', 166, 305), cap('Pasti dapat? Malah *cepat bosan*', 312)],
    },
    # 2. Anticipation: close-up float twitches twice, heart rate, hoping already feels good.
    'S04': {
        'bg': 'bg_kolam_pemancingan',
        'camera': {'from': [1, 540, 980], 'to': [1.04, 540, 990]},
        'vectors': [{'kind': 'ellipse', 'c': [770, 900], 'r': [165, 165], 'fill': WATER, 'stroke': '#151515', 'width': 6, 'in': 8, 'front': False},
                    {'kind': 'path', 'd': 'M640 1030 L 560 1110', 'stroke': '#151515', 'width': 5, 'in': 8}],
        'layers': [
            char('char_bangkoja_duduk', 330, anim=('in:rise@0', 'breathe', 'out:fade@196')),
            L('prop_pelampung', (770, 1010), 250, ('in:pop@10', 'bob'),
              moves=[mv((770, 1040), 104, 4), mv((770, 1010), 110, 6), mv((770, 1045), 122, 4), mv((770, 1010), 128, 8)]),
            L('fx_seru', (520, 760), 120, ('in:pop@112', 'out:fade@196', 'wiggle')),
            char('char_bangkoja_jempol', 330, anim=('in:pop@198', 'breathe')),
            L('fx_hati', (520, 780), 110, ('in:pop@206', 'float')),
        ],
        'texts': [title('2. Nunggunya aja udah bikin *senang*', 0),
                  cap('Pelampung *ngedut*, jantung deg-degan', 100, 192), cap('Berharap aja udah *enak*', 200)],
    },
    # 3. Near miss: reeling, the fish jumps off, then the "it was this big" story.
    'S05': {
        'bg': 'bg_perahu',
        'camera': {'from': [1, 540, 980], 'to': [1.04, 540, 990]},
        'layers': [
            char('char_bangkoja_menggulung', 380, anim=('in:rise@0', 'breathe', 'out:fade@150')),
            L('prop_ikan_kakap', (790, 1080), 150, ('in:pop@60', 'out:fade@132', 'wiggle'),
              moves=[mv((800, 960), 96, 14), mv((860, 1110), 112, 18)]),
            L('fx_cipratan', (860, 1130), 190, ('in:pop@118', 'out:fade@200')),
            char('char_bangkoja_cerita', 470, anim=('in:pop@152', 'breathe')),
            L('fx_keringat', (680, 720), 100, ('in:pop@170', 'wiggle')),
        ],
        'texts': [title('3. Nyaris dapat bikin makin *penasaran*', 0),
                  cap('Umpan dicolek, ikan *lepas*', 56, 150), cap('Bukan kalah: *tinggal dikit lagi*', 156)],
    },
    # 4. Rest for the mind: phone drops into the bag, eyes closed by the sea, wind.
    'S06': {
        'bg': 'bg_pantai',
        'camera': {'from': [1, 540, 970], 'to': [1.06, 520, 990]},
        'vectors': [sun((830, 800), 70, i=0),
                    *[{'kind': 'path', 'd': d, 'stroke': '#151515', 'width': 5, 'opacity': 0.55, 'draw': [96 + 10 * k, 26], 'front': True}
                      for k, d in enumerate(['M90 820 C 160 790 220 850 300 815', 'M60 900 C 140 870 200 930 290 895', 'M120 980 C 180 955 230 1000 300 975'])]],
        'layers': [
            L('prop_tas', (790, 1215), 220, ('in:rise@6',)),
            L('prop_hp', (790, 820), 230, ('in:pop@14', 'out:fade@86'), moves=[mv((790, 1110), 60, 22)]),
            char('char_bangkoja_santai', 380, anim=('in:rise@0', 'breathe'), h=470),
        ],
        'texts': [title('4. Pikiran dapat *istirahat*', 0),
                  cap('HP masuk *tas*', 40, 120), cap('Cuma air sama *angin*', 124)],
    },
    'S07': {
        'bg': 'bg_batu_pemecah_ombak',
        'camera': {'from': [1, 540, 980], 'to': [1.05, 540, 990]},
        'vectors': [sun((830, 780), 70, i=0)],
        'layers': [char('char_bangkoja_berdiri_joran', 470, anim=('in:rise@0', 'breathe', 'sway'), h=600),
                   L('fx_kilau', (720, 760), 120, ('in:pop@120', 'float'))],
        'texts': [title('ZONK = alasan buat *balik lagi*', 0),
                  cap('Bukan alasan *berhenti*', 20, 110), cap('Besok *balik lagi*', 116)],
    },
    'S08': {
        'bg': 'bg_dermaga',
        'camera': {'from': [1, 540, 980], 'to': [1.03, 540, 990]},
        'vectors': [sun((820, 840), 66, i=0, moves=[mv((820, 900), 0, 160)])],
        'layers': [char('char_bangkoja_pulang_mancing', 380, anim=('in:rise@0',), h=470, y=DOCK,
                        moves=[mv((1300, DOCK), 96, 66)]),
                   L('fx_hati', (300, 800), 100, ('in:pop@40', 'float'))],
        'texts': [title('Atur waktu, di rumah ada yang *nunggu*', 0)],
    },
    'END': {
        'layers': [char('char_bangkoja_jempol', 540, anim=('in:pop@0', 'breathe'), talk=False, y=1240),
                   L('fx_kilau', (760, 760), 120, ('in:pop@10', 'float'))],
        'texts': [title('Follow *KOJA* buat cerita mancing lainnya', 0)],
    },
}

f = 0
for s in proj['scenes']:
    n = DUR[s['id']]
    s['src'] = [f, f + n - 1]
    s['shot'] = SHOTS[s['id']]
    f += n
P.write_text(json.dumps(proj, ensure_ascii=False, indent=1) + '\n')
print(f'{len(proj["scenes"])} scenes, {f} frames ({f / 30:.1f} s)')
