// ==========================================
// V3.0.1 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 26 Desember 2026 • Pukul 00:39 WIB
// ==========================================
// Ringkasan pembaruan v3.0.1 (sudah terintegrasi di modul inti aplikasi):
//   1. Fitur Unduh Tanda Tangan (PNG transparan) untuk Guru & Kepala Sekolah / Mudir.
//   2. Perapian ornamen bingkai Bulan Lavender, Mahkota Ratu & Mahkota Raja agar tidak menutupi wajah.
//   3. Auto Fullscreen otomatis saat masuk/kembali ke Tabel Penilaian (dengan fallback aman).
//   4. Strip Hari Libur & Rekap dipindah ke menu lipat pada tampilan layar (tetap ikut ekspor).
//   5. Kompaksi toolbar tanggal & perbaikan posisi tombol "≡ Sem 2 ▾" di layar HP 360–420px.
// ==========================================
(function registerV301Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '3.0.1',
    file: 'js/v301-addon.js',
    date: '26 Desember 2026 • Pukul 00:39 WIB',
    title: 'Unduh TTD PNG, Perapian Bingkai, Auto Fullscreen & Kompaksi Toolbar',
    modules: ['js/export-print.js', 'js/avatar-borders.js', 'css/borders.css', 'js/v292-addon.js', 'css/main.css'],
    features: [
      'Tombol Unduh PNG transparan untuk TTD Guru Pembimbing & TTD Kepala Sekolah / Mudir.',
      'Ornamen bingkai Bulan Lavender, Mahkota Ratu & Mahkota Raja dirapikan ke luar area wajah foto.',
      'Auto Fullscreen saat masuk/fokus ke tabel penilaian (dibungkus try/catch & fallback webkit/ms).',
      'Strip Hari Libur & Rekap disembunyikan dari atas tabel layar dan dipindah ke menu lipat (tetap ikut cetak/ekspor).',
      'Toolbar tanggal dirampingkan & tumpang tindih badge room di tombol menu diperbaiki.'
    ],
    improvements: []
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
