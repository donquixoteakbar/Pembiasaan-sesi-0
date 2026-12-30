// ==========================================
// 1. BOOTSTRAP UTAMA APLIKASI SAAT HALAMAN DIMUAT
// ==========================================
window.addEventListener('DOMContentLoaded', async () => {
  try {
    // 1. Muat cache offline (20 avatar & teks Mushaf) dari IndexedDB
    showLoading('Membaca data lokal…');
    await initOfflineCachesFromIDB();
    showLoading('Memuat jurnal dan daftar murid…');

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

    showLoading('Memeriksa semester dan setoran…');
    // v2.9.5: migrasi struktur semester (metaSemester / arsipSemester / carryOverSemester)
    // aman & idempoten — data lama otomatis berlabel "Semester 1" tanpa menghapus apa pun
    if (window.V295Semester) window.V295Semester.migrasi(state);
    // v3.0.0: sinkronkan otomatis extraSetoran ke target surah yang cocok (idempoten, tanpa timpa nilai manual)
    if (typeof window.syncExtraToSurahs === 'function') window.syncExtraToSurahs(state);

    terapkanTemaDanUkuran();
    initToolbarMenuCollapsible();
    pasangGesturTombolKeluarFullscreen();

    // Pre-cache seluruh 20 gambar avatar ke IndexedDB di latar belakang (0 egress berulang)
    setTimeout(() => {
      if (!navigator.connection?.saveData) precacheAllAvatarsToIDB();
    }, 800);

    // v3.0.5: Muat otomatis akun terakhir yang dibuka (Guru atau Pimpinan)
    let lastPortal = '';
    try { lastPortal = localStorage.getItem('jhp_last_portal') || ''; } catch (e) {}

    if (lastPortal === 'pimpinan' && typeof pulihkanSesiPimpinanLokal === 'function') {
      const restored = await pulihkanSesiPimpinanLokal();
      if (restored) {
        renderDasborPimpinan();
        // Segarkan data kelas pimpinan di latar belakang bila online
        if (navigator.onLine && currentPimpinanKode && currentPimpinanAccount && currentPimpinanAccount.pin && typeof muatKelasDasborPimpinan === 'function') {
          setTimeout(async () => {
            try {
              const freshMeta = typeof muatMetadataLembaga === 'function' ? await muatMetadataLembaga(currentPimpinanKode, true) : lembagaMetaCache;
              const freshClasses = await muatKelasDasborPimpinan(currentPimpinanKode, currentPimpinanAccount.pin);
              if (isPimpinanMode && Array.isArray(freshClasses)) {
                pimpinanClassesCache = freshClasses;
                if (freshMeta) lembagaMetaCache = freshMeta;
                if (typeof simpanSesiPimpinanLokal === 'function') {
                  await simpanSesiPimpinanLokal(currentPimpinanKode, currentPimpinanAccount, freshClasses, lembagaMetaCache);
                }
                renderDasborPimpinan();
              }
            } catch (e) { /* tetap tampilkan cache lokal bila offline/gangguan */ }
          }, 900);
        }
        return;
      }
    }

    if (lastPortal === 'guru' && state && state.setupDone) {
      masukKeAplikasi();
      return;
    }

    renderLayarAwal();
  } catch (err) {
    console.error('Init error:', err);
    renderLayarAwal();
  } finally { hideLoading(); }
});

// ==========================================
// 1B. FUNGSI PENGHUBUNG (HELPER) GLOBAL
// Dipanggil oleh app.js, table-simak.js, export-print.js & index.html.
// Implementasi diselesaikan kembali agar seluruh modul terhubung.
// ==========================================

// --- Toolbar Menu Buka-Tutup (v2.9.10: default tertutup, simpan di localStorage) ---
const TOOLBAR_OPEN_KEY = 'jhp_toolbar_open';

function ambilLabelRoomRingkas() {
  try {
    const arcs = (typeof state !== 'undefined' && state && Array.isArray(state.arsipSemester)) ? state.arsipSemester : [];
    if (!arcs.length) return '';
    const mode = (window.V295Semester && typeof window.V295Semester.modeTabelGuru === 'function')
      ? window.V295Semester.modeTabelGuru()
      : 'aktif';
    if (mode === 'arsip') return 'Sem 1';
    if (mode === 'semua') return 'Semua';
    return 'Sem 2';
  } catch (e) {
    return '';
  }
}

function terapkanStatusToolbarMenu(isOpen) {
  const strip = document.getElementById('toolbarStrip');
  const btn = document.getElementById('btnToggleToolbarMenu');
  const lbl = document.getElementById('toolbarToggleText');
  const badge = document.getElementById('toolbarRoomBadge');
  if (!strip || !btn) return;
  const open = !!isOpen;
  strip.classList.toggle('is-open', open);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  const roomLbl = ambilLabelRoomRingkas();
  const baseText = open ? 'Ketuk untuk menyembunyikan' : 'Ketuk untuk melihat menu';
  const fullText = roomLbl ? `${baseText} • ${roomLbl}` : baseText;
  if (lbl) lbl.textContent = fullText;
  if (badge) {
    if (roomLbl) {
      badge.textContent = roomLbl;
      badge.classList.remove('hidden');
    } else {
      badge.textContent = '';
      badge.classList.add('hidden');
    }
  }
  btn.setAttribute('aria-label', fullText);
}

function perbaruiLabelToolbarMenu() {
  const strip = document.getElementById('toolbarStrip');
  if (!strip) return;
  terapkanStatusToolbarMenu(strip.classList.contains('is-open'));
}
window.perbaruiLabelToolbarMenu = perbaruiLabelToolbarMenu;

function toggleToolbarMenu() {
  const strip = document.getElementById('toolbarStrip');
  if (!strip) return;
  const nextOpen = !strip.classList.contains('is-open');
  terapkanStatusToolbarMenu(nextOpen);
  try { localStorage.setItem(TOOLBAR_OPEN_KEY, nextOpen ? '1' : '0'); } catch (e) {}
}

function initToolbarMenuCollapsible() {
  let saved = '0';
  try { saved = localStorage.getItem(TOOLBAR_OPEN_KEY) || '0'; } catch (e) { saved = '0'; }
  terapkanStatusToolbarMenu(saved === '1');
}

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
  try { localStorage.removeItem('jhp_last_portal'); } catch (e) {}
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

function aktifkanFullscreenOtomatis() {
  try {
    const isNativeFs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    if (isNativeFs) return;
    const el = document.documentElement;
    if (!el) return;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (typeof req === 'function') {
      const p = req.call(el);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch (e) { /* abaikan bila browser/WebView menolak fullscreen otomatis */ }
}
window.aktifkanFullscreenOtomatis = aktifkanFullscreenOtomatis;

// v3.0.2: saat berada di mode penilaian (Tabel / Simak), ketuk tombol/kontrol apa pun
// otomatis memicu fullscreen bila belum fullscreen (aman try/catch, abaikan input/select/textarea
// serta tombol keluar fullscreen agar tidak konflik dengan keyboard HP atau tombol keluar).
function pasangAutoFullscreenModePenilaian() {
  if (window._autoFsListenerInstalled) return;
  window._autoFsListenerInstalled = true;
  document.addEventListener('click', (evt) => {
    try {
      const target = evt && evt.target;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('input, select, textarea, [contenteditable="true"], #btnExitFullscreenFloat')) return;
      const ctrl = target.closest('button, a, .cell, .cell-head, .name-cell, .nav-item, .simak-btn, [role="button"]');
      if (!ctrl) return;
      const mainApp = document.getElementById('mainApp');
      if (!mainApp || mainApp.classList.contains('hidden')) return;
      const ov = document.getElementById('modalOverlay');
      const modalOpen = !!(ov && ov.classList.contains('show'));
      if (modalOpen) {
        const titleEl = document.getElementById('modalTitle');
        const titleTxt = titleEl ? String(titleEl.textContent || '') : '';
        if (titleTxt.indexOf('Mode Simak') === -1) return;
      }
      aktifkanFullscreenOtomatis();
    } catch (e) { /* abaikan bila browser menolak */ }
  }, true);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', pasangAutoFullscreenModePenilaian);
} else {
  pasangAutoFullscreenModePenilaian();
}

function masukKeAplikasi() {
  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('pimpinanApp').classList.add('hidden');
  document.getElementById('mainApp').classList.remove('hidden');
  if (!isPeerReadOnlyMode && !isPimpinanMode && state && state.setupDone) {
    try { localStorage.setItem('jhp_last_portal', 'guru'); } catch (e) {}
  }
  aktifkanFullscreenOtomatis();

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

  // header-anims.js menjadwalkan inisialisasi satu kali setelah DOM siap.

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
  aktifkanFullscreenOtomatis();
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
  const isMumtaz = cols.length > 0 && done === cols.length;
  const photoSrc = getStudentPhotoSrc(st);
  const dis = isPeerReadOnlyMode ? 'disabled' : '';
  const bingkaiTerkunci = !isMumtaz;

  const rawAvatarEl = photoSrc
    ? `<img src="${photoSrc}" alt="Foto Murid" loading="lazy" decoding="async" onclick="perbesarFotoMurid(${st.id})"
        style="width:72px; height:72px; border-radius:50%; object-fit:cover; border:3px solid ${isMumtaz ? '#f59e0b' : 'var(--green)'}; cursor:pointer;">`
    : `<div onclick="void(0)" style="width:72px; height:72px; border-radius:50%; background:var(--th-surah); color:var(--th-surah-ink); font-size:26px; font-weight:900; display:flex; align-items:center; justify-content:center; margin:0 auto;">
        ${escapeHTML((st.name || '?')[0].toUpperCase())}
      </div>`;
  const avatarEl = (isMumtaz && st.bingkai && typeof bungkusAvatarBingkai === 'function')
    ? bungkusAvatarBingkai(rawAvatarEl, st.bingkai, 72)
    : rawAvatarEl;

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
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaGrafikMuridDari(state, ${st.id}, 'Kelas ${escapeHTML((typeof parseKelasInfo === 'function' ? parseKelasInfo(state.kelas).shortLabel : state.kelas) || '')}')">📈 Grafik Perkembangan</button>
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaLinkWaliMurid(${st.id})">🔗 Link Wali</button>
    </div>

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📋 Kehadiran (${formatTanggalPendek(currentDate)})</b>
      <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:4px;">
        ${[
          { c: 'H', lbl: 'Hadir' },
          { c: 'S', lbl: 'Sakit' },
          { c: 'I', lbl: 'Izin' },
          { c: 'A', lbl: 'Alpha' },
          { c: 'D', lbl: 'Dispen' }
        ].map(item => `
          <button type="button" class="btn-small ${att === item.c ? '' : 'alt'}" style="padding:8px 2px; min-height:40px; font-size:10px;"
            title="${item.c === 'D' ? 'Dispensasi / Tidak Ikut TM' : item.lbl}"
            onclick="ubahKehadiranMurid(${st.id}, '${item.c}')" ${dis}>${item.c}<br><span style="font-size:9px; font-weight:700;">${item.lbl}</span></button>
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
  // Gunakan ulang data/cache lokal yang sama agar hemat bandwidth & instan saat diperbesar.
  // Hanya gunakan studentPhotosZoom jika sudah tersimpan di cache memori/IDB (tanpa download ulang).
  let src = '';
  let srcFallback = '';
  if (!st.avatar && !st.avatarCode && localMedia.studentPhotos && localMedia.studentPhotos[st.id]) {
    src = localMedia.studentPhotos[st.id];
    srcFallback = (localMedia.studentPhotosZoom && localMedia.studentPhotosZoom[st.id]) || '';
  } else if (!st.avatar && !st.avatarCode && localMedia.studentPhotosZoom && localMedia.studentPhotosZoom[st.id]) {
    src = localMedia.studentPhotosZoom[st.id];
    srcFallback = stPhoto;
  } else if (st.avatar || st.avatarCode) {
    const relAv = st.avatar || st.avatarCode;
    // Utamakan cache thumbnail/zoom yang sudah ada; hindari memicu unduhan baru jika sudah ter-cache
    src = getAvatarDataUrl(relAv);
    srcFallback = getAvatarZoomDataUrl(relAv);
    if (typeof cachedAvatarZoom !== 'undefined' && cachedAvatarZoom && cachedAvatarZoom[relAv]) {
      src = cachedAvatarZoom[relAv];
      srcFallback = getAvatarDataUrl(relAv);
    }
  } else {
    src = stPhoto;
  }
  if (!src) return;

  showModal(`🖼️ Foto Profil Murid`, `
    <div style="text-align:center; padding:8px 0;">
      <img src="${src}" alt="Foto Besar" loading="lazy" decoding="async" ${srcFallback ? `onerror="this.onerror=null; this.src='${srcFallback}';"` : ''}
        style="width:min(320px, 82vw); height:min(320px, 82vw); border-radius:20px; object-fit:cover; object-position:center; border:3px solid var(--green); box-shadow:0 8px 24px rgba(0,0,0,0.18); background:#fff; image-rendering:auto;">
      <h3 style="margin:12px 0 0 0; font-size:16px; color:var(--ink);">${escapeHTML(st.name)}</h3>
    </div>
  `, { center: true, onBack: () => bukaProfilLengkapMurid(stId) });
}

function prosesUploadFotoMurid(event, stId) {
  const file = event.target.files[0];
  if (!file) return;
  showLoading('Mengompres foto...');
  // Kompres ringan 320x320px WebP/JPEG & simpan 1 salinan cache bersama (hemat egress & storage)
  prosesFileFotoDuaUkuran(file, 320, 320).then(async ({ kecil, besar }) => {
    const st = (state.students || []).find(s => s.id === stId);
    if (st) { st.avatar = ''; st.avatarCode = ''; }
    if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
    if (!localMedia.studentPhotosZoom) localMedia.studentPhotosZoom = {};
    localMedia.studentPhotos[stId] = kecil;
    localMedia.studentPhotosZoom[stId] = besar;
    await JurnalDB.set('app_media_v21', localMedia);
    renderTabel();
    await saveState(false);
    hideLoading();
    bukaProfilLengkapMurid(stId);
    showToast('✅ Foto profil murid dikompres & diperbarui!', 'online');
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

// Animasi header kini dikelola sepenuhnya oleh modul js/header-anims.js
// yang membaca folder assets/header-anims/ secara modular.
