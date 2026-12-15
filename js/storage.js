// ==========================================
// PENYIMPANAN LOKAL TAHAN BANTING (INDEXEDDB + FALLBACK LOCALSTORAGE)
// ==========================================
const JurnalDB = {
  db: null,
  async open() {
    if (this.db) return this.db;
    return new Promise((resolve) => {
      try {
        if (!window.indexedDB) { resolve(null); return; }
        const req = indexedDB.open('JurnalHafalanProDB_v21', 1);
        req.onupgradeneeded = (e) => {
          const d = e.target.result;
          if (!d.objectStoreNames.contains('store')) d.createObjectStore('store');
        };
        req.onsuccess = (e) => { this.db = e.target.result; resolve(this.db); };
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  },
  async get(key) {
    const d = await this.open();
    if (d) {
      return new Promise((resolve) => {
        try {
          const tx = d.transaction('store', 'readonly');
          const req = tx.objectStore('store').get(key);
          req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
          req.onerror = () => resolve(this._getLS(key));
        } catch (e) {
          resolve(this._getLS(key));
        }
      });
    }
    return this._getLS(key);
  },
  async set(key, val) {
    this._setLS(key, val);
    const d = await this.open();
    if (d) {
      return new Promise((resolve) => {
        try {
          const tx = d.transaction('store', 'readwrite');
          tx.objectStore('store').put(val, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      });
    }
    return true;
  },
  _getLS(key) {
    try {
      const raw = localStorage.getItem('JH_V21_' + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  },
  _setLS(key, val) {
    try {
      if (key === 'cached_default_avatars_v23' || key === 'mushaf_cache_v23') return;
      localStorage.setItem('JH_V21_' + key, JSON.stringify(val));
    } catch (e) { /* Abaikan jika kuota LS penuh, IDB yang utama */ }
  }
};

// ==========================================
// CACHE PERMANEN 20 AVATAR 3D & MUSHAF DI INDEXEDDB (0 EGRESS)
// ==========================================
async function muatCacheAvatarDariIDB() {
  const saved = await JurnalDB.get('cached_default_avatars_v23');
  if (saved && typeof saved === 'object') {
    cachedDefaultAvatars = saved;
  }
  return cachedDefaultAvatars;
}

function getAvatarDataUrl(relPath) {
  if (!relPath) return '';
  if (cachedDefaultAvatars && cachedDefaultAvatars[relPath]) {
    return cachedDefaultAvatars[relPath];
  }
  return 'assets/avatars/' + relPath;
}

async function preloadDefaultAvatarsToIDB(forceRefresh = false) {
  await muatCacheAvatarDariIDB();
  const list = typeof DEFAULT_AVATARS !== 'undefined' ? DEFAULT_AVATARS : [];
  if (list.length === 0) return;

  const missing = forceRefresh
    ? list
    : list.filter(item => !cachedDefaultAvatars[item.file]);

  if (missing.length === 0) return;

  let updated = false;
  for (const item of missing) {
    try {
      const dataUrl = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const size = 260;
          const c = document.createElement('canvas');
          c.width = size;
          c.height = size;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, 0, 0, size, size);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => resolve('');
        img.src = 'assets/avatars/' + item.file;
      });
      if (dataUrl) {
        cachedDefaultAvatars[item.file] = dataUrl;
        updated = true;
      }
    } catch (e) { /* lanjutkan item berikutnya */ }
  }

  if (updated) {
    await JurnalDB.set('cached_default_avatars_v23', cachedDefaultAvatars);
  }
}

// ==========================================
// CACHE TEKS MUSHAF PER SURAH DI INDEXEDDB
// ==========================================
const JurnalMushafCache = {
  mem: null,
  async _load() {
    if (this.mem) return this.mem;
    const saved = await JurnalDB.get('mushaf_cache_v23');
    this.mem = (saved && typeof saved === 'object') ? saved : {};
    return this.mem;
  },
  async getSurah(surahNum) {
    const store = await this._load();
    return store[String(surahNum)] || null;
  },
  async setSurah(surahNum, data) {
    const store = await this._load();
    store[String(surahNum)] = data;
    await JurnalDB.set('mushaf_cache_v23', store);
  }
};

// ==========================================
// SINKRONISASI AVATAR, FOTO & TTD KE CLOUD PAYLOAD (AGAR TIDAK HILANG SAAT LOGIN ULANG)
// ==========================================
function perkecilDataUrlUntukCloud(dataUrl, maxDim = 150, isPng = false) {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith('data:image')) {
      resolve(dataUrl || '');
      return;
    }
    const img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
        else { w = Math.round(w * (maxDim / h)); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!isPng) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(isPng ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

async function syncMediaToStatePayload() {
  if (!state.customMediaSync) state.customMediaSync = {};

  // 1. Foto / Avatar Guru
  if (state.guruAvatar) {
    delete state.customMediaSync.photo;
  } else if (localMedia.photo) {
    state.customMediaSync.photo = await perkecilDataUrlUntukCloud(localMedia.photo, 180, false);
  } else {
    delete state.customMediaSync.photo;
  }

  // 2. Logo Sekolah & Tanda Tangan
  if (localMedia.logo) {
    state.customMediaSync.logo = await perkecilDataUrlUntukCloud(localMedia.logo, 180, true);
  }
  if (localMedia.ttdGuru) {
    state.customMediaSync.ttdGuru = await perkecilDataUrlUntukCloud(localMedia.ttdGuru, 240, true);
  } else {
    delete state.customMediaSync.ttdGuru;
  }
  if (localMedia.ttdKepsek) {
    state.customMediaSync.ttdKepsek = await perkecilDataUrlUntukCloud(localMedia.ttdKepsek, 240, true);
  }

  // 3. Foto Kustom Murid (yang bukan avatar bawaan)
  const customStPhotos = {};
  const photosMap = localMedia.studentPhotos || {};
  for (const st of (state.students || [])) {
    if (!st.avatar && photosMap[st.id]) {
      customStPhotos[st.id] = await perkecilDataUrlUntukCloud(photosMap[st.id], 140, false);
    }
  }
  state.customMediaSync.studentPhotos = customStPhotos;
}

async function hydrateLocalMediaFromState(targetState = state) {
  await preloadDefaultAvatarsToIDB(false);
  if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
  const cms = targetState.customMediaSync || {};

  // 1. Pulihkan Foto / Avatar Guru
  if (targetState.guruAvatar) {
    localMedia.photo = getAvatarDataUrl(targetState.guruAvatar);
  } else if (cms.photo) {
    localMedia.photo = cms.photo;
  }

  // 2. Pulihkan Logo & Tanda Tangan
  if (cms.logo) localMedia.logo = cms.logo;
  if (cms.ttdGuru) localMedia.ttdGuru = cms.ttdGuru;
  if (cms.ttdKepsek) localMedia.ttdKepsek = cms.ttdKepsek;

  // 3. Pulihkan Avatar / Foto Masing-Masing Murid
  const customSt = cms.studentPhotos || {};
  for (const st of (targetState.students || [])) {
    if (st.avatar) {
      localMedia.studentPhotos[st.id] = getAvatarDataUrl(st.avatar);
    } else if (customSt[st.id]) {
      localMedia.studentPhotos[st.id] = customSt[st.id];
    }
  }

  // 4. Gabungkan Logo, Alamat & TTD Kepala Madrasah Terpusat dari Pimpinan jika ada
  if (targetState.kodeLembaga) {
    const meta = await muatMetadataLembaga(targetState.kodeLembaga, false);
    if (meta) {
      if (meta.logo && !localMedia.logo) localMedia.logo = meta.logo;
      if (meta.ttdKepsek) localMedia.ttdKepsek = meta.ttdKepsek;
      if (meta.kepsek && !targetState.kepsek) targetState.kepsek = meta.kepsek;
      if (meta.alamat && !targetState.alamat) targetState.alamat = meta.alamat;
      if (meta.kota && !targetState.kota) targetState.kota = meta.kota;
    }
  }

  await JurnalDB.set('app_media_v21', localMedia);
}

// ==========================================
// METADATA LEMBAGA TERPUSAT (TIM PIMPINAN, PENGUMUMAN, KOP & TTD KEPSEK)
// ==========================================
async function muatMetadataLembaga(kodeLembaga, forceServer = false) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  if (!kode) return null;

  const cacheKey = 'lembaga_meta_' + kode;
  if (!forceServer) {
    const localMeta = await JurnalDB.get(cacheKey);
    if (localMeta) {
      lembagaMetaCache = localMeta;
      // Segarkan diam-diam di latar belakang jika online
      if (isCloudConfigured()) {
        tarikDataCloudBySyncId('LEMBAGA_META_' + kode).then(async (row) => {
          if (row && row.payload) {
            lembagaMetaCache = row.payload;
            await JurnalDB.set(cacheKey, row.payload);
          }
        }).catch(() => {});
      }
      return localMeta;
    }
  }

  if (!isCloudConfigured()) return lembagaMetaCache;
  try {
    const row = await tarikDataCloudBySyncId('LEMBAGA_META_' + kode);
    if (row && row.payload) {
      lembagaMetaCache = row.payload;
      await JurnalDB.set(cacheKey, row.payload);
      return row.payload;
    }
  } catch (e) { /* abaikan jika offline */ }
  return lembagaMetaCache;
}

async function simpanMetadataLembaga(kodeLembaga, metaObj) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  if (!kode) return false;
  metaObj.kodeLembaga = kode;
  metaObj.updatedAt = Date.now();
  lembagaMetaCache = metaObj;
  await JurnalDB.set('lembaga_meta_' + kode, metaObj);

  if (!isCloudConfigured()) return true;
  try {
    // Kontrak Worker: POST /?action=save — seluruh body disimpan sebagai "state" (field camelCase)
    const res = await fetch(`${getCloudBaseUrl()}/?action=save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...metaObj, syncId: 'LEMBAGA_META_' + kode, kodeLembaga: kode, allowPeer: false })
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

// ==========================================
// PENGOLAH MEDIA LOKAL (LOGO, FOTO, TTD & UPLOAD FILE FONT)
// ==========================================
async function saveMedia(key, dataUrl) {
  localMedia[key] = dataUrl;
  await JurnalDB.set('app_media_v21', localMedia);
}

function prosesUploadFont(event, targetType, onDoneCallback) {
  const file = event.target.files[0];
  if (!file) return;

  const validExt = /\.(ttf|otf|woff|woff2)$/i;
  if (!validExt.test(file.name)) {
    alert('Format file tidak didukung. Pilih file font berakhiran .ttf, .otf, .woff, atau .woff2');
    event.target.value = '';
    return;
  }

  if (file.size > 6 * 1024 * 1024) {
    alert('Ukuran file font terlalu besar (maksimal 6 MB).');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = async function(ev) {
    const dataUrl = ev.target.result;
    if (targetType === 'arab') {
      localMedia.customArabFontData = dataUrl;
      localMedia.customArabFontName = file.name;
      state.arabFont = 'custom';
    } else {
      localMedia.customUiFontData = dataUrl;
      localMedia.customUiFontName = file.name;
      state.uiFont = 'custom';
    }

    await JurnalDB.set('app_media_v21', localMedia);
    terapkanFontKustom();
    await saveState(true);
    showToast(`✅ Font "${file.name}" berhasil diterapkan!`, 'online');
    if (typeof onDoneCallback === 'function') onDoneCallback();
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function prosesGambar(event, key) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = async function() {
      const maxDim = 320;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
        else { w = Math.round(w * (maxDim / h)); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const compressed = c.toDataURL('image/jpeg', 0.84);
      if (key === 'photo') state.guruAvatar = '';
      await saveMedia(key, compressed);
      await saveState(false);

      if (key === 'logo' && document.getElementById('prevLogo')) document.getElementById('prevLogo').src = compressed;
      if (key === 'photo') {
        if (document.getElementById('prevFoto')) document.getElementById('prevFoto').src = compressed;
        if (document.getElementById('hdrFoto')) document.getElementById('hdrFoto').src = compressed;
      }
      showToast('✅ Gambar berhasil diperbarui!');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function prosesGambarTandaTangan(event, mediaKey, onDoneCallback) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = async function() {
      const maxW = 420;
      let w = img.width, h = img.height;
      if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }

      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum > 185) {
          data[i + 3] = 0;
        } else {
          data[i] = Math.max(0, r - 35);
          data[i + 1] = Math.max(0, g - 35);
          data[i + 2] = Math.max(0, b - 35);
          data[i + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      const pngTransparent = c.toDataURL('image/png');
      await saveMedia(mediaKey, pngTransparent);
      await saveState(false);
      showToast('✅ Foto tanda tangan berhasil dibuat transparan!');
      if (typeof onDoneCallback === 'function') onDoneCallback();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

// ==========================================
// ADAPTER WORKER (?action=save|load) + INDEKS DAFTAR KELAS PER LEMBAGA
// Worker hanya punya perintah save & load, jadi fitur daftar kelas portal Pimpinan
// dan daftar rekan guru dibangun dari baris indeks: DAFTAR_KELAS_<KODE> & DAFTAR_LEMBAGA_ALL
// ==========================================
const IDX_KODE_ALL = 'DAFTAR_LEMBAGA_ALL';

async function muatRowMentah(syncId) {
  try {
    const cleanId = encodeURIComponent(String(syncId || '').trim());
    const res = await fetch(`${getCloudBaseUrl()}/?action=load&syncId=${cleanId}`);
    if (!res.ok) return null;
    const data = await res.json();
    return (data && data.state) ? data.state : null;
  } catch (e) {
    return null;
  }
}

async function simpanRowMentah(syncId, objBody) {
  try {
    const res = await fetch(`${getCloudBaseUrl()}/?action=save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...objBody, syncId })
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function buatEntriIndeksDariState(st) {
  return {
    syncId: st.syncId,
    guru: st.guru || '',
    kelas: st.kelas || '',
    sekolah: st.sekolah || '',
    kodeLembaga: String(st.kodeLembaga || '').toUpperCase(),
    allowPeer: !!st.allowPeerView,
    jumlahSantri: (st.students || []).length,
    updatedAt: st.updatedAt || 0
  };
}

// Dipanggil setelah setiap save jurnal sukses: daftarkan/segarkan entri kelas ini
async function perbaruiIndeksJurnal(st) {
  const kode = String(st.kodeLembaga || '').trim().toUpperCase();
  if (!kode || !st.syncId) return;
  const idxId = 'DAFTAR_KELAS_' + kode;
  const entry = buatEntriIndeksDariState(st);

  const idxRow = (await muatRowMentah(idxId)) || { isIndex: true, kodeLembaga: kode, entries: {} };
  if (!idxRow.entries || typeof idxRow.entries !== 'object') idxRow.entries = {};
  idxRow.entries[entry.syncId] = entry;
  idxRow.updatedAt = Date.now();
  await simpanRowMentah(idxId, idxRow);

  // Registri seluruh lembaga (untuk Pantau Rekan lintas lembaga) — hanya ditulis saat kode baru
  const regRow = (await muatRowMentah(IDX_KODE_ALL)) || { isIndex: true, kodes: [] };
  if (!Array.isArray(regRow.kodes)) regRow.kodes = [];
  if (!regRow.kodes.includes(kode)) {
    regRow.kodes.push(kode);
    regRow.updatedAt = Date.now();
    await simpanRowMentah(IDX_KODE_ALL, regRow);
  }
}

async function muatEntriIndeksLembaga(kodeLembaga) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  if (!kode) return [];
  const idxRow = await muatRowMentah('DAFTAR_KELAS_' + kode);
  const entries = (idxRow && idxRow.entries && typeof idxRow.entries === 'object') ? Object.values(idxRow.entries) : [];
  return entries.filter(e => e && e.syncId);
}

async function muatEntriRekanSemua() {
  const regRow = await muatRowMentah(IDX_KODE_ALL);
  const kodes = (regRow && Array.isArray(regRow.kodes)) ? regRow.kodes : [];
  const semua = [];
  for (const kd of kodes) {
    const list = await muatEntriIndeksLembaga(kd);
    semua.push(...list.filter(e => e && e.allowPeer === true));
  }
  return semua;
}

// Unduh state lengkap banyak jurnal sekaligus (untuk dasbor Pimpinan & Pantau Rekan)
async function muatStateJurnalBanyak(syncIds) {
  const daftar = Array.from(new Set(syncIds || []));
  const hasil = await Promise.all(daftar.map(id => muatRowMentah(id)));
  return hasil.filter(Boolean);
}

// ==========================================
// PENYIMPANAN STATE & SINKRONISASI CLOUDFLARE WORKER + D1
// ==========================================
async function saveState(skipCloud = false) {
  if (isPeerReadOnlyMode) return;
  state.updatedAt = Date.now();
  state.deviceId = DEVICE_ID;
  await syncMediaToStatePayload();
  await JurnalDB.set('app_state_v21', state);
  if (!skipCloud) {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
      kirimKeOnlineOtomatis();
    }, 1100);
  }
}

async function kirimKeOnlineOtomatis() {
  if (isPeerReadOnlyMode || !state.syncId) return;
  if (!isCloudConfigured()) {
    lastSyncErrorMsg = 'URL Worker Cloudflare belum diisi di js/config.js (Mode Offline Aktif)';
    updateSyncDot('error');
    return;
  }

  updateSyncDot('syncing');
  await syncMediaToStatePayload();
  // Kontrak Worker: POST /?action=save — seluruh body disimpan sebagai "state",
  // kolom kunci dibaca dari field syncId / kodeLembaga / allowPeer (camelCase).
  const recordFull = { ...state, allowPeer: !!state.allowPeerView };

  try {
    const res = await fetch(`${getCloudBaseUrl()}/?action=save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(recordFull)
    });

    if (res.ok) {
      updateSyncDot('online');
      lastSyncErrorMsg = '';
      const now = new Date();
      lastSyncTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      // Segarkan indeks daftar kelas & daftar lembaga (untuk portal Pimpinan & Pantau Rekan)
      perbaruiIndeksJurnal(state).catch(() => {});
    } else {
      const errData = await res.json().catch(() => null);
      lastSyncErrorMsg = (errData && errData.error) ? errData.error : `HTTP ${res.status}`;
      updateSyncDot('error');
    }
  } catch (e) {
    lastSyncErrorMsg = e && e.message ? e.message : 'Koneksi terputus / Worker tidak merespons';
    updateSyncDot('error');
  }
}

async function tarikDataCloudBySyncId(syncId) {
  if (!isCloudConfigured()) {
    throw new Error('URL Worker Cloudflare belum diisi di js/config.js.');
  }
  const cleanId = encodeURIComponent(String(syncId || '').trim());
  // Kontrak Worker: GET /?action=load&syncId=... — 404 berarti kode jurnal belum ada di D1
  const res = await fetch(`${getCloudBaseUrl()}/?action=load&syncId=${cleanId}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error((errData && errData.error) ? errData.error : `Gagal terhubung ke Worker (HTTP ${res.status}).`);
  }
  const data = await res.json();
  return data && data.state ? { payload: data.state, updated_at: data.updatedAt } : null;
}

async function cekUpdateDariServer(silent = false) {
  if (!state.syncId) return;
  updateSyncDot('syncing');
  try {
    const row = await tarikDataCloudBySyncId(state.syncId);
    if (!row || !row.payload) {
      // Kode jurnal belum ada di D1 — unggah data lokal sebagai isi awal (self-healing,
      // juga menangani data hasil impor file JSON & perangkat baru)
      lastSyncErrorMsg = 'Data belum ada di server — mengunggah dari perangkat ini...';
      updateSyncDot('syncing');
      await kirimKeOnlineOtomatis();
      return;
    }
    const remoteState = row.payload;
    if ((remoteState.updatedAt || 0) > (state.updatedAt || 0) || !silent) {
      state = { ...state, ...remoteState, setupDone: true };
      await hydrateLocalMediaFromState(state);
      await JurnalDB.set('app_state_v21', state);
      terapkanTemaDanUkuran();
      perbaruiHeaderUI();
      renderTabel();
      if (!silent) showToast('✅ Data terbaru dari Cloudflare D1 berhasil dimuat!', 'online');
    } else if (!silent) {
      showToast('Data Anda sudah paling mutakhir.', 'online');
    }
    lastSyncErrorMsg = '';
    updateSyncDot('online');
  } catch (e) {
    lastSyncErrorMsg = e && e.message ? e.message : 'Offline';
    updateSyncDot('error');
    if (!silent) showToast('Gagal memeriksa pembaruan: ' + lastSyncErrorMsg, 'error');
  }
}

// ==========================================
// EKSPOR & IMPOR CADANGAN FILE OFFLINE (.JSON)
// ==========================================
function eksporBackupJSON() {
  const bundle = {
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    state: state,
    media: localMedia
  };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const cleanKelas = (state.kelas || 'Kelas').replace(/[^a-zA-Z0-9]/g, '_');
  unduhManualBlob(blob, `Cadangan_Jurnal_${cleanKelas}_${getTodayYMD()}.json`, '💾 File cadangan berhasil diunduh!');
}

function prosesImportJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async function(ev) {
    try {
      const parsed = JSON.parse(ev.target.result);
      const importedState = parsed.state ? parsed.state : parsed;
      const importedMedia = parsed.media ? parsed.media : null;

      if (!importedState || !importedState.students) {
        alert('Format file cadangan tidak valid.');
        return;
      }

      isPeerReadOnlyMode = false;
      state = { ...state, ...importedState, setupDone: true, deviceId: DEVICE_ID };
      if (importedMedia) {
        localMedia = { ...localMedia, ...importedMedia };
        if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
        await JurnalDB.set('app_media_v21', localMedia);
      }
      await hydrateLocalMediaFromState(state);
      await JurnalDB.set('app_state_v21', state);
      // Perbarui waktu supaya data impor dianggap paling baru, lalu langsung unggah ke cloud
      state.updatedAt = Date.now();
      await JurnalDB.set('app_state_v21', state);
      if (state.syncId) {
        showToast('☁️ Mengunggah data impor ke Cloudflare...', 'online');
        await kirimKeOnlineOtomatis();
      }
      terapkanTemaDanUkuran();
      tutupModal();
      masukKeAplikasi();
      showToast('✅ Data berhasil dipulihkan dari file cadangan!', 'online');
    } catch (err) {
      alert('Gagal membaca file cadangan: ' + err.message);
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}
