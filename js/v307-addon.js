// ==========================================
// V3.0.7 ADD-ON — CATATAN RILIS & DOKUMENTASI TEKNIS LENGKAP
// Rilis: 30 Desember 2026 • Pukul 22:45 WIB
// ==========================================
// Dokumen ini mencatat seluruh fitur Studio Online / Kotak Desain versi 3.0.7
// serta perbaikan bug kalender, Mushaf 15 Baris, dan fullscreen manual.
//
// -------------------------------------------------------------------------
// 1. STUDIO PROFIL ONLINE & KOTAK DESAIN (studio.html, js/studio-online.js, worker/studio.mjs)
// -------------------------------------------------------------------------
//    • Di tautan kelas (lihat.html), murid membuka namanya di Daftar Hafalan
//      Kelas lalu mengetuk "Studio Profil" untuk mencoba & mengajukan desain.
//    • Maksimal 1 permintaan menunggu per murid; cek status atau tarik
//      permintaan menggunakan kode Studio pribadi yang dibagikan guru.
//    • "Kotak Desain" di Setelan menampilkan antrean kelas, pratinjau,
//      tombol Setujui, Kembalikan, Kode Murid, dan penggantian kode.
//    • Saat jurnal aktif & online, pemberitahuan dalam aplikasi diperiksa
//      berkala dan ketika pengguna kembali ke layar jurnal.
//    • Layanan antrean terpisah (worker/studio.mjs, worker/schema.sql) sangat
//      ringan (batas Content-Length <= 1800 byte): hanya menerima ID katalog
//      dan kode/PIN — foto serta sampul pribadi 0% dikirim lewat antrean.
//
// -------------------------------------------------------------------------
// 2. 12 PAKET PRESTASI, 24 AVATAR & PENYELARASAN BINGKAI
// -------------------------------------------------------------------------
//    • 12 paket Prestasi dapat dicoba sebelum terbuka; syarat berlaku untuk
//      sampul & bingkai (termasuk kombinasi dengan tema biasa).
//    • Legendary Mumtaz mensyaratkan seluruh blok kedua semester tuntas 100%.
//    • Avatar murid bertambah menjadi 24 (Astronaut Ungu & Koki Mint untuk
//      masing-masing putri dan putra).
//    • Bingkai lama dinonaktifkan dan diseragamkan memakai bingkai Studio di
//      tabel guru, profil, dan tautan kelas; versi kecil di tabel statis agar
//      performa tetap ringan.
//
// -------------------------------------------------------------------------
// 3. PERBAIKAN BUG KALENDER, JUM'AT & SESI PENGGANTI (js/v292-addon.js)
// -------------------------------------------------------------------------
//    • FIX ReferenceError "bolehUbah is not defined" pada bukaOpsiTanggalV292()
//      yang sebelumnya membuat tanggal Jum'at, Libur, Jam Kosong, dan Sesi
//      Pengganti tidak bisa dibuka, tidak bisa pindah tanggal, tidak bisa
//      diubah menjadi hari biasa, dan tidak bisa dihapus.
//    • FIX tombol hapus di daftar Kelola Penanda yang sebelumnya memanggil
//      v292HapusPenanda(f.id) -> diperbaiki ke v292HapusPenandaId(f.id).
//    • Penambahan properti sumber: 'Guru' pada status jenis === 'ganti'.
//    • Label aksi diperjelas: "Aktifkan Penilaian Jum'at (Hari Biasa)" dan
//      "Hapus Sesi Pengganti (Kembalikan ke Status Awal)".
//
// -------------------------------------------------------------------------
// 4. PERBAIKAN MUSHAF 15 BARIS: FONT SERAGAM & ZOOM HALAMAN (js/quran-mushaf15.js, css/main.css)
// -------------------------------------------------------------------------
//    • Mengganti pengecilan font per baris yang tidak serasi menjadi satu
//      ukuran font seragam terkunci (--q15-locked-size) untuk seluruh halaman.
//    • Menambahkan Zoom In / Zoom Out proporsional seluruh halaman
//      (.q15-zoom-viewport + .q15-zoom-sizer + transform scale 0.8–2.2,
//      tombol 🔍−, 100%, 🔍+). Geser ganti halaman dinonaktifkan saat zoom > 1.05
//      agar panning tidak salah membalik halaman.
//
// -------------------------------------------------------------------------
// 5. FULLSCREEN MANUAL YANG NYAMAN (js/app.js)
// -------------------------------------------------------------------------
//    • Menonaktifkan auto-fullscreen paksa saat mengetuk tombol/area tabel
//      atau masuk aplikasi agar tidak mengganggu interaksi di HP.
//    • Tombol ⛶ tetap berfungsi penuh secara manual (toggle CSS fullscreen
//      + keluar native fullscreen aman via try/catch).
// ==========================================
(function registerV307Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;

  const entry = {
    version: '3.0.7',
    file: 'js/v307-addon.js',
    date: '30 Desember 2026 • Pukul 22:45 WIB',
    title: 'Kotak Desain Online, 12 Paket Prestasi, 24 Avatar & Perbaikan Kalender, Mushaf, Fullscreen',
    active: false,
    modules: [
      'index.html',
      'lihat.html',
      'wali.html',
      'studio.html',
      'css/main.css',
      'css/studio.css',
      'js/config.js',
      'js/studio-online.js',
      'js/studio-profil.js',
      'js/studio-editor.js',
      'js/studio-rules.js',
      'js/studio-art.js',
      'js/v292-addon.js',
      'js/quran-mushaf15.js',
      'js/app.js',
      'js/panduan-data.js',
      'worker/studio.mjs',
      'worker/schema.sql',
      'sw.js',
      'tests/studio.test.cjs',
      'tests/inbox.test.cjs',
      'tests/jurnal.test.cjs'
    ],
    storage: {
      studioQueue: 'Cloudflare Worker/D1 (worker/studio.mjs): hanya ID katalog & kode/PIN (maks. 1800 byte, tanpa foto/sampul)',
      quranPrefs: 'localStorage: jhp_quran15_prefs (menyimpan tingkat zoom halaman 0.8–2.2)',
      quranIndexedDB: 'JurnalQuran15DB (tetap lokal saja, 0% dikirim ke Cloudflare)',
      studioCovers: 'Lokal perangkat guru: localMedia.studioCovers'
    },
    features: [
      'Pengajuan desain Studio Profil langsung dari tautan kelas murid dengan kode Studio pribadi (1 permintaan menunggu per murid).',
      'Kotak Desain di Setelan untuk meninjau, menyetujui, mengembalikan, melihat kode murid, dan mengganti kode.',
      '12 paket Prestasi dengan syarat capaian blok tuntas (Legendary Mumtaz: seluruh blok kedua semester tuntas 100%).',
      '24 avatar murid (penambahan Astronaut Ungu & Koki Mint untuk putri dan putra).',
      'Bingkai Studio seragam di tabel guru, profil, dan tautan kelas (versi kecil statis agar ringan).'
    ],
    improvements: [
      'Perbaikan bug bukaOpsiTanggalV292() (ReferenceError bolehUbah) sehingga Jum\'at bisa diubah ke hari biasa, Sesi Pengganti bisa dihapus, dan tombol buka tanggal aktif kembali.',
      'Perbaikan tombol hapus Kelola Penanda agar memanggil v292HapusPenandaId(id) dengan benar.',
      'Mushaf 15 Baris memakai satu ukuran font seragam terkunci per halaman dengan tombol Zoom In / Zoom Out proporsional (🔍−, 100%, 🔍+).',
      'Auto-fullscreen paksa saat mengetuk layar dinonaktifkan; tombol ⛶ tetap tersedia untuk mode layar penuh manual yang nyaman.',
      'Seluruh versi modul, cache offline (jurnal-hafalan-v3.0.7), dan rantai addon (v2.6–v3.0.7) diselaraskan lengkap.'
    ],
    troubleshooting: {
      resetQuranZoom: "Ketuk tombol '100%' di Mushaf 15 Baris atau hapus localStorage['jhp_quran15_prefs']",
      resetCalendarMark: 'Buka Kalender -> ketuk tanggal Sesi Pengganti -> ketuk Hapus Sesi Pengganti (Kembalikan ke Status Awal)',
      studioOnlineOnly: 'Pengajuan desain, pemeriksaan status, dan persetujuan Kotak Desain memerlukan koneksi internet.'
    }
  };

  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }

  window.JHP_V307_INFO = entry;
})();
