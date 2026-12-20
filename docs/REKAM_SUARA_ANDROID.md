# Rekam narasi sendiri (Android, tanpa install aplikasi tambahan)

Suara manusia asli terdengar jauh lebih natural daripada TTS. Engine sudah mendukungnya (provider `import`):
setiap file dibersihkan otomatis (potong dengung, kurangi noise, kompresi ringan, volume disamakan ke
-16 LUFS), jeda hening di awal/akhir dipotong, dan video menyesuaikan panjang kalimatmu.

## 1. Rekam (± 10 menit)
1. Pakai aplikasi **Perekam Suara / Voice Recorder** bawaan HP. Format apa saja (m4a/mp3/wav).
2. Ruangan kecil dan tenang (kamar dengan kasur/lemari baju lebih baik dari kamar mandi atau dapur).
   Matikan kipas/AC. HP 15–20 cm dari mulut, agak di samping supaya tidak kena napas.
3. **Satu kalimat = satu file.** Diam 1 detik sebelum dan sesudah bicara.
4. Bicara seperti menjelaskan ke teman mancing: santai, senyum sedikit, jangan membaca datar.
   Kalau salah, ulang saja kalimat itu dari awal (file baru).
5. Daftar kalimat dan nama file ada di `projects/<video>/audio-import/README.md`
   (contoh: `projects/ombak-atau-ikan/audio-import/README.md`). Ganti nama file sesuai tabel, misal `S01.m4a`.

## 2. Upload dari Chrome (HP)
1. Buka github.com → repo **koja-motion** → pilih branch **claude/beautiful-sagan-gldz3f** (tombol branch kiri atas).
2. Masuk ke folder `projects/ombak-atau-ikan/audio-import`.
3. **Add file → Upload files** → pilih semua rekaman → **Commit changes**.

## 3. Render
Actions → **Render video** → Run workflow:
- Branch: `claude/beautiful-sagan-gldz3f`
- composition: `OmbakAtauIkanNarrated`
- tts_provider: **import**
Hasil MP4: buka run tersebut, klik link **Download MP4** (bagian Annotations atau ringkasan *publish*) (langsung file .mp4, tanpa zip). Kalau ada file yang kurang, run berhenti dan
menyebut scene mana yang belum ada.
