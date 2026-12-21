// ==========================================
// 1. BOOTSTRAP UTAMA APLIKASI SAAT HALAMAN DIMUAT
// ==========================================
window.addEventListener('DOMContentLoaded', async () => {
  try {
    // 1. Muat cache offline (20 avatar & teks Mushaf) dari IndexedDB
    await initOfflineCachesFromIDB();

    // 2. Muat state & media lokal terakhir
    const savedState = await JurnalDB.get('app_state_v21');
    const savedMedia = await JurnalDB.get('app_media_v21');

    if (savedMedia && typeof savedMedia === 'object') {
      localMedia = { ...localMedia, ...savedMedia };
      if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
    }

    if (savedState && typeof savedState === 'object') {
      state = { ...state, ...savedState };
      await pulihkanMediaDariCloud(state);
    }

    // v2.9.5: migrasi struktur semester (metaSemester / arsipSemester / carryOverSemester)
    // aman & idempoten — data lama otomatis berlabel "Semester 1" tanpa menghapus apa pun
    if (window.V295Semester) window.V295Semester.migrasi(state);

    terapkanTemaDanUkuran();
    pasangGesturTombolKeluarFullscreen();

    // Pre-cache seluruh 20 gambar avatar ke IndexedDB di latar belakang (0 egress berulang)
    setTimeout(() => {
      precacheAllAvatarsToIDB();
    }, 800);

    // Selalu buka Layar Awal Minimalis terlebih dahulu (dengan kartu Lanjut Cepat jika sudah login)
    renderLayarAwal();
  } catch (err) {
    console.error('Init error:', err);
    renderLayarAwal();
  }
});

// ==========================================
// 1B. FUNGSI PENGHUBUNG (HELPER) GLOBAL
// Dipanggil oleh app.js, table-simak.js, export-print.js & index.html.
// Implementasi diselesaikan kembali agar seluruh modul terhubung.
// ==========================================

// --- Konversi format kelas (bridge ke parseKelasInfo di config.js) ---
function parseKelasValue(kelasStr) {
  const info = parseKelasInfo(kelasStr);
  return { tingkat: info.tingkat, rombel: info.code };
}

function formatKelasLengkap(tingkat, rombelCode) {
  const info = parseKelasInfo(`${String(tingkat || '1').trim()} ${String(rombelCode || 'H').trim()}`);
  return {
    short: info.shortLabel,
    legacy: info.legacyLabel,
    fullName: info.full,
    friendlyLabel: info.friendlyLabel,
    labelLansia: info.friendlyLabel
  };
}

// --- Sumber gambar avatar & foto ---
function getAvatarImageSrc(relFile) {
  return getAvatarDataUrl(relFile);
}

function getStudentPhotoSrc(st) {
  if (!st) return '';
  if (localMedia.studentPhotos && localMedia.studentPhotos[st.id]) {
    return localMedia.studentPhotos[st.id];
  }
  if (st.avatar) return getAvatarDataUrl(st.avatar);
  if (st.avatarCode) return getAvatarDataUrl(st.avatarCode); // kompatibilitas data lama
  return '';
}

function getGuruPhotoSrc() {
  if (localMedia.photo) return localMedia.photo;
  if (state.guruAvatar) return getAvatarDataUrl(state.guruAvatar);
  return '';
}

// --- Cache offline & sinkronisasi media lembaga ---
async function initOfflineCachesFromIDB() {
  try {
    await muatCacheAvatarDariIDB();
  } catch (e) { /* cache avatar bersifat opsional saat offline pertama */ }
}

async function pulihkanMediaDariCloud(targetState) {
  return hydrateLocalMediaFromState(targetState || state);
}

function precacheAllAvatarsToIDB() {
  return preloadDefaultAvatarsToIDB(false);
}

async function sinkronkanKopDanPengumumanLembaga(kodeLembaga) {
  const meta = await muatMetadataLembaga(kodeLembaga, false);
  if (!meta) return;
  if (meta.logo && !localMedia.logo) localMedia.logo = meta.logo;
  if (meta.ttdKepsek && !localMedia.ttdKepsek) localMedia.ttdKepsek = meta.ttdKepsek;
  if (meta.kepsek && !state.kepsek) state.kepsek = meta.kepsek;
  if (meta.alamat && !state.alamat) state.alamat = meta.alamat;
  if (meta.kota && !state.kota) state.kota = meta.kota;
  perbaruiHeaderUI();
  renderBannerPengumumanLembaga(meta.announcement);
}

// --- Layar awal minimalis + kartu Lanjut Cepat ---
function renderLayarAwal() {
  const wEl = document.getElementById('setupScreen');
  if (!wEl) return;
  wEl.classList.remove('hidden');
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  const menuEl = document.getElementById('welcomeMainMenu');
  if (menuEl) menuEl.classList.remove('hidden');
  const wizEl = document.getElementById('wizardContainer');
  if (wizEl) wizEl.classList.add('hidden');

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

// --- Keluar dari Mode Pantau (Read-Only) kembali ke sesi sendiri ---
async function keluarModePantau() {
  tutupModal();
  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  try {
    // Pulihkan state milik guru sendiri dari penyimpanan lokal perangkat
    const savedState = await JurnalDB.get('app_state_v21');
    if (savedState && savedState.setupDone) {
      state = { ...state, ...savedState };
      await hydrateLocalMediaFromState(state);
    } else {
      // Tidak ada sesi lokal tersimpan -> muat ulang agar state bersih
      location.reload();
      return;
    }
  } catch (e) { /* jika gagal, lanjutkan dengan state saat ini */ }
  renderLayarAwal();
}

// --- Timpa versi auth-portals.js agar Layar Awal statis dipulihkan utuh ---
function kembaliKeHalamanAwal() {
  tutupModal();
  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  renderLayarAwal();
}

// --- Kompatibilitas panggilan lama pada auth-portals.js ---
function initDraggableFocusExit() {
  if (typeof pasangGesturTombolKeluarFullscreen === 'function') {
    pasangGesturTombolKeluarFullscreen();
  }
}

function masukKeAplikasi() {
  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  document.getElementById('mainApp').classList.remove('hidden');

  const roBanner = document.getElementById('readOnlyBanner');
  const roText = document.getElementById('readOnlyBannerText');
  if (roBanner) {
    if (isPeerReadOnlyMode) {
      roBanner.classList.remove('hidden');
      if (roText) {
        roText.textContent = isPimpinanMode
          ? `🏛️ Mode Pantau Pimpinan (Read-Only) • Kelas ${state.kelas || ''}`
          : `👁️ Mode Pantau Rekan Guru (Read-Only)`;
      }
    } else {
      roBanner.classList.add('hidden');
    }
  }

  terapkanTemaDanUkuran();
  perbaruiHeaderUI();
  renderTabel();
  updateUndoFab();

  if (typeof initThreeBg === 'function') {
    initThreeBg(state.bgHeader || 2);
  }

  // Cek pembaruan server & pengumuman lembaga di latar belakang
  if (!isPeerReadOnlyMode && state.syncId) {
    setTimeout(() => cekUpdateDariServer(true), 900);
    // v2.5: backup otomatis harian ke Cloud (maksimal 1x per hari)
    setTimeout(() => { if (typeof jalankanBackupOtomatis === 'function') jalankanBackupOtomatis(); }, 3500);
  } else if (state.kodeLembaga) {
    setTimeout(() => sinkronkanKopDanPengumumanLembaga(state.kodeLembaga), 900);
  }
}

// ==========================================
// 2. HEADER UI, PENGUMUMAN PIMPINAN & NAVIGASI TANGGAL
// ==========================================
function perbaruiHeaderUI() {
  const sekEl = document.getElementById('hdrSekolah');
  const klsEl = document.getElementById('hdrKelas');
  const gruEl = document.getElementById('hdrGuru');
  const logoEl = document.getElementById('hdrLogo');
  const fotoEl = document.getElementById('hdrFoto');
  const tgtEl = document.getElementById('hdrTargetBadge');
  const dateLbl = document.getElementById('btnCurrentDateLabel');

  if (sekEl) sekEl.textContent = state.sekolah || 'Jurnal Hafalan Al-Qur\'an';

  if (klsEl) {
    const p = parseKelasValue(state.kelas);
    const info = formatKelasLengkap(p.tingkat, p.rombel);
    klsEl.textContent = `Kelas ${info.short} (${info.fullName})`;
  }

  if (gruEl) gruEl.textContent = state.guru || 'Guru Pembimbing';

  if (logoEl) {
    if (localMedia.logo) {
      logoEl.src = localMedia.logo;
      logoEl.classList.remove('hidden');
    } else {
      logoEl.classList.add('hidden');
    }
  }

  if (fotoEl) {
    const gSrc = getGuruPhotoSrc();
    fotoEl.src = gSrc || getAvatarImageSrc(AVATAR_GURU_DEFAULT);
    // v2.5: bingkai avatar animasi pilihan guru
    if (typeof terapkanBingkaiKeElemen === 'function') terapkanBingkaiKeElemen(fotoEl, state.bingkaiGuru, 40);
  }

  if (tgtEl) {
    if (state.targetDate) {
      const diff = Math.ceil((new Date(state.targetDate) - new Date(getTodayYMD())) / (1000 * 60 * 60 * 24));
      tgtEl.classList.remove('hidden');
      tgtEl.textContent = diff >= 0 ? `🎯 H-${diff} Khatam` : `🎯 Target Lewat`;
    } else {
      tgtEl.classList.add('hidden');
    }
  }

  if (dateLbl) {
    const isToday = currentDate === getTodayYMD();
    dateLbl.textContent = isToday
      ? `📅 Hari Ini (${formatTanggalPendek(currentDate)})`
      : `📅 ${formatTanggalIndo(currentDate)}`;
  }
}

function renderBannerPengumumanLembaga(ann) {
  const el = document.getElementById('leaderAnnouncementBanner');
  if (!el) return;
  if (!ann || !ann.text) {
    el.classList.add('hidden');
    el.innerHTML = '';
    return;
  }
  el.classList.remove('hidden');
  el.innerHTML = `
    <div style="flex:1; min-width:0;">
      <b>📣 Info Pimpinan:</b> ${escapeHTML(ann.text)}
      <span style="font-size:10px; opacity:0.8;">— ${escapeHTML(ann.author || '')}</span>
    </div>
    <button type="button" style="background:none; border:none; font-weight:900; color:#78350f; cursor:pointer;"
      onclick="document.getElementById('leaderAnnouncementBanner').classList.add('hidden')">✕</button>
  `;
}

function geserTanggal(deltaDays) {
  const parts = currentDate.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() + deltaDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  currentDate = `${y}-${m}-${d}`;
  ensureDayHistory(currentDate);
  perbaruiHeaderUI();
  renderTabel();
}

function fokusKeTabel() {
  tutupModal();
  const wrap = document.getElementById('workspace');
  if (wrap) wrap.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
}

// ==========================================
// 3. MODE LAYAR PENUH & TOMBOL KELUAR BISA DIGESER
// ==========================================
function toggleFullscreenMode() {
  const isFs = document.body.classList.toggle('fullscreen-mode');
  const exitBtn = document.getElementById('btnExitFullscreenFloat');
  if (exitBtn) {
    exitBtn.classList.toggle('hidden', !isFs);
  }
  if (isFs) {
    showToast('⛶ Mode Layar Penuh aktif. Ketuk tombol ✕ (bisa digeser) untuk keluar.');
  }
}

function pasangGesturTombolKeluarFullscreen() {
  const btn = document.getElementById('btnExitFullscreenFloat');
  if (!btn) return;
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0, origLeft = 0, origTop = 0;

  btn.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const r = btn.getBoundingClientRect();
    dragging = true;
    moved = false;
    startX = t.clientX;
    startY = t.clientY;
    origLeft = r.left;
    origTop = r.top;
  }, { passive: true });

  btn.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const t = e.touches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
    if (moved) {
      if (e.cancelable) e.preventDefault();
      const maxX = window.innerWidth - btn.offsetWidth - 8;
      const maxY = window.innerHeight - btn.offsetHeight - 8;
      const nx = Math.min(maxX, Math.max(8, origLeft + dx));
      const ny = Math.min(maxY, Math.max(8, origTop + dy));
      btn.style.left = nx + 'px';
      btn.style.top = ny + 'px';
      btn.style.right = 'auto';
    }
  }, { passive: false });

  btn.addEventListener('touchend', (e) => {
    dragging = false;
    if (moved && e.cancelable) {
      e.preventDefault();
    }
  });
}

// ==========================================
// 4. PROFIL LENGKAP MURID & PERBESAR FOTO (AMAN TANDA PETIK)
// ==========================================
function bukaProfilLengkapMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;

  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const att = (dayRec.attendance || {})[st.id] || 'H';
  const done = hitungTuntasCount(st.id, marks);
  const pct = hitungPersen(st.id, marks, cols.length);
  const isMumtaz = cols.length > 0 && pct === 100;
  const photoSrc = getStudentPhotoSrc(st);
  const dis = isPeerReadOnlyMode ? 'disabled' : '';

  const avatarEl = bungkusAvatarBingkai(
    photoSrc
      ? `<img src="${photoSrc}" alt="Foto Murid" onclick="perbesarFotoMurid(${st.id})"
          style="width:72px; height:72px; border-radius:50%; object-fit:cover; border:3px solid ${isMumtaz ? '#f59e0b' : 'var(--green)'}; cursor:pointer;">`
      : `<div onclick="void(0)" style="width:72px; height:72px; border-radius:50%; background:var(--th-surah); color:var(--th-surah-ink); font-size:26px; font-weight:900; display:flex; align-items:center; justify-content:center; margin:0 auto;">
          ${escapeHTML((st.name || '?')[0].toUpperCase())}
        </div>`,
    st.bingkai, 72
  );

  const surahSummaryHTML = (state.surahs || []).map(s => {
    const rList = s.ranges || [];
    let sDone = 0;
    rList.forEach((_, rIdx) => {
      const v = marks[`${st.id}_${s.id}_${rIdx}`];
      if (v === 'good' || v === 'mid') sDone++;
    });
    const sPct = rList.length > 0 ? Math.round((sDone / rList.length) * 100) : 0;
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-bottom:1px dashed var(--line); font-size:12px;">
        <span><b>${escapeHTML(s.name)}</b> <small style="color:var(--muted);">(${sDone}/${rList.length})</small></span>
        <b style="color:${sPct === 100 ? '#15803d' : 'var(--green)'};">${sPct}%</b>
      </div>
    `;
  }).join('');

  showModal(`👤 Profil Rapor Murid`, `
    <div class="card" style="text-align:center; ${isMumtaz ? 'background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;' : ''}">
      ${avatarEl}
      ${photoSrc ? `<div style="font-size:10px; color:var(--muted); margin-top:3px;">(Ketuk foto untuk memperbesar)</div>` : ''}
      <h3 style="margin:6px 0 2px 0; font-size:16px; color:var(--ink);">${isMumtaz ? '👑 ' : ''}${escapeHTML(st.name)}</h3>
      <div style="font-size:12px; font-weight:800; color:${isMumtaz ? '#b45309' : 'var(--green)'};">
        Capaian: ${pct}% (${done}/${cols.length} blok tuntas)
      </div>

      ${!isPeerReadOnlyMode ? `
        <div style="display:flex; gap:6px; justify-content:center; margin-top:8px; flex-wrap:wrap;">
          <button type="button" class="btn-small" onclick="bukaPemilihAvatar('student', ${st.id}, () => bukaProfilLengkapMurid(${st.id}))">🎭 Pilih Avatar</button>
          <button type="button" class="btn-small" onclick="bukaPemilihBingkai('murid', ${st.id}, () => bukaProfilLengkapMurid(${st.id}))">🎀 Bingkai</button>
          <button type="button" class="btn-small alt" onclick="document.getElementById('inpFotoMurid_${st.id}').click()">📷 Unggah Foto</button>
          <input type="file" id="inpFotoMurid_${st.id}" accept="image/*" class="hidden" onchange="prosesUploadFotoMurid(event, ${st.id})">
        </div>
      ` : ''}
    </div>

    <div style="display:flex; gap:6px; margin-top:10px; flex-wrap:wrap;">
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaPetaJuzMuridDari(state, ${st.id}, 'Kelas ${escapeHTML((typeof parseKelasInfo === 'function' ? parseKelasInfo(state.kelas).shortLabel : state.kelas) || '')}')">🗺️ Peta Juz 30</button>
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaGrafikMuridDari(state, ${st.id}, 'Kelas ${escapeHTML((typeof parseKelasInfo === 'function' ? parseKelasInfo(state.kelas).shortLabel : state.kelas) || '')}')">📈 Grafik Perkembangan</button>
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaLinkWaliMurid(${st.id})">🔗 Link Wali</button>
    </div>

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📋 Kehadiran (${formatTanggalPendek(currentDate)})</b>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px;">
        ${[
          { c: 'H', lbl: 'Hadir' },
          { c: 'S', lbl: 'Sakit' },
          { c: 'I', lbl: 'Izin' },
          { c: 'A', lbl: 'Alpa' }
        ].map(item => `
          <button type="button" class="btn-small ${att === item.c ? '' : 'alt'}" style="padding:7px 4px;"
            onclick="ubahKehadiranMurid(${st.id}, '${item.c}')" ${dis}>${item.c} • ${item.lbl}</button>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Nama Panggilan di Tabel (Opsional)</label>
        <input type="text" id="profNickname_${st.id}" class="form-control" value="${escapeHTML(st.nickname || '')}" placeholder="Kosongkan untuk tampil nama lengkap" ${dis}>
      </div>
      <div class="form-group" style="margin-bottom:8px;">
        <label>Catatan Perkembangan / Tajwid Murid</label>
        <textarea id="profNotes_${st.id}" class="form-control" style="min-height:60px;" placeholder="Catatan khusus guru untuk wali murid..." ${dis}>${escapeHTML(st.notes || '')}</textarea>
      </div>
      ${!isPeerReadOnlyMode ? `
        <button type="button" class="btn" style="margin-bottom:0;" onclick="simpanCatatanProfilMurid(${st.id})">💾 Simpan Profil &amp; Catatan</button>
      ` : ''}
    </div>

    ${chipsRerataAspek(rerataAspekMurid(state, st.id))}

    <button type="button" class="btn gold" onclick="cetakPiagamMurid(${st.id})">🏅 Cetak Piagam / Rapor Murid (JPG)</button>

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:4px;">📖 Rincian Capaian Per Surah</b>
      ${surahSummaryHTML || '<small style="color:var(--muted);">Belum ada surah target.</small>'}
    </div>
  `);
}

function perbesarFotoMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;
  const stPhoto = getStudentPhotoSrc(st);
  // v2.9.0: sumber gambar resolusi tinggi agar TIDAK PECAH saat diperbesar —
  // foto unggahan memakai versi zoom 1024px, avatar bawaan memakai cache zoom
  // (fallback: file asli 2048px). Browser hanya mengecilkan, tidak pernah memperbesar.
  let src = '';
  let srcFallback = '';
  if (!st.avatar && !st.avatarCode && localMedia.studentPhotosZoom && localMedia.studentPhotosZoom[st.id]) {
    src = localMedia.studentPhotosZoom[st.id];
    srcFallback = stPhoto;
  } else if (st.avatar) {
    src = getAvatarZoomDataUrl(st.avatar);
    srcFallback = getAvatarDataUrl(st.avatar); // jika file asli gagal (offline), pakai thumbnail
  } else if (st.avatarCode) {
    // Data lama: avatarCode tersimpan dulu sebelum kolom st.avatar
    src = getAvatarZoomDataUrl(st.avatarCode);
    srcFallback = getAvatarDataUrl(st.avatarCode);
  } else {
    src = stPhoto;
  }
  if (!src) return;

  showModal(`🖼️ Foto Profil Murid`, `
    <div style="text-align:center; padding:8px 0;">
      <img src="${src}" alt="Foto Besar" ${srcFallback ? `onerror="this.onerror=null; this.src='${srcFallback}';"` : ''}
        style="width:min(320px, 82vw); height:min(320px, 82vw); border-radius:20px; object-fit:cover; object-position:center; border:3px solid var(--green); box-shadow:0 8px 24px rgba(0,0,0,0.18); background:#fff; image-rendering:auto;">
      <h3 style="margin:12px 0 0 0; font-size:16px; color:var(--ink);">${escapeHTML(st.name)}</h3>
    </div>
  `, { center: true, onBack: () => bukaProfilLengkapMurid(stId) });
}

function prosesUploadFotoMurid(event, stId) {
  const file = event.target.files[0];
  if (!file) return;
  showLoading('Memproses foto...');
  // v2.9.0: simpan 2 versi — 512px untuk tabel/profil & 1024px untuk tampilan besar
  // (crop tengah/cover agar tidak gepeng). Foto asli tidak pernah di-upscale.
  prosesFileFotoDuaUkuran(file, 512, 1024).then(async ({ kecil, besar }) => {
    const st = (state.students || []).find(s => s.id === stId);
    if (st) { st.avatarCode = ''; }
    if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
    if (!localMedia.studentPhotosZoom) localMedia.studentPhotosZoom = {};
    localMedia.studentPhotos[stId] = kecil;
    localMedia.studentPhotosZoom[stId] = besar;
    await JurnalDB.set('app_media_v21', localMedia);
    renderTabel();
    await saveState(false);
    hideLoading();
    bukaProfilLengkapMurid(stId);
    showToast('✅ Foto profil murid diperbarui & disinkronkan!', 'online');
  }).catch(() => {
    hideLoading();
    alert('Gambar tidak dapat dibaca.');
  });
  event.target.value = '';
}

async function ubahKehadiranMurid(stId, code) {
  if (isPeerReadOnlyMode) return;
  pushUndoSnapshot();
  const dayRec = ensureDayHistory(currentDate);
  dayRec.attendance[stId] = code;
  dayRec.touched = true;
  renderTabel();
  await saveState(false);
  bukaProfilLengkapMurid(stId);
}

async function simpanCatatanProfilMurid(stId) {
  if (isPeerReadOnlyMode) return;
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;
  const nickEl = document.getElementById(`profNickname_${stId}`);
  const noteEl = document.getElementById(`profNotes_${stId}`);
  if (nickEl) st.nickname = nickEl.value.trim();
  if (noteEl) st.notes = noteEl.value.trim();
  renderTabel();
  await saveState(false);
  showToast('✅ Profil & catatan murid tersimpan!');
}

// ==========================================
// 5. ANIMASI KONFETI PERAYAAN MUMTAZ 100%
// ==========================================
function triggerConfetti() {
  const colors = ['#f59e0b', '#10b981', '#0284c7', '#ef4444', '#8b5cf6'];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement('div');
    piece.style.position = 'fixed';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.top = '-12px';
    piece.style.width = '9px';
    piece.style.height = '9px';
    piece.style.borderRadius = i % 2 === 0 ? '50%' : '2px';
    piece.style.background = colors[i % colors.length];
    piece.style.zIndex = '999';
    piece.style.pointerEvents = 'none';
    piece.style.transition = `transform ${1.4 + Math.random()}s ease-out, opacity 1.8s`;
    document.body.appendChild(piece);

    requestAnimationFrame(() => {
      piece.style.transform = `translateY(${85 + Math.random() * 20}vh) rotate(${Math.random() * 720}deg)`;
      piece.style.opacity = '0';
    });
    setTimeout(() => piece.remove(), 2200);
  }
}

// ==========================================
// 6. ANIMASI LATAR 3D HEADER FULL-WIDTH (4 ADEGAN)
// ==========================================
let threeAnimFrameId = null;

function stopThreeBg() {
  if (threeAnimFrameId) {
    cancelAnimationFrame(threeAnimFrameId);
    threeAnimFrameId = null;
  }
}

function initThreeBg(sceneMode = 2) {
  const canvas = document.getElementById('threeBgCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  stopThreeBg();

  if (window.HeaderAnims && typeof window.HeaderAnims.isBuiltInActive === 'function' && !window.HeaderAnims.isBuiltInActive()) {
    canvas.style.display = 'none';
    return;
  }
  canvas.style.display = '';

  const parent = canvas.parentElement;
  const width = parent ? parent.clientWidth : window.innerWidth;
  const height = parent ? parent.clientHeight : 84;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 1.8, 7.5);
  camera.lookAt(0, 0.4, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
  dirLight.position.set(5, 8, 6);
  scene.add(dirLight);

  const group = new THREE.Group();
  scene.add(group);

  if (sceneMode === 1) {
    // 1. Pemandangan Bukit & Bintang 3D Bergerak
    const hillGeo = new THREE.SphereGeometry(2.6, 24, 16);
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 });
    const hill1 = new THREE.Mesh(hillGeo, hillMat);
    hill1.position.set(-2.5, -2.1, -1);
    const hill2 = new THREE.Mesh(hillGeo, new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.7 }));
    hill2.position.set(2.4, -2.2, -1.5);
    group.add(hill1, hill2);

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    sun.position.set(3.2, 1.4, -2);
    group.add(sun);
  } else if (sceneMode === 2) {
    // 2. Ka'bah & Orbit Jamaah Tawaf 3D
    const kabah = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 1.55, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    kabah.position.set(1.8, 0.3, 0);
    const kiswahBand = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.22, 1.38),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 })
    );
    kiswahBand.position.set(1.8, 0.75, 0);
    group.add(kabah, kiswahBand);

    const orbitRing = new THREE.Group();
    orbitRing.position.set(1.8, -0.35, 0);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      dot.position.set(Math.cos(ang) * 1.65, 0, Math.sin(ang) * 1.65);
      orbitRing.add(dot);
    }
    group.add(orbitRing);
    group.userData.orbitRing = orbitRing;
  } else if (sceneMode === 3) {
    // 3. Kubah Masjid & Menara 3D
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.0, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    base.position.set(1.8, -0.1, 0);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.4, roughness: 0.3 })
    );
    dome.position.set(1.8, 0.4, 0);
    const minaret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 2.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    minaret.position.set(3.3, 0.4, -0.2);
    group.add(base, dome, minaret);
  } else {
    // 4. Partikel Huruf Hijaiyah & Harakat 3D Berterbangan
    const chars = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'س', 'ش', 'ص', 'ض', 'ط', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'و', 'هـ', 'ي', '١', '٢', '٣'];
    chars.forEach((ch, idx) => {
      const c2d = document.createElement('canvas');
      c2d.width = 96; c2d.height = 96;
      const ctx = c2d.getContext('2d');
      ctx.fillStyle = idx % 3 === 0 ? '#fde047' : '#ffffff';
      ctx.font = 'bold 54px Amiri, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 48, 52);

      const tex = new THREE.CanvasTexture(c2d);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85 }));
      sprite.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 2.6, (Math.random() - 0.5) * 3);
      sprite.scale.set(0.75, 0.75, 1);
      sprite.userData.speed = 0.006 + Math.random() * 0.008;
      group.add(sprite);
    });
  }

  function animate() {
    threeAnimFrameId = requestAnimationFrame(animate);
    if (sceneMode === 2 && group.userData.orbitRing) {
      group.userData.orbitRing.rotation.y += 0.015;
    } else if (sceneMode === 4) {
      group.children.forEach(sp => {
        sp.position.y += sp.userData.speed || 0.008;
        if (sp.position.y > 2.2) sp.position.y = -1.8;
      });
    } else {
      group.rotation.y = Math.sin(Date.now() * 0.0008) * 0.22;
    }
    renderer.render(scene, camera);
  }
  animate();
}
