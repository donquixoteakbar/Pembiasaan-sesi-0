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
      localStorage.setItem('JH_V21_' + key, JSON.stringify(val));
    } catch (e) { /* Abaikan jika kuota LS penuh, IDB yang utama */ }
  }
};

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
      await saveMedia(key, compressed);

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
