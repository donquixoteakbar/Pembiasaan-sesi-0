# AI_GUIDE.md — Panduan Kerja 4 AI (Jurnal Hafalan Al-Qur'an Pro)

Repositori: `donquixoteakbar/Pembiasaan-sesi-0`
Live Web: `https://donquixoteakbar.github.io/Pembiasaan-sesi-0/`
Backend: Cloudflare Worker (`jurnal-hafalan-api.donquixoteakbar70.workers.dev`) + D1
Link Pendek Murid/Wali: `https://murid.donquixoteakbar70.workers.dev` (Worker `murid`, sumber: `worker/murid-link.mjs`) — redirect 302 `/m/<KODE>` & `/w/<KODE>` ke lihat.html, `/o/<KODE>/<ID>` ke wali.html; dibangun oleh `js/v27-addon.js` & `js/fitur-tambahan.js`. Halaman tujuan harus tetap origin GitHub Pages (Studio Profil hanya menerima origin itu).

## 0. Standar Kualitas Wajib (`anti-ui-slop` & `find-skills`) — BERLAKU PERMANEN
Setiap AI yang mengerjakan pembaruan aplikasi ini **WAJIB** mematuhi standar berikut tanpa pengecualian:
1. **`anti-ui-slop` (Kualitas UI/UX HP-First):**
   - **Kontras WCAG AA:** teks & ikon utama wajib tajam terbaca di atas latarnya (hindari teks pudar abu-abu di atas warna terang atau overlay gelap yang menutupi warna asli animasi/gambar).
   - **Area ketuk HP 40–44px:** seluruh tombol, dropdown, input, dan kontrol navigasi utama wajib memiliki tinggi/area sentuh minimal `40–44px` agar nyaman ditekan jempol di layar HP Android (`360–420px`).
   - **Tidak ada teks terpotong:** pastikan placeholder input, label dropdown, dan teks tombol tampil utuh (tanpa terpotong seperti `"Cari nar"`, `"Urut A"`, atau `"Rek..."`); gunakan `flex-wrap` / grid baris responsif bila perlu.
   - **Tanpa overlay gelap:** dilarang menutup gambar/animasi header dengan lapisan gelap transparan yang meredupkan warna aslinya; gunakan `text-shadow` tipis untuk keterbacaan teks bila diperlukan.
   - **Tanpa scroll horizontal bocor:** seluruh halaman, modal, toolbar, dan drawer harus muat rapi di lebar `360px` (hanya area tabel penilaian `.table-wrap` yang boleh bergeser horizontal).
2. **`find-skills` (Cek Skill/Alat Relevan Sebelum Mulai):**
   - Sebelum mengubah kode, periksa daftar skill/alat yang tersedia di lingkungan kerja dan gunakan skill yang relevan untuk menjaga kualitas kode, keamanan, desain, maupun alur integrasi.

## 1. Pembagian Tugas 4 AI (Alur Estafet)
- **Gemini (Arsitek & Auditor):** Desain fitur, audit bug/keamanan/syntax, cek live HTTP status, dan menulis prompt kerja.
- **chat.z.ai (Backend & Logic):** `js/storage.js`, `js/auth-portals.js`, `js/app.js`, `js/table-simak.js`, `js/v29-addon.js`, `js/v292-addon.js`, Cloudflare Worker/D1, PWA (`sw.js`, `manifest.json`), migrasi data/semester, bump versi (`APP_VERSION`, `?v=`, `CACHE_NAME`, `CHANGELOG_DATA`).
- **Google AI Studio (Frontend & UI):** Tampilan responsif HP/tablet/laptop, layout ramah keluarga di `lihat.html` & `wali.html`, CSS/UX, aksesibilitas.
- **Acode AI Agent (Polishing UI/CSS & Fix Cepat di HP):** Perapihan tampilan HP (`360–420px`), optimasi CSS ringan (termasuk border/bingkai bergerak GPU-accelerated), audit & penyelarasan `?v=`/`CACHE_NAME`, serta perbaikan bug ringan 1–2 file (jangan mengedit file yang sama bersamaan dengan GAIS/z.ai).

## 2. Aturan Wajib (Semua AI)
1. **Selalu `pull` branch `main` terbaru** sebelum mengubah file.
2. **Jangan timpa proyek web** dengan scaffold Android/Kotlin/Gradle (proyek ini adalah web statis GitHub Pages).
3. **Jangan sentuh `.github/workflows/`** (izin `ZAI-OAuth` tidak mencakup `Workflows`).
4. **Privasi `wali.html`:** Pada bagian *Perlu Dibimbing Lebih (< 50%)*, **hanya tampilkan jumlah murid** (jangan tampilkan daftar nama murid lain).
5. **Navigasi `lihat.html` & `wali.html`:** Gunakan pola **Menu Tombol → Halaman Penuh** dengan tombol `← Kembali` + URL hash/history Back, responsif HP/tablet/laptop, `safe-area-inset`, `@media print` utuh, dan **jangan pakai `user-scalable=no`**.
6. **Keamanan & Kompatibilitas:** Gunakan `escapeHTML`/`textContent` untuk teks dari data (cegah XSS). Pertahankan ID penting (`#app`, `#tabWali`) dan kompatibilitas dengan `js/v292-readonly.js`.
7. **Verifikasi sebelum push:** Pastikan tidak ada syntax error (`node --check`), semua `?v=` dan `CACHE_NAME` di `sw.js` konsisten saat ganti versi.
8. **File Preview AI Studio:** `package.json`, `server.js`, `bun.lock`, dan `metadata.json` hanya untuk preview AI Studio Build; tidak memengaruhi GitHub Pages dan aman dibiarkan.

### Riwayat versi dan panduan setiap pembaruan
- Catat semua fitur, perbaikan, dan perubahan perilaku pada versi yang sesuai di `CHANGELOG_DATA` dalam `js/config.js`. Isi daftar `added` dan `simplified`, pertahankan riwayat lama, dan tandai hanya satu rilis terbaru.
- Cocokkan fitur baru, fitur yang berubah, dan fitur yang belum dijelaskan dengan `PANDUAN_BAB` di `js/panduan-data.js`. Gunakan nama tombol yang tampil di layar serta langkah penggunaan, batasan dan cara pemulihan yang relevan.
- Jalankan `npm test` dan periksa menu Catatan Pembaruan & Versi Aplikasi serta Buku Panduan Lengkap di layar HP, termasuk saat offline.

## 3. Peta File Utama
- `index.html` — Aplikasi utama guru (input setoran, simak, kalender, setelan, manajemen semester)
- `lihat.html` — Tampilan *read-only* murid/umum
- `wali.html` — Tampilan *read-only* orang tua / wali kelas (ramah keluarga)
- `js/config.js` — Versi (`APP_VERSION`), changelog (`CHANGELOG_DATA`), & loader `v292-readonly.js`
- `js/storage.js` — Sinkronisasi Cloudflare Worker/D1 & backup `.JSON`
- `manifest.json` & `sw.js` — Konfigurasi PWA & cache offline

## 4. Konteks Pengguna
- Pemilik proyek mengembangkan aplikasi **hanya lewat HP Android** — selalu berikan instruksi & langkah yang ramah mobile (tanpa asumsi PC/laptop).
