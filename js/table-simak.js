// ==========================================
// KALKULASI KOLOM, PROGRESS, RIWAYAT & UNDO
// ==========================================
function getAllCols() {
  const cols = [];
  (state.surahs || []).forEach(s => {
    (s.ranges || []).forEach((rangeStr, rIdx) => {
      cols.push({
        surahId: s.id,
        surahName: s.name,
        rIdx,
        rangeStr
      });
    });
  });
  return cols;
}

function ensureDayHistory(ymd) {
  if (!state.history) state.history = {};
  if (!state.history[ymd]) {
    // Warisi capaian terakhir yang ada sebelumnya agar guru tidak mengulang dari nol
    const prevDates = Object.keys(state.history)
      .filter(d => d < ymd && apakahTanggalTerisi(d))
      .sort();
    if (prevDates.length > 0) {
      const lastD = prevDates[prevDates.length - 1];
      const prevRec = state.history[lastD];
      state.history[ymd] = {
        marks: Object.fromEntries(Object.entries(prevRec.marks || {}).filter(([, v]) => v !== '' && v !== undefined && v !== null)),
        attendance: {},
        aspek: {},
        touched: false
      };
    } else {
      const archPrev = []; if (state.carryOverSemester && state.carryOverSemester.marksByDate) { Object.keys(state.carryOverSemester.marksByDate).forEach(d => { const td = String(d || '').trim(); if (td && td < ymd) archPrev.push(td); }); } if (Array.isArray(state.arsipSemester)) { state.arsipSemester.forEach(arc => { if (arc && arc.history) Object.keys(arc.history).forEach(d => { const td = String(d || '').trim(); if (td && td < ymd) archPrev.push(td); }); }); } const baseMarks = (archPrev.length > 0 && typeof getAllMarksMerged === 'function') ? Object.fromEntries(Object.entries(getAllMarksMerged(state, archPrev.sort()[archPrev.length - 1]) || {}).filter(([, v]) => v !== '' && v !== undefined && v !== null)) : {}; state.history[ymd] = { marks: baseMarks, attendance: {}, aspek: {}, touched: false };
    }
  }
  if (!state.history[ymd].marks) state.history[ymd].marks = {};
  if (!state.history[ymd].attendance) state.history[ymd].attendance = {};
  if (!state.history[ymd].aspek) state.history[ymd].aspek = {};
  return state.history[ymd];
}

// ==========================================
// HELPER GABUNGAN LINTAS SEMESTER (state.history + arsipSemester[*].history)
// ==========================================
function normSurahNameSafe(nama) {
  let s = String(nama || '').trim().toLowerCase();
  s = s.replace(/^(qs\.?|surah|surat)\s+/i, '');
  s = s.replace(/[^a-z0-9]/g, '');
  if (s === 'asysyam') s = 'asysyams';
  return s;
}

function isValidAttValue(v) {
  const c = String(v || '').trim().toUpperCase();
  return c === 'H' || c === 'S' || c === 'I' || c === 'A' || c === 'D';
}

function getAllHistoryObjects(cls) {
  const src = cls || (typeof state !== 'undefined' ? state : null);
  const out = [];
  if (!src || typeof src !== 'object') return out;
  if (src.history && typeof src.history === 'object') out.push(src.history);
  if (Array.isArray(src.arsipSemester)) {
    src.arsipSemester.forEach(arc => {
      if (arc && arc.history && typeof arc.history === 'object') out.push(arc.history);
    });
  }
  return out;
}

function getAllDatesMerged(cls) {
  const set = new Set();
  getAllHistoryObjects(cls).forEach(h => {
    Object.keys(h).forEach(d => {
      if (d) set.add(d);
    });
  });
  return Array.from(set).sort();
}

function getAllMarksMerged(cls, maxDate) {
  const src = cls || (typeof state !== 'undefined' ? state : null);
  const cutoff = (typeof maxDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(maxDate.trim()))
    ? maxDate.trim()
    : null;
  const out = {};
  if (!src || typeof src !== 'object') return out;

  const isYmd = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.trim());
  const withinCutoff = (d) => !cutoff || (isYmd(d) && d.trim() <= cutoff);

  const dateSet = new Set();
  const collectDates = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(ymd => {
      const td = String(ymd || '').trim(); if (td && withinCutoff(td)) dateSet.add(td);
    });
  };

  if (src.carryOverSemester && src.carryOverSemester.marksByDate) {
    collectDates(src.carryOverSemester.marksByDate);
  }
  const arsipList = Array.isArray(src.arsipSemester) ? src.arsipSemester : [];
  arsipList.forEach(arc => {
    if (arc && arc.history && typeof arc.history === 'object') collectDates(arc.history);
  });
  if (src.history && typeof src.history === 'object') {
    collectDates(src.history);
  }

  const terapkan = (marksObj, ymd) => {
    if (!marksObj || typeof marksObj !== 'object') return;
    Object.keys(marksObj).forEach(k => {
      const v = marksObj[k];
      if (v === '') {
        if (cutoff && ymd === cutoff) delete out[k];
      } else if (v) {
        out[k] = v;
      }
    });
  };

  // Terapkan berurutan kronologis (lama -> baru) hanya sampai maxDate (ymd <= cutoff)
  // Urutan sumber pada tanggal yang sama: carryOver -> arsipSemester -> state.history
  Array.from(dateSet).sort().forEach(ymd => {
    if (src.carryOverSemester && src.carryOverSemester.marksByDate && src.carryOverSemester.marksByDate[ymd]) {
      terapkan(src.carryOverSemester.marksByDate[ymd], ymd);
    }
    arsipList.forEach(arc => {
      const rec = arc && arc.history && arc.history[ymd];
      if (rec && rec.marks) terapkan(rec.marks, ymd);
    });
    const activeRec = src.history && src.history[ymd];
    if (activeRec && activeRec.marks) terapkan(activeRec.marks, ymd);
  });

  return out;
}

function clearMarkKeyAllHistories(cls, key) {
  const src = cls || (typeof state !== 'undefined' ? state : null);
  if (!src || !key) return;
  getAllHistoryObjects(src).forEach(h => {
    Object.keys(h).forEach(ymd => {
      if (h[ymd] && h[ymd].marks && h[ymd].marks[key] !== undefined) {
        delete h[ymd].marks[key];
      }
    });
  });
  if (src.carryOverSemester && src.carryOverSemester.marksByDate) {
    Object.keys(src.carryOverSemester.marksByDate).forEach(ymd => {
      const m = src.carryOverSemester.marksByDate[ymd];
      if (m && m[key] !== undefined) delete m[key];
    });
  }
}

window.normSurahNameSafe = normSurahNameSafe;
window.isValidAttValue = isValidAttValue;
window.getAllHistoryObjects = getAllHistoryObjects;
window.getAllDatesMerged = getAllDatesMerged;
window.getAllMarksMerged = getAllMarksMerged;
window.clearMarkKeyAllHistories = clearMarkKeyAllHistories;

function apakahTanggalTerisi(ymd) {
  const hists = getAllHistoryObjects(typeof state !== 'undefined' ? state : null);
  for (let i = 0; i < hists.length; i++) {
    const rec = hists[i] && hists[i][ymd];
    if (!rec || typeof rec !== 'object') continue;
    if (rec.touched === true) return true;
    if (rec.marks && Object.keys(rec.marks).some(k => !!rec.marks[k])) return true;
    if (rec.attendance && Object.keys(rec.attendance).some(k => isValidAttValue(rec.attendance[k]))) return true;
  }
  return false;
}

function hitungTuntasCount(stId, marks) {
  let done = 0;
  (state.surahs || []).forEach(s => {
    (s.ranges || []).forEach((_, rIdx) => {
      const val = marks[`${stId}_${s.id}_${rIdx}`];
      if (val === 'good' || val === 'mid') done++;
    });
  });
  return done;
}

function hitungPersen(stId, marks, totalCols) {
  if (!totalCols || totalCols <= 0) return 0;
  const done = hitungTuntasCount(stId, marks);
  return Math.round((done / totalCols) * 100);
}

const UNDO_POS_KEY = 'jhp_undo_redo_pos';
let _undoRedoInitDone = false;

function _labelNilaiSingkat(v) {
  if (v === 'good') return '✓';
  if (v === 'mid') return 'B';
  if (v === 'bad') return '-b';
  if (v === 'note') return 'X';
  return 'kosong';
}

let _undoAnimBusy = false;
let _undoBannerTimer = null;

function snapshotHari(date, meta = null) {
  const m = meta || {};
  const targetDate = (m.date && /^\d{4}-\d{2}-\d{2}$/.test(String(m.date))) ? String(m.date) : date;
  const rec = ensureDayHistory(targetDate);
  const kalBefore = Array.isArray(m.kalenderBefore)
    ? JSON.parse(JSON.stringify(m.kalenderBefore))
    : ((state && state.kalenderKelas && Array.isArray(state.kalenderKelas.libur))
        ? JSON.parse(JSON.stringify(state.kalenderKelas.libur))
        : []);
  return {
    kind: m.kind || (m.cell ? 'cell' : 'generic'),
    date: targetDate,
    history: state.history,
    marks: { ...(rec.marks || {}) },
    attendance: { ...(rec.attendance || {}) },
    attendanceNotes: { ...(rec.attendanceNotes || {}) },
    kalenderLibur: kalBefore,
    label: m.label ? String(m.label) : '',
    cell: m.cell || null,
    stId: m.stId !== undefined ? m.stId : (m.cell ? m.cell.stId : null),
    simakIdx: typeof m.simakIdx === 'number' ? m.simakIdx : null
  };
}

function pushUndoSnapshot(meta = null) {
  if (isPeerReadOnlyMode) return;
  undoStack.push(snapshotHari(currentDate, meta));
  if (undoStack.length > 30) undoStack.shift();
  if (Array.isArray(redoStack)) redoStack.length = 0;
  updateUndoFab();
}

function _pulihkanPosisiFabUndoRedo(fab) {
  if (!fab) return;
  try {
    const raw = localStorage.getItem(UNDO_POS_KEY);
    if (!raw) return;
    const pos = JSON.parse(raw);
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
      const w = fab.offsetWidth || 132;
      const h = fab.offsetHeight || 46;
      const x = Math.max(8, Math.min(window.innerWidth - w - 8, pos.x));
      const y = Math.max(54, Math.min(window.innerHeight - h - 62, pos.y));
      fab.style.left = x + 'px';
      fab.style.top = y + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
    }
  } catch (e) {}
}

function initDraggableUndoRedo() {
  const fab = document.getElementById('fabUndoRedo');
  if (!fab || _undoRedoInitDone) return;
  _undoRedoInitDone = true;

  const undoBtn = document.getElementById('fabUndoBtn');
  const redoBtn = document.getElementById('fabRedoBtn');
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0, origLeft = 0, origTop = 0;

  if (undoBtn) {
    undoBtn.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); return; }
      undoLastAction();
    });
  }
  if (redoBtn) {
    redoBtn.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); return; }
      redoLastAction();
    });
  }

  const startDrag = (cx, cy) => {
    const rect = fab.getBoundingClientRect();
    dragging = true;
    moved = false;
    startX = cx;
    startY = cy;
    origLeft = rect.left;
    origTop = rect.top;
  };

  const moveDrag = (cx, cy, evt) => {
    if (!dragging) return;
    const dx = cx - startX;
    const dy = cy - startY;
    if (!moved && Math.hypot(dx, dy) < 7) return;
    moved = true;
    fab.classList.add('is-dragging');
    if (evt && evt.cancelable) evt.preventDefault();
    const w = fab.offsetWidth || 132;
    const h = fab.offsetHeight || 46;
    const nx = Math.max(8, Math.min(window.innerWidth - w - 8, origLeft + dx));
    const ny = Math.max(54, Math.min(window.innerHeight - h - 62, origTop + dy));
    fab.style.left = nx + 'px';
    fab.style.top = ny + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  };

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    fab.classList.remove('is-dragging');
    if (moved) {
      const rect = fab.getBoundingClientRect();
      try {
        localStorage.setItem(UNDO_POS_KEY, JSON.stringify({ x: Math.round(rect.left), y: Math.round(rect.top) }));
      } catch (e) {}
      setTimeout(() => { moved = false; }, 120);
    }
  };

  fab.addEventListener('pointerdown', (e) => {
    startDrag(e.clientX, e.clientY);
  });
  window.addEventListener('pointermove', (e) => moveDrag(e.clientX, e.clientY, e), { passive: false });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', () => _pulihkanPosisiFabUndoRedo(fab));

  _pulihkanPosisiFabUndoRedo(fab);
}

function _tampilBannerUndoStage(teks, selesai = false) {
  let el = document.getElementById('undoStageBanner');
  if (!el) {
    el = document.createElement('div');
    el.id = 'undoStageBanner';
    el.className = 'undo-stage-banner';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  if (_undoBannerTimer) clearTimeout(_undoBannerTimer);
  el.textContent = teks;
  el.classList.toggle('is-done', !!selesai);
  el.classList.add('show');
  if (selesai) {
    _undoBannerTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 2000);
  }
}

function _isAnimasiHematAktif() {
  try {
    return document.body.classList.contains('v292-hemat-animasi') ||
      !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {
    return false;
  }
}

function _sorotElemenUndo(el, cls = 'undo-target-pulse') {
  if (!el) return;
  try {
    el.scrollIntoView({ behavior: _isAnimasiHematAktif() ? 'auto' : 'smooth', block: 'center', inline: 'center' });
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 1400);
  } catch (e) {}
}

function _sorotSelUndoRedo(cellInfo) {
  if (!cellInfo || cellInfo.stId === undefined || !cellInfo.surahId) return;
  try {
    const safeSurah = String(cellInfo.surahId).replace(/"/g, '\\"');
    const sel = `td.cell[data-stid="${cellInfo.stId}"][data-surah-id="${safeSurah}"][data-ridx="${cellInfo.rIdx}"]`;
    const td = document.querySelector(sel);
    if (td) _sorotElemenUndo(td, 'cell-undo-flash');
  } catch (e) {}
}

function _bukaLokasiUndo(snap) {
  currentDate = snap.date;
  const kind = snap.kind || (snap.cell ? 'cell' : 'generic');
  if (kind === 'kalender' && typeof bukaKalenderRekap === 'function') {
    const p = String(snap.date || '').split('-');
    if (p.length === 3) bukaKalenderRekap(parseInt(p[0], 10), parseInt(p[1], 10) - 1);
    else bukaKalenderRekap();
    const calCell = document.querySelector(`.cal-cell[data-cal-ymd="${snap.date}"]`);
    if (calCell) _sorotElemenUndo(calCell, 'cal-undo-flash');
    return;
  }
  if (kind === 'absensi' && typeof bukaAbsensiHarian === 'function') {
    perbaruiHeaderUI();
    renderTabel();
    bukaAbsensiHarian();
    if (snap.stId !== null && snap.stId !== undefined) {
      const card = document.querySelector(`.abs-card[data-abs-card="${snap.stId}"]`);
      if (card) _sorotElemenUndo(card, 'undo-target-pulse');
    }
    return;
  }
  if (kind === 'simak' && typeof bukaModeSimak === 'function') {
    perbaruiHeaderUI();
    renderTabel();
    const idx = typeof snap.simakIdx === 'number' ? snap.simakIdx : Math.max(0, (state.students || []).findIndex(s => s.id === snap.stId));
    bukaModeSimak(idx >= 0 ? idx : 0);
    if (snap.cell) {
      const box = document.querySelector(`.simak-card, #modalBody .card`);
      if (box) _sorotElemenUndo(box, 'undo-target-pulse');
    }
    return;
  }
  // Default: Tabel penilaian (cell / massal / generic)
  if (typeof tutupModal === 'function') tutupModal();
  perbaruiHeaderUI();
  renderTabel();
  if (snap.cell) _sorotSelUndoRedo(snap.cell);
}

function updateUndoFab() {
  initDraggableUndoRedo();
  const fab = document.getElementById('fabUndoRedo');
  if (!fab) return;
  const rStack = Array.isArray(redoStack) ? redoStack : [];
  const undoBtn = document.getElementById('fabUndoBtn');
  const redoBtn = document.getElementById('fabRedoBtn');
  const undoCnt = document.getElementById('undoCount');
  const redoCnt = document.getElementById('redoCount');

  if (isPeerReadOnlyMode) {
    fab.classList.add('hidden-fab');
    return;
  }
  const kosong = undoStack.length === 0 && rStack.length === 0;
  fab.classList.remove('hidden-fab');
  fab.classList.toggle('is-empty', kosong);
  if (undoCnt) undoCnt.textContent = undoStack.length;
  if (redoCnt) redoCnt.textContent = rStack.length;
  if (undoBtn) undoBtn.disabled = undoStack.length === 0;
  if (redoBtn) redoBtn.disabled = rStack.length === 0;
  _pulihkanPosisiFabUndoRedo(fab);
}

function _tungguMs(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function _jalankanUndoRedoBeranimasi(isRedo, snap) {
  const arahIco = isRedo ? '↪️' : '↩️';
  const arahKerja = isRedo ? 'Mengulang' : 'Membuka';
  const arahSelesai = isRedo ? 'Diulang' : 'Dibatalkan';
  const desc = snap.label || (snap.kind === 'kalender' ? 'Perubahan Kalender' : 'Perubahan terakhir');
  const jeda = _isAnimasiHematAktif() ? 60 : 420;

  _undoAnimBusy = true;
  try {
    // Tahap 1: Arahkan layar / buka fitur & tanggal tempat perubahan terjadi
    _tampilBannerUndoStage(`${arahIco} ${arahKerja}: ${desc}…`, false);
    _bukaLokasiUndo(snap);
    await _tungguMs(jeda);

    // Tahap 2: Terapkan pengembalian / pengulangan nilai lalu animasikan sorotannya
    currentDate = snap.date;
    if (snap.kind === 'kalender') {
      if (!state.kalenderKelas || typeof state.kalenderKelas !== 'object') state.kalenderKelas = { libur: [] };
      state.kalenderKelas.libur = Array.isArray(snap.kalenderLibur) ? JSON.parse(JSON.stringify(snap.kalenderLibur)) : [];
      perbaruiHeaderUI();
      renderTabel();
    } else {
      const rec = ensureDayHistory(currentDate);
      rec.marks = { ...(snap.marks || {}) };
      rec.attendance = { ...(snap.attendance || {}) };
      rec.attendanceNotes = { ...(snap.attendanceNotes || {}) };
      rec.touched = true;
      perbaruiHeaderUI();
      renderTabel();
    }
    updateUndoFab();
    await saveState(false);

    // Segarkan tampilan fitur aktif dan beri animasi sorot tegas
    _bukaLokasiUndo(snap);
    _tampilBannerUndoStage(`✅ ${arahSelesai}: ${desc}`, true);
    showToast(`${arahIco} ${arahSelesai}: ${desc}`);
  } finally {
    _undoAnimBusy = false;
  }
}

async function undoLastAction() {
  if (isPeerReadOnlyMode || _undoAnimBusy) return;
  if (undoStack.length === 0) {
    showToast('Belum ada aksi yang bisa diurungkan.');
    return;
  }
  const snap = undoStack.pop();
  if (snap.history !== state.history) {
    undoStack.length = 0;
    if (Array.isArray(redoStack)) redoStack.length = 0;
    updateUndoFab();
    return showToast('Riwayat jurnal sudah berubah.');
  }
  // Simpan kondisi sekarang ke redoStack agar bisa diulang kembali
  if (Array.isArray(redoStack)) {
    redoStack.push(snapshotHari(snap.date, {
      kind: snap.kind,
      date: snap.date,
      label: snap.label,
      cell: snap.cell,
      stId: snap.stId,
      simakIdx: snap.simakIdx
    }));
    if (redoStack.length > 30) redoStack.shift();
  }
  updateUndoFab();
  await _jalankanUndoRedoBeranimasi(false, snap);
}

async function redoLastAction() {
  if (isPeerReadOnlyMode || _undoAnimBusy) return;
  if (!Array.isArray(redoStack) || redoStack.length === 0) {
    showToast('Belum ada aksi yang bisa diulang.');
    return;
  }
  const snap = redoStack.pop();
  if (snap.history !== state.history) {
    redoStack.length = 0;
    updateUndoFab();
    return showToast('Riwayat jurnal sudah berubah.');
  }
  undoStack.push(snapshotHari(snap.date, {
    kind: snap.kind,
    date: snap.date,
    label: snap.label,
    cell: snap.cell,
    stId: snap.stId,
    simakIdx: snap.simakIdx
  }));
  if (undoStack.length > 30) undoStack.shift();
  updateUndoFab();
  await _jalankanUndoRedoBeranimasi(true, snap);
}

window.initDraggableUndoRedo = initDraggableUndoRedo;
window.undoLastAction = undoLastAction;
window.redoLastAction = redoLastAction;

// ==========================================
// RENDER TABEL PENILAIAN UTAMA & GESTUR SENTUH
// ==========================================
const MARK_CYCLE = ['', 'good', 'mid', 'bad'];
const MARK_SYMBOL = { '': '', good: '✓', mid: 'B', bad: '-b', note: '' };

// v3.0.2: statistik kehadiran semester (H/S/I/A/D) per murid.
// Memakai mesin v295 (hari libur dikecualikan) bila tersedia; jika tidak, hitung manual.
function hitungKehadiranSemesterMurid(stId) {
  const att = { H: 0, S: 0, I: 0, A: 0, D: 0 };
  try {
    if (window.V295Semester && typeof window.V295Semester.hitungKehadiranBersih === 'function') {
      const res = window.V295Semester.hitungKehadiranBersih(state, stId);
      if (res) return { H: res.H || 0, S: res.S || 0, I: res.I || 0, A: res.A || 0, D: res.D || 0 };
    }
  } catch (e) { /* fallback manual di bawah */ }
  Object.keys((state && state.history) || {}).forEach(ymd => {
    const c = ((state.history[ymd] || {}).attendance || {})[stId];
    if (c && att[c] !== undefined) att[c]++;
  });
  return att;
}

function renderTabel() {
  const table = document.getElementById('dataTable');
  if (!table) return;

  // v2.9.6: 3-mode pemilih semester (🟢 Sem Aktif / 📦 Arsip Sem / 📚 Semua).
  // Bila mode arsip/gabungan aktif, tabel read-only dirender oleh modul v295.
  try {
    if (window.V295Semester && typeof window.V295Semester.hookRenderTabel === 'function' &&
        window.V295Semester.hookRenderTabel(table)) return;
  } catch (e) { /* fallback ke tabel semester aktif */ }

  const dayRec = ensureDayHistory(currentDate);
  const marks = getAllMarksMerged(state, currentDate);
  const attMap = dayRec.attendance || {};
  const cols = getAllCols();
  const totalCols = cols.length;

  const searchQ = (document.getElementById('inpQuickSearch')?.value || '').trim().toLowerCase();
  const sortMode = document.getElementById('selQuickSort')?.value || 'default';

  let list = (state.students || []).map((st, origIdx) => ({
    st,
    origIdx,
    pct: hitungPersen(st.id, marks, totalCols),
    done: hitungTuntasCount(st.id, marks)
  }));

  if (searchQ) {
    list = list.filter(item =>
      item.st.name.toLowerCase().includes(searchQ) ||
      (item.st.nickname && item.st.nickname.toLowerCase().includes(searchQ))
    );
  }

  if (sortMode === 'pct_desc') {
    list.sort((a, b) => b.pct - a.pct || a.origIdx - b.origIdx);
  } else if (sortMode === 'pct_asc') {
    list.sort((a, b) => a.pct - b.pct || a.origIdx - b.origIdx);
  } else if (sortMode === 'name_asc') {
    list.sort((a, b) => a.st.name.localeCompare(b.st.name));
  }

  // Bangun Header 2 Baris (Baris 1: Nama Surah, Baris 2: Rentang Ayat)
  let theadHTML = '<thead><tr>';
  theadHTML += '<th class="num-head" rowspan="2">No</th>';
  theadHTML += '<th class="name-head" rowspan="2">Nama Murid</th>';

  (state.surahs || []).forEach((s, si) => {
    const span = (s.ranges || []).length || 1;
    // v2.9.6: sekat vertikal tipis antar-surah (surah-div) di header
    theadHTML += `<th class="surah${si > 0 ? ' surah-div' : ''}" colspan="${span}">${escapeHTML(s.name)}</th>`;
  });

  theadHTML += '<th class="mark-head" rowspan="2">Capaian</th>';
  theadHTML += '</tr><tr>';

  (state.surahs || []).forEach((s, si) => {
    (s.ranges || []).forEach((r, rIdx) => {
      theadHTML += `<th class="cell-head${rIdx === 0 && si > 0 ? ' surah-div' : ''}" data-surah-id="${escapeHTML(s.id)}" data-surah-name="${escapeHTML(s.name)}" data-ridx="${rIdx}" data-range="${escapeHTML(r)}">${escapeHTML(r)}</th>`;
    });
  });
  theadHTML += '</tr></thead>';

  // Bangun Body Baris Murid
  let tbodyHTML = '<tbody>';
  if (list.length === 0) {
    tbodyHTML += `<tr><td colspan="${totalCols + 3}" style="padding:24px; color:var(--muted); font-size:13px;">Tidak ada nama murid yang cocok.</td></tr>`;
  } else {
    list.forEach((item, displayIdx) => {
      const st = item.st;
      const isMumtaz = (totalCols > 0 && item.done === totalCols);
      const isSilver = (!isMumtaz && item.pct >= 75);
      const att = attMap[st.id] || 'H';
      const attSem = hitungKehadiranSemesterMurid(st.id);
      const stPhoto = getStudentPhotoSrc(st);
      const displayName = st.nickname ? st.nickname : st.name;
      const crownIcon = isMumtaz ? '👑 ' : isSilver ? '🥈 ' : '';

      const avatarHTML = StudioArt.mini(st,stPhoto,totalCols?Math.floor(item.done*100/totalCols):0) ||
        (stPhoto ? `<img src="${escapeHTML(stPhoto)}" class="student-avatar-sm" alt="" loading="lazy" decoding="async">` : '');

      tbodyHTML += `<tr class="${isMumtaz ? 'mumtaz-row' : ''}">`;
      tbodyHTML += `<td class="num-cell">${displayIdx + 1}</td>`;
      tbodyHTML += `
        <td class="name-cell" data-stid="${st.id}">
          <div class="student-name nama-tampil">
            ${avatarHTML}
            <span style="overflow:hidden; text-overflow:ellipsis;">${crownIcon}${escapeHTML(displayName)}</span>
          </div>
          <span class="nama-ekspor hidden">${isMumtaz ? '👑 ' : ''}${escapeHTML(st.name)}</span>
          <div class="subtext subtext-stats" title="Tuntas & kehadiran semester">
            <span class="stt-seg stt-done">${item.done}/${totalCols}</span>
            <span class="stt-sep">•</span>
            <span class="stt-seg stt-h">H${attSem.H}</span>
            <span class="stt-sep">•</span>
            <span class="stt-seg stt-s">S${attSem.S}</span>
            <span class="stt-sep">•</span>
            <span class="stt-seg stt-i">I${attSem.I}</span>
            <span class="stt-sep">•</span>
            <span class="stt-seg stt-a">A${attSem.A}</span>${attSem.D > 0 ? `<span class="stt-sep">•</span><span class="stt-seg stt-d">D${attSem.D}</span>` : ''}
          </div>
        </td>
      `;

      cols.forEach(c => {
        const key = `${st.id}_${c.surahId}_${c.rIdx}`;
        const val = marks[key] || '';
        const sym = MARK_SYMBOL[val] || '';
        // v2.9.6: sekat vertikal tipis antar-surah pada sel baris murid
        const surahIdx = (state.surahs || []).findIndex(s => String(s.id) === String(c.surahId));
        const kelasDiv = (c.rIdx === 0 && surahIdx > 0) ? ' surah-div' : '';
        tbodyHTML += `
          <td class="cell${kelasDiv} ${val}" data-stid="${st.id}" data-surah-id="${escapeHTML(c.surahId)}" data-surah-name="${escapeHTML(c.surahName)}" data-ridx="${c.rIdx}" data-range="${escapeHTML(c.rangeStr)}">
            <span class="mark">${sym}</span>
          </td>
        `;
      });

      tbodyHTML += `
        <td class="pct-cell${item.pct >= 100 ? ' pct-full' : ''}" title="Capaian: ${item.pct}%">
          <div class="pct-bar" style="width:${item.pct}%;"></div>
          <b class="pct-text" style="color:${isMumtaz ? '#b45309' : 'var(--ink)'};">${item.pct}%</b>
        </td>
      `;
      tbodyHTML += '</tr>';
    });
  }
  tbodyHTML += '</tbody>';

  table.innerHTML = theadHTML + tbodyHTML;
  pasangInteraksiTabel();
}

function pasangInteraksiTabel() {
  const table = document.getElementById('dataTable');
  if (!table) return;

  // 1. Ketuk Nama Murid -> Buka Profil Lengkap Murid
  table.querySelectorAll('td.name-cell').forEach(td => {
    td.addEventListener('click', () => {
      const stId = Number(td.getAttribute('data-stid'));
      bukaProfilLengkapMurid(stId);
    });
  });

  // 2. Kepala Kolom Ayat: Ketuk Singkat = Nilai Massal | Tekan Tahan 0.5 dtk = Buka Mushaf Tajwid
  table.querySelectorAll('th.cell-head').forEach(th => {
    let pressTimer = null;
    let moved = false;
    let longFired = false;
    let lastTouchEnd = 0;
    let sx = 0, sy = 0;

    const surahId = th.getAttribute('data-surah-id');
    const surahName = th.getAttribute('data-surah-name');
    const rIdx = Number(th.getAttribute('data-ridx'));
    const rangeStr = th.getAttribute('data-range');

    const startPress = (cx, cy) => {
      moved = false;
      longFired = false;
      sx = cx; sy = cy;
      th.classList.add('pressing');
      pressTimer = setTimeout(() => {
        if (!moved) {
          longFired = true;
          th.classList.remove('pressing');
          if (navigator.vibrate) navigator.vibrate(25);
          bukaMushafModal(surahName, rangeStr, null, surahId, rIdx);
        }
      }, 480);
    };

    const cancelPress = () => {
      clearTimeout(pressTimer);
      th.classList.remove('pressing');
    };

    th.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      startPress(t.clientX, t.clientY);
    }, { passive: true });

    th.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) {
        moved = true;
        cancelPress();
      }
    }, { passive: true });

    th.addEventListener('touchend', (e) => {
      cancelPress();
      lastTouchEnd = Date.now();
      if (!moved && !longFired) {
        if (e.cancelable) e.preventDefault();
        bukaNilaiMassalKolom(surahId, rIdx);
      }
    });

    th.addEventListener('click', () => {
      if (Date.now() - lastTouchEnd < 400) return;
      if (!longFired) bukaNilaiMassalKolom(surahId, rIdx);
    });
  });

  // 3. Sel Nilai: Ketuk Singkat = Ganti Status Nilai | Tekan Tahan 0.5 dtk = Buka Mushaf Tajwid Murid
  table.querySelectorAll('td.cell').forEach(td => {
    let pressTimer = null;
    let moved = false;
    let longFired = false;
    let lastTouchEnd = 0;
    let sx = 0, sy = 0;

    const stId = Number(td.getAttribute('data-stid'));
    const surahId = td.getAttribute('data-surah-id');
    const surahName = td.getAttribute('data-surah-name');
    const rIdx = Number(td.getAttribute('data-ridx'));
    const rangeStr = td.getAttribute('data-range');

    const startPress = (cx, cy) => {
      moved = false;
      longFired = false;
      sx = cx; sy = cy;
      td.classList.add('pressing');
      pressTimer = setTimeout(() => {
        if (!moved) {
          longFired = true;
          td.classList.remove('pressing');
          if (navigator.vibrate) navigator.vibrate(25);
          bukaMushafModal(surahName, rangeStr, stId, surahId, rIdx);
        }
      }, 480);
    };

    const cancelPress = () => {
      clearTimeout(pressTimer);
      td.classList.remove('pressing');
    };

    td.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      startPress(t.clientX, t.clientY);
    }, { passive: true });

    td.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) {
        moved = true;
        cancelPress();
      }
    }, { passive: true });

    td.addEventListener('touchend', (e) => {
      cancelPress();
      lastTouchEnd = Date.now();
      if (!moved && !longFired) {
        if (e.cancelable) e.preventDefault();
        onCellTap(e.changedTouches[0], td, stId, surahId, rIdx);
      }
    });

    td.addEventListener('click', (e) => {
      if (Date.now() - lastTouchEnd < 400) return;
      if (!longFired) onCellTap(e, td, stId, surahId, rIdx);
    });
  });
}

function tambahRipple(tdEl, pointEvt) {
  if (!tdEl) return;
  const rect = tdEl.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const wave = document.createElement('span');
  wave.className = 'ripple-wave';
  wave.style.width = wave.style.height = size + 'px';
  const cx = pointEvt && pointEvt.clientX ? pointEvt.clientX - rect.left : rect.width / 2;
  const cy = pointEvt && pointEvt.clientY ? pointEvt.clientY - rect.top : rect.height / 2;
  wave.style.left = (cx - size / 2) + 'px';
  wave.style.top = (cy - size / 2) + 'px';
  tdEl.appendChild(wave);
  setTimeout(() => wave.remove(), 480);
}

async function onCellTap(pointEvt, tdEl, stId, surahId, rIdx) {
  if (isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau Rekan (Read-Only): Nilai tidak dapat diubah.');
    return;
  }
  if (typeof window.cekHariTanpaPenilaian === 'function') {
    const lock = window.cekHariTanpaPenilaian(currentDate);
    if (lock && lock.blocked) {
      showToast('🔒 ' + (lock.reason || 'Hari libur — penilaian dikunci.'));
      return;
    }
  }

  tambahRipple(tdEl, pointEvt);

  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const mergedBefore = getAllMarksMerged(state, currentDate);
  const oldPct = hitungPersen(stId, mergedBefore, cols.length);

  const key = `${stId}_${surahId}_${rIdx}`;
  const curVal = mergedBefore[key] || '';
  const nextIdx = (MARK_CYCLE.indexOf(curVal) + 1) % MARK_CYCLE.length;
  const nextVal = MARK_CYCLE[nextIdx];

  const stObj = (state.students || []).find(s => s.id === stId);
  const sObj = (state.surahs || []).find(s => s.id === surahId);
  const rngTxt = sObj && sObj.ranges && sObj.ranges[rIdx] ? ` ${sObj.ranges[rIdx]}` : '';
  pushUndoSnapshot({
    kind: 'cell',
    label: `${stObj ? stObj.name : 'Murid'} • ${sObj ? sObj.name : ''}${rngTxt} (${_labelNilaiSingkat(curVal)} → ${_labelNilaiSingkat(nextVal)})`,
    cell: { stId, surahId, rIdx }
  });

  // Simpan hanya pada tanggal aktif tanpa menghapus/mengubah riwayat tanggal lama
  dayRec.marks[key] = nextVal || '';
  dayRec.touched = true;

  const newPct = hitungPersen(stId, getAllMarksMerged(state, currentDate), cols.length);
  renderTabel();
  await saveState(false);

  if (cols.length > 0 && oldPct < 100 && newPct === 100) {
    const st = state.students.find(s => s.id === stId);
    if (typeof triggerConfetti === 'function') triggerConfetti();
    showToast(`👑 MasyaAllah! ${st ? st.name : 'Murid'} tuntas MUMTAZ 100%!`, 'online');
  }
}

// ==========================================
// NILAI MASSAL SATU KOLOM (SEKALIGUS SATU KELAS)
// ==========================================
function bukaNilaiMassalKolom(surahId, rIdx) {
  const s = (state.surahs || []).find(item => item.id === surahId);
  if (!s) return;
  const rangeStr = s.ranges[rIdx] || '';

  showModal(`⚡ Kolom: ${s.name} (${rangeStr})`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:13px; color:var(--th-surah-ink);">📖 Buka Mushaf Al-Qur'an &amp; Tajwid</b>
      <p style="font-size:11px; color:var(--ink); margin:4px 0 8px 0;">
        Tampilkan ayat Utsmani, terjemah Indonesia, audio murottal, dan uji sambung ayat untuk <b>${escapeHTML(s.name)} ayat ${escapeHTML(rangeStr)}</b>:
      </p>
      <button type="button" class="btn" style="margin-bottom:0;"
        data-surah-name="${escapeHTML(s.name)}" data-range="${escapeHTML(rangeStr)}"
        onclick="tutupModal(); bukaMushafModal(this.getAttribute('data-surah-name'), this.getAttribute('data-range'), null, '${escapeHTML(surahId)}', ${rIdx})">📖 Buka Mushaf Tajwid</button>
    </div>

    ${(() => {
      if (isPeerReadOnlyMode) return '';
      const lock = (typeof window.cekHariTanpaPenilaian === 'function') ? window.cekHariTanpaPenilaian(currentDate) : null;
      if (lock && lock.blocked) {
        return `<div class="card" style="background:#fef3c7; border-color:#f59e0b; color:#92400e; font-size:12px;">
          <b>🔒 Penilaian Dikunci</b>
          <p style="margin:4px 0 0; line-height:1.45;">${escapeHTML(lock.reason || 'Hari libur — tidak ada penilaian baru.')}</p>
        </div>`;
      }
      return `
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">⚡ Isi Nilai Massal (Seluruh Murid Hadir)</b>
        <p style="font-size:11px; color:var(--muted); margin:0 0 10px 0;">
          Terapkan nilai yang sama untuk seluruh murid yang berstatus <b>Hadir (H)</b> pada kolom ini:
        </p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
          <button type="button" class="btn success" style="margin:0; font-size:12px;" onclick="terapkanNilaiMassal('${escapeHTML(surahId)}', ${rIdx}, 'good')">✓ Semua Lancar</button>
          <button type="button" class="btn" style="margin:0; font-size:12px;" onclick="terapkanNilaiMassal('${escapeHTML(surahId)}', ${rIdx}, 'mid')">B Semua Baik</button>
          <button type="button" class="btn danger" style="margin:0; font-size:12px;" onclick="terapkanNilaiMassal('${escapeHTML(surahId)}', ${rIdx}, 'bad')">-b Belum Lancar</button>
          <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="hapusNilaiMassal('${escapeHTML(surahId)}', ${rIdx})">🧹 Kosongkan Kolom</button>
        </div>
      </div>`;
    })()}
  `, { center: true });
}

async function terapkanNilaiMassal(surahId, rIdx, val) {
  if (isPeerReadOnlyMode) return;
  if (typeof window.cekHariTanpaPenilaian === 'function') {
    const lock = window.cekHariTanpaPenilaian(currentDate);
    if (lock && lock.blocked) {
      showToast('🔒 ' + (lock.reason || 'Hari libur — penilaian dikunci.'));
      return;
    }
  }
  const sObj = (state.surahs || []).find(s => s.id === surahId);
  const rngTxt = sObj && sObj.ranges && sObj.ranges[rIdx] ? ` ${sObj.ranges[rIdx]}` : '';
  const firstStId = (state.students && state.students[0]) ? state.students[0].id : null;
  pushUndoSnapshot({ kind: 'massal', label: `Massal ${sObj ? sObj.name : 'Kolom'}${rngTxt} → ${_labelNilaiSingkat(val)}`, cell: firstStId !== null ? { stId: firstStId, surahId, rIdx } : null });
  const dayRec = ensureDayHistory(currentDate);
  const attMap = dayRec.attendance || {};

  state.students.forEach(st => {
    const att = attMap[st.id] || 'H';
    if (att === 'H') {
      dayRec.marks[`${st.id}_${surahId}_${rIdx}`] = val;
    }
  });
  dayRec.touched = true;

  tutupModal();
  renderTabel();
  await saveState(false);
  showToast('✅ Nilai massal berhasil diterapkan ke murid yang hadir!');
}

async function hapusNilaiMassal(surahId, rIdx) {
  if (isPeerReadOnlyMode) return;
  if (typeof window.cekHariTanpaPenilaian === 'function') {
    const lock = window.cekHariTanpaPenilaian(currentDate);
    if (lock && lock.blocked) {
      showToast('🔒 ' + (lock.reason || 'Hari libur — penilaian dikunci.'));
      return;
    }
  }
  const sObj = (state.surahs || []).find(s => s.id === surahId);
  const rngTxt = sObj && sObj.ranges && sObj.ranges[rIdx] ? ` ${sObj.ranges[rIdx]}` : '';
  const firstStId = (state.students && state.students[0]) ? state.students[0].id : null;
  pushUndoSnapshot({ kind: 'massal', label: `Kosongkan kolom ${sObj ? sObj.name : ''}${rngTxt}`, cell: firstStId !== null ? { stId: firstStId, surahId, rIdx } : null });
  const dayRec = ensureDayHistory(currentDate);
  state.students.forEach(st => {
    dayRec.marks[`${st.id}_${surahId}_${rIdx}`] = '';
  });
  dayRec.touched = true;

  tutupModal();
  renderTabel();
  await saveState(false);
  showToast('🧹 Kolom penilaian dikosongkan.');
}

// ==========================================
// MODE SIMAK SATU PER SATU (SWIPE KARTU)
// ==========================================
function bukaModeSimak(idx = 0) {
  const totalSt = (state.students || []).length;
  if (totalSt === 0) {
    alert('Belum ada daftar murid di kelas ini.');
    return;
  }
  if (idx < 0) idx = totalSt - 1;
  if (idx >= totalSt) idx = 0;

  const st = state.students[idx];
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const marks = getAllMarksMerged(state, currentDate);
  const att = (dayRec.attendance || {})[st.id] || 'H';
  const pct = hitungPersen(st.id, marks, cols.length);

  const blocksHTML = (state.surahs || []).map(s => {
    const btns = (s.ranges || []).map((r, rIdx) => {
      const val = marks[`${st.id}_${s.id}_${rIdx}`] || '';
      const sym = MARK_SYMBOL[val] || '•';
      return `
        <button type="button" class="simak-btn ${val}" onclick="ketukSimakKotak(${idx}, '${escapeHTML(s.id)}', ${rIdx})">
          <span style="font-size:15px;">${sym}</span>
          <span>${escapeHTML(r)}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="card" style="padding:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <b style="font-size:13px; color:var(--green);">${escapeHTML(s.name)}</b>
          <button type="button" class="btn-small alt" style="padding:3px 8px; font-size:10px;"
            data-surah-name="${escapeHTML(s.name)}" data-range="${escapeHTML(s.ranges[0] || '1-5')}"
            onclick="bukaMushafModal(this.getAttribute('data-surah-name'), this.getAttribute('data-range'), ${st.id}, '${escapeHTML(s.id)}', 0)">📖 Mushaf</button>
        </div>
        <div class="simak-blocks">${btns}</div>
        <div style="margin-top:7px;">
          <button type="button" class="btn-small alt" style="padding:4px 10px; font-size:10.5px;"
            onclick="bukaPenilaianAspek(${st.id}, '${escapeHTML(s.id)}')">🎯 Penilaian 4 Aspek (Tajwid, Makhraj, Kelancaran, Hafalan)</button>
        </div>
      </div>
    `;
  }).join('');

  showModal(`🎙️ Mode Simak (${idx + 1}/${totalSt})`, `
    <div class="simak-nav">
      <button type="button" onclick="bukaModeSimak(${idx - 1})">◀</button>
      <div style="flex:1; text-align:center;">
        <b style="font-size:15px; display:block;">${pct === 100 && cols.length > 0 ? '👑 ' : ''}${escapeHTML(st.name)}</b>
        <small style="font-size:11px; color:var(--green); font-weight:800;">Capaian: ${pct}%</small>
      </div>
      <button type="button" onclick="bukaModeSimak(${idx + 1})">▶</button>
    </div>

    <div class="card" style="padding:9px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:5px;">
        <span style="font-size:11px; font-weight:800;">Kehadiran:</span>
        <div style="display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
          ${['H','S','I','A','D'].map(c => `
            <button type="button" class="btn-small ${att === c ? '' : 'alt'}" style="padding:5px 8px; min-width:34px; min-height:36px;"
              title="${c === 'D' ? 'Dispensasi / Tidak Ikut TM' : c}"
              onclick="setAbsensiSimak(${idx}, '${c}')" ${isPeerReadOnlyMode ? 'disabled' : ''}>${c}</button>
          `).join('')}
        </div>
      </div>
    </div>

    <div id="simakSwipeStage" class="simak-card-stage">
      ${blocksHTML}
    </div>
  `);

  setTimeout(() => {
    const stage = document.getElementById('simakSwipeStage');
    if (!stage) return;
    let startX = 0;
    stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (dx < -65) bukaModeSimak(idx + 1);
      else if (dx > 65) bukaModeSimak(idx - 1);
    }, { passive: true });
  }, 40);
}

async function ketukSimakKotak(idx, surahId, rIdx) {
  if (isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau Rekan (Read-Only).');
    return;
  }
  if (typeof window.cekHariTanpaPenilaian === 'function') {
    const lock = window.cekHariTanpaPenilaian(currentDate);
    if (lock && lock.blocked) {
      showToast('🔒 ' + (lock.reason || 'Hari libur — penilaian dikunci.'));
      return;
    }
  }
  const st = state.students[idx];
  if (!st) return;

  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const mergedBefore = getAllMarksMerged(state, currentDate);
  const oldPct = hitungPersen(st.id, mergedBefore, cols.length);

  const key = `${st.id}_${surahId}_${rIdx}`;
  const curVal = mergedBefore[key] || '';
  const nextVal = MARK_CYCLE[(MARK_CYCLE.indexOf(curVal) + 1) % MARK_CYCLE.length];
  const sObj = (state.surahs || []).find(s => s.id === surahId);
  const rngTxt = sObj && sObj.ranges && sObj.ranges[rIdx] ? ` ${sObj.ranges[rIdx]}` : '';
  pushUndoSnapshot({
    kind: 'simak',
    simakIdx: idx,
    stId: st.id,
    label: `Simak ${st.name} • ${sObj ? sObj.name : ''}${rngTxt} (${_labelNilaiSingkat(curVal)} → ${_labelNilaiSingkat(nextVal)})`,
    cell: { stId: st.id, surahId, rIdx }
  });
  dayRec.marks[key] = nextVal || '';
  dayRec.touched = true;

  const newPct = hitungPersen(st.id, getAllMarksMerged(state, currentDate), cols.length);
  renderTabel();
  await saveState(false);

  if (cols.length > 0 && oldPct < 100 && newPct === 100) {
    if (typeof triggerConfetti === 'function') triggerConfetti();
    showToast(`👑 MasyaAllah! ${st.name} tuntas MUMTAZ 100%!`, 'online');
  }
  bukaModeSimak(idx);
}

async function setAbsensiSimak(idx, code) {
  if (isPeerReadOnlyMode) return;
  const st = state.students[idx];
  if (!st) return;
  const dayRec = ensureDayHistory(currentDate);
  const prevCode = (dayRec.attendance && dayRec.attendance[st.id]) || 'H';
  if (prevCode !== code) {
    pushUndoSnapshot({
      kind: 'simak',
      simakIdx: idx,
      stId: st.id,
      label: `Absensi ${st.name} di Simak (${prevCode} → ${code})`
    });
  }
  dayRec.attendance[st.id] = code;
  dayRec.touched = true;
  renderTabel();
  await saveState(false);
  bukaModeSimak(idx);
}

// ==========================================
// RODA UJI ACAK MURID & AYAT SAMBUNG
// ==========================================
function bukaRodaAcak() {
  if ((state.students || []).length === 0) {
    alert('Belum ada murid di kelas ini.');
    return;
  }
  showModal('🎲 Roda Uji Acak Sambung Ayat', `
    <div class="card" style="text-align:center; padding:20px 14px; background:var(--th-surah); border-color:var(--green);">
      <div style="font-size:11px; font-weight:800; color:var(--th-surah-ink);">MURID TERPILIH:</div>
      <div id="acakStudentName" style="font-size:21px; font-weight:900; margin:6px 0; color:var(--ink);">Siap Diacak...</div>
      <div id="acakSurahTarget" style="font-size:13px; font-weight:800; color:var(--green);">Tekan tombol di bawah untuk mengundi</div>
    </div>
    <button type="button" class="btn gold" onclick="putarRodaAcak()">🎲 Putar Undian Murid &amp; Ayat</button>
    <div id="acakActionBtns" class="hidden" style="display:flex; gap:8px; margin-top:6px;"></div>
  `, { center: true });
}

function putarRodaAcak() {
  const sts = state.students || [];
  const cols = getAllCols();
  if (sts.length === 0) return;

  const nameEl = document.getElementById('acakStudentName');
  const surahEl = document.getElementById('acakSurahTarget');
  const actEl = document.getElementById('acakActionBtns');

  let ticks = 0;
  const timer = setInterval(() => {
    const rSt = sts[Math.floor(Math.random() * sts.length)];
    const rCol = cols.length > 0 ? cols[Math.floor(Math.random() * cols.length)] : null;
    if (nameEl) nameEl.textContent = rSt.name;
    if (surahEl) surahEl.textContent = rCol ? `📖 ${rCol.surahName} • Ayat ${rCol.rangeStr}` : 'Semua Surah';
    ticks++;
    if (ticks >= 14) {
      clearInterval(timer);
      const chosenIdx = Math.floor(Math.random() * sts.length);
      const chosenSt = sts[chosenIdx];
      const chosenCol = cols.length > 0 ? cols[Math.floor(Math.random() * cols.length)] : null;
      if (nameEl) nameEl.textContent = '🎯 ' + chosenSt.name;
      if (surahEl) surahEl.textContent = chosenCol ? `📖 ${chosenCol.surahName} • Ayat ${chosenCol.rangeStr}` : '';
      if (actEl) {
        actEl.classList.remove('hidden');
        actEl.innerHTML = `
          <button type="button" class="btn" style="margin:0; font-size:12px;" onclick="tutupModal(); bukaModeSimak(${chosenIdx})">🎙️ Simak Murid</button>
          ${chosenCol ? `<button type="button" class="btn alt" style="margin:0; font-size:12px;"
            data-surah-name="${escapeHTML(chosenCol.surahName)}" data-range="${escapeHTML(chosenCol.rangeStr)}"
            onclick="tutupModal(); bukaMushafModal(this.getAttribute('data-surah-name'), this.getAttribute('data-range'), ${chosenSt.id}, '${escapeHTML(chosenCol.surahId)}', ${chosenCol.rIdx})">📖 Buka Ayat</button>` : ''}
        `;
      }
    }
  }, 65);
}

// ==========================================
// KALENDER PERTEMUAN BULANAN & RIWAYAT HARIAN
// ==========================================
let calViewYear = new Date().getFullYear();
let calViewMonth = new Date().getMonth();

function bukaKalenderRekap(y, m) {
  if (typeof y === 'number') calViewYear = y;
  else {
    const p = currentDate.split('-');
    calViewYear = parseInt(p[0], 10);
    calViewMonth = parseInt(p[1], 10) - 1;
  }
  if (typeof m === 'number') calViewMonth = m;

  if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
  if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }

  const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
  const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

  const dayHeaders = ['Min','Sen','Sel','Rab','Kam','Jum','Sab']
    .map(d => `<div class="cal-day-name">${d}</div>`).join('');

  let cellsHTML = '';
  for (let i = 0; i < firstDay; i++) {
    cellsHTML += `<div class="cal-cell empty"></div>`;
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isFilled = apakahTanggalTerisi(ymd);
    const isActive = (ymd === currentDate);
    cellsHTML += `
      <div class="cal-cell ${isFilled ? 'filled' : ''} ${isActive ? 'active-date' : ''}"
        onclick="pilihTanggalKalender('${ymd}')">${day}</div>
    `;
  }

  showModal('📅 Kalender Pertemuan & Rekap', `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <button type="button" class="btn-small alt" onclick="bukaKalenderRekap(${calViewYear}, ${calViewMonth - 1})">◀ Bulan Lalu</button>
      <b style="font-size:14px; color:var(--green);">${monthNames[calViewMonth]} ${calViewYear}</b>
      <button type="button" class="btn-small alt" onclick="bukaKalenderRekap(${calViewYear}, ${calViewMonth + 1})">Bulan Depan ▶</button>
    </div>

    <div class="card" style="padding:10px;">
      <div class="cal-grid">${dayHeaders}${cellsHTML}</div>
    </div>

    <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--muted); margin-bottom:10px; padding:0 4px;">
      <span>🟢 Hijau: Pertemuan tercatat</span>
      <span>🟡 Bingkai Emas: Tanggal aktif</span>
    </div>

    <button type="button" class="btn" onclick="pilihTanggalKalender('${getTodayYMD()}')">📍 Lompat ke Hari Ini (${formatTanggalPendek(getTodayYMD())})</button>
  `);
}

function pilihTanggalKalender(ymd) {
  currentDate = ymd;
  ensureDayHistory(currentDate);
  perbaruiHeaderUI();
  renderTabel();
  tutupModal();
  showToast(`📅 Menampilkan catatan: ${formatTanggalIndo(currentDate)}`);
}

// ==========================================
// TAB ABSENSI HARIAN (H / S / I / A / D + CATATAN) — v3.0.2
// ==========================================
let _absNoteSaveTimer = null;

function hitungRingkasanAbsensiTanggal(dayRec) {
  const sum = { H: 0, S: 0, I: 0, A: 0, D: 0 };
  const attMap = (dayRec && dayRec.attendance) || {};
  (state.students || []).forEach(st => {
    const code = String(attMap[st.id] || 'H').toUpperCase();
    if (sum[code] !== undefined) sum[code]++;
    else sum.H++;
  });
  return sum;
}

function perbaruiChipRingkasanAbsensi(dayRec) {
  const sum = hitungRingkasanAbsensiTanggal(dayRec);
  ['H', 'S', 'I', 'A', 'D'].forEach(k => {
    const el = document.getElementById('absChipVal_' + k);
    if (el) el.textContent = String(sum[k]);
  });
}

function bukaAbsensiHarian() {
  const students = state.students || [];
  const dayRec = ensureDayHistory(currentDate);
  if (!dayRec.attendance || typeof dayRec.attendance !== 'object') dayRec.attendance = {};
  if (!dayRec.attendanceNotes || typeof dayRec.attendanceNotes !== 'object') dayRec.attendanceNotes = {};
  const attMap = dayRec.attendance;
  const notesMap = dayRec.attendanceNotes;
  const sum = hitungRingkasanAbsensiTanggal(dayRec);
  const dis = (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) ? 'disabled' : '';
  const ro = (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode);

  const statusOpts = [
    { c: 'H', lbl: 'Hadir', cls: 'active-h', title: 'Hadir' },
    { c: 'S', lbl: 'Sakit', cls: 'active-s', title: 'Sakit' },
    { c: 'I', lbl: 'Izin', cls: 'active-i', title: 'Izin' },
    { c: 'A', lbl: 'Alpha', cls: 'active-a', title: 'Tanpa Keterangan (Alpha)' },
    { c: 'D', lbl: 'Dispen', cls: 'active-d', title: 'Dispensasi / Tidak Ikut TM' }
  ];

  const listHTML = students.length === 0
    ? `<div class="card" style="text-align:center; color:var(--muted); font-size:12.5px;">Belum ada daftar murid di kelas ini.</div>`
    : students.map((st, idx) => {
        const curCode = String(attMap[st.id] || 'H').toUpperCase();
        const curNote = notesMap[st.id] || '';
        const stPhoto = (typeof getStudentPhotoSrc === 'function') ? getStudentPhotoSrc(st) : '';
        const avatarHTML = (st.studio && StudioArt.mini(st,stPhoto,StudioProfil.progress(st))) || (stPhoto
          ? `<img src="${stPhoto}" class="student-avatar-sm" alt="" loading="lazy" decoding="async" style="flex-shrink:0;">`
          : '');
        const btns = statusOpts.map(o => `
          <button type="button" class="abs-btn ${curCode === o.c ? o.cls : ''}"
            data-abs-st="${st.id}" data-abs-code="${o.c}" title="${escapeHTML(o.title)}"
            onclick="setAbsensiHarian(${st.id}, '${o.c}')" ${dis}>
            ${o.c}<span>${o.lbl}</span>
          </button>
        `).join('');
        return `
          <div class="abs-card" data-abs-card="${st.id}">
            <div class="abs-card-head">
              <span style="font-size:11px; font-weight:800; color:var(--muted); width:20px; flex-shrink:0;">${idx + 1}.</span>
              ${avatarHTML}
              <div class="abs-card-name">${escapeHTML(st.name || st.nickname || '-')}</div>
            </div>
            <div class="abs-btn-row">${btns}</div>
            <input type="text" class="abs-note-input" maxlength="160"
              value="${escapeHTML(curNote)}"
              placeholder="Catatan singkat (opsional, mis. dipanggil kantor / izin acara)"
              oninput="setCatatanAbsensiHarian(${st.id}, this.value)" ${dis}>
          </div>
        `;
      }).join('');

  showModal(`📝 Absensi Harian`, `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:10px;">
      <button type="button" class="btn-small alt" style="min-height:40px; min-width:40px; font-size:14px;" onclick="geserTanggalAbsensi(-1)" title="Hari sebelumnya">◀</button>
      <div style="text-align:center; flex:1; min-width:0;">
        <b style="font-size:13.5px; color:var(--green); display:block;">${escapeHTML(formatTanggalIndo(currentDate))}</b>
        <small style="font-size:10.5px; color:var(--muted);">Default otomatis: Hadir (H)</small>
      </div>
      <button type="button" class="btn-small alt" style="min-height:40px; min-width:40px; font-size:14px;" onclick="geserTanggalAbsensi(1)" title="Hari berikutnya">▶</button>
    </div>

    <div class="abs-summary-grid">
      <div class="abs-chip h"><b id="absChipVal_H">${sum.H}</b>Hadir</div>
      <div class="abs-chip s"><b id="absChipVal_S">${sum.S}</b>Sakit</div>
      <div class="abs-chip i"><b id="absChipVal_I">${sum.I}</b>Izin</div>
      <div class="abs-chip a"><b id="absChipVal_A">${sum.A}</b>Alpha</div>
      <div class="abs-chip d"><b id="absChipVal_D">${sum.D}</b>Dispen</div>
    </div>

    <div class="card" style="padding:8px 10px; font-size:10.5px; line-height:1.5; background:#f8fafc; border-color:#cbd5e1; color:#334155;">
      <b>Keterangan:</b> <b>H</b>=Hadir • <b>S</b>=Sakit • <b>I</b>=Izin • <b>A</b>=Tanpa Keterangan (Alpha) • <b>D</b>=Dispensasi / Tidak Ikut TM (masuk sekolah tapi tidak ikut TM, mis. dipanggil kantor / dihukum wali kelas).
    </div>

    ${!ro && students.length > 0 ? `
      <div style="display:flex; gap:6px; margin-bottom:10px;">
        <button type="button" class="btn-small alt" style="flex:1; min-height:40px;" onclick="tandaiSemuaHadirHariIni()">✅ Reset Semua Hadir (H)</button>
        <button type="button" class="btn-small alt" style="min-height:40px;" onclick="bukaKalenderRekap()">📅 Kalender</button>
      </div>
    ` : ''}

    ${listHTML}
  `);
}

function geserTanggalAbsensi(deltaDays) {
  const parts = String(currentDate || getTodayYMD()).split('-').map(Number);
  const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  dt.setDate(dt.getDate() + deltaDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  currentDate = `${y}-${m}-${d}`;
  ensureDayHistory(currentDate);
  perbaruiHeaderUI();
  renderTabel();
  bukaAbsensiHarian();
}

async function setAbsensiHarian(stId, code) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau Rekan (Read-Only): Absensi tidak dapat diubah.');
    return;
  }
  const cleanCode = String(code || 'H').toUpperCase();
  if (!isValidAttValue(cleanCode)) return;
  const dayRec = ensureDayHistory(currentDate);
  if (!dayRec.attendance || typeof dayRec.attendance !== 'object') dayRec.attendance = {};
  const prevCode = String(dayRec.attendance[stId] || 'H').toUpperCase();
  if (prevCode !== cleanCode) {
    const stObj = (state.students || []).find(s => s.id === stId);
    pushUndoSnapshot({
      kind: 'absensi',
      stId: stId,
      label: `Absensi ${stObj ? stObj.name : 'Murid'} (${prevCode} → ${cleanCode})`
    });
  }
  dayRec.attendance[stId] = cleanCode;
  dayRec.touched = true;

  // Perbarui tombol aktif & chip ringkasan secara instan tanpa reset scroll modal
  const clsMap = { H: 'active-h', S: 'active-s', I: 'active-i', A: 'active-a', D: 'active-d' };
  document.querySelectorAll(`.abs-btn[data-abs-st="${stId}"]`).forEach(btn => {
    btn.classList.remove('active-h', 'active-s', 'active-i', 'active-a', 'active-d');
    if (btn.getAttribute('data-abs-code') === cleanCode) {
      btn.classList.add(clsMap[cleanCode]);
    }
  });
  perbaruiChipRingkasanAbsensi(dayRec);
  renderTabel();
  await saveState(true);
}

function setCatatanAbsensiHarian(stId, val) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) return;
  const dayRec = ensureDayHistory(currentDate);
  if (!dayRec.attendanceNotes || typeof dayRec.attendanceNotes !== 'object') dayRec.attendanceNotes = {};
  const clean = String(val || '').trim();
  if (clean) dayRec.attendanceNotes[stId] = clean;
  else delete dayRec.attendanceNotes[stId];
  dayRec.touched = true;

  if (_absNoteSaveTimer) clearTimeout(_absNoteSaveTimer);
  _absNoteSaveTimer = setTimeout(() => {
    saveState(true);
  }, 550);
}

async function tandaiSemuaHadirHariIni() {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) return;
  const dayRec = ensureDayHistory(currentDate);
  if (!dayRec.attendance || typeof dayRec.attendance !== 'object') dayRec.attendance = {};
  pushUndoSnapshot({
    kind: 'absensi',
    label: `Reset Semua Hadir (${formatTanggalPendek(currentDate)})`
  });
  (state.students || []).forEach(st => {
    dayRec.attendance[st.id] = 'H';
  });
  dayRec.touched = true;
  renderTabel();
  await saveState(true);
  bukaAbsensiHarian();
  showToast('✅ Semua murid ditandai Hadir (H) — bisa di-Undo.');
}

window.bukaAbsensiHarian = bukaAbsensiHarian;
window.geserTanggalAbsensi = geserTanggalAbsensi;
window.setAbsensiHarian = setAbsensiHarian;
window.setCatatanAbsensiHarian = setCatatanAbsensiHarian;
window.tandaiSemuaHadirHariIni = tandaiSemuaHadirHariIni;
