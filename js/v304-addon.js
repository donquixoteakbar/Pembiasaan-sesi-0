// ==========================================
// V3.0.4 ADD-ON — CATATAN RILIS & REGISTRI MODUL (RILIS AKTIF)
// Rilis: 30 Desember 2026 • Pukul 03:01 WIB
// ==========================================
// Ringkasan pembaruan v3.0.4 (sudah terintegrasi di modul inti aplikasi):
//   1. Antrean pengiriman Cloud & kirim ulang otomatis dengan jeda backoff.
//   2. Indikator status sinkronisasi (titik warna di dekat nama guru & dukungan ARIA pembaca layar).
//   3. Pratinjau Tarik dari Cloud & deteksi konflik antarperangkat.
//   4. Cadangan lokal wajib sebelum menimpa data (tarik Cloud, pulihkan versi, impor JSON).
//   5. Dua pilihan unduhan cadangan di pengaturan sinkronisasi (lokal & versi Cloud konflik).
//   6. Perbaikan cache offline Service Worker, zoom 2 jari & perluasan Buku Panduan.
//   7. Penyelarasan pengujian otomatis (tests/jurnal.test.cjs) & nomor versi 3.0.4.
// ==========================================
(function registerV304Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '3.0.4',
    file: 'js/v304-addon.js',
    date: '30 Desember 2026 • Pukul 03:01 WIB',
    title: 'Antrean Cloud, Deteksi Konflik, Cadangan Wajib, Cache Ketat & Pengujian Otomatis',
    active: false,
    modules: ['js/storage.js', 'js/header-anims.js', 'js/panduan-data.js', 'js/settings-guide.js', 'sw.js', 'tests/jurnal.test.cjs'],
    features: [
      'Antrean pengiriman Cloud menjadwalkan kirim ulang otomatis untuk perubahan selama upload berlangsung.',
      'Titik status sinkronisasi & pesan ARIA memberi tahu saat perubahan menunggu atau gagal terkirim.',
      'Pratinjau Tarik dari Cloud membandingkan waktu, jumlah murid & hari tercatat sebelum mengganti lokal.',
      'Deteksi konflik antarperangkat menahan pengiriman otomatis sampai guru memilih Kirim atau Tarik.',
      'Cadangan lokal wajib dibuat sebelum tarik Cloud, pulihkan versi, atau impor JSON.',
      'Dua opsi unduhan: cadangan lokal sebelum perubahan & versi Cloud sebelum konflik.',
      'Buku Panduan diperluas untuk konflik, cadangan, riwayat tanggal, akses rekan & mode offline.'
    ],
    improvements: [
      'Tarik otomatis mengabaikan data Cloud yang lebih lama dan membatalkan penerapan bila ada perubahan lokal baru.',
      'Mode Pantau Rekan tidak menjalankan kirim maupun tarik jurnal guru.',
      'Animasi header dimulai saat peramban luang tanpa pemuatan ganda.',
      'Zoom dua jari diizinkan di halaman guru dengan label ARIA dan target sentuh lebih lega.',
      'Service Worker hanya menghapus cache jurnal versi lama dan membedakan parameter versi aset.',
      'Pengujian otomatis (npm test) memverifikasi seluruh skenario sinkronisasi, konflik, cadangan & riwayat versi.'
    ]
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
