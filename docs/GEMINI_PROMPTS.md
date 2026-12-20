# Prompt Gemini — aset dasar KOJA Ilustrasi

Cara pakai: buka **satu chat Gemini khusus KOJA** (supaya karakter konsisten), lampirkan **gambar sampel
owner** (ilustrasi “Pulang kerja kamu free ngga?”) di setiap pesan, lalu kirim prompt di bawah ini satu per
satu. Prompt ditulis dalam bahasa Inggris karena model gambar lebih patuh pada bahasa Inggris. Simpan hasil
dengan nama file seperti yang disebut di bawah (`docs/ASSET_PACKAGE.md`).

Urutan: **0 → 1 (setujui dulu) → 2 → 3 → 4 → 5**. Aset 2–5 selalu dibuat dengan lampiran sampel + sheet
karakter yang sudah disetujui dari langkah 1.

---

## 0. Kunci gaya (kirim sekali di awal chat)
```
You are the illustrator for KOJA Fishing, an Indonesian fishing brand. Study the attached image closely:
it is the approved style and the approved main character. For every image I ask for in this chat:

STYLE: hand-inked editorial cartoon on clean paper. Confident black ink outlines with slightly uneven,
natural line weight (thicker outer contour, thinner inner lines). Soft flat colours with light gouache /
watercolour shading and small highlights, like the reference. Muted natural palette (navy, warm skin, wood
brown, grass green, pale water blue, silver fish), small accents of teal #005A5C and orange #F0680C.
Friendly, warm, slightly humorous. Not 3D, not anime, not vector-flat, no photorealism.

CHARACTER "Bang Koja" (keep identical in every image): young Indonesian man, short messy black hair, round
thin-rim glasses, big friendly smile with visible teeth, navy/black hoodie with white drawstrings, dark
trousers, black fishing gloves, dark sneakers. Same face, proportions, glasses and outfit as the reference.

TECHNICAL: one subject per image unless I say otherwise; the whole subject visible with margin, not
cropped; NO text, letters, numbers, logos, signatures or watermarks anywhere; no drop shadow on the
background. When I say "MAGENTA BACKGROUND", fill the entire background with flat pure magenta #FF00FF
(no gradient, no texture, no shadow) and do not use magenta or pink inside the drawing.

Reply "OK" and wait for my requests.
```

## 1. Sheet karakter (referensi, disetujui owner dulu)
```
Character turnaround sheet of Bang Koja on a plain white background: full body, standing, front view,
3/4 view, side view and back view, evenly spaced in one row, same scale, neutral relaxed pose, arms slightly
away from the body. Below them, six head close-ups with expressions: big laugh, talking, surprised,
thinking, proud/confident, tired. Keep everything identical to the reference character. No text.
Landscape 16:9.
```
Simpan: `ref_bangkoja_sheet.png` (dipakai sebagai lampiran di semua prompt berikutnya — tidak dianimasikan).

## 2. Pose karakter (satu pose per gambar, MAGENTA BACKGROUND)
Template:
```
Using the attached character sheet and style reference: Bang Koja, full body, <POSE>.
<VIEW> view. MAGENTA BACKGROUND. Whole body visible with margin, feet visible, portrait 3:4,
high resolution. No props except the ones mentioned. No text.
```
Isi `<POSE>` (dan simpan dengan nama di kanan):
| POSE | Nama file |
|---|---|
| standing relaxed, smiling, holding a spinning rod upright in his right hand | `char_bangkoja_berdiri_joran.png` |
| sitting cross-legged, smiling broadly, holding a big silver fish with both gloved hands | `char_bangkoja_duduk_ikan.png` |
| sitting cross-legged, both hands on knees, relaxed smile | `char_bangkoja_duduk.png` |
| casting: rod swung back over the right shoulder, body leaning forward, focused face | `char_bangkoja_casting.png` |
| reeling: rod held in front at 45°, left hand turning the reel handle, concentrated | `char_bangkoja_menggulung.png` |
| strike: rod bent strongly, leaning back, excited open-mouth face | `char_bangkoja_strike.png` |
| pointing to his left (viewer's right) with index finger, talking face | `char_bangkoja_nunjuk.png` |
| thumbs up with right hand, proud wink | `char_bangkoja_jempol.png` |
| thinking: chin resting on gloved hand, eyes up | `char_bangkoja_mikir.png` |
| tired office worker look: hoodie over shoulders, backpack, slouching but smiling | `char_bangkoja_pulang_kerja.png` |

**Twin “talk”** (untuk setiap pose yang bicara) — kirim tepat setelah gambar pose jadi:
```
Edit the previous image: change ONLY the mouth to open as if speaking mid-sentence. Keep everything else
pixel-identical: same pose, size, position, framing, colours and magenta background.
```
Simpan: `<nama pose>_talk.png`.

## 3. Properti (MAGENTA BACKGROUND, satu objek per gambar)
```
Using the style reference: a single <OBJECT>, drawn in the same hand-inked gouache style, 3/4 view,
MAGENTA BACKGROUND, whole object visible with margin, no hands, no text or brand names. Square 1:1.
```
| OBJECT | Nama file |
|---|---|
| spinning fishing rod with reel, full length, diagonal | `prop_joran.png` |
| spinning reel close-up | `prop_reel.png` |
| open tackle box with lures and small compartments, teal lid | `prop_tacklebox.png` |
| beige bucket hat | `prop_topi.png` |
| black insulated water bottle | `prop_botol.png` |
| black backpack | `prop_tas.png` |
| small minnow lure with treble hooks | `prop_umpan_lure.png` |
| silver giant trevally fish, side view, lying flat | `prop_ikan_kuwe.png` |
| red snapper fish, side view | `prop_ikan_kakap.png` |
| lead sinker with swivel | `prop_timah.png` |
| fishing hook with line knot | `prop_kail.png` |
| small cooler box, white with blue | `prop_cooler.png` |

## 4. Latar (vignette 9:16, latar putih kertas)
```
Using the style reference: a <PLACE> drawn as a small vignette island that fades softly into the plain
warm-white paper background, exactly like the ground patch in the reference (wooden boards, grass tufts,
water edge). Portrait 9:16. Keep the TOP 35% and the BOTTOM 20% of the image empty white paper. The drawn
ground sits in the middle, from about 40% to 78% of the height, wide enough for a seated character in
the centre. No people, no animals, no text.
```
| PLACE | Nama file |
|---|---|
| wooden fishing dock by calm water with grass at the edge | `bg_dermaga.png` |
| sandy beach shore with small waves and a few rocks | `bg_pantai.png` |
| rocky breakwater by the sea | `bg_batu_pemecah_ombak.png` |
| small wooden boat on calm water | `bg_perahu.png` |
| fishing pond edge with a small hut | `bg_kolam_pemancingan.png` |
| office desk corner with a laptop and a chair (the “before work ends” scene) | `bg_kantor.png` |

## 5. Efek (MAGENTA BACKGROUND)
```
Using the style reference: hand-drawn cartoon effect: <FX>, black ink with orange #F0680C or white fill,
MAGENTA BACKGROUND, centred, no text. Square 1:1.
```
| FX | Nama file |
|---|---|
| small sparkle burst (5–8 short strokes) | `fx_kilau.png` |
| exclamation mark symbol (shape only) | `fx_seru.png` |
| sweat drop | `fx_keringat.png` |
| water splash | `fx_cipratan.png` |
| motion speed lines | `fx_gerak.png` |
| small heart | `fx_hati.png` |

---

## Cek sebelum dikirim ke repo
- Wajah, kacamata, hoodie dan sarung tangan sama di semua pose (bandingkan dengan sheet).
- Latar pose/props/fx benar-benar magenta polos (bukan kotak-kotak “transparan”, bukan putih keabu-abuan).
- Tidak ada tulisan/logo di gambar. Logo KOJA dikirim terpisah sebagai file resmi.
- Nama file sesuai tabel. Upload ke `projects/<slug>/package/` (atau kirim zip ke chat).

## Per video
Untuk tiap video baru, editor (Claude) membuat `projects/<slug>/GEMINI_BRIEF.md` berisi daftar aset yang
**belum ada** di kit dasar + prompt siap salin per adegan (memakai template di atas).
