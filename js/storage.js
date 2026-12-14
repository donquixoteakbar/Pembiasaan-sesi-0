// ==========================================
// PENYIMPANAN LOKAL TAHAN BANTING (INDEXEDDB + CACHE OFFLINE HEMAT EGRESS)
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
      if (key === 'avatar_blob_cache_v1' || key === 'mushaf_surah_cache_v1') return;
      localStorage.setItem('JH_V21_' + key, JSON.stringify(val));
    } catch (e) { /* Abaikan jika kuota LS penuh, IDB yang utama */ }
  }
};

// ==========================================
// PRE-DOWNLOAD & CACHE OFFLINE AVATAR + MUSHAF KE INDEXEDDB (0 EGRESS BERULANG)
// ==========================================
async function initOfflineCachesFromIDB() {
  const savedAvatars = await JurnalDB.get('avatar_blob_cache_v1');
  if (savedAvatars && typeof savedAvatars === 'object') {
    avatarBlobCache = savedAvatars;
  }
  const savedMushaf = await JurnalDB.get('mushaf_surah_cache_v1');
  if (savedMushaf && typeof savedMushaf === 'object') {
    mushafSurahCache = savedMushaf;
  }
}

async function precacheAllAvatarsToIDB() {
  if (typeof DEFAULT_AVATARS === 'undefined') return;
  let updated = false;

  for (const av of DEFAULT_AVATARS) {
    if (avatarBlobCache[av.file]) continue;
    try {
      const dataUrl = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const size = 240;
          const c = document.createElement('canvas');
          c.width = size;
          c.height = size;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, 0, 0, size, size);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => resolve(null);
        img.src = 'assets/avatars/' + av.file;
      });
      if (dataUrl) {
        avatarBlobCache[av.file] = dataUrl;
        updated = true;
      }
    } catch (e) {}
  }

  if (updated) {
    await JurnalDB.set('avatar_blob_cache_v1', avatarBlobCache);
  }
}

async function simpanSurahKeCacheMushaf(surahNum, verses) {
  if (!surahNum || !Array.isArray(verses) || verses.length === 0) return;
  mushafSurahCache[String(surahNum)] = {
    savedAt: Date.now(),
    verses
  };
  await JurnalDB.set('mushaf_surah_cache_v1', mushafSurahCache);
}

async function precacheSurahsForMushaf(surahList) {
  if (!Array.isArray(surahList) || surahList.length === 0) return;
  for (const s of surahList) {
    const sNum = typeof cariNomorSurah === 'function' ? cariNomorSurah(s.name) : null;
    if (!sNum || mushafSurahCache[String(sNum)]) continue;
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${sNum}/editions/quran-uthmani,id.indonesian`);
      if (!res.ok) continue;
      const json = await res.json();
      const arabAyahs = (json.data && json.data[0] && json.data[0].ayahs) || [];
      const indoAyahs = (json.data && json.data[1] && json.data[1].ayahs) || [];
      const verses = arabAyahs.map((a, idx) => ({
        num: a.numberInSurah,
        globalNum: a.number,
        arab: a.text,
        indo: indoAyahs[idx] ? indoAyahs[idx].text : ''
      }));
      if (verses.length > 0) {
        await simpanSurahKeCacheMushaf(sNum, verses);
      }
    } catch (e) {}
  }
}

// ==========================================
// SINKRONISASI MEDIA & AVATAR KE CLOUD D1 (ANTI-HILANG SAAT LOGIN ULANG)
// ==========================================
function sinkronkanMediaKeStateCloud() {
  if (!state.cloudMedia) {
    state.cloudMedia = { logo: '', photo: '', ttdGuru: '', ttdKepsek: '', studentCustomPhotos: {} };
  }
  state.cloudMedia.logo = localMedia.logo || '';
  state.cloudMedia.photo = state.guruAvatarCode ? '' : (localMedia.photo || '');
  state.cloudMedia.ttdGuru = localMedia.ttdGuru || '';
  state.cloudMedia.ttdKepsek = localMedia.ttdKepsek || '';

  const customMap = {};
  (state.students || []).forEach(st => {
    if (!st.avatarCode && localMedia.studentPhotos && localMedia.studentPhotos[st.id]) {
      customMap[st.id] = localMedia.studentPhotos[st.id];
    }
  });
  state.cloudMedia.studentCustomPhotos = customMap;
}

async function pulihkanMediaDariCloud(remotePayload) {
  if (!remotePayload) return;
  const cm = remotePayload.cloudMedia || {};

  if (cm.logo) localMedia.logo = cm.logo;
  if (cm.ttdGuru) localMedia.ttdGuru = cm.ttdGuru;
  if (cm.ttdKepsek) localMedia.ttdKepsek = cm.ttdKepsek;

  if (remotePayload.guruAvatarCode) {
    localMedia.photo = getAvatarImageSrc(remotePayload.guruAvatarCode);
  } else if (cm.photo) {
    localMedia.photo = cm.photo;
  }

  if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
  const customMap = cm.studentCustomPhotos || {};
  (remotePayload.students || []).forEach(st => {
    if (st.avatarCode) {
      localMedia.studentPhotos[st.id] = getAvatarImageSrc(st.avatarCode);
    } else if (customMap[st.id]) {
      localMedia.studentPhotos[st.id] = customMap[st.id];
    }
  });

  await JurnalDB.set('app_media_v21', localMedia);
}

// ==========================================
// PENGOLAH MEDIA LOKAL (LOGO, FOTO, TTD & UPLOAD FILE FONT)
// ==========================================
async function saveMedia(key, dataUrl) {
  localMedia[key] = dataUrl;
  if (key === 'photo') state.guruAvatarCode = '';
  sinkronkanMediaKeStateCloud();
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
      const maxDim = 220;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
        else { w = Math.round(w * (maxDim / h)); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const compressed = c.toDataURL('image/jpeg', 0.78);
      await saveMedia(key, compressed);
      if (state.setupDone) await saveState(false);

      if (key === 'logo' && document.getElementById('prevLogo')) document.getElementById('prevLogo').src = compressed;
      if (key === 'photo') {
        if (document.getElementById('prevFoto')) document.getElementById('prevFoto').src = compressed;
        if (document.getElementById('hdrFoto')) document.getElementById('hdrFoto').src = compressed;
      }
      showToast('✅ Gambar berhasil diperbarui & disinkronkan!');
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
      const maxW = 340;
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
      if (state.setupDone) await saveState(false);
      showToast('✅ Foto tanda tangan berhasil dibuat transparan!');
      if (typeof onDoneCallback === 'function') onDoneCallback();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

// ==========================================
// PENYIMPANAN STATE & SINKRONISASI CLOUDFLARE WORKER + D1
// ==========================================
async function saveState(skipCloud = false) {
  if (isPeerReadOnlyMode) return;
  sinkronkanMediaKeStateCloud();
  state.updatedAt = Date.now();
  state.deviceId = DEVICE_ID;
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

  sinkronkanMediaKeStateCloud();
  updateSyncDot('syncing');
  const recordFull = {
    sync_id: state.syncId,
    kode_lembaga: (state.kodeLembaga || '').toUpperCase(),
    allow_peer: !!state.allowPeerView,
    payload: state,
    updated_at: new Date().toISOString()
  };

  try {
    const res = await fetch(`${getCloudBaseUrl()}/upsert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(recordFull)
    });

    if (res.ok) {
      updateSyncDot('online');
      lastSyncErrorMsg = '';
      const now = new Date();
      lastSyncTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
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
  const cleanId = encodeURIComponent(syncId.trim());
  const res = await fetch(`${getCloudBaseUrl()}/get?sync_id=${cleanId}`);
  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error((errData && errData.error) ? errData.error : `Gagal terhubung ke Worker (HTTP ${res.status}).`);
  }
  const data = await res.json();
  return data && data.row ? data.row : null;
}

async function cekUpdateDariServer(silent = false) {
  if (!state.syncId) return;
  updateSyncDot('syncing');
  try {
    const row = await tarikDataCloudBySyncId(state.syncId);
    if (!row || !row.payload) {
      lastSyncErrorMsg = 'Data belum ditemukan di database D1';
      updateSyncDot('error');
      if (!silent) showToast('Data belum ditemukan di server.', 'error');
      return;
    }
    const remoteState = row.payload;
    if ((remoteState.updatedAt || 0) > (state.updatedAt || 0) || !silent) {
      state = { ...state, ...remoteState, setupDone: true };
      await pulihkanMediaDariCloud(remoteState);
      await JurnalDB.set('app_state_v21', state);
      terapkanTemaDanUkuran();
      perbaruiHeaderUI();
      renderTabel();
      if (!silent) showToast('✅ Data, foto & avatar terbaru berhasil dimuat!', 'online');
    } else if (!silent) {
      showToast('Data Anda sudah paling mutakhir.', 'online');
    }
    if (state.kodeLembaga) {
      await sinkronkanKopDanPengumumanLembaga(state.kodeLembaga);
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
// SINKRONISASI METADATA LEMBAGA (TIM PIMPINAN, PENGUMUMAN, KOP & TTD KEPSEK)
// ==========================================
async function ambilMetadataLembaga(kodeLembaga) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  if (!kode || !isCloudConfigured()) return null;
  try {
    const res = await fetch(`${getCloudBaseUrl()}/institution?kode_lembaga=${encodeURIComponent(kode)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.meta) {
      institutionMetaCache = data.meta;
      await JurnalDB.set(`lembaga_meta_${kode}`, data.meta);
      return data.meta;
    }
  } catch (e) {
    const localMeta = await JurnalDB.get(`lembaga_meta_${kode}`);
    if (localMeta) {
      institutionMetaCache = localMeta;
      return localMeta;
    }
  }
  return null;
}

async function simpanMetadataLembaga(kodeLembaga, metaObj) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  if (!kode || !isCloudConfigured()) throw new Error('Kode Lembaga atau server tidak valid.');
  const res = await fetch(`${getCloudBaseUrl()}/institution`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kode_lembaga: kode, meta: metaObj })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error((err && err.error) ? err.error : `HTTP ${res.status}`);
  }
  const data = await res.json();
  institutionMetaCache = data.meta || metaObj;
  await JurnalDB.set(`lembaga_meta_${kode}`, institutionMetaCache);
  return institutionMetaCache;
}

async function sinkronkanKopDanPengumumanLembaga(kodeLembaga) {
  const meta = await ambilMetadataLembaga(kodeLembaga);
  if (!meta) return;

  const kop = meta.kop || {};
  let changed = false;
  if (kop.sekolah && !state.sekolah) { state.sekolah = kop.sekolah; changed = true; }
  if (kop.alamat) { state.alamat = kop.alamat; changed = true; }
  if (kop.kota) { state.kota = kop.kota; changed = true; }
  if (kop.kepsek) { state.kepsek = kop.kepsek; changed = true; }

  if (kop.logo) {
    localMedia.logo = kop.logo;
  }
  if (kop.ttdKepsek) {
    localMedia.ttdKepsek = kop.ttdKepsek;
  }
  if (kop.logo || kop.ttdKepsek) {
    await JurnalDB.set('app_media_v21', localMedia);
  }
  if (changed) {
    await JurnalDB.set('app_state_v21', state);
    if (typeof perbaruiHeaderUI === 'function') perbaruiHeaderUI();
  }
  if (typeof renderBannerPengumumanLembaga === 'function') {
    renderBannerPengumumanLembaga(meta.announcement || null);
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
      await pulihkanMediaDariCloud(importedState);
      await JurnalDB.set('app_state_v21', state);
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
