// ==========================================
// PROFIL LENGKAP MURID (EDISI EMAS & PERAK), CROPPER & ZOOM FOTO
// ==========================================
let viewerZoomScale = 1;

function bukaPhotoViewer(src, title = 'Foto Profil') {
  if (!src) return;
  viewerZoomScale = 1;
  const overlay = document.getElementById('photoViewerOverlay');
  const img = document.getElementById('viewerImg');
  const titleEl = document.getElementById('viewerTitle');
  if (!overlay || !img) return;

  titleEl.textContent = title;
  img.src = src;
  img.style.transform = 'scale(1)';
  overlay.classList.add('show');
}

// Pemanggil viewer berbasis ID angka murid (aman untuk nama bertanda petik seperti A'isyah / Mu'adz)
function bukaPhotoViewerMurid(stId) {
  const st = (state.students || []).find(s => String(s.id) === String(stId));
  if (!st) return;
  const defaultStSvg = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";
  const avatarSrc = st.avatar ? getAvatarDataUrl(st.avatar) : '';
  const stPhoto = avatarSrc || (localMedia.studentPhotos && localMedia.studentPhotos[st.id]) || defaultStSvg;
  bukaPhotoViewer(stPhoto, st.name || 'Foto Profil Santri');
}

function ubahZoomFotoViewer(delta) {
  viewerZoomScale = Math.min(3, Math.max(0.5, viewerZoomScale + delta));
  const img = document.getElementById('viewerImg');
  if (img) img.style.transform = `scale(${viewerZoomScale})`;
}

function tutupPhotoViewer() {
  const overlay = document.getElementById('photoViewerOverlay');
  if (overlay) overlay.classList.remove('show');
}

function bukaProfilLengkapMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;

  const cols = getAllCols();
  const totalCols = cols.length;
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const att = (dayRec.attendance || {})[st.id] || 'H';

  const doneCount = hitungTuntasCount(st.id, marks);
  const pct = hitungPersen(st.id, marks, totalCols);
  const isMumtaz = (totalCols > 0 && pct === 100);
  const isSilver = (!isMumtaz && pct >= 75);

  const tierCardClass = isMumtaz ? 'tier-mumtaz' : isSilver ? 'tier-silver' : '';
  const ringClass = isMumtaz ? 'avatar-ring-gold' : isSilver ? 'avatar-ring-silver' : 'avatar-ring-std';
  const badgeHTML = isMumtaz
    ? `<span class="tier-badge-pill tier-badge-gold">👑 EDISI EMAS • MUMTAZ 100%</span>`
    : isSilver
      ? `<span class="tier-badge-pill tier-badge-silver">🥈 EDISI PERAK • MUTQIN (${pct}%)</span>`
      : `<span class="tier-badge-pill tier-badge-std">📖 PROGRES HAFALAN (${pct}%)</span>`;

  const defaultStSvg = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";
  const avatarSrc = st.avatar ? getAvatarDataUrl(st.avatar) : '';
  const stPhoto = avatarSrc || (localMedia.studentPhotos && localMedia.studentPhotos[st.id]) || '';

  // Kumpulkan riwayat perkembangan harian untuk grafik geser horizontal
  const allDates = Object.keys(state.history || {}).filter(d => apakahTanggalTerisi(d)).sort();
  if (!allDates.includes(currentDate)) allDates.push(currentDate);
  allDates.sort();

  const trendBarsHTML = allDates.map(d => {
    const dMarks = (state.history[d] && state.history[d].marks) || {};
    const dPct = hitungPersen(st.id, dMarks, totalCols);
    const barH = Math.max(6, Math.round((dPct / 100) * 64));
    const barColor = dPct === 100 ? '#d97706' : dPct >= 75 ? '#0284c7' : '#16a34a';
    return `
      <div class="trend-bar-col">
        <span style="font-size:9px; font-weight:800; color:var(--ink);">${dPct}%</span>
        <div style="width:18px; height:64px; background:var(--paper2); border-radius:6px; display:flex; align-items:flex-end; overflow:hidden;">
          <div style="width:100%; height:${barH}px; background:${barColor}; border-radius:6px;"></div>
        </div>
        <span style="font-size:9px; color:var(--muted);">${d.slice(5)}</span>
      </div>
    `;
  }).join('');

  // Rincian ketuntasan per surah
  const surahBreakdownHTML = (state.surahs || []).map(s => {
    const rLen = (s.ranges || []).length;
    let sDone = 0;
    (s.ranges || []).forEach((_, rIdx) => {
      const v = marks[`${st.id}_${s.id}_${rIdx}`];
      if (v === 'good' || v === 'mid') sDone++;
    });
    const sPct = rLen === 0 ? 0 : Math.round((sDone / rLen) * 100);
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px dashed var(--line); font-size:12px;">
        <b>${escapeHTML(s.name)}</b>
        <span style="font-weight:800; color:${sPct === 100 ? '#16a34a' : 'var(--muted)'};">${sDone}/${rLen} (${sPct}%)</span>
      </div>
    `;
  }).join('');

  showModal('👤 Profil & Rapor Santri', `
    <div class="card ${tierCardClass}">
      <div style="display:flex; gap:12px; align-items:center;">
        <img src="${stPhoto || defaultStSvg}" class="student-avatar-lg ${ringClass}" alt="Foto Murid"
          style="cursor:pointer;" onclick="bukaPhotoViewerMurid(${st.id})">
        <div style="flex:1; min-width:0;">
          ${badgeHTML}
          <h3 style="margin:5px 0 2px 0; font-size:16px;">${escapeHTML(st.name)}</h3>
          <div style="font-size:11px; opacity:0.85;">Tuntas: <b>${doneCount}</b> dari <b>${totalCols}</b> target ayat</div>
          ${!isPeerReadOnlyMode ? `
            <div style="display:flex; gap:6px; margin-top:7px; flex-wrap:wrap;">
              <button type="button" class="btn-small" style="font-size:10px; padding:4px 8px;" onclick="bukaPemilihAvatar('student', ${st.id}, () => bukaProfilLengkapMurid(${st.id}))">🎭 Pilih Avatar</button>
              <button type="button" class="btn-small alt" style="font-size:10px; padding:4px 8px;" onclick="document.getElementById('inpFotoMurid_${st.id}').click()">📷 Ganti Foto</button>
              ${stPhoto ? `<button type="button" class="btn-small danger" style="font-size:10px; padding:4px 8px;" onclick="hapusFotoMurid(${st.id})">🗑️ Hapus</button>` : ''}
              <input type="file" id="inpFotoMurid_${st.id}" accept="image/*" class="hidden" onchange="mulaiCropFotoMurid(event, ${st.id})">
            </div>
          ` : ''}
        </div>
      </div>
    </div>

    ${!isPeerReadOnlyMode ? `
      <div class="card">
        <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:6px;">📋 Kehadiran Tanggal ${formatTanggalPendek(currentDate)}:</label>
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:6px;">
          ${[
            { code: 'H', label: 'Hadir' },
            { code: 'S', label: 'Sakit' },
            { code: 'I', label: 'Izin' },
            { code: 'A', label: 'Alpha' }
          ].map(item => `
            <button type="button" class="btn-small ${att === item.code ? '' : 'alt'}" style="padding:8px 4px;"
              onclick="ubahAbsensiProfil(${st.id}, '${item.code}')">${item.code} (${item.label})</button>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:4px;">📈 Grafik Perkembangan (Geser Kanan/Kiri)</b>
      <div class="trend-scroll-wrap" id="profilTrendScroll">
        ${trendBarsHTML || '<small style="color:var(--muted);">Belum ada riwayat harian.</small>'}
      </div>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Nama Panggilan di Tabel (Opsional)</label>
        <input type="text" id="profNickname" class="form-control" value="${escapeHTML(st.nickname || '')}" placeholder="Contoh: Zaki" ${isPeerReadOnlyMode ? 'disabled' : ''}>
      </div>
      <div class="form-group" style="margin-bottom:${isPeerReadOnlyMode ? '0' : '10px'};">
        <label>Catatan Pembimbing (Tajwid / Makhraj / Motivasi)</label>
        <textarea id="profNotes" class="form-control" style="min-height:70px;" placeholder="Catatan khusus untuk wali murid..." ${isPeerReadOnlyMode ? 'disabled' : ''}>${escapeHTML(st.notes || '')}</textarea>
      </div>
      ${!isPeerReadOnlyMode ? `<button type="button" class="btn" style="margin-bottom:0;" onclick="simpanCatatanMurid(${st.id})">💾 Simpan Catatan &amp; Panggilan</button>` : ''}
    </div>

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📚 Rincian Ketuntasan Per Surah</b>
      ${surahBreakdownHTML}
    </div>
  `);

  setTimeout(() => {
    const sc = document.getElementById('profilTrendScroll');
    if (sc) sc.scrollLeft = sc.scrollWidth;
  }, 50);
}

async function ubahAbsensiProfil(stId, code) {
  if (isPeerReadOnlyMode) return;
  const dayRec = ensureDayHistory(currentDate);
  dayRec.attendance[stId] = code;
  dayRec.touched = true;
  renderTabel();
  await saveState(false);
  bukaProfilLengkapMurid(stId);
}

async function simpanCatatanMurid(stId) {
  if (isPeerReadOnlyMode) return;
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;
  st.nickname = (document.getElementById('profNickname').value || '').trim();
  st.notes = (document.getElementById('profNotes').value || '').trim();
  renderTabel();
  await saveState(false);
  showToast('✅ Catatan murid disimpan!');
}

async function hapusFotoMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (st) st.avatar = '';
  if (localMedia.studentPhotos && localMedia.studentPhotos[stId]) {
    delete localMedia.studentPhotos[stId];
  }
  await JurnalDB.set('app_media_v21', localMedia);
  renderTabel();
  await saveState(false);
  bukaProfilLengkapMurid(stId);
  showToast('🗑️ Foto / avatar murid dihapus.');
}

// ==========================================
// CROPPER FOTO PROFIL MURID LINGKARAN
// ==========================================
let cropState = {
  img: null,
  scale: 1,
  offsetX: 0,
  offsetY: 0
};

function mulaiCropFotoMurid(event, stId) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const minSide = Math.min(img.width, img.height);
      const initScale = 240 / minSide;
      cropState = {
        img,
        scale: initScale,
        offsetX: (240 - img.width * initScale) / 2,
        offsetY: (240 - img.height * initScale) / 2
      };

      showModal('✂️ Sesuaikan Posisi Foto Murid', `
        <p style="font-size:11px; color:var(--muted); margin-top:0; text-align:center;">
          Geser foto dengan jari atau atur perbesaran agar wajah berada tepat di dalam lingkaran kuning.
        </p>
        <div class="crop-stage-box" id="cropStageBox">
          <canvas id="cropCanvas" width="240" height="240"></canvas>
          <div class="crop-circle-guide"></div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
          <span style="font-size:12px;">🔍</span>
          <input type="range" id="cropZoomSlider" min="0.4" max="3.0" step="0.05" value="1" style="flex:1;" oninput="ubahZoomCropper(this.value)">
        </div>
        <button type="button" class="btn" style="margin-bottom:0;" onclick="simpanHasilCropMurid(${stId})">✅ Simpan Foto Profil</button>
      `, { center: true, onBack: () => bukaProfilLengkapMurid(stId) });

      setTimeout(() => {
        renderCropCanvas();
        pasangDragCropper();
      }, 40);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function renderCropCanvas() {
  const c = document.getElementById('cropCanvas');
  if (!c || !cropState.img) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 240, 240);
  ctx.drawImage(
    cropState.img,
    cropState.offsetX,
    cropState.offsetY,
    cropState.img.width * cropState.scale,
    cropState.img.height * cropState.scale
  );
}

function ubahZoomCropper(mult) {
  if (!cropState.img) return;
  const baseScale = 240 / Math.min(cropState.img.width, cropState.img.height);
  const newScale = baseScale * parseFloat(mult);
  const cx = 120, cy = 120;
  cropState.offsetX = cx - ((cx - cropState.offsetX) * (newScale / cropState.scale));
  cropState.offsetY = cy - ((cy - cropState.offsetY) * (newScale / cropState.scale));
  cropState.scale = newScale;
  renderCropCanvas();
}

function pasangDragCropper() {
  const box = document.getElementById('cropStageBox');
  if (!box) return;
  let dragging = false, lx = 0, ly = 0;

  box.addEventListener('touchstart', (e) => {
    dragging = true;
    lx = e.touches[0].clientX;
    ly = e.touches[0].clientY;
  }, { passive: true });

  box.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const dx = e.touches[0].clientX - lx;
    const dy = e.touches[0].clientY - ly;
    lx = e.touches[0].clientX;
    ly = e.touches[0].clientY;
    cropState.offsetX += dx;
    cropState.offsetY += dy;
    renderCropCanvas();
  }, { passive: true });

  box.addEventListener('touchend', () => { dragging = false; });
}

async function simpanHasilCropMurid(stId) {
  const c = document.getElementById('cropCanvas');
  if (!c) return;
  const dataUrl = c.toDataURL('image/jpeg', 0.86);
  const st = (state.students || []).find(s => s.id === stId);
  if (st) st.avatar = '';
  if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
  localMedia.studentPhotos[stId] = dataUrl;
  await JurnalDB.set('app_media_v21', localMedia);
  renderTabel();
  await saveState(false);
  bukaProfilLengkapMurid(stId);
  showToast('✅ Foto profil murid berhasil disimpan!');
}

// ==========================================
// REKAP STATISTIK KELAS, ABSENSI & ESTIMASI KHATAM
// ==========================================
function bukaRekap(tab = 'ringkasan') {
  const cols = getAllCols();
  const totalCols = cols.length;
  const sts = state.students || [];
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const attMap = dayRec.attendance || {};

  const tabsHTML = `
    <div class="sub-tabs">
      <button type="button" class="sub-tab-btn ${tab === 'ringkasan' ? 'active' : ''}" onclick="bukaRekap('ringkasan')">📊 Ringkasan</button>
      <button type="button" class="sub-tab-btn ${tab === 'absensi' ? 'active' : ''}" onclick="bukaRekap('absensi')">📋 Absensi</button>
      <button type="button" class="sub-tab-btn ${tab === 'surah' ? 'active' : ''}" onclick="bukaRekap('surah')">📖 Per Surah</button>
    </div>
  `;

  if (tab === 'absensi') {
    let cntH = 0, cntS = 0, cntI = 0, cntA = 0;
    const rowsHTML = sts.map((st, i) => {
      const a = attMap[st.id] || 'H';
      if (a === 'H') cntH++; else if (a === 'S') cntS++; else if (a === 'I') cntI++; else if (a === 'A') cntA++;
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px dashed var(--line);">
          <span style="font-size:13px; font-weight:700;">${i + 1}. ${escapeHTML(st.name)}</span>
          <div style="display:flex; gap:4px;">
            ${['H','S','I','A'].map(c => `
              <button type="button" class="btn-small ${a === c ? '' : 'alt'}" style="padding:4px 8px;"
                onclick="setAbsensiRekap(${st.id}, '${c}')" ${isPeerReadOnlyMode ? 'disabled' : ''}>${c}</button>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    showModal('📊 Rekap & Absensi Harian', `
      ${tabsHTML}
      <div class="stat-grid" style="grid-template-columns:repeat(4,1fr); gap:6px;">
        <div class="stat-box" style="padding:8px 4px;"><b>${cntH}</b><small>Hadir</small></div>
        <div class="stat-box" style="padding:8px 4px;"><b>${cntS}</b><small>Sakit</small></div>
        <div class="stat-box" style="padding:8px 4px;"><b>${cntI}</b><small>Izin</small></div>
        <div class="stat-box" style="padding:8px 4px;"><b>${cntA}</b><small>Alpha</small></div>
      </div>
      ${!isPeerReadOnlyMode ? `<button type="button" class="btn alt" style="font-size:12px;" onclick="setSemuaHadir()">✅ Tandai Semua Hadir (H)</button>` : ''}
      <div class="card">${rowsHTML}</div>
    `);
    return;
  }

  if (tab === 'surah') {
    const surahRows = (state.surahs || []).map(s => {
      const rLen = (s.ranges || []).length;
      const totalCells = rLen * sts.length;
      let doneCells = 0;
      sts.forEach(st => {
        (s.ranges || []).forEach((_, rIdx) => {
          const v = marks[`${st.id}_${s.id}_${rIdx}`];
          if (v === 'good' || v === 'mid') doneCells++;
        });
      });
      const pct = totalCells === 0 ? 0 : Math.round((doneCells / totalCells) * 100);
      return `
        <div class="card" style="padding:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <b style="font-size:13px; color:var(--green);">${escapeHTML(s.name)} (${rLen} blok)</b>
            <b style="font-size:13px;">${pct}%</b>
          </div>
          <div style="height:7px; background:var(--paper2); border-radius:6px; overflow:hidden;">
            <div style="height:100%; width:${pct}%; background:var(--green);"></div>
          </div>
        </div>
      `;
    }).join('');

    showModal('📊 Rekap Ketuntasan Per Surah', `
      ${tabsHTML}
      ${surahRows || '<p style="font-size:12px;">Belum ada surah target.</p>'}
    `);
    return;
  }

  // Tab Default: Ringkasan
  let sumPct = 0;
  const scored = sts.map(st => {
    const p = hitungPersen(st.id, marks, totalCols);
    const d = hitungTuntasCount(st.id, marks);
    sumPct += p;
    return { st, pct: p, done: d };
  });

  const avgPct = sts.length === 0 ? 0 : Math.round(sumPct / sts.length);
  const mumtazList = scored.filter(x => totalCols > 0 && x.pct === 100);
  const needHelpList = [...scored].filter(x => x.pct < 50).sort((a, b) => a.pct - b.pct).slice(0, 5);

  let targetEstimasiHTML = '';
  if (state.targetDate && totalCols > 0) {
    const today = new Date(getTodayYMD());
    const tDate = new Date(state.targetDate);
    const diffDays = Math.ceil((tDate - today) / (1000 * 60 * 60 * 24));
    const avgDone = sts.length === 0 ? 0 : scored.reduce((acc, x) => acc + x.done, 0) / sts.length;
    const remCols = Math.max(0, totalCols - avgDone);

    if (diffDays > 0) {
      const weeksLeft = Math.max(0.2, diffDays / 7);
      const meetPerWeek = Number(state.meetingsPerWeek) || 3;
      const totalSessionsLeft = Math.max(1, Math.round(weeksLeft * meetPerWeek));
      const pacePerSession = (remCols / totalSessionsLeft).toFixed(1);
      targetEstimasiHTML = `
        <div class="card" style="background:var(--th-surah); border-color:var(--green);">
          <b style="font-size:12px; color:var(--th-surah-ink);">🎯 Target Khatam: ${formatTanggalIndo(state.targetDate)}</b>
          <div style="font-size:11px; color:var(--ink); margin-top:4px; line-height:1.5;">
            Sisa waktu: <b>${diffDays} hari</b> (~${totalSessionsLeft} pertemuan).<br>
            Rata-rata sisa target: <b>${remCols.toFixed(1)} blok ayat</b> &rarr; Kebutuhan setor minimal <b>${pacePerSession} blok/pertemuan</b>.
          </div>
        </div>
      `;
    }
  }

  showModal('📊 Rekap & Statistik Kelas', `
    ${tabsHTML}
    <div class="stat-grid">
      <div class="stat-box"><b>${avgPct}%</b><small>Rata-rata Kelas</small></div>
      <div class="stat-box"><b>${mumtazList.length} / ${sts.length}</b><small>👑 Tuntas Mumtaz 100%</small></div>
    </div>

    ${targetEstimasiHTML}

    <div class="card">
      <b style="font-size:13px; color:#b45309; display:block; margin-bottom:6px;">👑 Daftar Santri Mumtaz (100%)</b>
      ${mumtazList.length > 0
        ? mumtazList.map(x => `<div style="font-size:12px; padding:4px 0; border-bottom:1px dashed var(--line);">👑 <b>${escapeHTML(x.st.name)}</b></div>`).join('')
        : '<small style="color:var(--muted);">Belum ada santri yang mencapai 100% pada tanggal ini.</small>'}
    </div>

    <div class="card">
      <b style="font-size:13px; color:#b91c1c; display:block; margin-bottom:6px;">🌱 Perlu Bimbingan Ekstra (&lt; 50%)</b>
      ${needHelpList.length > 0
        ? needHelpList.map(x => `<div style="display:flex; justify-content:space-between; font-size:12px; padding:4px 0; border-bottom:1px dashed var(--line);"><span>${escapeHTML(x.st.name)}</span><b>${x.pct}%</b></div>`).join('')
        : '<small style="color:#16a34a; font-weight:700;">Alhamdulillah, seluruh santri sudah di atas 50%!</small>'}
    </div>
  `);
}

async function setAbsensiRekap(stId, code) {
  if (isPeerReadOnlyMode) return;
  const dayRec = ensureDayHistory(currentDate);
  dayRec.attendance[stId] = code;
  dayRec.touched = true;
  renderTabel();
  await saveState(false);
  bukaRekap('absensi');
}

async function setSemuaHadir() {
  if (isPeerReadOnlyMode) return;
  const dayRec = ensureDayHistory(currentDate);
  state.students.forEach(st => { dayRec.attendance[st.id] = 'H'; });
  dayRec.touched = true;
  renderTabel();
  await saveState(false);
  bukaRekap('absensi');
  showToast('✅ Seluruh murid ditandai Hadir (H).');
}
