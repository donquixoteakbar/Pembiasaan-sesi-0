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

// ==========================================
// v2.9.7: MATIKAN MENU KLIK KANAN / TAHAN (CONTEXT MENU)
// Kecuali pada kolom input, textarea, select, atau elemen editable.
// ==========================================
(function pasangAntiContextMenu() {
  document.addEventListener('contextmenu', function (e) {
    const t = e.target;
    if (t && (
      t.tagName === 'INPUT' ||
      t.tagName === 'TEXTAREA' ||
      t.tagName === 'SELECT' ||
      t.isContentEditable ||
      (t.closest && t.closest('input, textarea, select, [contenteditable="true"]'))
    )) return;
    e.preventDefault();
  });
})();

// ==========================================
// v2.9.7: TOMBOL BACK ANDROID BERTINGKAT + KONFIRMASI KELUAR
// 1. Jika dialog konfirmasi keluar terbuka -> tutup (tetap di aplikasi).
// 2. Jika ada modal terbuka -> mundur 1 tingkat lewat #btnModalBack bila ada,
//    atau tutup modal kembali ke Tabel.
// 3. Jika mode layar penuh aktif -> keluar dari layar penuh.
// 4. Jika sudah di root Tabel utama -> munculkan konfirmasi
//    "Yakin ingin keluar dari aplikasi?" dengan tombol "Ya, Keluar" & "Tidak".
// ==========================================
(function pasangPenjagaBackAndroid() {
  let _izinkanKeluar = false;
  let _sentinelTerpasang = false;

  function pasangSentinel() {
    if (_izinkanKeluar) return;
    try {
      if (!history.state || !history.state.jhpGuard) {
        history.pushState({ jhpGuard: true, ts: Date.now() }, '');
      }
      _sentinelTerpasang = true;
    } catch (e) {}
  }

  function tutupDialogKeluar() {
    const el = document.getElementById('jhpExitConfirm');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function tampilDialogKeluar() {
    if (document.getElementById('jhpExitConfirm')) return;
    const overlay = document.createElement('div');
    overlay.id = 'jhpExitConfirm';
    overlay.className = 'exit-confirm-overlay';

    const box = document.createElement('div');
    box.className = 'exit-confirm-box';

    const judul = document.createElement('h4');
    judul.textContent = 'Yakin ingin keluar dari aplikasi?';

    const desk = document.createElement('p');
    desk.textContent = 'Perubahan terakhir Anda sudah tersimpan otomatis di jurnal.';

    const actions = document.createElement('div');
    actions.className = 'exit-confirm-actions';

    const btnTidak = document.createElement('button');
    btnTidak.type = 'button';
    btnTidak.className = 'exit-confirm-btn-stay';
    btnTidak.textContent = 'Tidak';
    btnTidak.addEventListener('click', function () {
      tutupDialogKeluar();
      pasangSentinel();
    });

    const btnYa = document.createElement('button');
    btnYa.type = 'button';
    btnYa.className = 'exit-confirm-btn-leave';
    btnYa.textContent = 'Ya, Keluar';
    btnYa.addEventListener('click', function () {
      _izinkanKeluar = true;
      tutupDialogKeluar();
      try { history.back(); } catch (e) {}
    });

    actions.appendChild(btnTidak);
    actions.appendChild(btnYa);
    box.appendChild(judul);
    box.appendChild(desk);
    box.appendChild(actions);
    overlay.appendChild(box);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) {
        tutupDialogKeluar();
        pasangSentinel();
      }
    });
    document.body.appendChild(overlay);
  }

  // Pasang sentinel saat halaman siap & setiap kali masuk ke aplikasi utama
  pasangSentinel();
  const asliMasuk = window.masukKeAplikasi;
  if (typeof asliMasuk === 'function' && !asliMasuk._denganBackGuard) {
    const wrapped = function () {
      const res = asliMasuk.apply(this, arguments);
      setTimeout(pasangSentinel, 80);
      return res;
    };
    wrapped._denganBackGuard = true;
    window.masukKeAplikasi = wrapped;
  }

  window.addEventListener('popstate', function () {
    if (_izinkanKeluar) return;

    // 1. Jika dialog konfirmasi keluar sedang terbuka -> tutup & tetap di app
    if (document.getElementById('jhpExitConfirm')) {
      tutupDialogKeluar();
      pasangSentinel();
      return;
    }

    // 2. Jika ada modal/dialog terbuka -> mundur 1 tingkat atau tutup modal
    const modal = document.getElementById('modalOverlay');
    if (modal && modal.classList.contains('show')) {
      const backBtn = document.getElementById('btnModalBack');
      if (backBtn && !backBtn.classList.contains('hidden') && typeof backBtn.onclick === 'function') {
        backBtn.onclick();
      } else if (typeof tutupModal === 'function') {
        tutupModal();
      } else {
        modal.classList.remove('show', 'center-modal');
      }
      pasangSentinel();
      return;
    }

    // 3. Jika sedang di mode layar penuh -> keluar dari layar penuh dulu
    if (document.body.classList.contains('fullscreen-mode') && typeof toggleFullscreenMode === 'function') {
      toggleFullscreenMode();
      pasangSentinel();
      return;
    }

    // 4. Jika berada di root Tabel utama -> tampilkan konfirmasi keluar
    const mainApp = document.getElementById('mainApp');
    if (mainApp && !mainApp.classList.contains('hidden')) {
      tampilDialogKeluar();
      pasangSentinel();
      return;
    }

    // Di layar awal (auth), tetap lindungi agar tidak sengaja keluar jika sentinel aktif
    if (_sentinelTerpasang) {
      tampilDialogKeluar();
      pasangSentinel();
    }
  });
})();
