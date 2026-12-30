// ==========================================
// V2.9.10 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 22 Desember 2026 • Pukul 22:20 WIB
// Catatan: versi 2.9.8 & 2.9.9 dilewati dalam riwayat rilis aplikasi.
// ==========================================
// Ringkasan pembaruan v2.9.10 (sudah terintegrasi di modul inti aplikasi):
//   1. Aturan ketat bingkai, mahkota & emas per room (tombol Bingkai terkunci bila belum tuntas).
//   2. Menu ringkas buka-tutup (collapsible) di atas tabel untuk layar HP yang lebih lega.
//   3. Perbaikan UI HP standar anti-ui-slop (tinggi tombol 40–42px, WCAG AA, bebas scroll bocor).
//   4. Animasi header baru: Air Terjun Hutan Tropis (waterfall) dengan cache IndexedDB.
//   5. Teks papan Split-Flap "MI PLUS DAFA" & penyempurnaan header Terumbu Karang (Under Sea).
// ==========================================
(function registerV2910Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '2.9.10',
    file: 'js/v2910-addon.js',
    date: '22 Desember 2026 • Pukul 22:20 WIB',
    title: 'Kunci Bingkai/Mahkota Per Room, Menu Lipat HP-First & Header Waterfall/Split-Flap',
    modules: ['js/table-simak.js', 'js/profile-rekap.js', 'js/header-anims.js', 'css/header-anims.css', 'css/main.css'],
    features: [
      'Bingkai animasi, mahkota & emas dikunci ketat per room (tombol Bingkai terkunci sampai 100% tuntas).',
      'Menu panel tanggal, cari & urutan default tertutup (collapsible) agar tabel HP lebih lega.',
      'Standar anti-ui-slop HP (360–420px): target ketuk nyaman, kontras WCAG AA, tanpa teks terpotong.',
      'Integrasi animasi header Air Terjun Hutan Tropis (waterfall) dengan cache aset IndexedDB.',
      'Papan jam Split-Flap menampilkan MI PLUS DAFA serta header Under Sea tampil cerah tanpa overlay gelap.'
    ],
    improvements: [
      'Aturan anti-ui-slop dicatat di bagian atas AI_GUIDE.md.'
    ]
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
