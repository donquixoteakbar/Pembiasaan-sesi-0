// ==========================================
// V3.0.6 ADD-ON — CATATAN RILIS & DOKUMENTASI TEKNIS LENGKAP
// Rilis: 30 Desember 2026 • Pukul 21:30 WIB
// ==========================================
// Dokumen ini mencatat seluruh perubahan, modul, penyimpanan lokal,
// dan alur pemulihan pada rilis versi 3.0.6 (Studio Profil).
//
// -------------------------------------------------------------------------
// 1. STUDIO PROFIL LOKAL (studio.html, css/studio.css, js/studio-*.js)
// -------------------------------------------------------------------------
//    • Tersedia langsung dari Profil Rapor Murid.
//    • 95 paket tema dalam 5 kategori: Feminin, Maskulin, Universal,
//      Islami, dan Prestasi. Seluruh kategori bebas dicoba sebelum disimpan.
//    • 20 avatar murid + dukungan unggah foto/sampul pribadi dengan atur
//      posisi dan perbesaran (crop/zoom), favorit, acak paket, pratinjau besar,
//      dan tombol kembali ke desain tersimpan.
//    • 12 bentuk dasar bingkai dengan variasi warna & gerak, serta evolusi
//      ornamen pada 10%, 25%, 50%, 75%, dan 90% progres. Mahkota hanya
//      tampil saat seluruh blok room aktif tuntas 100%.
//    • Daun emas Legendary Mumtaz diberi ruang aman di kedua sisi; kilau
//      mengikuti lingkaran agar tidak melintasi wajah.
//    • Animasi bingkai, efek sampul, dan evolusi dapat diatur terpisah.
//      Galeri diam dan memuat 12 paket per tahap agar tetap ringan di HP.
//
// -------------------------------------------------------------------------
// 2. PENGAJUAN LOKAL & PRIVASI MEDIA
// -------------------------------------------------------------------------
//    • Murid dapat mengajukan satu desain setelah memenuhi target awal 75%,
//      menyelesaikan tugas, atau menerima apresiasi.
//    • Guru dapat mengubah target serta meninjau, mengembalikan, menyunting,
//      atau menyimpan desain menggunakan PIN Guru.
//    • Profil yang disimpan tampil di jurnal guru dan setelah sinkronisasi
//      juga tampil di tautan murid serta wali.
//    • Permintaan lokal, favorit, kesempatan, dan sampul unggahan pribadi
//      disimpan lokal di perangkat guru (localMedia.studioCovers). Tautan
//      publik memakai sampul bawaan pengganti untuk gambar sampul pribadi.
//    • Progres mengikuti room dan tanggal jurnal aktif tanpa penggeser nilai
//      simulasi. Profil klasik tetap tersedia.
// ==========================================
(function registerV306Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;

  const entry = {
    version: '3.0.6',
    file: 'js/v306-addon.js',
    date: '30 Desember 2026 • Pukul 21:30 WIB',
    title: 'Studio Profil: 95 Paket Tema, 20 Avatar, 12 Bentuk Bingkai Evolusi & Pengajuan Lokal',
    active: false,
    modules: [
      'studio.html',
      'css/studio.css',
      'js/studio-art.js',
      'js/studio-rules.js',
      'js/studio-editor.js',
      'js/studio-profil.js',
      'assets/studio/font.ttf',
      'js/config.js',
      'js/panduan-data.js',
      'sw.js',
      'tests/studio.test.cjs'
    ],
    storage: {
      studioCovers: 'Lokal perangkat guru: localMedia.studioCovers (sampul unggahan pribadi tidak dikirim ke cloud)',
      studioState: 'Profil & pilihan katalog tersimpan di objek murid pada state jurnal',
      offlineAssets: 'Aset Studio di-precache di Service Worker (CORE_ASSETS)'
    },
    features: [
      'Studio Profil tersedia dari Profil Rapor Murid dengan 95 paket tema (Feminin, Maskulin, Universal, Islami, Prestasi).',
      'Pilihan 20 avatar, unggah foto/sampul pribadi dengan atur posisi & perbesaran, favorit, acak paket, dan pratinjau besar.',
      '12 bentuk dasar bingkai dengan evolusi ornamen pada 10%, 25%, 50%, 75%, dan 90%; mahkota hanya tampil saat 100% tuntas.',
      'Pengajuan desain lokal dengan target awal 75% serta persetujuan, pengembalian, atau penyuntingan oleh guru dengan PIN Guru.',
      'Profil tersimpan tampil di tabel guru dan (setelah sinkronisasi) di tautan murid serta wali.'
    ],
    improvements: [
      'Daun emas Legendary Mumtaz diberi ruang di kedua sisi dan kilau mengikuti lingkaran tanpa melintasi wajah.',
      'Animasi bingkai, efek sampul, dan evolusi dapat diatur terpisah; galeri dimuat bertahap 12 paket agar ringan.',
      'Progres selalu mengikuti room dan tanggal jurnal aktif tanpa simulasi nilai.',
      'Profil klasik tetap tersedia dan langkah pemakaian ditambahkan ke Buku Panduan.'
    ],
    troubleshooting: {
      mediaPrivacy: 'Sampul unggahan pribadi hanya tersimpan di perangkat guru dan otomatis diganti sampul bawaan di tautan publik.',
      revertDesign: 'Gunakan tombol kembali ke desain tersimpan di Studio Profil bila ingin membatalkan perubahan belum disimpan.'
    }
  };

  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }

  window.JHP_V306_INFO = entry;
})();
