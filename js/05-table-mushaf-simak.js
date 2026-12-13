// ==========================================
// HELPER DATA HARIAN, TABEL UTAMA & PENILAIAN CEPAT
// ==========================================
function getMarksSnapshot(ymd) {
  if (!state.history) state.history = {};
  if (state.history[ymd] && state.history[ymd].marks) {
    return state.history[ymd].marks;
  }
  const dates = Object.keys(state.history).sort();
  for (let i = dates.length - 1; i >= 0; i--) {
    if (dates[i] <= ymd && state.history[dates[i]] && state.history[dates[i]].marks) {
      return state.history[dates[i]].marks;
    }
  }
  return {};
}

function getAttendanceSnapshot(ymd) {
  if (state.history && state.history[ymd] && state.history[ymd].attendance) {
    return state.history[ymd].attendance;
  }
  return {};
}

function ensureDateRecord(ymd) {
  if (!state.history) state.history = {};
  if (!state.history[ymd]) {
    const inheritedMarks = JSON.parse(JSON.stringify(getMarksSnapshot(ymd)));
    state.history[ymd] = {
      marks: inheritedMarks,
      attendance: {},
      touched: true
    };
  }
  if (!state.history[ymd].marks) state.history[ymd].marks = {};
  if (!state.history[ymd].attendance) state.history[ymd].attendance = {};
  state.history[ymd].touched = true;
  return state.history[ymd];
}

function hitungCapaianMurid(stId, marksObj) {
  const marks = marksObj || getMarksSnapshot(currentDate);
  let totalCols = 0;
  let done = 0;
  (state.surahs || []).forEach(s => {
    (s.ranges || []).forEach((_, rIdx) => {
      totalCols++;
      const v = marks[`${stId}_${s.id}_${rIdx}`];
      if (v === 'good' || v === 'mid') done++;
    });
  });
  const pct = totalCols === 0 ? 0 : Math.round((done / totalCols) * 100);
  return { done, totalCols, pct };
}

function renderTabel() {
  const table = document.getElementById('dataTable');
  if (!table) return;

  const surahs = state.surahs || [];
  const students = state.students || [];
  const marks = getMarksSnapshot(currentDate);
  const attendance = getAttendanceSnapshot(currentDate);

  const qSearch = (document.getElementById('inpQuickSearch')?.value || '').trim().toLowerCase();
  const sortMode = document.getElementById('selQuickSort')?.value || 'default';

  let list = students.map((st, idx) => {
    const stat = hitungCapaianMurid(st.id, marks);
    return { st, origIdx: idx, ...stat };
  });

  if (qSearch) {
    list = list.filter(item =>
      (item.st.name || '').toLowerCase().includes(qSearch) ||
      (item.st.nickname || '').toLowerCase().includes(qSearch)
    );
  }

  if (sortMode === 'pct_desc') {
    list.sort((a, b) => b.pct - a.pct || a.origIdx - b.origIdx);
  } else if (sortMode === 'pct_asc') {
    list.sort((a, b) => a.pct - b.pct || a.origIdx - b.origIdx);
  } else if (sortMode === 'name_asc') {
    list.sort((a, b) => (a.st.name || '').localeCompare(b.st.name || ''));
  }

  let row1 = `<tr>
    <th class="num-head" rowspan="2">No</th>
    <th class="name-head" rowspan="2">Nama Murid</th>`;
  let row2 = `<tr>`;

  surahs.forEach(s => {
    const ranges = s.ranges || [];
    row1 += `<th class="surah" colspan="${Math.max(1, ranges.length)}">${escapeHTML(s.name)}</th>`;
    ranges.forEach((rng, rIdx) => {
      row2 += `<th class="cell-head" title="Ketuk untuk buka Mushaf ${escapeHTML(s.name)} (${escapeHTML(rng)})" onclick="bukaMushafSurah('${s.id}', ${rIdx})">${escapeHTML(rng)}</th>`;
    });
  });

  row1 += `<th class="mark-head" rowspan="2">%</th></tr>`;
  row2 += `</tr>`;

  const attMap = {
    H: { cls: 'att-H', lbl: 'Hadir' },
    S: { cls: 'att-S', lbl: 'Sakit' },
    I: { cls: 'att-I', lbl: 'Izin' },
    A: { cls: 'att-A', lbl: 'Alpa' }
  };

  let bodyRows = '';
  if (list.length === 0) {
    const colSpan = 3 + surahs.reduce((acc, s) => acc + (s.ranges || []).length, 0);
    bodyRows = `<tr><td colspan="${colSpan}" style="padding:24px; color:var(--muted); font-size:13px;">Tidak ada data murid yang cocok.</td></tr>`;
  } else {
    list.forEach(({ st, origIdx, done, totalCols, pct }) => {
      const isMumtaz = totalCols > 0 && pct === 100;
      const attCode = attendance[st.id] || 'H';
      const attInfo = attMap[attCode] || attMap.H;
      const photoUrl = localMedia.studentPhotos && localMedia.studentPhotos[st.id];
      const avatarHTML = photoUrl ? `<img class="student-avatar-sm" src="${photoUrl}" alt="">` : '';

      let cellsHTML = '';
      surahs.forEach(s => {
        (s.ranges || []).forEach((_, rIdx) => {
          const val = marks[`${st.id}_${s.id}_${rIdx}`] || '';
          const sym = val === 'good' ? '✓' : val === 'mid' ? 'B' : val === 'bad' ? '-b' : val === 'note' ? '✕' : '';
          cellsHTML += `<td class="cell ${val}" onclick="klikSelNilai(event, ${st.id}, '${s.id}', ${rIdx})"><span class="mark">${sym}</span></td>`;
        });
      });

      bodyRows += `
        <tr class="${isMumtaz ? 'mumtaz-row' : ''}">
          <td class="num-cell">${origIdx + 1}</td>
          <td class="name-cell" onclick="bukaProfilLengkapMurid(${st.id})">
            <div class="student-name">
              ${avatarHTML}
              <span class="nama-tampil">${escapeHTML(st.name)}${isMumtaz ? ' 👑' : ''}</span>
              <span class="nama-ekspor" style="display:none;">${escapeHTML(st.name)}</span>
            </div>
            <div class="subtext">
              <span class="att-badge ${attInfo.cls}">${attInfo.lbl}</span>
              <span>${done}/${totalCols}</span>
            </div>
          </td>
          ${cellsHTML}
          <td class="pct-cell">
            <div class="pct-bar" style="width:${pct}%"></div>
            <span class="pct-text"><b>${pct}%</b></span>
          </td>
        </tr>
      `;
    });
  }

  table.innerHTML = `<thead>${row1}${row2}</thead><tbody>${bodyRows}</tbody>`;
  updateUndoFab();
}

function klikSelNilai(event, stId, surahId, rIdx) {
  if (isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau Rekan (Hanya Lihat)');
    return;
  }

  if (event && event.currentTarget) {
    const td = event.currentTarget;
    const wave = document.createElement('span');
    wave.className = 'ripple-wave';
    const size = Math.max(td.offsetWidth, td.offsetHeight);
    wave.style.width = wave.style.height = size + 'px';
    wave.style.left = '0px';
    wave.style.top = '0px';
    td.appendChild(wave);
    setTimeout(() => wave.remove(), 460);
  }

  const prevStat = hitungCapaianMurid(stId, getMarksSnapshot(currentDate));
  const rec = ensureDateRecord(currentDate);
  const key = `${stId}_${surahId}_${rIdx}`;
  const prevVal = rec.marks[key] || '';

  const order = ['', 'good', 'mid', 'bad', 'note'];
  const nextVal = order[(order.indexOf(prevVal) + 1) % order.length];

  undoStack.push({ date: currentDate, key, prevVal });
  if (undoStack.length > 35) undoStack.shift();

  if (nextVal) rec.marks[key] = nextVal;
  else delete rec.marks[key];

  renderTabel();
  saveState();

  const newStat = hitungCapaianMurid(stId, rec.marks);
  if (newStat.totalCols > 0 && newStat.pct === 100 && prevStat.pct < 100) {
    const st = state.students.find(s => s.id === stId);
    triggerConfetti();
    showToast(`👑 MasyaAllah! ${st ? st.name : 'Murid'} tuntas Mumtaz 100%!`, 'online');
  }
}

function updateUndoFab() {
  const fab = document.getElementById('fabUndo');
  const cnt = document.getElementById('undoCount');
  if (!fab || !cnt) return;
  if (undoStack.length > 0 && !isPeerReadOnlyMode) {
    cnt.textContent = undoStack.length;
    fab.classList.remove('hidden-fab');
  } else {
    fab.classList.add('hidden-fab');
  }
}

function undoLastAction() {
  if (undoStack.length === 0 || isPeerReadOnlyMode) return;
  const last = undoStack.pop();
  const rec = ensureDateRecord(last.date);
  if (last.prevVal) rec.marks[last.key] = last.prevVal;
  else delete rec.marks[last.key];
  currentDate = last.date;
  perbaruiHeaderUI();
  renderTabel();
  saveState();
  showToast('↩️ Penilaian terakhir dibatalkan.');
}

// ==========================================
// KALENDER REKAP & RIWAYAT HARIAN
// ==========================================
let calViewYear = new Date().getFullYear();
let calViewMonth = new Date().getMonth();

function bukaKalenderRekap() {
  const parts = currentDate.split('-');
  calViewYear = parseInt(parts[0], 10) || new Date().getFullYear();
  calViewMonth = (parseInt(parts[1], 10) || 1) - 1;
  renderKalenderModal();
}

function gantiBulanKalender(delta) {
  calViewMonth += delta;
  if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
  if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
  renderKalenderModal();
}

function renderKalenderModal() {
  const bulanNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
  const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

  let cellsHTML = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(d => `<div class="cal-day-name">${d}</div>`).join('');
  for (let i = 0; i < firstDay; i++) {
    cellsHTML += `<div class="cal-cell empty"></div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const ymd = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const hasData = !!(state.history && state.history[ymd] && state.history[ymd].touched);
    const isActive = ymd === currentDate;
    cellsHTML += `
      <div class="cal-cell ${hasData ? 'filled' : ''} ${isActive ? 'active-date' : ''}" onclick="pilihTanggalRekap('${ymd}')">
        ${d}
      </div>
    `;
  }

  showModal('📅 Kalender Tanggal Setoran', `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <button type="button" class="btn-small alt" onclick="gantiBulanKalender(-1)">◀</button>
      <b style="font-size:14px; color:var(--green);">${bulanNames[calViewMonth]} ${calViewYear}</b>
      <button type="button" class="btn-small alt" onclick="gantiBulanKalender(1)">▶</button>
    </div>
    <div class="cal-grid">${cellsHTML}</div>
    <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:var(--muted); margin-top:10px;">
      <span>🟢 Titik hijau = Ada rekaman setoran</span>
      <span>🟡 Bingkai emas = Tanggal aktif</span>
    </div>
    <button type="button" class="btn" style="margin-top:12px; margin-bottom:0;" onclick="pilihTanggalRekap('${getTodayYMD()}')">📌 Lompat ke Hari Ini (${formatTanggalPendek(getTodayYMD())})</button>
  `);
}

function pilihTanggalRekap(ymd) {
  currentDate = ymd;
  perbaruiHeaderUI();
  renderTabel();
  tutupModal();
  showToast(`📅 Menampilkan jurnal tanggal ${formatTanggalIndo(ymd)}`);
}

// ==========================================
// MUSHAF AL-QUR'AN UTSMANI, TAJWID, AUDIO & UJI TUTUP KATA
// ==========================================
let mushafCache = {};
let mushafFontSize = 24;
let mushafMaskWords = false;
let mushafColorTajwid = true;

function terapkanWarnaTajwidSederhana(arabText) {
  if (!mushafColorTajwid) return escapeHTML(arabText);
  return escapeHTML(arabText)
    .replace(/([نم]ّ)/g, '<span class="tj-ghunnah">$1</span>')
    .replace(/([قطبجد]ْ)/g, '<span class="tj-qalqalah">$1</span>')
    .replace(/([اوي]ٓ)/g, '<span class="tj-mad">$1</span>');
}

function formatKataMushaf(arabText) {
  if (!mushafMaskWords) return terapkanWarnaTajwidSederhana(arabText);
  return arabText.split(/\s+/).map((w, idx) => {
    if (idx % 2 === 1) {
      return `<span class="word-masked" onclick="this.classList.toggle('revealed')">${escapeHTML(w)}</span>`;
    }
    return terapkanWarnaTajwidSederhana(w);
  }).join(' ');
}

async function bukaMushafSurah(surahId, rIdx = 0) {
  const sObj = (state.surahs || []).find(s => s.id === surahId);
  if (!sObj) return;
  const rangeStr = (sObj.ranges && sObj.ranges[rIdx]) || '1-7';
  const cleanName = sObj.name.toLowerCase().replace(/[^a-z]/g, '');
  const meta = SURAH_META.find(m => m.name.toLowerCase().replace(/[^a-z]/g, '') === cleanName) ||
               SURAH_META.find(m => cleanName.includes(m.name.toLowerCase().replace(/[^a-z]/g, '')));

  if (!meta) {
    showModal(`📖 Mushaf: ${sObj.name}`, `<div class="card">Nomor surah tidak dikenali otomatis untuk "${escapeHTML(sObj.name)}". Gunakan penulisan nama surah standar (misal: An-Naba', Al-Mulk, Al-Baqarah).</div>`);
    return;
  }

  let startAyah = 1, endAyah = meta.ayat;
  if (rangeStr.includes('-')) {
    const p = rangeStr.split('-');
    startAyah = Math.max(1, parseInt(p[0], 10) || 1);
    endAyah = Math.min(meta.ayat, parseInt(p[1], 10) || meta.ayat);
  } else {
    const single = parseInt(rangeStr, 10);
    if (single) { startAyah = single; endAyah = single; }
  }

  document.getElementById('modalBox').classList.add('mushaf-open');
  showModal(`📖 ${meta.name} (${startAyah}–${endAyah})`, `
    <div style="text-align:center; padding:26px 10px; color:var(--muted);">
      ⏳ Memuat ayat Al-Qur'an Utsmani...
    </div>
  `);

  try {
    let surahData = mushafCache[meta.n] || await JurnalDB.get('mushaf_surah_' + meta.n);
    if (!surahData) {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${meta.n}/quran-uthmani`);
      if (!res.ok) throw new Error('Koneksi internet diperlukan saat membuka surah ini pertama kali.');
      const json = await res.json();
      surahData = json.data;
      mushafCache[meta.n] = surahData;
      await JurnalDB.set('mushaf_surah_' + meta.n, surahData);
    }

    const ayahs = (surahData.ayahs || []).filter(a => a.numberInSurah >= startAyah && a.numberInSurah <= endAyah);
    renderIsiMushafModal(meta, rangeStr, ayahs, surahId, rIdx);
  } catch (e) {
    const body = document.getElementById('modalBody');
    if (body) {
      body.innerHTML = `<div class="card" style="color:#b91c1c;"><b>⚠️ Gagal Memuat Mushaf</b><p style="font-size:12px; color:var(--muted);">${escapeHTML(e.message)}</p></div>`;
    }
  }
}

function renderIsiMushafModal(meta, rangeStr, ayahs, surahId, rIdx) {
  const versesHTML = ayahs.map(a => `
    <div class="ayat-verse-item">
      <div style="font-size:${mushafFontSize}px;">
        ${formatKataMushaf(a.text)}
        <span class="ayat-num-badge">﴿${a.numberInSurah}﴾</span>
      </div>
      <div style="direction:ltr; text-align:left; margin-top:4px; display:flex; align-items:center; gap:6px;">
        <button type="button" class="btn-small alt" style="padding:4px 8px; font-size:11px;" onclick="putarAudioAyat(${a.number}, ${a.numberInSurah})">🔊 Dengarkan Ayat ${a.numberInSurah}</button>
      </div>
    </div>
  `).join('');

  const body = document.getElementById('modalBody');
  if (!body) return;
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <div style="display:flex; gap:5px;">
        <button type="button" class="btn-small alt" onclick="ubahUkuranFontMushaf(-2, '${surahId}', ${rIdx})">A-</button>
        <button type="button" class="btn-small alt" onclick="ubahUkuranFontMushaf(2, '${surahId}', ${rIdx})">A+</button>
      </div>
      <button type="button" class="btn-small ${mushafColorTajwid ? '' : 'alt'}" onclick="toggleTajwidMushaf('${surahId}', ${rIdx})">🎨 Tajwid</button>
      <button type="button" class="btn-small ${mushafMaskWords ? 'danger' : 'alt'}" onclick="toggleMaskMushaf('${surahId}', ${rIdx})">🙈 Uji Tutup Kata</button>
    </div>

    <div id="mushafAudioBar" class="hidden" style="background:var(--th-surah); padding:8px 10px; border-radius:10px; margin-bottom:10px;">
      <div id="mushafAudioLabel" style="font-size:11px; font-weight:800; color:var(--th-surah-ink); margin-bottom:4px;">🔊 Murottal Syaikh Mishary Alafasy</div>
      <audio id="mushafAudioPlayer" controls style="width:100%; height:34px;"></audio>
    </div>

    <div class="ayat-reader-box">
      ${meta.n !== 1 && meta.n !== 9 ? `<div style="text-align:center; font-size:21px; color:#b45309; margin-bottom:8px;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>` : ''}
      ${versesHTML}
    </div>
    <div style="font-size:11px; color:var(--muted); margin-top:8px; text-align:center;">
      <span class="tj-ghunnah">■ Ghunnah</span> &bull;
      <span class="tj-qalqalah">■ Qalqalah</span> &bull;
      <span class="tj-mad">■ Mad Lazim/Wajib</span>
      ${mushafMaskWords ? '<br><i>Ketuk kotak abu-abu pada ayat untuk membuka kata yang disembunyikan.</i>' : ''}
    </div>
  `;
}

function ubahUkuranFontMushaf(delta, surahId, rIdx) {
  mushafFontSize = Math.min(38, Math.max(18, mushafFontSize + delta));
  bukaMushafSurah(surahId, rIdx);
}
function toggleTajwidMushaf(surahId, rIdx) {
  mushafColorTajwid = !mushafColorTajwid;
  bukaMushafSurah(surahId, rIdx);
}
function toggleMaskMushaf(surahId, rIdx) {
  mushafMaskWords = !mushafMaskWords;
  bukaMushafSurah(surahId, rIdx);
}
function putarAudioAyat(globalAyahNum, ayahInSurah) {
  const bar = document.getElementById('mushafAudioBar');
  const lbl = document.getElementById('mushafAudioLabel');
  const player = document.getElementById('mushafAudioPlayer');
  if (!bar || !player) return;
  bar.classList.remove('hidden');
  lbl.textContent = `🔊 Memutar Ayat ${ayahInSurah} (Syaikh Mishary Alafasy)`;
  player.src = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNum}.mp3`;
  player.play().catch(() => showToast('Gagal memutar audio (periksa koneksi internet).', 'error'));
}

// ==========================================
// RODA UJI ACAK MURID
// ==========================================
function bukaRodaAcak() {
  const sts = state.students || [];
  if (sts.length === 0) { alert('Belum ada data murid.'); return; }

  showModal('🎲 Uji Acak Giliran Murid', `
    <div class="card" style="text-align:center; padding:22px 14px; background:var(--th-surah); border-color:var(--green);">
      <div style="font-size:11px; font-weight:800; color:var(--th-surah-ink); margin-bottom:6px;">MURID TERPILIH:</div>
      <div id="acakResultName" style="font-size:22px; font-weight:900; color:var(--ink); min-height:34px;">Siap Mengacak...</div>
      <div id="acakResultSub" style="font-size:12px; color:var(--muted); margin-top:4px;">Ketuk tombol di bawah untuk mengundi murid</div>
    </div>
    <label style="display:flex; align-items:center; gap:8px; font-size:12px; margin-bottom:12px; cursor:pointer;">
      <input type="checkbox" id="chkAcakBelumTuntas" checked> Prioritaskan murid yang belum tuntas 100%
    </label>
    <button type="button" class="btn gold" onclick="putarRodaAcak()">🎲 Putar Undian Murid</button>
    <div id="acakActionBtns" class="hidden" style="display:flex; gap:8px; margin-top:6px;"></div>
  `);
}

function putarRodaAcak() {
  const onlyIncomplete = document.getElementById('chkAcakBelumTuntas')?.checked;
  const marks = getMarksSnapshot(currentDate);
  let pool = (state.students || []).map((st, idx) => ({ st, idx, stat: hitungCapaianMurid(st.id, marks) }));
  if (onlyIncomplete) {
    const filtered = pool.filter(x => x.stat.pct < 100);
    if (filtered.length > 0) pool = filtered;
  }
  if (pool.length === 0) return;

  const nameEl = document.getElementById('acakResultName');
  const subEl = document.getElementById('acakResultSub');
  const actEl = document.getElementById('acakActionBtns');
  if (actEl) actEl.classList.add('hidden');

  let steps = 0;
  const maxSteps = 18;
  const interval = setInterval(() => {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (nameEl) nameEl.textContent = pick.st.name;
    if (subEl) subEl.textContent = `Capaian saat ini: ${pick.stat.pct}%`;
    steps++;
    if (steps >= maxSteps) {
      clearInterval(interval);
      if (actEl) {
        actEl.classList.remove('hidden');
        actEl.innerHTML = `
          <button type="button" class="btn" style="margin:0;" onclick="bukaModeSimak(${pick.idx})">🎙️ Simak Murid Ini</button>
          <button type="button" class="btn alt" style="margin:0;" onclick="bukaProfilLengkapMurid(${pick.st.id})">👤 Lihat Profil</button>
        `;
      }
    }
  }, 75);
}

// ==========================================
// MODE SIMAK SATU PER SATU (DENGAN PILIHAN SURAH & PRESENSI)
// ==========================================
let simakStudentIdx = 0;
let simakSurahIdx = 0;

function bukaModeSimak(stIdx = 0) {
  const sts = state.students || [];
  const surahs = state.surahs || [];
  if (sts.length === 0 || surahs.length === 0) {
    alert('Pastikan daftar murid dan target surah sudah diisi.');
    return;
  }
  simakStudentIdx = Math.max(0, Math.min(sts.length - 1, stIdx));
  if (simakSurahIdx >= surahs.length) simakSurahIdx = 0;
  renderSimakModal();
}

function renderSimakModal() {
  const sts = state.students || [];
  const surahs = state.surahs || [];
  const st = sts[simakStudentIdx];
  const sObj = surahs[simakSurahIdx];
  const marks = getMarksSnapshot(currentDate);
  const att = getAttendanceSnapshot(currentDate)[st.id] || 'H';
  const stat = hitungCapaianMurid(st.id, marks);

  const surahOpts = surahs.map((s, idx) => `<option value="${idx}" ${idx === simakSurahIdx ? 'selected' : ''}>${escapeHTML(s.name)}</option>`).join('');

  const rangesHTML = (sObj.ranges || []).map((rng, rIdx) => {
    const val = marks[`${st.id}_${sObj.id}_${rIdx}`] || '';
    return `
      <div class="card" style="padding:10px 12px; margin-bottom:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <b style="font-size:13px; color:var(--ink);">Ayat ${escapeHTML(rng)}</b>
          <button type="button" class="btn-small alt" style="padding:4px 8px; font-size:11px;" onclick="bukaMushafSurah('${sObj.id}', ${rIdx})">📖 Buka Mushaf</button>
        </div>
        <div class="simak-blocks" style="grid-template-columns:repeat(5, 1fr); gap:5px; margin-top:0;">
          <button type="button" class="simak-btn ${val === 'good' ? 'good' : ''}" onclick="setNilaiSimak(${st.id}, '${sObj.id}', ${rIdx}, 'good')"><span>✓</span><small>Lancar</small></button>
          <button type="button" class="simak-btn ${val === 'mid' ? 'mid' : ''}" onclick="setNilaiSimak(${st.id}, '${sObj.id}', ${rIdx}, 'mid')"><span>B</span><small>Baik</small></button>
          <button type="button" class="simak-btn ${val === 'bad' ? 'bad' : ''}" onclick="setNilaiSimak(${st.id}, '${sObj.id}', ${rIdx}, 'bad')"><span>-b</span><small>Ulang</small></button>
          <button type="button" class="simak-btn ${val === 'note' ? 'note' : ''}" onclick="setNilaiSimak(${st.id}, '${sObj.id}', ${rIdx}, 'note')"><span>✕</span><small>Absen</small></button>
          <button type="button" class="simak-btn" onclick="setNilaiSimak(${st.id}, '${sObj.id}', ${rIdx}, '')"><span>⌫</span><small>Hapus</small></button>
        </div>
      </div>
    `;
  }).join('');

  showModal(`🎙️ Mode Simak (${simakStudentIdx + 1}/${sts.length})`, `
    <div class="simak-nav">
      <button type="button" onclick="navSimakMurid(-1)">◀</button>
      <div style="flex:1; text-align:center; min-width:0;">
        <b style="font-size:15px; color:var(--green); display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(st.name)}</b>
        <small style="font-size:11px; color:var(--muted);">Capaian Total: <b>${stat.pct}%</b> (${stat.done}/${stat.totalCols})</small>
      </div>
      <button type="button" onclick="navSimakMurid(1)">▶</button>
    </div>

    <div style="display:flex; gap:5px; margin-bottom:10px;">
      ${['H','S','I','A'].map(code => {
        const lbl = code === 'H' ? 'Hadir' : code === 'S' ? 'Sakit' : code === 'I' ? 'Izin' : 'Alpa';
        const active = att === code;
        return `<button type="button" class="btn-small ${active ? '' : 'alt'}" style="flex:1;" onclick="setPresensiMurid(${st.id}, '${code}', true)">${lbl}</button>`;
      }).join('')}
    </div>

    <div class="form-group">
      <label>Pilih Surah yang Disimak:</label>
      <select class="form-control" onchange="simakSurahIdx = Number(this.value); renderSimakModal();">
        ${surahOpts}
      </select>
    </div>

    <div class="simak-card-stage">${rangesHTML}</div>
  `);
}

function navSimakMurid(delta) {
  const total = (state.students || []).length;
  if (total === 0) return;
  simakStudentIdx = (simakStudentIdx + delta + total) % total;
  renderSimakModal();
}

function setNilaiSimak(stId, surahId, rIdx, val) {
  if (isPeerReadOnlyMode) { showToast('Mode Pantau Rekan (Read-Only)'); return; }
  const prevStat = hitungCapaianMurid(stId, getMarksSnapshot(currentDate));
  const rec = ensureDateRecord(currentDate);
  const key = `${stId}_${surahId}_${rIdx}`;
  if (val) rec.marks[key] = val;
  else delete rec.marks[key];

  renderTabel();
  renderSimakModal();
  saveState();

  const newStat = hitungCapaianMurid(stId, rec.marks);
  if (newStat.totalCols > 0 && newStat.pct === 100 && prevStat.pct < 100) {
    const st = state.students.find(s => s.id === stId);
    triggerConfetti();
    showToast(`👑 MasyaAllah! ${st ? st.name : 'Murid'} Mumtaz 100%!`, 'online');
  }
}

function setPresensiMurid(stId, code, fromSimak = false) {
  if (isPeerReadOnlyMode) { showToast('Mode Pantau Rekan (Read-Only)'); return; }
  const rec = ensureDateRecord(currentDate);
  rec.attendance[stId] = code;
  renderTabel();
  saveState();
  if (fromSimak) renderSimakModal();
  else bukaProfilLengkapMurid(stId);
}
