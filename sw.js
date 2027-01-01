// ==========================================
// SERVICE WORKER — JURNAL HAFALAN AL-QUR'AN PRO (v3.0.9)
// ==========================================
// Tujuan: mengaktifkan "Instal Aplikasi" (PWA) di Chrome Android/desktop
// dan membuat aplikasi tetap terbuka saat koneksi internet terputus.
//
// Strategi cache:
//   1. HTML, JS, CSS & manifest  → NETWORK-FIRST: selalu minta versi terbaru
//      ke jaringan dulu supaya pembaruan versi cepat masuk; bila jaringan
//      gagal barulah memakai salinan cache (fallback offline).
//   2. API Cloudflare Worker (*.workers.dev) & SEMUA request non-GET
//      → TIDAK PERNAH disentuh/di-cache: data jurnal & sinkronisasi D1
//      selalu segar langsung ke jaringan.
//   3. Aset statis lain (ikon, avatar, foto, font & pustaka CDN)
//      → STALE-WHILE-REVALIDATE: tampil instan dari cache, diperbarui
//      diam-diam di latar belakang.
//   4. Navigasi gagal total (offline & belum pernah dibuka) → halaman
//      "Coba Lagi" yang ramah, bukan layar kosong/error teknis.
//
// Naikkan CACHE_NAME mengikuti APP_VERSION setiap rilis → cache lama
// otomatis dibuang saat activate, sehingga tidak menumpuk di perangkat.
// ==========================================

const CACHE_NAME = 'jurnal-hafalan-v3.0.9';

// Aset inti yang dipasang sejak awal agar aplikasi guru bisa dibuka offline.
// (Halaman baca-saja lihat.html & wali.html tidak di-precache karena hanya
//  dimuat lewat tautan guru — otomatis di-cache networkFirst saat pertama
//  kali dikunjungi. Ikon aplikasi dilayani worker ikon lintas-origin —
//  Chrome mengambilnya langsung saat install, jadi tidak di-pra-cache di sini.)
const CONFIG_URL = 'js/config.js?v=3.0.9&rev=2';
const CORE_ASSETS = [
  './',
  'index.html',
  'studio.html',
  'css/studio.css',
  'js/studio-art.js',
  'js/studio-online.js',
  'js/studio-rules.js',
  'js/studio-editor.js',
  'js/studio-profil.js',
  'assets/studio/font.ttf',
  'assets/avatars/murid/cewek/studio-20.webp',
  'assets/avatars/murid/cewek/studio-22.webp',
  'assets/avatars/murid/cowok/studio-21.webp',
  'assets/avatars/murid/cowok/studio-23.webp',
  ...Array.from({length:6},(_,i)=>'assets/studio/set'+i+'.webp'),
  ...Array.from({length:24},(_,i)=>'assets/studio/a'+i+'.webp'),
  'manifest.json',
  'css/main.css',
  'css/print.css',
  'css/export-fix.css',
  'css/nav-guard.css',
  'css/themes.css',
  'css/v26-addon.css',
  'css/v28-addon.css',
  'css/header-anims.css',
  CONFIG_URL,
  'js/ummi-data.js',
  'js/storage.js',
  'js/mushaf.js',
  'js/quran-mushaf15.js',
  'js/table-simak.js',
  'js/export-print.js',
  'js/panduan-data.js?v=3.0.9',
  'js/settings-guide.js?v=3.0.9',
  'js/profile-rekap.js',
  'js/fitur-tambahan.js',
  'js/app.js',
  'js/auth-portals.js',
  'js/v26-addon.js',
  'js/v27-addon.js',
  'js/v28-addon.js',
  'js/v29-addon.js',
  'js/v292-addon.js',
  'js/v292-readonly.js',
  'js/v293-addon.js',
  'js/v294-addon.js',
  'js/v295-semester.js',
  'js/v296-addon.js',
  'js/v297-addon.js',
  'js/v2910-addon.js',
  'js/v300-addon.js',
  'js/v301-addon.js',
  'js/v302-addon.js',
  'js/v303-addon.js',
  'js/v304-addon.js',
  'js/v305-addon.js',
  'js/v306-addon.js',
  'js/v307-addon.js',
  'js/v308-addon.js',
  'js/v309-addon.js',
  'js/nav-guard.js',
  'js/header-anims.js',
  'assets/header-anims/index.json'
];

// Rilis 3.0.9 sempat berisi komentar dan PLACEHOLDER dengan status HTTP 200.
// Jangan sampai salinan itu menggantikan konfigurasi offline yang valid.
async function ambilKonfigurasi(req) {
  const response = await fetch(req);
  const source = response.ok ? await response.clone().text() : '';
  if (!/^const APP_VERSION\s*=/m.test(source) || !/^const CHANGELOG_DATA\s*=/m.test(source) ||
      /^PLACEHOLDER\s*$/m.test(source)) {
    throw new Error('Konfigurasi jurnal belum lengkap');
  }
  return response;
}

// ============ INSTALL: pasang aset inti ============
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        // cache: 'reload' = ambil langsung dari jaringan, bukan cache HTTP lama
        CORE_ASSETS.map(async (url) => {
          const req = new Request(url, { cache: 'reload' });
          if (url === CONFIG_URL) return cache.put(req, await ambilKonfigurasi(req));
          return cache.add(req);
        })
      ))
      .then(() => self.skipWaiting())
  );
});

// ============ ACTIVATE: buang cache versi lama ============
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((kunci) => Promise.all(
        kunci.filter((k) => /^jurnal-hafalan-v\d+\.\d+\.\d+$/.test(k) && k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// ============ FETCH ============
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // (1) Non-GET (POST/PUT sinkronisasi D1, upload, dsb.) → JANGAN disentuh
  //     sama sekali: tanpa respondWith browser mengirim langsung ke jaringan
  //     dan responsnya tidak pernah masuk cache.
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  // (2) API Cloudflare Worker (D1) → SELALU jaringan murni, tanpa cache apa pun.
  if (url.hostname === 'workers.dev' || url.hostname.endsWith('.workers.dev')) return;

  if (url.hostname === 'www.mp3quran.net') return; // hanya unduhan manual IndexedDB
  if (url.hostname === 'api.quran.com' || url.hostname === 'api.alquran.cloud') return; // unduhan Juz offline di IndexedDB JurnalQuran15DB
  if (url.origin !== self.location.origin) {
    // (3) CDN pihak ketiga (font, Three.js, jsPDF, html2canvas, QRCode)
    event.respondWith(staleWhileRevalidate(req));
    return;
  }

  const namaFile = url.pathname.split('/').pop() || '';
  const isHTML = (req.mode === 'navigate') || namaFile.endsWith('.html');
  const isKode = isHTML || namaFile === '' ||
    namaFile.endsWith('.js') || namaFile.endsWith('.css') || namaFile.endsWith('.json');

  if (isKode) {
    // (4) HTML / JS / CSS / manifest same-origin → network-first
    event.respondWith(networkFirst(req, isHTML));
    return;
  }

  // (5) Aset statis lain (avatar, foto murid) → stale-while-revalidate
  event.respondWith(staleWhileRevalidate(req));
});

// ---------- Helper: network-first (kode & halaman) ----------
async function networkFirst(req, isHalaman) {
  const cache = await caches.open(CACHE_NAME);
  try {
    // Halaman 3.0.9 yang masih tersimpan tanpa rev juga memakai salinan baru.
    const config = new URL(CONFIG_URL, self.registration.scope);
    const url = new URL(req.url);
    const isConfig = url.pathname === config.pathname && url.searchParams.get('v') === config.searchParams.get('v');
    if (isConfig) req = new Request(config.href, { cache: 'no-cache' });
    const segar = isConfig ? await ambilKonfigurasi(req) : await fetch(req);
    if (segar && segar.ok) {
      // Request mode 'navigate' tidak boleh dipakai sebagai kunci cache.put
      const kunci = (req.mode === 'navigate')
        ? new Request(req.url, { method: 'GET' })
        : req;
      await cache.put(kunci, segar.clone()).catch(() => {});
    }
    return segar;
  } catch (e) {
    const url = new URL(req.url);
    const versiAktif = url.searchParams.get('v') === CACHE_NAME.split('-v').pop();
    const asetInti = CORE_ASSETS.some(path => new URL(path, self.registration.scope).pathname === url.pathname);
    const tersimpan = await cache.match(req) ||
      (versiAktif && asetInti ? await cache.match(url.origin + url.pathname) : null);
    if (tersimpan) return tersimpan;
    if (isHalaman) {
      const beranda = (await cache.match('./')) || (await cache.match('index.html'));
      if (beranda) return beranda;
      return halamanOffline();
    }
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

// ---------- Helper: stale-while-revalidate (aset statis) ----------
async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE_NAME);
  const tersimpan = await cache.match(req);
  const segarkan = fetch(req)
    .then((res) => {
      // res.type 'opaque' (CDN tanpa CORS) pun sah untuk disimpan
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);
  if (tersimpan) return tersimpan;
  const res = await segarkan;
  if (res) return res;
  return new Response('', { status: 504, statusText: 'Offline' });
}

// ---------- Helper: halaman offline ramah ----------
function halamanOffline() {
  return new Response(
    '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<title>Offline — Jurnal Hafalan</title></head>' +
    '<body style="font-family:system-ui,-apple-system,sans-serif;background:#f1f5f9;color:#0f172a;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;">' +
    '<div style="max-width:420px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;text-align:center;box-shadow:0 4px 16px rgba(15,23,42,0.08);">' +
    '<div style="font-size:44px;">📶</div>' +
    '<h1 style="font-size:18px;margin:8px 0 4px 0;">Belum ada koneksi internet</h1>' +
    '<p style="font-size:13px;color:#64748b;line-height:1.6;margin:0 0 16px 0;">Jurnal Hafalan belum bisa memuat data terbaru. Periksa koneksi internet Anda, lalu muat ulang halaman — catatan tersimpan aman di perangkat &amp; Cloud.</p>' +
    '<button onclick="location.reload()" style="background:#0284c7;color:#fff;border:none;border-radius:12px;padding:10px 22px;font-size:14px;font-weight:700;">🔄 Coba Lagi</button>' +
    '</div></body></html>',
    {
      status: 503,
      statusText: 'Offline',
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
    }
  );
}
