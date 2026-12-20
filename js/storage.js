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
      if (key === 'cached_default_avatars_v23' || key === 'cached_avatar_zoom_v29' || key === 'mushaf_cache_v23') return;
      localStorage.setItem('JH_V21_' + key, JSON.stringify(val));
    } catch (e) { /* Abaikan jika kuota LS penuh, IDB yang utama */ }
  }
};

// ==========================================
// CACHE PERMANEN 40 AVATAR v2.9.0 & MUSHAF DI INDEXEDDB (0 EGRESS)
// Dua lapis: thumbnail 320px (tabel/pemilih) & versi zoom 1024px
// (dipakai saat avatar diperbesar supaya gambar TIDAK PECAH/pixel).
// ==========================================
async function muatCacheAvatarDariIDB() {
  const saved = await JurnalDB.get('cached_default_avatars_v23');
  if (saved && typeof saved === 'object') {
    cachedDefaultAvatars = saved;
  }
  const savedZoom = await JurnalDB.get('cached_avatar_zoom_v29');
  if (savedZoom && typeof savedZoom === 'object') {
    cachedAvatarZoom = savedZoom;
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

// Sumber gambar untuk TAMPILAN BESAR (zoom). Utamakan cache zoom 1024px;
// bila belum ter-cache, kembalikan FILE ASLI (2048px) agar gambar langsung tajam
// dan tidak pernah pecah, lalu prefetch diam-diam untuk kunjungan berikutnya.
function getAvatarZoomDataUrl(relPath) {
  if (!relPath) return '';
  if (cachedAvatarZoom && cachedAvatarZoom[relPath]) {
    return cachedAvatarZoom[relPath];
  }
  prefetchAvatarZoom(relPath);
  return 'assets/avatars/' + relPath;
}

async function prefetchAvatarZoom(relPath) {
  if (!relPath || !String(relPath).includes('/')) return;
  if (cachedAvatarZoom && Object.prototype.hasOwnProperty.call(cachedAvatarZoom, relPath)) return;
  cachedAvatarZoom[relPath] = ''; // tandai sedang diproses agar tidak dobel
  try {
    const dataUrl = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const size = Math.min(1024, Math.max(img.width, img.height));
        const scale = Math.min(img.width, img.height) >= size ? 1 : size / Math.max(img.width, img.height);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => resolve('');
      img.src = 'assets/avatars/' + relPath;
    });
    if (dataUrl) {
      cachedAvatarZoom[relPath] = dataUrl;
      // Batasi jumlah entri agar IndexedDB tetap ramping (simpan 60 terakhir)
      const keys = Object.keys(cachedAvatarZoom).filter(k => cachedAvatarZoom[k]);
      if (keys.length > 60) {
        keys.slice(0, keys.length - 60).forEach(k => { delete cachedAvatarZoom[k]; });
      }
      await JurnalDB.set('cached_avatar_zoom_v29', cachedAvatarZoom);
    } else {
      delete cachedAvatarZoom[relPath];
    }
  } catch (e) {
    delete cachedAvatarZoom[relPath];
  }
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
          const size = 320;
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
// JEMBATAN KOMPATIBILITAS WORKER (API action tunggal: save / load / peer_list)
// Worker yang terpasang menerima perintah lewat field "action" di body POST,
// bukan lewat path REST (/upsert, /get, /list, /peers). Semua panggilan cloud
// difusatkan lewat jembatan ini agar protokol worker tidak boleh tercampur.
// ==========================================
async function cloudWorkerCall(bodyObj) {
  const res = await fetch(getCloudBaseUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyObj)
  });
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  return { res, data };
}

// Setara POST /upsert — record: {sync_id, kode_lembaga, allow_peer, payload}
async function cloudUpsertRow(record) {
  const p = record.payload || {};
  const { res, data } = await cloudWorkerCall({
    action: 'save',
    syncId: String(record.sync_id || '').trim().toUpperCase(),
    kodeLembaga: record.kode_lembaga || '',
    kelas: p.kelas || '',
    guru: p.guru || '',
    sekolah: p.sekolah || '',
    allowPeer: !!record.allow_peer,
    state: p
  });
  if (!res.ok || !data || data.ok === false) {
    throw new Error((data && data.error) ? data.error : `Gagal mengirim data ke server (HTTP ${res.status}).`);
  }
  return data;
}

// Setara GET /get?sync_id=... → {sync_id, payload, updated_at} atau null jika belum ada
async function cloudGetRow(syncId) {
  const clean = String(syncId || '').trim().toUpperCase();
  if (!clean) return null;
  const { res, data } = await cloudWorkerCall({ action: 'load', syncId: clean });
  if (!res.ok || !data || data.ok === false) return null;
  return {
    sync_id: data.syncId || clean,
    payload: data.state || null,
    updated_at: data.updatedAt || ''
  };
}

// Setara GET /list?kode_lembaga=... → [{sync_id, payload, updated_at}]
// Protokol worker: peer_list hanya memberikan daftar syncId + info singkat kelas,
// payload lengkap setiap kelas diambil satu per satu lewat load.
async function cloudListRows(kodeLembaga) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  if (!kode) return [];
  const { res, data } = await cloudWorkerCall({ action: 'peer_list', kodeLembaga: kode });
  if (!res.ok || !data || data.ok === false) {
    throw new Error((data && data.error) ? data.error : `Gagal terhubung ke server (HTTP ${res.status}).`);
  }
  const peers = Array.isArray(data.peers) ? data.peers : [];
  const rows = [];
  const BATCH = 5;
  for (let i = 0; i < peers.length; i += BATCH) {
    const batch = peers.slice(i, i + BATCH);
    const results = await Promise.all(batch.map(async (peer) => {
      if (!peer || !peer.syncId) return null;
      // Lewati baris sistem/meta (tidak punya kelas) agar tidak buang kuota load
      if (!String(peer.kelas || '').trim() || !adalahBarisJurnal(peer.syncId, null)) return null;
      try {
        const row = await cloudGetRow(peer.syncId);
        return (row && row.payload) ? row : null;
      } catch (e) { return null; }
    }));
    for (const r of results) { if (r) rows.push(r); }
  }
  return rows;
}

// Baris jurnal sungguhan = punya nama kelas & bukan baris internal
// (LEMBAGA_META_*/DAFTAR_*/VERSI_*/BACKUP_* adalah baris metadata/index/versi/backup,
// bukan kelas — agar tidak muncul sebagai "rekan" atau "kelas" di daftar).
function adalahBarisJurnal(syncId, stateObj) {
  const sid = String(syncId || (stateObj && stateObj.syncId) || '').trim().toUpperCase();
  if (sid.startsWith('LEMBAGA_META_') || sid.startsWith('DAFTAR_') ||
      sid.startsWith('VERSI_') || sid.startsWith('BACKUP_')) return false;
  const kelas = String((stateObj && stateObj.kelas) || '').trim();
  if (stateObj && !kelas) return false;
  return true;
}

// ==========================================
// AKUN PIMPINAN NATIVE (tabel pimpinan_accounts di Worker)
// ==========================================

// Setara POST /upsert lama untuk pendaftaran pimpinan → action register_pimpinan.
// HTTP 409 (kode lembaga + PIN sudah terdaftar) dianggap sukses.
async function cloudPimpinanRegister(data) {
  const { res, data: hasil } = await cloudWorkerCall({
    action: 'register_pimpinan',
    nama: data.nama || '',
    jabatan: data.jabatan || 'Kepala Madrasah',
    sekolah: data.sekolah || '',
    kodeLembaga: String(data.kodeLembaga || '').trim().toUpperCase(),
    pin: String(data.pin || '').trim()
  });
  if (res.status === 409) return { ok: true, sudahTerdaftar: true };
  if (!res.ok || !hasil || hasil.ok === false) {
    throw new Error((hasil && hasil.error) ? hasil.error : `Gagal mendaftarkan akun pimpinan (HTTP ${res.status}).`);
  }
  return hasil;
}

// Setara GET /list lama untuk dasbor pimpinan → action login_pimpinan.
// Satu panggilan: validasi PIN di server + seluruh kelas lembaga lengkap dengan state
// (termasuk kelas yang saklar Pantau Rekan-nya OFF, yang tidak muncul di peer_list).
async function cloudPimpinanLogin(kodeLembaga, pin) {
  const kode = String(kodeLembaga || '').trim().toUpperCase();
  const { res, data } = await cloudWorkerCall({
    action: 'login_pimpinan',
    kodeLembaga: kode,
    pin: String(pin || '').trim()
  });
  if (!res.ok || !data || data.ok === false) {
    throw new Error((data && data.error) ? data.error : `Gagal masuk dasbor pimpinan (HTTP ${res.status}).`);
  }
  const classes = (Array.isArray(data.classes) ? data.classes : [])
    .filter(c => c && adalahBarisJurnal(c.syncId, c.state))
    .map(c => {
      const st = c.state || {};
      st.syncId = c.syncId || st.syncId || '';
      if (!st.kelas) st.kelas = c.kelas || '';
      if (!st.guru) st.guru = c.guru || '';
      if (!st.updatedAt && c.updatedAt) st.updatedAt = c.updatedAt;
      return st;
    });
  const acc = data.account || {};
  return { account: acc, classes };
}

// Kirim TTD Kepala Madrasah ke tabel pimpinan_accounts → action save_ttd_kepsek.
// Worker lalu menyuntikkan TTD ini otomatis ke data setiap guru saat load.
async function cloudSimpanTtdKepsek(kodeLembaga, pin, ttdDataUrl) {
  const { res, data } = await cloudWorkerCall({
    action: 'save_ttd_kepsek',
    kodeLembaga: String(kodeLembaga || '').trim().toUpperCase(),
    pin: String(pin || '').trim(),
    ttdKepsek: String(ttdDataUrl || '')
  });
  if (!res.ok || !data || data.ok === false) {
    throw new Error((data && data.error) ? data.error : `Gagal menyimpan TTD terpusat (HTTP ${res.status}).`);
  }
  return true;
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
  // Baris metadata bukan jurnal kelas: matikan saklar pantau agar tidak
  // ikut muncul sebagai "rekan" di peer_list Worker.
  metaObj.allowPeerView = false;
  lembagaMetaCache = metaObj;
  await JurnalDB.set('lembaga_meta_' + kode, metaObj);

  if (!isCloudConfigured()) return true;
  try {
    await cloudUpsertRow({
      sync_id: 'LEMBAGA_META_' + kode,
      kode_lembaga: kode,
      allow_peer: false,
      payload: metaObj
    });
    return true;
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
      const maxDim = 512;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
        else { w = Math.round(w * (maxDim / h)); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const compressed = c.toDataURL('image/jpeg', 0.84);
      if (key === 'photo') {
        state.guruAvatar = '';
        // v2.9.0: simpan juga versi zoom 1024px agar foto guru tidak pecah saat dilihat besar
        const zDim = 1024;
        let zw = img.width, zh = img.height;
        if (zw > zDim || zh > zDim) {
          if (zw > zh) { zh = Math.round(zh * (zDim / zw)); zw = zDim; }
          else { zw = Math.round(zw * (zDim / zh)); zh = zDim; }
        }
        const cz = document.createElement('canvas');
        cz.width = zw; cz.height = zh;
        cz.getContext('2d').drawImage(img, 0, 0, zw, zh);
        localMedia.photoZoom = cz.toDataURL('image/jpeg', 0.88);
      }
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

  // --- Sinkronisasi Pintar (v2.5) ---
  // Hitung hash isi data (mengabaikan updatedAt/deviceId). Bila hash sama dengan
  // kiriman terakhir yang sukses, data tidak perlu dikirim ulang ke server.
  if (typeof hitungHashState === 'function') {
    if (window._lastCloudHash === undefined) {
      try { window._lastCloudHash = (await JurnalDB.get('cloud_hash_terakhir')) || null; } catch (e) { window._lastCloudHash = null; }
    }
    const hashKini = hitungHashState(state);
    if (hashKini && hashKini === window._lastCloudHash) {
      updateSyncDot('online');
      const now0 = new Date();
      lastSyncTimeStr = `${String(now0.getHours()).padStart(2, '0')}:${String(now0.getMinutes()).padStart(2, '0')}`;
      // Backup harian tetap dicek walau data tidak berubah
      if (typeof jalankanBackupOtomatis === 'function') jalankanBackupOtomatis();
      return;
    }
    window._hashTertunda = hashKini;
  }

  const recordFull = {
    sync_id: state.syncId,
    kode_lembaga: (state.kodeLembaga || '').toUpperCase(),
    allow_peer: !!state.allowPeerView,
    payload: state,
    updated_at: new Date().toISOString()
  };

  try {
    await cloudUpsertRow(recordFull);
    // Catat hash kiriman sukses agar kirim ulang tidak perlu dilakukan bila data tetap
    if (window._hashTertunda) {
      window._lastCloudHash = window._hashTertunda;
      JurnalDB.set('cloud_hash_terakhir', window._hashTertunda).catch(() => {});
      window._hashTertunda = null;
    }
    updateSyncDot('online');
    lastSyncErrorMsg = '';
    const now = new Date();
    lastSyncTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    // v2.5: snapshot versi otomatis (tiap ±6 jam ada perubahan) & backup harian
    if (typeof mungkinSimpanVersi === 'function') mungkinSimpanVersi();
    if (typeof jalankanBackupOtomatis === 'function') jalankanBackupOtomatis();
  } catch (e) {
    lastSyncErrorMsg = e && e.message ? e.message : 'Koneksi terputus / Worker tidak merespons';
    updateSyncDot('error');
  }
}

async function tarikDataCloudBySyncId(syncId) {
  if (!isCloudConfigured()) {
    throw new Error('URL Worker Cloudflare belum diisi di js/config.js.');
  }
  try {
    return await cloudGetRow(syncId);
  } catch (e) {
    throw new Error(e && e.message ? e.message : 'Koneksi terputus / Worker tidak merespons.');
  }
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
      // v2.9.5: pastikan struktur semester terbentuk pada data yang ditarik dari Cloud
      if (window.V295Semester) window.V295Semester.migrasi(state);
      await hydrateLocalMediaFromState(state);
      await JurnalDB.set('app_state_v21', state);
      // Hash dasar diperbarui agar Sinkronisasi Pintar tidak mengirim ulang data yang baru ditarik
      if (typeof hitungHashState === 'function') {
        window._lastCloudHash = hitungHashState(state);
        JurnalDB.set('cloud_hash_terakhir', window._lastCloudHash).catch(() => {});
      }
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
  // v2.9.5: pastikan struktur semester (metaSemester/arsipSemester/carryOverSemester) ikut dalam backup
  if (window.V295Semester) window.V295Semester.migrasi(state);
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
      // v2.9.5: migrasi semester pada data hasil impor backup
      if (window.V295Semester) window.V295Semester.migrasi(state);
      if (importedMedia) {
        localMedia = { ...localMedia, ...importedMedia };
        if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
        await JurnalDB.set('app_media_v21', localMedia);
      }
      await hydrateLocalMediaFromState(state);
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
