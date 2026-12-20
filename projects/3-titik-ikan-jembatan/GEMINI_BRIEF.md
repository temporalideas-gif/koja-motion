# Brief Gemini: 3 Titik Ikan di Bawah Jembatan

Dipakai di chat Gemini KOJA yang sama. **Setiap pesan:** lampirkan gambar sampel gaya owner dan
`ref_bangkoja_sheet.png`. Kalau chatnya baru, kirim dulu prompt **0. Kunci gaya** dari
`docs/GEMINI_PROMPTS.md`.

Semua pose Bang Koja (casting, nunjuk, mikir, jempol + `_talk`) dan fx sudah ada di kit-koja. Yang
perlu dibuat hanya **6 aset** di bawah. Diagram arus, panah, kantong air tenang, garis bayangan, titik dan
checklist digambar di kode, jadi tidak perlu dibuat di Gemini.

Upload hasilnya ke **`projects/3-titik-ikan-jembatan/package/`**. Nama file harus persis seperti di bawah.

---

## 1. `bg_jembatan_siang.png`: latar 9:16, siang
```
Using the style reference: a low concrete fishing bridge over a calm river estuary, seen from slightly
above at a 3/4 angle, drawn as a small vignette island that fades softly into the plain warm-white paper
background, exactly like the ground patch in the reference. The bridge deck runs diagonally from the
left edge to the right edge with a simple railing and a few lamp posts (lamps off); below it, 3 or 4 round
concrete pilings stand in pale blue-green water with small ripples around them. Portrait 9:16. Keep the
TOP 35% and the BOTTOM 20% of the image empty white paper. The drawn scene sits in the middle, from about
40% to 78% of the height. No people, no animals, no boats, no text.
```

## 2. `bg_jembatan_malam.png`: latar 9:16, malam (komposisi sama)
```
Using the style reference and the previous bridge image: the SAME bridge, same angle, same framing and
same pilings, but at night. The deck lamps are on and throw a pool of warm yellow light on the water on
one side of the bridge; the light ends in a clear, sharp straight edge, and the water beyond it is deep
navy and dark. The vignette still fades softly into warm-white paper (do not paint the paper dark).
Portrait 9:16. Keep the TOP 35% and the BOTTOM 20% empty white paper. No people, no animals, no text.
```

## 3. `prop_tiang_jembatan.png`: satu tiang jembatan
```
Using the style reference: a single round concrete bridge piling standing in water, with a darker wet
band and a few barnacles near the waterline and a small ring of ripples around its base, drawn in the
same hand-inked gouache style, 3/4 view, MAGENTA BACKGROUND, whole object visible with margin, no hands,
no text. Portrait 3:4.
```

## 4. `prop_ikan_baramundi.png`: baramundi
```
Using the style reference: a single barramundi (Asian sea bass): silver-grey body, slightly greenish back,
large scales, concave head profile with a big jaw, bright amber eye, rounded tail fin, side view, swimming
pose, drawn in the same hand-inked gouache style, MAGENTA BACKGROUND, whole fish visible with margin, no
hands, no text. Square 1:1.
```

## 5. `prop_udang.png`: udang kecil
```
Using the style reference: a single small translucent sea shrimp, pale grey with a faint pink tint, long
antennae, side view, swimming, drawn in the same hand-inked gouache style, MAGENTA BACKGROUND, whole
shrimp visible with margin, no text. Square 1:1. (Avoid strong pink so it is not confused with the
magenta background.)
```

## 6. `prop_ikan_kecil.png`: kawanan ikan kecil
```
Using the style reference: a small loose school of 6 to 8 tiny silver bait fish (anchovy-like), all
swimming in the same direction, side view, drawn in the same hand-inked gouache style, MAGENTA BACKGROUND,
whole group visible with margin, no text. Landscape 4:3.
```

---

## Cek sebelum upload
- Kedua latar jembatan punya sudut, posisi tiang dan framing yang sama; hanya waktu (siang/malam) yang beda.
- Prop di atas magenta polos, tanpa kotak-kotak "transparan"; tidak ada magenta atau pink kuat di dalam gambar.
- Tidak ada tulisan, logo atau watermark.
- Nama file persis seperti di atas, diupload ke `projects/3-titik-ikan-jembatan/package/` (atau zip ke chat).
