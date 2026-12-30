// ==========================================
// V2.9.3 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 19 Desember 2026 • Pukul 11:00 WIB
// ==========================================
// Ringkasan pembaruan v2.9.3 (sudah terintegrasi di modul inti aplikasi):
//   1. Perbaikan kritis Simak Ekstra pada 17 surah bertanda petik (Al-A'la, Ali 'Imran,
//      An-Nisa', Saba', dll.) memakai atribut data-* (bebas SyntaxError).
//   2. Halaman murid & wali (lihat.html / wali.html) bebas loop render ulang pada
//      kartu Info Hari Libur & Jam Kosong.
//   3. Pengamanan escapeHTML (anti-XSS) untuk alasan hari libur / jam kosong di
//      halaman baca-saja serta indikator "+N entri lainnya".
// ==========================================
(function registerV293Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '2.9.3',
    file: 'js/v293-addon.js',
    date: '19 Desember 2026 • Pukul 11:00 WIB',
    title: 'Perbaikan Simak Ekstra Apostrof, Anti-Loop Kartu Libur & escapeHTML',
    modules: ['js/v28-addon.js', 'js/v292-readonly.js'],
    features: [
      'Chip blok ayat Bank Ummi & tombol Semua blok mengirim nama surah lewat atribut data-* (aman untuk surah bertanda petik).',
      'Kartu Info Hari Libur & Jam Kosong di halaman murid & wali hanya ditulis ulang bila HTML berubah.',
      'Alasan hari libur / jam kosong di-escape (escapeHTML) untuk mencegah XSS dan diberi indikator +N entri lainnya.'
    ],
    improvements: []
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
