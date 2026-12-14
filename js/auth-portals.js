// ==========================================
// INISIALISASI APLIKASI, SETUP & PINTU MASUK
// ==========================================
async function initAppStorage() {
  if (typeof initDraggableFocusExit === 'function') initDraggableFocusExit();
  const savedMedia = await JurnalDB.get('app_media_v21');
  if (savedMedia) {
    localMedia = { ...localMedia, ...savedMedia };
    if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
  }

  const savedState = await JurnalDB.get('app_state_v21');
  if (savedState && savedState.setupDone) {
    state = { ...state, ...savedState };
    if (!state.history) state.history = {};
    if (!state.archives) state.archives = [];
    if (!state.legend) state.legend = { good: 'Lancar', mid: 'Baik', bad: 'Belum lancar', note: 'Absen' };
    terapkanTemaDanUkuran();
    masukKeAplikasi();
  } else {
    terapkanTemaDanUkuran();
    document.getElementById('setupScreen').classList.remove('hidden');
  }
}

async function selesaiSetup() {
  const guru = (document.getElementById('inGuru').value || '').trim();
  const sekolah = (document.getElementById('inSekolah').value || '').trim();
  const kodeLembaga = (document.getElementById('inKodeLembaga').value || '').trim().toUpperCase();
  const kelas = (document.getElementById('inKelas').value || '').trim();
  const pin = (document.getElementById('inPinGuru').value || '').trim();
  const lembagaPin = (document.getElementById('inPinPimpinan').value || '').trim();
  const muridRaw = (document.getElementById('inMurid').value || '').trim();
  const presetKey = document.getElementById('inPresetAwal').value;

  if (!guru || !sekolah || !kodeLembaga || !kelas) {
    alert('Mohon lengkapi Nama Guru, Nama Sekolah, Kode Lembaga, dan Nama Kelas.');
    return;
  }
  if (!/^\d{4,6}$/.test(pin)) {
    alert('PIN Guru wajib diisi 4 sampai 6 digit angka.');
    return;
  }
  if (lembagaPin && !/^\d{4,6}$/.test(lembagaPin)) {
    alert('PIN Pimpinan harus 4 sampai 6 digit angka (atau kosongkan jika belum perlu).');
    return;
  }
  if (!muridRaw) {
    alert('Masukkan minimal 1 nama murid (satu nama per baris).');
    return;
  }

  const studentNames = muridRaw.split('\n').map(n => n.trim()).filter(n => n !== '');
  const students = studentNames.map((name, idx) => ({
    id: Date.now() + idx,
    name,
    nickname: '',
    notes: ''
  }));

  let surahSrc = UMMI_JUZ_DATA[30];
  if (presetKey === 'juz30_pendek') {
    surahSrc = [
      { name: "An-Naba'", ranges: ["1-5", "6-16", "17-20", "21-30", "31-36", "37-40"] },
      { name: "Al-A'la", ranges: ["1-5", "6-10", "11-15", "16-19"] },
      { name: "Al-Ikhlas", ranges: ["1-4"] },
      { name: "Al-Falaq", ranges: ["1-5"] },
      { name: "An-Nas", ranges: ["1-6"] }
    ];
  } else if (presetKey === 'juz29_ummi') {
    surahSrc = UMMI_JUZ_DATA[29];
  } else if (presetKey === 'juz1_ummi') {
    surahSrc = UMMI_JUZ_DATA[1];
  }

  const surahs = surahSrc.map((s, idx) => ({
    id: 's_' + Date.now().toString(36) + '_' + idx,
    name: s.name,
    ranges: [...s.ranges]
  }));

  const cleanKelasCode = kelas.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8);
  const randSuffix = Math.floor(100 + Math.random() * 899);
  const generatedSyncId = `${kodeLembaga.slice(0, 6)}_${cleanKelasCode}_${randSuffix}`;

  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  currentDate = getTodayYMD();

  state = {
    ...state,
    setupDone: true,
    guru,
    sekolah,
    kodeLembaga,
    kelas,
    syncId: generatedSyncId,
    pin,
    lembagaPin,
    allowPeerView: false,
    students,
    surahs,
    history: {
      [currentDate]: { marks: {}, attendance: {}, touched: true }
    },
    updatedAt: Date.now(),
    deviceId: DEVICE_ID
  };

  await saveState(false);
  masukKeAplikasi();
  showToast(`🎉 Jurnal siap! Kode Jurnal Anda: ${generatedSyncId}`, 'online');
}

function masukKeAplikasi() {
  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  document.getElementById('mainApp').classList.remove('hidden');

  perbaruiHeaderUI();
  if (typeof initThreeBg === 'function') initThreeBg(state.bgHeader || 3);
  renderTabel();

  if (!isPeerReadOnlyMode) {
    kirimKeOnlineOtomatis();
  }
}

function perbaruiHeaderUI() {
  const defaultGuruSvg = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";
  document.getElementById('hdrFoto').src = localMedia.photo || defaultGuruSvg;
  document.getElementById('hdrGuru').textContent = state.guru || 'Guru Pengajar';

  const modeBadge = isPeerReadOnlyMode ? ' [Mode Pantau Rekan]' : '';
  document.getElementById('hdrSekolah').textContent = `${state.sekolah || 'Sekolah'} • ${state.kelas || '-'}${modeBadge}`;

  const lblMode = document.getElementById('hdrModeLabel');
  if (lblMode) {
    lblMode.textContent = isPeerReadOnlyMode ? '👁️ PANTAU REKAN' : '📅 TANGGAL REKAP';
  }
  document.getElementById('hdrTanggalBtn').textContent = formatTanggalPendek(currentDate);
}

function kembaliKeHalamanAwal() {
  tutupModal();
  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  document.getElementById('setupScreen').classList.remove('hidden');
}

// ==========================================
// PINTU MASUK 1: LOGIN GURU PENGAJAR
// ==========================================
function bukaModalLoginGuru() {
  showModal('🔑 Masuk Jurnal Guru', `
    <div class="card">
      <div class="form-group">
        <label>Kode Jurnal Kelas</label>
        <input type="text" id="logGuruSyncId" class="form-control" value="${escapeHTML(state.syncId || '')}" placeholder="Contoh: MI_DAF_KELAS4A_123">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>PIN Guru (4–6 Angka)</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="logGuruPin" class="form-control" placeholder="Masukkan PIN Guru">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('logGuruPin', this)">👁️</button>
        </div>
      </div>
    </div>
    <button type="button" class="btn" onclick="eksekusiLoginGuru()">🔓 Buka &amp; Kelola Jurnal</button>
    ${state.setupDone ? `<button type="button" class="btn alt" style="margin-bottom:0;" onclick="tutupModal(); masukKeAplikasi()">📱 Lanjutkan Jurnal Tersimpan di HP Ini</button>` : ''}
  `);
}

async function eksekusiLoginGuru() {
  const syncId = (document.getElementById('logGuruSyncId').value || '').trim();
  const pin = (document.getElementById('logGuruPin').value || '').trim();
  if (!syncId || !pin) { alert('Isi Kode Jurnal dan PIN Guru.'); return; }

  showLoading('Memverifikasi Jurnal Guru...');
  try {
    const row = await tarikDataCloudBySyncId(syncId);
    hideLoading();
    if (!row || !row.payload) {
      alert('Kode Jurnal tidak ditemukan di database D1.');
      return;
    }
    const remote = row.payload;
    if (String(remote.pin || '') !== pin) {
      alert('PIN Guru salah! Periksa kembali PIN Anda.');
      return;
    }
    isPeerReadOnlyMode = false;
    isPimpinanMode = false;
    state = { ...state, ...remote, setupDone: true, deviceId: DEVICE_ID };
    currentDate = getTodayYMD();
    await JurnalDB.set('app_state_v21', state);
    terapkanTemaDanUkuran();
    tutupModal();
    masukKeAplikasi();
    showToast(`✅ Selamat datang kembali, ${state.guru}!`, 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal terhubung ke server: ' + e.message);
  }
}

// ==========================================
// PINTU MASUK 2: DASBOR PIMPINAN LEMBAGA (OTORITAS MUTLAK)
// ==========================================
function bukaModalLoginPimpinan() {
  showModal('🏛️ Dasbor Pimpinan Lembaga', `
    <p style="font-size:12px; color:var(--muted); margin-top:0;">
      Khusus <b>Kepala Sekolah, Ketua Tahfidz, Sekretaris &amp; Bendahara</b> untuk memantau progres hafalan seluruh kelas secara <i>Read-Only</i> (mutlak meskipun saklar rekan dimatikan) serta mengunduh Backup Gabungan.
    </p>
    <div class="card">
      <div class="form-group">
        <label>Kode Lembaga Sekolah</label>
        <input type="text" id="logPimKode" class="form-control" style="text-transform:uppercase;" value="${escapeHTML(state.kodeLembaga || '')}" placeholder="Contoh: MI_DAFA">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>PIN Pimpinan Lembaga</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="logPimPin" class="form-control" placeholder="Masukkan PIN Pimpinan">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('logPimPin', this)">👁️</button>
        </div>
      </div>
    </div>
    <button type="button" class="btn gold" onclick="eksekusiLoginPimpinan()">🏛️ Buka Dasbor Pimpinan</button>
  `);
}

async function eksekusiLoginPimpinan() {
  const kode = (document.getElementById('logPimKode').value || '').trim().toUpperCase();
  const pin = (document.getElementById('logPimPin').value || '').trim();
  if (!kode || !pin) { alert('Masukkan Kode Lembaga dan PIN Pimpinan.'); return; }
  if (!isCloudConfigured()) { alert('URL Worker Cloudflare belum diisi di js/config.js.'); return; }

  showLoading('Memuat seluruh kelas lembaga...');
  try {
    const res = await fetch(`${getCloudBaseUrl()}/list?kode_lembaga=${encodeURIComponent(kode)}`);
    hideLoading();
    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      alert((errData && errData.error) ? errData.error : `Gagal terhubung ke server lembaga (HTTP ${res.status}).`);
      return;
    }

    const data = await res.json();
    const matchedClasses = (data.rows || [])
      .map(r => r.payload)
      .filter(p => p && String(p.kodeLembaga || '').toUpperCase() === kode);

    if (matchedClasses.length === 0) {
      alert(`Tidak ditemukan jurnal kelas dengan Kode Lembaga "${kode}".`);
      return;
    }

    const validPin = matchedClasses.some(p => p.lembagaPin && String(p.lembagaPin) === pin);
    if (!validPin) {
      alert('PIN Pimpinan salah atau belum diatur oleh guru di lembaga ini.');
      return;
    }

    pimpinanClassesCache = matchedClasses;
    currentPimpinanKode = kode;
    isPimpinanMode = true;
    tutupModal();
    renderDasborPimpinan();
  } catch (e) {
    hideLoading();
    alert('Terjadi kesalahan jaringan: ' + e.message);
  }
}

function renderDasborPimpinan() {
  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.remove('hidden');

  const sekolahNama = pimpinanClassesCache[0] ? pimpinanClassesCache[0].sekolah : currentPimpinanKode;
  document.getElementById('pimSekolahTitle').textContent = sekolahNama;
  document.getElementById('pimKodeSub').textContent = `Kode Lembaga: ${currentPimpinanKode} • ${pimpinanClassesCache.length} Kelas Terdaftar`;

  let totalMuridAll = 0;
  let totalMumtazAll = 0;
  let sumAvgPct = 0;

  const classCardsHTML = pimpinanClassesCache.map((cls, idx) => {
    const sts = cls.students || [];
    const surahs = cls.surahs || [];
    let totalCols = 0;
    surahs.forEach(s => { totalCols += (s.ranges || []).length; });

    const dates = Object.keys(cls.history || {}).sort();
    const latestDate = dates.length > 0 ? dates[dates.length - 1] : getTodayYMD();
    const marks = (cls.history && cls.history[latestDate] && cls.history[latestDate].marks) || {};

    let clsPctSum = 0;
    let clsMumtaz = 0;
    sts.forEach(st => {
      let done = 0;
      surahs.forEach(s => {
        (s.ranges || []).forEach((_, rIdx) => {
          const v = marks[`${st.id}_${s.id}_${rIdx}`];
          if (v === 'good' || v === 'mid') done++;
        });
      });
      const pct = totalCols === 0 ? 0 : Math.round((done / totalCols) * 100);
      clsPctSum += pct;
      if (totalCols > 0 && pct === 100) clsMumtaz++;
    });

    const avgCls = sts.length === 0 ? 0 : Math.round(clsPctSum / sts.length);
    totalMuridAll += sts.length;
    totalMumtazAll += clsMumtaz;
    sumAvgPct += avgCls;

    const statusSaklar = cls.allowPeerView
      ? `<span style="color:#16a34a; font-weight:700;">🟢 Terbuka untuk Rekan</span>`
      : `<span style="color:#64748b;">🔒 Privat (Terbuka Khusus Pimpinan)</span>`;

    return `
      <div class="card" style="cursor:pointer;" onclick="bukaDetailKelasPimpinan(${idx})">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <b style="font-size:15px; color:var(--green);">${escapeHTML(cls.kelas)}</b>
            <div style="font-size:12px; color:var(--ink); font-weight:700; margin-top:2px;">👨‍🏫 ${escapeHTML(cls.guru)}</div>
            <div style="font-size:11px; color:var(--muted); margin-top:2px;">
              ${sts.length} Murid &bull; ${clsMumtaz} Mumtaz (100%) &bull; Update: ${formatTanggalPendek(latestDate)}
            </div>
            <div style="font-size:10px; margin-top:3px;">${statusSaklar}</div>
          </div>
          <div style="text-align:right;">
            <span style="font-size:20px; font-weight:900; color:var(--green);">${avgCls}%</span>
            <div style="font-size:10px; color:var(--muted);">Rata-rata</div>
          </div>
        </div>
        <div style="height:7px; background:var(--paper2); border-radius:6px; overflow:hidden; margin-top:8px;">
          <div style="height:100%; width:${avgCls}%; background:var(--green);"></div>
        </div>
      </div>
    `;
  }).join('');

  const avgInstitution = pimpinanClassesCache.length === 0 ? 0 : Math.round(sumAvgPct / pimpinanClassesCache.length);

  document.getElementById('pimpinanBody').innerHTML = `
    <div class="stat-grid" style="grid-template-columns:repeat(3,1fr); gap:7px;">
      <div class="stat-box" style="padding:10px 6px;"><b>${totalMuridAll}</b><small>Total Santri</small></div>
      <div class="stat-box" style="padding:10px 6px;"><b>${avgInstitution}%</b><small>Rata-rata Lembaga</small></div>
      <div class="stat-box" style="padding:10px 6px;"><b>${totalMumtazAll}</b><small>👑 Tuntas 100%</small></div>
    </div>

    <div style="display:flex; gap:8px; margin-bottom:12px;">
      <button type="button" class="btn" style="margin:0; font-size:12px;" onclick="eksporBackupGabunganLembaga()">📦 Backup Gabungan (.json)</button>
      <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="muatUlangDasborPimpinan()">🔄 Segarkan Data</button>
    </div>

    <div style="font-size:12px; font-weight:800; color:var(--green); margin-bottom:8px;">DAFTAR KELAS &amp; HALAQAH (Ketuk untuk Rincian):</div>
    ${classCardsHTML}
  `;
}

async function muatUlangDasborPimpinan() {
  if (!isCloudConfigured()) return;
  showLoading('Menyegarkan data kelas...');
  try {
    const res = await fetch(`${getCloudBaseUrl()}/list?kode_lembaga=${encodeURIComponent(currentPimpinanKode)}`);
    hideLoading();
    if (res.ok) {
      const data = await res.json();
      pimpinanClassesCache = (data.rows || [])
        .map(r => r.payload)
        .filter(p => p && String(p.kodeLembaga || '').toUpperCase() === currentPimpinanKode);
      renderDasborPimpinan();
      showToast('✅ Data dasbor pimpinan diperbarui!', 'online');
    }
  } catch (e) {
    hideLoading();
    showToast('Gagal menyegarkan data.', 'error');
  }
}

function bukaDetailKelasPimpinan(idx) {
  const cls = pimpinanClassesCache[idx];
  if (!cls) return;
  const sts = cls.students || [];
  const surahs = cls.surahs || [];
  let totalCols = 0;
  surahs.forEach(s => { totalCols += (s.ranges || []).length; });

  const dates = Object.keys(cls.history || {}).sort();
  const latestDate = dates.length > 0 ? dates[dates.length - 1] : getTodayYMD();
  const marks = (cls.history && cls.history[latestDate] && cls.history[latestDate].marks) || {};

  const rowsHTML = sts.map((st, i) => {
    let done = 0;
    surahs.forEach(s => {
      (s.ranges || []).forEach((_, rIdx) => {
        const v = marks[`${st.id}_${s.id}_${rIdx}`];
        if (v === 'good' || v === 'mid') done++;
      });
    });
    const pct = totalCols === 0 ? 0 : Math.round((done / totalCols) * 100);
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px dashed var(--line);">
        <div>
          <b style="font-size:13px;">${i + 1}. ${escapeHTML(st.name)} ${pct === 100 && totalCols > 0 ? '👑' : ''}</b>
          <div style="font-size:11px; color:var(--muted);">${done}/${totalCols} bagian ayat tuntas</div>
        </div>
        <span style="font-size:14px; font-weight:900; color:${pct === 100 ? '#d97706' : 'var(--green)'};">${pct}%</span>
      </div>
    `;
  }).join('');

  showModal(`🏛️ Rincian Kelas: ${cls.kelas}`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:14px; color:var(--th-surah-ink);">Guru Pembimbing: ${escapeHTML(cls.guru)}</b>
      <div style="font-size:11px; color:var(--ink); margin-top:3px;">
        Kode Jurnal: <b>${escapeHTML(cls.syncId)}</b> &bull; Pembaruan Terakhir: <b>${formatTanggalIndo(latestDate)}</b>
      </div>
    </div>
    <div class="card">${rowsHTML || '<p style="font-size:12px;">Belum ada data murid.</p>'}</div>
  `);
}

function eksporBackupGabunganLembaga() {
  const bundle = {
    type: 'BACKUP_GABUNGAN_LEMBAGA',
    version: APP_VERSION,
    kodeLembaga: currentPimpinanKode,
    exportedAt: new Date().toISOString(),
    totalClasses: pimpinanClassesCache.length,
    classes: pimpinanClassesCache
  };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  unduhManualBlob(blob, `Backup_Lembaga_${currentPimpinanKode}_${getTodayYMD()}.json`, '📦 Backup gabungan seluruh kelas berhasil diunduh!');
}

function keluarDariPimpinan() {
  isPimpinanMode = false;
  pimpinanClassesCache = [];
  kembaliKeHalamanAwal();
}

// ==========================================
// PINTU MASUK 3: PANTAU REKAN GURU (PILIH LANGSUNG DARI DAFTAR - TANPA PIN)
// ==========================================
async function bukaModalLoginRekan() {
  showModal('🤝 Pantau Rekan Guru (Read-Only)', `
    <p style="font-size:12px; color:var(--muted); margin-top:0;">
      Pilih langsung dari daftar jurnal guru yang telah menyalakan <b>Saklar Pantau Rekan (ON)</b> untuk saling menyemangati. Tanpa PIN &amp; aman (hanya lihat).
    </p>
    <div id="peerListContainer" style="text-align:center; padding:24px 10px; color:var(--muted); font-size:13px;">
      ⏳ Memuat daftar rekan guru yang membuka akses pantau...
    </div>
  `);

  try {
    if (!isCloudConfigured()) {
      throw new Error('URL Worker Cloudflare belum diisi di js/config.js.');
    }
    const res = await fetch(`${getCloudBaseUrl()}/peers`);
    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error((errData && errData.error) ? errData.error : `Gagal terhubung ke server (HTTP ${res.status}).`);
    }

    const data = await res.json();
    peerClassesCache = (data.rows || [])
      .map(r => r.payload)
      .filter(p => p && p.setupDone && p.allowPeerView === true)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    renderDaftarRekanModal('');
  } catch (e) {
    const box = document.getElementById('peerListContainer');
    if (box) {
      box.innerHTML = `
        <div class="card" style="color:#b91c1c; text-align:center;">
          <b>⚠️ Gagal Memuat Daftar Rekan</b>
          <p style="font-size:12px; color:var(--muted); margin:6px 0 10px 0;">${escapeHTML(e.message)}</p>
          <button type="button" class="btn-small" onclick="bukaModalLoginRekan()">🔄 Coba Lagi</button>
        </div>
      `;
    }
  }
}

function renderDaftarRekanModal(keyword = '') {
  const box = document.getElementById('peerListContainer');
  if (!box) return;

  const q = keyword.trim().toLowerCase();
  const filtered = peerClassesCache
    .map((cls, origIdx) => ({ cls, origIdx }))
    .filter(({ cls }) => {
      if (!q) return true;
      return (cls.guru || '').toLowerCase().includes(q) ||
             (cls.kelas || '').toLowerCase().includes(q) ||
             (cls.sekolah || '').toLowerCase().includes(q);
    });

  const searchBarHTML = `
    <div style="margin-bottom:10px; text-align:left;">
      <input type="search" class="form-control" value="${escapeHTML(keyword)}"
        placeholder="🔍 Cari nama guru, kelas, atau sekolah..."
        oninput="renderDaftarRekanModal(this.value)">
    </div>
  `;

  if (filtered.length === 0) {
    box.innerHTML = `
      ${peerClassesCache.length > 0 ? searchBarHTML : ''}
      <div class="card" style="text-align:center; padding:18px 12px;">
        <div style="font-size:28px; margin-bottom:6px;">🔒</div>
        <b style="font-size:13px; color:var(--ink);">Belum Ada Rekan Guru yang Membuka Akses</b>
        <p style="font-size:11px; color:var(--muted); margin:6px 0 0 0; line-height:1.5;">
          ${peerClassesCache.length > 0
            ? 'Tidak ada nama guru atau sekolah yang cocok dengan pencarian Anda.'
            : 'Saat ini belum ada guru yang menyalakan saklar Pantau Rekan ke posisi ON di menu Setelan.'}
        </p>
      </div>
    `;
    return;
  }

  const cardsHTML = filtered.map(({ cls, origIdx }) => {
    const dates = Object.keys(cls.history || {}).sort();
    const latestDate = dates.length > 0 ? dates[dates.length - 1] : getTodayYMD();
    const muridCount = (cls.students || []).length;

    return `
      <div class="card" style="text-align:left; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px;"
        onclick="pilihRekanDariDaftar(${origIdx})">
        <div style="min-width:0; flex:1;">
          <b style="font-size:14px; color:var(--green); display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
            👨‍🏫 ${escapeHTML(cls.guru)}
          </b>
          <div style="font-size:12px; font-weight:700; color:var(--ink); margin-top:2px;">
            ${escapeHTML(cls.kelas)} &bull; ${escapeHTML(cls.sekolah)}
          </div>
          <div style="font-size:10px; color:var(--muted); margin-top:2px;">
            ${muridCount} Murid &bull; Update: ${formatTanggalPendek(latestDate)}
          </div>
        </div>
        <span style="background:#dcfce7; color:#15803d; font-size:11px; font-weight:800; padding:6px 10px; border-radius:10px; flex-shrink:0;">
          👁️ Lihat ›
        </span>
      </div>
    `;
  }).join('');

  box.innerHTML = `${searchBarHTML}${cardsHTML}`;
}

function pilihRekanDariDaftar(origIdx) {
  const remote = peerClassesCache[origIdx];
  if (!remote) return;

  isPeerReadOnlyMode = true;
  isPimpinanMode = false;
  state = { ...state, ...remote, setupDone: true };
  const dates = Object.keys(state.history || {}).sort();
  currentDate = dates.length > 0 ? dates[dates.length - 1] : getTodayYMD();

  terapkanTemaDanUkuran();
  tutupModal();
  masukKeAplikasi();
  showToast(`🤝 Memantau jurnal ${state.guru} (Mode Read-Only)`);
}
