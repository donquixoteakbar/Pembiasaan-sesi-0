// ==========================================
// V2.9.5 + V2.9.6 ADD-ON — MANAJEMEN SEMESTER & KENAIKAN KELAS
// ==========================================
// Tambahan v2.9.6 (hotfix & penyempurnaan):
//   A. FIX BUG CARRY-OVER KOSONG: saat Tutup Semester, nilai TERBAIK per blok
//      (kunci `${studentId}_${surahId}_${rangeIdx}`) dari seluruh tanggal
//      carry-over disuntikkan langsung ke catatan HARI INI semester baru
//      (touched: true) — tabel terbuka langsung terisi, tidak kosong. Riwayat
//      tanggal lama tetap disimpan agar log historis tidak hilang.
//   B. FIX BUG SURAH SEMESTER 1 TERBAWA: target surah semester baru kini HANYA
//      berisi surah carry-over (tidak digabung sisa target semester lama),
//      dengan tombol cepat "➕ Tambah Surah" (dari arsip semester lama atau
//      custom guru) yang otomatis terbuka setelah masuk semester baru.
//   C. 3-MODE PEMILIH SEMESTER DI ATAS TABEL GURU: [🟢 Sem Aktif] tabel aktif
//      yang bisa diedit, [📦 Arsip Sem] tabel read-only semester lama (murid
//      tuntas sampai batas semester itu otomatis 100% emas 👑), dan
//      [📚 Semua (Sem 1 | Sem 2)] tabel gabungan setahun penuh dengan sekat
//      vertikal tebal berlabel antar semester + persen Sem 1, Sem 2 & Total.
//   D. SEKAT ANTAR-SURAH (garis vertikal tipis abu 2px) di setiap batas
//      pergantian surah pada header maupun sel baris murid, dibedakan jelas
//      dari sekat antar-semester (garis tebal emas 4px).
// Isi modul (rilis v2.9.5):
//   1. MIGRASI AMAN (idempoten): data lama v2.9.4 otomatis diberi struktur
//      semester (metaSemester / arsipSemester / carryOverSemester) berlabel
//      "Semester 1" — tidak ada nilai, kehadiran, foto, avatar, bingkai atau
//      catatan yang dihapus. Arsip lama (state.archives) ikut dimigrasi.
//   2. PANEL "📅 Manajemen Semester" di Setelan guru:
//        • Atur Tahun Ajaran & Semester Aktif (1 / 2)
//        • Target surah per semester (memakai editor Target Surah yang ada)
//        • "⏩ Pindahkan Surah ke Semester Berikutnya" (carry-over): surah
//          dikeluarkan dari pembagi semester aktif sehingga murid yang
//          menuntaskan seluruh blok tersisa langsung Mumtaz 100% emas + 👑;
//          nilai beserta riwayat tanggalnya TIDAK dihapus — disimpan ke
//          carryOverSemester dan otomatis muncul saat semester baru dibuka.
//        • "📦 Tutup Semester & Mulai Semester Baru": snapshot arsip
//          read-only (nilai, absen, target, persentase tetap bisa dilihat),
//          backup file .json otomatis sebelum menutup, dan semester baru
//          dengan daftar murid (nama, foto, avatar, bingkai) terbawa.
//   3. PEMILIH SEMESTER di lihat.html & wali.html: dropdown ringkas di atas
//      konten — persentase, Mumtaz 100% emas, Peta Juz 30, Rerata 4 Aspek &
//      Cetak PDF otomatis mengikuti semester terpilih; privasi wali
//      ("Perlu Dibimbing < 50%" tanpa nama) tetap terjaga di semua semester.
//   4. Helper kehadiran yang mengecualikan hari libur (penanda guru; madrasah
//      ikut dihitung bila metadata lembaga tersedia di cache).
// Keamanan: seluruh data dinamis dirender lewat escapeHTML/v95esc.
// ==========================================

(function () {
  'use strict';
  if (window.V295Semester) return; // cegah pemuatan ganda

  // ---------- Util mandiri (tidak menimpa global mana pun) ----------
  function v95esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function v95HariIni() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function v95TglIndo(ymd) {
    const p = String(ymd || '').split('-');
    if (p.length !== 3) return v95esc(ymd || '-');
    const bln = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const bi = Number(p[1]) - 1;
    return Number(p[2]) + ' ' + (bln[bi] || '?') + ' ' + p[0];
  }
  function v95Deep(o) {
    if (o === undefined || o === null) return Array.isArray(o) ? [] : {};
    return JSON.parse(JSON.stringify(o));
  }
  function v95SaranTA() {
    const d = new Date();
    const y = d.getFullYear();
    const m = d.getMonth(); // 0-11, Juli = 6
    if (m >= 6) return { ta: y + '/' + (y + 1), semester: 1 };
    return { ta: (y - 1) + '/' + y, semester: 2 };
  }
  function v95LabelSemester(meta) {
    if (!meta || typeof meta !== 'object') return 'Semester 1';
    if (meta.label) return String(meta.label);
    return 'Semester ' + (meta.semesterAktif || 1) + (meta.tahunAjaran ? ' • TA ' + meta.tahunAjaran : '');
  }

  // v2.9.6: nilai TERBAIK per kunci blok dari penampungan marksByDate
  // (bentuk { 'YYYY-MM-DD': { 'muridId_surahId_rangeIdx': 'good|mid|bad|note' } })
  function terbaikDariMarksByDate(marksByDate) {
    const rank = { good: 4, mid: 3, bad: 2, note: 1 };
    const best = {};
    Object.keys(marksByDate || {}).forEach(ymd => {
      const m = marksByDate[ymd] || {};
      Object.keys(m).forEach(k => {
        const v = m[k];
        if (!v) return;
        if (!best[k] || (rank[v] || 0) > (rank[best[k]] || 0)) best[k] = v;
      });
    });
    return best;
  }

  // ---------- 1. MIGRASI AMAN & IDEMPOTEN ----------
  function migrasi(st) {
    if (!st || typeof st !== 'object') return st;
    let berubah = false;

    if (!st.metaSemester || typeof st.metaSemester !== 'object') {
      const saran = v95SaranTA();
      st.metaSemester = {
        tahunAjaran: saran.ta,
        semesterAktif: 1,
        label: 'Semester 1'
      };
      berubah = true;
    }
    if (!st.metaSemester.label) {
      st.metaSemester.label = 'Semester ' + (st.metaSemester.semesterAktif || 1);
      berubah = true;
    }
    if (!Array.isArray(st.arsipSemester)) {
      st.arsipSemester = [];
      berubah = true;
    }

    // Migrasi arsip lama (fitur v2.5: state.archives) → arsipSemester
    if (Array.isArray(st.archives) && st.archives.length) {
      const sudah = {};
      st.arsipSemester.forEach(a => { if (a && a.legacyId) sudah[a.legacyId] = true; });
      st.archives.forEach(a => {
        if (!a || !a.id || sudah[a.id]) return;
        st.arsipSemester.push({
          id: 'v95_' + a.id,
          legacyId: a.id,
          label: a.title || 'Arsip Semester',
          tahunAjaran: '-',
          semester: null,
          surahs: v95Deep(a.surahs || []),
          history: v95Deep(a.history || {}),
          students: [],
          tanggalTutup: a.archivedAt || '',
          dariMigrasiLama: true
        });
        berubah = true;
      });
    }

    if (!st.carryOverSemester || typeof st.carryOverSemester !== 'object') {
      st.carryOverSemester = { surahs: [], marksByDate: {}, dariLabel: '' };
      berubah = true;
    }
    if (!Array.isArray(st.carryOverSemester.surahs)) st.carryOverSemester.surahs = [];
    if (!st.carryOverSemester.marksByDate || typeof st.carryOverSemester.marksByDate !== 'object') {
      st.carryOverSemester.marksByDate = {};
    }
    if (typeof st.carryOverSemester.dariLabel !== 'string') st.carryOverSemester.dariLabel = '';
    return berubah;
  }

  // ---------- 2. HARI LIBUR (dua lapis bila meta tersedia) ----------
  // Bentuk entri kalender: { jenis: 'libur'|'jamkosong'|'ganti', mulai: 'YYYY-MM-DD', selesai: 'YYYY-MM-DD'|'', alasan }
  function adalahTanggalLibur(st, ymd) {
    const y = String(ymd || '');
    if (!y) return false;
    const kal = (st && st.kalenderKelas && Array.isArray(st.kalenderKelas.libur)) ? st.kalenderKelas.libur : [];
    for (let i = 0; i < kal.length; i++) {
      const f = kal[i];
      if (!f || f.jenis !== 'libur' || !f.mulai) continue;
      const akhir = f.selesai || f.mulai;
      if (y >= String(f.mulai) && y <= String(akhir)) return true;
    }
    try {
      const meta = (typeof lembagaMetaCache !== 'undefined' && lembagaMetaCache && lembagaMetaCache.kalenderLembaga) ? lembagaMetaCache.kalenderLembaga : null;
      const ml = (meta && Array.isArray(meta.libur)) ? meta.libur : [];
      for (let j = 0; j < ml.length; j++) {
        const f2 = ml[j];
        if (!f2 || !f2.mulai) continue;
        const akhir2 = f2.selesai || f2.mulai;
        if (y >= String(f2.mulai) && y <= String(akhir2)) return true;
      }
    } catch (e) { /* halaman baca-saja tanpa meta lembaga */ }
    return false;
  }

  // Kehadiran bersih: hari libur tidak dihitung
  function hitungKehadiranBersih(st, muridId) {
    const att = { H: 0, S: 0, I: 0, A: 0 };
    Object.keys((st && st.history) || {}).forEach(ymd => {
      if (adalahTanggalLibur(st, ymd)) return; // hari libur dikecualikan
      const c = ((st.history[ymd] || {}).attendance || {})[muridId];
      if (c && att[c] !== undefined) att[c]++;
    });
    return att;
  }

  // ---------- 3. VIEW-STATE HALAMAN BACA-SAJA (lihat/wali) ----------
  let _stTerakhir = null;
  let _viewerRerender = null;
  let _viewerTerpasang = false;
  let _observerTimer = null;
  let _pilihanAktif = 'aktif';

  function pilihanTersimpan() {
    try { return sessionStorage.getItem('v295_sem_pilih') || 'aktif'; } catch (e) { return 'aktif'; }
  }

  function viewState(st) {
    if (st) _stTerakhir = st;
    const sumber = st || _stTerakhir;
    if (!sumber) return sumber;
    const pilih = pilihanTersimpan();
    if (pilih === 'aktif' || pilih.indexOf('arc:') !== 0) return sumber;
    const id = pilih.slice(4);
    const arc = (sumber.arsipSemester || []).find(a => a && a.id === id);
    if (!arc) return sumber;
    const turunan = Object.assign({}, sumber, {
      surahs: arc.surahs || [],
      history: arc.history || {},
      students: (Array.isArray(arc.students) && arc.students.length) ? arc.students : (sumber.students || [])
    });
    return turunan;
  }

  function opsiSemester(st) {
    const daftar = [{ key: 'aktif', label: '🟢 Aktif: ' + v95LabelSemester(st && st.metaSemester) }];
    ((st && st.arsipSemester) || []).forEach(a => {
      if (!a) return;
      daftar.push({
        key: 'arc:' + a.id,
        label: '📦 ' + (a.label || 'Arsip') + (a.tanggalTutup ? ' — tutup ' + v95TglIndo(a.tanggalTutup) : '')
      });
    });
    return daftar;
  }

  function suntikPicker(st) {
    const app = document.getElementById('app');
    if (!app) return;
    let bar = document.getElementById('v295SemBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v295SemBar';
      bar.className = 'no-print';
      bar.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 12px;background:#f8fafc;border-bottom:1.5px solid #e2e8f0;position:sticky;top:0;z-index:40;';
      const lbl = document.createElement('span');
      lbl.style.cssText = 'font-size:11px;font-weight:800;color:#64748b;white-space:nowrap;';
      lbl.textContent = '📅 Semester:';
      const sel = document.createElement('select');
      sel.id = 'v295SemPilih';
      sel.style.cssText = 'flex:1;min-width:0;padding:7px 9px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:12.5px;font-weight:700;background:#fff;color:#0f172a;';
      sel.addEventListener('change', function () {
        _pilihanAktif = sel.value || 'aktif';
        try { sessionStorage.setItem('v295_sem_pilih', _pilihanAktif); } catch (e) {}
        if (_viewerRerender) _viewerRerender();
      });
      bar.appendChild(lbl);
      bar.appendChild(sel);
      app.insertBefore(bar, app.firstChild);
    }
    // Isi ulang opsi (arsip bisa bertambah) tanpa menimpa pilihan pengguna
    const sel = document.getElementById('v295SemPilih');
    if (!sel) return;
    const nilaiLama = _pilihanAktif;
    while (sel.firstChild) sel.removeChild(sel.firstChild);
    opsiSemester(st).forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.key;
      opt.textContent = o.label; // textContent = aman XSS
      sel.appendChild(opt);
    });
    const opsiAda = Array.prototype.some.call(sel.options, o => o.value === nilaiLama);
    _pilihanAktif = opsiAda ? nilaiLama : 'aktif';
    sel.value = _pilihanAktif;
  }

  function registerViewer(rerenderFn) {
    _viewerRerender = (typeof rerenderFn === 'function') ? rerenderFn : null;
    const app = document.getElementById('app');
    if (!app) {
      setTimeout(function () { registerViewer(rerenderFn); }, 300);
      return;
    }
    if (_viewerTerpasang) return;
    _viewerTerpasang = true;
    try {
      new MutationObserver(function () {
        clearTimeout(_observerTimer);
        _observerTimer = setTimeout(function () {
          suntikPicker(_stTerakhir);
        }, 120);
      }).observe(app, { childList: true, subtree: false });
    } catch (e) { /* browser lama */ }
    suntikPicker(_stTerakhir);
  }

  // ---------- 4. PANEL GURU: MANAJEMEN SEMESTER ----------
  function panel() {
    if (typeof state === 'undefined' || !state) return;
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      if (typeof showToast === 'function') showToast('👁️ Mode Pantau Rekan: manajemen semester dinonaktifkan.');
      return;
    }
    migrasi(state);
    const meta = state.metaSemester;
    const saran = v95SaranTA();
    const co = state.carryOverSemester || { surahs: [] };
    const jmlArsip = (state.arsipSemester || []).length;
    const totalBlok = (state.surahs || []).reduce((a, s) => a + ((s.ranges || []).length), 0);

    const carryHTML = (co.surahs || []).length === 0
      ? '<div style="font-size:11px; color:var(--muted);">Belum ada surah yang ditunda ke semester berikutnya.</div>'
      : (co.surahs || []).map((s, i) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid var(--line); border-radius:10px; margin-bottom:5px; background:var(--paper2);">
            <div style="min-width:0;">
              <b style="font-size:12px; color:var(--ink);">📖 ${v95esc(s.name)}</b>
              <div style="font-size:10px; color:var(--muted);">${(s.ranges || []).length} blok • nilai &amp; riwayat ikut pindah</div>
            </div>
            <button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px; flex-shrink:0;" onclick="v295BatalkanCarryOver(${i})">✕ Batal</button>
          </div>
        `).join('');

    if (typeof showModal !== 'function') return;
    showModal('📅 Manajemen Semester & Kenaikan Kelas', `
      <div class="card" style="background:var(--th-surah); border-color:var(--green);">
        <b style="font-size:14px; color:var(--th-surah-ink);">🗓️ ${v95esc(v95LabelSemester(meta))}</b>
        <div style="font-size:11px; color:var(--ink); margin-top:3px;">
          Tahun Ajaran <b>${v95esc(meta.tahunAjaran || '-')}</b> &bull; Semester ke-<b>${v95esc(meta.semesterAktif || 1)}</b>
          &bull; Kelas <b>${v95esc(state.kelas || '-')}</b> &bull; ${(state.students || []).length} murid
        </div>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">⚙️ Atur Semester Aktif</b>
        <div style="display:grid; grid-template-columns:1.4fr 1fr; gap:8px;">
          <div class="form-group" style="margin-bottom:6px;">
            <label>Tahun Ajaran</label>
            <input type="text" id="v95TA" class="form-control" placeholder="Contoh: ${v95esc(saran.ta)}" value="${v95esc(meta.tahunAjaran || '')}">
          </div>
          <div class="form-group" style="margin-bottom:6px;">
            <label>Semester Aktif</label>
            <select id="v95Sem" class="form-control">
              <option value="1" ${Number(meta.semesterAktif) === 1 ? 'selected' : ''}>Semester 1 (Ganjil)</option>
              <option value="2" ${Number(meta.semesterAktif) === 2 ? 'selected' : ''}>Semester 2 (Genap)</option>
            </select>
          </div>
        </div>
        <button type="button" class="btn alt" style="margin-bottom:0; font-size:12px;" onclick="v295SimpanMetaSemester()">💾 Simpan Semester Aktif</button>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">📖 Target Surah Semester Aktif</b>
        <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">
          ${(state.surahs || []).length} surah &bull; ${totalBlok} blok penilaian. Ubah daftar/blok target khusus untuk semester ini lewat editor Target Surah.
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${typeof bukaSetelanSurah === 'function' ? '<button type="button" class="btn alt" style="margin-bottom:0; font-size:12px;" onclick="bukaSetelanSurah()">📝 Editor Target Surah</button>' : ''}
          <button type="button" class="btn gold" style="margin-bottom:0; font-size:12px;" onclick="v295TambahSurahBuka()">➕ Tambah Surah Cepat…</button>
        </div>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">⏩ Pindahkan Surah ke Semester Berikutnya</b>
        <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">
          Untuk surah yang terlanjur disetor semester ini padahal target semester depan (mis. Al-Fajr). Surah dikeluarkan dari pembagi semester aktif — murid yang tuntas seluruh blok tersisa langsung <b>100% Mumtaz emas 👑</b>. Nilai &amp; riwayat tanggalnya <b>tidak dihapus</b> dan otomatis muncul di semester berikutnya.
        </div>
        ${carryHTML}
        ${(state.surahs || []).length ? '<button type="button" class="btn gold" style="margin-bottom:0; font-size:12px;" onclick="v295MulaiPindahSurah()">⏩ Pindahkan Surah…</button>' : ''}
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">📦 Tutup Semester &amp; Mulai Semester Baru</b>
        <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">
          Semester ini diarsipkan <b>read-only</b> (nilai, absen, target &amp; persentase tetap bisa dilihat), <b>backup .json otomatis diunduh</b> lebih dulu, lalu semester baru dibuka dengan daftar murid (nama, foto, avatar &amp; bingkai) otomatis terbawa. Nilai tabel mulai dari awal; surah yang ditunda ikut masuk.
        </div>
        <button type="button" class="btn" style="margin-bottom:0; font-size:12px;" onclick="v295TutupSemester()">📦 Tutup Semester Ini…</button>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">📂 Arsip Semester (${jmlArsip})</b>
        ${jmlArsip === 0
          ? '<div style="font-size:11px; color:var(--muted);">Belum ada semester yang ditutup.</div>'
          : '<button type="button" class="btn alt" style="margin-bottom:0; font-size:12px;" onclick="v295LihatArsipSemester()">📂 Buka Daftar Arsip</button>'}
      </div>
    `, { onBack: () => bukaPengaturan() });
  }

  function simpanMeta() {
    if (typeof state === 'undefined' || !state) return;
    const taInput = document.getElementById('v95TA');
    const semInput = document.getElementById('v95Sem');
    const ta = String((taInput && taInput.value) || '').trim();
    const sem = Number((semInput && semInput.value) || 1);
    if (!/^\d{4}\s*\/\s*\d{4}$/.test(ta)) {
      alert('Format Tahun Ajaran: 2026/2027 (empat angka, garis miring, empat angka).');
      return;
    }
    const taBersih = ta.replace(/\s+/g, '');
    migrasi(state);
    state.metaSemester = {
      tahunAjaran: taBersih,
      semesterAktif: sem === 2 ? 2 : 1,
      label: 'Semester ' + (sem === 2 ? 2 : 1)
    };
    if (typeof saveState === 'function') saveState(false);
    if (typeof showToast === 'function') showToast('✅ Semester aktif: ' + v95LabelSemester(state.metaSemester), 'online');
    panel();
  }

  // ---------- 5. CARRY-OVER SURAH ----------
  function mulaiPindahSurah() {
    if (typeof state === 'undefined' || !state || !(state.surahs || []).length) return;
    const opsi = (state.surahs || []).map(s =>
      `<option value="${v95esc(s.id)}">${v95esc(s.name)} — ${(s.ranges || []).length} blok (${v95esc((s.ranges || []).join(', '))})</option>`
    ).join('');
    showModal('⏩ Pindahkan Surah ke Semester Berikutnya', `
      <div class="card" style="background:#fffbeb; border-color:#f59e0b;">
        <b style="font-size:12.5px; color:#b45309;">Cara kerja:</b>
        <ol style="font-size:11px; color:#92400e; margin:6px 0 0 0; padding-left:18px; line-height:1.6;">
          <li>Surah <b>keluar dari pembagi</b> target semester aktif — murid yang sudah tuntas seluruh blok tersisa otomatis terhitung <b>100% (Mumtaz emas + 👑)</b>.</li>
          <li>Seluruh <b>nilai blok surah itu beserta riwayat tanggalnya TIDAK dihapus</b> — tersalin ke penampungan semester berikutnya.</li>
          <li>Saat semester baru dibuka (Tutup Semester), surah &amp; nilainya <b>otomatis muncul kembali</b>.</li>
        </ol>
      </div>
      <div class="card">
        <div class="form-group" style="margin-bottom:0;">
          <label>Pilih Surah yang Dipindahkan</label>
          <select id="v95SurahPindah" class="form-control">${opsi}</select>
        </div>
      </div>
      <button type="button" class="btn gold" style="margin-bottom:0;" onclick="v295EksekusiPindahSurah()">⏩ Pindahkan Sekarang</button>
    `, { onBack: () => panel() });
  }

  function ekstrakMarksSurah(hist, surahId) {
    const hasil = {};
    Object.keys(hist || {}).forEach(ymd => {
      const marks = (hist[ymd] && hist[ymd].marks) || {};
      const ambil = {};
      Object.keys(marks).forEach(k => {
        const bagian = k.split('_');
        if (bagian.length >= 3 && String(bagian[1]) === String(surahId) && marks[k]) ambil[k] = marks[k];
      });
      if (Object.keys(ambil).length) hasil[ymd] = ambil;
    });
    return hasil;
  }

  function eksekusiPindahSurah() {
    if (typeof state === 'undefined' || !state) return;
    const sel = document.getElementById('v95SurahPindah');
    const sid = sel ? sel.value : '';
    const idx = (state.surahs || []).findIndex(s => String(s.id) === String(sid));
    if (idx === -1) { alert('Surah tidak ditemukan.'); return; }
    const surah = state.surahs[idx];
    if (!confirm('Pindahkan ' + (surah.name || 'surah') + ' ke semester berikutnya?\n\n- Surah keluar dari pembagi semester aktif (murid tuntas blok tersisa = 100%)\n- Nilai & riwayat tanggalnya tidak dihapus, tersalin ke semester berikutnya')) return;
    migrasi(state);
    const co = state.carryOverSemester;
    if (!co.surahs.some(s => String(s.id) === String(surah.id))) {
      co.surahs.push(v95Deep(surah));
    }
    const marksBaru = ekstrakMarksSurah(state.history, surah.id);
    Object.keys(marksBaru).forEach(ymd => {
      co.marksByDate[ymd] = Object.assign({}, co.marksByDate[ymd] || {}, marksBaru[ymd]);
    });
    co.dariLabel = v95LabelSemester(state.metaSemester);
    state.surahs.splice(idx, 1);
    if (typeof saveState === 'function') saveState(false);
    if (typeof showToast === 'function') showToast('⏩ ' + (surah.name || 'Surah') + ' ditunda ke semester berikutnya (nilai tetap aman).', 'online');
    tutupModal();
    panel();
  }

  function batalkanCarryOver(idx) {
    if (typeof state === 'undefined' || !state) return;
    migrasi(state);
    const co = state.carryOverSemester;
    const surah = (co.surahs || [])[idx];
    if (!surah) return;
    if (!confirm('Batalkan penundaan ' + (surah.name || 'surah') + '?\n\nSurah kembali menjadi target semester aktif. Salinan nilai di penampungan dibuang — catatan asli di riwayat tanggal tidak pernah terhapus.')) return;
    co.surahs.splice(idx, 1);
    Object.keys(co.marksByDate || {}).forEach(ymd => {
      const peta = co.marksByDate[ymd] || {};
      Object.keys(peta).forEach(k => {
        const bagian = k.split('_');
        if (bagian.length >= 3 && String(bagian[1]) === String(surah.id)) delete peta[k];
      });
      if (!Object.keys(peta).length) delete co.marksByDate[ymd];
    });
    if (!(state.surahs || []).some(s => String(s.id) === String(surah.id))) {
      state.surahs.push(v95Deep(surah));
    }
    if (typeof saveState === 'function') saveState(false);
    if (typeof showToast === 'function') showToast('↩️ Penundaan surah dibatalkan.', 'online');
    panel();
  }

  // ---------- 6. TUTUP SEMESTER & MULAI SEMESTER BARU ----------
  function tutupSemester() {
    if (typeof state === 'undefined' || !state) return;
    migrasi(state);
    const meta = state.metaSemester;
    const label = v95LabelSemester(meta);
    const co = state.carryOverSemester || { surahs: [] };
    const semLama = Number(meta.semesterAktif) || 1;
    const semBaru = semLama === 1 ? 2 : 1;
    let taBaru = meta.tahunAjaran || v95SaranTA().ta;
    const cocok = /^(\d{4})\/(\d{4})$/.exec(String(taBaru).trim());
    if (semLama === 2 && cocok) taBaru = (Number(cocok[1]) + 1) + '/' + (Number(cocok[2]) + 1);

    showModal('📦 Tutup Semester & Mulai Semester Baru', `
      <div class="card" style="background:#fef2f2; border-color:#fca5a5;">
        <b style="font-size:13px; color:#b91c1c;">Yang akan terjadi:</b>
        <ol style="font-size:11.5px; color:#7f1d1d; margin:6px 0 0 0; padding-left:18px; line-height:1.7;">
          <li><b>Backup otomatis:</b> file cadangan .json semester <b>${v95esc(label)}</b> terunduh sendiri sebelum apa pun diubah.</li>
          <li><b>Arsip read-only:</b> nilai, absen, target &amp; persentase akhir semester ini tersimpan dan tetap bisa dilihat kapan pun.</li>
          <li><b>Semester baru dibuka:</b> <b>Semester ${semBaru} • TA ${v95esc(taBaru)}</b> — daftar murid (nama, foto, avatar &amp; bingkai) <b>otomatis terbawa</b>, nilai tabel mulai dari awal.</li>
          <li><b>Surah yang ditunda</b> (${(co.surahs || []).length} surah) beserta nilainya otomatis masuk semester baru.</li>
        </ol>
      </div>
      <div class="card">
        <div style="font-size:12px; color:var(--ink); line-height:1.7;">
          • Semester ditutup: <b>${v95esc(label)}</b><br>
          • Kelas: <b>${v95esc(state.kelas || '-')}</b> — ${(state.students || []).length} murid<br>
          • Jumlah catatan tanggal: <b>${Object.keys(state.history || {}).length}</b>
        </div>
      </div>
      <button type="button" class="btn gold" style="margin-bottom:0;" onclick="v295EksekusiTutupSemester()">📦 Ya — Backup, Arsipkan &amp; Mulai Semester ${semBaru}</button>
    `, { onBack: () => panel() });
  }

  async function eksekusiTutupSemester() {
    if (typeof state === 'undefined' || !state) return;
    migrasi(state);
    const metaLama = state.metaSemester;
    const labelTutup = v95LabelSemester(metaLama);
    const semLama = Number(metaLama.semesterAktif) || 1;
    const semBaru = semLama === 1 ? 2 : 1;
    let taBaru = metaLama.tahunAjaran || v95SaranTA().ta;
    const cocok = /^(\d{4})\/(\d{4})$/.exec(String(taBaru).trim());
    if (semLama === 2 && cocok) taBaru = (Number(cocok[1]) + 1) + '/' + (Number(cocok[2]) + 1);

    // 1) Snapshot arsip read-only
    state.arsipSemester.unshift({
      id: 'v95_' + Date.now(),
      label: labelTutup,
      tahunAjaran: metaLama.tahunAjaran || '-',
      semester: semLama,
      surahs: v95Deep(state.surahs || []),
      history: v95Deep(state.history || {}),
      students: v95Deep(state.students || []),
      ekstraPresets: v95Deep(state.ekstraPresets || []),
      kalenderKelas: v95Deep(state.kalenderKelas || { libur: [] }),
      tanggalTutup: v95HariIni(),
      ditutupOleh: state.guru || '',
      kelas: state.kelas || ''
    });

    // 2) Backup file .json otomatis SEBELUM mengubah semester (snapshot lengkap)
    try { if (typeof eksporBackupJSON === 'function') eksporBackupJSON(); } catch (e) {}

    // 3) Buka semester baru
    state.metaSemester = { tahunAjaran: taBaru, semesterAktif: semBaru, label: 'Semester ' + semBaru };

    // 4) Riwayat baru + injeksi nilai carry-over (murid & foto tidak disentuh)
    //    v2.9.6 FIX BUG CARRY-OVER KOSONG: selain menyimpan riwayat tanggal lama,
    //    nilai TERBAIK per blok (kunci `${studentId}_${surahId}_${rangeIdx}`)
    //    dari seluruh tanggal carry-over disuntikkan langsung ke catatan HARI
    //    INI agar saat semester baru terbuka, seluruh capaian surah carry-over
    //    (mis. Al-Fajr) LANGSUNG terlihat di tabel — tidak kosong.
    const co = state.carryOverSemester;
    state.history = {};
    const bestCo = terbaikDariMarksByDate(co.marksByDate);
    const hariPertama = v95HariIni();
    if (!state.history[hariPertama]) {
      state.history[hariPertama] = { marks: {}, attendance: {}, aspek: {}, touched: true };
    }
    Object.keys(bestCo).forEach(k => { state.history[hariPertama].marks[k] = bestCo[k]; });
    state.history[hariPertama].touched = true;
    // Riwayat tanggal lama tetap disimpan agar log historis tidak hilang
    Object.keys(co.marksByDate || {}).forEach(ymd => {
      const marksLama = co.marksByDate[ymd] || {};
      if (!state.history[ymd]) state.history[ymd] = { marks: {}, attendance: {}, aspek: {}, touched: true };
      Object.keys(marksLama).forEach(k => { state.history[ymd].marks[k] = marksLama[k]; });
    });

    // 5) v2.9.6 FIX BUG SURAH SEMESTER 1 TERBAWA: target surah semester baru
    //    HANYA berisi surah carry-over (mis. Al-Fajr) — TIDAK digabung dengan
    //    sisa target surah semester 1. Surah target lainnya ditambahkan guru
    //    lewat tombol cepat "➕ Tambah Surah" yang langsung terbuka setelah ini.
    state.surahs = v95Deep(co.surahs || []);

    // 6) Bersihkan penampungan
    state.carryOverSemester = { surahs: [], marksByDate: {}, dariLabel: '' };

    // 7) Segarkan UI & simpan
    try { if (typeof currentDate !== 'undefined') currentDate = v95HariIni(); } catch (e) {}
    try { if (typeof perbaruiHeaderUI === 'function') perbaruiHeaderUI(); } catch (e) {}
    try { if (typeof renderTabel === 'function') renderTabel(); } catch (e) {}
    try { if (typeof saveState === 'function') await saveState(false); } catch (e) {}

    try { tutupModal(); } catch (e) {}
    if (typeof showToast === 'function') {
      showToast('📦 ' + labelTutup + ' diarsipkan & backup terunduh. Selamat datang di ' + v95LabelSemester(state.metaSemester) + ' 🎉', 'online');
    }
    // v2.9.6: tombol cepat atur/tambah surah target semester baru (surah
    // carry-over sudah otomatis masuk) — langsung terbuka setelah masuk semester baru.
    tambahSurahSemBaru();
  }

  // ---------- 7. PEMIRSA ARSIP (read-only) ----------
  function lihatArsip() {
    if (typeof state === 'undefined' || !state) return;
    migrasi(state);
    const arcs = state.arsipSemester || [];
    const html = arcs.length === 0
      ? '<p style="font-size:12px; color:var(--muted);">Belum ada semester yang ditutup. Gunakan tombol "📦 Tutup Semester" untuk mengarsipkan.</p>'
      : arcs.map(a => {
          const jmlMurid = (a.students && a.students.length) ? a.students.length : (state.students || []).length;
          const jmlBlok = (a.surahs || []).reduce((x, s) => x + ((s.ranges || []).length), 0);
          return `
            <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div style="min-width:0;">
                <b style="font-size:13px; color:var(--green);">📦 ${v95esc(a.label || 'Arsip')}</b>
                <div style="font-size:11px; color:var(--muted); margin-top:2px;">
                  TA ${v95esc(a.tahunAjaran || '-')} &bull; Ditutup ${v95esc(v95TglIndo(a.tanggalTutup))} &bull; ${jmlMurid} murid &bull; ${(a.surahs || []).length} surah (${jmlBlok} blok)
                </div>
              </div>
              <button type="button" class="btn-small alt" style="padding:6px 10px; font-size:11px; flex-shrink:0;" onclick="v295BukaArsip('${v95esc(a.id)}')">📊 Rekap</button>
            </div>
          `;
        }).join('');
    showModal('📂 Arsip Semester (Read-Only)', html, { onBack: () => panel() });
  }

  function nilaiTerbaikDari(historyObj) {
    const rank = { good: 4, mid: 3, bad: 2, note: 1 };
    const best = {};
    Object.keys(historyObj || {}).forEach(ymd => {
      const m = (historyObj[ymd] && historyObj[ymd].marks) || {};
      Object.keys(m).forEach(k => {
        const v = m[k];
        if (!v) return;
        if (!best[k] || (rank[v] || 0) > (rank[best[k]] || 0)) best[k] = v;
      });
    });
    return best;
  }

  function bukaArsip(arcId) {
    if (typeof state === 'undefined' || !state) return;
    const arc = (state.arsipSemester || []).find(a => a && a.id === arcId);
    if (!arc) { alert('Arsip tidak ditemukan.'); return; }
    const surahs = arc.surahs || [];
    const students = (arc.students && arc.students.length) ? arc.students : (state.students || []);
    const best = nilaiTerbaikDari(arc.history);
    const stArsip = { surahs: surahs, history: arc.history || {}, students: students, kalenderKelas: arc.kalenderKelas || { libur: [] } };

    const baris = students.map(m => {
      let tuntas = 0, total = 0;
      surahs.forEach(s => (s.ranges || []).forEach((_, ri) => {
        total++;
        const v = best[m.id + '_' + s.id + '_' + ri];
        if (v === 'good' || v === 'mid') tuntas++;
      }));
      const pct = total ? Math.round((tuntas / total) * 100) : 0;
      const att = hitungKehadiranBersih(stArsip, m.id);
      return { m: m, pct: pct, tuntas: tuntas, total: total, att: att };
    }).sort((a, b) => b.pct - a.pct || String(a.m.name || '').localeCompare(String(b.m.name || '')));

    const rata = baris.length ? Math.round(baris.reduce((a, x) => a + x.pct, 0) / baris.length) : 0;
    const mumtaz = baris.filter(x => x.pct === 100 && x.total > 0).length;

    const tabel = baris.length === 0
      ? '<div style="font-size:12px; color:var(--muted);">Arsip ini tidak menyimpan data murid.</div>'
      : `<table style="width:100%; border-collapse:collapse; font-size:11.5px;">
          <thead><tr style="border-bottom:2px solid var(--line);">
            <th style="text-align:left; padding:6px 4px;">No</th>
            <th style="text-align:left; padding:6px 4px;">Murid</th>
            <th style="text-align:left; padding:6px 4px;">Capaian</th>
            <th style="text-align:center; padding:6px 4px;">H</th>
            <th style="text-align:center; padding:6px 4px;">S</th>
            <th style="text-align:center; padding:6px 4px;">I</th>
            <th style="text-align:center; padding:6px 4px;">A</th>
          </tr></thead>
          <tbody>${baris.map((x, i) => `
            <tr style="border-bottom:1px dashed var(--line); ${x.pct === 100 && x.total > 0 ? 'background:#fffbeb;' : ''}">
              <td style="padding:5px 4px;" class="tabular">${i + 1}</td>
              <td style="padding:5px 4px;">${x.pct === 100 && x.total > 0 ? '👑 ' : ''}${v95esc(x.m.name || '-')}</td>
              <td style="padding:5px 4px;"><b class="tabular" style="color:${x.pct === 100 ? '#b45309' : 'var(--ink)'};">${x.pct}%</b> <span style="color:var(--muted); font-size:10px;">(${x.tuntas}/${x.total})</span></td>
              <td style="text-align:center; padding:5px 4px;" class="tabular">${x.att.H}</td>
              <td style="text-align:center; padding:5px 4px;" class="tabular">${x.att.S}</td>
              <td style="text-align:center; padding:5px 4px;" class="tabular">${x.att.I}</td>
              <td style="text-align:center; padding:5px 4px;" class="tabular">${x.att.A}</td>
            </tr>`).join('')}</tbody>
        </table>`;

    showModal('📊 Rekap ' + v95esc(arc.label || 'Arsip'), `
      <div class="card" style="background:var(--th-surah); border-color:var(--green);">
        <b style="font-size:13px; color:var(--th-surah-ink);">📦 ${v95esc(arc.label || 'Arsip')}</b>
        <div style="font-size:11px; color:var(--ink); margin-top:3px;">
          TA ${v95esc(arc.tahunAjaran || '-')} &bull; Ditutup ${v95esc(v95TglIndo(arc.tanggalTutup))}${arc.ditutupOleh ? ' oleh ' + v95esc(arc.ditutupOleh) : ''} &bull; <b>Read-only</b>
        </div>
        <div style="display:flex; gap:8px; margin-top:8px;">
          <div style="flex:1; background:#fff; border-radius:10px; padding:8px; text-align:center;"><b style="font-size:16px;" class="tabular">${rata}%</b><div style="font-size:10px; color:var(--muted);">Rata Kelas</div></div>
          <div style="flex:1; background:#fff; border-radius:10px; padding:8px; text-align:center;"><b style="font-size:16px; color:#b45309;" class="tabular">${mumtaz}</b><div style="font-size:10px; color:var(--muted);">👑 Mumtaz 100%</div></div>
          <div style="flex:1; background:#fff; border-radius:10px; padding:8px; text-align:center;"><b style="font-size:16px;" class="tabular">${baris.length}</b><div style="font-size:10px; color:var(--muted);">Murid</div></div>
        </div>
      </div>
      <div class="card" style="overflow-x:auto;">${tabel}</div>
      <p style="font-size:10px; color:var(--muted); margin:4px 0 0 0;">Kehadiran dihitung tanpa hari libur. Data arsip tidak dapat diubah dari sini.</p>
    `, { onBack: () => lihatArsip() });
  }

  // ---------- 7b. TOMBOL CEPAT TAMBAH SURAH TARGET SEMESTER BARU (v2.9.6) ----------
  // Surah carry-over otomatis menjadi target semester baru; daftar target lainnya
  // diisi guru lewat panel ini — dipilih dari surah semester lama (arsip terbaru)
  // atau disusun sendiri (custom guru).
  function surahTersediaTambahan() {
    const sudahAda = {};
    (state.surahs || []).forEach(s => { sudahAda[String(s.id)] = true; });
    const arc = (state.arsipSemester || [])[0];
    const sumber = (arc && Array.isArray(arc.surahs)) ? arc.surahs : [];
    return sumber.filter(s => s && s.name && !sudahAda[String(s.id)]);
  }

  function tambahSurahSemBaru() {
    if (typeof state === 'undefined' || !state) return;
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      if (typeof showToast === 'function') showToast('👁️ Mode Pantau Rekan: tambah surah dinonaktifkan.');
      return;
    }
    if (typeof showModal !== 'function') return;
    migrasi(state);
    const co = state.carryOverSemester || { surahs: [] };
    const tersedia = surahTersediaTambahan();

    const coHTML = (co.surahs || []).length
      ? (co.surahs || []).map(s => `
          <div style="font-size:11px; color:#065f46; background:#ecfdf5; border:1px solid #6ee7b7; border-radius:8px; padding:5px 8px; margin-bottom:4px;">
            📖 <b>${v95esc(s.name)}</b> — ${(s.ranges || []).length} blok • nilai &amp; riwayat ikut semester sebelumnya
          </div>`).join('')
      : '<div style="font-size:11px; color:var(--muted);">Belum ada surah carry-over. Susun target semester ini di bawah.</div>';

    const listHTML = tersedia.length === 0
      ? '<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">Semua surah semester lama sudah menjadi target — atau susun surah baru khusus di bawah.</div>'
      : tersedia.map((s, i) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid var(--line); border-radius:10px; margin-bottom:5px; background:var(--paper2);">
            <div style="min-width:0;">
              <b style="font-size:12px; color:var(--ink);">📖 ${v95esc(s.name)}</b>
              <div style="font-size:10px; color:var(--muted);">${(s.ranges || []).length} blok • ${v95esc((s.ranges || []).join(', '))}</div>
            </div>
            <button type="button" class="btn-small" style="padding:4px 10px; font-size:10.5px; flex-shrink:0;" onclick="v295TambahSurahPilih(${i})">➕ Tambah</button>
          </div>`).join('');

    showModal('🎉 ' + v95LabelSemester(state.metaSemester) + ' — Target Surah Semester Baru', `
      <div class="card" style="background:var(--th-surah); border-color:var(--green);">
        <b style="font-size:13px; color:var(--th-surah-ink);">✅ Surah carry-over otomatis masuk</b>
        <div style="margin-top:5px;">${coHTML}</div>
      </div>
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">➕ Tambah dari Surah Semester Lama</b>
        <div style="font-size:11px; color:var(--muted); margin-bottom:6px;">Sumber: arsip semester terakhir. Surah ditambahkan beserta seluruh blok rentangnya.</div>
        ${listHTML}
      </div>
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">✏️ Surah Custom (Susun Sendiri)</b>
        <div class="form-group" style="margin-bottom:6px;">
          <label>Nama Surah</label>
          <input type="text" id="v95SurahBaruNama" class="form-control" placeholder="Contoh: Ad-Dhuha">
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <label>Blok Rentang Ayat (satu per baris)</label>
          <textarea id="v95SurahBaruRange" class="form-control" rows="3" placeholder="1-10&#10;11-20&#10;21-30"></textarea>
        </div>
        <button type="button" class="btn alt" style="margin-bottom:0; font-size:12px;" onclick="v295TambahSurahCustom()">➕ Tambahkan Surah Custom</button>
      </div>
      ${typeof bukaSetelanSurah === 'function' ? '<button type="button" class="btn" style="margin-bottom:0; font-size:12px;" onclick="bukaSetelanSurah()">📝 Editor Target Surah Lengkap</button>' : ''}
    `, { onBack: () => panel() });
  }

  function tambahSurahPilih(i) {
    if (typeof state === 'undefined' || !state) return;
    const s = surahTersediaTambahan()[i];
    if (!s) {
      if (typeof showToast === 'function') showToast('Surah sudah tidak tersedia.', 'error');
      return;
    }
    state.surahs.push(v95Deep(s));
    if (typeof saveState === 'function') saveState(false);
    if (typeof renderTabel === 'function') renderTabel();
    if (typeof showToast === 'function') showToast('➕ ' + (s.name || 'Surah') + ' ditambahkan ke target semester ini.', 'online');
    tambahSurahSemBaru();
  }

  function tambahSurahCustom() {
    if (typeof state === 'undefined' || !state) return;
    const inpNama = document.getElementById('v95SurahBaruNama');
    const inpRange = document.getElementById('v95SurahBaruRange');
    const nama = String((inpNama && inpNama.value) || '').trim();
    const ranges = String((inpRange && inpRange.value) || '').split('\n')
      .map(x => x.trim()).filter(x => x.length > 0);
    if (!nama) { alert('Isi nama surah terlebih dahulu.'); return; }
    if (!ranges.length) { alert('Isi minimal satu blok rentang ayat (contoh: 1-10).'); return; }
    state.surahs.push({ id: 'surah_' + Date.now(), name: nama, ranges: ranges });
    if (typeof saveState === 'function') saveState(false);
    if (typeof renderTabel === 'function') renderTabel();
    if (typeof showToast === 'function') showToast('➕ ' + nama + ' (' + ranges.length + ' blok) ditambahkan.', 'online');
    tambahSurahSemBaru();
  }

  // ---------- 7c. 3-MODE PEMILIH SEMESTER DI ATAS TABEL GURU (v2.9.6) ----------
  // [🟢 Sem Aktif] tabel aktif (bisa diedit) • [📦 Arsip Sem] tabel read-only
  // semester lama • [📚 Semua (Sem 1 | Sem 2)] tabel gabungan setahun read-only
  // dengan sekat antar-semester berlabel + persen Sem 1 / Sem 2 / Total.
  const v95SYMBOL = { '': '', good: '✓', mid: 'B', bad: '-b', note: '✕' };

  function modeTabelGuru() {
    try { return sessionStorage.getItem('v295_guru_tabel') || 'aktif'; } catch (e) { return 'aktif'; }
  }

  function setModeTabelGuru(mode) {
    try { sessionStorage.setItem('v295_guru_tabel', mode); } catch (e) {}
    if (typeof renderTabel === 'function') renderTabel();
  }

  function pasangBarTabelGuru() {
    if (typeof state === 'undefined' || !state) return;
    const host = document.getElementById('mainApp');
    const ws = document.getElementById('workspace');
    if (!host || !ws) return;
    const jmlArsip = (state.arsipSemester || []).length;
    let bar = document.getElementById('v295GuruSemBar');
    if (jmlArsip === 0) {
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v295GuruSemBar';
      bar.className = 'v295-guru-sem-bar no-print';
      host.insertBefore(bar, ws);
    }
    const arc = (state.arsipSemester || [])[0];
    const mode = modeTabelGuru();
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    const lbl = document.createElement('span');
    lbl.className = 'v295-gsb-lbl';
    lbl.textContent = '📅 Semester:';
    bar.appendChild(lbl);
    [
      { key: 'aktif', label: '🟢 Sem Aktif' },
      { key: 'arsip', label: '📦 ' + ((arc && arc.label) || 'Arsip Sem') },
      { key: 'semua', label: '📚 Semua (Sem 1 | Sem 2)' }
    ].forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'v295-btn-mode' + (mode === t.key ? ' aktif' : '');
      b.textContent = t.label; // textContent = aman XSS
      b.addEventListener('click', function () { setModeTabelGuru(t.key); });
      bar.appendChild(b);
    });
  }

  // Dipanggil dari renderTabel() (table-simak.js). Mengembalikan true bila
  // tabel mode arsip/gabungan sudah dirender di sini (bukan tabel aktif).
  function hookRenderTabel(table) {
    if (typeof state === 'undefined' || !state || !table) return false;
    try { pasangBarTabelGuru(); } catch (e) { /* halaman tanpa workspace */ }
    const mode = modeTabelGuru();
    const arcs = state.arsipSemester || [];
    if (mode === 'arsip' && arcs.length) { renderTabelArsip(table, arcs[0]); return true; }
    if (mode === 'semua' && arcs.length) { renderTabelGabungan(table, arcs[0]); return true; }
    return false;
  }

  function v95KehadiranRingkas(att) {
    return 'H' + att.H + ' • S' + att.S + ' • I' + att.I + ' • A' + att.A;
  }

  function v95SelNilai(kunci, terbaik, kelasEkstra) {
    const val = terbaik[kunci] || '';
    return `<td class="cell v295-ro ${v95esc(val)}${kelasEkstra ? ' ' + kelasEkstra : ''}"><span class="mark">${v95SYMBOL[val] || ''}</span></td>`;
  }

  // Tabel read-only satu semester (arsip terbaru). Murid yang tuntas sampai
  // batas semester arsip otomatis 100% emas + mahkota 👑.
  function renderTabelArsip(table, arc) {
    const surahs = arc.surahs || [];
    const students = (Array.isArray(arc.students) && arc.students.length) ? arc.students : (state.students || []);
    const hist = arc.history || {};
    const stArsip = { surahs: surahs, history: hist, students: students, kalenderKelas: arc.kalenderKelas || { libur: [] } };
    const terbaik = nilaiTerbaikDari(hist);
    const cols = [];
    surahs.forEach(s => (s.ranges || []).forEach((r, ri) => cols.push({ surahId: s.id, surahName: s.name, rIdx: ri, rangeStr: r })));
    const totalCols = cols.length;

    const searchQ = (document.getElementById('inpQuickSearch') || {}).value || '';
    const q = String(searchQ).trim().toLowerCase();

    let list = students.map(m => {
      let tuntas = 0;
      surahs.forEach(s => (s.ranges || []).forEach((_, ri) => {
        const v = terbaik[m.id + '_' + s.id + '_' + ri];
        if (v === 'good' || v === 'mid') tuntas++;
      }));
      const pct = totalCols ? Math.round((tuntas / totalCols) * 100) : 0;
      return { m: m, pct: pct, tuntas: tuntas, att: hitungKehadiranBersih(stArsip, m.id) };
    });
    if (q) list = list.filter(x => String(x.m.name || '').toLowerCase().includes(q) || String(x.m.nickname || '').toLowerCase().includes(q));
    list.sort((a, b) => b.pct - a.pct || String(a.m.name || '').localeCompare(String(b.m.name || '')));

    let theadHTML = '<thead><tr>';
    theadHTML += '<th class="num-head" rowspan="2">No</th>';
    theadHTML += '<th class="name-head" rowspan="2">Nama Murid</th>';
    surahs.forEach((s, si) => {
      const span = (s.ranges || []).length || 1;
      theadHTML += `<th class="surah${si > 0 ? ' surah-div' : ''}" colspan="${span}">📦 ${v95esc(s.name)}</th>`;
    });
    theadHTML += '<th class="mark-head" rowspan="2">Capaian</th>';
    theadHTML += '</tr><tr>';
    surahs.forEach((s, si) => {
      (s.ranges || []).forEach((r, rIdx) => {
        theadHTML += `<th class="cell-head${rIdx === 0 && si > 0 ? ' surah-div' : ''}">${v95esc(r)}</th>`;
      });
    });
    theadHTML += '</tr></thead>';

    let tbodyHTML = '<tbody>';
    if (!list.length) {
      tbodyHTML += `<tr><td colspan="${totalCols + 3}" style="padding:24px; color:var(--muted); font-size:13px;">Tidak ada nama murid yang cocok.</td></tr>`;
    } else {
      list.forEach((x, i) => {
        const isMumtaz = totalCols > 0 && x.pct === 100;
        tbodyHTML += `<tr class="${isMumtaz ? 'mumtaz-row' : ''}">`;
        tbodyHTML += `<td class="num-cell">${i + 1}</td>`;
        tbodyHTML += `<td class="name-cell">
          <div class="student-name nama-tampil"><span style="overflow:hidden; text-overflow:ellipsis;">${isMumtaz ? '👑 ' : ''}${v95esc(x.m.nickname || x.m.name || '-')}</span></div>
          <div class="subtext"><span style="font-size:9.5px; color:var(--muted);">${v95esc(v95KehadiranRingkas(x.att))}</span></div>
        </td>`;
        cols.forEach(c => {
          const kelas = c.rIdx === 0 && surahs.findIndex(s => String(s.id) === String(c.surahId)) > 0 ? 'surah-div' : '';
          tbodyHTML += v95SelNilai(x.m.id + '_' + c.surahId + '_' + c.rIdx, terbaik, kelas);
        });
        tbodyHTML += `<td class="pct-cell">
          <div class="pct-bar" style="width:${x.pct}%;"></div>
          <b class="pct-text" style="color:${isMumtaz ? '#b45309' : 'var(--ink)'};">${x.pct}%</b>
        </td>`;
        tbodyHTML += '</tr>';
      });
    }
    tbodyHTML += '</tbody>';
    table.innerHTML = theadHTML + tbodyHTML;
  }

  // Pastikan lebar & garis emas sekat antar-semester 100% identik antara thead (.sem-divider)
  // dan tbody (.sem-divider-body) serta garis surah-div sejajar di seluruh baris.
  function pastikanStyleDividerV295() {
    if (typeof document === 'undefined' || document.getElementById('v295SemDividerStyle')) return;
    const st = document.createElement('style');
    st.id = 'v295SemDividerStyle';
    st.textContent = [
      '.jurnal-table th.sem-divider,',
      '.jurnal-table td.sem-divider-body {',
      '  box-sizing: border-box;',
      '  width: 20px;',
      '  min-width: 20px;',
      '  max-width: 20px;',
      '  padding: 0;',
      '  background: #fef3c7 !important;',
      '  border-left: 4px solid #f59e0b !important;',
      '  border-right: 1px solid var(--line);',
      '  vertical-align: middle;',
      '}',
      '.jurnal-table td.sem-divider-body {',
      '  font-size: 0;',
      '  line-height: 0;',
      '  cursor: default;',
      '}',
      '.jurnal-table th.sem-divider .sem-divider-label {',
      '  margin: 0 auto;',
      '}',
      '.jurnal-table th.surah-div,',
      '.jurnal-table td.surah-div {',
      '  border-left: 2px solid #94a3b8 !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  // Tabel gabungan setahun penuh (read-only): kolom surah Semester 1 di kiri,
  // SEKAT vertikal tebal berlabel "SEM 1 | SEM 2", lalu kolom surah Semester 2
  // di kanan, ditutup kolom persen Sem 1 / Sem 2 / Total.
  function renderTabelGabungan(table, arc) {
    pastikanStyleDividerV295();
    const surah1 = arc.surahs || [];
    const surah2 = state.surahs || [];
    const students = (Array.isArray(arc.students) && arc.students.length) ? arc.students : (state.students || []);
    const hist1 = arc.history || {};
    const stArsip = { surahs: surah1, history: hist1, students: students, kalenderKelas: arc.kalenderKelas || { libur: [] } };
    const terbaik1 = nilaiTerbaikDari(hist1);
    const terbaik2 = nilaiTerbaikDari(state.history || {});

    const cols1 = [], cols2 = [];
    surah1.forEach((s, si) => {
      const ranges = (Array.isArray(s.ranges) && s.ranges.length) ? s.ranges : [null];
      ranges.forEach((r, ri) => cols1.push({
        surahId: s.id,
        surahName: s.name,
        surahIdx: si,
        rIdx: r === null ? -1 : ri,
        rangeStr: r === null ? '-' : r,
        isFirstInSurah: ri === 0
      }));
    });
    surah2.forEach((s, si) => {
      const ranges = (Array.isArray(s.ranges) && s.ranges.length) ? s.ranges : [null];
      ranges.forEach((r, ri) => cols2.push({
        surahId: s.id,
        surahName: s.name,
        surahIdx: si,
        rIdx: r === null ? -1 : ri,
        rangeStr: r === null ? '-' : r,
        isFirstInSurah: ri === 0
      }));
    });
    const realCols1 = cols1.filter(c => c.rIdx >= 0);
    const realCols2 = cols2.filter(c => c.rIdx >= 0);
    const total1 = realCols1.length, total2 = realCols2.length;
    const span1 = cols1.length, span2 = cols2.length;
    const totalGridCols = span1 + span2 + 6; // No + Nama + sem1 + Divider + sem2 + Sem1 + Sem2 + Total

    const searchQ = (document.getElementById('inpQuickSearch') || {}).value || '';
    const q = String(searchQ).trim().toLowerCase();

    let list = students.map(m => {
      let t1 = 0, t2 = 0;
      realCols1.forEach(c => { const v = terbaik1[m.id + '_' + c.surahId + '_' + c.rIdx]; if (v === 'good' || v === 'mid') t1++; });
      realCols2.forEach(c => { const v = terbaik2[m.id + '_' + c.surahId + '_' + c.rIdx]; if (v === 'good' || v === 'mid') t2++; });
      const p1 = total1 ? Math.round((t1 / total1) * 100) : -1;
      const p2 = total2 ? Math.round((t2 / total2) * 100) : -1;
      const pT = (total1 + total2) ? Math.round(((t1 + t2) / (total1 + total2)) * 100) : 0;
      const a1 = hitungKehadiranBersih(stArsip, m.id);
      const a2 = hitungKehadiranBersih(state, m.id);
      const att = { H: a1.H + a2.H, S: a1.S + a2.S, I: a1.I + a2.I, A: a1.A + a2.A };
      return { m: m, t1: t1, t2: t2, p1: p1, p2: p2, pT: pT, att: att };
    });
    if (q) list = list.filter(x => String(x.m.name || '').toLowerCase().includes(q) || String(x.m.nickname || '').toLowerCase().includes(q));
    list.sort((a, b) => b.pT - a.pT || String(a.m.name || '').localeCompare(String(b.m.name || '')));

    let theadHTML = '<thead><tr>';
    theadHTML += '<th class="num-head" rowspan="2">No</th>';
    theadHTML += '<th class="name-head" rowspan="2">Nama Murid</th>';
    surah1.forEach((s, si) => {
      const span = (Array.isArray(s.ranges) && s.ranges.length) ? s.ranges.length : 1;
      theadHTML += `<th class="surah${si > 0 ? ' surah-div' : ''}" colspan="${span}">${v95esc(s.name)}</th>`;
    });
    theadHTML += `<th class="sem-divider" rowspan="2"><span class="sem-divider-label">SEM 1 ▏SEM 2</span></th>`;
    surah2.forEach((s, si) => {
      const span = (Array.isArray(s.ranges) && s.ranges.length) ? s.ranges.length : 1;
      theadHTML += `<th class="surah${si > 0 ? ' surah-div' : ''}" colspan="${span}">${v95esc(s.name)}</th>`;
    });
    theadHTML += '<th class="mark-head" rowspan="2" style="min-width:44px;">Sem 1</th>';
    theadHTML += '<th class="mark-head" rowspan="2" style="min-width:44px;">Sem 2</th>';
    theadHTML += '<th class="mark-head" rowspan="2" style="min-width:52px;">Total</th>';
    theadHTML += '</tr><tr>';
    cols1.forEach(c => {
      theadHTML += `<th class="cell-head${c.isFirstInSurah && c.surahIdx > 0 ? ' surah-div' : ''}">${v95esc(c.rangeStr)}</th>`;
    });
    cols2.forEach(c => {
      theadHTML += `<th class="cell-head${c.isFirstInSurah && c.surahIdx > 0 ? ' surah-div' : ''}">${v95esc(c.rangeStr)}</th>`;
    });
    theadHTML += '</tr></thead>';

    let tbodyHTML = '<tbody>';
    if (!list.length) {
      tbodyHTML += `<tr><td colspan="${totalGridCols}" style="padding:24px; color:var(--muted); font-size:13px;">Tidak ada nama murid yang cocok.</td></tr>`;
    } else {
      list.forEach((x, i) => {
        const isMumtaz = (total1 + total2) > 0 && x.pT === 100;
        tbodyHTML += `<tr class="${isMumtaz ? 'mumtaz-row' : ''}">`;
        tbodyHTML += `<td class="num-cell">${i + 1}</td>`;
        tbodyHTML += `<td class="name-cell">
          <div class="student-name nama-tampil"><span style="overflow:hidden; text-overflow:ellipsis;">${isMumtaz ? '👑 ' : ''}${v95esc(x.m.nickname || x.m.name || '-')}</span></div>
          <div class="subtext"><span style="font-size:9.5px; color:var(--muted);">${v95esc(v95KehadiranRingkas(x.att))}</span></div>
        </td>`;
        cols1.forEach(c => {
          const kelas = (c.isFirstInSurah && c.surahIdx > 0) ? 'surah-div' : '';
          tbodyHTML += c.rIdx >= 0
            ? v95SelNilai(x.m.id + '_' + c.surahId + '_' + c.rIdx, terbaik1, kelas)
            : `<td class="cell v295-ro${kelas ? ' ' + kelas : ''}"><span class="mark"></span></td>`;
        });
        tbodyHTML += '<td class="sem-divider-body" aria-hidden="true"></td>';
        cols2.forEach(c => {
          const kelas = (c.isFirstInSurah && c.surahIdx > 0) ? 'surah-div' : '';
          tbodyHTML += c.rIdx >= 0
            ? v95SelNilai(x.m.id + '_' + c.surahId + '_' + c.rIdx, terbaik2, kelas)
            : `<td class="cell v295-ro${kelas ? ' ' + kelas : ''}"><span class="mark"></span></td>`;
        });
        tbodyHTML += `<td class="pct-cell v295-pct-sub">${x.t1}/${total1}<br>${x.p1 < 0 ? '–' : x.p1 + '%'}</td>`;
        tbodyHTML += `<td class="pct-cell v295-pct-sub">${x.t2}/${total2}<br>${x.p2 < 0 ? '–' : x.p2 + '%'}</td>`;
        tbodyHTML += `<td class="pct-cell">
          <div class="pct-bar" style="width:${Math.max(0, x.pT)}%;"></div>
          <b class="pct-text" style="color:${isMumtaz ? '#b45309' : 'var(--ink)'};">${x.pT}%</b>
        </td>`;
        tbodyHTML += '</tr>';
      });
    }
    tbodyHTML += '</tbody>';
    table.innerHTML = theadHTML + tbodyHTML;
  }

  // ---------- 8. WIZARD: LANJUTKAN DARI KELAS / SEMESTER SEBELUMNYA ----------
  function rangkumanLanjutHTML() {
    if (typeof wizardDraft === 'undefined' || !wizardDraft || !wizardDraft.v295Lanjut) return '';
    const L = wizardDraft.v295Lanjut;
    const s = L.sumber || {};
    const jml = (s.students || []).length;
    const sumberTxt = L.mode === 'cloud' ? 'Tarik dari Cloud' : 'File Backup';
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:#ecfdf5; border:1.5px solid var(--green); border-radius:10px; padding:8px 10px; margin-top:8px;">
        <div style="font-size:11px; color:#065f46; min-width:0;">
          <b>🔁 Melanjutkan: ${v95esc(s.kelas || L.kelasAsal || '-')}</b>
          <span style="color:#047857;"> • ${jml} murid + foto/avatar/bingkai terbawa • dari ${v95esc(sumberTxt)}${s.metaSemester ? ' (' + v95esc(v95LabelSemester(s.metaSemester)) + ')' : ''}</span>
        </div>
        <button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px; flex-shrink:0;" onclick="v295LanjutkanBatal()">✕ Batal</button>
      </div>
    `;
  }

  function terapkanSumberLanjut(sumber, media, mode) {
    if (!sumber || !Array.isArray(sumber.students) || sumber.students.length === 0) {
      alert('Data sumber tidak memiliki daftar murid.');
      return false;
    }
    wizardDraft.v295Lanjut = {
      mode: mode || 'json',
      sumber: sumber,
      media: media || null,
      kelasAsal: sumber.kelas || '',
      guruAsal: sumber.guru || ''
    };
    wizardDraft.muridRaw = sumber.students.map(m => String(m.name || '')).join('\n');
    const semAsal = (sumber.metaSemester && Number(sumber.metaSemester.semesterAktif)) || 1;
    wizardDraft.semester = semAsal === 1 ? 2 : 1;
    return true;
  }

  function lanjutkanJSONChange(ev) {
    const file = ev && ev.target && ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parsed = JSON.parse(e.target.result);
        const st = parsed && parsed.state ? parsed.state : parsed;
        if (!st || !Array.isArray(st.students) || !st.students.length) {
          alert('File bukan cadangan jurnal yang valid (tidak ada daftar murid).');
          return;
        }
        if (terapkanSumberLanjut(st, parsed && parsed.media ? parsed.media : null, 'json')) {
          if (typeof renderWizardDaftarGuru === 'function') renderWizardDaftarGuru();
          if (typeof showToast === 'function') showToast('📁 ' + (st.students.length) + ' murid dari ' + (st.kelas || 'kelas lama') + ' siap dilanjutkan.', 'online');
        }
      } catch (err) {
        alert('Gagal membaca file: ' + err.message);
      }
    };
    reader.readAsText(file);
    ev.target.value = '';
  }

  function lanjutkanTarikCloud() {
    if (typeof wizardDraft === 'undefined') return;
    const kode = String(wizardDraft.kodeLembaga || '').trim().toUpperCase();
    if (!kode) {
      alert('Isi Kode Lembaga Sekolah di atas terlebih dahulu, lalu tarik jurnal lama.');
      return;
    }
    if (typeof cloudPimpinanLogin !== 'function') {
      alert('Modul cloud belum siap. Gunakan opsi file backup .json.');
      return;
    }
    showModal('☁️ Tarik dari Jurnal Lama (Satu Kode Lembaga)', `
      <div class="card" style="background:#eff6ff; border-color:#60a5fa;">
        <b style="font-size:12.5px; color:#1d4ed8;">🔐 Otorisasi wajib — divalidasi di server</b>
        <p style="font-size:11px; color:#1e40af; margin:5px 0 0 0; line-height:1.6;">
          Memasuki jurnal kelas lain menuntut <b>Kode Lembaga</b> yang sama + <b>PIN pimpinan lembaga</b> (Kepala Madrasah). Validasi PIN dilakukan <b>langsung di server Cloudflare Worker</b> — tanpa PIN yang benar, daftar kelas tidak pernah dikirim ke perangkat ini. Jurnal lama tidak diubah sama sekali (hanya dibaca), dan guru baru tetap mendapat Kode Jurnal &amp; PIN sendiri.
        </p>
      </div>
      <div class="card">
        <div class="form-group" style="margin-bottom:0;">
          <label>Kode Lembaga</label>
          <input type="text" class="form-control" style="text-transform:uppercase; font-weight:800;" value="${v95esc(kode)}" disabled>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>PIN Pimpinan Lembaga *</label>
          <input type="password" inputmode="numeric" maxlength="6" id="v95PinCloud" class="form-control" placeholder="PIN Kepala Madrasah (4–6 angka)">
        </div>
      </div>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="v295EksekusiTarikCloud()">🔓 Validasi &amp; Tampilkan Kelas</button>
    `, { onBack: () => { if (typeof renderWizardDaftarGuru === 'function') renderWizardDaftarGuru(); } });
  }

  function eksekusiTarikCloud() {
    const pin = String((document.getElementById('v95PinCloud') || {}).value || '').trim();
    if (!/^\d{4,6}$/.test(pin)) {
      alert('PIN pimpinan harus 4–6 digit angka.');
      return;
    }
    if (typeof showLoading === 'function') showLoading('Memvalidasi PIN di server…');
    const kode = String(wizardDraft.kodeLembaga || '').trim().toUpperCase();
    cloudPimpinanLogin(kode, pin).then(hasil => {
      if (typeof hideLoading === 'function') hideLoading();
      const kelas = (hasil && hasil.classes) || [];
      if (!kelas.length) {
        alert('Tidak ada jurnal kelas terdaftar pada lembaga ' + kode + '.');
        return;
      }
      window._v95KelasCloud = kelas;
      const daftar = kelas.map((c, i) => `
        <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="min-width:0;">
            <b style="font-size:13px; color:var(--green);">🏫 ${v95esc(c.kelas || '-')}</b>
            <div style="font-size:11px; color:var(--muted); margin-top:2px;">
              Guru: ${v95esc(c.guru || '-')} &bull; ${(c.students || []).length} murid${c.metaSemester ? ' • ' + v95esc(v95LabelSemester(c.metaSemester)) : ''}
            </div>
          </div>
          <button type="button" class="btn-small" style="padding:6px 10px; font-size:11px; flex-shrink:0;" onclick="v295PilihKelasCloud(${i})">Pilih</button>
        </div>
      `).join('');
      showModal('🏫 Pilih Jurnal Lama yang Dilanjutkan', `
        <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">Kelas-kelas berikut sah berada di Kode Lembaga <b>${v95esc(kode)}</b> (PIN pimpinan tervalidasi server). Jurnal lama tetap utuh sebagai arsip.</p>
        ${daftar}
      `, { onBack: () => { if (typeof renderWizardDaftarGuru === 'function') renderWizardDaftarGuru(); } });
    }).catch(err => {
      if (typeof hideLoading === 'function') hideLoading();
      alert('Gagal: ' + (err && err.message ? err.message : 'PIN salah / server tidak dapat dihubungi.'));
    });
  }

  function pilihKelasCloud(i) {
    const kelas = window._v95KelasCloud || [];
    const pilih = kelas[i];
    if (!pilih) return;
    if (terapkanSumberLanjut(pilih, null, 'cloud')) {
      try { tutupModal(); } catch (e) {}
      if (typeof renderWizardDaftarGuru === 'function') renderWizardDaftarGuru();
      if (typeof showToast === 'function') showToast('☁️ Murid dari ' + (pilih.kelas || 'kelas lama') + ' siap dilanjutkan.', 'online');
    }
  }

  function lanjutkanBatal() {
    if (typeof wizardDraft !== 'undefined' && wizardDraft) wizardDraft.v295Lanjut = null;
    if (typeof renderWizardDaftarGuru === 'function') renderWizardDaftarGuru();
  }

  // ---------- Ekspor API & pemasangan ----------
  window.V295Semester = {
    migrasi: migrasi,
    saranTA: v95SaranTA,
    labelSemester: v95LabelSemester,
    adalahTanggalLibur: adalahTanggalLibur,
    hitungKehadiranBersih: hitungKehadiranBersih,
    lihatViewState: viewState,
    registerViewer: registerViewer,
    rangkumanLanjutHTML: rangkumanLanjutHTML,
    terbaikDariMarksByDate: terbaikDariMarksByDate,
    hookRenderTabel: hookRenderTabel,
    modeTabelGuru: modeTabelGuru,
    esc: v95esc
  };

  // Fungsi global yang dipanggil dari onclick (panel guru & wizard)
  window.bukaManajemenSemester = panel;
  window.v295SimpanMetaSemester = simpanMeta;
  window.v295MulaiPindahSurah = mulaiPindahSurah;
  window.v295EksekusiPindahSurah = eksekusiPindahSurah;
  window.v295BatalkanCarryOver = batalkanCarryOver;
  window.v295TutupSemester = tutupSemester;
  window.v295EksekusiTutupSemester = eksekusiTutupSemester;
  window.v295LihatArsipSemester = lihatArsip;
  window.v295BukaArsip = bukaArsip;
  window.v295LanjutkanJSONChange = lanjutkanJSONChange;
  window.v295LanjutkanTarikCloud = lanjutkanTarikCloud;
  window.v295EksekusiTarikCloud = eksekusiTarikCloud;
  window.v295PilihKelasCloud = pilihKelasCloud;
  window.v295LanjutkanBatal = lanjutkanBatal;
  // v2.9.6: tombol cepat tambah surah target semester baru
  window.v295TambahSurahBuka = tambahSurahSemBaru;
  window.v295TambahSurahPilih = tambahSurahPilih;
  window.v295TambahSurahCustom = tambahSurahCustom;
})();
