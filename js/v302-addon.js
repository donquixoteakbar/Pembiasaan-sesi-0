// ==========================================
// V3.0.2 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 26 Desember 2026 • Pukul 19:33 WIB
// ==========================================
// Ringkasan pembaruan v3.0.2 (sudah terintegrasi di modul inti aplikasi):
//   1. Auto Fullscreen global di mode penilaian (Tabel & Mode Simak).
//   2. Penghapusan simbol X (note) dari siklus nilai, legenda cetak & setelan keterangan nilai.
//   3. Tab baru Absensi di navigasi bawah (5 tab simetris: Tabel, Simak, Absensi, Bagikan, Setelan).
//   4. Halaman Absensi Harian lengkap (H/S/I/A/D + catatan singkat per murid per tanggal).
//   5. Sinkronisasi status D (Dispensasi) di semua tabel, Mode Simak & Profil Rapor Murid.
//   6. Perbaikan duplikat Al-Fajr (placeholder Seg 1..Seg 9) & tombol Hapus surah per semester.
//   7. Pembaruan tepat 8 opsi Jabatan di Lembaga untuk pendaftaran pimpinan.
//   8. Audit & pelengkapan Buku Panduan pengguna.
// ==========================================
(function registerV302Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '3.0.2',
    file: 'js/v302-addon.js',
    date: '26 Desember 2026 • Pukul 19:33 WIB',
    title: 'Auto Fullscreen Tabel/Simak, Hapus X, Tab Absensi H/S/I/A/D, Anti-Duplikat & 8 Jabatan',
    modules: ['index.html', 'css/main.css', 'js/table-simak.js', 'js/v295-semester.js', 'js/auth-portals.js', 'js/panduan-data.js'],
    features: [
      'Auto Fullscreen otomatis saat berinteraksi di Tabel atau Mode Simak (aman bagi input/select/textarea).',
      'Siklus nilai menjadi kosong → ✓ → B → -b → kosong tanpa simbol X (note).',
      'Navigasi bawah 5 tab simetris dengan halaman Absensi Harian (H/S/I/A/D + catatan per tanggal).',
      'Status D (Dispensasi) tersinkronisasi di tabel utama, Sem 1/Sem 2/Semua, Mode Simak & profil murid.',
      'Deduplikasi surah placeholder (mis. Al-Fajr Seg 1..9) & tombol Hapus surah pada modal pembagian semester.',
      'Daftar Jabatan di Lembaga diperbarui menjadi 8 pilihan + opsi teks untuk Jabatan Lain.'
    ],
    improvements: [
      'Audit keamanan tanpa akun pimpinan dummy/hardcoded.',
      'Pembaruan menyeluruh Buku Panduan (js/panduan-data.js).'
    ]
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
