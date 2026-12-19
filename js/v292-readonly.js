// ==========================================
// V2.9.2 READONLY ADDON — lihat.html & wali.html (halaman baca-saja)
// Dimuat otomatis lewat injeksi config.js (tidak mengubah HTML).
//  1. Kartu info ramah "Hari Libur & Jam Kosong" (lapis guru + lapis pimpinan)
//  2. Tombol "Coba Lagi" pada kartu error (bukan layar error teknis)
//  3. Hormati prefers-reduced-motion + fallback warna --green2/--paper2
//  4. v2.9.3: ANTI-LOOP — observer #app tidak lagi memicu dirinya sendiri
//     (HTML kartu dibandingkan dulu; tulis DOM hanya bila berubah + pengamat
//     diputus/flag penjaga saat modul menulis) dan semua teks pengguna
//     (f.alasan → e.teks) di-escapeHTML sebelum masuk kartu.innerHTML (XSS).
// Data diambil dari: state jurnal halaman (kalenderKelas) + baris LEMBAGA_META_<kode>
// (fetch langsung ke Worker) + cermin localStorage 'jhpMetaKalender_<kode>'.
// ==========================================
(function v292ReadonlyInit() {
  const halaman = (location.pathname.split('/').pop() || '').toLowerCase();
  const isWali = halaman.indexOf('wali.html') !== -1;
  const isLihat = halaman.indexOf('lihat.html') !== -1;
  if (!isWali && !isLihat) return;

  // 1) Gaya: fallback variabel + hormati reduce motion (bingkai avatar jadi statis)
  const style = document.createElement('style');
  style.id = 'v292GayaRo';
  style.textContent = `
    :root { --green2: #16a34a; --paper2: #eef2f6; }
    .v292-chip { display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:700; padding:4px 9px; border-radius:99px; border:1px solid; }
    .v292-chip-efektif { background:#dcfce7; color:#166534; border-color:#86efac; }
    .v292-chip-libur { background:#dbeafe; color:#1e40af; border-color:#93c5fd; }
    .v292-chip-jamkosong { background:#ffedd5; color:#9a3412; border-color:#fdba74; }
    @media (prefers-reduced-motion: reduce) {
      .avb-ring, .avb-deco, .avb-glow, .avb-inner, .avb-inner > img { animation:none !important; transition:none !important; }
    }
  `;
  document.head.appendChild(style);

  function dapatState() {
    if (isWali) return window._rowState || null;
    try { return (typeof _state !== 'undefined') ? _state : null; } catch (e) { return null; }
  }

  function dapatKode() {
    const st = dapatState();
    return st && st.kodeLembaga ? String(st.kodeLembaga).trim().toUpperCase() : '';
  }

  function dapatMeta() {
    // Prioritas hasil fetch langsung, lalu cermin localStorage (offline)
    if (window.v292MetaKalenderRo) return window.v292MetaKalenderRo;
    try {
      const kode = dapatKode();
      if (!kode) return null;
      const c = localStorage.getItem('jhpMetaKalender_' + kode);
      if (c) return JSON.parse(c);
    } catch (e) { /* abaikan */ }
    return null;
  }

  // Tarik kalender lembaga langsung dari Cloudflare Worker (baca-saja tidak memuat storage.js)
  async function tarikMetaLive() {
    const kode = dapatKode();
    if (!kode || typeof CLOUD_API_URL === 'undefined') return;
    try {
      const res = await fetch(String(CLOUD_API_URL).replace(/\/+$/, ''), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'load', syncId: 'LEMBAGA_META_' + kode })
      });
      const data = await res.json().catch(function () { return null; });
      if (!res.ok || !data || data.ok === false) return;
      const meta = data.state || data.payload || null;
      const kal = meta && meta.kalenderLembaga ? meta.kalenderLembaga : null;
      if (kal) {
        window.v292MetaKalenderRo = kal;
        try { localStorage.setItem('jhpMetaKalender_' + kode, JSON.stringify(kal)); } catch (e) { /* abaikan */ }
        pasangKartu();
      }
    } catch (e) { /* offline: pakai cermin */ }
  }

  const V292_JENIS_RO = {
    libur:     { emoji: '🌸', label: 'Hari Libur' },
    jamkosong: { emoji: '⏰', label: 'Jam Kosong' },
    ganti:     { emoji: '🔁', label: 'Sesi Pengganti' }
  };

  function dalamRentang(ymd, mulai, selesai) {
    const akhir = selesai || mulai;
    return String(ymd) >= String(mulai) && String(ymd) <= String(akhir);
  }

  function labelRentang(mulai, selesai) {
    const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    function pendek(ymd) {
      const p = String(ymd).split('-');
      return parseInt(p[2], 10) + ' ' + (bulan[parseInt(p[1], 10) - 1] || p[1]);
    }
    if (!selesai || selesai === mulai) return pendek(mulai);
    return pendek(mulai) + ' – ' + pendek(selesai);
  }

  function kumpulEntri() {
    const st = dapatState();
    if (!st) return [];
    const hariIni = (function () {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    })();
    const entri = [];
    // Lapis guru (data jurnal kelas — ikut sinkron D1 class row)
    const flags = (st.kalenderKelas && Array.isArray(st.kalenderKelas.libur)) ? st.kalenderKelas.libur : [];
    flags.forEach(function (f) {
      if (!f) return;
      const j = V292_JENIS_RO[f.jenis] || V292_JENIS_RO.libur;
      entri.push({
        mulai: f.mulai, selesai: f.selesai || f.mulai,
        teks: j.emoji + ' ' + j.label + ' (Guru)' + (f.alasan ? ': ' + f.alasan : ''),
        kunci: (f.selesai || f.mulai) >= hariIni ? 0 : 1
      });
    });
    // Lapis pimpinan (LEMBAGA_META)
    const meta = dapatMeta() || {};
    const liburPim = Array.isArray(meta.libur) ? meta.libur : [];
    liburPim.forEach(function (f) {
      if (!f) return;
      entri.push({
        mulai: f.mulai, selesai: f.selesai || f.mulai,
        teks: '🌸 Libur Madrasah (Pimpinan)' + (f.alasan ? ': ' + f.alasan : ''),
        kunci: (f.selesai || f.mulai) >= hariIni ? 0 : 1
      });
    });
    const nonSesi = (meta.nonSesi && Array.isArray(meta.nonSesi.hari)) ? meta.nonSesi.hari : [];
    if (nonSesi.length) {
      const nama = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      entri.push({
        mulai: '', selesai: '',
        teks: '⏰ Hari Non-Sesi Rutin (Pimpinan): ' + nonSesi.map(function (h) { return nama[h] || h; }).join(', '),
        kunci: 0, rutin: true
      });
    }
    entri.sort(function (a, b) { return a.kunci - b.kunci || (b.mulai || '').localeCompare(a.mulai || ''); });
    return entri;
  }

  // ---- Pengaman anti-loop & sanitasi (v2.9.3) ----
  // Observer yang menulis ke #app sendiri bisa memicu dirinya terus-menerus:
  // pasangKartu lama selalu hapus + pasang ulang kartu → mutasi → observer
  // → pasangKartu lagi (tiap 250 ms) sehingga halaman beku & boros CPU.
  // Penangkalnya dua lapis:
  //   1. Bandingkan HTML lama vs baru — tulis DOM HANYA bila benar-benar berubah.
  //   2. Saat modul ini menulis ke #app, observer diputus sesaat (disconnect)
  //      lalu dipasang kembali, ditambah flag penjaga sedangMenulis.
  let pengamatAktif = null;    // referensi observer (diisi di blok pantau di bawah)
  let targetPengamat = null;   // elemen #app yang dipantau
  let htmlKartuTerakhir = '';  // HTML kartu yang terakhir benar-benar ditulis
  let sedangMenulis = false;   // flag penjaga: true selagi modul menulis ke #app

  function escapeHTML(s) {
    if (s === null || s === undefined) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function denganPengamatDiam(fn) {
    if (pengamatAktif) pengamatAktif.disconnect();
    sedangMenulis = true;
    try { fn(); }
    finally {
      sedangMenulis = false;
      if (pengamatAktif && targetPengamat) {
        pengamatAktif.observe(targetPengamat, { childList: true, subtree: true });
      }
    }
  }

  function pasangKartu() {
    const app = targetPengamat || document.getElementById('app');
    if (!app) return;

    // 2) Kartu error ramah + tombol Coba Lagi (tulis dengan pengaman anti-loop)
    const err = app.querySelector('.err');
    if (err && !err.querySelector('.v292-retry')) {
      denganPengamatDiam(function () {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-back no-print v292-retry';
        btn.style.marginTop = '10px';
        btn.textContent = '🔄 Coba Lagi (muat ulang halaman)';
        btn.addEventListener('click', function () { location.reload(); });
        err.appendChild(btn);
      });
    }

    const st = dapatState();
    if (!st || !Array.isArray(st.students)) return; // data belum siap — tunggu render berikutnya

    // 3) Kartu info kalender — dibangun di memori dulu, ditulis ke DOM HANYA
    //    bila HTML-nya berbeda dari yang terakhir terpasang (anti-loop).
    //    v2.9.3: seluruh teks entri (termasuk f.alasan) di-escapeHTML dulu.
    const entri = kumpulEntri();
    const daftarHTML = entri.length
      ? '<div style="margin-top:6px;">' + entri.slice(0, 12).map(function (e) {
          const rentang = e.rutin ? '' : '<b>' + escapeHTML(labelRentang(e.mulai, e.selesai)) + '</b> — ';
          return '<div style="padding:5px 0; border-bottom:1px dashed #bfdbfe; font-size:12px; color:#1e3a8a;">' + rentang + escapeHTML(e.teks) + '</div>';
        }).join('') +
        (entri.length > 12
          ? '<div style="padding:6px 0 2px 0; font-size:10.5px; color:#3b82f6; font-weight:600;">… +' + (entri.length - 12) + ' entri lainnya (total ' + entri.length + ' penanda libur/jam kosong)</div>'
          : '') +
        '</div>'
      : '<p style="font-size:11.5px; color:#1e3a8a; margin:6px 0 0 0;">Belum ada hari libur / jam kosong yang ditandai. Semua tanggal berjalan normal.</p>';

    const htmlKartu =
      '<b class="tag" style="color:#1d4ed8;">📅 Info Hari Libur &amp; Jam Kosong</b>' +
      '<div style="font-size:11px; color:#1e3a8a; margin-top:2px;">Tidak ada sesi hafalan pada tanggal bertanda di bawah — capaian, kehadiran &amp; progres tidak terpengaruh.</div>' +
      daftarHTML;

    const lama = document.getElementById('v292KartuKalender');
    if (lama && htmlKartu === htmlKartuTerakhir) return; // sama & masih terpasang → jangan sentuh DOM

    denganPengamatDiam(function () {
      const lamaSekarang = document.getElementById('v292KartuKalender');
      if (lamaSekarang) lamaSekarang.remove();
      const kartu = document.createElement('div');
      kartu.id = 'v292KartuKalender';
      kartu.className = 'card';
      kartu.style.cssText = 'border:1.5px solid #93c5fd; background:#eff6ff; margin-top:10px;';
      kartu.innerHTML = htmlKartu;
      app.appendChild(kartu);
      htmlKartuTerakhir = htmlKartu;
    });
  }

  // Pantau #app: wali berganti tampilan (anak/kelas/laporan) & lihat merender ulang
  const target = document.getElementById('app');
  targetPengamat = target;
  if (target) {
    let timer = null;
    const pengamat = new MutationObserver(function () {
      if (sedangMenulis) return; // flag penjaga: abaikan mutasi milik modul ini
      clearTimeout(timer);
      timer = setTimeout(function () { try { pasangKartu(); } catch (e) { /* abaikan */ } }, 250);
    });
    pengamatAktif = pengamat;
    pengamat.observe(target, { childList: true, subtree: true });
  }
  setTimeout(function () { try { pasangKartu(); } catch (e) { /* abaikan */ } tarikMetaLive(); }, 600);
  setTimeout(function () { try { tarikMetaLive(); } catch (e) { /* abaikan */ } }, 2500);
})();
