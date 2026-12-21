# Brief Gemini: Udah Zonk, Kok Besok Mancing Lagi?

Dipakai di chat Gemini KOJA yang sama. **Setiap pesan:** lampirkan gambar sampel gaya owner dan
`ref_bangkoja_sheet.png`. Kalau chatnya baru, kirim dulu prompt **0. Kunci gaya** dari
`docs/GEMINI_PROMPTS.md`.

Sudah ada di kit-koja (tidak perlu dibuat): semua latar (kolam, dermaga, pantai, perahu, batu pemecah
ombak), pose duduk, casting, strike, menggulung, nunjuk, mikir, jempol, berdiri_joran (+ `_talk`),
cooler, tas, ikan kakap, dan semua fx. Matahari senja, label nomor dan teks digambar di kode.

Yang perlu dibuat hanya **7 aset** (4 pose + twin `_talk`, 3 properti). Upload ke
**`projects/kenapa-mancing-bikin-ketagihan/package/`**. Nama file harus persis seperti di bawah.

---

## Pose (setelah tiap pose jadi, langsung buat twin `_talk`)

Twin `_talk`: kirim tepat setelah gambar pose jadi:
```
Edit the previous image: change ONLY the mouth to open as if speaking mid-sentence. Keep everything else
pixel-identical: same pose, size, position, framing, colours and magenta background.
```

### 1. `char_bangkoja_kesal.png` + `char_bangkoja_kesal_talk.png` (S01: zonk, emosi)
```
Using the attached character sheet and style reference: Bang Koja, full body, sitting cross-legged,
annoyed and frustrated but still funny: both gloved hands ruffling his messy hair, cheeks puffed, eyebrows
pulled down, glasses slightly crooked, a spinning rod lying across his lap. 3/4 view. MAGENTA BACKGROUND.
Whole body visible with margin, feet visible, portrait 3:4, high resolution. No props except the ones
mentioned. No text.
```

### 2. `char_bangkoja_santai.png` + `char_bangkoja_santai_talk.png` (S06: pikiran istirahat)
```
Using the attached character sheet and style reference: Bang Koja, full body, sitting relaxed on the
ground with legs stretched out, leaning back on both hands, eyes closed, calm content smile, face slightly
tilted up as if enjoying the breeze, hoodie drawstrings blowing a little. 3/4 view. MAGENTA BACKGROUND.
Whole body visible with margin, feet visible, portrait 3:4, high resolution. No props. No text.
```

### 3. `char_bangkoja_cerita.png` + `char_bangkoja_cerita_talk.png` (S05: ikan lepas jadi cerita)
```
Using the attached character sheet and style reference: Bang Koja, full body, standing, telling a fishing
story: both arms stretched wide to the sides, gloved palms facing each other as if showing how big the fish
was, eyebrows raised, excited exaggerated grin. Front view. MAGENTA BACKGROUND. Whole body visible with
margin, both hands fully visible, feet visible, portrait 3:4, high resolution. No props. No text.
```

### 4. `char_bangkoja_pulang_mancing.png` + `char_bangkoja_pulang_mancing_talk.png` (S01, S08: berangkat / pulang)
```
Using the attached character sheet and style reference: Bang Koja, full body, walking to the viewer's
right in mid-stride, a spinning rod resting on his right shoulder and a small white-and-blue cooler box
hanging from his left hand by its strap, cheerful relaxed smile, head turned slightly toward the viewer.
Side 3/4 view. MAGENTA BACKGROUND. Whole body visible with margin, feet visible, portrait 3:4, high
resolution. No props except the ones mentioned. No text.
```

## Properti

### 5. `prop_pelampung.png` (S04: pelampung ngedut)
```
Using the style reference: a single classic fishing float (bobber) standing upright in the water: a slim
balsa body, orange-red top half, white bottom half, a thin black antenna tip, a small ring of ripples
around it at the waterline, drawn in the same hand-inked gouache style, side view, MAGENTA BACKGROUND,
whole object visible with margin, no hands, no text or brand names. Portrait 3:4.
```

### 6. `prop_hp.png` (S06: HP masuk tas)
```
Using the style reference: a single generic smartphone seen from the front at a slight angle, black body,
the screen showing a few blank grey notification bubbles with a small red dot (no letters, no icons of
real apps), drawn in the same hand-inked gouache style, MAGENTA BACKGROUND, whole object visible with
margin, no hands, no text, no logos or brand names. Portrait 3:4.
```

### 7. `prop_cooler_kosong.png` (S01, S03: zonk)
```
Using the style reference: the same small white-and-blue cooler box as the KOJA kit, lid wide open, seen
from slightly above so the inside is visible and completely EMPTY (just a little water and ice at the
bottom), drawn in the same hand-inked gouache style, 3/4 view, MAGENTA BACKGROUND, whole object visible
with margin, no hands, no text or brand names. Square 1:1.
```
(Lampirkan juga `prop_cooler.png` dari kit supaya bentuk dan warnanya sama.)

---

## Cek sebelum upload
- Wajah, kacamata, hoodie dan sarung tangan sama dengan sheet di semua pose; twin `_talk` hanya beda mulut.
- Latar magenta polos (bukan kotak-kotak "transparan"); tidak ada magenta atau pink kuat di dalam gambar
  (pelampung: oranye-merah, bukan pink).
- Tidak ada tulisan, logo, merek HP atau watermark.
- Total 11 file: 8 pose (4 + 4 `_talk`) + 3 properti. Nama persis seperti di atas, upload ke
  `projects/kenapa-mancing-bikin-ketagihan/package/` (atau zip ke chat).
