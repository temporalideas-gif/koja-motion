# Alur produksi KOJA Motion (gaya KOJA Ilustrasi)

Peran: **Gemini = ilustrator** (gambar detail) · **repo/agen = sutradara, editor, animator, voice** ·
**user = produser** (kirim referensi, revisi, setujui).

Mulai dengan mengetik **`/start-koja-motion`** di chat agen yang terhubung ke repo ini.

## Langkah 1 — Kirim video untuk ATM
User mengirim: video referensi (mp4), dan bila ada: topik/judul yang diinginkan, catatan.
Agen: menonton/mentranskrip video, mencatat hook, struktur, ritme, visual penting, durasi tiap bagian,
dan memisahkan iklan/branding pihak lain (tidak ditiru). Hasil analisis singkat ditulis ke
`projects/<slug>/storyboard.json` (amati / tiru / modifikasi).

## Langkah 2 — Naskah + time code (user merevisi & ACC)
Agen mengirim tabel `templates/STORY_TABLE.md` yang sudah diisi: per adegan → waktu (mm:ss–mm:ss),
narasi VO, teks di layar (judul/label/caption), visual (pose, properti, latar, gerak kamera), aset yang
dibutuhkan. Bahasa: Indonesia natural, istilah pemancing, bukan terjemahan kaku; tanpa klaim kekuatan
karangan. Judul di frame pertama, teks ≤ 2 baris, zona aman platform.
User membalas revisi → agen memperbarui → user menulis **ACC**. Narasi terkunci setelah ACC.

## Langkah 3 — Brief Gemini (user → Gemini → paket aset)
Agen membuat `projects/<slug>/GEMINI_BRIEF.md`: daftar aset yang belum ada di kit dasar
(`projects/kit-koja`) + prompt siap salin (template `docs/GEMINI_PROMPTS.md`), lalu menempelkannya di chat.
User membuka chat Gemini KOJA, melampirkan **gambar sampel gaya** + **sheet karakter**, menyalin prompt,
menyimpan hasil dengan nama file dari brief, lalu mengunggahnya ke `projects/<slug>/package/`
(GitHub web, dari HP bisa) atau mengirim zip ke chat. Format: `docs/ASSET_PACKAGE.md`.

## Langkah 4 — Render video + suara
Agen: `python3 scripts/ingest-assets.py <slug>` (hapus latar, trim, manifest) → menulis `shot` tiap adegan
di `project.json` (layer, pose, gerak, teks, kamera) → mendaftarkan komposisi di `src/timeline.ts`
(`ILLUSTRATED`) → QA (`npx tsx scripts/qa-illustrated.ts <slug>`) → still awal/tengah/akhir + lembar
`SafeZone-<Comp>` untuk ditinjau → setelah user setuju: workflow **Render video** di GitHub Actions
dengan komposisi `<Comp>Narrated` dan suara **edge** (gratis; pilihan default owner). MP4 diambil dari
link **Download MP4** di halaman run (Annotations, atau ringkasan job *publish*): satu klik langsung MP4, tanpa zip (lihat README).
Tidak ada publikasi ke platform tanpa review user.

## Yang tidak dilakukan
- Tidak menyalin overlay, karakter, logo, teks atau frame video referensi.
- Tidak membuat logo dengan AI; logo KOJA hanya dari file resmi.
- Tidak membuat suara Google berbayar tanpa izin tertulis user.
