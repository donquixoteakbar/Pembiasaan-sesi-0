// ==========================================
// V2.9.7 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 20 Desember 2026 • Pukul 14:00 WIB
// ==========================================
// Ringkasan pembaruan v2.9.7 (sudah terintegrasi di modul inti aplikasi):
//   1. Pemisahan ketat surah antar semester tanpa duplikat + menu Atur Sem 1 / Sem 2.
//   2. Ketiga room (Sem 1, Sem 2, Semua) bisa diedit langsung dengan urutan murid konsisten.
//   3. Aturan border animasi & warna emas (Mumtaz 100%) per room.
//   4. Anti long-press select & context menu pada UI (input/textarea tetap normal).
//   5. Tombol Back Android bertingkat & konfirmasi keluar aplikasi.
//   6. Buku Panduan format 1 bab = 1 halaman dengan kontrol ukuran huruf A-/A+.
// ==========================================
(function registerV297Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '2.9.7',
    file: 'js/v297-addon.js',
    date: '20 Desember 2026 • Pukul 14:00 WIB',
    title: 'Pemisahan Surah Tanpa Duplikat, 3 Room Editabel, Back Guard & Panduan 1 Bab/Halaman',
    modules: ['js/v295-semester.js', 'js/nav-guard.js', 'js/settings-guide.js', 'css/nav-guard.css'],
    features: [
      'Satu surah tidak boleh ganda di Sem 1 dan Sem 2 sekaligus, lengkap dengan menu pindah antar semester.',
      'Ketiga room (Sem 1, Sem 2, Semua) bisa diedit langsung dengan avatar, profil & urutan murid sama.',
      'Bingkai animasi & warna emas Mumtaz 100% hanya tampil pada room tempat murid tuntas.',
      'Perlindungan anti long-press highlight/context menu di area antarmuka aplikasi.',
      'Tombol Back Android bertingkat dengan konfirmasi keluar saat di Tabel utama.',
      'Buku Panduan 1 bab = 1 halaman lengkap dengan navigasi bab dan pengatur huruf A-/A+.'
    ],
    improvements: []
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
