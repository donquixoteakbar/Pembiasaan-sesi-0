// ==========================================
// V2.9.6 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 20 Desember 2026 • Pukul 12:25 WIB
// ==========================================
// Ringkasan pembaruan v2.9.6 (sudah terintegrasi di modul inti aplikasi):
//   1. Fix carry-over kosong: nilai terbaik per blok disuntikkan ke hari pertama semester baru.
//   2. Fix surah Semester 1 terbawa ke semester baru + dialog Tambah Surah cepat.
//   3. 3-mode pemilih semester di atas tabel (Sem Aktif, Arsip Sem 1, Semua Sem 1 | Sem 2).
//   4. Sekat vertikal tipis antar surah & sekat tebal berlabel SEM 1 | SEM 2.
//   5. Tombol Undo dipindah ke ikon toolbar atas tabel (#btnUndoToolbar) & toast tipis 5 dtk.
//   6. Pemulihan cadangan JSON mempertahankan struktur metaSemester, arsipSemester & carryOverSemester.
// ==========================================
(function registerV296Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '2.9.6',
    file: 'js/v296-addon.js',
    date: '20 Desember 2026 • Pukul 12:25 WIB',
    title: 'Fix Carry-Over, 3-Mode Semester, Sekat Tabel & Toolbar Undo',
    modules: ['js/v295-semester.js', 'js/table-simak.js', 'js/storage.js', 'css/main.css'],
    features: [
      'Nilai terbaik per blok carry-over disuntikkan otomatis ke hari pertama semester baru.',
      'Target surah semester baru hanya memuat surah carry-over + dialog Tambah Surah cepat.',
      '3-mode pemilih semester: Sem Aktif, Arsip Sem 1, dan Semua (Sem 1 | Sem 2).',
      'Garis sekat tipis 2px antar surah dan sekat tebal 4px berlabel SEM 1 | SEM 2.',
      'Tombol Undo mengambang dipindah ke ikon #btnUndoToolbar dan toast tipis 5 detik.',
      'Impor/pulihkan JSON mempertahankan metaSemester, arsipSemester, dan carryOverSemester.'
    ],
    improvements: []
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
