// ==========================================
// V3.0.5 ADD-ON — CATATAN RILIS & DOKUMENTASI TEKNIS LENGKAP (RILIS AKTIF)
// Rilis: 30 Desember 2026 • Pukul 11:47 WIB
// ==========================================
// Dokumen ini mencatat seluruh perubahan, nama fungsi, penyimpanan lokal,
// dan alur pemulihan bila terjadi kendala di versi 3.0.5.
//
// -------------------------------------------------------------------------
// 1. NAVIGASI BAWAH KLASIK (index.html, css/main.css)
// -------------------------------------------------------------------------
//    • Dikembalikan ke 5 tombol emoji klasik sesuai tangkapan layar guru:
//        1) 📋 Tabel     (#navTabel)     -> fokusKeTabel()
//        2) 🎤 Simak     (#navSimak)     -> bukaModeSimak(0)
//        3) 📅 Kalender  (#navKalender)  -> bukaKalenderRekap()
//        4) 📤 Bagikan   (#navBagikan)   -> bukaMenuBagikan()
//        5) ⚙️ Setelan   (#navSetelan)   -> bukaPengaturan()
//    • Akses Absensi Harian (H/S/I/A/D + catatan) tetap 1 ketuk dari:
//        - Tombol "📝 Absen" di menu atas lipat (#toolbarCollapsiblePanel)
//        - Tombol "📝 Buka Absensi Harian" di dalam modal Kalender
//
// -------------------------------------------------------------------------
// 2. MENU ATAS LIPAT RAPI & HEMAT TEMPAT (index.html, css/main.css)
// -------------------------------------------------------------------------
//    • Struktur .menu-compact-grid:
//        - Baris 1: Input cari nama murid (#inpQuickSearch) + 🌐 Pencarian Global
//        - Baris 2: Urutkan (#selQuickSort) + 🎲 Acak + 📝 Absen (.toolbar-actions-3)
//        - Baris 3: 🚀 Hafalan Ekstra + 📖 Al-Qur'an 15 Baris (.toolbar-quick-pair)
//        - Bar Room (#v295GuruSemBar): 1 baris grid 3 kolom (Sem 1 | Sem 2 | Semua)
//        - Strip Rekap Libur (#v292StripRekapMenu): garis pemisah tipis kompak
//    • Tombol #btnUndoToolbar dihapus dari menu atas karena sudah dipindah
//      ke tombol Undo/Redo melayang (#fabUndoRedo).
//
// -------------------------------------------------------------------------
// 3. TOMBOL UNDO & REDO MELAYANG + PREVIEW PERUBAHAN (js/table-simak.js, css/main.css)
// -------------------------------------------------------------------------
//    • Elemen: #fabUndoRedo (berisi #fabUndoBtn, #fabRedoBtn, #undoCount, #redoCount)
//    • Bisa digeser bebas dengan jari/pointer (clamped di dalam layar).
//    • Posisi terakhir disimpan lokal: localStorage['jhp_undo_redo_pos'] ({ x, y }).
//    • Stack: undoStack[] & redoStack[] (dideklarasikan di js/config.js, maks. 30 langkah).
//    • Setiap snapshot menyimpan: { date, history, marks, attendance, label, cell }.
//    • Saat Undo/Redo ditekan:
//        - Toast menampilkan aksi yang dibatalkan/diulang ("↩️ Dibatalkan: <nama> • <surah> <rentang> (✓ → B)")
//        - Sel target di tabel (bila terlihat/ter-render) digulir ke tengah & diberi
//          animasi sorot singkat (.cell-undo-flash) selama ~1.35 detik.
//    • Otomatis disembunyikan saat mode Baca-Saja (isPeerReadOnlyMode) atau
//      saat undoStack & redoStack sama-sama kosong.
//    • Pemulihan jika tombol hilang/keluar layar: hapus localStorage['jhp_undo_redo_pos'].
//
// -------------------------------------------------------------------------
// 4. AL-QUR'AN MUSHAF 15 BARIS OFFLINE (js/quran-mushaf15.js, css/main.css)
// -------------------------------------------------------------------------
//    • Penyimpanan: KHUSUS IndexedDB lokal perangkat bernama "JurnalQuran15DB"
//      (versi 1, objectStore "juz_store", keyPath: "juz" untuk Juz 1..30).
//    • PRIVASI & CLOUDFLARE: 0% dikirim atau disimpan di Cloudflare Worker/D1.
//      Service Worker (sw.js) juga melewati api.quran.com & api.alquran.cloud
//      agar data hanya dikelola oleh IndexedDB lokal. Jika HP hilang/ganti,
//      pengguna cukup mengunduh ulang Juz yang dibutuhkan.
//    • Sumber data unduhan per Juz:
//        - Utama   : api.quran.com/api/v4/verses/by_juz/{juz} (mushaf=4, line_number 1..15)
//        - Cadangan: api.alquran.cloud/v1/juz/{juz}/quran-uthmani (pengelompokan halaman 1..604)
//    • Tampilan halaman 15 baris (1–604) bergaya Mushaf Cordoba/Indonesia:
//        - Pilihan khat jelas: Cordoba (Scheherazade New), Utsmani (Amiri), Naskh (Noto Naskh Arabic)
//        - Ukuran huruf A-/A+ (15–30px) + auto-fit baris dinamis (_autoFitMushafLines)
//          agar tulisan Arab tidak pernah melewati batas bingkai kiri saat zoom.
//        - Normalisasi Alef Wasla (\u0671 -> \u0627) lewat _cleanQuranText() agar tidak
//          muncul tanda yang kerap disangka sukun.
//        - Banner awal surah 2 baris lengkap (SURAH_INFO_ID): nomor surah, nama,
//          arti bahasa Indonesia, dan jumlah ayat untuk seluruh 114 surah.
//        - Mode baca (Siang/Sepia/Malam)
//        - Preferensi tersimpan lokal: localStorage['jhp_quran15_prefs']
//        - Halaman terakhir tersimpan lokal: localStorage['jhp_quran15_last'] (default Hal. 582 / Juz 30)
//        - Geser layar (RTL) atau tombol "◀ Hal. Berikut" / "Hal. Sebelum ▶"
//    • Pintu masuk: tombol "📖 Al-Qur'an 15 Baris" di menu atas lipat & di menu Setelan.
//
// -------------------------------------------------------------------------
// 4B. KUNCI PENILAIAN HARI LIBUR, JAM KOSONG, SABTU/MINGGU & JUM'AT OPSIONAL
// -------------------------------------------------------------------------
//    • API terpadu: window.cekHariTanpaPenilaian(ymd) di js/v292-addon.js
//    • Prioritas: Sesi Pengganti ('ganti') > Libur (Guru/Pimpinan) > Jam Kosong
//      > Sabtu/Minggu (akhir pekan) > Jum'at (opsional, default libur)
//      > nonSesi (Pimpinan) > Efektif.
//    • Semua jalur tulis nilai dilindungi: onCellTap (table-simak & v26-addon),
//      ketukSimakKotak, terapkanNilaiMassal, hapusNilaiMassal, ubahNilaiSelSemester,
//      dan nilaiLangsungDariMushaf (mushaf.js & v26-addon).
//    • Nilai riwayat lama tetap aman & dapat dilihat (.is-day-locked).
//    • Pita #holidayLockBanner di bawah #toolbarStrip menyediakan tombol 1 ketuk
//      window.v292AktifkanPenilaianHariIni(ymd) (Aktifkan Jum'at / Sesi Pengganti).
//
// -------------------------------------------------------------------------
// 4C. ROMBAK TOTAL lihat.html RAMAH ANAK + HAPUS PETA JUZ + RIWAYAT VERSI
// -------------------------------------------------------------------------
//    • Peta Juz 30 dihapus menyeluruh dari app.js, v26-addon.js, fitur-tambahan.js,
//      auth-portals.js, wali.html, lihat.html, dan panduan-data.js.
//    • lihat.html (URL tetap: lihat.html#k=KODE&r=murid):
//        - Tema ceria anak MI/SD (Fredoka + Nunito, palet langit-mint-emas).
//        - Khusus peran 'murid': tombol & kartu cetak dihapus, diganti Tabel Kelas
//          Lengkap yang seluruh baris/namanya dapat diketuk ke profil murid.
//        - Animasi 60fps GPU-only (transform/opacity: awan, bintang, shimmer hero,
//          bobbing ikon, sheen progress bar, mahkota berdenyut, spawnSparkleBurst),
//          tetap patuh prefers-reduced-motion: reduce.
//        - Pemilih semester (#v295SemBar / #v295SemPilih) ditata ceria ramah anak.
//    • js/panduan-data.js: seluruh fitur v3.0.5 terdokumentasi lengkap tanpa Peta Juz.
//    • js/settings-guide.js: bukaRiwayatVersi() berupa daftar klik -> bukaDetailVersi(idx)
//      (1 versi = 1 halaman penuh dengan navigasi Lebih Baru / Lebih Lama).
//
// -------------------------------------------------------------------------
// 5. PERSISTENSI SESI AKUN TERAKHIR (js/auth-portals.js, js/app.js)
// -------------------------------------------------------------------------
//    • Menentukan portal terakhir yang dibuka: localStorage['jhp_last_portal'] ('guru' | 'pimpinan').
//    • Sesi Pimpinan lokal: JurnalDB key 'pimpinan_session_v1'
//      ({ kode, account, classes, meta, savedAt }).
//    • Saat membuka ulang aplikasi tanpa menekan tombol Keluar:
//        - Portal 'pimpinan': langsung membuka renderDasborPimpinan() dari cache lokal
//          lalu menyegarkan data kelas di latar belakang bila online.
//        - Portal 'guru': langsung masuk ke masukKeAplikasi() bila state.setupDone.
//    • Saat menekan tombol Keluar secara eksplisit:
//        - keluarDariPimpinan() menghapus 'pimpinan_session_v1' & 'jhp_last_portal'.
//        - kembaliKeHalamanAwal() menghapus 'jhp_last_portal'.
//
// -------------------------------------------------------------------------
// 6. KONTROL VERSI, CACHE & PENGUJIAN
// -------------------------------------------------------------------------
//    • Versi aktif: 3.0.5 (package.json, js/config.js, index.html, wali.html,
//      lihat.html, js/header-anims.js, sw.js CACHE_NAME = 'jurnal-hafalan-v3.0.5').
//    • Tidak menyentuh folder assets/header-anims/*.
//    • Seluruh rilis terdahulu (2.9.2–3.0.4) dan riwayat progres tanggal tetap utuh.
// ==========================================
(function registerV305Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;

  const entry = {
    version: '3.0.5',
    file: 'js/v305-addon.js',
    date: '30 Desember 2026 • Pukul 11:47 WIB',
    title: 'Navigasi Emoji Klasik, Menu Lipat Rapi, Undo/Redo Melayang, Al-Qur\'an 15 Baris Offline & Auto-Sesi Akun',
    active: true,
    modules: [
      'index.html',
      'css/main.css',
      'js/config.js',
      'js/table-simak.js',
      'js/quran-mushaf15.js',
      'js/auth-portals.js',
      'js/app.js',
      'js/settings-guide.js',
      'js/v292-addon.js',
      'js/header-anims.js',
      'sw.js',
      'wali.html',
      'lihat.html',
      'package.json',
      'tests/jurnal.test.cjs'
    ],
    storage: {
      quranIndexedDB: 'JurnalQuran15DB (store: juz_store, keyPath: juz — lokal saja, 0% Cloudflare)',
      quranPrefs: 'localStorage: jhp_quran15_prefs',
      quranLastPage: 'localStorage: jhp_quran15_last',
      undoRedoPos: 'localStorage: jhp_undo_redo_pos',
      lastPortal: 'localStorage: jhp_last_portal (guru | pimpinan)',
      pimpinanSession: 'JurnalDB: pimpinan_session_v1'
    },
    features: [
      'Navigasi bawah dikembalikan ke 5 tombol emoji klasik: Tabel, Simak, Kalender, Bagikan, Setelan.',
      'Menu atas lipat dirapikan dan diringkas (Room 1 baris, Urut+Acak+Absen 1 baris, Hafalan Ekstra + Al-Qur\'an 15 Baris berdampingan).',
      'Tombol Undo & Redo melayang (#fabUndoRedo) yang dapat digeser bebas, dilengkapi info perubahan yang dibatalkan/diulang dan sorot sel.',
      'Al-Qur\'an Mushaf 15 Baris offline (per Juz 1–30 di IndexedDB lokal, tanpa Cloudflare) dengan pilihan khat jelas gaya Cordoba, auto-fit zoom anti terpotong, bebas tanda Alef Wasla membingungkan, dan banner awal surah lengkap (nomor, arti ID, jumlah ayat).',
      'Kunci penilaian otomatis pada Hari Libur, Jam Kosong, Sabtu, Minggu, dan Jum\'at (opsional — bisa diaktifkan 1 ketuk lewat Sesi Pengganti).',
      'Tampilan link murid & wali kelas (lihat.html) dirombak ceria dan ramah anak dengan animasi 60fps ringan, pemilih semester cerah, serta Tabel Kelas Lengkap klik profil (tanpa fitur cetak untuk murid).',
      'Fitur Peta Juz 30 dihapus menyeluruh dari seluruh halaman aplikasi.',
      'Riwayat Versi menjadi daftar klik menuju halaman detail (1 versi = 1 halaman).',
      'Otomatis memuat akun terakhir yang dibuka (Guru maupun Dasbor Pimpinan) saat aplikasi dibuka ulang tanpa menekan Keluar.'
    ],
    improvements: [
      'Akses Absensi Harian (H/S/I/A/D) tersedia di menu atas lipat dan di dalam modal Kalender.',
      'Service Worker mengecualikan api.quran.com dan api.alquran.cloud agar unduhan Juz dikelola murni oleh IndexedDB.',
      'Seluruh jalur penulisan nilai dilindungi window.cekHariTanpaPenilaian(ymd) tanpa menghapus riwayat lama.',
      'Buku Panduan (js/panduan-data.js) dilengkapi menyeluruh sesuai kondisi terkini v3.0.5 tanpa rujukan Peta Juz.',
      'Posisi tombol Undo/Redo melayang dan preferensi Mushaf disimpan terpisah di perangkat.',
      'Seluruh nomor versi dan cache diselaraskan ke v3.0.5 serta diuji otomatis.'
    ],
    troubleshooting: {
      resetUndoPos: "localStorage.removeItem('jhp_undo_redo_pos')",
      resetLastPortal: "localStorage.removeItem('jhp_last_portal')",
      resetQuranDB: "indexedDB.deleteDatabase('JurnalQuran15DB')"
    }
  };

  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }

  // Helper kecil opsional untuk diagnosa versi/storage dari konsol bila ada kendala
  window.JHP_V305_INFO = entry;
})();
