// ==========================================
// V3.0.0 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 25 Desember 2026 • Pukul 22:16 WIB
// ==========================================
// Ringkasan pembaruan v3.0.0 (sudah terintegrasi di modul inti aplikasi):
//   1. Sinkronisasi / promosi otomatis universal extraSetoran ke tabel surah utama.
//   2. Aturan cakupan penuh rentang ayat & aman tanpa menimpa nilai manual guru (idempoten).
//   3. Hitung ulang badge ekstra unik per room berdasarkan sisa surah di luar target room aktif.
//   4. Pemindahan tombol Room (Sem 1 | Sem 2 | Semua) ke dalam menu lipat atas tabel.
//   5. Pencatatan aturan penomoran versi desimal MAJOR.MINOR.PATCH (maks. 9 per digit PATCH/MINOR).
// ==========================================
(function registerV300Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '3.0.0',
    file: 'js/v300-addon.js',
    date: '25 Desember 2026 • Pukul 22:16 WIB',
    title: 'Promosi Otomatis extraSetoran Universal, Badge Unik Per Room & Menu Room Lipat',
    modules: ['js/v295-semester.js', 'js/table-simak.js', 'js/config.js', 'css/main.css'],
    features: [
      'Promosi otomatis extraSetoran ke tabel surah utama cocok via surahNum atau normalisasi nama surah.',
      'Penggabungan interval ayat (mis. 1-10, 5, 1-selesai) hanya mengisi kolom bila cakupan penuh tanpa menimpa nilai manual.',
      'Badge ekstra menghitung surah unik di luar target room aktif.',
      'Menu Room (Sem 1 | Sem 2 | Semua) dipindah ke dalam menu lipat dengan indikator ringkas di tombol menu.'
    ],
    improvements: [
      'Aturan penomoran versi desimal MAJOR.MINOR.PATCH dicatat resmi di js/config.js.'
    ]
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
