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

  // ---------- 1b. PEMISAHAN KETAT SURAH & DEDUPLIKASI (v2.9.7 / v3.0.2) ----------
  function v95NormNama(nama) {
    let s = String(nama || '').trim().toLowerCase();
    s = s.replace(/^(qs\.?|surah|surat)\s+/i, '');
    s = s.replace(/[^a-z0-9]/g, '');
    if (s === 'asysyam') s = 'asysyams';
    return s;
  }

  function isPlaceholderRanges(ranges) {
    if (!Array.isArray(ranges) || ranges.length === 0) return false;
    return ranges.every(r => /^seg(men)?\s*\d+$/i.test(String(r || '').trim()));
  }

  function surahCocok(a, b) {
    if (!a || !b) return false;
    if (a.id && b.id && String(a.id) === String(b.id)) return true;
    const na = v95NormNama(a.name);
    const nb = v95NormNama(b.name);
    return !!(na && nb && na === nb);
  }

  // Parser kunci mark `${studentId}_${surahId}_${rangeIdx}` yang aman untuk surahId
  // bergaris bawah (contoh: "12_s_1790554502562_8" -> surahId: "s_1790554502562", rangeIdx: 8)
  function v95ParseMarkKey(key) {
    const s = String(key || '');
    const first = s.indexOf('_');
    const last = s.lastIndexOf('_');
    if (first <= 0 || last <= first) return null;
    const rangeStr = s.slice(last + 1);
    if (!/^\d+$/.test(rangeStr)) return null;
    return {
      studentId: s.slice(0, first),
      surahId: s.slice(first + 1, last),
      rangeIdx: Number(rangeStr)
    };
  }

  function kumpulkanSurahIdBerNilai(hist) {
    const set = new Set();
    Object.keys(hist || {}).forEach(ymd => {
      const marks = (hist[ymd] && hist[ymd].marks) || {};
      Object.keys(marks).forEach(k => {
        if (!marks[k]) return;
        const p = v95ParseMarkKey(k);
        if (p && p.surahId) set.add(String(p.surahId));
      });
    });
    return set;
  }

  // Helper salin nilai dari surah duplikat placeholder ke surah asli HANYA untuk blok yang masih kosong
  function salinMarkPlaceholderKeAsli(srcHist, dstHist, srcSurahId, dstSurahId) {
    if (!srcHist || !dstHist || !srcSurahId || !dstSurahId || String(srcSurahId) === String(dstSurahId)) return;
    const existingKeys = new Set();
    Object.keys(dstHist).forEach(ymd => {
      const m = (dstHist[ymd] && dstHist[ymd].marks) || {};
      Object.keys(m).forEach(k => {
        if (!m[k]) return;
        const p = v95ParseMarkKey(k);
        if (p && String(p.surahId) === String(dstSurahId)) {
          existingKeys.add(p.studentId + '_' + p.rangeIdx);
        }
      });
    });
    Object.keys(srcHist).forEach(ymd => {
      const m = (srcHist[ymd] && srcHist[ymd].marks) || {};
      Object.keys(m).forEach(k => {
        const val = m[k];
        if (!val) return;
        const p = v95ParseMarkKey(k);
        if (!p || String(p.surahId) !== String(srcSurahId)) return;
        const sig = p.studentId + '_' + p.rangeIdx;
        if (existingKeys.has(sig)) return;
        const newKey = p.studentId + '_' + dstSurahId + '_' + p.rangeIdx;
        if (!dstHist[ymd]) dstHist[ymd] = { marks: {}, attendance: {}, aspek: {}, touched: true };
        if (!dstHist[ymd].marks) dstHist[ymd].marks = {};
        dstHist[ymd].marks[newKey] = val;
        existingKeys.add(sig);
      });
    });
  }

  // Hapus aman surah duplikat antar Semester 1 (arsip) dan Semester 2 (aktif).
  // v3.0.2: bila satu sisi hanya punya placeholder "Seg 1..Seg N" (mis. Al-Fajr di Sem 1)
  // dan sisi lainnya punya rentang ayat asli (mis. Al-Fajr 1-5..27-30 di Sem 2),
  // maka sisi placeholder otomatis dibersihkan tanpa menyentuh/menimpa data asli!
  function deduplikasiSurahSemester(st) {
    if (!st || typeof st !== 'object') return { changed: false, removed: [] };
    if (!Array.isArray(st.arsipSemester) || st.arsipSemester.length === 0) {
      return { changed: false, removed: [] };
    }
    if (!Array.isArray(st.surahs) || st.surahs.length === 0) {
      return { changed: false, removed: [] };
    }
    const arc = st.arsipSemester[0];
    const arcSurahs = (arc && Array.isArray(arc.surahs)) ? arc.surahs : [];
    if (arcSurahs.length === 0) return { changed: false, removed: [] };

    const removed = [];
    // Tahap 1: bersihkan placeholder "Seg 1..Seg N" di Sem 1 jika Sem 2 punya surah asli (bukan placeholder)
    const filteredSem1 = arcSurahs.filter(s1 => {
      if (!s1) return false;
      const matchSem2Asli = st.surahs.find(s2 =>
        s2 && surahCocok(s1, s2) && !isPlaceholderRanges(s2.ranges)
      );
      if (matchSem2Asli && isPlaceholderRanges(s1.ranges)) {
        salinMarkPlaceholderKeAsli(arc.history || {}, st.history || {}, s1.id, matchSem2Asli.id);
        removed.push((s1.name || String(s1.id || '')) + ' (placeholder Sem 1)');
        return false;
      }
      return true;
    });
    if (filteredSem1.length !== arcSurahs.length) {
      arc.surahs = filteredSem1;
    }

    // Tahap 2: bersihkan duplikat di Sem 2 (prioritaskan hapus placeholder bila Sem 1 punya rentang asli)
    const activeMarkedIds = kumpulkanSurahIdBerNilai(st.history);
    const filteredSem2 = st.surahs.filter(s2 => {
      if (!s2) return false;
      const matchSem1 = arc.surahs.find(s1 => s1 && surahCocok(s1, s2));
      if (!matchSem1) return true;
      if (isPlaceholderRanges(s2.ranges) && !isPlaceholderRanges(matchSem1.ranges)) {
        salinMarkPlaceholderKeAsli(st.history || {}, arc.history || {}, s2.id, matchSem1.id);
        removed.push((s2.name || String(s2.id || '')) + ' (placeholder Sem 2)');
        return false;
      }
      if (s2.pulihan || s2.recovered) return true;
      if (s2.id && activeMarkedIds.has(String(s2.id))) return true;
      removed.push(s2.name || String(s2.id || ''));
      return false;
    });

    if (filteredSem2.length !== st.surahs.length) {
      st.surahs = filteredSem2;
    }
    return { changed: removed.length > 0, removed: removed };
  }

  // Cek apakah sebuah surah sudah ada di semester lain (atau di semester sama)
  function cekDuplikatSurah(nama, surahId, targetSem) {
    if (typeof state === 'undefined' || !state) {
      return { duplikat: false, semester: null, surahName: '' };
    }
    const kandidat = { id: surahId || '', name: nama || '' };
    const arcs = Array.isArray(state.arsipSemester) ? state.arsipSemester : [];
    const sem1Surahs = (arcs[0] && Array.isArray(arcs[0].surahs)) ? arcs[0].surahs : [];
    const sem2Surahs = Array.isArray(state.surahs) ? state.surahs : [];

    if (Number(targetSem) === 1) {
      const m2 = sem2Surahs.find(s => surahCocok(s, kandidat));
      if (m2) return { duplikat: true, semester: 'Sem 2', surahName: m2.name || nama };
      const m1 = sem1Surahs.find(s => surahCocok(s, kandidat));
      if (m1) return { duplikat: true, semester: 'Sem 1', surahName: m1.name || nama };
      return { duplikat: false, semester: null, surahName: '' };
    }

    const hit1 = sem1Surahs.find(s => surahCocok(s, kandidat));
    if (hit1) return { duplikat: true, semester: 'Sem 1', surahName: hit1.name || nama };
    const hit2 = sem2Surahs.find(s => surahCocok(s, kandidat));
    if (hit2) return { duplikat: true, semester: 'Sem 2', surahName: hit2.name || nama };
    return { duplikat: false, semester: null, surahName: '' };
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

    // v2.9.7: bersihkan duplikat surah antara Sem 1 (arsip) dan Sem 2 (aktif)
    const dedup = deduplikasiSurahSemester(st);
    if (dedup.changed) berubah = true;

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

  // Kehadiran bersih: hari libur tidak dihitung (termasuk D = Dispensasi / Tidak Ikut TM)
  function hitungKehadiranBersih(st, muridId) {
    const att = { H: 0, S: 0, I: 0, A: 0, D: 0 };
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
          ${jmlArsip > 0 ? '<button type="button" class="btn" style="margin-bottom:0; font-size:12px;" onclick="v295AturPembagianSurah()">🔀 Atur Sem 1 / Sem 2</button>' : ''}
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
        const parsed = v95ParseMarkKey(k);
        if (parsed && String(parsed.surahId) === String(surahId) && marks[k]) ambil[k] = marks[k];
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
        const parsed = v95ParseMarkKey(k);
        if (parsed && String(parsed.surahId) === String(surah.id)) delete peta[k];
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

  // Gabungan marks lintas semester (carryOverSemester + arsipSemester[*].history + state.history)
  // secara kronologis hanya sampai maxDate (ymd <= cutoff), agar tanggal lama tidak tercampur data masa depan.
  function nilaiTerbaikGabungan(cls, maxDate) {
    const src = cls || (typeof state !== 'undefined' ? state : null);
    if (typeof window.getAllMarksMerged === 'function') {
      return window.getAllMarksMerged(src, maxDate);
    }
    const cutoff = (typeof maxDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(maxDate.trim()))
      ? maxDate.trim()
      : null;
    const out = {};
    if (!src || typeof src !== 'object') return out;
    const isYmd = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);
    const withinCutoff = (d) => !cutoff || (isYmd(d) && d <= cutoff);
    const dateSet = new Set();
    const collectDates = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach(ymd => {
        if (ymd && withinCutoff(ymd)) dateSet.add(ymd);
      });
    };
    if (src.carryOverSemester && src.carryOverSemester.marksByDate) collectDates(src.carryOverSemester.marksByDate);
    const arsipList = Array.isArray(src.arsipSemester) ? src.arsipSemester : [];
    arsipList.forEach(a => { if (a && a.history) collectDates(a.history); });
    if (src.history) collectDates(src.history);
    const terapkan = (m, ymd) => {
      if (!m || typeof m !== 'object') return;
      Object.keys(m).forEach(k => {
        const v = m[k];
        if (v === '') { if (cutoff && ymd === cutoff) delete out[k]; }
        else if (v) out[k] = v;
      });
    };
    Array.from(dateSet).sort().forEach(ymd => {
      if (src.carryOverSemester && src.carryOverSemester.marksByDate && src.carryOverSemester.marksByDate[ymd]) {
        terapkan(src.carryOverSemester.marksByDate[ymd], ymd);
      }
      arsipList.forEach(a => {
        if (a && a.history && a.history[ymd] && a.history[ymd].marks) terapkan(a.history[ymd].marks, ymd);
      });
      if (src.history && src.history[ymd] && src.history[ymd].marks) terapkan(src.history[ymd].marks, ymd);
    });
    return out;
  }

  function hapusKunciSemuaHistory(key) {
    if (typeof window.clearMarkKeyAllHistories === 'function') {
      window.clearMarkKeyAllHistories(state, key);
      return;
    }
    const clearIn = (h) => {
      Object.keys(h || {}).forEach(ymd => {
        if (h[ymd] && h[ymd].marks && h[ymd].marks[key] !== undefined) {
          delete h[ymd].marks[key];
        }
      });
    };
    clearIn(state.history);
    (state.arsipSemester || []).forEach(a => { if (a && a.history) clearIn(a.history); });
    if (state.carryOverSemester && state.carryOverSemester.marksByDate) {
      Object.keys(state.carryOverSemester.marksByDate).forEach(ymd => {
        const m = state.carryOverSemester.marksByDate[ymd];
        if (m && m[key] !== undefined) delete m[key];
      });
    }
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

  // ---------- 7b. PENGATURAN SURAH TANPA DUPLIKAT (v2.9.7) ----------
  function surahTersediaTambahan() {
    const sudahAda = Array.isArray(state.surahs) ? state.surahs : [];
    const arc = (state.arsipSemester || [])[0];
    const sumber = (arc && Array.isArray(arc.surahs)) ? arc.surahs : [];
    return sumber.filter(s => s && s.name && !sudahAda.some(a => surahCocok(a, s)));
  }

  // Modal pengaturan pembagian surah Sem 1 vs Sem 2 (1 surah hanya di 1 semester)
  function aturPembagianSurah() {
    if (typeof state === 'undefined' || !state) return;
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      if (typeof showToast === 'function') showToast('👁️ Mode Pantau Rekan: pengaturan surah dinonaktifkan.');
      return;
    }
    if (typeof showModal !== 'function') return;
    migrasi(state);
    const arc = (state.arsipSemester || [])[0];
    if (!arc) {
      if (typeof bukaSetelanSurah === 'function') bukaSetelanSurah();
      return;
    }
    const sem1List = Array.isArray(arc.surahs) ? arc.surahs : [];
    const sem2List = Array.isArray(state.surahs) ? state.surahs : [];

    const sem1HTML = sem1List.length === 0
      ? '<div style="font-size:11px; color:var(--muted);">Belum ada surah di Semester 1.</div>'
      : sem1List.map(s => {
          const isPh = isPlaceholderRanges(s.ranges);
          return `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid ${isPh ? '#f59e0b' : 'var(--line)'}; border-radius:10px; margin-bottom:5px; background:${isPh ? '#fffbeb' : 'var(--paper2)'};">
            <div style="min-width:0; flex:1;">
              <b style="font-size:12px; color:var(--ink);">📖 ${v95esc(s.name)} ${isPh ? '<span style="font-size:9px; color:#b45309; background:#fef3c7; padding:1px 5px; border-radius:6px;">Placeholder</span>' : ''}</b>
              <div style="font-size:10px; color:var(--muted); overflow-wrap:anywhere;">${(s.ranges || []).length} blok • ${v95esc((s.ranges || []).join(', '))}</div>
            </div>
            <div style="display:flex; gap:4px; flex-shrink:0;">
              <button type="button" class="btn-small alt" style="padding:5px 8px; font-size:10px; min-height:36px;" onclick="v295PindahSurahAntarSem('${v95esc(s.id)}', 2)">→ Sem 2</button>
              <button type="button" class="btn-small" style="padding:5px 8px; font-size:10px; min-height:36px; background:#dc2626; border-color:#b91c1c; color:#fff;" title="Hapus surah dari Sem 1" onclick="v295HapusSurahSemester(1, '${v95esc(s.id)}')">🗑️ Hapus</button>
            </div>
          </div>`;
        }).join('');

    const sem2HTML = sem2List.length === 0
      ? '<div style="font-size:11px; color:var(--muted);">Belum ada surah di Semester 2.</div>'
      : sem2List.map(s => {
          const isPh = isPlaceholderRanges(s.ranges);
          return `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid ${isPh ? '#f59e0b' : 'var(--line)'}; border-radius:10px; margin-bottom:5px; background:${isPh ? '#fffbeb' : 'var(--paper2)'};">
            <div style="min-width:0; flex:1;">
              <b style="font-size:12px; color:var(--ink);">📖 ${v95esc(s.name)} ${isPh ? '<span style="font-size:9px; color:#b45309; background:#fef3c7; padding:1px 5px; border-radius:6px;">Placeholder</span>' : ''}</b>
              <div style="font-size:10px; color:var(--muted); overflow-wrap:anywhere;">${(s.ranges || []).length} blok • ${v95esc((s.ranges || []).join(', '))}</div>
            </div>
            <div style="display:flex; gap:4px; flex-shrink:0;">
              <button type="button" class="btn-small alt" style="padding:5px 8px; font-size:10px; min-height:36px;" onclick="v295PindahSurahAntarSem('${v95esc(s.id)}', 1)">← Sem 1</button>
              <button type="button" class="btn-small" style="padding:5px 8px; font-size:10px; min-height:36px; background:#dc2626; border-color:#b91c1c; color:#fff;" title="Hapus surah dari Sem 2" onclick="v295HapusSurahSemester(2, '${v95esc(s.id)}')">🗑️ Hapus</button>
            </div>
          </div>`;
        }).join('');

    showModal('🔀 Pembagian Surah Sem 1 / Sem 2', `
      <div class="card" style="background:#eff6ff; border-color:#60a5fa; font-size:11px; color:#1e40af; line-height:1.55;">
        <b>Aturan Tanpa Duplikat:</b> Satu surah hanya boleh berada di <b>Sem 1</b> ATAU <b>Sem 2</b> (tidak bisa ganda). Saat dipindahkan, nilai &amp; riwayat blok surah tersebut ikut terbawa aman.
      </div>
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">Sem 1 (${sem1List.length} surah)</b>
        ${sem1HTML}
      </div>
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">Sem 2 (${sem2List.length} surah)</b>
        ${sem2HTML}
      </div>
    `, { onBack: () => panel() });
  }

  function salinNilaiSurahAntarHistory(srcHist, dstHist, surahId) {
    if (!srcHist || !dstHist) return;
    // Pertahankan tanggal asli tiap nilai agar progres historis tidak tergabung ke hari ini
    Object.keys(srcHist).forEach(ymd => {
      const sm = (srcHist[ymd] && srcHist[ymd].marks) || {};
      Object.keys(sm).forEach(k => {
        const p = v95ParseMarkKey(k);
        if (p && String(p.surahId) === String(surahId) && sm[k]) {
          if (!dstHist[ymd]) dstHist[ymd] = { marks: {}, attendance: {}, aspek: {}, touched: true };
          if (!dstHist[ymd].marks) dstHist[ymd].marks = {};
          dstHist[ymd].marks[k] = sm[k];
        }
      });
    });
  }

  function pindahSurahAntarSem(surahId, keSem) {
    if (typeof state === 'undefined' || !state) return;
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) return;
    migrasi(state);
    const arc = (state.arsipSemester || [])[0];
    if (!arc) return;
    if (!Array.isArray(arc.surahs)) arc.surahs = [];
    if (!arc.history || typeof arc.history !== 'object') arc.history = {};
    if (!Array.isArray(state.surahs)) state.surahs = [];
    if (!state.history || typeof state.history !== 'object') state.history = {};

    if (Number(keSem) === 2) {
      const idx = arc.surahs.findIndex(s => String(s.id) === String(surahId));
      if (idx === -1) return;
      const surah = arc.surahs[idx];
      if (state.surahs.some(s => surahCocok(s, surah))) {
        if (typeof showToast === 'function') showToast('⚠️ Surah sudah ada di Sem 2 (duplikat dicegah).', 'error');
        return;
      }
      if (!confirm('Pindahkan "' + (surah.name || 'surah') + '" dari Sem 1 ke Sem 2?\n\nNilai blok surah ini ikut terbawa ke Sem 2 dan tidak akan ganda.')) return;
      arc.surahs.splice(idx, 1);
      state.surahs.push(v95Deep(surah));
      salinNilaiSurahAntarHistory(arc.history, state.history, surah.id);
      (state.arsipSemester || []).forEach(a => {
        if (a && a !== arc && a.history) salinNilaiSurahAntarHistory(a.history, state.history, surah.id);
      });
      syncExtraToSurahs(state);
      if (typeof showToast === 'function') showToast('🔀 ' + (surah.name || 'Surah') + ' dipindahkan ke Sem 2.', 'online');
    } else {
      const idx = state.surahs.findIndex(s => String(s.id) === String(surahId));
      if (idx === -1) return;
      const surah = state.surahs[idx];
      if (arc.surahs.some(s => surahCocok(s, surah))) {
        if (typeof showToast === 'function') showToast('⚠️ Surah sudah ada di Sem 1 (duplikat dicegah).', 'error');
        return;
      }
      if (!confirm('Pindahkan "' + (surah.name || 'surah') + '" dari Sem 2 ke Sem 1?\n\nNilai blok surah ini ikut terbawa ke Sem 1 dan tidak akan ganda.')) return;
      state.surahs.splice(idx, 1);
      arc.surahs.push(v95Deep(surah));
      salinNilaiSurahAntarHistory(state.history, arc.history, surah.id);
      if (typeof showToast === 'function') showToast('🔀 ' + (surah.name || 'Surah') + ' dipindahkan ke Sem 1.', 'online');
    }
    if (typeof renderTabel === 'function') renderTabel();
    if (typeof saveState === 'function') saveState(false);
    aturPembagianSurah();
  }

  function hapusSurahSemester(semNum, surahId) {
    if (typeof state === 'undefined' || !state) return;
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      if (typeof showToast === 'function') showToast('👁️ Mode Pantau Rekan: hapus surah dinonaktifkan.');
      return;
    }
    migrasi(state);
    const arc = (state.arsipSemester || [])[0];
    const targetList = Number(semNum) === 1
      ? (arc && Array.isArray(arc.surahs) ? arc.surahs : null)
      : (Array.isArray(state.surahs) ? state.surahs : null);
    if (!targetList) return;
    const idx = targetList.findIndex(s => s && String(s.id) === String(surahId));
    if (idx === -1) return;
    const surah = targetList[idx];
    const nama = surah.name || String(surah.id || 'surah');
    if (!confirm('Hapus surah "' + nama + '" dari Sem ' + Number(semNum) + '?\n\nPastikan ini memang duplikat atau surah yang ingin dihapus. Riwayat nilai surah lain tetap aman.')) return;
    targetList.splice(idx, 1);
    if (typeof renderTabel === 'function') renderTabel();
    if (typeof saveState === 'function') saveState(false);
    aturPembagianSurah();
    if (typeof showToast === 'function') showToast('🗑️ ' + nama + ' dihapus dari Sem ' + Number(semNum) + '.', 'online');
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
      ? '<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">Tidak ada surah tambahan di Sem 1 — susun surah baru khusus di bawah.</div>'
      : tersedia.map((s, i) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid var(--line); border-radius:10px; margin-bottom:5px; background:var(--paper2);">
            <div style="min-width:0;">
              <b style="font-size:12px; color:var(--ink);">📖 ${v95esc(s.name)}</b>
              <div style="font-size:10px; color:var(--muted);">${(s.ranges || []).length} blok • ${v95esc((s.ranges || []).join(', '))}</div>
            </div>
            <button type="button" class="btn-small" style="padding:4px 10px; font-size:10.5px; flex-shrink:0;" onclick="v295TambahSurahPilih(${i})">→ Pindah ke Sem 2</button>
          </div>`).join('');

    showModal('🎉 ' + v95LabelSemester(state.metaSemester) + ' — Target Surah Semester Baru', `
      <div class="card" style="background:var(--th-surah); border-color:var(--green);">
        <b style="font-size:13px; color:var(--th-surah-ink);">✅ Surah carry-over otomatis masuk</b>
        <div style="margin-top:5px;">${coHTML}</div>
      </div>
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">🔀 Pindahkan dari Semester 1 (Tanpa Duplikat)</b>
        <div style="font-size:11px; color:var(--muted); margin-bottom:6px;">Satu surah hanya ada di 1 semester. Memindahkan surah akan mengeluarkannya dari Sem 1 dan memasukkannya ke Sem 2 beserta nilainya.</div>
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
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${(state.arsipSemester || []).length ? '<button type="button" class="btn alt" style="margin-bottom:0; flex:1; font-size:12px;" onclick="v295AturPembagianSurah()">🔀 Atur Sem 1 / Sem 2</button>' : ''}
        ${typeof bukaSetelanSurah === 'function' ? '<button type="button" class="btn" style="margin-bottom:0; flex:1; font-size:12px;" onclick="bukaSetelanSurah()">📝 Editor Target Surah</button>' : ''}
      </div>
    `, { onBack: () => panel() });
  }

  function tambahSurahPilih(i) {
    if (typeof state === 'undefined' || !state) return;
    const s = surahTersediaTambahan()[i];
    if (!s) {
      if (typeof showToast === 'function') showToast('Surah sudah tidak tersedia.', 'error');
      return;
    }
    pindahSurahAntarSem(s.id, 2);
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
    const cek = cekDuplikatSurah(nama, null, 2);
    if (cek.duplikat) {
      alert('Surah "' + cek.surahName + '" sudah terdaftar di ' + cek.semester + '.\n\nSatu surah tidak boleh ada di dua semester sekaligus. Gunakan tombol "🔀 Atur Sem 1 / Sem 2" jika ingin memindahkannya.');
      return;
    }
    state.surahs.push({ id: 'surah_' + Date.now(), name: nama, ranges: ranges });
    const syncRes = syncExtraToSurahs(state);
    if (typeof saveState === 'function') saveState(false);
    if (typeof renderTabel === 'function') renderTabel();
    const extraInfo = syncRes && syncRes.promoted > 0 ? ` • ${syncRes.promoted} nilai ekstra tersinkron otomatis.` : '';
    if (typeof showToast === 'function') showToast('➕ ' + nama + ' (' + ranges.length + ' blok) ditambahkan.' + extraInfo, 'online');
    tambahSurahSemBaru();
  }

  // ---------- 7b2. SINKRONISASI OTOMATIS UNIVERSAL extraSetoran -> state.surahs (v3.0.0) ----------
  const EKSTRA_STATUS_RANK = { good: 3, mid: 2, bad: 1 };

  function normalisasiNamaSurahUniversal(raw) {
    return String(raw || '')
      .toLowerCase()
      .trim()
      .replace(/^(qs\.?|surah|surat)\s+/i, '')
      .replace(/['’`ʻʼ"“”\-_\s.()]+/g, '')
      .replace(/[^a-z0-9]/g, '');
  }

  function daftarMetaSurahUniversal() {
    if (typeof SURAH_META !== 'undefined' && Array.isArray(SURAH_META)) return SURAH_META;
    if (typeof window !== 'undefined' && Array.isArray(window.SURAH_META)) return window.SURAH_META;
    return [];
  }

  function varianNamaSurahFonetik(norm) {
    if (!norm) return '';
    return norm
      .replace(/^asyy/, 'asy')
      .replace(/ts/g, 's')
      .replace(/dz/g, 'z')
      .replace(/dh/g, 'd')
      .replace(/th/g, 't')
      .replace(/gho/g, 'gha')
      .replace(/qori/g, 'qari')
      .replace(/kautsar/g, 'kausar')
      .replace(/syam$/, 'syams')
      .replace(/aa/g, 'a')
      .replace(/ii/g, 'i')
      .replace(/uu/g, 'u');
  }

  function resolveSurahMetaUniversal(surahObjOrName) {
    const list = daftarMetaSurahUniversal();
    if (!surahObjOrName) return null;
    let rawNum = 0;
    let rawName = '';
    if (typeof surahObjOrName === 'object') {
      rawNum = Number(surahObjOrName.surahNum || surahObjOrName.n || 0);
      rawName = String(surahObjOrName.surahName || surahObjOrName.name || '');
    } else {
      rawName = String(surahObjOrName || '');
    }
    if (Number.isFinite(rawNum) && rawNum >= 1 && rawNum <= 114) {
      const byNum = list.find(m => Number(m.n) === rawNum);
      if (byNum) return byNum;
      return { n: rawNum, name: rawName, ayat: 0 };
    }
    const norm = normalisasiNamaSurahUniversal(rawName);
    if (!norm) return null;
    const exact = list.find(m => normalisasiNamaSurahUniversal(m.name) === norm);
    if (exact) return exact;
    const fon = varianNamaSurahFonetik(norm);
    const fuzzy = list.find(m => varianNamaSurahFonetik(normalisasiNamaSurahUniversal(m.name)) === fon);
    return fuzzy || null;
  }

  function canonicalSurahKeyUniversal(surahObjOrName) {
    const meta = resolveSurahMetaUniversal(surahObjOrName);
    if (meta && Number(meta.n) >= 1 && Number(meta.n) <= 114) {
      return 'n:' + Number(meta.n);
    }
    const rawName = (surahObjOrName && typeof surahObjOrName === 'object')
      ? (surahObjOrName.surahName || surahObjOrName.name || '')
      : surahObjOrName;
    const norm = normalisasiNamaSurahUniversal(rawName);
    if (!norm) return '';
    return 's:' + varianNamaSurahFonetik(norm);
  }

  function surahExtraCocokUniversal(extraEntry, surahTarget) {
    if (!extraEntry || !surahTarget) return false;
    const kExtra = canonicalSurahKeyUniversal(extraEntry);
    const kTarget = canonicalSurahKeyUniversal(surahTarget);
    if (!kExtra || !kTarget) return false;
    return kExtra === kTarget;
  }

  function parseRentangAyatUniversal(rangeStr, totalAyat) {
    const maxAyat = (Number.isFinite(Number(totalAyat)) && Number(totalAyat) > 0) ? Math.floor(Number(totalAyat)) : 0;
    const cleaned = String(rangeStr || '')
      .toLowerCase()
      .replace(/ayat/gi, ' ')
      .replace(/[–—~]/g, '-')
      .replace(/\s*(s\/d|s\.d\.?|sd|sampai|hingga|to)\s*/gi, '-')
      .trim();
    if (!cleaned) return [];

    const parts = cleaned.split(/[,;]+/).map(p => p.trim()).filter(Boolean);
    const intervals = [];

    parts.forEach(part => {
      if (/^(selesai|semua|full|lengkap|tamat|khatam|tuntas|akhir|all)$/.test(part)) {
        if (maxAyat > 0) intervals.push([1, maxAyat]);
        return;
      }
      const mEndWord = part.match(/^(\d+)\s*-\s*(selesai|akhir|tamat|full|habis|semua)?$/);
      if (mEndWord) {
        const s = Number(mEndWord[1]);
        if (Number.isFinite(s) && s >= 1 && maxAyat > 0) {
          intervals.push([Math.min(s, maxAyat), maxAyat]);
        }
        return;
      }
      const mRange = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (mRange) {
        let s = Number(mRange[1]);
        let e = Number(mRange[2]);
        if (!Number.isFinite(s) || !Number.isFinite(e) || s < 1 || e < 1) return;
        if (s > e) { const t = s; s = e; e = t; }
        if (maxAyat > 0) {
          s = Math.min(s, maxAyat);
          e = Math.min(e, maxAyat);
        }
        intervals.push([s, e]);
        return;
      }
      const mSingle = part.match(/^(\d+)$/);
      if (mSingle) {
        let s = Number(mSingle[1]);
        if (!Number.isFinite(s) || s < 1) return;
        if (maxAyat > 0) s = Math.min(s, maxAyat);
        intervals.push([s, s]);
      }
    });

    return intervals;
  }

  function gabungIntervalAyat(intervals) {
    if (!Array.isArray(intervals) || !intervals.length) return [];
    const sorted = intervals
      .filter(iv => Array.isArray(iv) && iv.length === 2 && Number(iv[0]) >= 1 && Number(iv[1]) >= Number(iv[0]))
      .map(iv => [Math.floor(Number(iv[0])), Math.floor(Number(iv[1]))])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (!sorted.length) return [];
    const merged = [sorted[0].slice()];
    for (let i = 1; i < sorted.length; i++) {
      const cur = merged[merged.length - 1];
      const next = sorted[i];
      if (next[0] <= cur[1] + 1) {
        cur[1] = Math.max(cur[1], next[1]);
      } else {
        merged.push(next.slice());
      }
    }
    return merged;
  }

  function intervalMencakupPenuh(mergedIntervals, colStart, colEnd) {
    if (!Array.isArray(mergedIntervals) || !mergedIntervals.length) return false;
    const s = Math.floor(Number(colStart));
    const e = Math.floor(Number(colEnd));
    if (!Number.isFinite(s) || !Number.isFinite(e) || s < 1 || e < s) return false;
    return mergedIntervals.some(iv => iv[0] <= s && iv[1] >= e);
  }

  function pilihEntriEkstraTerbaik(entries) {
    let best = null;
    entries.forEach(en => {
      if (!en || !EKSTRA_STATUS_RANK[en.status]) return;
      if (!best) { best = en; return; }
      const rNew = EKSTRA_STATUS_RANK[en.status] || 0;
      const rBest = EKSTRA_STATUS_RANK[best.status] || 0;
      if (rNew > rBest) {
        best = en;
      } else if (rNew === rBest) {
        const tNew = String(en.tgl || '');
        const tBest = String(best.tgl || '');
        if (tNew > tBest) best = en;
      }
    });
    return best;
  }

  function syncExtraToSurahs(targetState) {
    const st = targetState || (typeof state !== 'undefined' ? state : null);
    if (!st || !Array.isArray(st.students) || !Array.isArray(st.surahs) || !st.surahs.length) {
      return { changed: false, promoted: 0, details: [] };
    }
    if (!st.history || typeof st.history !== 'object') st.history = {};
    if (!st._extraSyncLog || typeof st._extraSyncLog !== 'object') st._extraSyncLog = {};

    // Kumpulkan semua kunci nilai manual yang sudah ada di history aktif & arsip
    const existingKeys = new Set();
    const scanHistoryKeys = (hist) => {
      if (!hist || typeof hist !== 'object') return;
      Object.keys(hist).forEach(tgl => {
        const m = hist[tgl] && hist[tgl].marks;
        if (!m || typeof m !== 'object') return;
        Object.keys(m).forEach(k => {
          if (m[k]) existingKeys.add(k);
        });
      });
    };
    scanHistoryKeys(st.history);
    (Array.isArray(st.arsipSemester) ? st.arsipSemester : []).forEach(a => {
      if (a && a.history) scanHistoryKeys(a.history);
    });

    const surahInfos = st.surahs.map(surah => {
      const meta = resolveSurahMetaUniversal(surah);
      const totalAyat = meta && Number(meta.ayat) > 0 ? Number(meta.ayat) : 0;
      const canonicalKey = canonicalSurahKeyUniversal(surah);
      const cols = (Array.isArray(surah.ranges) ? surah.ranges : []).map((rangeStr, rIdx) => {
        const parsed = parseRentangAyatUniversal(rangeStr, totalAyat);
        return {
          rIdx,
          rangeStr: String(rangeStr || ''),
          rangeNorm: String(rangeStr || '').trim().toLowerCase().replace(/\s+/g, ''),
          intervals: gabungIntervalAyat(parsed)
        };
      });
      return { surah, meta, totalAyat, canonicalKey, cols };
    }).filter(info => info.canonicalKey && info.cols.length > 0);

    if (!surahInfos.length) {
      return { changed: false, promoted: 0, details: [] };
    }

    let promoted = 0;
    const details = [];

    st.students.forEach(student => {
      if (!student || !Array.isArray(student.extraSetoran) || !student.extraSetoran.length) return;

      // Kelompokkan entri extraSetoran milik murid berdasarkan canonicalKey surah
      const bySurah = {};
      student.extraSetoran.forEach(ex => {
        if (!ex || !EKSTRA_STATUS_RANK[ex.status]) return;
        const k = canonicalSurahKeyUniversal(ex);
        if (!k) return;
        if (!bySurah[k]) bySurah[k] = [];
        bySurah[k].push(ex);
      });

      surahInfos.forEach(info => {
        const entries = bySurah[info.canonicalKey];
        if (!entries || !entries.length) return;

        // Parse interval ayat per entri extraSetoran & gabungkan seluruh interval
        const parsedEntries = entries.map(ex => ({
          entry: ex,
          intervals: gabungIntervalAyat(parseRentangAyatUniversal(ex.rangeStr, info.totalAyat))
        })).filter(pe => pe.intervals.length > 0);
        if (!parsedEntries.length) return;

        const allIntervals = [];
        parsedEntries.forEach(pe => {
          pe.intervals.forEach(iv => allIntervals.push(iv));
        });
        const mergedAll = gabungIntervalAyat(allIntervals);
        if (!mergedAll.length) return;

        info.cols.forEach(col => {
          if (!col.intervals.length) return;
          const markKey = student.id + '_' + info.surah.id + '_' + col.rIdx;
          const logKey = markKey + '_' + col.rangeNorm;

          // Jangan pernah menimpa nilai manual guru atau sel yang sudah pernah dipromosikan lalu diubah/dihapus guru
          if (existingKeys.has(markKey)) return;

          // Aturan cakupan penuh: SEMUA ayat pada kolom [colStart, colEnd] harus tercakup oleh gabungan interval extraSetoran
          const fullCovered = col.intervals.every(civ => intervalMencakupPenuh(mergedAll, civ[0], civ[1]));
          if (!fullCovered) return;

          // Kumpulkan entri extraSetoran yang menutupi (overlap) kolom ini
          const coveringEntries = parsedEntries
            .filter(pe => col.intervals.some(civ => pe.intervals.some(eiv => eiv[0] <= civ[1] && eiv[1] >= civ[0])))
            .map(pe => pe.entry);
          const best = pilihEntriEkstraTerbaik(coveringEntries);
          if (!best) return;

          const rawBestDate = String(best.tgl || best.date || '').trim(); if (!/^\d{4}-\d{2}-\d{2}$/.test(rawBestDate)) return; if (st._extraSyncLog[logKey]) { const existingMerged = (typeof window.getAllMarksMerged === 'function') ? window.getAllMarksMerged(st, rawBestDate) : nilaiTerbaikGabungan(st, rawBestDate); if (existingMerged && existingMerged[markKey]) return; }
          const tglValid = /^\d{4}-\d{2}-\d{2}$/.test(rawBestDate)
            ? rawBestDate
            : '';
          if (!st.history[tglValid] || typeof st.history[tglValid] !== 'object') {
            st.history[tglValid] = { marks: {}, attendance: {}, touched: true };
          }
          if (!st.history[tglValid].marks || typeof st.history[tglValid].marks !== 'object') {
            st.history[tglValid].marks = {};
          }
          st.history[tglValid].marks[markKey] = best.status;
          st.history[tglValid].touched = true;
          st._extraSyncLog[logKey] = tglValid;
          existingKeys.add(markKey);
          promoted++;
          details.push({
            studentId: student.id,
            surahId: info.surah.id,
            surahName: info.surah.name,
            rIdx: col.rIdx,
            rangeStr: col.rangeStr,
            status: best.status,
            tgl: tglValid
          });
        });
      });
    });

    return { changed: promoted > 0, promoted, details };
  }

  function hitungSurahEkstraBelumMasuk(student, targetSurahsOpt) {
    if (!student || !Array.isArray(student.extraSetoran) || !student.extraSetoran.length) return 0;
    let targetSurahs = targetSurahsOpt;
    if (!Array.isArray(targetSurahs)) {
      if (typeof state !== 'undefined' && state) {
        const arcs = Array.isArray(state.arsipSemester) ? state.arsipSemester : [];
        const mode = modeTabelGuru();
        if (mode === 'arsip' && arcs.length) {
          targetSurahs = Array.isArray(arcs[0].surahs) ? arcs[0].surahs : [];
        } else if (mode === 'semua' && arcs.length) {
          targetSurahs = [...(arcs[0].surahs || []), ...(state.surahs || [])];
        } else {
          targetSurahs = Array.isArray(state.surahs) ? state.surahs : [];
        }
      } else {
        targetSurahs = [];
      }
    }
    const targetKeys = new Set();
    targetSurahs.forEach(s => {
      const k = canonicalSurahKeyUniversal(s);
      if (k) targetKeys.add(k);
    });
    const extraUnik = new Set();
    student.extraSetoran.forEach(ex => {
      if (!ex) return;
      const k = canonicalSurahKeyUniversal(ex);
      if (k && !targetKeys.has(k)) extraUnik.add(k);
    });
    return extraUnik.size;
  }

  // ---------- 7c. 3-MODE PEMILIH SEMESTER DI ATAS TABEL GURU (v2.9.7) ----------
  // [ Sem 1 ] [ Sem 2 ] [ Semua (Sem 1 | Sem 2) ] — ketiga room BISA DIEDIT!
  const v95CYCLE = ['', 'good', 'mid', 'bad'];
  const v95SYMBOL = { '': '', good: '✓', mid: 'B', bad: '-b', note: '' };

  function modeTabelGuru() {
    try { return sessionStorage.getItem('v295_guru_tabel') || 'aktif'; } catch (e) { return 'aktif'; }
  }

  function setModeTabelGuru(mode) {
    try { sessionStorage.setItem('v295_guru_tabel', mode); } catch (e) {}
    if (typeof window.perbaruiLabelToolbarMenu === 'function') window.perbaruiLabelToolbarMenu();
    if (typeof renderTabel === 'function') renderTabel();
    // Sinkronkan modal Profil Rapor Murid bila sedang terbuka agar aturan bingkai/mahkota/emas ikut berubah seketika
    try {
      const ov = document.getElementById('modalOverlay');
      if (ov && ov.classList.contains('show') && window._profilMuridAktifId != null && typeof bukaProfilLengkapMurid === 'function') {
        bukaProfilLengkapMurid(window._profilMuridAktifId);
      }
    } catch (e) {}
  }

  // Hitung status tuntas ketat per room (v2.9.10):
  // - Sem 1 ('arsip'): tuntas 100% seluruh blok surah di arsip Sem 1 (tanpa pembulatan)
  // - Sem 2 ('aktif'): tuntas 100% seluruh blok surah di Sem 2 aktif (tanpa pembulatan)
  // - Semua ('semua'): WAJIB tuntas 100% di KEDUA semester (Sem 1 DAN Sem 2)
  function hitungStatusTuntasRoomMurid(stId, modeOpt) {
    const arcs = (typeof state !== 'undefined' && state && Array.isArray(state.arsipSemester)) ? state.arsipSemester : [];
    const rawMode = modeOpt || modeTabelGuru();
    const mode = (rawMode === 'arsip' || rawMode === 'semua') && arcs.length > 0 ? rawMode : 'aktif';
    const arc = arcs[0] || null;
    const activeDate = (typeof currentDate !== 'undefined' && /^\d{4}-\d{2}-\d{2}$/.test(String(currentDate))) ? String(currentDate) : null;
    const merged = (typeof state !== 'undefined' && state) ? nilaiTerbaikGabungan(state, activeDate) : {};

    const hitungSurah = (surahList) => {
      let total = 0;
      let tuntas = 0;
      (surahList || []).forEach(s => {
        (s.ranges || []).forEach((_, ri) => {
          total++;
          const v = merged[stId + '_' + s.id + '_' + ri];
          if (v === 'good' || v === 'mid') tuntas++;
        });
      });
      return { tuntas, total };
    };

    const s1 = hitungSurah(arc ? (arc.surahs || []) : []);
    const s2 = hitungSurah((typeof state !== 'undefined' && state) ? (state.surahs || []) : []);

    if (mode === 'arsip') {
      const pct = s1.total > 0 ? Math.round((s1.tuntas / s1.total) * 100) : 0;
      return {
        mode: 'arsip',
        label: 'Sem 1',
        tuntas: s1.tuntas,
        total: s1.total,
        pct,
        isMumtaz: s1.total > 0 && s1.tuntas === s1.total,
        t1: s1.tuntas,
        total1: s1.total,
        t2: s2.tuntas,
        total2: s2.total,
        surahs: (arc ? (arc.surahs || []) : [])
      };
    }

    if (mode === 'semua') {
      const totGab = s1.total + s2.total;
      const tunGab = s1.tuntas + s2.tuntas;
      const pct = totGab > 0 ? Math.round((tunGab / totGab) * 100) : 0;
      return {
        mode: 'semua',
        label: 'Semua (Sem 1 | Sem 2)',
        tuntas: tunGab,
        total: totGab,
        pct,
        isMumtaz: s1.total > 0 && s2.total > 0 && s1.tuntas === s1.total && s2.tuntas === s2.total,
        t1: s1.tuntas,
        total1: s1.total,
        t2: s2.tuntas,
        total2: s2.total,
        surahs: [...(arc ? (arc.surahs || []) : []), ...((typeof state !== 'undefined' && state) ? (state.surahs || []) : [])]
      };
    }

    const pct = s2.total > 0 ? Math.round((s2.tuntas / s2.total) * 100) : 0;
    return {
      mode: 'aktif',
      label: arcs.length > 0 ? 'Sem 2' : 'Semester Aktif',
      tuntas: s2.tuntas,
      total: s2.total,
      pct,
      isMumtaz: s2.total > 0 && s2.tuntas === s2.total,
      t1: s1.tuntas,
      total1: s1.total,
      t2: s2.tuntas,
      total2: s2.total,
      surahs: (typeof state !== 'undefined' && state) ? (state.surahs || []) : []
    };
  }

  function pasangBarTabelGuru() {
    if (typeof state === 'undefined' || !state) return;
    const panelInner = document.querySelector('#toolbarCollapsiblePanel .toolbar-collapsible-inner');
    const host = document.getElementById('mainApp');
    const ws = document.getElementById('workspace');
    if (!panelInner && (!host || !ws)) return;
    const jmlArsip = (state.arsipSemester || []).length;
    let bar = document.getElementById('v295GuruSemBar');
    if (jmlArsip === 0) {
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      if (typeof window.perbaruiLabelToolbarMenu === 'function') window.perbaruiLabelToolbarMenu();
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v295GuruSemBar';
      bar.className = 'v295-guru-sem-bar no-print';
    }
    // v3.0.0: pindahkan bar Room ke dalam menu lipat agar ruang tabel di HP lebih lega
    if (panelInner) {
      if (bar.parentNode !== panelInner || panelInner.firstElementChild !== bar) {
        panelInner.insertBefore(bar, panelInner.firstChild);
      }
    } else if (host && ws && bar.parentNode !== host) {
      host.insertBefore(bar, ws);
    }
    const mode = modeTabelGuru();
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    const lbl = document.createElement('span');
    lbl.className = 'v295-gsb-lbl';
    lbl.textContent = '📅 Room:';
    bar.appendChild(lbl);
    [
      { key: 'arsip', label: 'Sem 1' },
      { key: 'aktif', label: 'Sem 2' },
      { key: 'semua', label: 'Semua (Sem 1 | Sem 2)' }
    ].forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'v295-btn-mode' + (mode === t.key ? ' aktif' : '');
      b.textContent = t.label;
      b.addEventListener('click', function () { setModeTabelGuru(t.key); });
      bar.appendChild(b);
    });
    if (typeof window.perbaruiLabelToolbarMenu === 'function') window.perbaruiLabelToolbarMenu();
  }

  let _sudahNotifDedup = false;
  // Dipanggil dari renderTabel() (table-simak.js). Mengembalikan true bila
  // room Sem 1 atau Semua dirender di sini.
  function hookRenderTabel(table) {
    if (typeof state === 'undefined' || !state || !table) return false;
    try {
      const dedup = deduplikasiSurahSemester(state);
      if (dedup.changed) {
        if (typeof saveState === 'function') saveState(true);
        if (!_sudahNotifDedup && typeof showToast === 'function') {
          _sudahNotifDedup = true;
          showToast('🧹 ' + dedup.removed.length + ' surah ganda dibersihkan dari Sem 2 (nilai Sem 1 aman).', 'online');
        }
      }
    } catch (e) {}
    try {
      const syncRes = syncExtraToSurahs(state);
      if (syncRes && syncRes.changed && typeof saveState === 'function') {
        saveState(true);
      }
    } catch (e) {}
    try { pasangBarTabelGuru(); } catch (e) { /* halaman tanpa workspace */ }
    const mode = modeTabelGuru();
    const arcs = state.arsipSemester || [];
    if (mode === 'arsip' && arcs.length) { renderTabelArsip(table, arcs[0]); return true; }
    if (mode === 'semua' && arcs.length) { renderTabelGabungan(table, arcs[0]); return true; }
    return false;
  }

  function v95KehadiranRingkas(att) {
    return 'H' + (att.H || 0) + ' • S' + (att.S || 0) + ' • I' + (att.I || 0) + ' • A' + (att.A || 0) + ((att.D || 0) > 0 ? ' • D' + att.D : '');
  }

  function v95SelNilaiEdit(semNum, stId, surahId, surahName, rIdx, rangeStr, val, kelasEkstra) {
    const cls = ['cell', val || '', kelasEkstra || ''].filter(Boolean).join(' ');
    return `<td class="${cls}" data-sem="${semNum}" data-stid="${v95esc(stId)}" data-surah-id="${v95esc(surahId)}" data-surah-name="${v95esc(surahName)}" data-ridx="${rIdx}" data-range="${v95esc(rangeStr)}"><span class="mark">${v95SYMBOL[val] || ''}</span></td>`;
  }

  // Helper avatar + aturan bingkai & warna emas PER ROOM (v2.9.7):
  // - Pilihan border (st.bingkai) TETAP tersimpan di data profil murid.
  // - Namun TAMPILAN bingkai animasi & warna emas hanya muncul jika isMumtaz === true
  //   pada room yang sedang dibuka!
  function v95AvatarMuridHTML(st, isMumtaz) {
    const stPhoto = (typeof getStudentPhotoSrc === 'function') ? getStudentPhotoSrc(st) : '';
    if (!stPhoto) return '';
    const ringStyle = isMumtaz ? 'border-color:#f59e0b; box-shadow:0 0 0 1.5px rgba(245,158,11,0.5);' : '';
    const imgHTML = `<img src="${stPhoto}" class="student-avatar-sm" style="${ringStyle}" alt="" loading="lazy" decoding="async">`;
    if (isMumtaz && st.bingkai && typeof bungkusAvatarBingkai === 'function') {
      return bungkusAvatarBingkai(imgHTML, st.bingkai, 30);
    }
    return imgHTML;
  }

  // Urutan baris murid KONSISTEN di ketiga room (Sem 1, Sem 2, Semua):
  // selalu memakai state.students sebagai daftar kanonis + urutan #selQuickSort
  // yang dikunci pada data semester aktif agar posisi murid tidak melompat saat pindah room.
  function ambilDaftarMuridKonsisten(arc) {
    const kanonis = (Array.isArray(state.students) && state.students.length)
      ? state.students
      : ((arc && Array.isArray(arc.students)) ? arc.students : []);
    const searchQ = String((document.getElementById('inpQuickSearch') || {}).value || '').trim().toLowerCase();
    const sortMode = (document.getElementById('selQuickSort') || {}).value || 'default';
    const dayMarks = (typeof ensureDayHistory === 'function' && typeof currentDate !== 'undefined')
      ? ((ensureDayHistory(currentDate) || {}).marks || {})
      : {};
    const totalAktif = (state.surahs || []).reduce((a, s) => a + ((s.ranges || []).length), 0);

    let list = kanonis.map((st, origIdx) => {
      let doneAktif = 0;
      if (typeof hitungTuntasCount === 'function') {
        doneAktif = hitungTuntasCount(st.id, dayMarks);
      }
      const pctAktif = totalAktif ? Math.round((doneAktif / totalAktif) * 100) : 0;
      return { st: st, origIdx: origIdx, pctAktif: pctAktif };
    });

    if (searchQ) {
      list = list.filter(x =>
        String(x.st.name || '').toLowerCase().includes(searchQ) ||
        String(x.st.nickname || '').toLowerCase().includes(searchQ)
      );
    }

    if (sortMode === 'pct_desc') {
      list.sort((a, b) => b.pctAktif - a.pctAktif || a.origIdx - b.origIdx);
    } else if (sortMode === 'pct_asc') {
      list.sort((a, b) => a.pctAktif - b.pctAktif || a.origIdx - b.origIdx);
    } else if (sortMode === 'name_asc') {
      list.sort((a, b) => String(a.st.name || '').localeCompare(String(b.st.name || '')));
    }
    return list;
  }

  // Simpan perubahan nilai satu sel langsung ke data semester pemiliknya (Sem 1 = arc.history, Sem 2 = state.history)
  async function ubahNilaiSelSemester(semNum, stId, surahId, rIdx, pointEvt, tdEl) {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      if (typeof showToast === 'function') showToast('👁️ Mode Pantau Rekan (Read-Only): Nilai tidak dapat diubah.');
      return;
    }
    const arc = (state.arsipSemester || [])[0];
    if (semNum === 1 && !arc) return;
    const activeDate = (typeof currentDate !== 'undefined' && /^\d{4}-\d{2}-\d{2}$/.test(String(currentDate)))
      ? String(currentDate)
      : v95HariIni();
    if (typeof window.cekHariTanpaPenilaian === 'function') {
      const lock = window.cekHariTanpaPenilaian(activeDate);
      if (lock && lock.blocked) {
        if (typeof showToast === 'function') showToast('🔒 ' + (lock.reason || 'Hari libur — penilaian dikunci.'));
        return;
      }
    }
    if (typeof tambahRipple === 'function') tambahRipple(tdEl, pointEvt);
    if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot();

    const targetHist = semNum === 1
      ? (arc.history || (arc.history = {}))
      : (state.history || (state.history = {}));
    const targetSurahs = semNum === 1 ? (arc.surahs || []) : (state.surahs || []);
    const key = stId + '_' + surahId + '_' + rIdx;

    const terbaikSebelum = nilaiTerbaikGabungan(state, activeDate);
    const curVal = terbaikSebelum[key] || '';
    const nextIdx = (v95CYCLE.indexOf(curVal) + 1) % v95CYCLE.length;
    const nextVal = v95CYCLE[nextIdx];

    // Hitung tuntas sebelum perubahan untuk selebrasi 100%
    const totalBlok = targetSurahs.reduce((a, s) => a + ((s.ranges || []).length), 0);
    let tuntasSebelum = 0;
    targetSurahs.forEach(s => (s.ranges || []).forEach((_, ri) => {
      const v = terbaikSebelum[stId + '_' + s.id + '_' + ri];
      if (v === 'good' || v === 'mid') tuntasSebelum++;
    }));

    // Simpan perubahan hanya pada activeDate tanpa menghapus/mengubah riwayat tanggal lama
    if (!targetHist[activeDate]) {
      targetHist[activeDate] = { marks: {}, attendance: {}, aspek: {}, touched: true };
    }
    if (!targetHist[activeDate].marks) targetHist[activeDate].marks = {};
    targetHist[activeDate].marks[key] = nextVal || '';
    targetHist[activeDate].touched = true;

    // Cek apakah murid baru mencapai 100% di semester yang baru diedit pada tanggal aktif
    const terbaikSesudah = nilaiTerbaikGabungan(state, activeDate);
    let tuntasSesudah = 0;
    targetSurahs.forEach(s => (s.ranges || []).forEach((_, ri) => {
      const v = terbaikSesudah[stId + '_' + s.id + '_' + ri];
      if (v === 'good' || v === 'mid') tuntasSesudah++;
    }));

    if (typeof renderTabel === 'function') renderTabel();
    if (typeof saveState === 'function') await saveState(false);

    if (totalBlok > 0 && tuntasSebelum < totalBlok && tuntasSesudah === totalBlok) {
      const stObj = (state.students || []).find(x => Number(x.id) === Number(stId));
      if (typeof triggerConfetti === 'function') triggerConfetti();
      if (typeof showToast === 'function') {
        showToast('👑 MasyaAllah! ' + ((stObj && stObj.name) || 'Murid') + ' Mumtaz 100% di Sem ' + semNum + '!', 'online');
      }
    }
  }

  // Pasang interaksi klik profil + ketuk singkat edit nilai + tekan tahan Mushaf
  function pasangInteraksiTabelSemester(table) {
    if (!table) return;
    table.querySelectorAll('td.name-cell').forEach(td => {
      td.addEventListener('click', () => {
        const stId = Number(td.getAttribute('data-stid'));
        if (stId && typeof bukaProfilLengkapMurid === 'function') bukaProfilLengkapMurid(stId);
      });
    });

    table.querySelectorAll('th.cell-head[data-surah-id]').forEach(th => {
      let pressTimer = null, moved = false, longFired = false, lastTouchEnd = 0, sx = 0, sy = 0;
      const semNum = Number(th.getAttribute('data-sem')) || 2;
      const surahId = th.getAttribute('data-surah-id');
      const surahName = th.getAttribute('data-surah-name');
      const rIdx = Number(th.getAttribute('data-ridx'));
      const rangeStr = th.getAttribute('data-range');
      if (rIdx < 0 || !surahId) return;

      const startPress = (cx, cy) => {
        moved = false; longFired = false; sx = cx; sy = cy;
        th.classList.add('pressing');
        pressTimer = setTimeout(() => {
          if (!moved) {
            longFired = true;
            th.classList.remove('pressing');
            if (navigator.vibrate) navigator.vibrate(25);
            if (typeof bukaMushafModal === 'function') bukaMushafModal(surahName, rangeStr, null, surahId, rIdx);
          }
        }, 480);
      };
      const cancelPress = () => { clearTimeout(pressTimer); th.classList.remove('pressing'); };
      th.addEventListener('touchstart', e => { const t = e.touches[0]; startPress(t.clientX, t.clientY); }, { passive: true });
      th.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) { moved = true; cancelPress(); } }, { passive: true });
      th.addEventListener('touchend', e => {
        cancelPress(); lastTouchEnd = Date.now();
        if (!moved && !longFired && semNum === 2 && typeof bukaNilaiMassalKolom === 'function') {
          if (e.cancelable) e.preventDefault();
          bukaNilaiMassalKolom(surahId, rIdx);
        }
      });
      th.addEventListener('click', () => {
        if (Date.now() - lastTouchEnd < 400) return;
        if (!longFired && semNum === 2 && typeof bukaNilaiMassalKolom === 'function') {
          bukaNilaiMassalKolom(surahId, rIdx);
        }
      });
    });

    table.querySelectorAll('td.cell[data-sem]').forEach(td => {
      let pressTimer = null, moved = false, longFired = false, lastTouchEnd = 0, sx = 0, sy = 0;
      const semNum = Number(td.getAttribute('data-sem')) || 2;
      const stId = Number(td.getAttribute('data-stid'));
      const surahId = td.getAttribute('data-surah-id');
      const surahName = td.getAttribute('data-surah-name');
      const rIdx = Number(td.getAttribute('data-ridx'));
      const rangeStr = td.getAttribute('data-range');

      const startPress = (cx, cy) => {
        moved = false; longFired = false; sx = cx; sy = cy;
        td.classList.add('pressing');
        pressTimer = setTimeout(() => {
          if (!moved) {
            longFired = true;
            td.classList.remove('pressing');
            if (navigator.vibrate) navigator.vibrate(25);
            if (typeof bukaMushafModal === 'function') bukaMushafModal(surahName, rangeStr, stId, surahId, rIdx);
          }
        }, 480);
      };
      const cancelPress = () => { clearTimeout(pressTimer); td.classList.remove('pressing'); };

      td.addEventListener('touchstart', e => { const t = e.touches[0]; startPress(t.clientX, t.clientY); }, { passive: true });
      td.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) { moved = true; cancelPress(); } }, { passive: true });
      td.addEventListener('touchend', e => {
        cancelPress(); lastTouchEnd = Date.now();
        if (!moved && !longFired) {
          if (e.cancelable) e.preventDefault();
          ubahNilaiSelSemester(semNum, stId, surahId, rIdx, e.changedTouches[0], td);
        }
      });
      td.addEventListener('click', e => {
        if (Date.now() - lastTouchEnd < 400) return;
        if (!longFired) ubahNilaiSelSemester(semNum, stId, surahId, rIdx, e, td);
      });
    });
  }

  // Tabel Room Sem 1 — BISA DIEDIT langsung, urutan murid tetap sama, avatar & border/emas per room!
  function renderTabelArsip(table, arc) {
    const surahs = arc.surahs || [];
    const hist = arc.history || {};
    const studentsList = ambilDaftarMuridKonsisten(arc);
    const stArsip = { surahs: surahs, history: hist, students: state.students || [], kalenderKelas: arc.kalenderKelas || { libur: [] } };
    const activeDate = (typeof currentDate !== 'undefined' && /^\d{4}-\d{2}-\d{2}$/.test(String(currentDate))) ? String(currentDate) : null;
    const terbaik = nilaiTerbaikGabungan(state, activeDate);
    const cols = [];
    surahs.forEach((s, si) => {
      (s.ranges || []).forEach((r, ri) => cols.push({
        surahId: s.id, surahName: s.name, surahIdx: si, rIdx: ri, rangeStr: r, isFirstInSurah: ri === 0
      }));
    });
    const totalCols = cols.length;

    let theadHTML = '<thead><tr>';
    theadHTML += '<th class="num-head" rowspan="2">No</th>';
    theadHTML += '<th class="name-head" rowspan="2">Nama Murid</th>';
    surahs.forEach((s, si) => {
      const span = (s.ranges || []).length || 1;
      theadHTML += `<th class="surah${si > 0 ? ' surah-div' : ''}" colspan="${span}">${v95esc(s.name)}</th>`;
    });
    theadHTML += '<th class="mark-head" rowspan="2">Capaian</th>';
    theadHTML += '</tr><tr>';
    cols.forEach(c => {
      theadHTML += `<th class="cell-head${c.isFirstInSurah && c.surahIdx > 0 ? ' surah-div' : ''}" data-sem="1" data-surah-id="${v95esc(c.surahId)}" data-surah-name="${v95esc(c.surahName)}" data-ridx="${c.rIdx}" data-range="${v95esc(c.rangeStr)}">${v95esc(c.rangeStr)}</th>`;
    });
    theadHTML += '</tr></thead>';

    let tbodyHTML = '<tbody>';
    if (!studentsList.length) {
      tbodyHTML += `<tr><td colspan="${totalCols + 3}" style="padding:24px; color:var(--muted); font-size:13px;">Tidak ada nama murid yang cocok.</td></tr>`;
    } else {
      studentsList.forEach((item, i) => {
        const m = item.st;
        let tuntas = 0;
        cols.forEach(c => {
          const v = terbaik[m.id + '_' + c.surahId + '_' + c.rIdx];
          if (v === 'good' || v === 'mid') tuntas++;
        });
        const pct = totalCols ? Math.round((tuntas / totalCols) * 100) : 0;
        const isMumtaz = totalCols > 0 && tuntas === totalCols;
        const att = hitungKehadiranBersih(stArsip, m.id);
        const avatarHTML = v95AvatarMuridHTML(m, isMumtaz);

        tbodyHTML += `<tr class="${isMumtaz ? 'mumtaz-row' : ''}">`;
        tbodyHTML += `<td class="num-cell">${i + 1}</td>`;
        tbodyHTML += `<td class="name-cell" data-stid="${v95esc(m.id)}">
          <div class="student-name nama-tampil">${avatarHTML}<span style="overflow:hidden; text-overflow:ellipsis;">${isMumtaz ? '👑 ' : ''}${v95esc(m.nickname || m.name || '-')}</span></div>
          <div class="subtext"><span style="font-size:9.5px; color:var(--muted);">${tuntas}/${totalCols} • ${v95esc(v95KehadiranRingkas(att))}</span></div>
        </td>`;
        cols.forEach(c => {
          const kelas = (c.isFirstInSurah && c.surahIdx > 0) ? 'surah-div' : '';
          const val = terbaik[m.id + '_' + c.surahId + '_' + c.rIdx] || '';
          tbodyHTML += v95SelNilaiEdit(1, m.id, c.surahId, c.surahName, c.rIdx, c.rangeStr, val, kelas);
        });
        tbodyHTML += `<td class="pct-cell">
          <div class="pct-bar" style="width:${pct}%;"></div>
          <b class="pct-text" style="color:${isMumtaz ? '#b45309' : 'var(--ink)'};">${pct}%</b>
        </td>`;
        tbodyHTML += '</tr>';
      });
    }
    tbodyHTML += '</tbody>';
    table.innerHTML = theadHTML + tbodyHTML;
    pasangInteraksiTabelSemester(table);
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

  // Tabel Room Semua (Sem 1 | Sem 2) — BISA DIEDIT langsung di kedua sisi!
  // Garis sekat surah & semester 100% lurus, urutan murid konsisten, avatar & border/emas per room.
  function renderTabelGabungan(table, arc) {
    pastikanStyleDividerV295();
    const surah1 = arc.surahs || [];
    const surah2 = state.surahs || [];
    const studentsList = ambilDaftarMuridKonsisten(arc);
    const hist1 = arc.history || {};
    const stArsip = { surahs: surah1, history: hist1, students: state.students || [], kalenderKelas: arc.kalenderKelas || { libur: [] } };
    const activeDate = (typeof currentDate !== 'undefined' && /^\d{4}-\d{2}-\d{2}$/.test(String(currentDate))) ? String(currentDate) : null;
    const terbaikSemua = nilaiTerbaikGabungan(state, activeDate);
    const terbaik1 = terbaikSemua;
    const terbaik2 = terbaikSemua;

    const cols1 = [], cols2 = [];
    surah1.forEach((s, si) => {
      const ranges = (Array.isArray(s.ranges) && s.ranges.length) ? s.ranges : [null];
      ranges.forEach((r, ri) => cols1.push({
        surahId: s.id, surahName: s.name, surahIdx: si,
        rIdx: r === null ? -1 : ri, rangeStr: r === null ? '-' : r, isFirstInSurah: ri === 0
      }));
    });
    surah2.forEach((s, si) => {
      const ranges = (Array.isArray(s.ranges) && s.ranges.length) ? s.ranges : [null];
      ranges.forEach((r, ri) => cols2.push({
        surahId: s.id, surahName: s.name, surahIdx: si,
        rIdx: r === null ? -1 : ri, rangeStr: r === null ? '-' : r, isFirstInSurah: ri === 0
      }));
    });
    const realCols1 = cols1.filter(c => c.rIdx >= 0);
    const realCols2 = cols2.filter(c => c.rIdx >= 0);
    const total1 = realCols1.length, total2 = realCols2.length;
    const span1 = cols1.length, span2 = cols2.length;
    const totalGridCols = span1 + span2 + 6; // No + Nama + sem1 + Divider + sem2 + Sem1 + Sem2 + Total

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
      theadHTML += `<th class="cell-head${c.isFirstInSurah && c.surahIdx > 0 ? ' surah-div' : ''}" data-sem="1" data-surah-id="${v95esc(c.surahId)}" data-surah-name="${v95esc(c.surahName)}" data-ridx="${c.rIdx}" data-range="${v95esc(c.rangeStr)}">${v95esc(c.rangeStr)}</th>`;
    });
    cols2.forEach(c => {
      theadHTML += `<th class="cell-head${c.isFirstInSurah && c.surahIdx > 0 ? ' surah-div' : ''}" data-sem="2" data-surah-id="${v95esc(c.surahId)}" data-surah-name="${v95esc(c.surahName)}" data-ridx="${c.rIdx}" data-range="${v95esc(c.rangeStr)}">${v95esc(c.rangeStr)}</th>`;
    });
    theadHTML += '</tr></thead>';

    let tbodyHTML = '<tbody>';
    if (!studentsList.length) {
      tbodyHTML += `<tr><td colspan="${totalGridCols}" style="padding:24px; color:var(--muted); font-size:13px;">Tidak ada nama murid yang cocok.</td></tr>`;
    } else {
      studentsList.forEach((item, i) => {
        const m = item.st;
        let t1 = 0, t2 = 0;
        realCols1.forEach(c => { const v = terbaik1[m.id + '_' + c.surahId + '_' + c.rIdx]; if (v === 'good' || v === 'mid') t1++; });
        realCols2.forEach(c => { const v = terbaik2[m.id + '_' + c.surahId + '_' + c.rIdx]; if (v === 'good' || v === 'mid') t2++; });
        const p1 = total1 ? Math.round((t1 / total1) * 100) : -1;
        const p2 = total2 ? Math.round((t2 / total2) * 100) : -1;
        const pT = (total1 + total2) ? Math.round(((t1 + t2) / (total1 + total2)) * 100) : 0;
        // Room Semua: hanya tuntas/Mumtaz jika KEDUA semester (Sem 1 DAN Sem 2) tuntas 100% tanpa pembulatan
        const isMumtaz = total1 > 0 && total2 > 0 && t1 === total1 && t2 === total2;
        const a1 = hitungKehadiranBersih(stArsip, m.id);
        const a2 = hitungKehadiranBersih(state, m.id);
        const att = { H: a1.H + a2.H, S: a1.S + a2.S, I: a1.I + a2.I, A: a1.A + a2.A, D: (a1.D || 0) + (a2.D || 0) };
        const avatarHTML = v95AvatarMuridHTML(m, isMumtaz);

        tbodyHTML += `<tr class="${isMumtaz ? 'mumtaz-row' : ''}">`;
        tbodyHTML += `<td class="num-cell">${i + 1}</td>`;
        tbodyHTML += `<td class="name-cell" data-stid="${v95esc(m.id)}">
          <div class="student-name nama-tampil">${avatarHTML}<span style="overflow:hidden; text-overflow:ellipsis;">${isMumtaz ? '👑 ' : ''}${v95esc(m.nickname || m.name || '-')}</span></div>
          <div class="subtext"><span style="font-size:9.5px; color:var(--muted);">${v95esc(v95KehadiranRingkas(att))}</span></div>
        </td>`;
        cols1.forEach(c => {
          const kelas = (c.isFirstInSurah && c.surahIdx > 0) ? 'surah-div' : '';
          tbodyHTML += c.rIdx >= 0
            ? v95SelNilaiEdit(1, m.id, c.surahId, c.surahName, c.rIdx, c.rangeStr, terbaik1[m.id + '_' + c.surahId + '_' + c.rIdx] || '', kelas)
            : `<td class="cell${kelas ? ' ' + kelas : ''}"><span class="mark"></span></td>`;
        });
        tbodyHTML += '<td class="sem-divider-body" aria-hidden="true"></td>';
        cols2.forEach(c => {
          const kelas = (c.isFirstInSurah && c.surahIdx > 0) ? 'surah-div' : '';
          tbodyHTML += c.rIdx >= 0
            ? v95SelNilaiEdit(2, m.id, c.surahId, c.surahName, c.rIdx, c.rangeStr, terbaik2[m.id + '_' + c.surahId + '_' + c.rIdx] || '', kelas)
            : `<td class="cell${kelas ? ' ' + kelas : ''}"><span class="mark"></span></td>`;
        });
        tbodyHTML += `<td class="pct-cell v295-pct-sub">${t1}/${total1}<br>${p1 < 0 ? '–' : p1 + '%'}</td>`;
        tbodyHTML += `<td class="pct-cell v295-pct-sub">${t2}/${total2}<br>${p2 < 0 ? '–' : p2 + '%'}</td>`;
        tbodyHTML += `<td class="pct-cell">
          <div class="pct-bar" style="width:${Math.max(0, pT)}%;"></div>
          <b class="pct-text" style="color:${isMumtaz ? '#b45309' : 'var(--ink)'};">${pT}%</b>
        </td>`;
        tbodyHTML += '</tr>';
      });
    }
    tbodyHTML += '</tbody>';
    table.innerHTML = theadHTML + tbodyHTML;
    pasangInteraksiTabelSemester(table);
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
    parseMarkKey: v95ParseMarkKey,
    deduplikasiSurahSemester: deduplikasiSurahSemester,
    cekDuplikatSurah: cekDuplikatSurah,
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
    hitungStatusTuntasRoomMurid: hitungStatusTuntasRoomMurid,
    normalisasiNamaSurahUniversal: normalisasiNamaSurahUniversal,
    parseRentangAyatUniversal: parseRentangAyatUniversal,
    gabungIntervalAyat: gabungIntervalAyat,
    intervalMencakupPenuh: intervalMencakupPenuh,
    syncExtraToSurahs: syncExtraToSurahs,
    hitungSurahEkstraBelumMasuk: hitungSurahEkstraBelumMasuk,
    esc: v95esc
  };
  window.hitungStatusTuntasRoomMurid = hitungStatusTuntasRoomMurid;
  window.syncExtraToSurahs = syncExtraToSurahs;
  window.hitungSurahEkstraBelumMasuk = hitungSurahEkstraBelumMasuk;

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
  // v2.9.6 / v2.9.7: pengaturan surah tanpa duplikat antar semester
  window.v295TambahSurahBuka = tambahSurahSemBaru;
  window.v295TambahSurahPilih = tambahSurahPilih;
  window.v295TambahSurahCustom = tambahSurahCustom;
  window.v295AturPembagianSurah = aturPembagianSurah;
  window.v295PindahSurahAntarSem = pindahSurahAntarSem;
  window.v295HapusSurahSemester = hapusSurahSemester;
  if (typeof window !== 'undefined') {
    const reg = Array.isArray(window.JURNAL_ADDON_REGISTRY) ? window.JURNAL_ADDON_REGISTRY : [];
    window.JURNAL_ADDON_REGISTRY = reg;
    if (!reg.some((item) => item && item.version === '2.9.5')) {
      reg.push({
        version: '2.9.5',
        file: 'js/v295-semester.js',
        date: '20 Desember 2026 • Pukul 07:35 WIB',
        title: 'Manajemen Semester, Arsip Read-Only, Carry-Over & Migrasi Aman',
        active: true
      });
    }
  }
})();
