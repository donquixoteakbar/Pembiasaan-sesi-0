// ==========================================
// V2.9.2 ADD-ON — DIMUAT DALAM RANTAI ADD-ON (v2.6 → v3.0.9)
// Status katalog versi aplikasi aktif: v3.0.9 (31 Desember 2026 • Pukul 15:41 WIB)
// ==========================================
// Isi inti modul v2.9.2 (19 Desember 2026):
//   1. KALENDER v2.9.2: 3 status sel ramah mata (WCAG AA) — hijau pertemuan
//      tercatat, biru libur, oranye jam kosong, titik ungu sesi pengganti —
//      plus chip rekap hari Efektif / Libur / Jam Kosong tiap bulan.
//   2. TANDAI LIBUR / JAM KOSONG / SESI PENGGANTI per guru: rentang tanggal +
//      alasan, konfirmasi pengaman data bila rentang memuat tanggal yang
//      sudah tercatat (catatan TIDAK dihapus). Data: state.kalenderKelas.libur
//      — ikut tersinkron Cloud D1 lewat saveState().
//   3. TAB 📅 KALENDER di Dasbor Pimpinan: Libur Madrasah (rentang + alasan)
//      dan Hari Non-Sesi Rutin Mingguan disimpan pada baris LEMBAGA_META_<kode>
//      (meta.kalenderLembaga) — tersinkron D1, otomatis diterima semua guru
//      serta halaman baca-saja murid & wali.
//   4. STRIP REKAP TANGGAL di #sheet: status tanggal aktif + rekap bulan
//      berjalan — ikut tercetak saat ekspor JPG/PDF.
//   5. SNAPSHOT ↩️ URUNGKAN (5 dtk) untuk Hapus Catatan Tanggal & Kosongkan
//      Tabel Ekstra — v2.9.6: tampil sebagai TOAST TIPIS sementara di atas
//      menu bawah (bukan tombol mengambang yang menumpuk), dengan tombol
//      tutup "×" dan otomatis hilang dalam 5 detik.
//   6. MODE HEMAT ANIMASI (+ hormati prefers-reduced-motion) + fallback
//      variabel warna --paper2 / --green2.
//   7. Pengingat validasi peran sisi Worker pada tab 👔 Tim dasbor pimpinan.
//
// ==========================================
// KATALOG LENGKAP RANTAI ADD-ON & VERSI (v2.6.0 – v3.0.9)
// ==========================================
//  • v26-addon.js      (v2.6.0) : Setoran Ekstra, unduh awal ayat target ke
//                                 IndexedDB, perayaan surah selesai & Buku Panduan.
//  • v27-addon.js      (v2.7.0) : Kartu Setoran Ekstra berbentuk tabel rapi &
//                                 tautan baca-saja murid/wali kelas (lihat.html).
//  • v28-addon.js      (v2.8.0) : Simak Hafalan Ekstra berbentuk tabel kotak
//                                 (Bank Ummi, Preset Saya & input manual).
//  • v29-addon.js      (v2.9.1) : Penjaga Setelan mode pantau rekan, Preset
//                                 Custom guru, hapus tanggal/tabel ekstra,
//                                 target custom wizard & hapus akun pimpinan.
//  • v292-addon.js     (v2.9.2) : Kalender 3 status, libur 2 lapis (guru &
//                                 pimpinan), strip rekap tanggal, toast Urungkan,
//                                 mode hemat animasi & fallback warna.
//  • v292-readonly.js  (v2.9.2) : Kartu info hari libur & tombol Coba Lagi di
//                                 halaman baca-saja lihat.html & wali.html.
//  • v295-semester.js  (v2.9.5) : Manajemen semester, arsip read-only,
//                                 carry-over, deduplikasi surah Sem 1/Sem 2 &
//                                 sinkronisasi otomatis extraSetoran universal.
//  • v2.9.6 – v2.9.10           : 3 room semester (Sem 1/Sem 2/Semua) bisa
//                                 diedit, aturan ketat bingkai/mahkota/emas per
//                                 room, menu lipat atas tabel & standar HP-first.
//  • v3.0.0                     : Sinkronisasi otomatis extraSetoran universal,
//                                 badge ekstra unik per room & aturan versi desimal.
//  • v3.0.1                     : Unduh Tanda Tangan (PNG transparan), perapian
//                                 ornamen bingkai, Auto Fullscreen & strip rekap
//                                 dipindah ke menu lipat.
//  • v3.0.2                     : Auto Fullscreen di Tabel/Simak, hapus simbol
//                                 X/note, tab Absensi Harian (H/S/I/A/D+catatan),
//                                 anti-duplikat placeholder & tombol Hapus surah,
//                                 8 opsi Jabatan di Lembaga pimpinan.
//  • v3.0.3                     : Perbaikan darurat riwayat progres per tanggal
//                                 (ymd <= activeDate), penghentian hapus nilai
//                                 retroaktif & pengamanan tanggal extraSetoran.
//  • v3.0.4                     : Antrean pengiriman Cloud, status sinkronisasi,
//                                 pratinjau Tarik, deteksi konflik, cadangan lokal
//                                 wajib, cache offline ketat & perluasan Panduan.
//  • v3.0.5                     : Navigasi klasik, Undo/Redo melayang, Mushaf 15
//                                 Baris offline, kunci libur/akhir pekan/Jum'at &
//                                 tampilan lihat.html ramah anak.
//  • v3.0.6                     : Studio Profil 95 paket, 20 avatar, bingkai evolusi.
//  • v3.0.7                     : Kotak Desain online lintas perangkat, 24 avatar,
//                                 12 paket Prestasi & Worker Studio D1.
//  • v3.0.8                     : Perbaikan kalender Jum'at/Sesi Pengganti/hapus
//                                 penanda, font Mushaf seragam + zoom halaman,
//                                 fullscreen manual nyaman, error non-blokir &
//                                 kelengkapan rantai addon (v306–v308).
//  • v3.0.9 (Aktif)             : Tautan pendek dan langsung untuk murid, wali
//                                 kelas dan orang tua, pemulihan konfigurasi,
//                                 pemeriksaan cache offline dan panduan.
// ==========================================

(function v292Addon() {

  // ==========================================
  // 0. CSS: FALLBACK WARNA, KALENDER 3 STATUS, STRIP REKAP & HEMAT ANIMASI
  // ==========================================
  const style = document.createElement('style');
  style.id = 'v292GayaUtama';
  style.textContent = `
    :root { --paper2: #eef2f6; --green2: #16a34a; }

    .v292-chip { display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:800; padding:4px 9px; border-radius:99px; border:1.5px solid; }
    .v292-chip-efektif   { background:#dcfce7; color:#166534; border-color:#86efac; }
    .v292-chip-libur     { background:#dbeafe; color:#1e40af; border-color:#93c5fd; }
    .v292-chip-jamkosong { background:#ffedd5; color:#9a3412; border-color:#fdba74; }
    .v292-chip-ganti     { background:#ede9fe; color:#5b21b6; border-color:#c4b5fd; }

    /* Strip rekap tanggal di #sheet (ikut ekspor JPG/PDF) */
    .v292-strip {
      display:flex; flex-wrap:wrap; align-items:center; justify-content:center;
      gap:4px 8px; padding:5px 10px; margin:0 0 8px 0;
      border-top:1.5px solid #cbd5e1; border-bottom:1.5px dashed #cbd5e1;
      background:#f8fafc; font-size:10px; color:#334155; text-align:center;
    }
    .v292-strip b { color:#0f172a; }

    /* Sel kalender: posisi relatif untuk titik penanda */
    .cal-cell { position:relative; }
    .cal-cell.v292-libur     { background:#93c5fd; color:#0c2d6b; }
    .cal-cell.v292-jamkosong { background:#fdba74; color:#7c2d12; }
    .cal-cell.v292-titik::after {
      content:''; position:absolute; right:4px; bottom:4px;
      width:7px; height:7px; border-radius:50%;
      background:var(--v292-titik, #16a34a);
    }
    .cal-cell.v292-titik-ganti::after { background:#7c3aed; }

    /* v2.9.6: Toast Urungkan — tipis, sementara, di atas menu bawah (bukan FAB) */
    #fabUndoV292 { position:fixed; left:50%; transform:translateX(-50%); bottom:72px; z-index:60;
      display:flex; align-items:center; gap:8px; max-width:calc(100vw - 24px);
      background:#0f172a; color:#fff; border:1px solid #334155; border-radius:12px;
      padding:8px 10px 8px 12px; font-size:11.5px; font-weight:700;
      box-shadow:0 8px 22px rgba(15,23,42,0.38); }
    #fabUndoV292.hidden-fab { display:none !important; }
    #fabUndoV292 .v292-undo-txt { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    #fabUndoV292 .v292-undo-btn { background:linear-gradient(135deg,#0ea5e9,#0369a1); color:#fff; border:none;
      border-radius:99px; padding:5px 12px; font-size:11px; font-weight:800; cursor:pointer; flex-shrink:0; }
    #fabUndoV292 .v292-undo-close { background:transparent; color:#94a3b8; border:none;
      font-size:16px; line-height:1; cursor:pointer; padding:2px 5px; flex-shrink:0; }

    /* Mode Hemat Animasi: matikan seluruh animasi & transisi dekoratif */
    body.v292-hemat-animasi *,
    body.v292-hemat-animasi *::before,
    body.v292-hemat-animasi *::after {
      animation-duration:0.01ms !important; animation-iteration-count:1 !important;
      transition-duration:0.01ms !important; scroll-behavior:auto !important;
    }
    body.v292-hemat-animasi .header-anim-mount { display:none !important; }
    body.v292-hemat-animasi .ripple-wave { display:none !important; }

    /* Hormati pengaturan sistem "kurangi gerakan" */
    @media (prefers-reduced-motion: reduce) {
      .avb-ring, .avb-deco, .avb-glow, .avb-inner, .avb-inner > img,
      .ripple-wave { animation:none !important; transition:none !important; }
    }
  `;
  document.head.appendChild(style);

  // ==========================================
  // 1. LAPISAN DATA KALENDER (GURU + PIMPINAN)
  // ==========================================
  const V292_HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const V292_BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const V292_BULAN_PDK = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const V292_JENIS = {
    libur:     { emoji: '🌸', label: 'Hari Libur' },
    jamkosong: { emoji: '⏰', label: 'Jam Kosong' },
    ganti:     { emoji: '🔁', label: 'Sesi Pengganti' }
  };

  function v292KalenderGuru() {
    if (!state.kalenderKelas || typeof state.kalenderKelas !== 'object') {
      state.kalenderKelas = { libur: [] };
    }
    if (!Array.isArray(state.kalenderKelas.libur)) state.kalenderKelas.libur = [];
    // Pastikan setiap penanda (termasuk data lama/impor) memiliki id unik
    state.kalenderKelas.libur.forEach((f, idx) => {
      if (f && typeof f === 'object' && !f.id) {
        f.id = 'legacy_' + (f.jenis || 'x') + '_' + (f.mulai || '0') + '_' + idx;
      }
    });
    return state.kalenderKelas;
  }

  function v292MetaKal() {
    const meta = (typeof lembagaMetaCache !== 'undefined' && lembagaMetaCache) ? lembagaMetaCache : null;
    return (meta && meta.kalenderLembaga && typeof meta.kalenderLembaga === 'object') ? meta.kalenderLembaga : null;
  }

  function v292DalamRentang(ymd, mulai, selesai) {
    const t = String(ymd || '').trim();
    const m = String(mulai || '').trim();
    const akhir = String(selesai || mulai || '').trim();
    if (!t || !m) return false;
    return t >= m && t <= akhir;
  }

  function v292CariEntri(flags, ymd, jenis) {
    return (Array.isArray(flags) ? flags : []).find(f =>
      f && (!jenis || f.jenis === jenis) && v292DalamRentang(ymd, f.mulai, f.selesai)) || null;
  }

  // Hitung status dasar tanggal SEANDAINYA Sesi Pengganti tidak ada (dipakai saat info hapus)
  function v292StatusTanggalTanpaGanti(ymd) {
    const kal = v292KalenderGuru();
    const meta = v292MetaKal();

    const liburGuru = v292CariEntri(kal.libur, ymd, 'libur');
    if (liburGuru) return { status: 'libur', jenis: 'libur', alasan: liburGuru.alasan || '', entri: liburGuru, sumber: 'Guru' };

    const metaLibur = meta && Array.isArray(meta.libur) ? meta.libur : [];
    const liburPim = v292CariEntri(metaLibur, ymd);
    if (liburPim) return { status: 'libur', jenis: 'libur', alasan: liburPim.alasan || '', entri: liburPim, sumber: 'Pimpinan' };

    const jamGuru = v292CariEntri(kal.libur, ymd, 'jamkosong');
    if (jamGuru) return { status: 'jamkosong', jenis: 'jamkosong', alasan: jamGuru.alasan || '', entri: jamGuru, sumber: 'Guru' };

    const dow = new Date(ymd + 'T00:00:00').getDay();
    if (dow === 6 || dow === 0) {
      return {
        status: 'libur',
        jenis: 'libur',
        alasan: 'Libur Akhir Pekan (' + V292_HARI[dow] + ')',
        rutin: true,
        akhirPekan: true,
        sumber: 'Rutin'
      };
    }
    if (dow === 5) {
      return {
        status: 'libur',
        jenis: 'libur',
        alasan: 'Hari Jum\'at (libur opsional)',
        rutin: true,
        isJumat: true,
        sumber: 'Opsional'
      };
    }

    const nonSesi = meta && meta.nonSesi && Array.isArray(meta.nonSesi.hari) ? meta.nonSesi.hari : [];
    if (nonSesi.indexOf(dow) !== -1) {
      return { status: 'jamkosong', jenis: 'jamkosong', alasan: 'Hari non-sesi rutin (' + V292_HARI[dow] + ')', rutin: true, sumber: 'Pimpinan' };
    }

    return { status: 'efektif', jenis: '', alasan: '' };
  }

  // Status satu tanggal (dua lapis: guru + pimpinan + libur akhir pekan & Jum'at opsional).
  // Prioritas: Sesi Pengganti (guru) > Libur (guru/madrasah) > Jam Kosong (guru)
  //            > Sabtu/Minggu (akhir pekan) > Jum'at (opsional, default libur)
  //            > Hari Non-Sesi rutin mingguan (pimpinan) > Efektif.
  function v292StatusTanggal(ymd) {
    const kal = v292KalenderGuru();
    const ganti = v292CariEntri(kal.libur, ymd, 'ganti');
    if (ganti) return { status: 'efektif', jenis: 'ganti', alasan: ganti.alasan || '', entri: ganti, sumber: 'Guru' };
    return v292StatusTanggalTanpaGanti(ymd);
  }

  // Helper: buka ulang kalender pada bulan yang sedang dilihat
  function v292MuatUlangKalender() {
    if (typeof bukaKalenderRekap === 'function') {
      const y = (typeof calViewYear === 'number') ? calViewYear : undefined;
      const m = (typeof calViewMonth === 'number') ? calViewMonth : undefined;
      bukaKalenderRekap(y, m);
    }
  }

  // Helper: konfirmasi dalam aplikasi (pengganti window.confirm() yang sering diblokir di iframe preview / WebView)
  function v292TampilKonfirmasiModal(judul, pesanHtml, labelYa, onYa, onBatal) {
    showModal(judul, `
      <div class="card" style="background:#fffbeb; border-color:#fde68a; font-size:12.5px; line-height:1.55; color:#78350f;">
        ${pesanHtml}
      </div>
      <div style="display:flex; gap:8px; margin-top:8px;">
        <button type="button" class="btn alt" style="flex:1; margin:0;" id="v292BtnKonfBatal">Batal</button>
        <button type="button" class="btn danger" style="flex:1; margin:0;" id="v292BtnKonfYa">${escapeHTML(labelYa || 'Ya, Lanjutkan')}</button>
      </div>
    `, { center: true });
    const bBatal = document.getElementById('v292BtnKonfBatal');
    const bYa = document.getElementById('v292BtnKonfYa');
    if (bBatal) bBatal.onclick = () => { if (typeof onBatal === 'function') onBatal(); else v292MuatUlangKalender(); };
    if (bYa) bYa.onclick = () => { if (typeof onYa === 'function') onYa(); };
  }

  // Helper: rekam perubahan kalender ke stack Undo/Redo utama
  function v292PushUndoKalender(targetYmd, label) {
    if (typeof pushUndoSnapshot === 'function') {
      pushUndoSnapshot({
        kind: 'kalender',
        date: targetYmd,
        label: label,
        kalenderBefore: JSON.parse(JSON.stringify(v292KalenderGuru().libur || []))
      });
    }
  }

  // API terpadu pengecekan kunci penilaian (dipakai table-simak.js & v295-semester.js)
  window.cekHariTanpaPenilaian = function (ymd) {
    const tgl = /^\d{4}-\d{2}-\d{2}$/.test(String(ymd || '')) ? String(ymd) : (typeof currentDate !== 'undefined' ? currentDate : getTodayYMD());
    const st = v292StatusTanggal(tgl);
    const blocked = st.status === 'libur' || st.status === 'jamkosong';
    let reason = '';
    if (blocked) {
      if (st.isJumat) reason = 'Hari Jum\'at (libur opsional) — aktifkan penilaian jika ada sesi hari ini.';
      else if (st.akhirPekan) reason = st.alasan + ' — tidak ada penilaian.';
      else if (st.status === 'libur') reason = (st.sumber === 'Pimpinan' ? 'Libur Madrasah' : 'Hari Libur') + (st.alasan ? ': ' + st.alasan : '') + ' — tidak ada penilaian.';
      else reason = 'Jam Kosong' + (st.alasan ? ': ' + st.alasan : '') + ' — tidak ada penilaian.';
    }
    return {
      blocked,
      status: st.status,
      jenis: st.jenis || '',
      alasan: st.alasan || '',
      reason,
      isJumat: !!st.isJumat,
      akhirPekan: !!st.akhirPekan,
      rutin: !!st.rutin,
      sumber: st.sumber || ''
    };
  };

  // Aktifkan penilaian 1 ketuk (mis. Hari Jum'at / sesi pengganti) tanpa menghapus riwayat apa pun
  async function v292TerapkanAktifkanPenilaian(target, labelDefault) {
    const kal = v292KalenderGuru();
    if (!kal.libur.some(f => f && f.jenis === 'ganti' && v292DalamRentang(target, f.mulai, f.selesai))) {
      v292PushUndoKalender(target, labelDefault + ' (' + formatTanggalPendek(target) + ')');
      kal.libur.push({
        id: 'gnt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        jenis: 'ganti',
        mulai: target,
        selesai: target,
        alasan: labelDefault
      });
    }
    if (typeof renderTabel === 'function') renderTabel();
    if (typeof saveState === 'function') await saveState(false);
    if (typeof showToast === 'function') showToast('✅ Penilaian diaktifkan untuk ' + formatTanggalIndo(target) + ' (' + labelDefault + ').', 'online');
  }

  window.v292AktifkanPenilaianHariIni = async function (ymd) {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      if (typeof showToast === 'function') showToast('👁️ Mode Pantau (Read-Only).');
      return;
    }
    const target = /^\d{4}-\d{2}-\d{2}$/.test(String(ymd || '')) ? String(ymd) : currentDate;
    const st = v292StatusTanggal(target);
    const labelDefault = st.isJumat ? 'Sesi Penilaian Jum\'at' : (st.akhirPekan ? 'Sesi Pengganti Akhir Pekan' : 'Sesi Pengganti');
    if (st.sumber === 'Pimpinan' && !st.isJumat && !st.akhirPekan) {
      v292TampilKonfirmasiModal(
        '🔁 Aktifkan Sesi Pengganti?',
        'Tanggal <b>' + escapeHTML(formatTanggalIndo(target)) + '</b> ditandai <b>"' + escapeHTML(st.alasan || 'Libur Madrasah') + '"</b> oleh Pimpinan.<br><br>Aktifkan sebagai <b>Sesi Pengganti</b> khusus kelas ini?',
        '🔁 Ya, Aktifkan',
        async () => {
          tutupModal();
          await v292TerapkanAktifkanPenilaian(target, labelDefault);
        },
        () => tutupModal()
      );
      return;
    }
    await v292TerapkanAktifkanPenilaian(target, labelDefault);
  };

  // Rekap satu bulan: { efektif, libur, jamkosong }
  function v292RekapBulan(y, m) {
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const rekap = { efektif: 0, libur: 0, jamkosong: 0 };
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const st = v292StatusTanggal(ymd);
      if (st.status === 'libur') rekap.libur++;
      else if (st.status === 'jamkosong') rekap.jamkosong++;
      else rekap.efektif++;
    }
    return rekap;
  }

  function v292LabelStatus(st, ymd) {
    const hari = V292_HARI[new Date(ymd + 'T00:00:00').getDay()];
    const tgl = formatTanggalIndo(ymd);
    if (st.jenis === 'ganti') return '🔁 Sesi Pengganti' + (st.alasan ? ': ' + st.alasan : '');
    if (st.isJumat) return '🕌 Hari Jum\'at (Libur Opsional)';
    if (st.akhirPekan) return '🏖️ ' + (st.alasan || 'Libur Akhir Pekan');
    if (st.status === 'libur') {
      const src = st.sumber === 'Pimpinan' ? 'Libur Madrasah (Pimpinan)' : 'Hari Libur (Guru)';
      return '🌸 ' + src + (st.alasan ? ' — ' + st.alasan : '');
    }
    if (st.status === 'jamkosong') {
      const src = st.rutin ? '' : ' (Guru)';
      return '⏰ Jam Kosong' + src + (st.alasan ? ' — ' + st.alasan : '');
    }
    return hari + ', ' + tgl + ' — Hari Efektif (sesi hafalan berjalan normal)';
  }

  // Cermin kalender lembaga ke localStorage agar halaman baca-saja
  // (lihat.html / wali.html) tetap bisa menampilkan info saat offline.
  function v292CerminMeta(kode) {
    const k = String(kode || '').trim().toUpperCase();
    if (!k) return;
    const meta = (typeof lembagaMetaCache !== 'undefined' && lembagaMetaCache) ? lembagaMetaCache : null;
    if (!meta || !meta.kalenderLembaga) return;
    try { localStorage.setItem('jhpMetaKalender_' + k, JSON.stringify(meta.kalenderLembaga)); } catch (e) { /* abaikan */ }
  }

  // ==========================================
  // 2. STRIP REKAP TANGGAL DI #SHEET (IKUT EKSPOR JPG/PDF)
  // ==========================================
  function v292PerbaruiStripRekap() {
    const sheet = document.getElementById('sheet');
    if (!sheet) return;
    const banner = sheet.querySelector('.export-banner');
    if (!banner) return;

    let strip = document.getElementById('v292StripRekap');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'v292StripRekap';
      strip.className = 'v292-strip';
      banner.insertAdjacentElement('afterend', strip);
    }

    const st = v292StatusTanggal(currentDate);
    const pD = currentDate.split('-');
    const rekap = v292RekapBulan(parseInt(pD[0], 10), parseInt(pD[1], 10) - 1);
    const chipCls = st.status === 'libur' ? 'v292-chip-libur' : (st.status === 'jamkosong' ? 'v292-chip-jamkosong' : (st.jenis === 'ganti' ? 'v292-chip-ganti' : 'v292-chip-efektif'));
    const stripHTML =
      '<span class="v292-chip ' + chipCls + '">' + escapeHTML(v292LabelStatus(st, currentDate)) + '</span>' +
      '<span style="color:#64748b;">|</span>' +
      '<span>Rekap ' + V292_BULAN_PDK[parseInt(pD[1], 10) - 1] + ' ' + pD[0] + ': <b>' + rekap.efektif + '</b> hari efektif &bull; <b>' + rekap.libur + '</b> libur &bull; <b>' + rekap.jamkosong + '</b> jam kosong</span>';

    // Salinan di dalam #sheet hanya muncul saat ekspor JPG/PDF (.sheet.exporting)
    strip.innerHTML = stripHTML;

    // v3.0.1: tampilkan strip Hari Libur & Rekap di dalam panel menu tersembunyi (☰)
    const panelInner = document.querySelector('#toolbarCollapsiblePanel .toolbar-collapsible-inner');
    if (panelInner) {
      let menuStrip = document.getElementById('v292StripRekapMenu');
      if (!menuStrip) {
        menuStrip = document.createElement('button');
        menuStrip.id = 'v292StripRekapMenu';
        menuStrip.type = 'button';
        menuStrip.className = 'v292-strip v292-strip-menu no-print';
        menuStrip.title = 'Ketuk untuk membuka Kalender & Hari Libur';
        menuStrip.addEventListener('click', function () {
          if (typeof bukaKalenderRekap === 'function') bukaKalenderRekap();
        });
        panelInner.appendChild(menuStrip);
      } else if (menuStrip.parentNode !== panelInner) {
        panelInner.appendChild(menuStrip);
      }
      menuStrip.innerHTML = stripHTML;
    }

    // Banner kunci penilaian di bawah #toolbarStrip saat hari libur / jam kosong / akhir pekan / Jum'at opsional
    const isLockedDay = st.status === 'libur' || st.status === 'jamkosong';
    sheet.classList.toggle('is-day-locked', isLockedDay);

    const toolbar = document.getElementById('toolbarStrip');
    let lockBanner = document.getElementById('holidayLockBanner');
    if (isLockedDay && toolbar) {
      if (!lockBanner) {
        lockBanner = document.createElement('div');
        lockBanner.id = 'holidayLockBanner';
        lockBanner.className = 'holiday-lock-banner no-print';
        toolbar.insertAdjacentElement('afterend', lockBanner);
      }
      const canActivate = typeof isPeerReadOnlyMode === 'undefined' || !isPeerReadOnlyMode;
      const icon = st.isJumat ? '🕌' : (st.akhirPekan ? '🏖️' : (st.status === 'jamkosong' ? '⏰' : '🌸'));
      const titleTxt = st.isJumat
        ? 'Hari Jum\'at — Penilaian Dikunci (Opsional)'
        : (st.akhirPekan
          ? escapeHTML(st.alasan) + ' — Penilaian Dikunci'
          : (st.status === 'jamkosong' ? 'Jam Kosong — Penilaian Dikunci' : 'Hari Libur — Penilaian Dikunci'));
      const descTxt = st.isJumat
        ? 'Biasanya Jum\'at tidak ada penilaian. Aktifkan bila hari ini ada sesi setoran.'
        : (st.alasan && !st.akhirPekan ? escapeHTML(st.alasan) + ' • Nilai lama tetap aman & dapat dilihat.' : 'Tidak ada penilaian baru pada hari ini. Nilai lama tetap aman & dapat dilihat.');
      const activateLabel = st.isJumat ? '✅ Aktifkan Jum\'at' : '🔁 Sesi Pengganti';
      lockBanner.className = 'holiday-lock-banner no-print' + (st.isJumat ? ' is-friday' : (st.status === 'jamkosong' ? ' is-empty' : ''));
      lockBanner.innerHTML =
        '<div class="hlb-info">' +
          '<span class="hlb-ico">' + icon + '</span>' +
          '<div class="hlb-text"><b>' + titleTxt + '</b><small>' + descTxt + '</small></div>' +
        '</div>' +
        '<div class="hlb-actions">' +
          (canActivate ? '<button type="button" class="hlb-btn hlb-btn-primary" onclick="v292AktifkanPenilaianHariIni(\'' + currentDate + '\')">' + activateLabel + '</button>' : '') +
          '<button type="button" class="hlb-btn" onclick="if(typeof bukaKalenderRekap===\'function\')bukaKalenderRekap()">📅 Kalender</button>' +
        '</div>';
    } else if (lockBanner) {
      lockBanner.remove();
    }
  }

  dekorasiTabel.add(() => {
    try { v292PerbaruiStripRekap(); } catch (e) { /* Opsional */ }
  });

  // ==========================================
  // 3. KALENDER v2.9.2 (OVERRIDE TERAKHIR — MENGGANTIKAN VERSI v29)
  // ==========================================
  window.bukaKalenderRekap = function (y, m) {
    if (typeof y === 'number') calViewYear = y;
    else {
      const p = currentDate.split('-');
      calViewYear = parseInt(p[0], 10);
      calViewMonth = parseInt(p[1], 10) - 1;
    }
    if (typeof m === 'number') calViewMonth = m;
    if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
    if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }

    // Segarkan kalender lembaga diam-diam (lapis pimpinan) bila online
    if (state.kodeLembaga && typeof muatMetadataLembaga === 'function') {
      try {
        muatMetadataLembaga(state.kodeLembaga).then(() => { v292CerminMeta(state.kodeLembaga); }).catch(() => {});
      } catch (e) { /* abaikan */ }
    }

    const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
    const bolehUbah = typeof isPeerReadOnlyMode !== 'undefined' && !isPeerReadOnlyMode;

    const dayHeaders = V292_HARI.map(h => '<div class="cal-day-name">' + h.slice(0, 3) + '</div>').join('');

    let cellsHTML = '';
    for (let i = 0; i < firstDay; i++) cellsHTML += '<div class="cal-cell empty"></div>';

    const rekap = v292RekapBulan(calViewYear, calViewMonth);
    const penandaBulan = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = calViewYear + '-' + String(calViewMonth + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const isFilled = apakahTanggalTerisi(ymd);
      const isActive = (ymd === currentDate);
      const st = v292StatusTanggal(ymd);

      // Kumpulkan penanda guru yang menyentuh bulan ini (untuk daftar kelola)
      (v292KalenderGuru().libur || []).forEach(f => {
        if (f && f.id && v292DalamRentang(ymd, f.mulai, f.selesai) && !penandaBulan.some(x => x.id === f.id)) {
          penandaBulan.push(f);
        }
      });

      let cls = 'cal-cell ';
      let titik = '';
      if (st.status === 'libur') cls += 'v292-libur ';
      else if (st.status === 'jamkosong') cls += 'v292-jamkosong ';
      else if (isFilled) cls += 'filled ';
      if (st.jenis === 'ganti') titik = 'v292-titik v292-titik-ganti';
      else if (isFilled && (st.status === 'libur' || st.status === 'jamkosong')) titik = 'v292-titik';
      if (isActive) cls += 'active-date ';

      // Ketuk: tanggal berpenanda → dialog opsi v2.9.2; tanggal tercatat → dialog v2.9.1; kosong → langsung pilih
      const aksi = (st.status !== 'efektif' || st.jenis === 'ganti')
        ? "bukaOpsiTanggalV292('" + ymd + "')"
        : (isFilled && bolehUbah ? "bukaOpsiTanggalKalender('" + ymd + "')" : "pilihTanggalKalender('" + ymd + "')");

      cellsHTML += '<div class="' + cls + titik + '" data-cal-ymd="' + ymd + '" onclick="' + aksi + '">' + day + '</div>';
    }

    const chipsRekap =
      '<div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:10px;">' +
        '<span class="v292-chip v292-chip-efektif">🟢 Efektif: ' + rekap.efektif + '</span>' +
        '<span class="v292-chip v292-chip-libur">🌸 Libur: ' + rekap.libur + '</span>' +
        '<span class="v292-chip v292-chip-jamkosong">⏰ Jam Kosong: ' + rekap.jamkosong + '</span>' +
      '</div>';

    // Daftar penanda guru pada bulan ini (hapus per penanda)
    const kelolaPenanda = (!bolehUbah || penandaBulan.length === 0) ? '' : `
      <div class="card" style="margin-top:10px;">
        <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">🌸 Kelola Penanda Libur / Jam Kosong (${V292_BULAN[calViewMonth]} ${calViewYear})</b>
        ${penandaBulan.map(f => {
          const j = V292_JENIS[f.jenis] || V292_JENIS.libur;
          const rentang = (f.selesai && f.selesai !== f.mulai) ? formatTanggalIndo(f.mulai) + ' – ' + formatTanggalIndo(f.selesai) : formatTanggalIndo(f.mulai);
          return '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:5px 2px; border-bottom:1px dashed var(--line);">' +
            '<span style="font-size:11.5px; font-weight:700; color:var(--ink); min-width:0;">' + j.emoji + ' ' + rentang + (f.alasan ? ' — ' + escapeHTML(f.alasan) : '') + '</span>' +
            '<button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px; flex-shrink:0;" onclick="v292HapusPenandaId(\'' + escapeHTML(f.id) + '\')">🗑️ Hapus</button>' +
          '</div>';
        }).join('')}
      </div>
    `;

    // Pertahankan fitur v2.9.1: Kelola Tanggal Tercatat (hapus catatan nilai)
    const tercatatBulanIni = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = calViewYear + '-' + String(calViewMonth + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      if (apakahTanggalTerisi(ymd)) tercatatBulanIni.push(ymd);
    }
    const kelolaTercatat = (!bolehUbah || tercatatBulanIni.length === 0) ? '' : `
      <div class="card" style="margin-top:10px;">
        <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">🗑️ Kelola Tanggal Tercatat (${V292_BULAN[calViewMonth]} ${calViewYear})</b>
        <p style="font-size:10.5px; color:var(--muted); margin:0 0 8px 0;">
          Salah tekan tanggal? Hapus di sini — nilai, kehadiran &amp; setoran ekstra pada tanggal itu ikut terhapus (bisa diurungkan 8 detik).
        </p>
        <div style="max-height:150px; overflow-y:auto;">
          ${tercatatBulanIni.slice().reverse().map(ymd => {
            const adaDiAktif = !!(state.history && state.history[ymd]);
            return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 2px; border-bottom:1px dashed var(--line);">
              <span style="font-size:12px; font-weight:700; color:var(--ink);">📅 ${formatTanggalIndo(ymd)}${ymd === currentDate ? ' <span style="font-size:9px; color:var(--green);">(aktif)</span>' : (!adaDiAktif ? ' <span style="font-size:9px; color:#1e40af;">(arsip)</span>' : '')}</span>
              ${adaDiAktif ? `<button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px;" onclick="hapusTanggalKalender('${ymd}')">🗑️ Hapus</button>` : `<span style="font-size:9.5px; color:var(--muted);">Arsip Sem</span>`}
            </div>
          `;
          }).join('')}
        </div>
      </div>
    `;

    showModal('📅 Kalender Pertemuan & Rekap', `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <button type="button" class="btn-small alt" onclick="bukaKalenderRekap(${calViewYear}, ${calViewMonth - 1})">◀ Bulan Lalu</button>
        <b style="font-size:14px; color:var(--green);">${V292_BULAN[calViewMonth]} ${calViewYear}</b>
        <button type="button" class="btn-small alt" onclick="bukaKalenderRekap(${calViewYear}, ${calViewMonth + 1})">Bulan Depan ▶</button>
      </div>
      <button type="button" class="btn-small alt" style="width:100%; min-height:40px; margin-bottom:8px; justify-content:center;" onclick="bukaAbsensiHarian()">📝 Buka Absensi Harian (H / S / I / A / D)</button>

      ${chipsRekap}

      <div class="card" style="padding:10px;">
        <div class="cal-grid">${dayHeaders}${cellsHTML}</div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:4px 12px; font-size:11px; color:var(--muted); margin-bottom:10px; padding:0 4px;">
        <span>🟢 Pertemuan tercatat</span>
        <span>🔵 Libur</span>
        <span>🟠 Jam kosong</span>
        <span>🟣 Titik: sesi pengganti</span>
        <span>🟡 Bingkai: tanggal aktif</span>
      </div>

      ${bolehUbah ? `
        <button type="button" class="btn" style="margin-bottom:8px;" onclick="v292BukaTandai()">🌸 Tandai Hari Libur / Jam Kosong / Sesi Pengganti</button>
        <div style="font-size:10.5px; color:#92400e; background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:6px 9px; margin-bottom:10px;">
          💡 Ketuk <b>tanggal berwarna biru/oranye</b> untuk membuka atau menghapus penandanya, dan ketuk <b>tanggal hijau</b> untuk memilih ulang atau menghapus catatan hari itu.
        </div>
      ` : ''}

      ${kelolaPenanda}
      ${kelolaTercatat}

      <button type="button" class="btn" onclick="pilihTanggalKalender('${getTodayYMD()}')">📍 Lompat ke Hari Ini (${formatTanggalPendek(getTodayYMD())})</button>
    `);
  };

  // Dialog opsi tanggal berpenanda (libur / jam kosong / sesi pengganti)
  window.bukaOpsiTanggalV292 = function (ymd) {
    const st = v292StatusTanggal(ymd);
    const balik = st.jenis === 'ganti' ? v292StatusTanggalTanpaGanti(ymd) : null;
    const isFilled = apakahTanggalTerisi(ymd);
    const bolehUbah = typeof isPeerReadOnlyMode !== 'undefined' && !isPeerReadOnlyMode;
    const j = V292_JENIS[st.jenis] || V292_JENIS.libur;
    const hapusLabel = st.jenis === 'ganti'
      ? '↩️ Hapus Sesi Pengganti (Kembalikan ke Status Awal)'
      : ('🗑️ Hapus Penanda ' + j.emoji + ' ' + j.label);
    const infoBalikTxt = balik ? v292LabelStatus(balik, ymd) : '';

    const infoHTML = (st.status === 'libur')
      ? '<div class="card" style="background:#eff6ff; border-color:#93c5fd;"><b style="font-size:12.5px; color:#1e40af;">🌸 Hari Libur' + (st.sumber === 'Pimpinan' ? ' Madrasah (dari Pimpinan)' : '') + '</b>' +
        '<div style="font-size:11.5px; color:#1e3a8a; margin-top:4px;">' + (st.alasan ? escapeHTML(st.alasan) : 'Tidak ada sesi hafalan pada tanggal ini.') + '</div></div>'
      : (st.status === 'jamkosong')
        ? '<div class="card" style="background:#fff7ed; border-color:#fdba74;"><b style="font-size:12.5px; color:#9a3412;">⏰ Jam Kosong' + (st.rutin ? ' (hari non-sesi rutin)' : '') + '</b>' +
          '<div style="font-size:11.5px; color:#7c2d12; margin-top:4px;">' + (st.alasan ? escapeHTML(st.alasan) : 'Tidak ada sesi hafalan pada tanggal ini.') + '</div></div>'
        : '<div class="card" style="background:#f5f3ff; border-color:#c4b5fd;"><b style="font-size:12.5px; color:#5b21b6;">🔁 Sesi Pengganti / Hari Aktif</b>' +
          '<div style="font-size:11.5px; color:#4c1d95; margin-top:4px;">' + (st.alasan ? escapeHTML(st.alasan) : 'Tanggal ini dibuka sebagai hari penilaian normal.') + '</div>' +
          (balik && balik.status !== 'efektif'
            ? '<div style="font-size:11px; color:#5b21b6; margin-top:6px; padding-top:6px; border-top:1px dashed #c4b5fd;">Jika dihapus, tanggal ini otomatis kembali menjadi:<br><b>' + escapeHTML(infoBalikTxt) + '</b></div>'
            : '') +
          '</div>';

    const tombolHapusPenanda = !bolehUbah ? '' : (
      st.jenis === 'ganti'
        ? '<button type="button" class="btn alt" style="margin-bottom:0;" onclick="v292HapusSesiPengganti(\'' + ymd + '\')">' + hapusLabel + '</button>'
        : ((st.entri && st.entri.id && st.sumber === 'Guru')
            ? '<button type="button" class="btn alt" style="margin-bottom:0;" onclick="v292HapusPenandaId(\'' + escapeHTML(st.entri.id) + '\')">' + hapusLabel + '</button>'
            : '')
    );

    showModal('📅 ' + formatTanggalIndo(ymd), `
      ${infoHTML}
      ${isFilled ? '<div class="card"><b style="font-size:12px; color:var(--green);">📋 Tanggal ini juga punya catatan nilai</b><div style="font-size:11px; color:var(--muted); margin-top:2px;">Buka untuk melihat atau menghapus catatannya.</div></div>' : ''}
      <button type="button" class="btn" style="margin-bottom:0;" onclick="pilihTanggalKalender('${ymd}')">📋 Buka Tanggal Ini</button>
      ${(bolehUbah && st.status !== 'efektif') ? '<button type="button" class="btn success" style="margin-bottom:0;" onclick="tutupModal(); v292AktifkanPenilaianHariIni(\'' + ymd + '\')">' + (st.isJumat ? '✅ Aktifkan Penilaian Jum\'at (Hari Biasa)' : '🔁 Aktifkan Sesi Pengganti') + '</button>' : ''}
      ${tombolHapusPenanda}
      ${(bolehUbah && isFilled) ? '<button type="button" class="btn danger" style="margin-bottom:0;" onclick="hapusTanggalKalender(\'' + ymd + '\')">🗑️ Hapus Catatan Tanggal Ini</button>' : ''}
      <p style="font-size:10px; color:var(--muted); margin:8px 0 0 0;">Penanda libur/jam kosong/sesi pengganti tidak menghapus catatan nilai — hanya mengatur kunci penilaian &amp; penanda di kalender.</p>
    `);
  };

  // Form tandai libur / jam kosong / sesi pengganti (guru)
  window.v292BukaTandai = function () {
    const harini = getTodayYMD();
    showModal('🌸 Tandai Hari Libur / Jam Kosong', `
      <div class="card">
        <div class="form-group">
          <label>Jenis Penanda</label>
          <select id="v292JenisFlag" class="form-control">
            <option value="libur">🌸 Hari Libur — kelas tidak ada sesi (mis. libur umum, acara madrasah)</option>
            <option value="jamkosong">⏰ Jam Kosong — biasanya sesi, hari ini kosong (mis. ujian, kegiatan sekolah)</option>
            <option value="ganti">🔁 Sesi Pengganti — menggantikan sesi yang terlewat (tetap dihitung efektif)</option>
          </select>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="form-group">
            <label>Mulai Tanggal</label>
            <input type="date" id="v292FlagMulai" class="form-control" value="${harini}">
          </div>
          <div class="form-group">
            <label>Selesai (opsional)</label>
            <input type="date" id="v292FlagSelesai" class="form-control" value="">
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Alasan / Keterangan (tampil di kalender, laporan &amp; halaman murid)</label>
          <input type="text" id="v292FlagAlasan" class="form-control" maxlength="80" placeholder="Contoh: Libur Semester, Rapat Guru, Ujian Pertengahan">
        </div>
      </div>
      <div class="card" style="background:#f0fdf4; border-color:#86efac;">
        <div style="font-size:11px; color:#166534; line-height:1.6;">
          ✅ Penanda otomatis tersinkron ke Cloud dan tampil di kalender guru, strip rekap laporan JPG/PDF, serta halaman murid &amp; wali.<br>
          🛡️ Bila ada tanggal yang sudah tercatat nilainya di rentang ini, aplikasi akan meminta konfirmasi pengaman data — <b>catatan tidak akan dihapus</b>.
        </div>
      </div>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="v292SimpanPenanda()">💾 Simpan Penanda</button>
    `);
  };

  window.v292SimpanPenanda = async function () {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      showToast('👁️ Mode Pantau (Read-Only).');
      return;
    }
    const jenis = (document.getElementById('v292JenisFlag') || {}).value || 'libur';
    const mulai = (document.getElementById('v292FlagMulai') || {}).value || '';
    const selesai = (document.getElementById('v292FlagSelesai') || {}).value || '';
    const alasan = ((document.getElementById('v292FlagAlasan') || {}).value || '').trim();

    if (!mulai) { showToast('⚠️ Isi tanggal mulai terlebih dahulu.'); return; }
    let akhir = selesai;
    if (akhir && akhir < mulai) { akhir = mulai; }

    // Konfirmasi pengaman data: hitung tanggal tercatat di dalam rentang
    let tercatat = 0;
    if (akhir) {
      const d = new Date(mulai + 'T00:00:00');
      while (true) {
        const ymd = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        if (ymd > akhir) break;
        if (apakahTanggalTerisi(ymd)) tercatat++;
        d.setDate(d.getDate() + 1);
        if (tercatat > 400) break; // pengaman loop
      }
    } else if (apakahTanggalTerisi(mulai)) {
      tercatat = 1;
    }

    if (tercatat > 0) {
      const lanjut = confirm(
        '🛡️ Konfirmasi Pengaman Data\n\n' +
        'Ada ' + tercatat + ' tanggal yang SUDAH tercatat nilainya di rentang ini.\n\n' +
        'Tenang — penanda ' + (V292_JENIS[jenis] || V292_JENIS.libur).label + ' TIDAK menghapus catatan nilai, kehadiran, atau setoran ekstra. Tanggal tetap bisa dibuka seperti biasa.\n\nLanjutkan menandai?'
      );
      if (!lanjut) return;
    }

    v292PushUndoKalender(mulai, 'Penanda ' + (V292_JENIS[jenis] || V292_JENIS.libur).label + ' ' + formatTanggalPendek(mulai));
    v292KalenderGuru().libur.push({
      id: 'K' + Date.now(),
      mulai: mulai,
      selesai: akhir || mulai,
      jenis: jenis,
      alasan: alasan
    });

    await saveState(false);
    tutupModal();
    renderTabel();
    showToast('✅ Penanda ' + (V292_JENIS[jenis] || V292_JENIS.libur).label + ' tersimpan & tersinkron.', 'online');
    const pm = mulai.split('-');
    if (typeof bukaKalenderRekap === 'function') bukaKalenderRekap(parseInt(pm[0], 10), parseInt(pm[1], 10) - 1);
  };

  // Hapus SEMUA penanda Sesi Pengganti yang menutupi tanggal tertentu (1 ketuk, tanpa native confirm, bisa Undo!)
  window.v292HapusSesiPengganti = async function (ymd) {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      showToast('👁️ Mode Pantau (Read-Only).');
      return;
    }
    const kal = v292KalenderGuru();
    const target = String(ymd || '').trim();
    const kena = (kal.libur || []).filter(f => f && f.jenis === 'ganti' && v292DalamRentang(target, f.mulai, f.selesai));
    if (kena.length === 0) {
      showToast('Tidak ada Sesi Pengganti pada tanggal ini.');
      return;
    }
    v292PushUndoKalender(target, 'Hapus Sesi Pengganti ' + formatTanggalPendek(target));
    const backupLibur = JSON.parse(JSON.stringify(kal.libur));

    kal.libur = kal.libur.filter(f => !(f && f.jenis === 'ganti' && v292DalamRentang(target, f.mulai, f.selesai)));
    const kembali = v292StatusTanggal(target);
    await saveState(false);
    renderTabel();
    const pm = target.split('-');
    if (typeof bukaKalenderRekap === 'function') bukaKalenderRekap(parseInt(pm[0], 10), parseInt(pm[1], 10) - 1);
    const labelKembali = kembali.status === 'efektif' ? 'hari efektif normal' : v292LabelStatus(kembali, target);
    showToast('↩️ Sesi Pengganti ' + formatTanggalPendek(target) + ' dihapus — kembali ke: ' + labelKembali, 'online');
    v292TampilkanFabUndo('Sesi Pengganti ' + formatTanggalPendek(target), async () => {
      v292KalenderGuru().libur = backupLibur;
      await saveState(false);
      renderTabel();
      v292MuatUlangKalender();
    });
  };

  // Hapus penanda berdasarkan ID (dari daftar kelola / dialog opsi) — tanpa window.confirm() agar aman di iframe/WebView
  window.v292HapusPenandaId = async function (id) {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      showToast('👁️ Mode Pantau (Read-Only).');
      return;
    }
    const kal = v292KalenderGuru();
    const f = (kal.libur || []).find(x => x && x.id === id);
    if (!f) { showToast('Penanda sudah tidak ada.'); return; }

    // Jika Sesi Pengganti, hapus langsung (aman + bisa di-Undo)
    if (f.jenis === 'ganti') {
      await window.v292HapusSesiPengganti(f.mulai);
      return;
    }

    const j = V292_JENIS[f.jenis] || V292_JENIS.libur;
    const rentangTxt = formatTanggalPendek(f.mulai) + (f.selesai && f.selesai !== f.mulai ? ' – ' + formatTanggalPendek(f.selesai) : '');
    v292TampilKonfirmasiModal(
      '🗑️ Hapus Penanda ' + j.label,
      'Hapus penanda <b>' + escapeHTML(j.emoji + ' ' + j.label) + '</b> (<b>' + escapeHTML(rentangTxt) + '</b>)' + (f.alasan ? ' — ' + escapeHTML(f.alasan) : '') + '?<br><br>Catatan nilai murid <b>tidak akan terhapus</b>.',
      '🗑️ Ya, Hapus',
      async () => {
        v292PushUndoKalender(f.mulai, 'Hapus ' + j.label + ' ' + rentangTxt);
        const backupLibur = JSON.parse(JSON.stringify(kal.libur));
        kal.libur = kal.libur.filter(x => x && x.id !== id);
        await saveState(false);
        renderTabel();
        showToast('🗑️ Penanda dihapus.', 'online');
        v292MuatUlangKalender();
        v292TampilkanFabUndo(j.label + ' ' + rentangTxt, async () => {
          v292KalenderGuru().libur = backupLibur;
          await saveState(false);
          renderTabel();
          v292MuatUlangKalender();
        });
      }
    );
  };

  // Hapus SEMUA penanda yang menyentuh satu tanggal (tanpa window.confirm() agar aman di iframe/WebView)
  window.v292HapusPenanda = async function (ymd) {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      showToast('👁️ Mode Pantau (Read-Only).');
      return;
    }
    const kal = v292KalenderGuru();
    const kena = (kal.libur || []).filter(f => f && v292DalamRentang(ymd, f.mulai, f.selesai));
    if (kena.length === 0) { showToast('Tanggal ini tidak berpenanda.'); return; }
    v292TampilKonfirmasiModal(
      '🗑️ Hapus Penanda Tanggal',
      'Hapus <b>' + kena.length + ' penanda</b> pada tanggal <b>' + escapeHTML(formatTanggalIndo(ymd)) + '</b>?<br><br>Catatan nilai murid tidak terpengaruh.',
      '🗑️ Ya, Hapus',
      async () => {
        v292PushUndoKalender(ymd, 'Hapus penanda ' + formatTanggalPendek(ymd));
        const backupLibur = JSON.parse(JSON.stringify(kal.libur));
        kal.libur = kal.libur.filter(f => !(f && v292DalamRentang(ymd, f.mulai, f.selesai)));
        await saveState(false);
        renderTabel();
        showToast('🗑️ Penanda tanggal dihapus.', 'online');
        v292MuatUlangKalender();
        v292TampilkanFabUndo('Penanda ' + formatTanggalPendek(ymd), async () => {
          v292KalenderGuru().libur = backupLibur;
          await saveState(false);
          renderTabel();
          v292MuatUlangKalender();
        });
      }
    );
  };

  // ==========================================
  // 4. SNAPSHOT ↩️ URUNGKAN (5 DTK, TOAST TIPIS) — HAPUS TANGGAL & KOSONGKAN TABEL EKSTRA
  // ==========================================
  let v292UndoAktif = null; // { label, pulihkan, timer }

  function v292RekamSnapshotTanggal(ymd) {
    const rec = (state.history && state.history[ymd]) ? JSON.parse(JSON.stringify(state.history[ymd])) : null;
    const ekstra = {};
    let jmlEkstra = 0;
    (state.students || []).forEach(st => {
      if (Array.isArray(st.extraSetoran) && st.extraSetoran.some(e => (e.tgl || '') === ymd)) {
        ekstra[st.id] = JSON.parse(JSON.stringify(st.extraSetoran));
        jmlEkstra += st.extraSetoran.filter(e => (e.tgl || '') === ymd).length;
      }
    });
    const kolom = (Array.isArray(window._ekstraKolomTabel))
      ? JSON.parse(JSON.stringify(window._ekstraKolomTabel.filter(c => (c.tgl || '') === ymd)))
      : null;
    const ada = !!rec || jmlEkstra > 0 || (kolom && kolom.length > 0);
    return { ymd: ymd, rec: rec, ekstra: ekstra, jmlEkstra: jmlEkstra, kolom: kolom, ada: ada };
  }

  function v292HentikanUndoAktif() {
    if (v292UndoAktif && v292UndoAktif.timer) clearInterval(v292UndoAktif.timer);
    v292UndoAktif = null;
    const toast = document.getElementById('fabUndoV292');
    if (toast) toast.classList.add('hidden-fab');
  }

  // v2.9.6: toast tipis sementara di atas menu bawah — teks + tombol Urungkan (5 dtk) + tutup ×
  function v292TampilkanFabUndo(label, pulihkan) {
    v292HentikanUndoAktif();
    const toast = document.getElementById('fabUndoV292');
    if (!toast) return;
    v292UndoAktif = { label: label, pulihkan: pulihkan, timer: null };
    let detik = 5;
    const txt = document.getElementById('v292UndoLabel');
    if (txt) txt.textContent = '🗑️ ' + label + ' dihapus — masih bisa dikembalikan';
    const lbl = document.getElementById('v292UndoDetik');
    if (lbl) lbl.textContent = detik;
    toast.classList.remove('hidden-fab');
    v292UndoAktif.timer = setInterval(() => {
      detik--;
      if (detik <= 0) {
        v292HentikanUndoAktif();
        return;
      }
      const l = document.getElementById('v292UndoDetik');
      if (l) l.textContent = detik;
    }, 1000);
  }

  // v2.9.6: tombol tutup "×" pada toast — menutup kesempatan urungkan
  window.v292TutupToastUndo = function () {
    v292HentikanUndoAktif();
  };

  window.v292UrungkanAksi = async function () {
    const aksi = v292UndoAktif;
    if (!aksi) return;
    v292HentikanUndoAktif();
    try {
      await aksi.pulihkan();
      showToast('↩️ ' + aksi.label + ' dikembalikan seperti semula.', 'online');
    } catch (e) {
      showToast('Gagal mengurungkan: ' + e.message, 'error');
    }
  };

  function v292PulihkanSnapshot(snap) {
    return async function () {
      // 1) Kembalikan riwayat hari yang terhapus
      if (snap.rec) {
        if (!state.history) state.history = {};
        state.history[snap.ymd] = JSON.parse(JSON.stringify(snap.rec));
      }
      // 2) Kembalikan setoran ekstra murid
      (state.students || []).forEach(st => {
        if (snap.ekstra && snap.ekstra[st.id]) {
          st.extraSetoran = JSON.parse(JSON.stringify(snap.ekstra[st.id]));
        }
      });
      // 3) Kembalikan kolom blok ekstra sesi (modul v28)
      if (snap.kolom && Array.isArray(window._ekstraKolomTabel)) {
        window._ekstraKolomTabel = window._ekstraKolomTabel
          .filter(c => (c.tgl || '') !== snap.ymd)
          .concat(JSON.parse(JSON.stringify(snap.kolom)));
      }
      perbaruiHeaderUI();
      renderTabel();
      await saveState(false);
    };
  }

  // Bungkus hapusTanggalKalender (v2.9.1): pasca-hapus, tawarkan Urungkan 8 dtk
  const _v292HapusTglAsli = window.hapusTanggalKalender;
  if (typeof _v292HapusTglAsli === 'function') {
    window.hapusTanggalKalender = async function (ymd) {
      const sebelum = v292RekamSnapshotTanggal(ymd);
      const hasil = await _v292HapusTglAsli.apply(this, arguments);
      const sesudah = v292RekamSnapshotTanggal(ymd);
      if (sebelum.ada && !sesudah.ada) {
        v292TampilkanFabUndo('Catatan tanggal ' + formatTanggalPendek(ymd), v292PulihkanSnapshot(sebelum));
      }
      return hasil;
    };
  }

  // Bungkus tombol "Kosongkan Tabel Ekstra Hari Ini" (v2.9.1): tombol asli memegang
  // referensi leksikal fungsi v29, maka tombolnya ditukar dengan klon yang memasang
  // snapshot sebelum aksi dan menawarkan Urungkan setelahnya.
  function v292PaketKosongEkstra() {
    const sebelum = v292RekamSnapshotTanggal(currentDate);
    return Promise.resolve(hapusSeluruhTabelEkstra()).then(() => {
      const sesudah = v292RekamSnapshotTanggal(currentDate);
      if (sebelum.ada && !sesudah.ada) {
        v292TampilkanFabUndo('Tabel ekstra ' + formatTanggalPendek(currentDate), v292PulihkanSnapshot(sebelum));
      }
    });
  }

  const _v292BukaEkstraAsli = window.bukaSimakEkstraTabel;
  window.bukaSimakEkstraTabel = function () {
    const hasil = _v292BukaEkstraAsli ? _v292BukaEkstraAsli.apply(this, arguments) : undefined;
    setTimeout(() => {
      const btn = document.getElementById('btnV29KosongkanEkstra');
      if (btn && !btn._v292Dipasang) {
        btn._v292Dipasang = true;
        const klon = btn.cloneNode(true);
        btn.replaceWith(klon);
        klon.addEventListener('click', v292PaketKosongEkstra);
      }
    }, 80);
    return hasil;
  };

  // ==========================================
  // 5. MODE HEMAT ANIMASI (+ PREFERS-REDUCED-MOTION)
  // ==========================================
  function v292TerapkanHemat() {
    const hemat = !!(state.animasiHemat);
    const sistem = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.body.classList.toggle('v292-hemat-animasi', hemat || sistem);
  }

  window.v292ToggleAnimasiHemat = async function (val) {
    state.animasiHemat = !!val;
    await saveState(false);
    v292TerapkanHemat();
    showToast(val ? '🐢 Mode Hemat Animasi aktif — aplikasi makin ringan.' : '✨ Animasi kembali normal.', 'online');
  };

  const _v292SetelanTampilanAsli = window.bukaSetelanTampilan;
  if (typeof _v292SetelanTampilanAsli === 'function') {
    window.bukaSetelanTampilan = function () {
      const hasil = _v292SetelanTampilanAsli.apply(this, arguments);
      setTimeout(() => {
        const body = document.getElementById('modalBody');
        if (!body || document.getElementById('v292CardHemat')) return;
        const card = document.createElement('div');
        card.className = 'card';
        card.id = 'v292CardHemat';
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div style="min-width:0;">
              <b style="font-size:13px; color:var(--green); display:block;">🐢 Mode Hemat Animasi</b>
              <small style="font-size:10.5px; color:var(--muted); display:block; margin-top:2px;">
                Matikan seluruh animasi, transisi &amp; latar 3D seketika agar aplikasi ringan di HP lemah dan hemat baterai.
                Otomatis ikut aktif bila sistem HP mengatur "kurangi gerakan".
              </small>
            </div>
            <label class="ios-switch" style="flex-shrink:0;">
              <input type="checkbox" ${state.animasiHemat ? 'checked' : ''} onchange="v292ToggleAnimasiHemat(this.checked)">
              <span class="ios-slider"></span>
            </label>
          </div>
        `;
        body.appendChild(card);
      }, 40);
      return hasil;
    };
  }

  // ==========================================
  // 6. DASBOR PIMPINAN: TAB 📅 KALENDER LEMBAGA + PENGINGAT TAB TIM
  // ==========================================
  let v292PimCalY = new Date().getFullYear();
  let v292PimCalM = new Date().getMonth();

  const _v292RenderPimAsli = window.renderDasborPimpinan;
  window.renderDasborPimpinan = function () {
    // Tab kalender lembaga: hindari kedip konten tab lama — kosongkan dulu
    if (typeof activePimpinanTab !== 'undefined' && activePimpinanTab === 'kalender') {
      const b = document.getElementById('pimpinanBody');
      if (b) b.innerHTML = '<div style="text-align:center; padding:30px; color:var(--muted); font-size:12px;">📅 Memuat kalender lembaga...</div>';
      setTimeout(v292SetelahRenderPimpinan, 60);
      return undefined;
    }
    const hasil = _v292RenderPimAsli ? _v292RenderPimAsli.apply(this, arguments) : undefined;
    setTimeout(v292SetelahRenderPimpinan, 60);
    return hasil;
  };

  function v292SetelahRenderPimpinan() {
    if (typeof activePimpinanTab === 'undefined') return;
    const body = document.getElementById('pimpinanBody');
    if (!body) return;

    if (activePimpinanTab === 'kalender') {
      v292RenderPanelKalenderPim(body);
      return;
    }

    // a) Sisipkan tombol tab 📅 Kalender pada baris sub-tab yang ada
    const tabsRow = body.querySelector('.sub-tabs');
    if (tabsRow && !document.getElementById('pimTabV292Kalender')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pimTabV292Kalender';
      btn.className = 'sub-tab-btn';
      btn.setAttribute('onclick', "setTabDasborPimpinan('kalender')");
      btn.innerHTML = '📅 Kalender';
      tabsRow.appendChild(btn);
    }

    // b) Tab 👔 Tim: pengingat validasi peran di sisi server (Worker)
    if (activePimpinanTab === 'tim') v292KartuPengingatTim(body);
  }

  function v292KartuPengingatTim(body) {
    if (document.getElementById('v292PengingatTim')) return;
    const kartu = document.createElement('div');
    kartu.id = 'v292PengingatTim';
    kartu.className = 'card';
    kartu.style.cssText = 'border-color:#93c5fd; background:#eff6ff; margin-top:10px;';
    kartu.innerHTML = `
      <b style="font-size:12px; color:#1d4ed8; display:block; margin-bottom:4px;">🔐 Validasi Peran Dijaga di Sisi Server</b>
      <div style="font-size:11px; color:#1e3a8a; line-height:1.6;">
        PIN &amp; peran pimpinan (Kepala Madrasah, Wakil, Koordinator, dll.) divalidasi langsung oleh
        <b>Cloudflare Worker</b> saat login (perintah <b>login_pimpinan</b>) — bukan hanya di aplikasi,
        dan PIN pimpinan tidak disimpan di perangkat.
        <ul style="margin:6px 0 0 18px; padding:0;">
          <li>Jangan bagikan <b>Kode Rahasia Pimpinan</b> kepada pihak di luar tim.</li>
          <li>Akun yang tidak lagi dipakai cukup dinonaktifkan atau dihapus di atas.</li>
          <li>Setiap perubahan daftar tim tersinkron ke Cloud (D1) secara otomatis.</li>
        </ul>
      </div>
    `;
    body.appendChild(kartu);
  }

  window.v292PimGeserBulan = function (delta) {
    v292PimCalM += delta;
    if (v292PimCalM < 0) { v292PimCalM = 11; v292PimCalY--; }
    if (v292PimCalM > 11) { v292PimCalM = 0; v292PimCalY++; }
    renderDasborPimpinan();
  };

  function v292RenderPanelKalenderPim(body) {
    const meta = (typeof lembagaMetaCache !== 'undefined' && lembagaMetaCache) ? lembagaMetaCache : {};
    const kal = (meta.kalenderLembaga && typeof meta.kalenderLembaga === 'object') ? meta.kalenderLembaga : { libur: [], nonSesi: { hari: [] } };
    const liburList = Array.isArray(kal.libur) ? kal.libur : [];
    const nonSesi = (kal.nonSesi && Array.isArray(kal.nonSesi.hari)) ? kal.nonSesi.hari : [];

    const firstDay = new Date(v292PimCalY, v292PimCalM, 1).getDay();
    const daysInMonth = new Date(v292PimCalY, v292PimCalM + 1, 0).getDate();

    let efektif = 0, libur = 0, jamkosong = 0;
    let cellsHTML = '';
    for (let i = 0; i < firstDay; i++) cellsHTML += '<div class="cal-cell empty"></div>';
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = v292PimCalY + '-' + String(v292PimCalM + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const liburKena = v292CariEntri(liburList, ymd);
      const dow = new Date(ymd + 'T00:00:00').getDay();
      const nonSesiKena = !liburKena && nonSesi.indexOf(dow) !== -1;
      if (liburKena) libur++;
      else if (nonSesiKena) jamkosong++;
      else efektif++;

      let cls = 'cal-cell ';
      if (liburKena) cls += 'v292-libur ';
      else if (nonSesiKena) cls += 'v292-jamkosong ';
      cellsHTML += '<div class="' + cls + '" title="' + escapeHTML(ymd) + '">' + day + '</div>';
    }

    const hariCheckbox = V292_HARI.map((h, idx) => `
      <label style="display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:700; color:var(--ink); background:${nonSesi.indexOf(idx) !== -1 ? '#ffedd5; border:1.5px solid #fdba74' : 'var(--bg); border:1.5px solid var(--line)'}; border-radius:9px; padding:5px 8px; cursor:pointer;">
        <input type="checkbox" class="v292-pim-hari" value="${idx}" ${nonSesi.indexOf(idx) !== -1 ? 'checked' : ''}> ${h}
      </label>
    `).join('');

    body.innerHTML = `
      <div class="sub-tabs" style="margin-bottom:12px;">
        <button type="button" class="sub-tab-btn" onclick="setTabDasborPimpinan('kelas')">🏆 Kelas</button>
        <button type="button" class="sub-tab-btn" onclick="setTabDasborPimpinan('cari')">🔍 Cari Murid</button>
        <button type="button" class="sub-tab-btn" onclick="setTabDasborPimpinan('kop')">📢 Info &amp; Kop</button>
        <button type="button" class="sub-tab-btn" onclick="setTabDasborPimpinan('tim')">👔 Tim (${(meta.leaders || []).length || 1})</button>
        <button type="button" class="sub-tab-btn active" id="pimTabV292Kalender">📅 Kalender</button>
      </div>

      <div class="card" style="background:var(--th-surah); border-color:var(--green);">
        <b style="font-size:12.5px; color:var(--th-surah-ink);">📅 Kalender Lembaga</b>
        <div style="font-size:11px; color:var(--ink); margin-top:4px; line-height:1.6;">
          Tetapkan <b>Libur Madrasah</b> dan <b>hari non-sesi rutin mingguan</b> di sini — otomatis diterima
          seluruh guru, tampil di kalender &amp; strip laporan mereka, serta di halaman murid &amp; wali
          (lihat.html &amp; wali.html). Tersinkron ke Cloud (D1) melalui baris LEMBAGA_META.
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin:10px 0;">
        <button type="button" class="btn-small alt" onclick="v292PimGeserBulan(-1)">◀ Bulan Lalu</button>
        <b style="font-size:14px; color:var(--green);">${V292_BULAN[v292PimCalM]} ${v292PimCalY}</b>
        <button type="button" class="btn-small alt" onclick="v292PimGeserBulan(1)">Bulan Depan ▶</button>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:10px;">
        <span class="v292-chip v292-chip-efektif">🟢 Efektif: ${efektif}</span>
        <span class="v292-chip v292-chip-libur">🌸 Libur Madrasah: ${libur}</span>
        <span class="v292-chip v292-chip-jamkosong">⏰ Non-Sesi Rutin: ${jamkosong}</span>
      </div>

      <div class="card" style="padding:10px;">
        <div class="cal-grid">
          ${V292_HARI.map(h => '<div class="cal-day-name">' + h.slice(0, 3) + '</div>').join('')}
          ${cellsHTML}
        </div>
      </div>

      <div class="card" style="margin-top:10px;">
        <b style="font-size:12.5px; color:var(--green); display:block; margin-bottom:6px;">🌸 Tandai Libur Madrasah</b>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="form-group">
            <label>Mulai Tanggal</label>
            <input type="date" id="v292PimMulai" class="form-control" value="${getTodayYMD()}">
          </div>
          <div class="form-group">
            <label>Selesai (opsional)</label>
            <input type="date" id="v292PimSelesai" class="form-control" value="">
          </div>
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <label>Alasan / Keterangan</label>
          <input type="text" id="v292PimAlasan" class="form-control" maxlength="80" placeholder="Contoh: Libur Semester 1, Iedul Fitri, Peringatan Hari Guru">
        </div>
        <button type="button" class="btn" style="margin-bottom:0;" onclick="v292SimpanLiburMadrasah()">💾 Simpan Libur Madrasah</button>
      </div>

      <div class="card" style="margin-top:10px;">
        <b style="font-size:12.5px; color:var(--green); display:block; margin-bottom:6px;">⏰ Hari Non-Sesi Rutin Mingguan</b>
        <p style="font-size:10.5px; color:var(--muted); margin:0 0 8px 0;">
          Hari yang di seluruh madrasah memang tidak ada sesi hafalan (mis. Ahad &amp; Jumat). Tanggal pada hari tsb dihitung Jam Kosong — bukan hari efektif.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">${hariCheckbox}</div>
        <button type="button" class="btn" style="margin-bottom:0;" onclick="v292SimpanNonSesiPim()">💾 Simpan Hari Non-Sesi</button>
      </div>

      ${liburList.length ? `
        <div class="card" style="margin-top:10px;">
          <b style="font-size:12.5px; color:var(--green); display:block; margin-bottom:6px;">🗑️ Daftar Libur Madrasah Terpasang</b>
          <div style="max-height:190px; overflow-y:auto;">
            ${liburList.slice().reverse().map(f => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 2px; border-bottom:1px dashed var(--line);">
                <span style="font-size:11.5px; font-weight:700; color:var(--ink); min-width:0;">
                  🌸 ${formatTanggalIndo(f.mulai)}${(f.selesai && f.selesai !== f.mulai) ? ' – ' + formatTanggalIndo(f.selesai) : ''}${f.alasan ? ' — ' + escapeHTML(f.alasan) : ''}
                </span>
                <button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px; flex-shrink:0;" onclick="v292HapusLiburMadrasah('${escapeHTML(f.id || '')}')">🗑️ Hapus</button>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  window.v292SimpanLiburMadrasah = async function () {
    if (!currentPimpinanKode) return;
    const mulai = (document.getElementById('v292PimMulai') || {}).value || '';
    const selesai = (document.getElementById('v292PimSelesai') || {}).value || '';
    const alasan = ((document.getElementById('v292PimAlasan') || {}).value || '').trim();
    if (!mulai) { showToast('⚠️ Isi tanggal mulai terlebih dahulu.'); return; }

    showLoading('Menyimpan libur madrasah...');
    try {
      const meta = (await muatMetadataLembaga(currentPimpinanKode, true)) || { kodeLembaga: currentPimpinanKode };
      meta.kalenderLembaga = (meta.kalenderLembaga && typeof meta.kalenderLembaga === 'object') ? meta.kalenderLembaga : { libur: [], nonSesi: { hari: [] } };
      if (!Array.isArray(meta.kalenderLembaga.libur)) meta.kalenderLembaga.libur = [];
      meta.kalenderLembaga.libur.push({
        id: 'L' + Date.now(),
        mulai: mulai,
        selesai: (selesai && selesai >= mulai) ? selesai : mulai,
        alasan: alasan
      });
      await simpanMetadataLembaga(currentPimpinanKode, meta);
      hideLoading();
      renderDasborPimpinan();
      showToast('🌸 Libur madrasah tersimpan & tersinkron ke seluruh guru.', 'online');
    } catch (e) {
      hideLoading();
      showToast('Gagal menyimpan: ' + e.message, 'error');
    }
  };

  window.v292SimpanNonSesiPim = async function () {
    if (!currentPimpinanKode) return;
    const dipilih = Array.from(document.querySelectorAll('input.v292-pim-hari:checked')).map(c => parseInt(c.value, 10)).sort();

    showLoading('Menyimpan hari non-sesi...');
    try {
      const meta = (await muatMetadataLembaga(currentPimpinanKode, true)) || { kodeLembaga: currentPimpinanKode };
      meta.kalenderLembaga = (meta.kalenderLembaga && typeof meta.kalenderLembaga === 'object') ? meta.kalenderLembaga : { libur: [], nonSesi: { hari: [] } };
      meta.kalenderLembaga.nonSesi = { hari: dipilih };
      await simpanMetadataLembaga(currentPimpinanKode, meta);
      hideLoading();
      renderDasborPimpinan();
      showToast(dipilih.length ? '⏰ Hari non-sesi tersimpan: ' + dipilih.map(h => V292_HARI[h]).join(', ') + '.' : '⏰ Hari non-sesi dikosongkan.', 'online');
    } catch (e) {
      hideLoading();
      showToast('Gagal menyimpan: ' + e.message, 'error');
    }
  };

  window.v292HapusLiburMadrasah = async function (id) {
    if (!currentPimpinanKode || !id) return;
    if (!confirm('Hapus penanda libur madrasah ini?\n\nKalender seluruh guru & halaman murid/wali akan kembali menganggap tanggal ini hari efektif normal.')) return;

    showLoading('Menghapus libur madrasah...');
    try {
      const meta = (await muatMetadataLembaga(currentPimpinanKode, true)) || { kodeLembaga: currentPimpinanKode };
      if (meta.kalenderLembaga && Array.isArray(meta.kalenderLembaga.libur)) {
        meta.kalenderLembaga.libur = meta.kalenderLembaga.libur.filter(f => f && f.id !== id);
      }
      await simpanMetadataLembaga(currentPimpinanKode, meta);
      hideLoading();
      renderDasborPimpinan();
      showToast('🗑️ Libur madrasah dihapus.', 'online');
    } catch (e) {
      hideLoading();
      showToast('Gagal menghapus: ' + e.message, 'error');
    }
  };

  // ==========================================
  // 7. CERMIN KALENDER LEMBAGA (MUAT & SIMPAN METADATA) UNTUK HALAMAN BACA-SAJA
  // ==========================================
  if (typeof muatMetadataLembaga === 'function' && !window.muatMetadataLembaga._v292Cermin) {
    const _v292MuatMetaAsli = muatMetadataLembaga;
    window.muatMetadataLembaga = async function () {
      const hasil = await _v292MuatMetaAsli.apply(this, arguments);
      try { v292CerminMeta(arguments[0]); } catch (e) { /* abaikan */ }
      try { v292PerbaruiStripRekap(); } catch (e) { /* abaikan */ }
      return hasil;
    };
    window.muatMetadataLembaga._v292Cermin = true;
  }

  if (typeof simpanMetadataLembaga === 'function' && !window.simpanMetadataLembaga._v292Cermin) {
    const _v292SimpanMetaAsli = simpanMetadataLembaga;
    window.simpanMetadataLembaga = async function () {
      const hasil = await _v292SimpanMetaAsli.apply(this, arguments);
      try { v292CerminMeta(arguments[0]); } catch (e) { /* abaikan */ }
      return hasil;
    };
    window.simpanMetadataLembaga._v292Cermin = true;
  }

  // ==========================================
  // INISIALISASI
  // ==========================================
  function v292Init() {
    // v2.9.6: Toast Urungkan — tipis di atas menu bawah (bukan tombol mengambang)
    if (!document.getElementById('fabUndoV292')) {
      const toast = document.createElement('div');
      toast.id = 'fabUndoV292';
      toast.className = 'hidden-fab';
      toast.setAttribute('role', 'status');
      toast.innerHTML =
        '<span class="v292-undo-txt" id="v292UndoLabel"></span>' +
        '<button type="button" class="v292-undo-btn" onclick="v292UrungkanAksi()">↩️ Urungkan (<span id="v292UndoDetik">5</span> dtk)</button>' +
        '<button type="button" class="v292-undo-close" onclick="v292TutupToastUndo()" title="Tutup" aria-label="Tutup">×</button>';
      document.body.appendChild(toast);
    }
    // Pastikan kalender kelas ada
    try { v292KalenderGuru(); } catch (e) { /* state belum siap */ }
    // Terapkan hemat animasi (termasuk hormat prefers-reduced-motion)
    try { v292TerapkanHemat(); } catch (e) { /* abaikan */ }
    // Ikuti perubahan preferensi sistem
    if (window.matchMedia) {
      try {
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { try { v292TerapkanHemat(); } catch (e) {} });
      } catch (e) { /* abaikan */ }
    }
  }

  if (typeof window !== 'undefined') {
    const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
    window.JURNAL_ADDON_REGISTRY = reg;
    if (!reg.some((item) => item && item.version === '2.9.2')) {
      reg.push({
        version: '2.9.2',
        file: 'js/v292-addon.js',
        date: '19 Desember 2026 • Pukul 01:45 WIB',
        title: 'Kalender 3 Status, Libur Dua Lapis, Strip Rekap & Mode Hemat Animasi',
        active: false
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', v292Init);
  } else {
    v292Init();
  }

})();
