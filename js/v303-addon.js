// ==========================================
// V3.0.3 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 29 Desember 2026 • Pukul 18:05 WIB
// ==========================================
// Ringkasan pembaruan v3.0.3 (sudah terintegrasi di modul inti aplikasi):
//   1. Fix darurat riwayat progres per tanggal: getAllMarksMerged(cls, maxDate) &
//      nilaiTerbaikGabungan(cls, maxDate) hanya membaca tanggal ymd <= activeDate.
//   2. Penghapusan hapus nilai retroaktif (clearMarkKeyAllHistories / hapusKunciSemuaHistory)
//      saat ketuk/ubah/kosongkan sel; penulisan hanya berlaku pada tanggal aktif.
//   3. Konsistensi filter tanggal di tabel utama, Sem 1, Sem 2, Semua, Simak & Profil Rapor.
//   4. Perbaikan salinNilaiSurahAntarHistory() agar mempertahankan tanggal asli tiap nilai.
//   5. Hardening tanggal syncExtraToSurahs() (dukung tgl/date YYYY-MM-DD valid tanpa fallback hari ini).
// ==========================================
(function registerV303Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '3.0.3',
    file: 'js/v303-addon.js',
    date: '29 Desember 2026 • Pukul 18:05 WIB',
    title: 'Fix Darurat Riwayat Progres Per Tanggal (ymd <= activeDate)',
    modules: ['js/table-simak.js', 'js/v295-semester.js', 'js/v26-addon.js', 'js/profile-rekap.js'],
    features: [
      'Pembacaan progres di semua mode difilter kronologis ketat untuk tanggal ymd <= activeDate.',
      'Pengosongan/perubahan sel hanya menulis penanda kosong ("") pada tanggal aktif tanpa menghapus riwayat lama.',
      'Filter currentDate diteruskan konsisten ke renderTabel, Mode Simak, Sem 1/Sem 2/Semua, dan Profil Rapor Murid.',
      'salinNilaiSurahAntarHistory() mempertahankan tanggal asli tiap nilai antar semester.',
      'syncExtraToSurahs() hanya mempromosikan entri dengan tanggal tgl/date YYYY-MM-DD yang valid.'
    ],
    improvements: [
      'Seluruh data history tanggal lama di perangkat & cadangan JSON tetap utuh 100%.'
    ]
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
