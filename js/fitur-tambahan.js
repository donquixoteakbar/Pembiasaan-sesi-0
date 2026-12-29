// ==========================================
// FITUR TAMBAHAN v2.5 — PETA JUZ 30, PENILAIAN 4 ASPEK, GRAFIK PERKEMBANGAN,
// PENCARIAN GLOBAL, RIWAYAT VERSI CLOUD, BACKUP OTOMATIS HARIAN & LINK WALI
// Semua fungsi berjalan di atas state yang diberikan (clsState) sehingga bisa
// dipakai oleh guru (state sendiri) maupun pimpinan (state kelas dari dasbor).
// ==========================================

// ==========================================
// 0. HELPER DATA YANG MENERIMA STATE SEMBARANG (bukan hanya global `state`)
// ==========================================
function kolomDari(cls) {
  const out = [];
  (cls.surahs || []).forEach(s => {
    (s.ranges || []).forEach((r, rIdx) => {
      out.push({ s, rIdx, rangeStr: r });
    });
  });
  return out;
}

function tuntasDari(cls, stId, marks) {
  let done = 0;
  (cls.surahs || []).forEach(s => {
    (s.ranges || []).forEach((_, rIdx) => {
      const v = marks[`${stId}_${s.id}_${rIdx}`];
      if (v === 'good' || v === 'mid') done++;
    });
  });
  return done;
}

function totalKolomDari(cls) {
  let t = 0;
  (cls.surahs || []).forEach(s => { t += (s.ranges || []).length; });
  return t;
}

function persenDari(cls, stId, marks, totalCols) {
  if (!totalCols || totalCols <= 0) return 0;
  return Math.round((tuntasDari(cls, stId, marks) / totalCols) * 100);
}

// Normalisasi nama surah agar pencocokan aman (huruf besar/kecil, spasi, tanda hubung, prefix)
function _normNamaSurahPeta(nama) {
  if (typeof window.normSurahNameSafe === 'function') return window.normSurahNameSafe(nama);
  let s = String(nama || '').trim().toLowerCase();
  s = s.replace(/^(qs\.?|surah|surat)\s+/i, '');
  s = s.replace(/[^a-z0-9]/g, '');
  if (s === 'asysyam') s = 'asysyams';
  return s;
}

function _normRangePeta(r) {
  return String(r || '').replace(/\s+/g, '').replace(/[–—]/g, '-');
}

function _kumpulkanSemuaHistoryDari(cls) {
  if (typeof window.getAllHistoryObjects === 'function') return window.getAllHistoryObjects(cls);
  const out = [];
  if (!cls || typeof cls !== 'object') return out;
  if (cls.history && typeof cls.history === 'object') out.push(cls.history);
  if (Array.isArray(cls.arsipSemester)) {
    cls.arsipSemester.forEach(arc => {
      if (arc && arc.history && typeof arc.history === 'object') out.push(arc.history);
    });
  }
  return out;
}

// Gabungkan seluruh daftar surah unik dari cls.surahs + semua arsipSemester[*].surahs
// (termasuk surah pulihan seperti s_1790554502562)
function kumpulkanSemuaSurahDari(cls) {
  const out = [];
  const byId = new Map();
  const tambahkan = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach(s => {
      if (!s || typeof s !== 'object') return;
      const sid = String(s.id || '');
      if (sid && byId.has(sid)) {
        const existing = byId.get(sid);
        const curLen = Array.isArray(existing.ranges) ? existing.ranges.length : 0;
        const newLen = Array.isArray(s.ranges) ? s.ranges.length : 0;
        if (newLen > curLen) existing.ranges = s.ranges.slice();
        return;
      }
      const copy = {
        id: s.id,
        name: s.name || (sid ? `Surat (${sid})` : 'Surat'),
        ranges: Array.isArray(s.ranges) ? s.ranges.slice() : [],
        pulihan: !!s.pulihan
      };
      if (sid) byId.set(sid, copy);
      out.push(copy);
    });
  };
  if (cls && Array.isArray(cls.surahs)) tambahkan(cls.surahs);
  if (cls && Array.isArray(cls.arsipSemester)) {
    cls.arsipSemester.forEach(arc => {
      if (arc && Array.isArray(arc.surahs)) tambahkan(arc.surahs);
    });
  }
  return out;
}

// Gabungkan extraSetoran milik murid dari cls.students + semua arsipSemester[*].students (tanpa duplikat)
function kumpulkanEkstraMuridGabungan(cls, stId) {
  const out = [];
  const seen = new Set();
  const cekDanTambah = (studentsArr) => {
    if (!Array.isArray(studentsArr)) return;
    const st = studentsArr.find(x => x && String(x.id) === String(stId));
    if (!st || !Array.isArray(st.extraSetoran)) return;
    st.extraSetoran.forEach(ex => {
      if (!ex || typeof ex !== 'object') return;
      const sig = ex.id ? ('id:' + ex.id) : `${_normNamaSurahPeta(ex.surahName)}|${_normRangePeta(ex.rangeStr)}|${ex.tgl || ''}|${ex.status || ''}`;
      if (seen.has(sig)) return;
      seen.add(sig);
      out.push(ex);
    });
  };
  if (cls) cekDanTambah(cls.students);
  if (cls && Array.isArray(cls.arsipSemester)) {
    cls.arsipSemester.forEach(arc => { if (arc) cekDanTambah(arc.students); });
  }
  return out;
}

window.kumpulkanSemuaSurahDari = kumpulkanSemuaSurahDari;
window.kumpulkanEkstraMuridGabungan = kumpulkanEkstraMuridGabungan;

// Nilai TERBAIK tiap blok dari gabungan SELURUH riwayat tanggal lintas semester (good > mid > bad > note)
function nilaiTerbaikSejarah(cls, stId) {
  const rank = { good: 4, mid: 3, bad: 2, note: 1 };
  const best = {};
  const prefix = (stId !== null && stId !== undefined) ? (String(stId) + '_') : null;
  const terapkan = (m) => {
    if (!m || typeof m !== 'object') return;
    for (const k in m) {
      const v = m[k];
      if (!v) continue;
      if (prefix !== null && !k.startsWith(prefix)) continue;
      if (!best[k] || (rank[v] || 0) > (rank[best[k]] || 0)) best[k] = v;
    }
  };
  _kumpulkanSemuaHistoryDari(cls).forEach(h => {
    Object.values(h).forEach(rec => {
      if (rec && rec.marks) terapkan(rec.marks);
    });
  });
  if (cls && cls.carryOverSemester && cls.carryOverSemester.marksByDate) {
    Object.values(cls.carryOverSemester.marksByDate).forEach(terapkan);
  }
  return best;
}

// ==========================================
// 1. FITUR 1 — PETA JUZ 30 INTERAKTIF (GABUNGAN LINTAS SEMESTER + EKSTRA + SURAT PULIHAN)
// ==========================================
function hitungPetaJuzDari(cls, stId) {
  const best = nilaiTerbaikSejarah(cls, stId);
  const allSurahs = kumpulkanSemuaSurahDari(cls);
  const ekstraList = kumpulkanEkstraMuridGabungan(cls, stId);
  const rank = { good: 4, mid: 3, bad: 2, note: 1 };
  const matchedSurahIds = new Set();

  // Indeks surah berdasarkan nama yang sudah dinormalisasi
  const surahByNorm = new Map();
  allSurahs.forEach(s => {
    const nm = _normNamaSurahPeta(s.name);
    if (nm && !surahByNorm.has(nm)) surahByNorm.set(nm, s);
  });

  // Indeks extraSetoran berdasarkan nama surah yang dinormalisasi + range
  const ekstraByKey = new Map();
  ekstraList.forEach(ex => {
    const nm = _normNamaSurahPeta(ex.surahName);
    const rg = _normRangePeta(ex.rangeStr);
    if (!nm || !ex.status) return;
    const k = nm + '|' + rg;
    const prev = ekstraByKey.get(k);
    if (!prev || (rank[ex.status] || 0) > (rank[prev] || 0)) ekstraByKey.set(k, ex.status);
  });

  const perJuz = {};
  let totalDone = 0, totalCells = 0;
  const coveredJuz = {};

  for (const juzStr of Object.keys(UMMI_JUZ_DATA)) {
    const juz = Number(juzStr);
    const cells = [];
    let done = 0;

    (UMMI_JUZ_DATA[juz] || []).forEach(item => {
      const itemNorm = _normNamaSurahPeta(item.name);
      const s = surahByNorm.get(itemNorm) || null;
      let anyRangeMatched = false;

      item.ranges.forEach(r => {
        const rNorm = _normRangePeta(r);
        let val = '';
        let covered = false;
        if (s && Array.isArray(s.ranges)) {
          let rIdx = s.ranges.indexOf(r);
          if (rIdx < 0) rIdx = s.ranges.findIndex(sr => _normRangePeta(sr) === rNorm);
          if (rIdx >= 0) {
            anyRangeMatched = true;
            covered = true;
            coveredJuz[juz] = true;
            val = best[`${stId}_${s.id}_${rIdx}`] || '';
          }
        }
        const exVal = ekstraByKey.get(itemNorm + '|' + rNorm) || '';
        if (exVal && (!val || (rank[exVal] || 0) > (rank[val] || 0))) {
          val = exVal;
        }
        cells.push({ name: item.name, range: r, val, covered });
        if (val === 'good' || val === 'mid') done++;
      });

      if (s && s.id && anyRangeMatched) matchedSurahIds.add(String(s.id));
    });

    perJuz[juz] = { cells, done, total: cells.length };
    totalDone += done;
    totalCells += cells.length;
  }

  // Kumpulkan surah kustom / pulihan (mis. s_1790554502562) yang belum terpetakan ke UMMI_JUZ_DATA
  const customSurahs = [];
  allSurahs.forEach(s => {
    const sid = String(s.id || '');
    if (matchedSurahIds.has(sid)) return;
    const ranges = Array.isArray(s.ranges) ? s.ranges : [];
    const blocks = ranges.map((r, rIdx) => {
      const val = best[`${stId}_${s.id}_${rIdx}`] || '';
      return { range: r, val };
    });
    const sDone = blocks.filter(b => b.val === 'good' || b.val === 'mid').length;
    customSurahs.push({
      id: s.id,
      name: s.name,
      pulihan: !!s.pulihan,
      done: sDone,
      total: blocks.length,
      blocks
    });
  });

  const coveredTotal = Object.keys(perJuz).reduce((a, j) => {
    const p = perJuz[j];
    return a + p.cells.filter(c => c.covered).length;
  }, 0);
  const coveredDone = Object.keys(perJuz).reduce((a, j) => {
    const p = perJuz[j];
    return a + p.cells.filter(c => c.covered && (c.val === 'good' || c.val === 'mid')).length;
  }, 0);

  return { perJuz, totalDone, totalCells, coveredDone, coveredTotal, coveredJuz, customSurahs, ekstraCount: ekstraList.length };
}

function warnaPetaJuz(val) {
  if (val === 'good') return { bg: '#22c55e', ink: '#fff', lbl: '✓' };
  if (val === 'mid') return { bg: '#facc15', ink: '#713f12', lbl: 'B' };
  if (val === 'bad') return { bg: '#fca5a5', ink: '#7f1d1d', lbl: '-b' };
  if (val === 'note') return { bg: '#cbd5e1', ink: '#334155', lbl: '✕' };
  return { bg: '#e2e8f0', ink: '#64748b', lbl: '' };
}

function bukaPetaJuzMuridDari(cls, stId, subJudul = '') {
  const st = (cls.students || []).find(x => x.id === stId);
  if (!st) { showToast('Murid tidak ditemukan.'); return; }
  window._petaJuzSrcCls = cls; // dipakai kembali oleh bukaPetaJuzDetail
  window._petaJuzSrcSub = subJudul;
  const peta = hitungPetaJuzDari(cls, stId);

  const gridHTML = [];
  for (let j = 1; j <= 30; j++) {
    const p = peta.perJuz[j];
    const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    const warna = pct === 100 ? '#f59e0b' : pct >= 60 ? '#22c55e' : pct >= 30 ? '#facc15' : pct > 0 ? '#fb923c' : '#e2e8f0';
    const ink = pct >= 30 ? '#fff' : '#475569';
    gridHTML.push(`
      <button type="button" style="border:none; border-radius:10px; background:${warna}; color:${ink};
        font-family:inherit; font-weight:900; font-size:11px; padding:9px 0; cursor:pointer; position:relative;"
        onclick="bukaPetaJuzDetail(${j}, ${stId})">
        ${j}
        <span style="display:block; font-size:9px; font-weight:800;">${pct}%</span>
        ${peta.coveredJuz[j] ? '<span style="position:absolute; top:2px; right:4px; font-size:7px;">🎯</span>' : ''}
      </button>
    `);
  }

  showModal(`🗺️ Peta Juz 30 — ${escapeHTML(st.name)}`, `
    ${subJudul ? `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">${escapeHTML(subJudul)}</div>` : ''}
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">📖 Capaian Keseluruhan 30 Juz</b>
      <div style="font-size:11px; color:var(--ink); margin-top:3px;">
        <b>${peta.totalDone}</b> dari <b>${peta.totalCells}</b> blok UMMI tersebar di seluruh juz
        (${peta.totalCells ? Math.round((peta.totalDone / peta.totalCells) * 100) : 0}%)
      </div>
      <div style="font-size:11px; color:var(--ink); margin-top:2px;">
        Target kelas ini: <b>${peta.coveredDone}</b> dari <b>${peta.coveredTotal}</b> blok tuntas
        (${peta.coveredTotal ? Math.round((peta.coveredDone / peta.coveredTotal) * 100) : 0}%)
      </div>
      <div style="font-size:9.5px; color:var(--muted); margin-top:4px;">🎯 = juz yang ada di target tabel kelas ini &bull; Warna: 🟡 ≥30% &bull; 🟢 ≥60% &bull; 👑 100%</div>
    </div>
    <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; margin-top:8px;">${gridHTML.join('')}</div>
    <p style="font-size:10px; color:var(--muted); margin:10px 0 0 0;">Ketuk salah satu juz untuk melihat rincian blok per surah.</p>
  `);
}

function bukaPetaJuzDetail(juz, stId) {
  // Ambil kembali sumber data yang dipilih saat membuka peta juz (guru / pimpinan)
  let cls = window._petaJuzSrcCls || null;
  let subJudul = window._petaJuzSrcSub || '';
  if (!cls && Array.isArray(window.pimpinanClassesCache)) {
    cls = window.pimpinanClassesCache.find(c => (c.students || []).some(x => x.id === stId)) || null;
  }
  if (!cls) cls = state;
  const st = (cls.students || []).find(x => x.id === stId);
  if (!st) return;
  const peta = hitungPetaJuzDari(cls, stId);
  const p = peta.perJuz[juz];
  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;

  const chipsHTML = p.cells.map(c => {
    const w = warnaPetaJuz(c.val);
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; border-radius:9px;
        background:${w.bg}; color:${w.ink}; font-size:11px; font-weight:800;">
        <span>${escapeHTML(c.name)} ${escapeHTML(c.range)} ${c.covered ? '🎯' : ''}</span>
        <b>${w.lbl || '—'}</b>
      </div>
    `;
  }).join('');

  showModal(`🗺️ Juz ${juz} — ${escapeHTML(st.name)} (${pct}%)`, `
    ${subJudul ? `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">${escapeHTML(subJudul)}</div>` : ''}
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">${chipsHTML}</div>
    <p style="font-size:10px; color:var(--muted); margin:10px 0 0 0;">🎯 = blok ini ada di target tabel kelas &bull; ✓ Lancar &bull; B Baik &bull; -b Belum lancar</p>
  `, { onBack: () => bukaPetaJuzMuridDari(cls, stId, subJudul) });
}

// ==========================================
// 2. FITUR 3 — PENILAIAN 4 ASPEK (TAJWID, MAKHRAJ, KELANCARAN, HAFALAN)
// ==========================================
const ASPEK_DEFS = [
  { key: 't', nama: 'Tajwid',    ikon: '📖' },
  { key: 'm', nama: 'Makhraj',   ikon: '🗣️' },
  { key: 'k', nama: 'Kelancaran', ikon: '🌊' },
  { key: 'h', nama: 'Hafalan',   ikon: '🧠' }
];
const ASPEK_SKALA = [
  { v: 1, lbl: 'Kurang', bg: '#fca5a5', ink: '#7f1d1d' },
  { v: 2, lbl: 'Cukup',  bg: '#fde047', ink: '#713f12' },
  { v: 3, lbl: 'Baik',   bg: '#86efac', ink: '#14532d' },
  { v: 4, lbl: 'Mumtaz', bg: '#fbbf24', ink: '#78350f' }
];

function ambilAspek(cls, stId, surahId, rIdx) {
  // Ambil aspek TERBARUS dari tanggal terakhir yang menyimpan penilaian aspek untuk blok ini
  const key = `${stId}_${surahId}_${rIdx}`;
  let hasil = null;
  Object.keys(cls.history || {}).sort().forEach(d => {
    const a = (cls.history[d].aspek || {})[key];
    if (a) hasil = { ...a, tanggal: d };
  });
  return hasil;
}

function setNilaiAspek(stId, surahId, rIdx, aspekKey, val) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }
  const rec = ensureDayHistory(currentDate);
  if (!rec.aspek) rec.aspek = {};
  const key = `${stId}_${surahId}_${rIdx}`;
  if (!rec.aspek[key]) rec.aspek[key] = {};
  rec.aspek[key][aspekKey] = val;
  rec.aspek[key].at = Date.now();
  rec.touched = true;
  saveState(false);
  bukaPenilaianAspek(stId, surahId);
}

function bukaPenilaianAspek(stId, surahId) {
  const st = (state.students || []).find(x => x.id === stId);
  const s = (state.surahs || []).find(x => x.id === surahId);
  if (!st || !s) return;
  const dis = isPeerReadOnlyMode;

  const rowsHTML = (s.ranges || []).map((r, rIdx) => {
    const cur = ambilAspek(state, stId, surahId, rIdx) || {};
    const aspekRows = ASPEK_DEFS.map(a => {
      const chips = ASPEK_SKALA.map(sk => {
        const aktif = Number(cur[a.key]) === sk.v;
        return `<button type="button" ${dis ? 'disabled' : ''}
          style="border:none; border-radius:8px; padding:5px 0; font-family:inherit; font-size:10px; font-weight:800;
          background:${aktif ? sk.bg : '#f1f5f9'}; color:${aktif ? sk.ink : '#64748b'}; cursor:pointer;"
          onclick="setNilaiAspek(${stId}, '${escapeHTML(surahId)}', ${rIdx}, '${a.key}', ${sk.v})">${sk.v} ${sk.lbl}</button>`;
      }).join('');
      return `
        <div style="margin-top:5px;">
          <div style="font-size:9.5px; font-weight:800; color:var(--muted); margin-bottom:3px;">${a.ikon} ${a.nama}</div>
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:4px;">${chips}</div>
        </div>
      `;
    }).join('');
    return `
      <div class="card" style="padding:9px 10px;">
        <b style="font-size:12px; color:var(--green);">📖 ${escapeHTML(s.name)} — ayat ${escapeHTML(r)}</b>
        ${cur.tanggal ? `<div style="font-size:9px; color:var(--muted);">Terakhir dinilai: ${formatTanggalIndo(cur.tanggal)}</div>` : ''}
        ${aspekRows}
      </div>
    `;
  }).join('');

  showModal(`🎯 Penilaian 4 Aspek — ${escapeHTML(st.name)}`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Skala: 1 Kurang &bull; 2 Cukup &bull; 3 Baik &bull; 4 Mumtaz</b>
      <div style="font-size:10px; color:var(--ink); margin-top:2px;">Rerata keempat aspek otomatis tampil di profil murid &amp; grafik perkembangan.</div>
    </div>
    ${rowsHTML || '<small style="color:var(--muted);">Surah ini belum punya blok ayat.</small>'}
  `);
}

// Rerata 4 aspek sepanjang riwayat lintas semester → { t, m, k, h, n } (n = jumlah penilaian)
function rerataAspekMurid(cls, stId) {
  const tot = { t: 0, m: 0, k: 0, h: 0 }, cnt = { t: 0, m: 0, k: 0, h: 0 };
  const prefix = String(stId) + '_';
  _kumpulkanSemuaHistoryDari(cls).forEach(h => {
    Object.values(h || {}).forEach(rec => {
      const a = (rec && rec.aspek) || {};
      for (const k in a) {
        if (!k.startsWith(prefix)) continue;
        ASPEK_DEFS.forEach(d => {
          const v = Number(a[k][d.key]);
          if (v >= 1 && v <= 4) { tot[d.key] += v; cnt[d.key]++; }
        });
      }
    });
  });
  const out = { n: Math.max(cnt.t, cnt.m, cnt.k, cnt.h) };
  ASPEK_DEFS.forEach(d => {
    out[d.key] = cnt[d.key] ? Math.round((tot[d.key] / cnt[d.key]) * 10) / 10 : null;
  });
  return out.n ? out : null;
}

function chipsRerataAspek(rer) {
  if (!rer) return '';
  const warna = v => v >= 3.5 ? '#fbbf24' : v >= 3 ? '#86efac' : v >= 2.5 ? '#fde047' : '#fca5a5';
  return `
    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">🎯 Rerata Penilaian 4 Aspek (${rer.n} penilaian)</b>
      <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:5px;">
        ${ASPEK_DEFS.map(d => `
          <div style="border-radius:9px; padding:6px 9px; font-size:11px; font-weight:800; display:flex; justify-content:space-between;
            background:${rer[d.key] !== null ? warna(rer[d.key]) : '#f1f5f9'}; color:${rer[d.key] !== null ? '#1f2937' : '#64748b'};">
            <span>${d.ikon} ${d.nama}</span><b>${rer[d.key] !== null ? rer[d.key].toFixed(1) : '—'}</b>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================
// 3. FITUR 9 — GRAFIK PERKEMBANGAN (SVG TANPA PUSTAKA EKSTERNAL)
// ==========================================
function renderGrafikSVG(poin, opts = {}) {
  const w = 340, h = 160, padL = 34, padR = 12, padT = 14, padB = 26;
  const warna = opts.warna || '#0284c7';
  const gid = 'gr' + String(opts.id || 'x').replace(/[^a-zA-Z0-9]/g, '');

  if (!poin || poin.length === 0) {
    return `<div style="padding:18px; text-align:center; color:var(--muted); font-size:12px; background:var(--th-surah); border-radius:12px;">Belum ada data riwayat untuk digambar.</div>`;
  }

  const n = poin.length;
  const maxY = 100;
  const x = i => padL + (i * (w - padL - padR)) / Math.max(1, n - 1);
  const y = v => padT + (1 - v / maxY) * (h - padT - padB);

  const pts = poin.map((p, i) => `${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join(' ');
  const area = `M ${x(0)},${y(0).toFixed(1)} L ${pts.replace(/ /g, ' L ')} L ${x(n - 1)},${y(0).toFixed(1)} Z`;

  const grid = [0, 25, 50, 75, 100].map(v => `
    <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${w - padR}" y2="${y(v).toFixed(1)}"
      stroke="#94a3b8" stroke-width="0.6" stroke-dasharray="3 4" opacity="0.55"/>
    <text x="${padL - 5}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="#64748b">${v}%</text>
  `).join('');

  const dots = poin.map((p, i) => `
    <circle cx="${x(i).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="2.6" fill="#fff" stroke="${warna}" stroke-width="1.6"/>
  `).join('');

  const labelAwal = `<text x="${x(0).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="8.5" fill="#64748b">${escapeHTML(poin[0].lbl)}</text>`;
  const labelAkhir = n > 1 ? `<text x="${x(n - 1).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="8.5" fill="#64748b">${escapeHTML(poin[n - 1].lbl)}</text>` : '';
  const labelTengah = n > 4 ? `<text x="${x(Math.floor(n / 2)).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="8.5" fill="#64748b">${escapeHTML(poin[Math.floor(n / 2)].lbl)}</text>` : '';

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="xMidYMid meet" style="width:100%; height:auto; min-height:150px; display:block; background:var(--th-surah); border-radius:12px;">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${warna}" stop-opacity="0.30"/>
          <stop offset="1" stop-color="${warna}" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${grid}
      ${n > 1 ? `<path d="${area}" fill="url(#${gid})"/><polyline points="${pts}" fill="none" stroke="${warna}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` : `<line x1="${padL}" y1="${y(poin[0].y).toFixed(1)}" x2="${w - padR}" y2="${y(poin[0].y).toFixed(1)}" stroke="${warna}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>`}
      ${dots}${labelAwal}${labelTengah}${labelAkhir}
    </svg>
  `;
}

function dataGrafikMurid(cls, stId) {
  const allSurahs = kumpulkanSemuaSurahDari(cls);
  const total = allSurahs.reduce((acc, s) => acc + ((s.ranges || []).length), 0);
  const hists = _kumpulkanSemuaHistoryDari(cls);
  const ekstraList = kumpulkanEkstraMuridGabungan(cls, stId);
  const prefix = String(stId) + '_';
  const rank = { good: 4, mid: 3, bad: 2, note: 1 };

  // Kumpulkan seluruh tanggal unik dari state.history + semua arsipSemester[*].history + extraSetoran
  const dateSet = new Set();
  hists.forEach(h => {
    Object.keys(h || {}).forEach(d => {
      const rec = h[d];
      if (!rec || typeof rec !== 'object') return;
      const adaMarksMurid = rec.marks && Object.keys(rec.marks).some(k => k.startsWith(prefix) && !!rec.marks[k]);
      const adaAtt = rec.attendance && rec.attendance[stId];
      if (rec.touched === true || adaMarksMurid || adaAtt) dateSet.add(d);
    });
  });
  ekstraList.forEach(ex => { if (ex && ex.tgl) dateSet.add(ex.tgl); });

  const dates = Array.from(dateSet).sort();
  const cumBest = {};
  const poin = dates.map(d => {
    hists.forEach(h => {
      const rec = h && h[d];
      const m = (rec && rec.marks) || {};
      Object.keys(m).forEach(k => {
        if (!k.startsWith(prefix)) return;
        const v = m[k];
        if (!v) return;
        if (!cumBest[k] || (rank[v] || 0) > (rank[cumBest[k]] || 0)) cumBest[k] = v;
      });
    });

    let done = 0;
    allSurahs.forEach(s => {
      (s.ranges || []).forEach((_, rIdx) => {
        const v = cumBest[`${stId}_${s.id}_${rIdx}`];
        if (v === 'good' || v === 'mid') done++;
      });
    });
    const ekstraSd = ekstraList.filter(ex => (ex.tgl || '') <= d).length;
    return { y: total ? Math.round((done / total) * 100) : 0, lbl: formatTanggalPendek(d), date: d, done, total, ekstraSd };
  });
  return poin;
}

function bukaGrafikMuridDari(cls, stId, subJudul = '') {
  const st = (cls.students || []).find(x => String(x.id) === String(stId));
  if (!st) { showToast('Murid tidak ditemukan.'); return; }

  const poin = dataGrafikMurid(cls, stId);
  const allSurahs = kumpulkanSemuaSurahDari(cls);
  const ekstraList = kumpulkanEkstraMuridGabungan(cls, stId);
  const total = poin.length ? poin[poin.length - 1].total : allSurahs.reduce((a, s) => a + ((s.ranges || []).length), 0);
  const grafikHTML = renderGrafikSVG(poin, { id: 'm' + stId });
  const awal = poin.length ? poin[0].y : null;
  const akhir = poin.length ? poin[poin.length - 1].y : null;
  const delta = (awal !== null && akhir !== null) ? akhir - awal : null;
  const rer = rerataAspekMurid(cls, stId);
  const terakhir = poin.length ? poin[poin.length - 1] : null;

  const statHTML = `
    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📊 Statistik Perkembangan</b>
      <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; font-size:11px; font-weight:800;">
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:9px; padding:7px 9px;">Hari tercatat: <b>${poin.length}</b></div>
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:9px; padding:7px 9px;">Blok tuntas: <b>${terakhir ? terakhir.done : 0}/${total}</b></div>
        <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:9px; padding:7px 9px;">Capaian awal: <b>${awal !== null ? awal + '%' : '—'}</b></div>
        <div style="background:${delta !== null && delta >= 0 ? '#f0fdf4' : '#fef2f2'}; border:1px solid ${delta !== null && delta >= 0 ? '#bbf7d0' : '#fecaca'}; border-radius:9px; padding:7px 9px;">
          Perubahan: <b>${delta !== null ? (delta >= 0 ? '+' : '') + delta + '%' : '—'}</b>
        </div>
        ${ekstraList.length > 0 ? `<div style="grid-column:1 / -1; background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:7px 9px; color:#92400e;">🚀 Setoran Ekstra: <b>${ekstraList.length} catatan</b></div>` : ''}
      </div>
    </div>
  `;

  showModal(`📈 Grafik Perkembangan — ${escapeHTML(st.name)}`, `
    ${subJudul ? `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">${escapeHTML(subJudul)}</div>` : ''}
    <div class="card" style="padding:10px;">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📉 Tren Capaian (%) Lintas Semester</b>
      ${grafikHTML}
    </div>
    ${statHTML}
    ${chipsRerataAspek(rer)}
    <p style="font-size:10px; color:var(--muted); margin:8px 0 0 0;">Gabungan seluruh semester &amp; ${allSurahs.length} surah (termasuk surat pulihan). Nilai ✓ dan B dihitung tuntas.</p>
  `);
}

function bukaGrafikKelasPimpinan(idx) {
  const cls = (typeof pimpinanClassesCache !== 'undefined' ? pimpinanClassesCache : [])[idx];
  if (!cls) { showToast('Data kelas tidak ditemukan.'); return; }
  const infoKelas = typeof parseKelasInfo === 'function' ? parseKelasInfo(cls.kelas) : { shortLabel: cls.kelas };
  const total = totalKolomDari(cls);
  const sts = cls.students || [];

  const dates = Object.keys(cls.history || {}).filter(d => {
    const rec = cls.history[d];
    return rec && (rec.touched || (rec.marks && Object.keys(rec.marks).length > 0));
  }).sort();

  const poin = dates.map(d => {
    const marks = (cls.history[d].marks || {});
    let sum = 0;
    sts.forEach(st => { sum += persenDari(cls, st.id, marks, total); });
    return { y: sts.length ? Math.round(sum / sts.length) : 0, lbl: formatTanggalPendek(d), date: d };
  });

  const aktifHariIni = dates.length ? Object.keys(cls.history[dates[dates.length - 1]].marks || {})
    .map(k => k.split('_')[0]).filter((v, i, a) => a.indexOf(v) === i).length : 0;
  const awal = poin.length ? poin[0].y : null;
  const akhir = poin.length ? poin[poin.length - 1].y : null;
  const delta = (awal !== null && akhir !== null) ? akhir - awal : null;

  showModal(`📈 Grafik Kelas ${escapeHTML(infoKelas.shortLabel || '')}`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Guru: ${escapeHTML(cls.guru || '-')} &bull; ${sts.length} murid &bull; Kode: ${escapeHTML(cls.syncId || '-')}</b>
    </div>
    <div class="card" style="padding:10px;">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📉 Rerata Capaian Seluruh Murid (%)</b>
      ${renderGrafikSVG(poin, { id: 'k' + idx, warna: '#16a34a' })}
    </div>
    <div class="card">
      <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; font-size:11px; font-weight:800;">
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:9px; padding:7px 9px;">Rerata terakhir: <b>${akhir !== null ? akhir + '%' : '—'}</b></div>
        <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:9px; padding:7px 9px;">Perubahan total: <b>${delta !== null ? (delta >= 0 ? '+' : '') + delta + '%' : '—'}</b></div>
        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:7px 9px;">Hari tercatat: <b>${poin.length}</b></div>
        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:7px 9px;">Murid ter-update: <b>${aktifHariIni}</b></div>
      </div>
    </div>
  `);
}

// ==========================================
// 4. FITUR 25 — PENCARIAN GLOBAL (MURID / SURAH / CATATAN / TANGGAL)
// ==========================================
function bukaPencarianGlobal() {
  showModal('🌐 Pencarian Global Kelas', `
    <input type="search" id="inpCariGlobal" class="form-control" style="margin-bottom:4px;"
      placeholder="Ketik nama murid, nama surah, catatan, atau tanggal (mis. 15-12)..."
      oninput="renderHasilPencarianGlobal(this.value)">
    <div id="hasilCariGlobal">
      <p style="font-size:11px; color:var(--muted); text-align:center; margin:10px 0;">
        Ketik minimal 2 huruf. Pencarian mencakup: nama murid, panggilan, catatan guru, nama surah &amp; rentang ayat, serta tanggal yang punya catatan nilai.
      </p>
    </div>
  `, { center: false });
  setTimeout(() => {
    const el = document.getElementById('inpCariGlobal');
    if (el) el.focus();
  }, 150);
}

function setTanggalDariPencarian(ymd) {
  currentDate = ymd;
  perbaruiHeaderUI();
  renderTabel();
  tutupModal();
  fokusKeTabel();
  showToast('📅 Ditampilkan: ' + formatTanggalIndo(ymd));
}

function bukaSurahDariPencarian(surahId, rIdx) {
  const s = (state.surahs || []).find(x => x.id === surahId);
  if (!s) return;
  tutupModal();
  bukaMushafModal(s.name, s.ranges[rIdx] || '1-5', null, surahId, rIdx);
}

function renderHasilPencarianGlobal(q) {
  const box = document.getElementById('hasilCariGlobal');
  if (!box) return;
  q = (q || '').trim().toLowerCase();
  if (q.length < 2) {
    box.innerHTML = '<p style="font-size:11px; color:var(--muted); text-align:center; margin:10px 0;">Ketik minimal 2 huruf untuk mulai mencari.</p>';
    return;
  }

  const hasilMurid = [], hasilSurah = [], hasilTanggal = [];

  (state.students || []).forEach(st => {
    const nama = (st.name || '').toLowerCase();
    const pang = (st.nickname || '').toLowerCase();
    const cat = (st.notes || '').toLowerCase();
    if (nama.includes(q) || pang.includes(q) || cat.includes(q)) {
      const cols = getAllCols();
      const dayRec = ensureDayHistory(currentDate);
      hasilMurid.push({ st, pct: hitungPersen(st.id, dayRec.marks, cols.length) });
    }
  });

  (state.surahs || []).forEach(s => {
    const nm = (s.name || '').toLowerCase();
    const rg = (s.ranges || []).join(' ').toLowerCase();
    if (nm.includes(q) || rg.includes(q)) hasilSurah.push(s);
  });

  Object.keys(state.history || {}).forEach(d => {
    if (!apakahTanggalTerisi(d)) return;
    if (d.includes(q) || formatTanggalIndo(d).toLowerCase().includes(q) || formatTanggalPendek(d).toLowerCase().includes(q)) {
      hasilTanggal.push(d);
    }
  });

  let html = '';
  if (hasilMurid.length) {
    html += `<b style="font-size:11px; color:var(--green); display:block; margin:8px 0 4px 0;">👤 Murid (${hasilMurid.length})</b>` +
      hasilMurid.slice(0, 12).map(m => `
        <div class="card" style="padding:8px 10px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="min-width:0;">
            <b style="font-size:12.5px;">${escapeHTML(m.st.name)}</b>
            <div style="font-size:10px; color:var(--muted);">${m.st.notes ? escapeHTML(m.st.notes.slice(0, 60)) : 'Profil &amp; riwayat murid'}</div>
          </div>
          <div style="display:flex; gap:5px; flex-shrink:0;">
            <b style="font-size:12px; color:var(--green);">${m.pct}%</b>
            <button type="button" class="btn-small" style="padding:3px 8px; font-size:10px;" onclick="tutupModal(); bukaProfilLengkapMurid(${m.st.id})">Profil</button>
          </div>
        </div>
      `).join('');
  }

  if (hasilSurah.length) {
    html += `<b style="font-size:11px; color:var(--green); display:block; margin:8px 0 4px 0;">📖 Surah / Blok Ayat (${hasilSurah.length})</b>` +
      hasilSurah.slice(0, 12).map(s => `
        <div class="card" style="padding:8px 10px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="min-width:0;">
            <b style="font-size:12.5px;">${escapeHTML(s.name)}</b>
            <div style="font-size:10px; color:var(--muted);">${escapeHTML((s.ranges || []).join(', '))}</div>
          </div>
          <button type="button" class="btn-small alt" style="padding:3px 8px; font-size:10px; flex-shrink:0;"
            onclick="bukaSurahDariPencarian('${escapeHTML(s.id)}', 0)">📖 Mushaf</button>
        </div>
      `).join('');
  }

  if (hasilTanggal.length) {
    html += `<b style="font-size:11px; color:var(--green); display:block; margin:8px 0 4px 0;">📅 Tanggal Tercatat (${hasilTanggal.length})</b>` +
      hasilTanggal.slice(-12).reverse().map(d => `
        <div class="card" style="padding:8px 10px; display:flex; justify-content:space-between; align-items:center;">
          <b style="font-size:12.5px;">${escapeHTML(formatTanggalIndo(d))}</b>
          <button type="button" class="btn-small alt" style="padding:3px 8px; font-size:10px;" onclick="setTanggalDariPencarian('${d}')">Buka</button>
        </div>
      `).join('');
  }

  if (!html) html = `<p style="font-size:12px; color:var(--muted); text-align:center; margin:14px 0;">Tidak ada hasil untuk "<b>${escapeHTML(q)}</b>".</p>`;
  box.innerHTML = html;
}

// ==========================================
// 5. FITUR 19 + 20 — SINKRONISASI PINTAR, RIWAYAT VERSI CLOUD & ROLLBACK
// ==========================================
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

// Hash stabil: field volatile (updatedAt/deviceId) diabaikan agar tidak memicu kirim ulang sia-sia
function hitungHashState(obj) {
  try {
    const salin = { ...obj, updatedAt: 0, deviceId: '', _hash: undefined };
    return String(cyrb53(JSON.stringify(salin)));
  } catch (e) { return ''; }
}

const VERSI_JUMLAH_SLOT = 5;

function syncIdBersih() {
  return String(state.syncId || '').trim().toUpperCase();
}

function muatStatusVersi() {
  return JurnalDB.get('versi_terakhir_' + syncIdBersih());
}

async function simpanVersiSekarang(silent = false) {
  const sid = syncIdBersih();
  if (!sid || !isCloudConfigured()) return false;
  try {
    const slotInfo = (await JurnalDB.get('versi_slot_' + sid)) || { slot: 0 };
    const slot = ((Number(slotInfo.slot) || 0) % VERSI_JUMLAH_SLOT) + 1;
    const snapshot = {
      ...state,
      customMediaSync: {}, // berat (foto/TTD) tidak ikut — cukup data jurnal
      snapshotMeta: {
        at: Date.now(), ver: APP_VERSION,
        kelas: state.kelas || '', guru: state.guru || '',
        nMurid: (state.students || []).length
      }
    };
    // v2.9.11: hasil save kini DIVERIFIKASI (sebelumnya HTTP 500 diam-diam dianggap sukses)
    const hasilVersi = await cloudWorkerCall({
      action: 'save',
      syncId: 'VERSI_' + sid + '_' + slot,
      kodeLembaga: (state.kodeLembaga || '').toUpperCase(),
      kelas: '', guru: '', sekolah: '',
      allowPeer: false,
      state: snapshot
    });
    if (!hasilVersi.res.ok || !hasilVersi.data || hasilVersi.data.ok === false) {
      throw new Error(pesanErrorWorker(hasilVersi.res, hasilVersi.data, 'menyimpan versi'));
    }
    await JurnalDB.set('versi_slot_' + sid, { slot });
    await JurnalDB.set('versi_terakhir_' + sid, { at: Date.now(), slot });
    if (!silent) showToast('🗃️ Versi data #' + slot + ' tersimpan di Cloud.', 'online');
    return true;
  } catch (e) {
    if (!silent) showToast('Gagal menyimpan versi: ' + (e.message || 'koneksi'), 'error');
    return false;
  }
}

// Dipanggil otomatis dari kirimKeOnlineOtomatis(): simpan versi tiap ±6 jam ada perubahan
async function mungkinSimpanVersi() {
  const sid = syncIdBersih();
  if (!sid || !isCloudConfigured()) return;
  try {
    const st = (await JurnalDB.get('versi_terakhir_' + sid)) || { at: 0 };
    if (Date.now() - (st.at || 0) > 6 * 3600 * 1000) {
      await simpanVersiSekarang(true);
    }
  } catch (e) { /* diam */ }
}

async function bukaRiwayatVersiCloud() {
  const sid = syncIdBersih();
  if (!sid) { showToast('Kode jurnal belum ada.'); return; }
  if (!isCloudConfigured()) { showToast('Mode offline: URL Worker belum terpasang.', 'error'); return; }

  showLoading('Memuat riwayat versi dari Cloud...');
  let hasil = [];
  try {
    hasil = await Promise.all(
      Array.from({ length: VERSI_JUMLAH_SLOT }, (_, i) =>
        cloudGetRow('VERSI_' + sid + '_' + (i + 1)).catch(() => null)
      )
    );
  } finally {
    hideLoading(); // v2.9.11: layar loading SELALU tertutup walau fetch gagal/timeout
  }

  const st = await muatStatusVersi().catch(() => null);
  const rows = hasil.map((row, i) => ({ row, slot: i + 1 })).filter(r => r.row && r.row.payload);
  rows.sort((a, b) => ((b.row.payload.snapshotMeta || {}).at || 0) - ((a.row.payload.snapshotMeta || {}).at || 0));

  const items = rows.length ? rows.map(({ row, slot }) => {
    const meta = row.payload.snapshotMeta || {};
    const tgl = meta.at ? new Date(meta.at) : null;
    return `
      <div class="card" style="padding:9px 11px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="min-width:0;">
            <b style="font-size:12.5px;">🗃️ Versi #${slot} — ${tgl ? formatTanggalIndo(tgl.getFullYear() + '-' + String(tgl.getMonth() + 1).padStart(2, '0') + '-' + String(tgl.getDate()).padStart(2, '0')) + ' • ' + String(tgl.getHours()).padStart(2, '0') + ':' + String(tgl.getMinutes()).padStart(2, '0') : 'waktu tidak diketahui'}</b>
            <div style="font-size:10px; color:var(--muted);">
              Kelas: ${escapeHTML(meta.kelas || '-')} &bull; Guru: ${escapeHTML(meta.guru || '-')} &bull; ${meta.nMurid || 0} murid &bull; v${escapeHTML(meta.ver || '?')}
            </div>
          </div>
          <button type="button" class="btn-small" style="padding:5px 10px; font-size:10.5px; flex-shrink:0;"
            onclick="pulihkanVersiCloud(${slot})">♻️ Pulihkan</button>
        </div>
      </div>
    `;
  }).join('') : '<p style="font-size:12px; color:var(--muted); text-align:center; margin:12px 0;">Belum ada versi tersimpan. Versi otomatis dibuat tiap ±6 jam saat ada perubahan yang terkirim ke Cloud, atau tekan tombol di bawah.</p>';

  showModal('🗃️ Riwayat Versi Data (Cloud)', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Kode Jurnal: ${escapeHTML(sid)}</b>
      <div style="font-size:10.5px; color:var(--ink); margin-top:3px;">
        5 slot versi berputar otomatis. Memulihkan versi akan MENGGANTI data jurnal saat ini
        (history nilai, daftar murid &amp; surah) dengan isi versi terpilih lalu mengirimkannya ke Cloud.
        Identitas akun, kode lembaga, PIN &amp; media (foto/TTD/logo) tidak tergantikan.
      </div>
    </div>
    ${items}
    <div style="display:flex; gap:8px; margin-top:10px;">
      <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="simpanVersiSekarang(false).then(() => bukaRiwayatVersiCloud())">💾 Simpan Versi Sekarang</button>
    </div>
    ${st && st.at ? `<p style="font-size:10px; color:var(--muted); margin:8px 0 0 0; text-align:center;">Versi otomatis terakhir: ${formatTanggalIndo(new Date(st.at).getFullYear() + '-' + String(new Date(st.at).getMonth() + 1).padStart(2, '0') + '-' + String(new Date(st.at).getDate()).padStart(2, '0'))} • ${String(new Date(st.at).getHours()).padStart(2, '0')}:${String(new Date(st.at).getMinutes()).padStart(2, '0')}</p>` : ''}
  `, { onBack: () => bukaSetelanCloudKeamanan() });
}

async function pulihkanVersiCloud(slot) {
  const sid = syncIdBersih();
  if (!sid || typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) return;
  if (!confirm('Pulihkan data dari Versi #' + slot + '?\n\nData jurnal SAAT INI akan diganti dengan isi versi tersebut.')) return;

  showLoading('Memulihkan versi #' + slot + '...');
  try {
    const row = await cloudGetRow('VERSI_' + sid + '_' + slot);
    if (!row || !row.payload) throw new Error('Versi tidak ditemukan di Cloud.');

    if (window._cloudSyncBerjalan || sedangMenarik || sid !== syncIdBersih()) {
      throw new Error('Periksa jurnal dan tunggu sinkronisasi selesai.');
    }
    await cadangkanLokal();
    clearTimeout(syncDebounceTimer);
    revisiLokal++;
    const snap = row.payload;
    state = {
      ...state,
      ...snap,
      // Identitas & keamanan TIDAK diambil dari versi lama
      syncId: state.syncId,
      kodeLembaga: state.kodeLembaga,
      pin: state.pin,
      lembagaPin: state.lembagaPin,
      allowPeerView: state.allowPeerView,
      customMediaSync: state.customMediaSync || {},
      snapshotMeta: undefined,
      setupDone: true,
      deviceId: DEVICE_ID,
      updatedAt: Date.now()
    };
    delete state.snapshotMeta;

    await hydrateLocalMediaFromState(state);
    await JurnalDB.set('app_state_v21', state);
    window._lastCloudHash = null; // paksa kirim ulang setelah dipulihkan
    terapkanTemaDanUkuran();
    perbaruiHeaderUI();
    renderTabel();
    tutupModal();
    showToast('✅ Data dipulihkan dari Versi #' + slot + '. Menyiapkan pengiriman ke Cloud.', 'normal');
    kirimKeOnlineOtomatis();
  } catch (e) {
    hideLoading();
    showToast('Gagal memulihkan: ' + (e.message || 'koneksi'), 'error');
  }
}

// ==========================================
// 6. FITUR 23 — BACKUP OTOMATIS HARIAN KE CLOUD
// ==========================================
function ymdPadat(ymd) { return String(ymd || '').replace(/-/g, ''); }

async function backupHarianSekarang(manual = false) {
  const sid = syncIdBersih();
  if (!sid || !isCloudConfigured()) {
    if (manual) showToast('Backup butuh Kode Jurnal & koneksi Cloud.', 'error');
    return false;
  }
  const today = getTodayYMD();
  try {
    const snapshot = {
      ...state,
      backupMeta: { at: Date.now(), ver: APP_VERSION, tipe: 'harian' }
    };
    // v2.9.11: hasil save kini DIVERIFIKASI + payload besar otomatis terkompresi (via cloudWorkerCall)
    const hasilBackup = await cloudWorkerCall({
      action: 'save',
      syncId: 'BACKUP_' + sid + '_' + ymdPadat(today),
      kodeLembaga: (state.kodeLembaga || '').toUpperCase(),
      kelas: '', guru: '', sekolah: '',
      allowPeer: false,
      state: snapshot
    });
    if (!hasilBackup.res.ok || !hasilBackup.data || hasilBackup.data.ok === false) {
      throw new Error(pesanErrorWorker(hasilBackup.res, hasilBackup.data, 'menyimpan backup'));
    }
    await JurnalDB.set('backup_terakhir_' + sid, { ymd: today, at: Date.now() });
    if (manual) showToast('💾 Backup harian ke Cloud selesai!', 'online');
    return true;
  } catch (e) {
    if (manual) showToast('Backup gagal: ' + (e.message || 'koneksi'), 'error');
    return false;
  }
}

// Dipanggil saat aplikasi dibuka & setelah tiap sinkron: hanya jalan 1× per hari
async function jalankanBackupOtomatis() {
  const sid = syncIdBersih();
  if (!sid || !isCloudConfigured()) return;
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) return;
  try {
    const st = (await JurnalDB.get('backup_terakhir_' + sid)) || { ymd: '' };
    if (st.ymd !== getTodayYMD()) {
      const sukses = await backupHarianSekarang(false);
      if (sukses) showToast('💾 Backup otomatis harian ke Cloud selesai.', 'online');
    }
  } catch (e) { /* diam */ }
}

// ==========================================
// 7. FITUR 12 — LINK LAPORAN UNTUK WALI MURID (halaman wali.html baca-saja)
// ==========================================
function bangunUrlWali(syncId, muridId) {
  const dasar = (location.origin + location.pathname).replace(/[^/]*$/, '');
  return dasar + 'wali.html#w=' + encodeURIComponent(String(syncId || '').toUpperCase()) + '&m=' + encodeURIComponent(muridId);
}

function bukaLinkWaliMurid(stId, clsState = null, subJudul = '') {
  const cls = clsState || state;
  const st = (cls.students || []).find(x => x.id === stId);
  if (!st) { showToast('Murid tidak ditemukan.'); return; }
  if (!cls.syncId) { showToast('Kelas ini belum punya Kode Jurnal Cloud.'); return; }

  const url = bangunUrlWali(cls.syncId, st.id);
  const teksWA = `Assalamu'alaikum. Berikut laporan hafalan Al-Qur'an ananda ${st.name} (bisa dibuka kapan saja, read-only): ${url}`;

  showModal(`🔗 Link Laporan Wali — ${escapeHTML(st.name)}`, `
    ${subJudul ? `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">${escapeHTML(subJudul)}</div>` : ''}
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Halaman laporan baca-saja untuk wali murid</b>
      <div style="font-size:10.5px; color:var(--ink); margin-top:3px;">
        Data diambil langsung dari Cloudflare (Kode Jurnal ${escapeHTML(String(cls.syncId).toUpperCase())}) setiap halaman dibuka,
        jadi wali selalu melihat capaian terbaru tanpa perlu login.
      </div>
    </div>
    <div class="card">
      <label style="font-size:11px; font-weight:800; color:var(--green); display:block; margin-bottom:4px;">Bagikan tautan ini:</label>
      <input type="text" class="form-control selectable-text" id="inpLinkWali" readonly value="${escapeHTML(url)}"
        style="font-size:10.5px; margin-bottom:8px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-small" style="padding:6px 10px;" onclick="salinTeksWali()">📋 Salin Link</button>
        <button type="button" class="btn-small alt" style="padding:6px 10px;" onclick="window.open(document.getElementById('inpLinkWali').value, '_blank')">👁️ Pratinjau</button>
        <button type="button" class="btn-small success" style="padding:6px 10px; background:#dcfce7; color:#166534;"
          onclick="window.open('https://wa.me/?text=' + encodeURIComponent(document.getElementById('waTeks').value), '_blank')">💬 Kirim via WhatsApp</button>
      </div>
      <textarea id="waTeks" class="hidden">${escapeHTML(teksWA)}</textarea>
    </div>
    <p style="font-size:10px; color:#b45309; background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:7px 9px; margin:8px 0 0 0;">
      ⚠️ Perhatian: siapa pun yang memegang tautan ini dapat melihat laporan murid tersebut. Bagikan hanya kepada wali murid ybs.
    </p>
  `);
}

function salinTeksWali() {
  const inp = document.getElementById('inpLinkWali');
  if (!inp) return;
  const teks = inp.value;
  const selesai = () => showToast('📋 Link laporan wali tersalin!', 'online');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(teks).then(selesai).catch(() => salinFallback(teks, selesai));
  } else {
    salinFallback(teks, selesai);
  }
}

function salinFallback(teks, selesai) {
  const ta = document.createElement('textarea');
  ta.value = teks;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); selesai(); } catch (e) { showToast('Gagal menyalin — salin manual.', 'error'); }
  ta.remove();
}

// ==========================================
// 8. JEMBATAN UNTUK HASIL PENCARIAN MURID DI DASBOR PIMPINAN
// (index murid tersimpan di window._pimCariCache oleh renderHasilCariMuridPimpinan)
// ==========================================
function pimPetaJuz(i) {
  const e = (window._pimCariCache || [])[i];
  if (e) bukaPetaJuzMuridDari(e.item.cls, e.sd.st.id, 'Kelas ' + (e.item.infoKelas.shortLabel || '') + ' • ' + (e.item.cls.guru || ''));
}

function pimGrafik(i) {
  const e = (window._pimCariCache || [])[i];
  if (e) bukaGrafikMuridDari(e.item.cls, e.sd.st.id, 'Kelas ' + (e.item.infoKelas.shortLabel || '') + ' • ' + (e.item.cls.guru || ''));
}

function pimWali(i) {
  const e = (window._pimCariCache || [])[i];
  if (e) bukaLinkWaliMurid(e.sd.st.id, e.item.cls, 'Kelas ' + (e.item.infoKelas.shortLabel || ''));
}
