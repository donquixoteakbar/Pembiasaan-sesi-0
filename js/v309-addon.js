// ==========================================
// V3.0.9 ADD-ON — CATATAN RILIS & DOKUMENTASI TEKNIS LENGKAP (RILIS AKTIF)
// Rilis: 31 Desember 2026 • Pukul 15:41 WIB
// ==========================================
// Dokumen ini mencatat tautan pendek murid/wali via Cloudflare Worker "murid"
// serta penyelarasan rantai addon v3.0.9.
//
// -------------------------------------------------------------------------
// 1. TAUTAN PENDEK VIA CLOUDFLARE WORKER "murid" (worker/murid-link.mjs)
// -------------------------------------------------------------------------
//    • Menu Bagikan (js/v27-addon.js — bangunUrlLihat) kini menghasilkan:
//        - /m/<KODE>            → lihat.html#k=<KODE>&r=murid
//        - /w/<KODE>            → lihat.html#k=<KODE>&r=walikelas
//      dan Laporan Wali murid (js/fitur-tambahan.js — bangunUrlWali):
//        - /o/<KODE>/<ID-Murid> → wali.html#w=<KODE>&m=<ID>
//      Semua diawali https://murid.donquixoteakbar70.workers.dev.
//    • Worker hanya menjawab redirect 302 (Cache-Control: no-store) ke halaman
//      asli di GitHub Pages — TIDAK menyimpan data apa pun. /<KODE> tanpa
//      awalan dianggap peran murid; /murid/, /wali/, /ortu/ tersedia sebagai
//      bentuk panjang. Kode Jurnal divalidasi ketat (A-Z, 0-9, tanda hubung,
//      maks. 32 karakter) dan ID murid ([A-Za-z0-9_-]) untuk menolak tautan
//      jahat/open-redirect.
//    • Halaman tujuan sengaja tetap di origin GitHub Pages (sama dengan
//      aplikasi utama) agar Studio Profil (worker/studio.mjs hanya menerima
//      Origin github.io), cache offline PWA, dan data jurnal tetap berfungsi
//      persis seperti sebelumnya. Jangan memindahkan tujuan redirect ke
//      origin lain tanpa menyesuaikan Studio.
//    • Aplikasi utama guru TIDAK berpindah: tetap
//      https://donquixoteakbar.github.io/Pembiasaan-sesi-0/.
//
// -------------------------------------------------------------------------
// 2. KELENGKAPAN RANTAI ADD-ON (v2.6 → v3.0.9)
// -------------------------------------------------------------------------
//    • js/v309-addon.js ditambahkan berurutan di index.html dan CORE_ASSETS
//      sw.js; seluruh cache-busting (?v=3.0.9), CACHE_NAME
//      (jurnal-hafalan-v3.0.9), ASSET_VER header-anims, package.json, dan
//      pengujian otomatis (tests/jurnal.test.cjs) diselaraskan ke v3.0.9.
// ==========================================
(function registerV309Addon() {
  if (typeof window === 'undefined') return;
  const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
  window.JURNAL_ADDON_REGISTRY = reg;

  const entry = {
    version: '3.0.9',
    file: 'js/v309-addon.js',
    date: '31 Desember 2026 • Pukul 15:41 WIB',
    title: 'Tautan Murid & Wali Pendek via Cloudflare Worker "murid", Rantai Addon v3.0.9',
    active: true,
    modules: [
      'index.html',
      'lihat.html',
      'wali.html',
      'js/v27-addon.js',
      'js/fitur-tambahan.js',
      'js/config.js',
      'js/v292-addon.js',
      'js/header-anims.js',
      'js/studio-art.js',
      'js/studio-online.js',
      'js/studio-profil.js',
      'js/v309-addon.js',
      'worker/murid-link.mjs',
      'sw.js',
      'package.json',
      'tests/jurnal.test.cjs',
      'AI_GUIDE.md'
    ],
    storage: {
      cloudflare: 'Worker "murid" (murid.donquixoteakbar70.workers.dev): hanya redirect 302 tautan pendek ke GitHub Pages — tanpa penyimpanan data jurnal.',
      quranIndexedDB: 'JurnalQuran15DB (lokal saja, 0% Cloudflare)'
    },
    features: [
      'Menu Bagikan menghasilkan tautan pendek murid.donquixoteakbar70.workers.dev/m/<Kode> untuk murid dan /w/<Kode> untuk wali kelas; Laporan Wali murid memakai /o/<Kode>/<ID>.',
      'Tautan pendek langsung membuka lihat.html / wali.html lengkap di GitHub Pages; seluruh fitur read-only, Studio Profil & PWA tetap berfungsi persis seperti sebelumnya.',
      'Worker juga menerima /<KODE> tanpa awalan (dianggap peran murid) serta /murid/, /wali/, /ortu/ sebagai bentuk panjang awalan.'
    ],
    improvements: [
      'Pulihkan konfigurasi lengkap dan periksa isinya sebelum menyimpan cache. Sinkronkan halaman guru, murid, wali dan Studio.',
      'Tambahkan Salin tautan langsung dan panduan berbagi. Kode lama di luar format Worker otomatis memakai tautan langsung.',
      'Kode Jurnal divalidasi ketat di worker (A-Z, 0-9, tanda hubung, maks. 32 karakter) dan ID murid ([A-Za-z0-9_-]) untuk menolak tautan jahat; respons selalu Cache-Control: no-store.',
      'Rantai dokumen addon lengkap dari v2.6 hingga v3.0.9 (v309 ditambahkan di index.html & CORE_ASSETS sw.js).',
      'Seluruh cache-busting, Service Worker (jurnal-hafalan-v3.0.9), package.json, dan pengujian otomatis diselaraskan ke v3.0.9.'
    ],
    troubleshooting: {
      shortLinkDown: 'Bila tautan pendek gagal dibuka, murid tetap bisa masuk lewat tautan lama (lihat.html#k=KODE&r=murid) atau membuka lihat.html#hafalan lalu memasukkan Kode Kelas secara manual.',
      oldLinks: 'Tautan panjang lama tidak diubah dan tetap berfungsi; guru cukup membagikan ulang lewat menu Bagikan agar mendapat versi pendeknya.'
    }
  };

  if (!reg.some((item) => item && item.version === entry.version)) {
    reg.push(entry);
  }

  window.JHP_V309_INFO = entry;
})();
