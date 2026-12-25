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
        marks: JSON.parse(JSON.stringify(prevRec.marks || {})),
        attendance: {},
        aspek: {},
        touched: false
      };
    } else {
      state.history[ymd] = { marks: {}, attendance: {}, aspek: {}, touched: false };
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
  return c === 'H' || c === 'S' || c === 'I' || c === 'A';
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

function getAllMarksMerged(cls) {
  const src = cls || (typeof state !== 'undefined' ? state : null);
  const rank = { good: 4, mid: 3, bad: 2, note: 1 };
  const best = {};
  const terapkan = (marksObj) => {
    if (!marksObj || typeof marksObj !== 'object') return;
    Object.keys(marksObj).forEach(k => {
      const v = marksObj[k];
      if (!v) return;
      if (!best[k] || (rank[v] || 0) > (rank[best[k]] || 0)) best[k] = v;
    });
  };
  getAllHistoryObjects(src).forEach(h => {
    Object.keys(h).forEach(ymd => {
      if (h[ymd] && h[ymd].marks) terapkan(h[ymd].marks);
    });
  });
  if (src && src.carryOverSemester && src.carryOverSemester.marksByDate) {
    Object.keys(src.carryOverSemester.marksByDate).forEach(ymd => {
      terapkan(src.carryOverSemester.marksByDate[ymd]);
    });
  }
  return best;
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

function pushUndoSnapshot() {
  if (isPeerReadOnlyMode) return;
  const rec = ensureDayHistory(currentDate);
  undoStack.push({
    date: currentDate,
    marks: JSON.parse(JSON.stringify(rec.marks || {})),
    attendance: JSON.parse(JSON.stringify(rec.attendance || {}))
  });
  if (undoStack.length > 25) undoStack.shift();
  updateUndoFab();
}

function updateUndoFab() {
  // v2.9.6: tombol mengambang lama (#fabUndo) dihapus dari index.html — undo
  // kini jadi ikon kecil ↩️ + angka di toolbar atas tabel (#btnUndoToolbar).
  const fabLama = document.getElementById('fabUndo');
  if (fabLama) fabLama.classList.add('hidden-fab');
  const btn = document.getElementById('btnUndoToolbar');
  if (!btn) return;
  const cnt = document.getElementById('undoCount');
  if (isPeerReadOnlyMode || undoStack.length === 0) {
    btn.classList.add('hidden');
  } else {
    if (cnt) cnt.textContent = undoStack.length;
    btn.classList.remove('hidden');
  }
}

async function undoLastAction() {
  if (isPeerReadOnlyMode || undoStack.length === 0) return;
  const snap = undoStack.pop();
  currentDate = snap.date;
  state.history[currentDate] = {
    marks: snap.marks,
    attendance: snap.attendance,
    touched: true
  };
  updateUndoFab();
  perbaruiHeaderUI();
  renderTabel();
  await saveState(false);
  showToast('↩️ Perubahan terakhir dibatalkan.');
}

// ==========================================
// RENDER TABEL PENILAIAN UTAMA & GESTUR SENTUH
// ==========================================
const MARK_CYCLE = ['', 'good', 'mid', 'bad', 'note'];
const MARK_SYMBOL = { '': '', good: '✓', mid: 'B', bad: '-b', note: '✕' };

// v2.9.11: statistik kehadiran semester (H/S/I/A) per murid.
// Memakai mesin v295 (hari libur dikecualikan) bila tersedia; jika tidak, hitung manual.
function hitungKehadiranSemesterMurid(stId) {
  const att = { H: 0, S: 0, I: 0, A: 0 };
  try {
    if (window.V295Semester && typeof window.V295Semester.hitungKehadiranBersih === 'function') {
      return window.V295Semester.hitungKehadiranBersih(state, stId) || att;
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
  const marks = getAllMarksMerged(state);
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

      const ringStyle = isMumtaz
        ? 'border-color:#f59e0b; box-shadow:0 0 0 1.5px rgba(245,158,11,0.5);'
        : isSilver
          ? 'border-color:#94a3b8;'
          : '';

      // v2.9.7: pilihan bingkai tetap tersimpan di st.bingkai, namun TAMPILAN
      // bingkai animasi & warna emas hanya muncul jika murid tuntas 100% di room ini.
      const avatarHTML = stPhoto
        ? (isMumtaz && st.bingkai && typeof bungkusAvatarBingkai === 'function'
            ? bungkusAvatarBingkai(`<img src="${stPhoto}" class="student-avatar-sm" style="${ringStyle}" alt="" loading="lazy" decoding="async">`, st.bingkai, 30)
            : `<img src="${stPhoto}" class="student-avatar-sm" style="${ringStyle}" alt="" loading="lazy" decoding="async">`)
        : '';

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
            <span class="stt-seg stt-a">A${attSem.A}</span>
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

  tambahRipple(tdEl, pointEvt);
  pushUndoSnapshot();

  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const mergedBefore = getAllMarksMerged(state);
  const oldPct = hitungPersen(stId, mergedBefore, cols.length);

  const key = `${stId}_${surahId}_${rIdx}`;
  const curVal = mergedBefore[key] || '';
  const nextIdx = (MARK_CYCLE.indexOf(curVal) + 1) % MARK_CYCLE.length;
  const nextVal = MARK_CYCLE[nextIdx];

  clearMarkKeyAllHistories(state, key);
  if (nextVal) dayRec.marks[key] = nextVal;
  dayRec.touched = true;

  const newPct = hitungPersen(stId, getAllMarksMerged(state), cols.length);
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

    ${!isPeerReadOnlyMode ? `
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
      </div>
    ` : ''}
  `, { center: true });
}

async function terapkanNilaiMassal(surahId, rIdx, val) {
  if (isPeerReadOnlyMode) return;
  pushUndoSnapshot();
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
  pushUndoSnapshot();
  const dayRec = ensureDayHistory(currentDate);
  state.students.forEach(st => {
    delete dayRec.marks[`${st.id}_${surahId}_${rIdx}`];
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
  const marks = dayRec.marks || {};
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
        <div style="display:flex; gap:4px;">
          ${['H','S','I','A'].map(c => `
            <button type="button" class="btn-small ${att === c ? '' : 'alt'}" style="padding:4px 9px;"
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
  const st = state.students[idx];
  if (!st) return;

  pushUndoSnapshot();
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const oldPct = hitungPersen(st.id, dayRec.marks, cols.length);

  const key = `${st.id}_${surahId}_${rIdx}`;
  const curVal = dayRec.marks[key] || '';
  const nextVal = MARK_CYCLE[(MARK_CYCLE.indexOf(curVal) + 1) % MARK_CYCLE.length];
  if (nextVal) dayRec.marks[key] = nextVal;
  else delete dayRec.marks[key];
  dayRec.touched = true;

  const newPct = hitungPersen(st.id, dayRec.marks, cols.length);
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
