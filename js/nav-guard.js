// ==========================================
// PENJAGA MENU BAWAH (ANTI-HILANG) — v2.7.0
// Sejak v2.7.0 menu bawah DIPAKU PERMANEN ke dasar layar lewat css/nav-guard.css
// (position: fixed), sehingga tidak mungkin lagi terdorong keluar layar oleh
// salah ukur 100vh/100dvh di WebView Android.
// Modul ini kini menjadi jaring pengaman cadangan: bila karena sebab apa pun
// menu masih jatuh di luar area terlihat, body diberi class "nav-float".
// Dimuat SETELAH app.js (lihat index.html).
// ==========================================

function jagaMenuBawah() {
  const nav = document.querySelector('.bottom-nav');
  const mainApp = document.getElementById('mainApp');
  if (!nav || !mainApp || mainApp.classList.contains('hidden') ||
      document.body.classList.contains('fullscreen-mode')) {
    document.body.classList.remove('nav-float');
    return;
  }
  const vv = window.visualViewport;
  const visibleBottom = vv ? (vv.height + (vv.offsetTop || 0)) : window.innerHeight;
  const r = nav.getBoundingClientRect();
  const hilang = r.height > 0 && (r.bottom > visibleBottom + 4 || r.top > visibleBottom);
  document.body.classList.toggle('nav-float', hilang);
}

(function pasangPenjagaMenuBawah() {
  const cek = () => jagaMenuBawah();
  window.addEventListener('resize', cek);
  window.addEventListener('orientationchange', cek);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', cek);
    window.visualViewport.addEventListener('scroll', cek);
  }

  // Pemeriksaan berkala 10 detik pertama (WebView kadang telat mengukur ulang)
  let n = 0;
  const t = setInterval(() => {
    jagaMenuBawah();
    if (++n >= 20) clearInterval(t);
  }, 500);

  // Bungkus masukKeAplikasi & toggleFullscreenMode agar penjaga ikut bekerja
  // setiap kali aplikasi masuk/keluar mode layar penuh (tanpa mengubah app.js)
  const bungkus = (nama) => {
    const asli = window[nama];
    if (typeof asli !== 'function' || asli._denganPenjaga) return;
    const berpenjaga = function(...args) {
      const hasil = asli.apply(this, args);
      setTimeout(cek, 60);
      setTimeout(cek, 700);
      setTimeout(cek, 2000);
      return hasil;
    };
    berpenjaga._denganPenjaga = true;
    window[nama] = berpenjaga;
  };
  bungkus('masukKeAplikasi');
  bungkus('toggleFullscreenMode');
})();
