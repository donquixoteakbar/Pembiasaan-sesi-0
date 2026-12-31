// ==========================================
// V3.0.8 ADD-ON — CATATAN RILIS & DOKUMENTASI TEKNIS LENGKAP (RILIS AKTIF)
// Rilis: 31 Desember 2026 • Pukul 02:54 WIB
// ==========================================
// Dokumen ini mencatat seluruh penyempurnaan, perbaikan bug nyata,
// optimalisasi bandwidth Cloudflare, dan penyelarasan rantai addon v3.0.8.
//
// -------------------------------------------------------------------------
// 1. CLOUDFLARE TETAP DIPAKAI & EFISIENSI BANDWIDTH (INGRESS / EGRESS)
// -------------------------------------------------------------------------
//    • Hosting aplikasi tetap menggunakan GitHub Pages + backend Cloudflare
//      Worker/D1 (tidak pindah ke InfinityFree karena injeksi anti-bot gratis
//      dapat mengganggu PWA/offline, pratinjau WhatsApp & Android WebView).
//    • Penghematan ingress/egress Cloudflare:
//        - Foto guru, logo lembaga, tanda tangan & foto murid kustom diperkecil
//          otomatis sebelum diunggah; avatar bawaan tidak dikirim sebagai base64.
//        - Sinkronisasi dilewati bila hash isi jurnal tidak berubah.
//        - Kompresi otomatis gzip Level-1 (arsipSemester > 900 KB) dan Level-2
//          (payload > 950 KB) di js/storage.js.
//        - Al-Qur'an Mushaf 15 Baris (JurnalQuran15DB) & sampul unggahan Studio
//          (localMedia.studioCovers) 0% dikirim ke Cloudflare.
//        - Antrean Kotak Desain (worker/studio.mjs) dibatasi <= 1800 byte,
//          hanya mengirim ID katalog & kode/PIN; polling otomatis berhenti saat
//          tab tersembunyi, offline, atau di luar mode guru.
//
// -------------------------------------------------------------------------
// 2. PERBAIKAN KALENDER: JUM'AT, SESI PENGGANTI & KELOLA PENANDA (js/v292-addon.js)
// -------------------------------------------------------------------------
//    • FIX ReferenceError "bolehUbah is not defined" pada bukaOpsiTanggalV292()
//      sehingga seluruh tanggal Jum'at, Libur, Jam Kosong, dan Sesi Pengganti
//      bisa diketuk, dibuka sebagai tanggal aktif, diubah ke hari biasa, atau
//      dihapus kembali.
//    • FIX tombol hapus di daftar Kelola Penanda agar memanggil
//      v292HapusPenandaId(f.id) (sebelumnya keliru memanggil v292HapusPenanda).
//    • Menambahkan sumber: 'Guru' pada status jenis === 'ganti' dan memperjelas
//      label aksi ("Aktifkan Penilaian Jum'at (Hari Biasa)" &
//      "Hapus Sesi Pengganti (Kembalikan ke Status Awal)").
//
// -------------------------------------------------------------------------
// 3. MUSHAF 15 BARIS: FONT SERAGAM TERKUNCI & ZOOM HALAMAN (js/quran-mushaf15.js, css/main.css)
// -------------------------------------------------------------------------
//    • Mengganti pengecilan ukuran huruf per baris yang tidak serasi menjadi
//      satu ukuran font seragam terkunci (--q15-locked-size) untuk seluruh
//      halaman Mushaf.
//    • Menambahkan Zoom In / Zoom Out proporsional seluruh halaman
//      (.q15-zoom-viewport + .q15-zoom-sizer + transform scale 0.8–2.2) dengan
//      tombol 🔍−, 100% (q15ResetZoom), dan 🔍+.
//    • Geser ganti halaman otomatis dinonaktifkan saat zoom > 1.05 agar
//      menggeser bacaan tidak salah membalik halaman.
//
// -------------------------------------------------------------------------
// 4. MODE LAYAR PENUH NYAMAN & ERROR HANDLER NON-BLOKIR (js/app.js, index.html)
// -------------------------------------------------------------------------
//    • Auto-fullscreen paksa saat mengetuk layar/tombol atau masuk aplikasi
//      dinonaktifkan agar interaksi tombol dan modal terasa nyaman di HP.
//    • Tombol layar penuh manual (⛶) tetap aktif dengan tombol ✕ yang bisa
//      digeser dan keluar native fullscreen secara aman (try/catch).
//    • window.onerror di index.html diubah dari alert() pemblokir layar menjadi
//      console.error() agar tidak mengganggu penggunaan di HP.
//
// -------------------------------------------------------------------------
// 5. KELENGKAPAN RANTAI ADD-ON (v2.6 → v3.0.8)
// -------------------------------------------------------------------------
//    • Melengkapi js/v306-addon.js, js/v307-addon.js, dan js/v308-addon.js
//      secara berurutan di index.html dan CORE_ASSETS sw.js.
// ==========================================
(function registerV308Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;

  const entry = {
    version: '3.0.8',
    file: 'js/v308-addon.js',
    date: '31 Desember 2026 • Pukul 02:54 WIB',
    title: 'Perbaikan Kalender Jum\'at & Sesi Pengganti, Zoom Mushaf Seragam, Fullscreen Manual Nyaman & Addon v3.0.8',
    active: true,
    modules: [
      'index.html',
      'lihat.html',
      'wali.html',
      'studio.html',
      'css/main.css',
      'js/config.js',
      'js/v292-addon.js',
      'js/quran-mushaf15.js',
      'js/app.js',
      'js/header-anims.js',
      'js/studio-art.js',
      'js/studio-profil.js',
      'js/studio-online.js',
      'js/v306-addon.js',
      'js/v307-addon.js',
      'js/v308-addon.js',
      'worker/studio.mjs',
      'sw.js',
      'package.json',
      'tests/jurnal.test.cjs'
    ],
    storage: {
      cloudflare: 'Tetap memakai Cloudflare Worker/D1 dengan kompresi gzip otomatis, hash skip, resize media, dan antrean Studio <= 1800 byte.',
      quranIndexedDB: 'JurnalQuran15DB (lokal saja, 0% Cloudflare)',
      quranPrefs: 'localStorage: jhp_quran15_prefs (menyimpan zoom halaman 0.8–2.2)',
      studioCovers: 'Lokal perangkat guru: localMedia.studioCovers (0% Cloudflare)'
    },
    features: [
      'Hapus Sesi Pengganti 1 ketuk tanpa window.confirm() sehingga tanggal (mis. 31 Des di rentang Libur Semester 18 Des–3 Jan) langsung kembali ke status aslinya di preview, WebView, maupun Chrome Android.',
      'Tab navigasi bawah Kalender diganti menjadi 📖 Al-Qur\'an (buka Mushaf 15 Baris offline 1 ketuk); tombol Kalender tetap di tanggal atas dan di menu lipat.',
      'Tombol Undo/Redo melayang (#fabUndoRedo) selalu terlihat di mode guru dan menjalankan animasi 2 tahap: membuka fitur/tanggal/sel yang diubah dulu, lalu memainkan animasi pembalikan dan sorotan.',
      'Mushaf 15 Baris memakai satu ukuran font seragam terkunci per halaman dengan Zoom In / Zoom Out proporsional (🔍−, 100%, 🔍+).',
      'Mode layar penuh manual (⛶) yang nyaman tanpa auto-fullscreen paksa serta error handler global non-blokir (console.error).',
      'Rantai dokumen addon lengkap dari v2.6 hingga v3.0.8 (termasuk v306, v307, dan v308).'
    ],
    improvements: [
      'Modal konfirmasi in-app untuk hapus penanda Libur/Jam Kosong dan override Libur Pimpinan agar tidak pernah terblokir sandbox iframe/WebView.',
      'Setiap entri penanda kalender otomatis diberi ID jika belum punya, dan bulan kalender yang sedang dibuka selalu dipertahankan setelah simpan/hapus.',
      'Aksi Absensi Harian, Reset Semua Hadir, Mode Simak, dan penanda Kalender seluruhnya tercatat ke stack Undo/Redo.',
      'Konfirmasi tetap menggunakan arsitektur GitHub Pages + Cloudflare Worker/D1 yang hemat bandwidth ingress/egress.',
      'Geser ganti halaman Mushaf dinonaktifkan saat zoom > 1.05 agar membaca tetap nyaman.',
      'Seluruh cache-busting, Service Worker (jurnal-hafalan-v3.0.8), package.json, dan pengujian otomatis diselaraskan ke v3.0.8.'
    ],
    troubleshooting: {
      resetQuranZoom: "Ketuk tombol '100%' di Mushaf 15 Baris atau hapus localStorage['jhp_quran15_prefs']",
      resetCalendarMark: 'Buka Kalender -> ketuk tanggal Sesi Pengganti -> ketuk Hapus Sesi Pengganti (Kembalikan ke Status Awal) — langsung kembali ke Libur Semester',
      exitFullscreen: 'Ketuk tombol ✕ (bisa digeser) atau tekan tombol Kembali di HP.'
    }
  };

  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }

  window.JHP_V308_INFO = entry;
})();
