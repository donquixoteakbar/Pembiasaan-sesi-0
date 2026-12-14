// ==========================================
// 1. INISIALISASI LAYAR AWAL & SESI CEPAT
// ==========================================
function renderLayarAwal() {
  document.getElementById('welcomeScreen').classList.remove('hidden');
  document.getElementById('appMain').classList.add('hidden');
  document.getElementById('pimpinanDashboard').classList.add('hidden');
  document.getElementById('welcomeMainMenu').classList.remove('hidden');
  document.getElementById('wizardContainer').classList.add('hidden');

  const verEl = document.getElementById('welcomeVerLabel');
  if (verEl) verEl.textContent = APP_VERSION;

  const resumeBox = document.getElementById('quickResumeBox');
  if (resumeBox) {
    if (state && state.setupDone && state.guru) {
      const kInfo = parseKelasValue(state.kelas);
      const kLabel = formatKelasLengkap(kInfo.tingkat, kInfo.rombel).short;
      resumeBox.classList.remove('hidden');
      resumeBox.innerHTML = `
        <div class="quick-resume-card">
          <div style="min-width:0; flex:1;">
            <span style="font-size:10px; font-weight:900; color:var(--green); text-transform:uppercase;">📌 Jurnal Tersimpan di HP Ini</span>
            <b style="display:block; font-size:14px; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(state.guru)}</b>
            <small style="font-size:11px; color:var(--muted);">Kelas ${escapeHTML(kLabel)} &bull; ${escapeHTML(state.sekolah || '')}</small>
          </div>
          <button type="button" class="btn-small" style="padding:9px 12px; font-size:12px;" onclick="lanjutkanSesiTersimpan()">Lanjut ▶</button>
        </div>
      `;
    } else {
      resumeBox.classList.add('hidden');
      resumeBox.innerHTML = '';
    }
  }
}

function lanjutkanSesiTersimpan() {
  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  masukKeAplikasi();
}

function kembaliKeHalamanAwal() {
  tutupModal();
  if (document.body.classList.contains('fullscreen-mode')) {
    document.body.classList.remove('fullscreen-mode');
  }
  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  renderLayarAwal();
}

function keluarModePantau() {
  if (isPimpinanMode && currentPimpinanKode && currentLeaderAccount) {
    isPeerReadOnlyMode = false;
    document.getElementById('appMain').classList.add('hidden');
    bukaDasborPimpinan(currentPimpinanKode, currentLeaderAccount);
  } else {
    kembaliKeHalamanAwal();
  }
}

// ==========================================
// 2. WIZARD PENDAFTARAN JURNAL KELAS BARU (4 LANGKAH BERTAHAP)
// ==========================================
let wizardDraft = {
  step: 1,
  guru: '',
  guruAvatarCode: 'cowok/couple_02_cowok_koko_putih_peci_hitam.png',
  guruCustomPhoto: '',
  sekolah: '',
  tingkat: '1',
  rombel: 'H',
  kodeLembaga: '',
  syncId: '',
  pin: '',
  allowPeerView: true,
  studentsText: '',
  presetMode: 'juz30_all'
};

function bukaWizardDaftarBaru() {
  const randCode = Math.random().toString(36).substring(2, 6).toUpperCase();
  wizardDraft = {
    step: 1,
    guru: '',
    guruAvatarCode: 'cowok/couple_02_cowok_koko_putih_peci_hitam.png',
    guruCustomPhoto: '',
    sekolah: '',
    tingkat: '1',
    rombel: 'H',
    kodeLembaga: '',
    syncId: `JRN-1H-${randCode}`,
    pin: '',
    allowPeerView: true,
    studentsText: '',
    presetMode: 'juz30_all'
  };

  document.getElementById('welcomeMainMenu').classList.add('hidden');
  const qBox = document.getElementById('quickResumeBox');
  if (qBox) qBox.classList.add('hidden');
  document.getElementById('wizardContainer').classList.remove('hidden');
  renderWizardStep(1);
}

function batalWizardDaftarBaru() {
  renderLayarAwal();
}

function simpanInputWizardSementara() {
  const s = wizardDraft.step;
  if (s === 1) {
    const g = document.getElementById('wizGuru');
    const sk = document.getElementById('wizSekolah');
    const tk = document.getElementById('wizKelas_tingkat');
    const rb = document.getElementById('wizKelas_rombel');
    if (g) wizardDraft.guru = g.value.trim();
    if (sk) wizardDraft.sekolah = sk.value.trim();
    if (tk) wizardDraft.tingkat = tk.value;
    if (rb) {
      wizardDraft.rombel = rb.value;
      const randSuffix = (wizardDraft.syncId.split('-')[2] || Math.random().toString(36).substring(2, 6).toUpperCase());
      wizardDraft.syncId = `JRN-${wizardDraft.tingkat}${wizardDraft.rombel}-${randSuffix}`;
    }
  } else if (s === 2) {
    const kl = document.getElementById('wizKodeLembaga');
    const si = document.getElementById('wizSyncId');
    const pn = document.getElementById('wizPinGuru');
    const ap = document.getElementById('wizAllowPeer');
    if (kl) wizardDraft.kodeLembaga = kl.value.trim().toUpperCase();
    if (si) wizardDraft.syncId = si.value.trim().toUpperCase();
    if (pn) wizardDraft.pin = pn.value.trim();
    if (ap) wizardDraft.allowPeerView = ap.checked;
  } else if (s === 3) {
    const st = document.getElementById('wizStudentsText');
    if (st) wizardDraft.studentsText = st.value;
  } else if (s === 4) {
    const pm = document.querySelector('input[name="wizPresetSurah"]:checked');
    if (pm) wizardDraft.presetMode = pm.value;
  }
}

function navigasiWizard(targetStep) {
  simpanInputWizardSementara();

  // Validasi langkah sebelum maju
  if (targetStep > wizardDraft.step) {
    if (wizardDraft.step === 1) {
      if (!wizardDraft.guru) { alert('Silakan isi Nama Guru Pembimbing terlebih dahulu.'); return; }
      if (!wizardDraft.sekolah) { alert('Silakan isi Nama Sekolah / Madrasah terlebih dahulu.'); return; }
    } else if (wizardDraft.step === 2) {
      if (!wizardDraft.kodeLembaga) { alert('Silakan isi Kode Lembaga Sekolah (contoh: MIPDF).'); return; }
      if (!wizardDraft.syncId) { alert('Kode Jurnal Kelas tidak boleh kosong.'); return; }
      if (!/^\d{4,6}$/.test(wizardDraft.pin)) { alert('PIN Guru harus berupa 4 sampai 6 digit angka.'); return; }
    } else if (wizardDraft.step === 3) {
      const lines = wizardDraft.studentsText.split('\n').map(x => x.trim()).filter(Boolean);
      if (lines.length === 0) { alert('Masukkan minimal 1 nama santri / murid terlebih dahulu.'); return; }
    }
  }

  renderWizardStep(targetStep);
}

function bukaPemilihAvatarWizard() {
  simpanInputWizardSementara();
  const cardsHTML = (DEFAULT_AVATARS || []).map(av => {
    const badgeColor = av.gender === 'cowok' ? '#0284c7' : '#db2777';
    const src = getAvatarImageSrc(av.file);
    return `
      <button type="button" onclick="pilihAvatarUntukWizard('${av.file}')"
        style="background:#fff; border:1.5px solid var(--line); border-radius:12px; padding:8px 6px; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:4px;">
        <img src="${src}" style="width:64px; height:64px; border-radius:50%; object-fit:cover; border:2px solid ${badgeColor};">
        <div style="font-size:10px; font-weight:700; color:#1e293b;">${escapeHTML(av.theme)}</div>
      </button>
    `;
  }).join('');

  showModal('🎭 Pilih Avatar Profil Guru', `
    <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">
      ${cardsHTML}
    </div>
  `, { center: true });
}

function pilihAvatarUntukWizard(relFile) {
  wizardDraft.guruAvatarCode = relFile;
  wizardDraft.guruCustomPhoto = '';
  tutupModal();
  renderWizardStep(1);
}

function renderWizardStep(stepNum) {
  wizardDraft.step = stepNum;
  const box = document.getElementById('wizardContainer');
  if (!box) return;

  const pct = stepNum * 25;
  const kInfo = formatKelasLengkap(wizardDraft.tingkat, wizardDraft.rombel);

  let stepBody = '';

  if (stepNum === 1) {
    const avSrc = wizardDraft.guruCustomPhoto || getAvatarImageSrc(wizardDraft.guruAvatarCode);
    stepBody = `
      <h3 class="wiz-title">Langkah 1: Identitas Guru &amp; Kelas</h3>
      <p class="wiz-desc">Lengkapi nama pembimbing, nama lembaga, serta pilih kelas yang Anda ampu.</p>

      <div style="display:flex; align-items:center; gap:12px; background:var(--bg); padding:10px; border-radius:12px; margin-bottom:10px;">
        <img src="${avSrc}" style="width:54px; height:54px; border-radius:50%; object-fit:cover; border:2px solid var(--green); background:#fff;">
        <div>
          <div style="font-size:11px; font-weight:800; color:var(--ink); margin-bottom:4px;">Foto / Avatar Pembimbing</div>
          <button type="button" class="btn-small" onclick="bukaPemilihAvatarWizard()">🎭 Ganti Avatar 3D</button>
        </div>
      </div>

      <div class="form-group">
        <label>Nama Guru Pembimbing *</label>
        <input type="text" id="wizGuru" class="form-control" value="${escapeHTML(wizardDraft.guru)}" placeholder="Contoh: Ustadz Ali Akbar, S.Pd.">
      </div>

      <div class="form-group">
        <label>Nama Sekolah / Madrasah *</label>
        <input type="text" id="wizSekolah" class="form-control" value="${escapeHTML(wizardDraft.sekolah)}" placeholder="Contoh: MI Plus Darul Falah">
      </div>

      <div class="form-group" style="margin-bottom:0;">
        <label>Pilih Tingkat &amp; Rombel Kelas *</label>
        ${buatHtmlPilihKelas('wizKelas', kInfo.short)}
      </div>

      <div class="wiz-nav-row">
        <button type="button" class="btn alt" style="margin:0; flex:1;" onclick="batalWizardDaftarBaru()">✕ Batal</button>
        <button type="button" class="btn" style="margin:0; flex:1.5;" onclick="navigasiWizard(2)">Selanjutnya ▶</button>
      </div>
    `;
  } else if (stepNum === 2) {
    stepBody = `
      <h3 class="wiz-title">Langkah 2: Kode Jurnal &amp; PIN</h3>
      <p class="wiz-desc">Kode ini dipakai untuk menyimpan data otomatis ke Cloud agar aman jika ganti HP.</p>

      <div class="form-group">
        <label>Kode Lembaga Sekolah (Singkatan) *</label>
        <input type="text" id="wizKodeLembaga" class="form-control" style="text-transform:uppercase;" value="${escapeHTML(wizardDraft.kodeLembaga)}" placeholder="Contoh: MIPDF">
        <small style="font-size:10px; color:var(--muted);">* Samakan dengan guru lain di sekolah Anda agar terhubung ke Dasbor Pimpinan.</small>
      </div>

      <div class="form-group">
        <label>Kode Jurnal Kelas Anda *</label>
        <input type="text" id="wizSyncId" class="form-control" style="text-transform:uppercase; font-weight:900; color:var(--green-dark);" value="${escapeHTML(wizardDraft.syncId)}">
      </div>

      <div class="form-group">
        <label>Buat PIN Guru (4–6 Angka) *</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="wizPinGuru" class="form-control" value="${escapeHTML(wizardDraft.pin)}" placeholder="Contoh: 1234">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('wizPinGuru', this)">👁️</button>
        </div>
      </div>

      <div class="card" style="padding:10px; margin-bottom:0; background:var(--bg);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <b style="font-size:12px;">🤝 Izinkan Rekan Guru Memantau</b>
            <small style="display:block; font-size:10.5px; color:var(--muted);">Rekan sejawat dapat melihat progres tanpa mengubah nilai.</small>
          </div>
          <label class="ios-switch">
            <input type="checkbox" id="wizAllowPeer" ${wizardDraft.allowPeerView ? 'checked' : ''}>
            <span class="ios-slider"></span>
          </label>
        </div>
      </div>

      <div class="wiz-nav-row">
        <button type="button" class="btn alt" style="margin:0; flex:1;" onclick="navigasiWizard(1)">◀ Kembali</button>
        <button type="button" class="btn" style="margin:0; flex:1.5;" onclick="navigasiWizard(3)">Selanjutnya ▶</button>
      </div>
    `;
  } else if (stepNum === 3) {
    const countNow = wizardDraft.studentsText.split('\n').map(x => x.trim()).filter(Boolean).length;
    stepBody = `
      <h3 class="wiz-title">Langkah 3: Daftar Nama Santri</h3>
      <p class="wiz-desc">Ketik atau tempel (paste) daftar nama santri, satu nama per baris.</p>

      <div class="form-group" style="margin-bottom:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <label style="margin:0;">Daftar Nama Santri / Murid *</label>
          <span id="wizStudentCounter" style="font-size:11px; font-weight:800; color:var(--green);">${countNow} santri</span>
        </div>
        <textarea id="wizStudentsText" class="form-control" style="min-height:150px; line-height:1.5;"
          oninput="const n=this.value.split('\\n').map(x=>x.trim()).filter(Boolean).length; document.getElementById('wizStudentCounter').textContent=n+' santri';"
          placeholder="Ahmad Zaki&#10;Aisyah Humaira&#10;Muhammad Faiz&#10;Siti Fatimah">${escapeHTML(wizardDraft.studentsText)}</textarea>
      </div>

      <div class="wiz-nav-row">
        <button type="button" class="btn alt" style="margin:0; flex:1;" onclick="navigasiWizard(2)">◀ Kembali</button>
        <button type="button" class="btn" style="margin:0; flex:1.5;" onclick="navigasiWizard(4)">Selanjutnya ▶</button>
      </div>
    `;
  } else if (stepNum === 4) {
    const totalSantri = wizardDraft.studentsText.split('\n').map(x => x.trim()).filter(Boolean).length;
    stepBody = `
      <h3 class="wiz-title">Langkah 4: Target Surah &amp; Konfirmasi</h3>
      <p class="wiz-desc">Pilih paket target hafalan awal (bisa ditambah/diubah kapan saja di Setelan).</p>

      <div class="card" style="padding:10px; background:var(--th-surah); border-color:var(--green);">
        <div style="font-size:11px; color:var(--th-surah-ink); line-height:1.5;">
          <b>Ringkasan Jurnal Baru:</b><br>
          &bull; Guru: <b>${escapeHTML(wizardDraft.guru)}</b><br>
          &bull; Kelas: <b>${escapeHTML(kInfo.labelLansia)}</b><br>
          &bull; Kode Jurnal: <b>${escapeHTML(wizardDraft.syncId)}</b> (PIN: <b>${escapeHTML(wizardDraft.pin)}</b>)<br>
          &bull; Jumlah Santri: <b>${totalSantri} murid</b>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:0;">
        <label>Pilih Target Surah Awal:</label>
        <label class="preset-chk" style="margin-bottom:6px;">
          <input type="radio" name="wizPresetSurah" value="juz30_all" ${wizardDraft.presetMode === 'juz30_all' ? 'checked' : ''}>
          <div>
            <b>📖 Juz 30 Lengkap (Metode Ummi)</b>
            <small style="display:block; font-size:10px; color:var(--muted);">An-Naba' sampai An-Nas lengkap dengan blok ayat</small>
          </div>
        </label>
        <label class="preset-chk" style="margin-bottom:6px;">
          <input type="radio" name="wizPresetSurah" value="juz30_pendek" ${wizardDraft.presetMode === 'juz30_pendek' ? 'checked' : ''}>
          <div>
            <b>🌱 Juz 30 Surah Pendek (Ad-Duha – An-Nas)</b>
            <small style="display:block; font-size:10px; color:var(--muted);">Cocok untuk kelas bawah / pemula</small>
          </div>
        </label>
        <label class="preset-chk">
          <input type="radio" name="wizPresetSurah" value="empty" ${wizardDraft.presetMode === 'empty' ? 'checked' : ''}>
          <div>
            <b>⚙️ Atur Manual Nanti di Menu Setelan</b>
            <small style="display:block; font-size:10px; color:var(--muted);">Pilih dari Bank Juz 1–30 setelah masuk tabel</small>
          </div>
        </label>
      </div>

      <div class="wiz-nav-row">
        <button type="button" class="btn alt" style="margin:0; flex:1;" onclick="navigasiWizard(3)">◀ Kembali</button>
        <button type="button" class="btn gold" style="margin:0; flex:1.6;" onclick="selesaikanWizardDaftarBaru()">🚀 Buka Jurnal</button>
      </div>
    `;
  }

  box.innerHTML = `
    <div class="wiz-card">
      <div class="wiz-top-bar">
        <span class="wiz-step-badge">Langkah ${stepNum} dari 4</span>
        <span style="font-size:11px; font-weight:800; color:var(--muted);">${pct}%</span>
      </div>
      <div class="wiz-progress-track">
        <div class="wiz-progress-fill" style="width:${pct}%;"></div>
      </div>
      ${stepBody}
    </div>
  `;
}

async function selesaikanWizardDaftarBaru() {
  simpanInputWizardSementara();
  showLoading('Menyiapkan jurnal kelas baru...');

  try {
    const kInfo = formatKelasLengkap(wizardDraft.tingkat, wizardDraft.rombel);
    const names = wizardDraft.studentsText.split('\n').map(x => x.trim()).filter(Boolean);
    const baseTime = Date.now();

    const students = names.map((nm, idx) => ({
      id: baseTime + idx + 1,
      name: nm,
      nickname: '',
      notes: '',
      avatarCode: ''
    }));

    let surahs = [];
    const juz30List = (typeof UMMI_JUZ_DATA !== 'undefined' && UMMI_JUZ_DATA[30]) ? UMMI_JUZ_DATA[30] : [];
    if (wizardDraft.presetMode === 'juz30_all' && juz30List.length > 0) {
      surahs = juz30List.map((item, i) => ({
        id: 's_' + (baseTime + i).toString(36),
        name: item.name,
        ranges: [...item.ranges]
      }));
    } else if (wizardDraft.presetMode === 'juz30_pendek' && juz30List.length > 0) {
      const startIdx = juz30List.findIndex(x => x.name.toLowerCase().includes('duha'));
      const sliceList = startIdx >= 0 ? juz30List.slice(startIdx) : juz30List.slice(-22);
      surahs = sliceList.map((item, i) => ({
        id: 's_' + (baseTime + i).toString(36),
        name: item.name,
        ranges: [...item.ranges]
      }));
    }

    currentDate = getTodayYMD();
    isPeerReadOnlyMode = false;
    isPimpinanMode = false;

    state = {
      ...state,
      setupDone: true,
      guru: wizardDraft.guru,
      guruAvatarCode: wizardDraft.guruAvatarCode || '',
      sekolah: wizardDraft.sekolah,
      kelas: kInfo.short,
      kodeLembaga: wizardDraft.kodeLembaga,
      syncId: wizardDraft.syncId,
      pin: wizardDraft.pin,
      allowPeerView: !!wizardDraft.allowPeerView,
      students,
      surahs,
      history: { [currentDate]: { marks: {}, attendance: {}, touched: true } },
      archives: [],
      updatedAt: Date.now(),
      deviceId: DEVICE_ID
    };

    if (wizardDraft.guruAvatarCode) {
      localMedia.photo = getAvatarImageSrc(wizardDraft.guruAvatarCode);
    }
    await JurnalDB.set('app_media_v21', localMedia);

    if (state.kodeLembaga) {
      await sinkronkanKopDanPengumumanLembaga(state.kodeLembaga);
    }

    await saveState(false);
    hideLoading();
    masukKeAplikasi();
    showToast('🎉 Jurnal kelas berhasil dibuat! Catat Kode Jurnal & PIN Anda.', 'online');

    // Unduh & simpan cache offline ayat surah di latar belakang agar hemat kuota
    setTimeout(() => {
      if (typeof precacheSurahsForMushaf === 'function') precacheSurahsForMushaf(state.surahs);
    }, 1500);
  } catch (err) {
    hideLoading();
    alert('Gagal membuat jurnal: ' + err.message);
  }
}

// ==========================================
// 3. MASUK GURU (KODE JURNAL & PIN)
// ==========================================
function bukaModalMasukGuru() {
  showModal('🔑 Masuk ke Jurnal Kelas', `
    <div class="card">
      <p style="font-size:12px; color:var(--muted); margin-top:0;">
        Masukkan <b>Kode Jurnal Kelas</b> dan <b>PIN Guru</b> untuk memuat seluruh data penilaian, avatar, dan tanda tangan dari Cloud.
      </p>
      <div class="form-group">
        <label>Kode Jurnal Kelas</label>
        <input type="text" id="loginSyncId" class="form-control" style="text-transform:uppercase; font-weight:800;"
          value="${escapeHTML(state.syncId || '')}" placeholder="Contoh: JRN-1H-XXXX">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>PIN Guru (4–6 Angka)</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="loginPinGuru" class="form-control" placeholder="Masukkan PIN Anda">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('loginPinGuru', this)">👁️</button>
        </div>
      </div>
    </div>

    <button type="button" class="btn" style="margin-bottom:0;" onclick="prosesMasukGuru()">🚀 Masuk Sekarang</button>
  `, { center: true });
}

async function prosesMasukGuru() {
  const syncId = (document.getElementById('loginSyncId').value || '').trim().toUpperCase();
  const pin = (document.getElementById('loginPinGuru').value || '').trim();

  if (!syncId || !pin) {
    alert('Isi Kode Jurnal dan PIN Guru terlebih dahulu.');
    return;
  }

  showLoading('Menghubungkan ke database Cloud...');
  try {
    const row = await tarikDataCloudBySyncId(syncId);
    if (!row || !row.payload) {
      hideLoading();
      alert(`Kode Jurnal "${syncId}" tidak ditemukan di server.`);
      return;
    }

    const remote = row.payload;
    if (String(remote.pin || '') !== pin) {
      hideLoading();
      alert('PIN Guru salah! Silakan periksa kembali.');
      return;
    }

    isPeerReadOnlyMode = false;
    isPimpinanMode = false;
    state = { ...state, ...remote, setupDone: true, deviceId: DEVICE_ID };
    await pulihkanMediaDariCloud(remote);

    if (state.kodeLembaga) {
      await sinkronkanKopDanPengumumanLembaga(state.kodeLembaga);
    }

    await JurnalDB.set('app_state_v21', state);
    hideLoading();
    tutupModal();
    masukKeAplikasi();
    showToast(`✅ Selamat datang kembali, ${state.guru}!`, 'online');
  } catch (err) {
    hideLoading();
    alert('Gagal masuk: ' + err.message);
  }
}

// ==========================================
// 4. PANTAU REKAN GURU (READ-ONLY)
// ==========================================
async function bukaModalPantauRekan() {
  showModal('🤝 Pantau Rekan Guru (Read-Only)', `
    <div class="card">
      <label style="font-size:11px; font-weight:800; color:var(--green); display:block; margin-bottom:4px;">Cari Cepat Berdasarkan Kode Jurnal Rekan</label>
      <div style="display:flex; gap:6px;">
        <input type="text" id="inpPeerDirectCode" class="form-control" style="text-transform:uppercase;" placeholder="Contoh: JRN-2WB-ABCD">
        <button type="button" class="btn-small" style="padding:0 14px;" onclick="bukaJurnalRekanByCode(document.getElementById('inpPeerDirectCode').value)">Buka</button>
      </div>
    </div>

    <div style="font-size:11px; font-weight:800; color:var(--muted); margin:8px 0 6px 0;">DAFTAR GURU YANG MEMBUKA AKSES PANTAU:</div>
    <div id="peerListContainer">
      <div style="text-align:center; padding:18px; font-size:12px; color:var(--muted);">⏳ Memuat daftar kelas rekan...</div>
    </div>
  `);

  try {
    if (!isCloudConfigured()) throw new Error('Server Cloud belum dikonfigurasi.');
    const res = await fetch(`${getCloudBaseUrl()}/peers`);
    const data = await res.json();
    peerClassesCache = (data && data.rows) || [];

    const cont = document.getElementById('peerListContainer');
    if (!cont) return;

    if (peerClassesCache.length === 0) {
      cont.innerHTML = `<div class="card" style="font-size:12px; color:var(--muted); text-align:center;">Belum ada rekan guru yang menyalakan saklar Pantau Rekan.</div>`;
      return;
    }

    cont.innerHTML = peerClassesCache.map((r, idx) => {
      const p = r.payload || {};
      const kParsed = parseKelasValue(p.kelas);
      const kInfo = formatKelasLengkap(kParsed.tingkat, kParsed.rombel);
      return `
        <div class="card" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div style="min-width:0; flex:1;">
            <b style="font-size:13px; color:var(--ink); display:block;">${escapeHTML(p.guru || 'Guru')}</b>
            <div style="font-size:11px; color:var(--green); font-weight:700;">${escapeHTML(kInfo.labelLansia)}</div>
            <small style="font-size:10.5px; color:var(--muted);">${escapeHTML(p.sekolah || '-')} &bull; ${(p.students || []).length} santri</small>
          </div>
          <button type="button" class="btn-small" onclick="bukaJurnalRekanDariCache(${idx})">👁️ Pantau</button>
        </div>
      `;
    }).join('');
  } catch (e) {
    const cont = document.getElementById('peerListContainer');
    if (cont) cont.innerHTML = `<div class="card" style="color:#b91c1c; font-size:12px;">Gagal memuat daftar rekan: ${escapeHTML(e.message)}</div>`;
  }
}

function bukaJurnalRekanDariCache(idx) {
  const row = peerClassesCache[idx];
  if (!row || !row.payload) return;
  aktifkanTampilanReadOnlyKelas(row.payload, false);
}

async function bukaJurnalRekanByCode(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return;
  showLoading('Membuka jurnal rekan...');
  try {
    const row = await tarikDataCloudBySyncId(clean);
    hideLoading();
    if (!row || !row.payload) {
      alert('Kode Jurnal tidak ditemukan.');
      return;
    }
    if (!row.allow_peer && !row.payload.allowPeerView) {
      alert('Guru pemilik jurnal ini tidak mengaktifkan izin Pantau Rekan.');
      return;
    }
    aktifkanTampilanReadOnlyKelas(row.payload, false);
  } catch (e) {
    hideLoading();
    alert('Gagal membuka jurnal: ' + e.message);
  }
}

async function aktifkanTampilanReadOnlyKelas(remotePayload, fromPimpinan = false) {
  isPeerReadOnlyMode = true;
  isPimpinanMode = !!fromPimpinan;
  state = { ...state, ...remotePayload, setupDone: true };
  await pulihkanMediaDariCloud(remotePayload);
  tutupModal();
  masukKeAplikasi();
}

// ==========================================
// 5. PINTU RAHASIA PORTAL PIMPINAN (KETUK LOGO/JUDUL 5X)
// ==========================================
let secretTapCount = 0;
let secretTapTimer = null;

function handleSecretLeaderTap() {
  secretTapCount++;
  clearTimeout(secretTapTimer);
  secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 2500);

  if (secretTapCount >= 5) {
    secretTapCount = 0;
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    bukaModalRahasiaPimpinan('login');
  }
}

function bukaModalRahasiaPimpinan(tab = 'login') {
  const jabatanOpts = JABATAN_PIMPINAN_LIST.map(j => `<option value="${escapeHTML(j)}">${escapeHTML(j)}</option>`).join('');

  const loginTabHTML = `
    <div class="card">
      <div class="form-group">
        <label>Nama Anda</label>
        <input type="text" id="pimLoginNama" class="form-control" placeholder="Contoh: H. Ahmad Fauzi, M.Pd.">
      </div>
      <div class="form-group">
        <label>Jabatan Pimpinan</label>
        <select id="pimLoginJabatan" class="form-control">${jabatanOpts}</select>
      </div>
      <div class="form-group">
        <label>Kode Lembaga Sekolah</label>
        <input type="text" id="pimLoginKode" class="form-control" style="text-transform:uppercase; font-weight:800;"
          value="${escapeHTML(state.kodeLembaga || '')}" placeholder="Contoh: MIPDF">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>PIN Pimpinan Lembaga (4–6 Angka)</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="pimLoginPin" class="form-control" placeholder="Masukkan PIN Pimpinan">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('pimLoginPin', this)">👁️</button>
        </div>
      </div>
    </div>
    <button type="button" class="btn" style="background:#1e3a8a; margin-bottom:0;" onclick="prosesMasukPimpinan()">🏛️ Masuk Dasbor Pimpinan</button>
  `;

  const regTabHTML = `
    <div class="card">
      <p style="font-size:11px; color:var(--muted); margin-top:0;">
        Daftarkan akun pimpinan lembaga (Kepala Madrasah, Koordinator Tahfidz, Sekretaris, atau Bendahara) agar tercatat di Tim Pimpinan.
      </p>
      <div class="form-group">
        <label>Nama Lengkap Pimpinan *</label>
        <input type="text" id="pimRegNama" class="form-control" placeholder="Nama lengkap & gelar">
      </div>
      <div class="form-group">
        <label>Jabatan di Lembaga *</label>
        <select id="pimRegJabatan" class="form-control">${jabatanOpts}</select>
      </div>
      <div class="form-group">
        <label>Nama Sekolah / Madrasah *</label>
        <input type="text" id="pimRegSekolah" class="form-control" placeholder="Contoh: MI Plus Darul Falah">
      </div>
      <div class="form-group">
        <label>Kode Lembaga (Harus sama dengan kode kelas guru) *</label>
        <input type="text" id="pimRegKode" class="form-control" style="text-transform:uppercase; font-weight:800;" placeholder="Contoh: MIPDF">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>PIN Pimpinan (4–6 Angka) *</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="pimRegPin" class="form-control" placeholder="Buat / masukkan PIN lembaga">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('pimRegPin', this)">👁️</button>
        </div>
      </div>
    </div>
    <button type="button" class="btn gold" style="margin-bottom:0;" onclick="prosesDaftarPimpinan()">✨ Daftarkan &amp; Buka Dasbor</button>
  `;

  showModal('🏛️ Portal Rahasia Pimpinan Lembaga', `
    <div style="display:flex; gap:6px; margin-bottom:10px;">
      <button type="button" class="btn-small ${tab === 'login' ? '' : 'alt'}" style="flex:1; padding:8px;" onclick="bukaModalRahasiaPimpinan('login')">🔑 Masuk Pimpinan</button>
      <button type="button" class="btn-small ${tab === 'register' ? '' : 'alt'}" style="flex:1; padding:8px;" onclick="bukaModalRahasiaPimpinan('register')">📝 Daftar Pimpinan</button>
    </div>
    ${tab === 'login' ? loginTabHTML : regTabHTML}
  `, { center: true });
}

async function prosesMasukPimpinan() {
  const nama = (document.getElementById('pimLoginNama').value || '').trim();
  const jabatan = document.getElementById('pimLoginJabatan').value;
  const kode = (document.getElementById('pimLoginKode').value || '').trim().toUpperCase();
  const pin = (document.getElementById('pimLoginPin').value || '').trim();

  if (!nama || !kode || !pin) {
    alert('Nama, Kode Lembaga, dan PIN Pimpinan wajib diisi.');
    return;
  }

  showLoading('Memverifikasi akses pimpinan...');
  try {
    if (!isCloudConfigured()) throw new Error('Server Cloud belum dikonfigurasi.');
    const res = await fetch(`${getCloudBaseUrl()}/list?kode_lembaga=${encodeURIComponent(kode)}`);
    const data = await res.json();
    const rows = (data && data.rows) || [];
    let meta = data && data.meta ? data.meta : null;

    // Jika belum ada LEMBAGA_META tapi ada kelas guru yang sudah menyetel lembagaPin
    if (!meta) {
      const classWithPin = rows.find(r => r.payload && r.payload.lembagaPin);
      if (classWithPin && String(classWithPin.payload.lembagaPin) === pin) {
        meta = {
          kodeLembaga: kode,
          pin: pin,
          kop: { sekolah: classWithPin.payload.sekolah || kode, alamat: '', kota: '', kepsek: '', logo: '', ttdKepsek: '' },
          leaders: [],
          announcement: null
        };
      } else {
        hideLoading();
        alert('Akun lembaga belum terdaftar atau PIN Pimpinan salah. Silakan gunakan tab "Daftar Pimpinan" jika baru pertama kali.');
        return;
      }
    }

    if (String(meta.pin || '') !== pin) {
      hideLoading();
      alert('PIN Pimpinan salah!');
      return;
    }

    if (!Array.isArray(meta.leaders)) meta.leaders = [];
    let leaderObj = meta.leaders.find(l => l.name.toLowerCase() === nama.toLowerCase());
    if (leaderObj) {
      if (leaderObj.active === false) {
        hideLoading();
        alert('Akses akun pimpinan Anda telah dinonaktifkan oleh Kepala Madrasah.');
        return;
      }
      leaderObj.role = jabatan;
      leaderObj.lastActiveAt = new Date().toISOString();
    } else {
      leaderObj = {
        id: 'LDR_' + Date.now(),
        name: nama,
        role: jabatan,
        active: true,
        joinedAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString()
      };
      meta.leaders.push(leaderObj);
    }

    await simpanMetadataLembaga(kode, meta);
    pimpinanClassesCache = rows;
    hideLoading();
    tutupModal();
    bukaDasborPimpinan(kode, leaderObj);
  } catch (e) {
    hideLoading();
    alert('Gagal masuk portal pimpinan: ' + e.message);
  }
}

async function prosesDaftarPimpinan() {
  const nama = (document.getElementById('pimRegNama').value || '').trim();
  const jabatan = document.getElementById('pimRegJabatan').value;
  const sekolah = (document.getElementById('pimRegSekolah').value || '').trim();
  const kode = (document.getElementById('pimRegKode').value || '').trim().toUpperCase();
  const pin = (document.getElementById('pimRegPin').value || '').trim();

  if (!nama || !sekolah || !kode || !/^\d{4,6}$/.test(pin)) {
    alert('Semua kolom wajib diisi dan PIN Pimpinan harus 4–6 digit angka.');
    return;
  }

  showLoading('Mendaftarkan akun pimpinan lembaga...');
  try {
    if (!isCloudConfigured()) throw new Error('Server Cloud belum dikonfigurasi.');
    const res = await fetch(`${getCloudBaseUrl()}/list?kode_lembaga=${encodeURIComponent(kode)}`);
    const data = await res.json();
    const rows = (data && data.rows) || [];
    let meta = data && data.meta ? data.meta : null;

    if (meta && meta.pin && String(meta.pin) !== pin) {
      hideLoading();
      alert(`Kode Lembaga "${kode}" sudah terdaftar dengan PIN Pimpinan yang berbeda. Masukkan PIN Pimpinan lembaga yang benar untuk bergabung ke tim pimpinan.`);
      return;
    }

    if (!meta) {
      meta = {
        kodeLembaga: kode,
        pin: pin,
        kop: {
          sekolah: sekolah,
          alamat: '',
          kota: '',
          kepsek: jabatan.includes('Kepala') ? nama : '',
          logo: '',
          ttdKepsek: ''
        },
        leaders: [],
        announcement: null
      };
    } else if (jabatan.includes('Kepala') && (!meta.kop || !meta.kop.kepsek)) {
      if (!meta.kop) meta.kop = {};
      meta.kop.kepsek = nama;
    }

    if (!Array.isArray(meta.leaders)) meta.leaders = [];
    const leaderObj = {
      id: 'LDR_' + Date.now(),
      name: nama,
      role: jabatan,
      active: true,
      joinedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString()
    };
    meta.leaders.push(leaderObj);

    await simpanMetadataLembaga(kode, meta);
    pimpinanClassesCache = rows;
    hideLoading();
    tutupModal();
    bukaDasborPimpinan(kode, leaderObj);
    showToast('✅ Akun pimpinan berhasil didaftarkan!', 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal mendaftar: ' + e.message);
  }
}

// ==========================================
// 6. DASBOR PIMPINAN LEMBAGA (KLASEMEN, RADAR, SEARCH, KOP & TIM)
// ==========================================
let currentPimTab = 'overview';

function bukaDasborPimpinan(kodeLembaga, leaderObj) {
  isPimpinanMode = true;
  currentPimpinanKode = kodeLembaga;
  currentLeaderAccount = leaderObj;

  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('appMain').classList.add('hidden');
  document.getElementById('pimpinanDashboard').classList.remove('hidden');

  const meta = institutionMetaCache || {};
  const namaSekolah = (meta.kop && meta.kop.sekolah) ? meta.kop.sekolah : `Lembaga ${kodeLembaga}`;
  document.getElementById('pimHdrSekolah').textContent = namaSekolah;
  document.getElementById('pimHdrSub').textContent = `${leaderObj.name} (${leaderObj.role}) • Kode: ${kodeLembaga}`;

  gantiTabPimpinan('overview');
}

function keluarDasborPimpinan() {
  isPimpinanMode = false;
  currentPimpinanKode = '';
  currentLeaderAccount = null;
  renderLayarAwal();
}

async function refreshDataPimpinan() {
  if (!currentPimpinanKode) return;
  showLoading('Menyegarkan data se-madrasah...');
  try {
    const res = await fetch(`${getCloudBaseUrl()}/list?kode_lembaga=${encodeURIComponent(currentPimpinanKode)}`);
    const data = await res.json();
    pimpinanClassesCache = (data && data.rows) || [];
    if (data && data.meta) {
      institutionMetaCache = data.meta;
      await JurnalDB.set(`lembaga_meta_${currentPimpinanKode}`, data.meta);
    }
    hideLoading();
    gantiTabPimpinan(currentPimTab);
    showToast('✅ Data lembaga diperbarui!', 'online');
  } catch (e) {
    hideLoading();
    showToast('Gagal memuat ulang: ' + e.message, 'error');
  }
}

function gantiTabPimpinan(tabName) {
  currentPimTab = tabName;
  ['overview', 'search', 'announce', 'leaders'].forEach(t => {
    const btn = document.getElementById(`pimTabBtn_${t}`);
    if (btn) btn.classList.toggle('active', t === tabName);
  });

  const body = document.getElementById('pimpinanTabBody');
  if (!body) return;

  if (tabName === 'overview') renderPimTabOverview(body);
  else if (tabName === 'search') renderPimTabSearch(body);
  else if (tabName === 'announce') renderPimTabAnnounceKop(body);
  else if (tabName === 'leaders') renderPimTabLeaders(body);
}

function hitungStatistikKelasPayload(p) {
  const students = p.students || [];
  const surahs = p.surahs || [];
  let totalCols = 0;
  surahs.forEach(s => { totalCols += (s.ranges || []).length; });

  const history = p.history || {};
  const dates = Object.keys(history).sort();
  const lastDate = dates.length > 0 ? dates[dates.length - 1] : '';
  const marks = lastDate && history[lastDate] ? (history[lastDate].marks || {}) : {};

  let sumPct = 0;
  let mumtazCount = 0;

  students.forEach(st => {
    let done = 0;
    surahs.forEach(s => {
      (s.ranges || []).forEach((_, rIdx) => {
        const v = marks[`${st.id}_${s.id}_${rIdx}`];
        if (v === 'good' || v === 'mid') done++;
      });
    });
    const pct = totalCols > 0 ? Math.round((done / totalCols) * 100) : 0;
    sumPct += pct;
    if (totalCols > 0 && pct === 100) mumtazCount++;
  });

  const avgPct = students.length > 0 ? Math.round(sumPct / students.length) : 0;

  // Radar keaktifan berdasarkan updatedAt atau lastDate
  const lastTs = p.updatedAt || (lastDate ? new Date(lastDate).getTime() : 0);
  const diffDays = lastTs ? Math.floor((Date.now() - lastTs) / (1000 * 60 * 60 * 24)) : 99;
  let radarClass = 'radar-green';
  let radarLabel = '🟢 Aktif Baru-baru Ini';
  if (diffDays >= 7) {
    radarClass = 'radar-red';
    radarLabel = `🔴 ${diffDays} Hari Lalu`;
  } else if (diffDays >= 2) {
    radarClass = 'radar-yellow';
    radarLabel = `🟡 ${diffDays} Hari Lalu`;
  }

  return {
    studentCount: students.length,
    avgPct,
    mumtazCount,
    lastDate,
    radarClass,
    radarLabel
  };
}

function renderPimTabOverview(container) {
  const enriched = pimpinanClassesCache.map((row, idx) => {
    const p = row.payload || {};
    const stats = hitungStatistikKelasPayload(p);
    const kParsed = parseKelasValue(p.kelas);
    const kInfo = formatKelasLengkap(kParsed.tingkat, kParsed.rombel);
    return { idx, p, stats, kInfo, sortScore: getUrutanKelasScore(p.kelas) };
  });

  // Urutkan berdasarkan peringkat rata-rata tertinggi (klasemen)
  const ranked = [...enriched].sort((a, b) => b.stats.avgPct - a.stats.avgPct || b.stats.mumtazCount - a.stats.mumtazCount);

  const totalClasses = enriched.length;
  const totalStudents = enriched.reduce((acc, x) => acc + x.stats.studentCount, 0);
  const totalMumtaz = enriched.reduce((acc, x) => acc + x.stats.mumtazCount, 0);
  const schoolAvg = totalClasses > 0
    ? Math.round(enriched.reduce((acc, x) => acc + x.stats.avgPct, 0) / totalClasses)
    : 0;

  const cardsHTML = ranked.length === 0
    ? `<div class="card" style="text-align:center; padding:24px; color:var(--muted);">Belum ada jurnal kelas guru yang terhubung dengan Kode Lembaga <b>${escapeHTML(currentPimpinanKode)}</b>.</div>`
    : ranked.map((item, rankIdx) => {
      const medal = rankIdx === 0 ? '🥇' : rankIdx === 1 ? '🥈' : rankIdx === 2 ? '🥉' : `#${rankIdx + 1}`;
      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span style="font-size:13px; font-weight:900; color:var(--green);">${medal} ${escapeHTML(item.kInfo.labelLansia)}</span>
              </div>
              <div style="font-size:12px; font-weight:700; color:var(--ink); margin-top:2px;">
                Pembimbing: ${escapeHTML(item.p.guru || '-')}
              </div>
              <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <span class="radar-pill ${item.stats.radarClass}">${item.stats.radarLabel}</span>
                <span style="font-size:11px; color:var(--muted);">${item.stats.studentCount} santri &bull; 👑 ${item.stats.mumtazCount} Mumtaz</span>
              </div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
              <div style="font-size:18px; font-weight:900; color:var(--green);">${item.stats.avgPct}%</div>
              <button type="button" class="btn-small" style="margin-top:4px;" onclick="bukaKelasDariPimpinan(${item.idx})">👁️ Lihat Tabel</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

  container.innerHTML = `
    <div class="pim-stat-grid">
      <div class="pim-stat-box"><small>Total Kelas Terhubung</small><b>${totalClasses} Kelas</b></div>
      <div class="pim-stat-box"><small>Total Santri / Murid</small><b>${totalStudents} Santri</b></div>
      <div class="pim-stat-box"><small>Rata-rata Ketuntasan</small><b>${schoolAvg}%</b></div>
      <div class="pim-stat-box"><small>Santri Tuntas Mumtaz</small><b style="color:#d97706;">👑 ${totalMumtaz}</b></div>
    </div>

    <div style="display:flex; gap:8px; margin-bottom:12px;">
      <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="eksporCsvGabunganLembaga()">📊 Unduh Rekap Excel/CSV</button>
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="eksporBackupGabunganLembaga()">💾 Backup Gabungan (.JSON)</button>
    </div>

    <div style="font-size:12px; font-weight:900; color:var(--ink); margin-bottom:8px;">
      🏆 KLASEMEN &amp; RADAR KEAKTIFAN KELAS:
    </div>
    ${cardsHTML}
  `;
}

function bukaKelasDariPimpinan(cacheIdx) {
  const row = pimpinanClassesCache[cacheIdx];
  if (!row || !row.payload) return;
  aktifkanTampilanReadOnlyKelas(row.payload, true);
}

function renderPimTabSearch(container) {
  container.innerHTML = `
    <div class="card">
      <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:6px;">
        🔍 Cari Santri Lintas Seluruh Kelas (1 H – 6 G)
      </label>
      <input type="search" id="inpPimGlobalStudentSearch" class="form-control"
        placeholder="Ketik nama santri yang dicari..." oninput="jalankanPencarianSantriLembaga(this.value)">
    </div>
    <div id="pimGlobalSearchResults">
      <p style="font-size:12px; color:var(--muted); text-align:center; padding:16px;">Ketik minimal 2 huruf nama santri untuk mencari di seluruh kelas.</p>
    </div>
  `;
}

function jalankanPencarianSantriLembaga(query) {
  const resBox = document.getElementById('pimGlobalSearchResults');
  if (!resBox) return;
  const q = String(query || '').trim().toLowerCase();
  if (q.length < 2) {
    resBox.innerHTML = `<p style="font-size:12px; color:var(--muted); text-align:center; padding:16px;">Ketik minimal 2 huruf nama santri...</p>`;
    return;
  }

  const matches = [];
  pimpinanClassesCache.forEach((row, cacheIdx) => {
    const p = row.payload || {};
    const surahs = p.surahs || [];
    let totalCols = 0;
    surahs.forEach(s => { totalCols += (s.ranges || []).length; });
    const dates = Object.keys(p.history || {}).sort();
    const lastD = dates.length > 0 ? dates[dates.length - 1] : '';
    const marks = lastD && p.history[lastD] ? (p.history[lastD].marks || {}) : {};
    const kParsed = parseKelasValue(p.kelas);
    const kInfo = formatKelasLengkap(kParsed.tingkat, kParsed.rombel);

    (p.students || []).forEach(st => {
      if ((st.name || '').toLowerCase().includes(q) || (st.nickname || '').toLowerCase().includes(q)) {
        let done = 0;
        surahs.forEach(s => {
          (s.ranges || []).forEach((_, rIdx) => {
            const v = marks[`${st.id}_${s.id}_${rIdx}`];
            if (v === 'good' || v === 'mid') done++;
          });
        });
        const pct = totalCols > 0 ? Math.round((done / totalCols) * 100) : 0;
        matches.push({ cacheIdx, st, kInfo, guru: p.guru || '-', pct, done, totalCols });
      }
    });
  });

  if (matches.length === 0) {
    resBox.innerHTML = `<div class="card" style="text-align:center; color:var(--muted); font-size:12px;">Tidak ditemukan santri dengan nama "${escapeHTML(query)}".</div>`;
    return;
  }

  resBox.innerHTML = matches.map(m => `
    <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div>
        <b style="font-size:13.5px; color:var(--ink);">${m.pct === 100 && m.totalCols > 0 ? '👑 ' : ''}${escapeHTML(m.st.name)}</b>
        <div style="font-size:11px; color:var(--green); font-weight:700;">${escapeHTML(m.kInfo.labelLansia)}</div>
        <small style="font-size:10.5px; color:var(--muted);">Pembimbing: ${escapeHTML(m.guru)} &bull; ${m.done}/${m.totalCols} blok</small>
      </div>
      <div style="text-align:right;">
        <div style="font-size:16px; font-weight:900; color:var(--green);">${m.pct}%</div>
        <button type="button" class="btn-small alt" style="margin-top:3px;" onclick="bukaKelasDariPimpinan(${m.cacheIdx})">Buka Kelas</button>
      </div>
    </div>
  `).join('');
}

function renderPimTabAnnounceKop(container) {
  const meta = institutionMetaCache || {};
  const ann = meta.announcement || null;
  const kop = meta.kop || {};

  container.innerHTML = `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">📣 Papan Pengumuman ke Seluruh Guru</b>
      <p style="font-size:11px; color:var(--muted); margin-top:0;">
        Pesan ini akan otomatis tampil di bagian atas layar jurnal seluruh guru dalam lembaga <b>${escapeHTML(currentPimpinanKode)}</b>.
      </p>
      <div class="form-group">
        <label>Isi Pengumuman / Instruksi</label>
        <textarea id="inpPimAnnounceText" class="form-control" style="min-height:72px;"
          placeholder="Contoh: Mohon seluruh guru menginput rekap hafalan sebelum hari Kamis pukul 12.00 WIB.">${escapeHTML(ann ? ann.text : '')}</textarea>
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn" style="margin:0; flex:1.5; font-size:12px;" onclick="simpanPengumumanLembaga()">📣 Terbitkan Pengumuman</button>
        ${ann ? `<button type="button" class="btn danger" style="margin:0; flex:0.8; font-size:12px;" onclick="hapusPengumumanLembaga()">🗑️ Hapus</button>` : ''}
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">🏫 Kop Resmi &amp; TTD Kepala Madrasah Terpusat</b>
      <p style="font-size:11px; color:var(--muted); margin-top:0;">
        Cukup diisi satu kali di sini, otomatis terpasang di laporan cetak &amp; piagam seluruh guru!
      </p>
      <div class="form-group">
        <label>Nama Sekolah / Madrasah</label>
        <input type="text" id="pimKopSekolah" class="form-control" value="${escapeHTML(kop.sekolah || '')}">
      </div>
      <div class="form-group">
        <label>Alamat Lengkap Madrasah</label>
        <input type="text" id="pimKopAlamat" class="form-control" value="${escapeHTML(kop.alamat || '')}">
      </div>
      <div style="display:flex; gap:8px;">
        <div class="form-group" style="flex:1;">
          <label>Kota / Kabupaten</label>
          <input type="text" id="pimKopKota" class="form-control" value="${escapeHTML(kop.kota || '')}">
        </div>
        <div class="form-group" style="flex:1.2;">
          <label>Nama Kepala Madrasah</label>
          <input type="text" id="pimKopKepsek" class="form-control" value="${escapeHTML(kop.kepsek || '')}">
        </div>
      </div>

      <div style="display:flex; gap:8px; margin-bottom:10px;">
        <div style="flex:1; text-align:center; background:var(--bg); padding:8px; border-radius:10px;">
          <div style="font-size:10px; font-weight:800; margin-bottom:4px;">Logo Madrasah</div>
          ${kop.logo ? `<img src="${kop.logo}" style="height:44px; object-fit:contain; display:block; margin:0 auto 4px auto;">` : '<small style="color:var(--muted); display:block; margin-bottom:4px;">Belum ada</small>'}
          <button type="button" class="btn-small alt" onclick="document.getElementById('inpPimLogo').click()">🖼️ Unggah Logo</button>
          <input type="file" id="inpPimLogo" accept="image/*" class="hidden" onchange="prosesUploadKopLembaga(event, 'logo')">
        </div>
        <div style="flex:1; text-align:center; background:var(--bg); padding:8px; border-radius:10px;">
          <div style="font-size:10px; font-weight:800; margin-bottom:4px;">TTD Kepala Madrasah</div>
          ${kop.ttdKepsek ? `<img src="${kop.ttdKepsek}" style="height:44px; object-fit:contain; display:block; margin:0 auto 4px auto;">` : '<small style="color:var(--muted); display:block; margin-bottom:4px;">Belum ada</small>'}
          <button type="button" class="btn-small alt" onclick="document.getElementById('inpPimTtd').click()">✍️ Unggah TTD</button>
          <input type="file" id="inpPimTtd" accept="image/*" class="hidden" onchange="prosesUploadKopLembaga(event, 'ttdKepsek')">
        </div>
      </div>

      <button type="button" class="btn gold" style="margin-bottom:0;" onclick="simpanKopLembaga()">💾 Simpan Kop &amp; TTD Terpusat</button>
    </div>
  `;
}

async function simpanPengumumanLembaga() {
  const txt = (document.getElementById('inpPimAnnounceText').value || '').trim();
  if (!txt) { alert('Isi pengumuman tidak boleh kosong.'); return; }
  const meta = institutionMetaCache || { kodeLembaga: currentPimpinanKode };
  meta.announcement = {
    text: txt,
    author: `${currentLeaderAccount.name} (${currentLeaderAccount.role})`,
    createdAt: new Date().toISOString()
  };
  showLoading('Menerbitkan pengumuman...');
  try {
    await simpanMetadataLembaga(currentPimpinanKode, meta);
    hideLoading();
    renderPimTabAnnounceKop(document.getElementById('pimpinanTabBody'));
    showToast('📣 Pengumuman berhasil diterbitkan!', 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal menyimpan pengumuman: ' + e.message);
  }
}

async function hapusPengumumanLembaga() {
  const meta = institutionMetaCache || { kodeLembaga: currentPimpinanKode };
  meta.announcement = null;
  showLoading('Menghapus pengumuman...');
  try {
    await simpanMetadataLembaga(currentPimpinanKode, meta);
    hideLoading();
    renderPimTabAnnounceKop(document.getElementById('pimpinanTabBody'));
    showToast('🗑️ Pengumuman dihapus.');
  } catch (e) {
    hideLoading();
    alert('Gagal menghapus: ' + e.message);
  }
}

function prosesUploadKopLembaga(event, fieldKey) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = async function() {
      const maxDim = fieldKey === 'logo' ? 200 : 320;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
        else { w = Math.round(w * (maxDim / h)); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      if (fieldKey === 'ttdKepsek') {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 185) d[i + 3] = 0;
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const dataUrl = c.toDataURL(fieldKey === 'ttdKepsek' ? 'image/png' : 'image/jpeg', 0.82);
      const meta = institutionMetaCache || { kodeLembaga: currentPimpinanKode, kop: {} };
      if (!meta.kop) meta.kop = {};
      meta.kop[fieldKey] = dataUrl;
      await simpanMetadataLembaga(currentPimpinanKode, meta);
      renderPimTabAnnounceKop(document.getElementById('pimpinanTabBody'));
      showToast('✅ Gambar berhasil diunggah ke Kop Lembaga!', 'online');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

async function simpanKopLembaga() {
  const meta = institutionMetaCache || { kodeLembaga: currentPimpinanKode, kop: {} };
  if (!meta.kop) meta.kop = {};
  meta.kop.sekolah = (document.getElementById('pimKopSekolah').value || '').trim();
  meta.kop.alamat = (document.getElementById('pimKopAlamat').value || '').trim();
  meta.kop.kota = (document.getElementById('pimKopKota').value || '').trim();
  meta.kop.kepsek = (document.getElementById('pimKopKepsek').value || '').trim();

  showLoading('Menyimpan Kop & TTD Terpusat...');
  try {
    await simpanMetadataLembaga(currentPimpinanKode, meta);
    document.getElementById('pimHdrSekolah').textContent = meta.kop.sekolah || currentPimpinanKode;
    hideLoading();
    showToast('✅ Kop & TTD Kepala Madrasah tersimpan!', 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal menyimpan: ' + e.message);
  }
}

function renderPimTabLeaders(container) {
  const meta = institutionMetaCache || {};
  const leaders = meta.leaders || [];
  const isHeadmaster = currentLeaderAccount && currentLeaderAccount.role.includes('Kepala');

  const listHTML = leaders.map((ldr, idx) => {
    const isSelf = currentLeaderAccount && ldr.id === currentLeaderAccount.id;
    const isActive = ldr.active !== false;
    const lastStr = ldr.lastActiveAt ? new Date(ldr.lastActiveAt).toLocaleString('id-ID') : '-';
    return `
      <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:8px; opacity:${isActive ? '1' : '0.6'};">
        <div>
          <b style="font-size:13px; color:var(--ink);">${escapeHTML(ldr.name)} ${isSelf ? '(Anda)' : ''}</b>
          <div style="font-size:11px; font-weight:800; color:var(--green);">${escapeHTML(ldr.role)}</div>
          <small style="font-size:10px; color:var(--muted);">Pantau terakhir: ${escapeHTML(lastStr)}</small>
        </div>
        <div>
          ${isHeadmaster && !isSelf ? `
            <button type="button" class="btn-small ${isActive ? 'danger' : 'success'}" onclick="toggleStatusAnggotaPimpinan(${idx})">
              ${isActive ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
          ` : `<span class="radar-pill ${isActive ? 'radar-green' : 'radar-red'}">${isActive ? 'Aktif' : 'Nonaktif'}</span>`}
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div style="font-size:12px; font-weight:900; color:var(--ink); margin-bottom:8px;">
      👔 DAFTAR TIM PIMPINAN TERDAFTAR (${leaders.length} Orang):
    </div>
    ${listHTML || '<p style="font-size:12px; color:var(--muted);">Belum ada data tim pimpinan.</p>'}
  `;
}

async function toggleStatusAnggotaPimpinan(idx) {
  const meta = institutionMetaCache;
  if (!meta || !meta.leaders || !meta.leaders[idx]) return;
  meta.leaders[idx].active = meta.leaders[idx].active === false ? true : false;
  await simpanMetadataLembaga(currentPimpinanKode, meta);
  renderPimTabLeaders(document.getElementById('pimpinanTabBody'));
  showToast('✅ Status akses pimpinan diperbarui.');
}

function eksporCsvGabunganLembaga() {
  const rows = [['No', 'Kelas', 'Kode Lama', 'Pembimbing', 'Nama Santri', 'Capaian (%)', 'Status']];
  let no = 1;

  pimpinanClassesCache.forEach(r => {
    const p = r.payload || {};
    const surahs = p.surahs || [];
    let totalCols = 0;
    surahs.forEach(s => { totalCols += (s.ranges || []).length; });
    const dates = Object.keys(p.history || {}).sort();
    const lastD = dates.length > 0 ? dates[dates.length - 1] : '';
    const marks = lastD && p.history[lastD] ? (p.history[lastD].marks || {}) : {};
    const kParsed = parseKelasValue(p.kelas);
    const kInfo = formatKelasLengkap(kParsed.tingkat, kParsed.rombel);

    (p.students || []).forEach(st => {
      let done = 0;
      surahs.forEach(s => {
        (s.ranges || []).forEach((_, rIdx) => {
          const v = marks[`${st.id}_${s.id}_${rIdx}`];
          if (v === 'good' || v === 'mid') done++;
        });
      });
      const pct = totalCols > 0 ? Math.round((done / totalCols) * 100) : 0;
      const status = (totalCols > 0 && pct === 100) ? 'MUMTAZ (100%)' : pct >= 75 ? 'Sangat Baik' : 'Dalam Proses';
      rows.push([no++, kInfo.short, kInfo.legacy, p.guru || '-', st.name, `${pct}%`, status]);
    });
  });

  const csvContent = '\uFEFF' + rows.map(e => e.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  unduhManualBlob(blob, `Rekap_Hafalan_${currentPimpinanKode}_${getTodayYMD()}.csv`, '📊 Rekap CSV se-madrasah diunduh!');
}

function eksporBackupGabunganLembaga() {
  const bundle = {
    type: 'BACKUP_LEMBAGA_GABUNGAN',
    kodeLembaga: currentPimpinanKode,
    exportedAt: new Date().toISOString(),
    meta: institutionMetaCache,
    classes: pimpinanClassesCache.map(r => r.payload)
  };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  unduhManualBlob(blob, `Backup_Gabungan_${currentPimpinanKode}_${getTodayYMD()}.json`, '💾 Backup gabungan se-madrasah diunduh!');
}
