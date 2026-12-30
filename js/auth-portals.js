// ==========================================
// INISIALISASI APLIKASI, CACHE INDEXEDDB & LAYAR AWAL BERSIH
// ==========================================
let secretTapCount = 0;
let secretTapTimer = null;

let wizardDraft = {
  step: 1,
  guru: '',
  guruAvatar: '',
  sekolah: '',
  kota: '',
  kepsek: '',
  kodeLembaga: '',
  tingkat: '1',
  rombelNum: '1',
  presetKey: 'juz30_ummi',
  muridRaw: '',
  pin: ''
};

let pimpinanRegDraft = {
  kodeLembaga: '',
  secretCode: '',
  sekolah: '',
  kota: '',
  name: '',
  role: 'Kepala Sekolah',
  roleCustom: '',
  avatar: AVATAR_GURU_DEFAULT,
  pin: ''
};

let activePimpinanTab = 'kelas';

async function initAppStorage() {
  if (typeof initDraggableFocusExit === 'function') initDraggableFocusExit();

  // Unduh & kunci 20 avatar 3D ke IndexedDB sekali di awal (0 egress berikutnya)
  await preloadDefaultAvatarsToIDB(false);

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
    await hydrateLocalMediaFromState(state);
    terapkanTemaDanUkuran();
    masukKeAplikasi();
  } else {
    terapkanTemaDanUkuran();
    renderHalamanAwalBersih();
    document.getElementById('setupScreen').classList.remove('hidden');
  }
}

// ==========================================
// HALAMAN AWAL MINIMALIS (3 TOMBOL UTAMA + PINTU RAHASIA 5× KETUK)
// ==========================================
function renderHalamanAwalBersih() {
  const screen = document.getElementById('setupScreen');
  if (!screen) return;

  secretTapCount = 0;
  screen.innerHTML = `
    <div style="max-width:440px; margin:0 auto; padding:26px 16px 36px 16px; min-height:100vh; display:flex; flex-direction:column; justify-content:center;">
      <div class="card" style="text-align:center; padding:26px 18px 22px 18px; border-radius:22px; box-shadow:0 12px 32px rgba(2,132,199,0.12);">
        <div onclick="handleSecretPimpinanTap()" style="cursor:pointer; user-select:none; -webkit-tap-highlight-color:transparent;">
          <div style="width:74px; height:74px; margin:0 auto 12px auto; border-radius:22px; background:linear-gradient(135deg, var(--green), var(--green-dark)); display:flex; align-items:center; justify-content:center; font-size:36px; color:#fff; box-shadow:0 8px 20px rgba(2,132,199,0.28);">
            📖
          </div>
          <h1 style="margin:0; font-size:22px; font-weight:900; color:var(--ink); letter-spacing:-0.3px;">
            Jurnal Hafalan Pro
          </h1>
          <p style="margin:6px 0 0 0; font-size:12px; color:var(--muted); line-height:1.5;">
            Sistem Pencatatan Setoran Tahfidz, Mushaf Digital &amp; Rapor Murid
          </p>
        </div>

        <div style="margin-top:22px; display:flex; flex-direction:column; gap:11px;">
          <button type="button" class="btn" style="margin:0; padding:14px 16px; font-size:15px; border-radius:14px; display:flex; align-items:center; justify-content:center; gap:8px;"
            onclick="bukaModalLoginGuru()">
            <span>🔑</span> <span>Masuk Jurnal Guru</span>
          </button>

          <button type="button" class="btn gold" style="margin:0; padding:14px 16px; font-size:15px; border-radius:14px; display:flex; align-items:center; justify-content:center; gap:8px;"
            onclick="mulaiWizardDaftarGuru()">
            <span>📝</span> <span>Daftar Jurnal Baru</span>
          </button>

          <button type="button" class="btn alt" style="margin:0; padding:13px 16px; font-size:14px; border-radius:14px; display:flex; align-items:center; justify-content:center; gap:8px;"
            onclick="bukaModalLoginRekan()">
            <span>🤝</span> <span>Pantau Rekan Guru</span>
          </button>
        </div>

        <div style="margin-top:18px; padding-top:14px; border-top:1px dashed var(--line); display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" style="background:none; border:none; color:var(--muted); font-size:11px; font-weight:700; cursor:pointer; padding:4px 8px;"
            onclick="document.getElementById('inpRestoreAwal').click()">
            📂 Pulihkan File Cadangan (.json)
          </button>
          <input type="file" id="inpRestoreAwal" accept=".json,application/json" class="hidden" onchange="prosesImportJSON(event)">
        </div>
      </div>

      <div onclick="handleSecretPimpinanTap()" style="text-align:center; margin-top:16px; font-size:11px; color:var(--muted); cursor:pointer; user-select:none;">
        Jurnal Hafalan Pro • Versi ${APP_VERSION}
      </div>
    </div>
  `;
}

function handleSecretPimpinanTap() {
  secretTapCount++;
  clearTimeout(secretTapTimer);
  secretTapTimer = setTimeout(() => {
    secretTapCount = 0;
  }, 3000);

  if (secretTapCount === 3) {
    showToast('🔒 2 ketukan lagi untuk Portal Pimpinan...');
  } else if (secretTapCount === 4) {
    showToast('🔒 1 ketukan lagi untuk Portal Pimpinan...');
  } else if (secretTapCount >= 5) {
    secretTapCount = 0;
    clearTimeout(secretTapTimer);
    bukaPortalPimpinanRahasia();
  }
}

// ==========================================
// GALERI PEMILIH AVATAR v2.9.0 — TERPISAH PER PERAN (REUSABLE DI SEMUA MENU)
// Guru (guru / wizard_guru / pimpinan_reg) hanya melihat avatar GURU;
// murid (student) hanya melihat avatar MURID. Keduanya bisa mengunggah
// foto/gambar sendiri lewat kotak "Unggah Foto Sendiri" di dasar galeri.
// ==========================================
function bukaPemilihAvatar(targetType, targetId = null, onDoneCallback = null, genderFilter = 'all') {
  const isGuruTarget = targetType !== 'student';
  const role = isGuruTarget ? 'guru' : 'murid';
  const semua = (typeof DEFAULT_AVATARS !== 'undefined' ? DEFAULT_AVATARS : []).filter(item => item.role === role);
  const list = semua.filter(item => genderFilter === 'all' || item.gender === genderFilter);
  const nCowok = semua.filter(i => i.gender === 'cowok').length;
  const nCewek = semua.filter(i => i.gender === 'cewek').length;

  const filterTabs = `
    <div class="sub-tabs" style="margin-bottom:10px;">
      <button type="button" class="sub-tab-btn ${genderFilter === 'all' ? 'active' : ''}"
        onclick="bukaPemilihAvatar('${targetType}', ${targetId !== null ? `'${targetId}'` : 'null'}, window._avatarDoneCb, 'all')">Semua (${semua.length})</button>
      <button type="button" class="sub-tab-btn ${genderFilter === 'cowok' ? 'active' : ''}"
        onclick="bukaPemilihAvatar('${targetType}', ${targetId !== null ? `'${targetId}'` : 'null'}, window._avatarDoneCb, 'cowok')">👦 Cowok (${nCowok})</button>
      <button type="button" class="sub-tab-btn ${genderFilter === 'cewek' ? 'active' : ''}"
        onclick="bukaPemilihAvatar('${targetType}', ${targetId !== null ? `'${targetId}'` : 'null'}, window._avatarDoneCb, 'cewek')">👧 Cewek (${nCewek})</button>
    </div>
  `;

  window._avatarDoneCb = onDoneCallback;

  const gridHTML = list.map(item => {
    const src = getAvatarDataUrl(item.file);
    return `
      <div onclick="pilihAvatarItem('${targetType}', ${targetId !== null ? `'${targetId}'` : 'null'}, '${item.file}')"
        style="background:var(--paper2); border:2px solid var(--line); border-radius:14px; padding:8px 6px; text-align:center; cursor:pointer;">
        <img src="${src}" alt="${escapeHTML(item.theme)}" loading="lazy" style="width:68px; height:68px; border-radius:50%; object-fit:cover; background:#fff; border:2px solid var(--green);">
        <div style="font-size:10px; font-weight:800; color:var(--ink); margin-top:5px; line-height:1.25;">${escapeHTML(item.theme)}</div>
      </div>
    `;
  }).join('');

  // Kotak unggah foto sendiri (tidak untuk portal pimpinan)
  const uploadTile = targetType === 'pimpinan_reg' ? '' : `
    <div onclick="unggahFotoDariPemilihAvatar('${targetType}', ${targetId !== null ? `'${targetId}'` : 'null'})"
      style="background:#f0fdf4; border:2px dashed var(--green); border-radius:14px; padding:8px 6px; text-align:center; cursor:pointer; grid-column:1 / -1; display:flex; align-items:center; justify-content:center; gap:10px;">
      <span style="font-size:22px;">📷</span>
      <div style="text-align:left;">
        <b style="font-size:11.5px; color:var(--ink);">Unggah Foto / Gambar Sendiri</b>
        <div style="font-size:9.5px; color:var(--muted);">Foto asli diproses ke resolusi tinggi — tidak pecah saat diperbesar</div>
      </div>
    </div>
  `;

  showModal('🎭 Pilih Avatar ' + (isGuruTarget ? 'Guru' : 'Murid'), `
    <p style="font-size:11px; color:var(--muted); margin-top:0;">
      ${isGuruTarget
        ? 'Avatar khusus <b>guru/ustadz-ustadzah</b> (10 cowok &amp; 10 cewek). Murid tidak dapat memakai avatar ini.'
        : 'Avatar khusus <b>murid</b> (10 cowok &amp; 10 cewek) — seragam sekolah, pramuka, paskibra, sains, seni, dll.'}
      Seluruh avatar tersimpan di memori perangkat (hemat kuota &amp; otomatis muncul saat login ulang).
    </p>
    ${filterTabs}
    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;">
      ${gridHTML}
      ${uploadTile}
    </div>
  `, {
    onBack: typeof onDoneCallback === 'function' ? onDoneCallback : null
  });
}

// ---------- UNGGAH FOTO SENDIRI DARI PEMILIH AVATAR ----------
// Kompres ringan ~320x320px WebP (fallback JPEG) via <canvas>, crop tengah (cover).
// Data URL yang sama dipakai ulang di tabel, profil, dan modal zoom (hemat storage & egress).
function _encodeCanvasRingan(canvas, qualityWebp = 0.78, qualityJpeg = 0.76) {
  try {
    const webp = canvas.toDataURL('image/webp', qualityWebp);
    if (webp && webp.indexOf('data:image/webp') === 0) return webp;
  } catch (e) {}
  return canvas.toDataURL('image/jpeg', qualityJpeg);
}

function prosesFileFotoDuaUkuran(file, kecilSize = 320, besarSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = () => {
        const potong = (targetSize) => {
          const sisi = Math.min(img.width, img.height);
          const size = Math.max(64, Math.min(targetSize, sisi || targetSize));
          const sx = (img.width - sisi) / 2;
          const sy = (img.height - sisi) / 2;
          const c = document.createElement('canvas');
          c.width = size; c.height = size;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, sisi, sisi, 0, 0, size, size);
          return _encodeCanvasRingan(c, size > 320 ? 0.80 : 0.78, size > 320 ? 0.78 : 0.76);
        };
        const kecil = potong(kecilSize);
        const besar = (besarSize > kecilSize) ? potong(besarSize) : kecil;
        resolve({ kecil, besar });
      };
      img.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('File tidak dapat dibaca.'));
    reader.readAsDataURL(file);
  });
}

function unggahFotoDariPemilihAvatar(targetType, targetId) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.onchange = (e) => prosesUploadFotoAvatarPicker(e, targetType, targetId);
  inp.click();
}

async function prosesUploadFotoAvatarPicker(event, targetType, targetId) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  showLoading('Memproses foto...');
  try {
    const { kecil, besar } = await prosesFileFotoDuaUkuran(file);

    if (targetType === 'student') {
      const st = (state.students || []).find(s => String(s.id) === String(targetId));
      if (st) {
        st.avatar = '';
        st.avatarCode = '';
        if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
        if (!localMedia.studentPhotosZoom) localMedia.studentPhotosZoom = {};
        localMedia.studentPhotos[st.id] = kecil;
        localMedia.studentPhotosZoom[st.id] = besar;
        await JurnalDB.set('app_media_v21', localMedia);
        renderTabel();
        await saveState(false);
        showToast(`✅ Foto ${st.name} diperbarui & disinkronkan!`, 'online');
      }
    } else if (targetType === 'guru') {
      state.guruAvatar = '';
      localMedia.photo = kecil;
      localMedia.photoZoom = besar;
      await JurnalDB.set('app_media_v21', localMedia);
      perbaruiHeaderUI();
      await saveState(false);
      showToast('✅ Foto guru diperbarui & disinkronkan!', 'online');
    } else if (targetType === 'wizard_guru') {
      wizardDraft.guruAvatar = '';
      wizardDraft.guruFotoData = kecil;
      wizardDraft.guruFotoZoom = besar;
      tutupModal();
      renderWizardDaftarGuru();
      return;
    }
  } catch (e) {
    alert(e.message || 'Gagal memproses foto.');
    hideLoading();
    return;
  }
  hideLoading();
  if (typeof window._avatarDoneCb === 'function') window._avatarDoneCb();
  else tutupModal();
}

async function pilihAvatarItem(targetType, targetId, avatarFile) {
  const dataUrl = getAvatarDataUrl(avatarFile);

  if (targetType === 'wizard_guru') {
    wizardDraft.guruAvatar = avatarFile;
    // Batal-kan foto unggahan agar pratinjau wizard menunjukkan avatar yang baru dipilih
    wizardDraft.guruFotoData = '';
    wizardDraft.guruFotoZoom = '';
    tutupModal();
    renderWizardDaftarGuru();
    return;
  }

  if (targetType === 'pimpinan_reg') {
    pimpinanRegDraft.avatar = avatarFile;
    tutupModal();
    if (typeof window._avatarDoneCb === 'function') window._avatarDoneCb();
    return;
  }

  if (targetType === 'guru') {
    state.guruAvatar = avatarFile;
    localMedia.photo = dataUrl;
    await JurnalDB.set('app_media_v21', localMedia);
    perbaruiHeaderUI();
    await saveState(false);
    showToast('✅ Avatar guru diperbarui!');
    if (typeof window._avatarDoneCb === 'function') window._avatarDoneCb();
    else tutupModal();
    return;
  }

  if (targetType === 'student') {
    const st = (state.students || []).find(s => String(s.id) === String(targetId));
    if (st) {
      st.avatar = avatarFile;
      if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
      localMedia.studentPhotos[st.id] = dataUrl;
      await JurnalDB.set('app_media_v21', localMedia);
      renderTabel();
      await saveState(false);
      showToast(`✅ Avatar ${st.name} dipasang!`);
    }
    if (typeof window._avatarDoneCb === 'function') window._avatarDoneCb();
    else tutupModal();
  }
}

// ==========================================
// PENDAFTARAN BERTAHAP 4 LANGKAH (WIZARD ALA APLIKASI PERBANKAN)
// ==========================================
function mulaiWizardDaftarGuru() {
  wizardDraft = {
    step: 1,
    guru: '',
    guruAvatar: AVATAR_GURU_DEFAULT,
    guruFotoData: '',
    guruFotoZoom: '',
    sekolah: '',
    kota: '',
    kepsek: '',
    kodeLembaga: '',
    tingkat: '1',
    rombelNum: '1',
    presetKey: 'juz30_ummi',
    muridRaw: '',
    pin: ''
  };
  renderWizardDaftarGuru();
}

function renderWizardDaftarGuru() {
  const step = wizardDraft.step;
  const pct = step * 25;

  const progressHeader = `
    <div style="margin-bottom:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:800; color:var(--green); margin-bottom:5px;">
        <span>Langkah ${step} dari 4</span>
        <span>${pct}% Selesai</span>
      </div>
      <div style="height:7px; background:var(--paper2); border-radius:99px; overflow:hidden;">
        <div style="height:100%; width:${pct}%; background:linear-gradient(90deg, var(--green), var(--gold)); transition:width 0.25s;"></div>
      </div>
    </div>
  `;

  if (step === 1) {
    const avSrc = wizardDraft.guruFotoData || getAvatarDataUrl(wizardDraft.guruAvatar) ||
      "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

    showModal('📝 Daftar Jurnal Baru (1/4)', `
      ${progressHeader}
      <div class="card" style="text-align:center;">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:10px;">Identitas Ustadz / Ustadzah</b>
        <img src="${avSrc}" alt="Avatar Guru" style="width:76px; height:76px; border-radius:50%; object-fit:cover; border:3px solid var(--gold); background:#fff;">
        <div style="margin-top:8px; display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-small alt" onclick="simpanDraftStep1(); bukaPemilihAvatar('wizard_guru')">
            🎭 Avatar Guru
          </button>
          <button type="button" class="btn-small alt" onclick="unggahFotoDariPemilihAvatar('wizard_guru')">
            📷 Unggah Foto
          </button>
        </div>
        <div class="form-group" style="text-align:left; margin-top:12px; margin-bottom:0;">
          <label>Nama Lengkap &amp; Gelar Guru *</label>
          <input type="text" id="wizGuru" class="form-control" value="${escapeHTML(wizardDraft.guru)}" placeholder="Contoh: Ustadz Ali Akbar, S.Pd">
        </div>
      </div>

      <button type="button" class="btn" style="margin-bottom:0;" onclick="lanjutWizardStep1()">Selanjutnya →</button>
    `);
    return;
  }

  if (step === 2) {
    const tingkatOpts = KELAS_TINGKAT_LIST.map(t =>
      `<option value="${t}" ${wizardDraft.tingkat === t ? 'selected' : ''}>Kelas ${t}</option>`
    ).join('');

    const rombelOpts = KELAS_ROMBEL_LIST.map(r =>
      `<option value="${r.num}" ${wizardDraft.rombelNum === r.num ? 'selected' : ''}>${r.num} — ${r.code} (${r.full})</option>`
    ).join('');

    const previewKelas = parseKelasInfo(buildKelasValue(wizardDraft.tingkat, wizardDraft.rombelNum));

    showModal('📝 Daftar Jurnal Baru (2/4)', `
      ${progressHeader}
      <div class="card">
        <div class="form-group">
          <label>Kode Lembaga Sekolah *</label>
          <div style="display:flex; gap:6px;">
            <input type="text" id="wizKodeLembaga" class="form-control" style="text-transform:uppercase; font-weight:800;"
              value="${escapeHTML(wizardDraft.kodeLembaga)}" placeholder="Contoh: MIPDF">
            <button type="button" class="btn-small alt" style="flex-shrink:0;" onclick="cekKodeLembagaWizard()">🔍 Cek Kode</button>
          </div>
          <small style="font-size:10px; color:var(--muted);">Gunakan kode yang sama se-sekolah agar terhubung ke Dasbor Pimpinan.</small>
        </div>

        <div class="form-group">
          <label>Nama Sekolah / Madrasah *</label>
          <input type="text" id="wizSekolah" class="form-control" value="${escapeHTML(wizardDraft.sekolah)}" placeholder="Contoh: MI Plus Darul Falah">
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="form-group">
            <label>Kota / Kabupaten</label>
            <input type="text" id="wizKota" class="form-control" value="${escapeHTML(wizardDraft.kota)}" placeholder="Contoh: Jombang">
          </div>
          <div class="form-group">
            <label>Kepala Madrasah</label>
            <input type="text" id="wizKepsek" class="form-control" value="${escapeHTML(wizardDraft.kepsek)}" placeholder="Nama Kepsek">
          </div>
        </div>

        <div style="border-top:1px dashed var(--line); padding-top:10px; margin-top:4px;">
          <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:6px;">
            🏫 Pilih Tingkat &amp; Rombel Kelas *
          </label>
          <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
            <div>
              <small style="font-size:10px; color:var(--muted); font-weight:700;">Tingkat (1–6)</small>
              <select id="wizTingkat" class="form-control" onchange="updatePreviewKelasWizard()">${tingkatOpts}</select>
            </div>
            <div>
              <small style="font-size:10px; color:var(--muted); font-weight:700;">Rombel (1–5)</small>
              <select id="wizRombel" class="form-control" onchange="updatePreviewKelasWizard()">${rombelOpts}</select>
            </div>
          </div>

          <div id="wizKelasPreviewBox" style="margin-top:8px; background:var(--th-surah); border:1.5px solid var(--green); border-radius:12px; padding:9px 12px;">
            <div style="font-size:14px; font-weight:900; color:var(--th-surah-ink);">
              Kelas Terpilih: ${escapeHTML(previewKelas.shortLabel)}
            </div>
            <div style="font-size:11px; color:var(--ink); margin-top:2px;">
              Kode lama: <b>${escapeHTML(previewKelas.legacyLabel)}</b> &bull; Rombel <b>${escapeHTML(previewKelas.full)}</b>
            </div>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0;" onclick="simpanDraftStep2(); wizardDraft.step = 1; renderWizardDaftarGuru();">← Kembali</button>
        <button type="button" class="btn" style="margin:0;" onclick="lanjutWizardStep2()">Selanjutnya →</button>
      </div>
    `);
    return;
  }

  if (step === 3) {
    const countLines = (wizardDraft.muridRaw || '').split('\n').map(x => x.trim()).filter(Boolean).length;
    showModal('📝 Daftar Jurnal Baru (3/4)', `
      ${progressHeader}
      <div class="card">
        <div class="form-group">
          <label>Target Hafalan Awal (Metode Ummi)</label>
          <select id="wizPreset" class="form-control">
            <option value="juz30_ummi" ${wizardDraft.presetKey === 'juz30_ummi' ? 'selected' : ''}>Juz 30 Lengkap (An-Naba' – An-Nas)</option>
            <option value="juz30_pendek" ${wizardDraft.presetKey === 'juz30_pendek' ? 'selected' : ''}>Juz 30 Surah Pilihan (Pemula)</option>
            <option value="juz29_ummi" ${wizardDraft.presetKey === 'juz29_ummi' ? 'selected' : ''}>Juz 29 Lengkap (Al-Mulk – Al-Mursalat)</option>
            <option value="juz1_ummi" ${wizardDraft.presetKey === 'juz1_ummi' ? 'selected' : ''}>Juz 1 (Al-Fatihah &amp; Al-Baqarah 1-141)</option>
          </select>
        </div>

        <div class="form-group" style="margin-bottom:0;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <label style="margin:0;">Daftar Nama Murid (1 Nama per Baris) *</label>
            <span id="wizMuridCountBadge" style="font-size:11px; font-weight:800; color:var(--green);">${countLines} Murid</span>
          </div>
          <textarea id="wizMurid" class="form-control" style="min-height:135px; line-height:1.5;"
            placeholder="Tempel daftar nama dari WhatsApp atau ketik ke bawah:&#10;Ahmad Zaki&#10;A'isyah Humaira&#10;Muhammad Rayyan"
            oninput="updateHitunganMuridWizard(this.value)">${escapeHTML(wizardDraft.muridRaw)}</textarea>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0;" onclick="simpanDraftStep3(); wizardDraft.step = 2; renderWizardDaftarGuru();">← Kembali</button>
        <button type="button" class="btn" style="margin:0;" onclick="lanjutWizardStep3()">Selanjutnya →</button>
      </div>
    `);
    return;
  }

  if (step === 4) {
    const infoKelas = parseKelasInfo(buildKelasValue(wizardDraft.tingkat, wizardDraft.rombelNum));
    const jmlMurid = (wizardDraft.muridRaw || '').split('\n').map(x => x.trim()).filter(Boolean).length;

    showModal('📝 Daftar Jurnal Baru (4/4)', `
      ${progressHeader}
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🔐 Buat PIN Keamanan Guru</b>
        <div class="form-group" style="margin-bottom:0;">
          <label>PIN Guru (4–6 Digit Angka) *</label>
          <div class="pin-input-wrap">
            <input type="password" inputmode="numeric" maxlength="6" id="wizPin" class="form-control"
              value="${escapeHTML(wizardDraft.pin)}" placeholder="Contoh: 123456">
            <button type="button" class="btn-eye-pin" onclick="togglePinEye('wizPin', this)">👁️</button>
          </div>
          <small style="font-size:10px; color:var(--muted);">PIN ini digunakan saat Anda masuk ulang atau membuka jurnal di HP lain.</small>
        </div>
      </div>

      <div class="card" style="background:var(--paper2);">
        <b style="font-size:12px; color:var(--ink); display:block; margin-bottom:6px;">📋 Ringkasan Pendaftaran:</b>
        <div style="font-size:12px; line-height:1.65; color:var(--ink);">
          <div>• Guru: <b>${escapeHTML(wizardDraft.guru)}</b></div>
          <div>• Sekolah: <b>${escapeHTML(wizardDraft.sekolah)}</b> (${escapeHTML(wizardDraft.kodeLembaga)})</div>
          <div>• Kelas: <b>${escapeHTML(infoKelas.shortLabel)}</b> <span style="color:var(--muted);">(Kode lama: ${escapeHTML(infoKelas.legacyLabel)})</span></div>
          <div>• Jumlah Murid: <b>${jmlMurid} Murid</b></div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.8fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0;" onclick="wizardDraft.pin = (document.getElementById('wizPin').value || '').trim(); wizardDraft.step = 3; renderWizardDaftarGuru();">← Kembali</button>
        <button type="button" class="btn gold" style="margin:0;" onclick="eksekusiSelesaiWizardGuru()">✅ Selesai &amp; Masuk Jurnal</button>
      </div>
    `);
  }
}

function simpanDraftStep1() {
  const el = document.getElementById('wizGuru');
  if (el) wizardDraft.guru = el.value.trim();
}

function lanjutWizardStep1() {
  simpanDraftStep1();
  if (!wizardDraft.guru) {
    alert('Masukkan Nama Lengkap Ustadz / Ustadzah terlebih dahulu.');
    return;
  }
  wizardDraft.step = 2;
  renderWizardDaftarGuru();
}

function updatePreviewKelasWizard() {
  const tEl = document.getElementById('wizTingkat');
  const rEl = document.getElementById('wizRombel');
  const box = document.getElementById('wizKelasPreviewBox');
  if (!tEl || !rEl || !box) return;
  wizardDraft.tingkat = tEl.value;
  wizardDraft.rombelNum = rEl.value;
  const info = parseKelasInfo(buildKelasValue(tEl.value, rEl.value));
  box.innerHTML = `
    <div style="font-size:14px; font-weight:900; color:var(--th-surah-ink);">
      Kelas Terpilih: ${escapeHTML(info.shortLabel)}
    </div>
    <div style="font-size:11px; color:var(--ink); margin-top:2px;">
      Kode lama: <b>${escapeHTML(info.legacyLabel)}</b> &bull; Rombel <b>${escapeHTML(info.full)}</b>
    </div>
  `;
}

async function cekKodeLembagaWizard() {
  const kodeEl = document.getElementById('wizKodeLembaga');
  const kode = (kodeEl ? kodeEl.value : '').trim().toUpperCase();
  if (!kode) {
    alert('Ketik Kode Lembaga terlebih dahulu.');
    return;
  }
  showLoading('Memeriksa data lembaga...');
  const meta = await muatMetadataLembaga(kode, true);
  hideLoading();
  if (meta) {
    if (meta.sekolah && document.getElementById('wizSekolah')) document.getElementById('wizSekolah').value = meta.sekolah;
    if (meta.kota && document.getElementById('wizKota')) document.getElementById('wizKota').value = meta.kota;
    if (meta.kepsek && document.getElementById('wizKepsek')) document.getElementById('wizKepsek').value = meta.kepsek;
    showToast(`✅ Lembaga "${meta.sekolah || kode}" ditemukan! Data otomatis diisi.`, 'online');
  } else {
    showToast(`ℹ️ Kode "${kode}" siap digunakan untuk lembaga Anda.`);
  }
}

function simpanDraftStep2() {
  if (document.getElementById('wizKodeLembaga')) wizardDraft.kodeLembaga = document.getElementById('wizKodeLembaga').value.trim().toUpperCase();
  if (document.getElementById('wizSekolah')) wizardDraft.sekolah = document.getElementById('wizSekolah').value.trim();
  if (document.getElementById('wizKota')) wizardDraft.kota = document.getElementById('wizKota').value.trim();
  if (document.getElementById('wizKepsek')) wizardDraft.kepsek = document.getElementById('wizKepsek').value.trim();
  if (document.getElementById('wizTingkat')) wizardDraft.tingkat = document.getElementById('wizTingkat').value;
  if (document.getElementById('wizRombel')) wizardDraft.rombelNum = document.getElementById('wizRombel').value;
}

function lanjutWizardStep2() {
  simpanDraftStep2();
  if (!wizardDraft.kodeLembaga || !wizardDraft.sekolah) {
    alert('Mohon lengkapi Kode Lembaga dan Nama Sekolah / Madrasah.');
    return;
  }
  wizardDraft.step = 3;
  renderWizardDaftarGuru();
}

function updateHitunganMuridWizard(val) {
  const cnt = String(val || '').split('\n').map(x => x.trim()).filter(Boolean).length;
  const badge = document.getElementById('wizMuridCountBadge');
  if (badge) badge.textContent = `${cnt} Murid`;
}

function simpanDraftStep3() {
  if (document.getElementById('wizPreset')) wizardDraft.presetKey = document.getElementById('wizPreset').value;
  if (document.getElementById('wizMurid')) wizardDraft.muridRaw = document.getElementById('wizMurid').value;
}

function lanjutWizardStep3() {
  simpanDraftStep3();
  const names = (wizardDraft.muridRaw || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (names.length === 0) {
    alert('Masukkan minimal 1 nama murid (satu nama per baris).');
    return;
  }
  wizardDraft.step = 4;
  renderWizardDaftarGuru();
}

async function eksekusiSelesaiWizardGuru() {
  const pin = (document.getElementById('wizPin').value || '').trim();
  if (!/^\d{4,6}$/.test(pin)) {
    alert('PIN Guru wajib diisi 4 sampai 6 digit angka.');
    return;
  }
  wizardDraft.pin = pin;

  const studentNames = wizardDraft.muridRaw.split('\n').map(n => n.trim()).filter(Boolean);
  const students = studentNames.map((name, idx) => ({
    id: Date.now() + idx,
    name,
    nickname: '',
    notes: '',
    avatar: ''
  }));

  let surahSrc = UMMI_JUZ_DATA[30];
  if (wizardDraft.presetKey === 'juz30_pendek') {
    surahSrc = [
      { name: "An-Naba'", ranges: ["1-5", "6-16", "17-20", "21-30", "31-36", "37-40"] },
      { name: "Al-A'la", ranges: ["1-5", "6-10", "11-15", "16-19"] },
      { name: "Al-Ikhlas", ranges: ["1-4"] },
      { name: "Al-Falaq", ranges: ["1-5"] },
      { name: "An-Nas", ranges: ["1-6"] }
    ];
  } else if (wizardDraft.presetKey === 'juz29_ummi') {
    surahSrc = UMMI_JUZ_DATA[29];
  } else if (wizardDraft.presetKey === 'juz1_ummi') {
    surahSrc = UMMI_JUZ_DATA[1];
  }

  const surahs = surahSrc.map((s, idx) => ({
    id: 's_' + Date.now().toString(36) + '_' + idx,
    name: s.name,
    ranges: [...s.ranges]
  }));

  const kelasFormatted = buildKelasValue(wizardDraft.tingkat, wizardDraft.rombelNum);
  const cleanKelasCode = kelasFormatted.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const randSuffix = Math.floor(100 + Math.random() * 899);
  const generatedSyncId = `${wizardDraft.kodeLembaga.slice(0, 6)}_${cleanKelasCode}_${randSuffix}`;

  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  currentDate = getTodayYMD();

  state = {
    ...state,
    setupDone: true,
    guru: wizardDraft.guru,
    guruAvatar: wizardDraft.guruAvatar || '',
    sekolah: wizardDraft.sekolah,
    kota: wizardDraft.kota,
    kepsek: wizardDraft.kepsek,
    kodeLembaga: wizardDraft.kodeLembaga,
    kelas: kelasFormatted,
    syncId: generatedSyncId,
    pin: wizardDraft.pin,
    allowPeerView: false,
    students,
    surahs,
    history: {
      [currentDate]: { marks: {}, attendance: {}, touched: true }
    },
    updatedAt: Date.now(),
    deviceId: DEVICE_ID
  };

  if (state.guruAvatar) {
    localMedia.photo = getAvatarDataUrl(state.guruAvatar);
  } else if (wizardDraft.guruFotoData) {
    // Foto unggahan guru saat wizard — simpan versi kecil & versi zoom besar
    localMedia.photo = wizardDraft.guruFotoData;
    localMedia.photoZoom = wizardDraft.guruFotoZoom || '';
    state.customMediaSync = state.customMediaSync || {};
    state.customMediaSync.photo = wizardDraft.guruFotoData;
  }
  await hydrateLocalMediaFromState(state);
  await saveState(false);

  // Tampilkan kartu Kode Jurnal agar mudah dicatat/disalin guru
  showModal('🎉 Pendaftaran Berhasil!', `
    <div class="card" style="text-align:center; background:var(--th-surah); border-color:var(--green);">
      <div style="font-size:34px; margin-bottom:6px;">✅</div>
      <b style="font-size:15px; color:var(--th-surah-ink);">Jurnal Kelas ${escapeHTML(kelasFormatted)} Siap Digunakan!</b>
      <p style="font-size:11px; color:var(--ink); margin:6px 0 10px 0;">
        Simpan <b>Kode Jurnal</b> di bawah ini untuk masuk kembali atau membuka jurnal di perangkat lain:
      </p>
      <div style="background:#fff; border:2px dashed var(--green); border-radius:12px; padding:10px; font-size:16px; font-weight:900; color:#0f172a; letter-spacing:0.5px;">
        ${escapeHTML(generatedSyncId)}
      </div>
      <button type="button" class="btn-small alt" style="margin-top:8px;" onclick="salinKodeJurnal('${escapeHTML(generatedSyncId)}')">
        📋 Salin Kode Jurnal
      </button>
    </div>
    <button type="button" class="btn" style="margin-bottom:0;" onclick="tutupModal(); masukKeAplikasi();">🚀 Buka Tabel Setoran Sekarang</button>
  `);
}

function salinKodeJurnal(kode) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(kode).then(() => showToast('📋 Kode Jurnal disalin!', 'online')).catch(() => {});
  } else {
    showToast('Kode Jurnal: ' + kode);
  }
}

// ==========================================
// MASUK KE APLIKASI & PERBARUI HEADER (TERMASUK PENGUMUMAN PIMPINAN)
// ==========================================
async function masukKeAplikasi() {
  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  document.getElementById('mainApp').classList.remove('hidden');

  if (state.kodeLembaga) {
    await muatMetadataLembaga(state.kodeLembaga, false);
    if (lembagaMetaCache) {
      if (lembagaMetaCache.logo && !localMedia.logo) localMedia.logo = lembagaMetaCache.logo;
      if (lembagaMetaCache.ttdKepsek) localMedia.ttdKepsek = lembagaMetaCache.ttdKepsek;
      if (lembagaMetaCache.kepsek && !state.kepsek) state.kepsek = lembagaMetaCache.kepsek;
      if (lembagaMetaCache.alamat && !state.alamat) state.alamat = lembagaMetaCache.alamat;
      if (lembagaMetaCache.kota && !state.kota) state.kota = lembagaMetaCache.kota;
    }
  }

  perbaruiHeaderUI();
  if (window.HeaderAnims && typeof window.HeaderAnims.refreshMessages === 'function') {
    window.HeaderAnims.refreshMessages();
  }
  renderTabel();

  if (!isPeerReadOnlyMode) {
    kirimKeOnlineOtomatis();
  }
}

function perbaruiHeaderUI() {
  const defaultGuruSvg = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";
  const avatarSrc = state.guruAvatar ? getAvatarDataUrl(state.guruAvatar) : '';
  document.getElementById('hdrFoto').src = avatarSrc || localMedia.photo || defaultGuruSvg;
  document.getElementById('hdrGuru').textContent = state.guru || 'Guru Pengajar';

  const infoKelas = parseKelasInfo(state.kelas);
  const modeBadge = isPeerReadOnlyMode ? ' [Pantau Rekan]' : '';
  document.getElementById('hdrSekolah').textContent = `${state.sekolah || 'Sekolah'} • ${infoKelas.shortLabel}${modeBadge}`;

  const lblMode = document.getElementById('hdrModeLabel');
  if (lblMode) {
    lblMode.textContent = isPeerReadOnlyMode ? '👁️ PANTAU REKAN' : '📅 TANGGAL REKAP';
  }
  document.getElementById('hdrTanggalBtn').textContent = formatTanggalPendek(currentDate);

  // Pita Pengumuman Pimpinan (jika ada pengumuman aktif di lembaga)
  renderPitaPengumumanPimpinan();
}

function renderPitaPengumumanPimpinan() {
  const mainApp = document.getElementById('mainApp');
  if (!mainApp) return;
  let banner = document.getElementById('pimpinanAnnouncementBanner');
  const ann = lembagaMetaCache && lembagaMetaCache.announcement;

  if (!ann || !ann.text) {
    if (banner) banner.remove();
    return;
  }

  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'pimpinanAnnouncementBanner';
    const sheetWrap = mainApp.querySelector('.sheet-wrap');
    if (sheetWrap && sheetWrap.parentNode) {
      sheetWrap.parentNode.insertBefore(banner, sheetWrap);
    } else {
      mainApp.appendChild(banner);
    }
  }

  banner.innerHTML = `
    <div style="margin:6px 10px 2px 10px; padding:8px 12px; border-radius:12px; background:linear-gradient(90deg, #fef3c7, #fde68a); border:1.5px solid #f59e0b; color:#78350f; font-size:11px; display:flex; align-items:flex-start; gap:8px;">
      <span style="font-size:15px; line-height:1.2;">📢</span>
      <div style="flex:1; min-width:0; line-height:1.4;">
        <b>Info ${escapeHTML(ann.role || 'Pimpinan')} (${escapeHTML(ann.author || 'Lembaga')}):</b>
        <span>${escapeHTML(ann.text)}</span>
      </div>
    </div>
  `;
}

function kembaliKeHalamanAwal() {
  tutupModal();
  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  renderHalamanAwalBersih();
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
        <input type="text" id="logGuruSyncId" class="form-control" value="${escapeHTML(state.syncId || '')}" placeholder="Contoh: MIPDF_3WB_123">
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

  showLoading('Mengunduh & menyinkronkan data jurnal...');
  try {
    const row = await tarikDataCloudBySyncId(syncId);
    if (!row || !row.payload) {
      hideLoading();
      alert('Kode Jurnal tidak ditemukan di database D1.');
      return;
    }
    const remote = row.payload;
    if (String(remote.pin || '') !== pin) {
      hideLoading();
      alert('PIN Guru salah! Periksa kembali PIN Anda.');
      return;
    }
    isPeerReadOnlyMode = false;
    isPimpinanMode = false;
    state = { ...state, ...remote, setupDone: true, deviceId: DEVICE_ID };
    await JurnalDB.set('cloud_revisi_' + state.syncId, remote.updatedAt || 0);
    window._lastCloudHash = null;
    currentDate = getTodayYMD();

    // Simpan semua data, avatar, foto & TTD ke IndexedDB agar login berikutnya 0 egress
    await hydrateLocalMediaFromState(state);
    await JurnalDB.set('app_state_v21', state);

    hideLoading();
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
// PINTU RAHASIA 2: PORTAL PIMPINAN LEMBAGA (KETUK 5× DI LAYAR AWAL)
// ==========================================
function bukaPortalPimpinanRahasia() {
  showModal('🏛️ Portal Pimpinan Lembaga', `
    <div class="card" style="text-align:center; background:var(--th-surah); border-color:var(--green);">
      <div style="font-size:32px; margin-bottom:4px;">🏛️</div>
      <b style="font-size:14px; color:var(--th-surah-ink);">Akses Khusus Pimpinan Sekolah / Madrasah</b>
      <p style="font-size:11px; color:var(--ink); margin:5px 0 0 0; line-height:1.5;">
        Pantau klasemen &amp; keaktifan seluruh kelas, cari progres murid lintas kelas, kelola kop &amp; pengumuman sekolah, serta lihat daftar tim pimpinan.
      </p>
    </div>

    <div style="display:flex; flex-direction:column; gap:10px;">
      <button type="button" class="btn gold" style="margin:0; padding:13px;" onclick="bukaModalLoginPimpinan()">
        🔑 Masuk Akun Pimpinan
      </button>
      <button type="button" class="btn alt" style="margin:0; padding:13px;" onclick="bukaModalDaftarPimpinan()">
        📝 Daftar Akun Pimpinan Baru
      </button>
    </div>
  `, { center: true });
}

function bukaModalLoginPimpinan() {
  showModal('🔑 Masuk Akun Pimpinan', `
    <div class="card">
      <div class="form-group">
        <label>Kode Lembaga Sekolah</label>
        <input type="text" id="logPimKode" class="form-control" style="text-transform:uppercase; font-weight:800;"
          value="${escapeHTML(currentPimpinanKode || state.kodeLembaga || '')}" placeholder="Contoh: MIPDF">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>PIN Pribadi Pimpinan (4–6 Angka)</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="logPimPin" class="form-control" placeholder="Masukkan PIN Pimpinan">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('logPimPin', this)">👁️</button>
        </div>
      </div>
    </div>
    <button type="button" class="btn gold" onclick="eksekusiLoginPimpinan()">🏛️ Buka Dasbor Pimpinan</button>
    <button type="button" class="btn alt" style="margin-bottom:0;" onclick="bukaModalDaftarPimpinan()">📝 Belum Punya Akun Pimpinan? Daftar</button>
  `, { onBack: () => bukaPortalPimpinanRahasia() });
}

function bukaModalDaftarPimpinan() {
  const avSrc = getAvatarDataUrl(pimpinanRegDraft.avatar);
  const roles = [
    'Kepala Sekolah',
    'Koordinator Ummi',
    'Koordinator Tahfidz',
    'Bendahara Ummi',
    'Bendahara Tahfidz',
    'sekertaris ummi',
    'sekertaris tahfidz',
    'Jabatan Lain'
  ];

  showModal('📝 Daftar Akun Pimpinan', `
    <div class="card" style="text-align:center;">
      <img src="${avSrc}" alt="Avatar Pimpinan" style="width:68px; height:68px; border-radius:50%; object-fit:cover; border:3px solid var(--gold); background:#fff;">
      <div style="margin-top:6px;">
        <button type="button" class="btn-small alt" onclick="simpanDraftDaftarPimpinan(); bukaPemilihAvatar('pimpinan_reg', null, () => bukaModalDaftarPimpinan())">
          🎭 Pilih Avatar Pimpinan
        </button>
      </div>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Kode Lembaga Sekolah *</label>
        <input type="text" id="regPimKode" class="form-control" style="text-transform:uppercase; font-weight:800;"
          value="${escapeHTML(pimpinanRegDraft.kodeLembaga)}" placeholder="Contoh: MIPDF">
      </div>

      <div class="form-group">
        <label>Kode Rahasia / Undangan Pimpinan *</label>
        <input type="text" id="regPimSecret" class="form-control" value="${escapeHTML(pimpinanRegDraft.secretCode)}"
          placeholder="Buat baru (jika pimpinan pertama) / isi kode dari Kepsek">
        <small style="font-size:10px; color:var(--muted);">Jika lembaga sudah memiliki pimpinan, masukkan Kode Rahasia Pimpinan dari Kepala Madrasah.</small>
      </div>

      <div class="form-group">
        <label>Nama Sekolah / Madrasah *</label>
        <input type="text" id="regPimSekolah" class="form-control" value="${escapeHTML(pimpinanRegDraft.sekolah)}" placeholder="Contoh: MI Plus Darul Falah">
      </div>

      <div class="form-group">
        <label>Nama Lengkap Pimpinan *</label>
        <input type="text" id="regPimName" class="form-control" value="${escapeHTML(pimpinanRegDraft.name)}" placeholder="Contoh: Abah Wahid / Ustadzah ...">
      </div>

      <div class="form-group">
        <label>Jabatan di Lembaga *</label>
        <select id="regPimRole" class="form-control" onchange="toggleJabatanLainPimpinan()">
          ${roles.map(r => `<option value="${escapeHTML(r)}" ${pimpinanRegDraft.role === r ? 'selected' : ''}>${escapeHTML(r)}</option>`).join('')}
        </select>
        <div id="regPimRoleCustomWrap" style="margin-top:8px; display:${pimpinanRegDraft.role === 'Jabatan Lain' ? 'block' : 'none'};">
          <input type="text" id="regPimRoleCustom" class="form-control" value="${escapeHTML(pimpinanRegDraft.roleCustom || '')}" placeholder="Tulis nama jabatan (opsional)">
        </div>
      </div>

      <div class="form-group" style="margin-bottom:0;">
        <label>Buat PIN Pribadi Anda (4–6 Digit Angka) *</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="regPimPin" class="form-control" value="${escapeHTML(pimpinanRegDraft.pin)}" placeholder="Contoh: 654321">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('regPimPin', this)">👁️</button>
        </div>
      </div>
    </div>

    <button type="button" class="btn gold" style="margin-bottom:0;" onclick="eksekusiDaftarPimpinan()">✅ Daftarkan &amp; Masuk Dasbor Pimpinan</button>
  `, { onBack: () => bukaPortalPimpinanRahasia() });
}

function toggleJabatanLainPimpinan() {
  const sel = document.getElementById('regPimRole');
  const wrap = document.getElementById('regPimRoleCustomWrap');
  if (wrap) wrap.style.display = (sel && sel.value === 'Jabatan Lain') ? 'block' : 'none';
}

function simpanDraftDaftarPimpinan() {
  if (document.getElementById('regPimKode')) pimpinanRegDraft.kodeLembaga = document.getElementById('regPimKode').value.trim().toUpperCase();
  if (document.getElementById('regPimSecret')) pimpinanRegDraft.secretCode = document.getElementById('regPimSecret').value.trim();
  if (document.getElementById('regPimSekolah')) pimpinanRegDraft.sekolah = document.getElementById('regPimSekolah').value.trim();
  if (document.getElementById('regPimName')) pimpinanRegDraft.name = document.getElementById('regPimName').value.trim();
  if (document.getElementById('regPimRole')) pimpinanRegDraft.role = document.getElementById('regPimRole').value;
  if (document.getElementById('regPimRoleCustom')) pimpinanRegDraft.roleCustom = document.getElementById('regPimRoleCustom').value.trim();
  if (document.getElementById('regPimPin')) pimpinanRegDraft.pin = document.getElementById('regPimPin').value.trim();
}

async function eksekusiDaftarPimpinan() {
  simpanDraftDaftarPimpinan();
  const { kodeLembaga, secretCode, sekolah, name, role, roleCustom, avatar, pin } = pimpinanRegDraft;
  const finalRole = role === 'Jabatan Lain' ? ((roleCustom || '').trim() || 'Jabatan Lain') : role;

  if (!kodeLembaga || !secretCode || !sekolah || !name) {
    alert('Mohon lengkapi Kode Lembaga, Kode Rahasia Pimpinan, Nama Sekolah, dan Nama Pimpinan.');
    return;
  }
  if (!/^\d{4,6}$/.test(pin)) {
    alert('PIN Pribadi Pimpinan wajib 4 sampai 6 digit angka.');
    return;
  }
  if (!isCloudConfigured()) {
    alert('URL Worker Cloudflare belum diisi di js/config.js.');
    return;
  }

  showLoading('Mendaftarkan akun pimpinan lembaga...');
  try {
    let meta = await muatMetadataLembaga(kodeLembaga, true);
    if (meta && meta.leaders && meta.leaders.length > 0) {
      // Validasi kode rahasia pimpinan yang sudah ditetapkan lembaga
      if (String(meta.secretCode || '') !== secretCode) {
        hideLoading();
        alert('Kode Rahasia Pimpinan tidak sesuai dengan yang terdaftar di lembaga ini.');
        return;
      }
    } else {
      meta = {
        kodeLembaga,
        secretCode,
        sekolah,
        alamat: '',
        kota: '',
        kepsek: (finalRole === 'Kepala Sekolah' || finalRole === 'Kepala Madrasah / Mudir') ? name : '',
        logo: '',
        ttdKepsek: '',
        announcement: null,
        leaders: []
      };
    }

    if ((finalRole === 'Kepala Sekolah' || finalRole === 'Kepala Madrasah / Mudir') && !meta.kepsek) {
      meta.kepsek = name;
    }

    const newLeader = {
      id: 'PIM_' + Date.now().toString(36),
      name,
      role: finalRole,
      pin,
      avatar,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      active: true
    };

    meta.leaders.push(newLeader);
    await simpanMetadataLembaga(kodeLembaga, meta);

    // Daftarkan akun juga ke tabel pimpinan_accounts Worker (agar TTD terpusat
    // & penyuntikan TTD ke data guru bekerja; 409 = sudah ada, dianggap sukses)
    try {
      await cloudPimpinanRegister({ nama: name, jabatan: finalRole, sekolah, kodeLembaga, pin });
    } catch (e) { /* akun tetap tercatat di metadata lembaga */ }

    // Muat daftar kelas di lembaga tersebut (1 panggilan: login_pimpinan)
    pimpinanClassesCache = await muatKelasDasborPimpinan(kodeLembaga, pin);

    currentPimpinanKode = kodeLembaga;
    currentPimpinanAccount = newLeader;
    isPimpinanMode = true;
    activePimpinanTab = 'kelas';
    if (typeof simpanSesiPimpinanLokal === 'function') {
      await simpanSesiPimpinanLokal(kodeLembaga, newLeader, pimpinanClassesCache, lembagaMetaCache);
    }

    hideLoading();
    tutupModal();
    renderDasborPimpinan();
    showToast(`✅ Akun Pimpinan (${finalRole}) berhasil terdaftar!`, 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal mendaftarkan akun pimpinan: ' + e.message);
  }
}

// Muat seluruh kelas lembaga untuk dasbor pimpinan: utama via login_pimpinan
// (1 panggilan, mencakup semua kelas walau saklar pantau rekan-nya OFF),
// cadangan via peer_list + load per kelas bila akun native belum ada.
async function muatKelasDasborPimpinan(kode, pin) {
  try {
    const login = await cloudPimpinanLogin(kode, pin);
    return login.classes;
  } catch (e) {
    const rows = await cloudListRows(kode);
    return rows
      .map(r => r.payload)
      .filter(p => p && String(p.kodeLembaga || '').toUpperCase() === String(kode || '').toUpperCase());
  }
}

async function eksekusiLoginPimpinan() {
  const kode = (document.getElementById('logPimKode').value || '').trim().toUpperCase();
  const pin = (document.getElementById('logPimPin').value || '').trim();
  if (!kode || !pin) { alert('Masukkan Kode Lembaga dan PIN Pimpinan.'); return; }
  if (!isCloudConfigured()) { alert('URL Worker Cloudflare belum diisi di js/config.js.'); return; }

  showLoading('Memuat data lembaga & kelas...');
  try {
    const meta = await muatMetadataLembaga(kode, true);
    let matchedLeader = null;
    let matchedClasses = null;

    // Jalur utama: akun pimpinan native di tabel Worker (PIN divalidasi server)
    try {
      const login = await cloudPimpinanLogin(kode, pin);
      matchedClasses = login.classes;
      matchedLeader = {
        id: login.account.id || 'PIM_NATIVE',
        name: login.account.nama || 'Pimpinan Lembaga',
        role: login.account.jabatan || 'Kepala Madrasah / Mudir',
        avatar: AVATAR_GURU_DEFAULT,
        pin,
        lastActiveAt: Date.now(),
        active: true
      };
    } catch (eNative) {
      // Cadangan 1: akun pimpinan lama yang masih tersimpan di metadata lembaga
      if (meta && Array.isArray(meta.leaders) && meta.leaders.length > 0) {
        matchedLeader = meta.leaders.find(l => l.active !== false && String(l.pin) === pin);
        if (!matchedLeader) {
          hideLoading();
          alert('PIN Pimpinan salah atau akun pimpinan Anda telah dinonaktifkan.');
          return;
        }
        matchedLeader.lastActiveAt = Date.now();
        await simpanMetadataLembaga(kode, meta);
        // Ikat akun lama ke tabel pimpinan Worker (best-effort) agar fitur TTD terpusat ikut aktif
        cloudPimpinanRegister({
          nama: matchedLeader.name,
          jabatan: matchedLeader.role,
          sekolah: meta.sekolah || '',
          kodeLembaga: kode,
          pin
        }).catch(() => {});
      } else {
        // Cadangan 2: PIN pimpinan lama yang disimpan di jurnal kelas (lembagaPin)
        const rowsLembaga = await cloudListRows(kode);
        matchedClasses = rowsLembaga
          .map(r => r.payload)
          .filter(p => p && String(p.kodeLembaga || '').toUpperCase() === kode);
        const validLegacy = matchedClasses.some(p => p.lembagaPin && String(p.lembagaPin) === pin);
        if (!validLegacy) {
          hideLoading();
          alert('Kode Lembaga belum memiliki akun pimpinan atau PIN salah. Silakan daftar akun pimpinan terlebih dahulu.');
          return;
        }
        matchedLeader = {
          id: 'LEGACY_PIM',
          name: 'Pimpinan Lembaga',
          role: 'Kepala Madrasah / Mudir',
          avatar: AVATAR_GURU_DEFAULT,
          pin,
          lastActiveAt: Date.now(),
          active: true
        };
      }
    }

    if (!matchedClasses) matchedClasses = await muatKelasDasborPimpinan(kode, pin);
    pimpinanClassesCache = matchedClasses;
    currentPimpinanKode = kode;
    currentPimpinanAccount = matchedLeader;
    isPimpinanMode = true;
    activePimpinanTab = 'kelas';
    if (typeof simpanSesiPimpinanLokal === 'function') {
      await simpanSesiPimpinanLokal(kode, matchedLeader, matchedClasses, lembagaMetaCache);
    }

    hideLoading();
    tutupModal();
    renderDasborPimpinan();
    showToast(`🏛️ Selamat datang, ${matchedLeader.name}!`, 'online');
  } catch (e) {
    hideLoading();
    alert('Terjadi kesalahan jaringan: ' + e.message);
  }
}

// ==========================================
// DASBOR PIMPINAN LEMBAGA (6 FITUR UNGGULAN & 4 TAB TERPADU)
// ==========================================
function setTabDasborPimpinan(tabName) {
  activePimpinanTab = tabName;
  renderDasborPimpinan();
}

function renderDasborPimpinan() {
  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.remove('hidden');

  const meta = lembagaMetaCache || {};
  const sekolahNama = meta.sekolah || (pimpinanClassesCache[0] ? pimpinanClassesCache[0].sekolah : currentPimpinanKode);
  const leaderName = currentPimpinanAccount ? currentPimpinanAccount.name : 'Pimpinan';
  const leaderRole = currentPimpinanAccount ? currentPimpinanAccount.role : '';

  document.getElementById('pimSekolahTitle').textContent = sekolahNama;
  document.getElementById('pimKodeSub').textContent = `${leaderName} (${leaderRole}) • Kode: ${currentPimpinanKode}`;

  // Hitung statistik seluruh kelas + radar keaktifan + data klasemen
  let totalMuridAll = 0;
  let totalMumtazAll = 0;
  let sumAvgPct = 0;
  const nowMs = Date.now();

  const enrichedClasses = pimpinanClassesCache.map((cls, origIdx) => {
    const sts = cls.students || [];
    const surahs = cls.surahs || [];
    let totalCols = 0;
    surahs.forEach(s => { totalCols += (s.ranges || []).length; });

    const dates = Object.keys(cls.history || {}).sort();
    const latestDate = dates.length > 0 ? dates[dates.length - 1] : '';
    const marks = (latestDate && cls.history[latestDate] && cls.history[latestDate].marks) || {};

    let clsPctSum = 0;
    let clsMumtaz = 0;
    const studentDetails = sts.map(st => {
      let done = 0;
      const doneSurahNames = [];
      surahs.forEach(s => {
        const rLen = (s.ranges || []).length;
        let sDone = 0;
        (s.ranges || []).forEach((_, rIdx) => {
          const v = marks[`${st.id}_${s.id}_${rIdx}`];
          if (v === 'good' || v === 'mid') {
            done++;
            sDone++;
          }
        });
        if (rLen > 0 && sDone === rLen) doneSurahNames.push(s.name);
      });
      const pct = totalCols === 0 ? 0 : Math.round((done / totalCols) * 100);
      clsPctSum += pct;
      if (totalCols > 0 && pct === 100) clsMumtaz++;
      return { st, done, totalCols, pct, doneSurahNames };
    });

    const avgCls = sts.length === 0 ? 0 : Math.round(clsPctSum / sts.length);
    totalMuridAll += sts.length;
    totalMumtazAll += clsMumtaz;
    sumAvgPct += avgCls;

    // Radar keaktifan jurnal berdasarkan updatedAt atau tanggal riwayat terakhir
    const lastTs = cls.updatedAt || (latestDate ? new Date(latestDate).getTime() : 0);
    const diffDays = lastTs ? Math.floor((nowMs - lastTs) / (1000 * 60 * 60 * 24)) : 99;
    let radarBadge = `<span style="background:#fee2e2; color:#b91c1c; padding:2px 7px; border-radius:99px; font-weight:800;">🔴 Pasif (${diffDays > 60 ? 'Lama' : diffDays + ' hr lalu'})</span>`;
    if (diffDays <= 2) {
      radarBadge = `<span style="background:#dcfce7; color:#15803d; padding:2px 7px; border-radius:99px; font-weight:800;">🟢 Aktif (${diffDays === 0 ? 'Hari ini' : diffDays + ' hr lalu'})</span>`;
    } else if (diffDays <= 6) {
      radarBadge = `<span style="background:#fef3c7; color:#b45309; padding:2px 7px; border-radius:99px; font-weight:800;">🟡 Perlu Cek (${diffDays} hr lalu)</span>`;
    }

    return {
      cls,
      origIdx,
      infoKelas: parseKelasInfo(cls.kelas),
      sts,
      totalCols,
      latestDate,
      avgCls,
      clsMumtaz,
      radarBadge,
      studentDetails
    };
  });

  // Urutkan untuk Klasemen Antar-Kelas (rata-rata tertinggi, lalu jumlah mumtaz)
  const rankedClasses = [...enrichedClasses].sort((a, b) => {
    if (b.avgCls !== a.avgCls) return b.avgCls - a.avgCls;
    return b.clsMumtaz - a.clsMumtaz;
  });

  const avgInstitution = pimpinanClassesCache.length === 0 ? 0 : Math.round(sumAvgPct / pimpinanClassesCache.length);

  const navTabsHTML = `
    <div class="sub-tabs" style="margin-bottom:12px;">
      <button type="button" class="sub-tab-btn ${activePimpinanTab === 'kelas' ? 'active' : ''}" onclick="setTabDasborPimpinan('kelas')">🏆 Kelas</button>
      <button type="button" class="sub-tab-btn ${activePimpinanTab === 'cari' ? 'active' : ''}" onclick="setTabDasborPimpinan('cari')">🔍 Cari Murid</button>
      <button type="button" class="sub-tab-btn ${activePimpinanTab === 'kop' ? 'active' : ''}" onclick="setTabDasborPimpinan('kop')">📢 Info &amp; Kop</button>
      <button type="button" class="sub-tab-btn ${activePimpinanTab === 'tim' ? 'active' : ''}" onclick="setTabDasborPimpinan('tim')">👔 Tim (${(meta.leaders || []).length || 1})</button>
    </div>
  `;

  const topStatsHTML = `
    <div class="stat-grid" style="grid-template-columns:repeat(3,1fr); gap:7px; margin-bottom:10px;">
      <div class="stat-box" style="padding:10px 6px;"><b>${totalMuridAll}</b><small>Total Murid</small></div>
      <div class="stat-box" style="padding:10px 6px;"><b>${avgInstitution}%</b><small>Rata-rata Sekolah</small></div>
      <div class="stat-box" style="padding:10px 6px;"><b>${totalMumtazAll}</b><small>👑 Tuntas 100%</small></div>
    </div>
    ${navTabsHTML}
  `;

  // TAB 1: KLASEMEN ANTAR-KELAS & RADAR KEAKTIFAN
  if (activePimpinanTab === 'kelas') {
    const classCardsHTML = rankedClasses.map((item, rankIdx) => {
      const rankBadge = rankIdx === 0 ? '🥇 #1' : rankIdx === 1 ? '🥈 #2' : rankIdx === 2 ? '🥉 #3' : `#${rankIdx + 1}`;
      return `
        <div class="card" style="cursor:pointer;" onclick="bukaDetailKelasPimpinan(${item.origIdx})">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span style="background:var(--gold); color:#fff; font-size:10px; font-weight:900; padding:2px 7px; border-radius:8px;">${rankBadge}</span>
                <b style="font-size:15px; color:var(--green);">Kelas ${escapeHTML(item.infoKelas.shortLabel)}</b>
                <span style="font-size:10px; color:var(--muted);">(${escapeHTML(item.infoKelas.legacyLabel)})</span>
              </div>
              <div style="font-size:12px; color:var(--ink); font-weight:700; margin-top:4px;">👨‍🏫 ${escapeHTML(item.cls.guru)}</div>
              <div style="font-size:11px; color:var(--muted); margin-top:2px;">
                ${item.sts.length} Murid &bull; ${item.clsMumtaz} Mumtaz &bull; Update: ${formatTanggalPendek(item.latestDate)}
              </div>
              <div style="font-size:10px; margin-top:5px;">${item.radarBadge}</div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
              <span style="font-size:21px; font-weight:900; color:var(--green);">${item.avgCls}%</span>
              <div style="font-size:10px; color:var(--muted);">Rata-rata</div>
            </div>
          </div>
          <div style="height:7px; background:var(--paper2); border-radius:6px; overflow:hidden; margin-top:8px;">
            <div style="height:100%; width:${item.avgCls}%; background:var(--green);"></div>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('pimpinanBody').innerHTML = `
      ${topStatsHTML}
      <div style="display:grid; grid-template-columns:1fr 1fr 0.7fr; gap:6px; margin-bottom:12px;">
        <button type="button" class="btn" style="margin:0; font-size:11px; padding:9px 6px;" onclick="eksporRekapCsvLembaga()">📊 Rekap CSV</button>
        <button type="button" class="btn alt" style="margin:0; font-size:11px; padding:9px 6px;" onclick="eksporBackupGabunganLembaga()">📦 Backup JSON</button>
        <button type="button" class="btn alt" style="margin:0; font-size:11px; padding:9px 6px;" onclick="muatUlangDasborPimpinan()">🔄 Segarkan</button>
      </div>
      <div style="font-size:11px; font-weight:800; color:var(--green); margin-bottom:8px;">
        🏆 KLASEMEN ANTAR-KELAS &amp; RADAR KEAKTIFAN (Ketuk Kelas untuk Rincian):
      </div>
      ${classCardsHTML || '<div class="card"><p style="font-size:12px; margin:0;">Belum ada kelas yang bergabung dengan Kode Lembaga ini.</p></div>'}
    `;
    return;
  }

  // TAB 2: PENCARIAN MURID LINTAS KELAS (GLOBAL SEARCH)
  if (activePimpinanTab === 'cari') {
    window._pimEnrichedCache = enrichedClasses;
    document.getElementById('pimpinanBody').innerHTML = `
      ${topStatsHTML}
      <div class="card">
        <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:6px;">
          🔍 Pencarian Murid Lintas Kelas (Semua Kelas)
        </label>
        <input type="search" id="pimGlobalSearchInput" class="form-control"
          placeholder="Ketik nama murid untuk melihat capaian hafalannya..."
          oninput="renderHasilCariMuridPimpinan(this.value)">
      </div>
      <div id="pimGlobalSearchResults"></div>
    `;
    renderHasilCariMuridPimpinan('');
    return;
  }

  // TAB 3: PAPAN PENGUMUMAN PIMPINAN & KOP / TTD KEPALA MADRASAH TERPUSAT
  if (activePimpinanTab === 'kop') {
    const annText = (meta.announcement && meta.announcement.text) || '';
    const defaultLogo = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%2316a34a' xmlns='http://www.w3.org/2000/svg'><path d='M12 3L1 9l11 6 9-4.91V17h2V9L12 3z'/></svg>";

    document.getElementById('pimpinanBody').innerHTML = `
      ${topStatsHTML}
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">📢 Papan Pengumuman ke Seluruh Guru</b>
        <p style="font-size:11px; color:var(--muted); margin-top:0;">
          Pesan ini akan tampil otomatis di bagian atas layar jurnal seluruh ustadz &amp; ustadzah di <b>${escapeHTML(sekolahNama)}</b>.
        </p>
        <textarea id="pimAnnText" class="form-control" style="min-height:70px;"
          placeholder="Contoh: Jadwal Munaqasyah Juz 30 dilaksanakan hari Sabtu. Mohon seluruh guru memperbarui setoran.">${escapeHTML(annText)}</textarea>
        <div style="display:grid; grid-template-columns:1.6fr 1fr; gap:8px; margin-top:8px;">
          <button type="button" class="btn" style="margin:0; font-size:12px;" onclick="simpanPengumumanPimpinan(false)">📢 Terbitkan Info</button>
          <button type="button" class="btn danger" style="margin:0; font-size:12px;" onclick="simpanPengumumanPimpinan(true)">🗑️ Hapus Info</button>
        </div>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🏫 Kop Madrasah &amp; TTD Kepala Madrasah Terpusat</b>
        <p style="font-size:11px; color:var(--muted); margin-top:0;">
          Logo, alamat, nama, dan tanda tangan Kepala Madrasah yang disimpan di sini otomatis terpasang pada Laporan JPG/PDF dan Piagam Mumtaz seluruh kelas.
        </p>
        <div style="display:flex; gap:10px; align-items:center; margin-bottom:10px;">
          <img id="pimPrevLogo" src="${meta.logo || defaultLogo}" alt="Logo" style="width:52px; height:52px; border-radius:12px; object-fit:contain; border:1px solid var(--line); background:#fff; padding:4px;">
          <div>
            <button type="button" class="btn-small alt" onclick="document.getElementById('inpPimLogo').click()">🖼️ Unggah Logo Sekolah</button>
            <input type="file" id="inpPimLogo" accept="image/*" class="hidden" onchange="prosesUploadLogoPimpinan(event)">
          </div>
        </div>

        <div class="form-group">
          <label>Nama Sekolah / Madrasah</label>
          <input type="text" id="pimKopSekolah" class="form-control" value="${escapeHTML(meta.sekolah || sekolahNama)}">
        </div>
        <div class="form-group">
          <label>Alamat Lengkap Kop Surat</label>
          <input type="text" id="pimKopAlamat" class="form-control" value="${escapeHTML(meta.alamat || '')}" placeholder="Jl. ...">
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="form-group">
            <label>Kota Titimangsa</label>
            <input type="text" id="pimKopKota" class="form-control" value="${escapeHTML(meta.kota || '')}" placeholder="Jombang">
          </div>
          <div class="form-group">
            <label>Nama Kepala Madrasah</label>
            <input type="text" id="pimKopKepsek" class="form-control" value="${escapeHTML(meta.kepsek || '')}" placeholder="Nama Kepsek">
          </div>
        </div>

        <div style="margin-bottom:10px;">
          <label style="font-size:12px; font-weight:700; display:block; margin-bottom:5px;">✍️ Tanda Tangan Kepala Madrasah:</label>
          ${meta.ttdKepsek
            ? `<div style="background:#fff; border:1px solid var(--line); border-radius:10px; padding:6px; text-align:center; margin-bottom:6px;">
                <img src="${meta.ttdKepsek}" alt="TTD Kepsek" style="max-height:64px; max-width:100%;">
              </div>`
            : `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">Belum ada TTD Kepala Madrasah terpusat.</div>`}
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn-small alt" onclick="bukaCanvasTtdPimpinan()">✍️ Tanda Tangan di Layar</button>
            <button type="button" class="btn-small alt" onclick="document.getElementById('inpPimTtd').click()">📷 Unggah Foto TTD</button>
            <input type="file" id="inpPimTtd" accept="image/*" class="hidden" onchange="prosesUploadTtdPimpinan(event)">
          </div>
        </div>

        <button type="button" class="btn gold" style="margin-bottom:0;" onclick="simpanKopTerpusatPimpinan()">💾 Simpan Kop &amp; TTD Terpusat</button>
      </div>
    `;
    return;
  }

  // TAB 4: DAFTAR TIM PIMPINAN LEMBAGA
  if (activePimpinanTab === 'tim') {
    const leaders = Array.isArray(meta.leaders) ? meta.leaders : [];
    const isTopLeader = currentPimpinanAccount && (currentPimpinanAccount.role === 'Kepala Sekolah' || currentPimpinanAccount.role === 'Kepala Madrasah / Mudir');

    const leadersHTML = leaders.length > 0
      ? leaders.map(l => {
          const av = getAvatarDataUrl(l.avatar || AVATAR_GURU_DEFAULT);
          const isMe = currentPimpinanAccount && currentPimpinanAccount.id === l.id;
          const isActive = l.active !== false;
          const lastSeen = l.lastActiveAt ? formatTanggalPendek(new Date(l.lastActiveAt).toISOString().slice(0, 10)) : '-';

          return `
            <div class="card" style="display:flex; align-items:center; gap:10px; opacity:${isActive ? '1' : '0.6'};">
              <img src="${av}" alt="${escapeHTML(l.name)}" style="width:48px; height:48px; border-radius:50%; object-fit:cover; border:2px solid var(--gold); background:#fff; flex-shrink:0;">
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                  <b style="font-size:13px; color:var(--ink);">${escapeHTML(l.name)}</b>
                  ${isMe ? `<span style="background:#dcfce7; color:#15803d; font-size:9px; font-weight:800; padding:1px 6px; border-radius:6px;">Anda</span>` : ''}
                  ${!isActive ? `<span style="background:#fee2e2; color:#b91c1c; font-size:9px; font-weight:800; padding:1px 6px; border-radius:6px;">Nonaktif</span>` : ''}
                </div>
                <div style="font-size:11px; font-weight:800; color:var(--green); margin-top:2px;">👔 ${escapeHTML(l.role)}</div>
                <div style="font-size:10px; color:var(--muted); margin-top:2px;">Terakhir pantau: ${lastSeen}</div>
              </div>
              ${(isTopLeader && !isMe) ? `
                <button type="button" class="btn-small ${isActive ? 'danger' : 'alt'}" style="font-size:10px; padding:5px 8px;"
                  onclick="toggleStatusAkunPimpinan('${escapeHTML(l.id)}')">
                  ${isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              ` : ''}
            </div>
          `;
        }).join('')
      : `<div class="card"><p style="font-size:12px; margin:0;">Anda masuk menggunakan PIN Pimpinan warisan kelas. Daftarkan akun individual di bawah agar profil seluruh tim pimpinan tercatat.</p></div>`;

    document.getElementById('pimpinanBody').innerHTML = `
      ${topStatsHTML}
      <div class="card" style="background:var(--th-surah); border-color:var(--green);">
        <b style="font-size:12px; color:var(--th-surah-ink);">🔑 Info Undangan Pimpinan Baru</b>
        <div style="font-size:11px; color:var(--ink); margin-top:4px; line-height:1.5;">
          Bagikan kode berikut kepada Wakil Kepala, Koordinator Tahfidz, Sekretaris, atau Bendahara untuk mendaftar akun pimpinan mereka masing-masing:<br>
          • Kode Lembaga: <b>${escapeHTML(currentPimpinanKode)}</b><br>
          • Kode Rahasia Pimpinan: <b>${escapeHTML(meta.secretCode || '(Belum diatur — silakan daftar akun baru)')}</b>
        </div>
      </div>

      <div style="font-size:11px; font-weight:800; color:var(--green); margin-bottom:8px;">
        👔 DAFTAR PIMPINAN TERDAFTAR DI LEMBAGA INI:
      </div>
      ${leadersHTML}
    `;
  }
}

function renderHasilCariMuridPimpinan(keyword = '') {
  const box = document.getElementById('pimGlobalSearchResults');
  if (!box) return;
  const list = window._pimEnrichedCache || [];
  const q = keyword.trim().toLowerCase();

  const matches = [];
  list.forEach(item => {
    item.studentDetails.forEach(sd => {
      if (!q || (sd.st.name || '').toLowerCase().includes(q) || (item.infoKelas.shortLabel || '').toLowerCase().includes(q)) {
        matches.push({ item, sd });
      }
    });
  });

  if (matches.length === 0) {
    box.innerHTML = `<div class="card"><p style="font-size:12px; color:var(--muted); margin:0; text-align:center;">Tidak ada nama murid yang cocok dengan "${escapeHTML(keyword)}".</p></div>`;
    return;
  }

  const shown = matches.slice(0, 40);
  window._pimCariCache = shown; // dipakai tombol Grafik / Link Wali (pimGrafik, dst.)
  box.innerHTML = shown.map(({ item, sd }, i) => `
    <div class="card" style="padding:10px 12px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div style="min-width:0; flex:1;">
          <b style="font-size:13px; color:var(--ink);">${escapeHTML(sd.st.name)} ${sd.pct === 100 && sd.totalCols > 0 ? '👑' : ''}</b>
          <div style="font-size:11px; color:var(--green); font-weight:700; margin-top:2px;">
            Kelas ${escapeHTML(item.infoKelas.shortLabel)} (${escapeHTML(item.infoKelas.legacyLabel)}) &bull; ${escapeHTML(item.cls.guru)}
          </div>
          <div style="font-size:10px; color:var(--muted); margin-top:2px;">
            Tuntas: <b>${sd.done}/${sd.totalCols}</b> blok ${sd.doneSurahNames.length > 0 ? '• Surah selesai: ' + escapeHTML(sd.doneSurahNames.join(', ')) : ''}
          </div>
        </div>
        <span style="font-size:15px; font-weight:900; color:${sd.pct === 100 ? '#d97706' : 'var(--green)'};">${sd.pct}%</span>
      </div>
      <div style="display:flex; gap:5px; margin-top:7px; flex-wrap:wrap;">
        <button type="button" class="btn-small alt" style="padding:3px 9px; font-size:10px;" onclick="pimGrafik(${i})">📈 Grafik</button>
        <button type="button" class="btn-small alt" style="padding:3px 9px; font-size:10px;" onclick="pimWali(${i})">🔗 Link Wali</button>
      </div>
    </div>
  `).join('') + (matches.length > 40 ? `<p style="font-size:11px; color:var(--muted); text-align:center;">Menampilkan 40 dari ${matches.length} murid. Ketik nama lebih spesifik untuk menyaring.</p>` : '');
}

async function simpanPengumumanPimpinan(isClear = false) {
  const txt = isClear ? '' : (document.getElementById('pimAnnText').value || '').trim();
  showLoading(isClear ? 'Menghapus pengumuman...' : 'Menerbitkan pengumuman...');
  const meta = (await muatMetadataLembaga(currentPimpinanKode, true)) || {
    kodeLembaga: currentPimpinanKode,
    sekolah: pimpinanClassesCache[0] ? pimpinanClassesCache[0].sekolah : currentPimpinanKode,
    leaders: []
  };

  meta.announcement = txt
    ? {
        text: txt,
        author: currentPimpinanAccount ? currentPimpinanAccount.name : 'Pimpinan',
        role: currentPimpinanAccount ? currentPimpinanAccount.role : 'Pimpinan',
        updatedAt: Date.now()
      }
    : null;

  await simpanMetadataLembaga(currentPimpinanKode, meta);
  hideLoading();
  renderDasborPimpinan();
  showToast(isClear ? '🗑️ Pengumuman dihapus.' : '📢 Pengumuman diterbitkan ke seluruh guru!', 'online');
}

function prosesUploadLogoPimpinan(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = async function() {
      const maxDim = 220;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
        else { w = Math.round(w * (maxDim / h)); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = c.toDataURL('image/png');
      if (!lembagaMetaCache) lembagaMetaCache = { kodeLembaga: currentPimpinanKode };
      lembagaMetaCache.logo = dataUrl;
      if (document.getElementById('pimPrevLogo')) document.getElementById('pimPrevLogo').src = dataUrl;
      showToast('✅ Logo siap disimpan. Tekan Simpan Kop & TTD Terpusat.');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function prosesUploadTtdPimpinan(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const maxW = 340;
      let w = img.width, h = img.height;
      if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum > 185) d[i + 3] = 0;
        else {
          d[i] = Math.max(0, d[i] - 35);
          d[i + 1] = Math.max(0, d[i + 1] - 35);
          d[i + 2] = Math.max(0, d[i + 2] - 35);
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      if (!lembagaMetaCache) lembagaMetaCache = { kodeLembaga: currentPimpinanKode };
      lembagaMetaCache.ttdKepsek = c.toDataURL('image/png');
      renderDasborPimpinan();
      showToast('✅ TTD Kepala Madrasah siap disimpan.');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function bukaCanvasTtdPimpinan() {
  showModal('✍️ Tanda Tangan Kepala Madrasah', `
    <p style="font-size:11px; color:var(--muted); margin-top:0; text-align:center;">
      Goreskan tanda tangan Kepala Madrasah di kotak putih di bawah ini:
    </p>
    <div style="background:#fff; border:2px dashed var(--green); border-radius:14px; overflow:hidden; touch-action:none;">
      <canvas id="pimSignCanvas" width="320" height="150" style="width:100%; height:150px; display:block;"></canvas>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px; margin-top:10px;">
      <button type="button" class="btn alt" style="margin:0;" onclick="bersihkanCanvasTtdPimpinan()">🧹 Bersihkan</button>
      <button type="button" class="btn" style="margin:0;" onclick="terapkanCanvasTtdPimpinan()">✅ Gunakan TTD Ini</button>
    </div>
  `, { center: true });

  setTimeout(() => {
    const c = document.getElementById('pimSignCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    let drawing = false;

    const getPos = (e) => {
      const rect = c.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (c.width / rect.width),
        y: (clientY - rect.top) * (c.height / rect.height)
      };
    };

    const start = (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = (e) => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const end = () => { drawing = false; };

    c.addEventListener('touchstart', start, { passive: true });
    c.addEventListener('touchmove', move, { passive: true });
    c.addEventListener('touchend', end);
    c.addEventListener('mousedown', start);
    c.addEventListener('mousemove', move);
    c.addEventListener('mouseup', end);
  }, 40);
}

function bersihkanCanvasTtdPimpinan() {
  const c = document.getElementById('pimSignCanvas');
  if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
}

function terapkanCanvasTtdPimpinan() {
  const c = document.getElementById('pimSignCanvas');
  if (!c) return;
  if (!lembagaMetaCache) lembagaMetaCache = { kodeLembaga: currentPimpinanKode };
  lembagaMetaCache.ttdKepsek = c.toDataURL('image/png');
  tutupModal();
  renderDasborPimpinan();
  showToast('✅ TTD terpasang! Jangan lupa tekan Simpan Kop & TTD Terpusat.');
}

async function simpanKopTerpusatPimpinan() {
  showLoading('Menyimpan kop & TTD terpusat...');
  const meta = (await muatMetadataLembaga(currentPimpinanKode, true)) || {
    kodeLembaga: currentPimpinanKode,
    leaders: []
  };

  meta.sekolah = (document.getElementById('pimKopSekolah').value || '').trim();
  meta.alamat = (document.getElementById('pimKopAlamat').value || '').trim();
  meta.kota = (document.getElementById('pimKopKota').value || '').trim();
  meta.kepsek = (document.getElementById('pimKopKepsek').value || '').trim();
  if (lembagaMetaCache && lembagaMetaCache.logo) meta.logo = lembagaMetaCache.logo;
  if (lembagaMetaCache && lembagaMetaCache.ttdKepsek) meta.ttdKepsek = lembagaMetaCache.ttdKepsek;

  await simpanMetadataLembaga(currentPimpinanKode, meta);

  // Kirim TTD juga ke tabel pimpinan_accounts Worker supaya Worker otomatis
  // menyuntikkan TTD ini ke data setiap guru saat mereka menarik data (load).
  if (meta.ttdKepsek && currentPimpinanAccount && currentPimpinanAccount.pin) {
    try {
      await cloudSimpanTtdKepsek(currentPimpinanKode, currentPimpinanAccount.pin, meta.ttdKepsek);
    } catch (e) { /* TTD tetap tersimpan di metadata lembaga */ }
  }

  hideLoading();
  renderDasborPimpinan();
  showToast('✅ Kop & TTD Kepala Madrasah tersinkron ke seluruh kelas!', 'online');
}

async function toggleStatusAkunPimpinan(leaderId) {
  showLoading('Memperbarui status akun pimpinan...');
  const meta = await muatMetadataLembaga(currentPimpinanKode, true);
  if (meta && Array.isArray(meta.leaders)) {
    const target = meta.leaders.find(l => l.id === leaderId);
    if (target) {
      target.active = target.active === false ? true : false;
      await simpanMetadataLembaga(currentPimpinanKode, meta);
    }
  }
  hideLoading();
  renderDasborPimpinan();
  showToast('✅ Status akun pimpinan diperbarui.');
}

async function muatUlangDasborPimpinan() {
  if (!isCloudConfigured()) return;
  showLoading('Menyegarkan data lembaga...');
  try {
    const pinPim = currentPimpinanAccount ? currentPimpinanAccount.pin : '';
    pimpinanClassesCache = await muatKelasDasborPimpinan(currentPimpinanKode, pinPim);
    hideLoading();
    renderDasborPimpinan();
    showToast('✅ Data dasbor pimpinan diperbarui!', 'online');
  } catch (e) {
    hideLoading();
    showToast('Gagal menyegarkan data.', 'error');
  }
}

function bukaDetailKelasPimpinan(idx) {
  const cls = pimpinanClassesCache[idx];
  if (!cls) return;
  const infoKelas = parseKelasInfo(cls.kelas);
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
        <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
          <span style="font-size:14px; font-weight:900; color:${pct === 100 ? '#d97706' : 'var(--green)'};">${pct}%</span>
        </div>
      </div>
    `;
  }).join('');

  showModal(`🏛️ Rincian Kelas ${infoKelas.shortLabel}`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:14px; color:var(--th-surah-ink);">Guru Pembimbing: ${escapeHTML(cls.guru)}</b>
      <div style="font-size:11px; color:var(--ink); margin-top:3px;">
        Kelas: <b>${escapeHTML(infoKelas.friendlyLabel)}</b><br>
        Kode Jurnal: <b>${escapeHTML(cls.syncId)}</b> &bull; Update: <b>${formatTanggalIndo(latestDate)}</b>
      </div>
      <button type="button" class="btn-small" style="margin-top:7px; padding:5px 10px; font-size:11px;"
        onclick="bukaGrafikKelasPimpinan(${idx})">📈 Grafik Perkembangan Kelas</button>
    </div>
    <div class="card">${rowsHTML || '<p style="font-size:12px;">Belum ada data murid.</p>'}</div>
  `);
}

function eksporRekapCsvLembaga() {
  const lines = ['No,Kelas,Kode Lama,Guru Pembimbing,Nama Murid,Blok Tuntas,Total Blok,Persentase (%),Predikat'];
  let rowNo = 1;

  pimpinanClassesCache.forEach(cls => {
    const infoKelas = parseKelasInfo(cls.kelas);
    const sts = cls.students || [];
    const surahs = cls.surahs || [];
    let totalCols = 0;
    surahs.forEach(s => { totalCols += (s.ranges || []).length; });

    const dates = Object.keys(cls.history || {}).sort();
    const latestDate = dates.length > 0 ? dates[dates.length - 1] : '';
    const marks = (latestDate && cls.history[latestDate] && cls.history[latestDate].marks) || {};

    sts.forEach(st => {
      let done = 0;
      surahs.forEach(s => {
        (s.ranges || []).forEach((_, rIdx) => {
          const v = marks[`${st.id}_${s.id}_${rIdx}`];
          if (v === 'good' || v === 'mid') done++;
        });
      });
      const pct = totalCols === 0 ? 0 : Math.round((done / totalCols) * 100);
      const predikat = (totalCols > 0 && pct === 100) ? 'MUMTAZ' : pct >= 75 ? 'MUTQIN' : 'PROSES';
      const safeGuru = `"${String(cls.guru || '').replace(/"/g, '""')}"`;
      const safeNama = `"${String(st.name || '').replace(/"/g, '""')}"`;
      lines.push(`${rowNo++},"${infoKelas.shortLabel}","${infoKelas.legacyLabel}",${safeGuru},${safeNama},${done},${totalCols},${pct}%,${predikat}`);
    });
  });

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  unduhManualBlob(blob, `Rekap_Tahfidz_${currentPimpinanKode}_${getTodayYMD()}.csv`, '📊 Rekap CSV seluruh kelas berhasil diunduh!');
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

const PIMPINAN_SESSION_KEY = 'pimpinan_session_v1';
const LAST_PORTAL_KEY = 'jhp_last_portal';

async function simpanSesiPimpinanLokal(kode, account, classes, meta) {
  try {
    if (!kode || !account) return;
    localStorage.setItem(LAST_PORTAL_KEY, 'pimpinan');
    if (typeof JurnalDB !== 'undefined' && typeof JurnalDB.set === 'function') {
      await JurnalDB.set(PIMPINAN_SESSION_KEY, {
        kode: String(kode),
        account: { ...account },
        classes: Array.isArray(classes) ? classes : [],
        meta: meta || null,
        savedAt: Date.now()
      });
    }
  } catch (e) {}
}

async function hapusSesiPimpinanLokal() {
  try {
    localStorage.removeItem(LAST_PORTAL_KEY);
    localStorage.removeItem('JH_V21_' + PIMPINAN_SESSION_KEY);
    if (typeof JurnalDB !== 'undefined' && typeof JurnalDB.set === 'function') {
      await JurnalDB.set(PIMPINAN_SESSION_KEY, null);
    }
  } catch (e) {}
}

async function pulihkanSesiPimpinanLokal() {
  try {
    if (typeof JurnalDB === 'undefined' || typeof JurnalDB.get !== 'function') return false;
    const sesi = await JurnalDB.get(PIMPINAN_SESSION_KEY);
    if (!sesi || !sesi.kode || !sesi.account) return false;
    currentPimpinanKode = String(sesi.kode);
    currentPimpinanAccount = { ...sesi.account };
    pimpinanClassesCache = Array.isArray(sesi.classes) ? sesi.classes : [];
    if (sesi.meta) lembagaMetaCache = sesi.meta;
    isPimpinanMode = true;
    activePimpinanTab = 'kelas';
    return true;
  } catch (e) {
    return false;
  }
}

window.simpanSesiPimpinanLokal = simpanSesiPimpinanLokal;
window.hapusSesiPimpinanLokal = hapusSesiPimpinanLokal;
window.pulihkanSesiPimpinanLokal = pulihkanSesiPimpinanLokal;

async function keluarDariPimpinan() {
  isPimpinanMode = false;
  currentPimpinanAccount = null;
  pimpinanClassesCache = [];
  await hapusSesiPimpinanLokal();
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

  const kodeTersimpan = (typeof state !== 'undefined' && state.kodeLembaga) ? String(state.kodeLembaga).trim().toUpperCase() : '';
  if (!kodeTersimpan) {
    // Protokol Worker memuat daftar rekan per Kode Lembaga, jadi bila belum ada
    // konteks lembaga (misal baru pertama kali membuka aplikasi), minta kodenya dulu.
    tampilkanInputKodeRekan();
    return;
  }
  await muatDaftarRekan(kodeTersimpan);
}

function tampilkanInputKodeRekan(pesanSalah = '') {
  const box = document.getElementById('peerListContainer');
  if (!box) return;
  box.innerHTML = `
    <div class="card" style="text-align:center; padding:18px 12px;">
      <div style="font-size:28px; margin-bottom:6px;">🏫</div>
      <b style="font-size:13px; color:var(--ink);">Masukkan Kode Lembaga Sekolah</b>
      <p style="font-size:11px; color:var(--muted); margin:6px 0 10px 0; line-height:1.5;">
        Daftar rekan guru dimuat per sekolah. Gunakan Kode Lembaga yang sama dengan jurnal kelas rekan Anda.
        ${pesanSalah ? `<br><b style="color:#b91c1c;">${escapeHTML(pesanSalah)}</b>` : ''}
      </p>
      <input type="text" id="peerKodeLembagaInput" class="form-control" style="text-align:center; text-transform:uppercase; font-weight:800;"
        placeholder="Kode Lembaga, misal: SKB01" onkeydown="if(event.key==='Enter') muatDaftarRekanDariInput()">
      <button type="button" class="btn" style="margin-top:10px;" onclick="muatDaftarRekanDariInput()">🔍 Muat Daftar Rekan</button>
    </div>
  `;
}

function muatDaftarRekanDariInput() {
  const inp = document.getElementById('peerKodeLembagaInput');
  const kode = inp ? inp.value.trim().toUpperCase() : '';
  if (!kode) {
    tampilkanInputKodeRekan('Kode Lembaga belum diisi.');
    return;
  }
  muatDaftarRekan(kode);
}

async function muatDaftarRekan(kode) {
  const box = document.getElementById('peerListContainer');
  if (box) box.innerHTML = '⏳ Memuat daftar rekan guru yang membuka akses pantau...';

  try {
    if (!isCloudConfigured()) {
      throw new Error('URL Worker Cloudflare belum diisi di js/config.js.');
    }
    const rowsRekan = await cloudListRows(kode);
    peerClassesCache = rowsRekan
      .map(r => r.payload)
      .filter(p => p && p.setupDone && p.allowPeerView === true)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    // Jurnal rekan bersifat rahasia: buang PIN dari memori mode pantau
    peerClassesCache.forEach(p => { delete p.pin; delete p.lembagaPin; });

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
      const info = parseKelasInfo(cls.kelas);
      return (cls.guru || '').toLowerCase().includes(q) ||
             (info.shortLabel || '').toLowerCase().includes(q) ||
             (info.legacyLabel || '').toLowerCase().includes(q) ||
             (cls.sekolah || '').toLowerCase().includes(q);
    });

  const searchBarHTML = `
    <div style="margin-bottom:10px; text-align:left;">
      <input type="search" class="form-control" value="${escapeHTML(keyword)}"
        placeholder="🔍 Cari nama guru, kelas (misal 3 WB / 3.2), atau sekolah..."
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
    const infoKelas = parseKelasInfo(cls.kelas);

    return `
      <div class="card" style="text-align:left; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px;"
        onclick="pilihRekanDariDaftar(${origIdx})">
        <div style="min-width:0; flex:1;">
          <b style="font-size:14px; color:var(--green); display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
            👨‍🏫 ${escapeHTML(cls.guru)}
          </b>
          <div style="font-size:12px; font-weight:700; color:var(--ink); margin-top:2px;">
            Kelas ${escapeHTML(infoKelas.shortLabel)} (${escapeHTML(infoKelas.legacyLabel)}) &bull; ${escapeHTML(cls.sekolah)}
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

async function pilihRekanDariDaftar(origIdx) {
  const remote = peerClassesCache[origIdx];
  if (!remote) return;

  isPeerReadOnlyMode = true;
  isPimpinanMode = false;
  state = { ...state, ...remote, setupDone: true };
  const dates = Object.keys(state.history || {}).sort();
  currentDate = dates.length > 0 ? dates[dates.length - 1] : getTodayYMD();

  await hydrateLocalMediaFromState(state);
  terapkanTemaDanUkuran();
  tutupModal();
  masukKeAplikasi();
  showToast(`🤝 Memantau jurnal ${state.guru} (Mode Read-Only)`);
}
