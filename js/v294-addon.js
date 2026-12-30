// ==========================================
// V2.9.4 ADD-ON — CATATAN RILIS & REGISTRI MODUL
// Rilis: 19 Desember 2026 • Pukul 18:45 WIB
// ==========================================
// Ringkasan pembaruan v2.9.4 (sudah terintegrasi di modul inti aplikasi):
//   1. Aktivasi Instal Aplikasi (PWA) di Chrome Android & iOS.
//   2. Penambahan manifest.json (192x192 & 512x512 maskable, standalone, portrait).
//   3. Penambahan Service Worker (sw.js) offline-first dengan pengecualian API Cloud D1.
//   4. Pemasangan favicon PNG di index.html, lihat.html & wali.html.
// ==========================================
(function registerV294Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;
  const entry = {
    version: '2.9.4',
    file: 'js/v294-addon.js',
    date: '19 Desember 2026 • Pukul 18:45 WIB',
    title: 'Dukungan PWA (Manifest, Ikon, Service Worker & Favicon)',
    modules: ['manifest.json', 'sw.js', 'index.html', 'lihat.html', 'wali.html'],
    features: [
      'Instal sebagai aplikasi (Install app / Tambahkan ke layar utama) aktif di Chrome Android.',
      'manifest.json lengkap dengan warna tema #0284c7, ikon 192x192 & 512x512 (any + maskable).',
      'Service Worker sw.js offline-first: network-first untuk HTML/CSS/JS dan bypass penuh untuk API Cloud workers.dev.',
      'Favicon PNG buku Al-Qur\'an terpasang di index.html, lihat.html, dan wali.html.'
    ],
    improvements: []
  };
  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }
})();
