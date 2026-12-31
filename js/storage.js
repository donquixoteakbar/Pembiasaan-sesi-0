// ==========================================
// PENYIMPANAN LOKAL TAHAN BANTING (INDEXEDDB + FALLBACK LOCALSTORAGE)
// ==========================================
const JurnalDB = {
  db: null,
  _openPromise: null,
  async open() {
    if (this.db) return this.db;
    if (this._openPromise) return this._openPromise;
    this._openPromise = new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (!val) this._openPromise = null;
        resolve(val);
      };
      const timer = setTimeout(() => {
        console.warn('[JurnalDB] open timeout — beralih ke localStorage');
        done(null);
      }, 2500);
      try {
        if (!window.indexedDB) { done(null); return; }
        const req = indexedDB.open('JurnalHafalanProDB_v21', 1);
        req.onupgradeneeded = (e) => {
          const d = e.target.result;
          if (!d.objectStoreNames.contains('store')) d.createObjectStore('store');
        };
        req.onsuccess = (e) => {
          this.db = e.target.result;
          this.db.onversionchange = () => {
            try { this.db.close(); } catch (_) {}
            this.db = null;
            this._openPromise = null;
          };
          done(this.db);
        };
        req.onerror = () => done(null);
        req.onblocked = () => {
          console.warn('[JurnalDB] open blocked — beralih ke localStorage');
          done(null);
        };
      } catch (e) {
        done(null);
      }
    });
    return this._openPromise;
  },
  async get(key) {
    const d = await this.open();
    if (d) {
      return new Promise((resolve) => {
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(val);
        };
        const timer = setTimeout(() => done(this._getLS(key)), 2500);
        try {
          const tx = d.transaction('store', 'readonly');
          tx.onabort = () => done(this._getLS(key));
          tx.onerror = () => done(this._getLS(key));
          const req = tx.objectStore('store').get(key);
          req.onsuccess = () => done(req.result !== undefined ? req.result : null);
          req.onerror = () => done(this._getLS(key));
        } catch (e) {
          done(this._getLS(key));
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
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(ok);
        };
        const timer = setTimeout(() => done(false), 3000);
        try {
          const tx = d.transaction('store', 'readwrite');
          tx.objectStore('store').put(val, key);
          tx.oncomplete = () => done(true);
          tx.onerror = () => done(false);
          tx.onabort = () => done(false);
        } catch (e) {
          done(false);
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

let _avatarPreloadPromise = null;
async function preloadDefaultAvatarsToIDB(forceRefresh = false) {
  if (_avatarPreloadPromise && !forceRefresh) return _avatarPreloadPromise;
  const run = async () => {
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
          let done = false;
          const finish = (val) => {
            if (done) return;
            done = true;
            clearTimeout(t);
            resolve(val);
          };
          const t = setTimeout(() => finish(''), 4000);
          const img = new Image();
          img.onload = () => {
            try {
              const size = 320;
              const c = document.createElement('canvas');
              c.width = size;
              c.height = size;
              const ctx = c.getContext('2d');
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, size, size);
              ctx.drawImage(img, 0, 0, size, size);
              finish(c.toDataURL('image/jpeg', 0.85));
            } catch (e) {
              finish('');
            }
          };
          img.onerror = () => finish('');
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
  };
  _avatarPreloadPromise = run().finally(() => { _avatarPreloadPromise = null; });
  return _avatarPreloadPromise;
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

async function hydrateLocalMediaFromState(targetState = state, options = {}) {
  if (!options || !options.skipPreload) {
    await preloadDefaultAvatarsToIDB(false);
  }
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
    const kode = String(targetState.kodeLembaga || '').trim().toUpperCase();
    const meta = (options && options.skipNetwork)
      ? await JurnalDB.get('lembaga_meta_' + kode)
      : await muatMetadataLembaga(kode, false);
    if (meta) {
      lembagaMetaCache = meta;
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
//
// v2.9.11 PERBAIKAN "KIRIM KE CLOUD MACET":
//   1. AbortController + timeout 22 detik pada SEMUA fetch → toast/loading tidak
//      pernah menggantung selamanya; error timeout selalu tampil.
//   2. Payload state besar > ~900 KB dikompresi gzip (CompressionStream):
//      LEVEL-1 = field arsipSemester (~677 KB) dipindah ke arsipSemesterGz sehingga
//      state tetap JSON polos (100% kompatibel dgn semua klien); LEVEL-2 (ekstrem)
//      = seluruh state dibungkus {__gz} TAPI identitas (syncId/kodeLembaga/kelas/guru/
//      sekolah/pin/allowPeerView/media) dipertahankan agar protokol Worker sama tetap valid.
//      Data lokal TIDAK pernah dihapus; dekompresi otomatis saat load.
//   3. Media (foto/TTD/logo) hanya di-re-encode saat benar-benar berubah
//      (penanda mediaSyncKotor + flag media_synced_once_*) — sinkronisasi teks
//      biasa tidak memproses ulang media.
//   4. Semua error HTTP (413/429/500/503, kuota Worker 1027) diterjemahkan
//      menjadi pesan Indonesia yang jelas.
// ==========================================
const CLOUD_FETCH_TIMEOUT_MS = 22000;
var mediaSyncKotor = true; // true = media perlu di-re-encode ke customMediaSync pada sinkron berikutnya
const ARSIP_GZ_FIELD = 'arsipSemesterGz';

function _b64KeBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function _bytesKeB64(bytes) {
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

// Gzip teks → base64 (dipakai untuk payload state besar)
async function kompresTeksGzip(teks) {
  if (typeof CompressionStream === 'undefined') throw new Error('no-cs');
  const cs = new CompressionStream('gzip');
  const buf = await new Response(new Blob([teks]).stream().pipeThrough(cs)).arrayBuffer();
  return _bytesKeB64(new Uint8Array(buf));
}

// base64 gzip → teks asli
async function dekompresTeksGzip(b64) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser ini belum mendukung dekompresi — perbarui Chrome/WebView aplikasi.');
  }
  const ds = new DecompressionStream('gzip');
  const buf = await new Response(new Blob([_b64KeBytes(b64)]).stream().pipeThrough(ds)).arrayBuffer();
  return new TextDecoder().decode(buf);
}

// LEVEL-1: siapkan state untuk dikirim. Bila JSON state > ~900 KB (mendekati batas
// baris D1/Worker), HANYA field arsipSemester (biasanya ~677 KB) yang dikompresi
// gzip → dipindah ke field arsipSemesterGz, sementara state.arsipSemester dikosongkan
// menjadi []. State yang terkirim tetap JSON polos berisi semua identitas, sehingga
// kode lama (wali/lihat/dasbor) tetap membaca history & capaian normal; kode baru
// membuka arsip otomatis lewat bacaStateDariServer().
async function siapkanStateUntukKirim(stateObj) {
  try {
    const teks = JSON.stringify(stateObj);
    if (!teks || teks.length <= 900000 || typeof CompressionStream === 'undefined') return stateObj;
    const arsip = stateObj.arsipSemester;
    if (!Array.isArray(arsip) || arsip.length === 0) return stateObj;
    const teksArsip = JSON.stringify(arsip);
    if (teksArsip.length < 100000) return stateObj; // arsip kecil: tidak perlu
    const b64 = await kompresTeksGzip(teksArsip);
    if (!b64 || b64.length >= teksArsip.length) return stateObj;
    const keluar = Object.assign({}, stateObj);
    keluar.arsipSemester = [];
    keluar[ARSIP_GZ_FIELD] = { __gz: 1, alg: 'gzip', data: b64 };
    console.info('[Cloud] arsipSemester (' + Math.round(teksArsip.length / 1024) + ' KB) dikompresi gzip → ' + Math.round(b64.length / 1024) + ' KB di field ' + ARSIP_GZ_FIELD + ' (data lokal tetap utuh).');
    return keluar;
  } catch (e) {
    return stateObj; // gagal kompresi → kirim polos seperti sebelumnya
  }
}

// LEVEL-2 (kasus ekstrem): bungkus SELURUH state menjadi {__gz:1,...},
// tetapi pertahankan field identitas yang dibaca Worker (syncId, kodeLembaga,
// kelas, guru, sekolah, pin, allowPeerView, media) supaya protokol Worker yang
// sama tetap berjalan tanpa perlu di-deploy ulang.
async function bungkusStatePenuhGzip(stateObj) {
  try {
    const teks = JSON.stringify(stateObj);
    if (typeof CompressionStream === 'undefined') return stateObj;
    const b64 = await kompresTeksGzip(teks);
    if (!b64 || b64.length >= teks.length) return stateObj;
    const bungkus = {
      __gz: 1,
      alg: 'gzip',
      data: b64,
      // identitas yang dibaca Worker saat action save:
      syncId: stateObj.syncId || '',
      kodeLembaga: stateObj.kodeLembaga || '',
      kelas: stateObj.kelas || '',
      guru: stateObj.guru || '',
      sekolah: stateObj.sekolah || '',
      pin: stateObj.pin || '',
      allowPeerView: stateObj.allowPeerView,
      media: stateObj.media || undefined
    };
    console.info('[Cloud] State utuh (' + Math.round(teks.length / 1024) + ' KB) dikompresi gzip → ' + Math.round(b64.length / 1024) + ' KB (field identitas dipertahankan untuk Worker).');
    return bungkus;
  } catch (e) {
    return stateObj;
  }
}

// Baca state dari server: buka kembali arsipSemesterGz (field terkompresi) dan,
// sebagai pengaman ekstra, wrapper state utuh {__gz:1,...} bila ada.
async function bacaStateDariServer(stateObj) {
  let out = stateObj;
  if (out && out.__gz === 1 && typeof out.data === 'string') {
    out = JSON.parse(await dekompresTeksGzip(out.data));
  }
  if (out && out[ARSIP_GZ_FIELD] && out[ARSIP_GZ_FIELD].__gz === 1 && typeof out[ARSIP_GZ_FIELD].data === 'string') {
    const arsip = JSON.parse(await dekompresTeksGzip(out[ARSIP_GZ_FIELD].data));
    const kembali = Object.assign({}, out);
    if (Array.isArray(arsip) && arsip.length) kembali.arsipSemester = arsip;
    delete kembali[ARSIP_GZ_FIELD];
    return kembali;
  }
  return out;
}

async function cloudWorkerCall(bodyObj) {
  // Kompresi otomatis payload state besar (save / backup / versi) sebelum dikirim
  const body = Object.assign({}, bodyObj);
  if (body.state && typeof body.state === 'object') {
    body.state = await siapkanStateUntukKirim(body.state);
    // Level-2: bila SETELAH kompresi arsip payload masih melewati ~950 KB,
    // bungkus seluruh state (identitas dipertahankan agar Worker tetap valid).
    try {
      if (JSON.stringify(body.state).length > 950000) {
        body.state = await bungkusStatePenuhGzip(body.state);
      }
    } catch (e) { /* lanjut kirim apa adanya */ }
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CLOUD_FETCH_TIMEOUT_MS);
  let res, data = null;
  try {
    res = await fetch(getCloudBaseUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
    try { data = await res.json(); } catch (e) { data = null; }
  } catch (err) {
    clearTimeout(timer);
    if (err && (err.name === 'AbortError' || err instanceof DOMException && err.name === 'AbortError')) {
      throw new Error('Koneksi lambat: server Cloud tidak merespons dalam ' + Math.round(CLOUD_FETCH_TIMEOUT_MS / 1000) + ' detik (timeout). Coba lagi atau periksa internet.');
    }
    throw new Error('Tidak dapat terhubung ke server Cloud. Periksa koneksi internet Anda.');
  }
  clearTimeout(timer);
  return { res, data };
}

// Pesan error HTTP yang ramah & informatif (termasuk payload/kuota)
function pesanErrorWorker(res, data, aksi) {
  const aksiTxt = aksi || 'memproses data';
  if (data && data.error) return data.error;
  const st = res ? res.status : 0;
  if (st === 413) return 'Data terlalu besar untuk server (HTTP 413 Payload Too Large). Perkecil ukuran foto/logo lalu coba lagi.';
  if (st === 401 || st === 403) return 'Akses ditolak server (HTTP ' + st + ') — periksa Kode Lembaga / PIN.';
  if (st === 429) return 'Server Cloud sedang mencapai batas (HTTP 429). Kemungkinan kuota harian Worker habis — coba beberapa menit lagi.';
  if (st >= 500) return 'Kesalahan server Cloud (HTTP ' + st + ') saat ' + aksiTxt + '. Kemungkinan ukuran data melebihi batas D1 atau kuota Worker (error 1027).';
  if (st === 0) return 'Tidak ada respons dari server Cloud. Periksa koneksi internet.';
  return 'Gagal ' + aksiTxt + ' (HTTP ' + st + ').';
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
    throw new Error(pesanErrorWorker(res, data, 'mengirim data ke server'));
  }
  return data;
}

// Setara GET /get?sync_id=... → {sync_id, payload, updated_at} atau null jika belum ada
// v2.9.11: payload besar terkompresi dibuka otomatis di sini.
async function cloudGetRow(syncId) {
  const clean = String(syncId || '').trim().toUpperCase();
  if (!clean) return null;
  const { res, data } = await cloudWorkerCall({ action: 'load', syncId: clean });
  if (!res.ok || !data || data.ok === false) return null;
  let payload = null;
  try {
    payload = await bacaStateDariServer(data.state || null);
  } catch (e) {
    throw new Error('Gagal membuka data terkompresi dari Cloud: ' + ((e && e.message) || 'format tidak dikenal'));
  }
  return {
    sync_id: data.syncId || clean,
    payload: payload,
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
  const classes = [];
  for (const c of (Array.isArray(data.classes) ? data.classes : [])) {
    if (!c || !adalahBarisJurnal(c.syncId, c.state)) continue;
    let st = {};
    try {
      st = (await bacaStateDariServer(c.state)) || {};
    } catch (err) {
      console.warn('[Cloud] Lewati kelas ' + (c.kelas || c.syncId || '?') + ': ' + ((err && err.message) || err));
      continue;
    }
    st.syncId = c.syncId || st.syncId || '';
    if (!st.kelas) st.kelas = c.kelas || '';
    if (!st.guru) st.guru = c.guru || '';
    if (!st.updatedAt && c.updatedAt) st.updatedAt = c.updatedAt;
    classes.push(st);
  }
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
  mediaSyncKotor = true; // v2.9.11: tandai media berubah agar di-re-encode saat sinkron berikutnya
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
// Simpan penanda per jurnal. Isi jurnal tetap di app_state_v21.
let revisiLokal = 0;
let sedangMenarik = false;
let kirimLagi = false;
let jedaUlang = 3000;
const tertunda = new Set();
function tandaiAntrean(id, aktif) {
  if (!id) return;
  if (aktif) tertunda.add(id);
  else tertunda.delete(id);
  try {
    if (aktif) localStorage.setItem('jh_pending_' + id, '1');
    else localStorage.removeItem('jh_pending_' + id);
  } catch (_) { /* Tetap gunakan antrean memori */ }
}

function belumTerkirim(id) {
  if (tertunda.has(id)) return true;
  try { return localStorage.getItem('jh_pending_' + id) === '1'; }
  catch (_) { return false; }
}

function jadwalkanKirim(id, delay = 1100) {
  if (!id || id !== state.syncId || isPeerReadOnlyMode) return;
  clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => {
    if (id === state.syncId && belumTerkirim(id)) kirimKeOnlineOtomatis(false);
  }, delay);
}

window.addEventListener('online', () => {
  if (belumTerkirim(state.syncId)) jadwalkanKirim(state.syncId, 0);
});

function ringkasVersi(data) {
  const tanggal = data.updatedAt ? new Date(data.updatedAt).toLocaleString('id-ID') : 'tanpa waktu';
  return tanggal + ' • ' + (data.students || []).length + ' murid • ' +
    Object.keys(data.history || {}).length + ' hari tercatat';
}

async function cadangkanLokal() {
  if (!state.setupDone && !state.students?.length) return;
  const key = 'sebelum_ganti_' + (state.syncId || 'lokal');
  const bundle = JSON.parse(JSON.stringify({
    version: APP_VERSION, exportedAt: new Date().toISOString(), state, media: localMedia
  }));
  if (!await JurnalDB.set(key, bundle) ||
      (await JurnalDB.get(key))?.exportedAt !== bundle.exportedAt) {
    throw new Error('Cadangan gagal disimpan. Kosongkan ruang perangkat lalu coba lagi.');
  }
}

async function unduhSebelumGanti(cloud = false) {
  if (isPeerReadOnlyMode) return;
  const bundle = await JurnalDB.get((cloud ? 'konflik_cloud_' : 'sebelum_ganti_') + (state.syncId || 'lokal'));
  if (!bundle) return showToast('Belum ada cadangan sebelum penggantian jurnal ini.');
  unduhManualBlob(new Blob([JSON.stringify(bundle)], { type: 'application/json' }),
    'Sebelum_perubahan_' + getTodayYMD() + '.json', 'Pulihkan melalui Impor JSON.');
}

async function saveState(skipCloud = false) {
  if (isPeerReadOnlyMode) return;
  const id = state.syncId;
  revisiLokal++;
  if (!skipCloud && id) {
    jedaUlang = 3000;
    tandaiAntrean(id, true);
    updateSyncDot('pending');
  }
  state.updatedAt = Date.now();
  state.deviceId = DEVICE_ID;
  // v2.9.11: media hanya diproses ulang saat berubah — menghindari re-encode
  // foto di setiap simpanan teks & menjaga customMediaSync stabil (hash stabil).
  if (mediaSyncKotor || !state.customMediaSync) {
    await syncMediaToStatePayload();
  }
  const stored = await JurnalDB.set('app_state_v21', state);
  if (!skipCloud) jadwalkanKirim(id);
  return stored;
}

// v2.9.11: kirim data ke Cloud dengan umpan balik toast lengkap.
// Tanpa argumen (tombol "Kirim ke Cloud", pulihkan versi) → mode manual: tampil
// toast ⏳ mengirim → ✅/❌ hasil. saveState() selalu memanggil dengan false (auto,
// hanya dot status, tanpa toast spam).
async function kirimKeOnlineOtomatis(manual = true) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    if (manual) showToast('👁️ Mode Pantau (Read-Only): sinkronisasi dinonaktifkan.', 'error');
    return;
  }
  if (!state.syncId) {
    if (manual) showToast('Kode Jurnal belum ada — lengkapi dulu identitas kelas.', 'error');
    return;
  }
  if (!isCloudConfigured()) {
    lastSyncErrorMsg = 'URL Worker Cloudflare belum diisi di js/config.js (Mode Offline Aktif)';
    updateSyncDot('error');
    if (manual) showToast('⚠️ ' + lastSyncErrorMsg, 'error');
    return;
  }
  const id = state.syncId;
  const revisi = revisiLokal;
  if (window._cloudSyncBerjalan || sedangMenarik) {
    kirimLagi = true;
    tandaiAntrean(id, true);
    if (manual) showToast('Pengiriman masuk antrean.');
    return;
  }
  clearTimeout(syncDebounceTimer);
  tandaiAntrean(id, true);
  let sukses = false;
  let hashKini;
  window._cloudSyncBerjalan = true;
  updateSyncDot('syncing');
  if (manual) showToast('⏳ Mengirim data ke cloud...', 'normal');

  try {
    // --- Media Pintar (mediaSyncedOnce) ---
    // Media (foto/TTD/logo) hanya di-re-encode bila: media baru berubah (mediaSyncKotor),
    // salinan customMediaSync belum ada, atau media belum pernah terkirim ke Cloud.
    // Sinkronisasi teks biasa TIDAK memproses ulang media → payload stabil & hemat kuota.
    let mediaSyncedOnce = null;
    try { mediaSyncedOnce = await JurnalDB.get('media_synced_once_' + state.syncId); } catch (e) { mediaSyncedOnce = null; }
    if (mediaSyncKotor || !state.customMediaSync || !mediaSyncedOnce) {
      await syncMediaToStatePayload();
    }

    // --- Sinkronisasi Pintar (v2.5) ---
    // Hitung hash isi data (mengabaikan updatedAt/deviceId). Bila hash sama dengan
    // kiriman terakhir yang sukses, data tidak perlu dikirim ulang ke server.
    if (typeof hitungHashState === 'function') {
      if (window._lastCloudHash === undefined) {
        try { window._lastCloudHash = (await JurnalDB.get('cloud_hash_terakhir')) || null; } catch (e) { window._lastCloudHash = null; }
      }
      hashKini = hitungHashState(state);
      if (id !== state.syncId || revisi !== revisiLokal) return;
      if (hashKini && hashKini === window._lastCloudHash) {
        sukses = true;
        mediaSyncKotor = false;
        updateSyncDot('online');
        const now0 = new Date();
        lastSyncTimeStr = `${String(now0.getHours()).padStart(2, '0')}:${String(now0.getMinutes()).padStart(2, '0')}`;
        if (manual) showToast('✅ Data sudah sinkron dengan Cloud (tidak ada perubahan baru).', 'online');
        // Backup harian tetap dicek walau data tidak berubah
        if (typeof jalankanBackupOtomatis === 'function') jalankanBackupOtomatis();
        return;
      }

    }

    const serial = JSON.stringify(state);
    const payload = JSON.parse(serial);
    const ukuranKB = Math.max(1, Math.round(serial.length / 1024));
    const dasar = await JurnalDB.get('cloud_revisi_' + id);
    if (dasar != null || mediaSyncedOnce) {
      const row = await cloudGetRow(id);
      const remote = row?.payload;
      if (!remote) throw new Error('Versi Cloud belum dapat diperiksa.');
      if (id !== state.syncId || revisi !== revisiLokal) return;
      if ((remote.updatedAt || 0) !== dasar && remote.deviceId !== DEVICE_ID) {
        lastSyncErrorMsg = 'Cloud berubah di perangkat lain. Unduh backup dulu. Tarik untuk memakai Cloud atau Kirim untuk memilih data HP.';
        if (!manual || !confirm(lastSyncErrorMsg + '\nLokal: ' + ringkasVersi(payload) +
            '\nCloud: ' + ringkasVersi(remote) + '\nTimpa Cloud dengan versi lokal?')) {
          updateSyncDot('error');
          return;
        }
        if (!await JurnalDB.set('konflik_cloud_' + id, remote)) throw new Error('Cadangan Cloud gagal.');
      }
    }
    if (id !== state.syncId || revisi !== revisiLokal || isPeerReadOnlyMode) return;
    await cloudUpsertRow({
      sync_id: id, kode_lembaga: (payload.kodeLembaga || '').toUpperCase(),
      allow_peer: !!payload.allowPeerView, payload, updated_at: new Date().toISOString()
    });
    await JurnalDB.set('cloud_revisi_' + id, payload.updatedAt || 0);
    if (id !== state.syncId) return;
    window._lastCloudHash = hashKini;
    await JurnalDB.set('cloud_hash_terakhir', hashKini);
    if (revisi !== revisiLokal) return;
    sukses = true;
    mediaSyncKotor = false;
    JurnalDB.set('media_synced_once_' + state.syncId, true).catch(() => {});
    updateSyncDot('online');
    lastSyncErrorMsg = '';
    const now = new Date();
    lastSyncTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const info = 'Terkirim ke Cloud pukul ' + lastSyncTimeStr;
    const dot = typeof document !== 'undefined' && document.getElementById('syncDot');
    if (dot) dot.title = info;
    const waktu = typeof document !== 'undefined' && document.getElementById('jSyncTime');
    if (waktu) waktu.textContent = lastSyncTimeStr;
    if (manual) showToast(info + ' (≈' + ukuranKB + ' KB).', 'online');
    // v2.5: snapshot versi otomatis (tiap ±6 jam ada perubahan) & backup harian
    if (typeof mungkinSimpanVersi === 'function') mungkinSimpanVersi();
    if (typeof jalankanBackupOtomatis === 'function') jalankanBackupOtomatis();
  } catch (e) {
    lastSyncErrorMsg = e && e.message ? e.message : 'Koneksi terputus / Worker tidak merespons';
    updateSyncDot('error');
    if (id === state.syncId && jedaUlang <= 60000) {
      jadwalkanKirim(id, jedaUlang);
      jedaUlang *= 2;
    }
    if (manual) showToast('❌ Gagal kirim ke Cloud: ' + lastSyncErrorMsg, 'error');
  } finally {
    window._cloudSyncBerjalan = false;
    const ulang = kirimLagi || revisi !== revisiLokal;
    kirimLagi = false;
    if (id === state.syncId && sukses && !ulang) {
      tandaiAntrean(id, false);
      jedaUlang = 3000;
    } else if (ulang && belumTerkirim(state.syncId)) {
      updateSyncDot('pending');
      jadwalkanKirim(state.syncId, 100);
    }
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
  if (isPeerReadOnlyMode || sedangMenarik || window._cloudSyncBerjalan) {
    if (!silent) showToast('Tunggu sinkronisasi selesai atau keluar dari mode pantau.');
    return;
  }
  const id = state.syncId;
  const revisi = revisiLokal;
  if (silent && belumTerkirim(id)) return jadwalkanKirim(id, 0);
  sedangMenarik = true;
  if (!silent) showLoading('Menarik data terbaru dari Cloud...');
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
    if (id !== state.syncId || revisi !== revisiLokal || isPeerReadOnlyMode) return;
    if (!Array.isArray(remoteState.students) || (remoteState.syncId &&
        remoteState.syncId.toUpperCase() !== id.toUpperCase())) throw new Error('Data Cloud tidak cocok.');
    const baru = (remoteState.updatedAt || 0) > (state.updatedAt || 0);
    if (baru || !silent) {
      if (!silent && !confirm('Lokal: ' + ringkasVersi(state) + '\nCloud: ' + ringkasVersi(remoteState) +
          (baru ? '' : '\nPeringatan: Cloud tidak lebih baru.') +
          '\nGanti data lokal? Cadangan otomatis akan disimpan.')) {
        updateSyncDot(belumTerkirim(id) ? 'pending' : '');
        return;
      }
      await cadangkanLokal();
      if (id !== state.syncId || revisi !== revisiLokal || isPeerReadOnlyMode) return;
      clearTimeout(syncDebounceTimer);
      state = { ...state, ...remoteState, syncId: id, setupDone: true };
      // v2.9.5: pastikan struktur semester terbentuk pada data yang ditarik dari Cloud
      if (window.V295Semester) window.V295Semester.migrasi(state);
      await hydrateLocalMediaFromState(state);
      if (!await JurnalDB.set('app_state_v21', state)) throw new Error('Penyimpanan lokal gagal.');
      await JurnalDB.set('cloud_revisi_' + id, remoteState.updatedAt || 0);
      if (id !== state.syncId || revisi !== revisiLokal) return;
      tandaiAntrean(id, false);
      // Hash dasar diperbarui agar Sinkronisasi Pintar tidak mengirim ulang data yang baru ditarik
      if (typeof hitungHashState === 'function') {
        window._lastCloudHash = hitungHashState(state);
        JurnalDB.set('cloud_hash_terakhir', window._lastCloudHash).catch(() => {});
      }
      terapkanTemaDanUkuran();
      perbaruiHeaderUI();
      renderTabel();
      if (!silent) showToast('✅ Data terbaru dari Cloudflare D1 berhasil dimuat!', 'online');
    } else if (remoteState.updatedAt === state.updatedAt) {
      await JurnalDB.set('cloud_revisi_' + id, remoteState.updatedAt || 0);
    } else {
      const dasar = await JurnalDB.get('cloud_revisi_' + id);
      if (dasar !== remoteState.updatedAt || (await JurnalDB.get('cloud_hash_terakhir')) !== hitungHashState(state)) {
        lastSyncErrorMsg = 'Data lokal lebih baru. Periksa pengaturan Cloud.';
        updateSyncDot('error');
        return;
      }
    }
    lastSyncErrorMsg = '';
    updateSyncDot('online');
  } catch (e) {
    lastSyncErrorMsg = e && e.message ? e.message : 'Offline';
    updateSyncDot('error');
    if (!silent) showToast('Gagal menarik data: ' + lastSyncErrorMsg, 'error');
  } finally {
    sedangMenarik = false;
    if (kirimLagi) {
      kirimLagi = false;
      jadwalkanKirim(state.syncId);
    }
    if (!silent) hideLoading();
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

function _escRestore(s) {
  if (typeof escapeHTML === 'function') return escapeHTML(s);
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function _formatUkuranFile(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + ' MB';
  if (n >= 1024) return (n / 1024).toFixed(1) + ' KB';
  return n + ' B';
}

// Parser kunci mark `${studentId}_${surahId}_${rangeIdx}` yang aman untuk surahId
// bergaris bawah (mis. "12_s_1790554502562_8" -> surahId "s_1790554502562", rangeIdx 8).
// Memakai daftar ID murid bila tersedia agar studentId bergaris bawah pun tetap akurat.
function parseMarkKeyRestore(key, sortedStudentIds) {
  const s = String(key || '');
  const last = s.lastIndexOf('_');
  if (last <= 0) return null;
  const rangeStr = s.slice(last + 1);
  if (!/^\d+$/.test(rangeStr)) return null;
  const beforeRange = s.slice(0, last);
  const rangeIdx = Number(rangeStr);

  if (Array.isArray(sortedStudentIds) && sortedStudentIds.length > 0) {
    for (let i = 0; i < sortedStudentIds.length; i++) {
      const sid = sortedStudentIds[i];
      if (!sid) continue;
      if (beforeRange.startsWith(sid + '_')) {
        const surahId = beforeRange.slice(sid.length + 1);
        if (surahId) return { studentId: sid, surahId, rangeIdx };
      }
    }
  }

  const first = beforeRange.indexOf('_');
  if (first <= 0 || first >= beforeRange.length - 1) return null;
  return {
    studentId: beforeRange.slice(0, first),
    surahId: beforeRange.slice(first + 1),
    rangeIdx
  };
}

function _buatSegmenDefault(jumlah) {
  const arr = [];
  for (let i = 0; i < jumlah; i++) arr.push('Seg ' + (i + 1));
  return arr;
}

// Baca file besar secara aman memakai file.text() dengan fallback FileReader
function bacaTeksFileAman(file) {
  if (file && typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => resolve(typeof ev.target.result === 'string' ? ev.target.result : '');
    reader.onerror = () => reject(new Error('File tidak dapat dibaca oleh perangkat.'));
    reader.readAsText(file);
  });
}

// Pindai seluruh nilai murid (state.history + arsipSemester[*].history + carryOverSemester)
// tanpa pernah membuang mark. Bila ditemukan surahId yang tidak ada di surahs, buat ulang
// otomatis dengan jumlah segmen sesuai indeks maksimum yang ditemukan.
function analisisDanPulihkanBackupJSON(importedState) {
  if (!importedState || typeof importedState !== 'object') {
    throw new Error('Isi data cadangan tidak valid.');
  }

  const students = Array.isArray(importedState.students) ? importedState.students : [];
  const sortedStudentIds = students
    .map(st => String((st && st.id != null) ? st.id : ''))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  // Pastikan struktur dasar utuh tanpa menimpa data yang sudah ada
  if (!Array.isArray(importedState.surahs)) importedState.surahs = [];
  if (!importedState.history || typeof importedState.history !== 'object') importedState.history = {};
  if (!Array.isArray(importedState.arsipSemester)) importedState.arsipSemester = [];

  // Migrasi ringan arsip v2.5 (state.archives) bila ada, tanpa menghapus arsipSemester yang ada
  if (Array.isArray(importedState.archives) && importedState.archives.length > 0) {
    const existingLegacy = new Set(
      importedState.arsipSemester.map(a => a && a.legacyId).filter(Boolean)
    );
    importedState.archives.forEach(a => {
      if (!a || !a.id || existingLegacy.has(a.id)) return;
      importedState.arsipSemester.push({
        id: 'v95_' + a.id,
        legacyId: a.id,
        label: a.title || 'Arsip Semester',
        tahunAjaran: '-',
        semester: null,
        surahs: Array.isArray(a.surahs) ? JSON.parse(JSON.stringify(a.surahs)) : [],
        history: (a.history && typeof a.history === 'object') ? JSON.parse(JSON.stringify(a.history)) : {},
        students: Array.isArray(a.students) ? JSON.parse(JSON.stringify(a.students)) : [],
        tanggalTutup: a.archivedAt || '',
        dariMigrasiLama: true
      });
    });
  }

  const activeSurahMap = new Map();
  importedState.surahs.forEach(s => {
    if (s && s.id != null) activeSurahMap.set(String(s.id), s);
  });

  const archiveSurahMaps = importedState.arsipSemester.map(arc => {
    const m = new Map();
    if (arc && Array.isArray(arc.surahs)) {
      arc.surahs.forEach(s => {
        if (s && s.id != null) m.set(String(s.id), s);
      });
    }
    return m;
  });

  const statsMap = new Map();
  function ensureStat(sid) {
    const id = String(sid);
    if (!statsMap.has(id)) {
      statsMap.set(id, {
        surahId: id,
        maxIdx: -1,
        studentIds: new Set(),
        markCount: 0,
        inActiveHistory: false,
        archiveIndices: new Set(),
        inCarryOver: false,
        recoveredInActive: false,
        recoveredInArchive: [],
        paddedInActive: false,
        paddedInArchive: []
      });
    }
    return statsMap.get(id);
  }

  function scanMarksObject(marksObj, sourceKind, arcIdx) {
    if (!marksObj || typeof marksObj !== 'object') return;
    const keys = Object.keys(marksObj);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const val = marksObj[k];
      if (val === '' || val === null || val === undefined) continue;
      const parsed = parseMarkKeyRestore(k, sortedStudentIds);
      if (!parsed || !parsed.surahId) continue;
      const st = ensureStat(parsed.surahId);
      if (parsed.rangeIdx > st.maxIdx) st.maxIdx = parsed.rangeIdx;
      if (parsed.studentId) st.studentIds.add(parsed.studentId);
      st.markCount++;
      if (sourceKind === 'active') st.inActiveHistory = true;
      else if (sourceKind === 'archive') st.archiveIndices.add(arcIdx);
      else if (sourceKind === 'carry') st.inCarryOver = true;
    }
  }

  // 1. Scan state.history[*].marks
  const activeDates = Object.keys(importedState.history);
  for (let i = 0; i < activeDates.length; i++) {
    const dayRec = importedState.history[activeDates[i]];
    if (dayRec && dayRec.marks) scanMarksObject(dayRec.marks, 'active', -1);
  }

  // 2. Scan arsipSemester[*].history[*].marks
  let archiveDatesCount = 0;
  for (let ai = 0; ai < importedState.arsipSemester.length; ai++) {
    const arc = importedState.arsipSemester[ai];
    if (!arc || typeof arc !== 'object') continue;
    if (!Array.isArray(arc.surahs)) arc.surahs = [];
    if (!arc.history || typeof arc.history !== 'object') arc.history = {};
    const dKeys = Object.keys(arc.history);
    archiveDatesCount += dKeys.length;
    for (let di = 0; di < dKeys.length; di++) {
      const rec = arc.history[dKeys[di]];
      if (rec && rec.marks) scanMarksObject(rec.marks, 'archive', ai);
    }
  }

  // 3. Scan carryOverSemester.marksByDate[*] bila ada
  if (importedState.carryOverSemester && importedState.carryOverSemester.marksByDate) {
    const coDates = Object.keys(importedState.carryOverSemester.marksByDate);
    for (let ci = 0; ci < coDates.length; ci++) {
      scanMarksObject(importedState.carryOverSemester.marksByDate[coDates[ci]], 'carry', -1);
    }
  }

  // 4. Pulihkan otomatis setiap surahId yang belum ada / perlu perluasan segmen
  const recoveredIds = [];
  const surahReport = [];

  // Pastikan surah yang terdefinisi namun belum punya nilai tetap ikut tercatat di laporan
  activeSurahMap.forEach((_, sid) => ensureStat(sid));
  archiveSurahMaps.forEach(m => m.forEach((_, sid) => ensureStat(sid)));

  statsMap.forEach((stat, sid) => {
    const neededSegs = stat.maxIdx >= 0 ? stat.maxIdx + 1 : 0;
    const inActiveSurahs = activeSurahMap.has(sid);
    const inAnyArchiveSurahs = [];
    archiveSurahMaps.forEach((m, ai) => {
      if (m.has(sid)) inAnyArchiveSurahs.push(ai);
    });

    // Kasus A: ada nilai di state.history tapi suratnya hilang dari state.surahs -> pulihkan ke state.surahs
    if (stat.inActiveHistory && !inActiveSurahs) {
      const segs = _buatSegmenDefault(Math.max(1, neededSegs));
      const newSurah = {
        id: sid,
        name: `Surat Pulihan (${sid})`,
        ranges: segs,
        pulihan: true
      };
      importedState.surahs.push(newSurah);
      activeSurahMap.set(sid, newSurah);
      stat.recoveredInActive = true;
    } else if (inActiveSurahs && neededSegs > 0) {
      const existing = activeSurahMap.get(sid);
      if (!Array.isArray(existing.ranges)) existing.ranges = [];
      if (existing.ranges.length < neededSegs) {
        for (let k = existing.ranges.length; k < neededSegs; k++) {
          existing.ranges.push('Seg ' + (k + 1));
        }
        stat.paddedInActive = true;
      }
    }

    // Kasus B: ada nilai di arsipSemester[ai].history tapi suratnya hilang dari arsipSemester[ai].surahs
    stat.archiveIndices.forEach(ai => {
      const arc = importedState.arsipSemester[ai];
      const arcMap = archiveSurahMaps[ai];
      if (!arc || !arcMap) return;
      if (!arcMap.has(sid)) {
        const segs = _buatSegmenDefault(Math.max(1, neededSegs));
        const recArc = {
          id: sid,
          name: (activeSurahMap.get(sid) && activeSurahMap.get(sid).name) || `Surat Pulihan (${sid})`,
          ranges: segs,
          pulihan: true
        };
        arc.surahs.push(recArc);
        arcMap.set(sid, recArc);
        stat.recoveredInArchive.push(ai);
        inAnyArchiveSurahs.push(ai);
      } else if (neededSegs > 0) {
        const exArc = arcMap.get(sid);
        if (!Array.isArray(exArc.ranges)) exArc.ranges = [];
        if (exArc.ranges.length < neededSegs) {
          for (let k = exArc.ranges.length; k < neededSegs; k++) {
            exArc.ranges.push('Seg ' + (k + 1));
          }
          stat.paddedInArchive.push(ai);
        }
      }
    });

    // Kasus C: ada nilai di carryOverSemester / yatim total (tidak ada di state.surahs & tidak ada di arsip mana pun)
    if (!activeSurahMap.has(sid) && inAnyArchiveSurahs.length === 0 && neededSegs > 0) {
      const newSurah = {
        id: sid,
        name: `Surat Pulihan (${sid})`,
        ranges: _buatSegmenDefault(neededSegs),
        pulihan: true
      };
      importedState.surahs.push(newSurah);
      activeSurahMap.set(sid, newSurah);
      stat.recoveredInActive = true;
    }

    const isRecovered = stat.recoveredInActive || stat.recoveredInArchive.length > 0;
    const isPadded = stat.paddedInActive || stat.paddedInArchive.length > 0;
    if (isRecovered) recoveredIds.push(sid);

    let refSurah = activeSurahMap.get(sid);
    if (!refSurah && inAnyArchiveSurahs.length > 0) {
      refSurah = archiveSurahMaps[inAnyArchiveSurahs[0]].get(sid);
    }

    let status = 'active';
    if (isRecovered) status = 'recovered';
    else if (isPadded) status = 'padded';
    else if (!activeSurahMap.has(sid) && inAnyArchiveSurahs.length > 0) status = 'archive';

    const lokasiParts = [];
    if (stat.inActiveHistory || activeSurahMap.has(sid)) lokasiParts.push('Sem Aktif');
    stat.archiveIndices.forEach(ai => {
      const lbl = (importedState.arsipSemester[ai] && importedState.arsipSemester[ai].label) || ('Arsip #' + (ai + 1));
      if (!lokasiParts.includes(lbl)) lokasiParts.push(lbl);
    });
    inAnyArchiveSurahs.forEach(ai => {
      const lbl = (importedState.arsipSemester[ai] && importedState.arsipSemester[ai].label) || ('Arsip #' + (ai + 1));
      if (!lokasiParts.includes(lbl)) lokasiParts.push(lbl);
    });
    if (stat.inCarryOver) lokasiParts.push('Carry-Over');

    surahReport.push({
      surahId: sid,
      name: (refSurah && refSurah.name) ? refSurah.name : `Surat Pulihan (${sid})`,
      studentCount: stat.studentIds.size,
      markCount: stat.markCount,
      maxIdx: stat.maxIdx,
      segmentsCount: (refSurah && Array.isArray(refSurah.ranges)) ? refSurah.ranges.length : Math.max(0, neededSegs),
      status,
      isRecovered,
      isPadded,
      lokasi: lokasiParts.join(', ') || '—'
    });
  });

  // Urutkan: surat pulihan di paling atas agar langsung terlihat, lalu yang punya nilai terbanyak
  surahReport.sort((a, b) => {
    if (a.isRecovered !== b.isRecovered) return a.isRecovered ? -1 : 1;
    if (a.isPadded !== b.isPadded) return a.isPadded ? -1 : 1;
    return b.studentCount - a.studentCount || b.markCount - a.markCount || a.name.localeCompare(b.name);
  });

  // 5. Hitung extraSetoran
  let extraSetoranActive = 0;
  students.forEach(st => {
    if (st && Array.isArray(st.extraSetoran)) extraSetoranActive += st.extraSetoran.length;
  });
  let extraSetoranArchive = 0;
  importedState.arsipSemester.forEach(arc => {
    if (arc && Array.isArray(arc.students)) {
      arc.students.forEach(st => {
        if (st && Array.isArray(st.extraSetoran)) extraSetoranArchive += st.extraSetoran.length;
      });
    }
  });

  return {
    studentCount: students.length,
    historyDatesCount: activeDates.length,
    archiveCount: importedState.arsipSemester.length,
    archiveDatesCount,
    extraSetoranActive,
    extraSetoranArchive,
    totalMarksCount: surahReport.reduce((acc, r) => acc + r.markCount, 0),
    recoveredIds,
    surahReport
  };
}

function tampilkanLaporanDiagnostikRestore(pending, sudahDisimpan = false) {
  if (!pending || !pending.report) return;
  const r = pending.report;
  const hasRecovered = r.recoveredIds.length > 0;
  const hasPadded = r.surahReport.some(x => x.isPadded);

  const bannerHTML = sudahDisimpan
    ? `<div class="card" style="background:#ecfdf5; border-color:#10b981; color:#065f46; font-size:12px; line-height:1.5;">
         <b>✅ Data Berhasil Dipulihkan &amp; Disimpan!</b><br>
         Seluruh nilai, riwayat tanggal, dan <b>${r.archiveCount} arsip semester</b> sudah tersimpan utuh di aplikasi ini.
       </div>`
    : `<div class="card" style="background:#eff6ff; border-color:#60a5fa; color:#1e40af; font-size:12px; line-height:1.5;">
         <b>📋 Laporan Diagnostik File Cadangan</b><br>
         File: <b>${_escRestore(pending.fileName)}</b> (${_escRestore(_formatUkuranFile(pending.fileSize))})
         ${pending.backupVersion ? ` • Versi backup: <b>${_escRestore(pending.backupVersion)}</b>` : ''}<br>
         Periksa ringkasan di bawah sebelum menekan <b>Konfirmasi &amp; Pulihkan</b>. Tidak ada nilai murid yang dibuang.
       </div>`;

  const recoveredNoticeHTML = (hasRecovered || hasPadded)
    ? `<div class="card" style="background:#fffbeb; border-color:#f59e0b; color:#92400e; font-size:11.5px; line-height:1.5;">
         ${hasRecovered ? `<b>🛠️ ${r.recoveredIds.length} ID surat dipulihkan otomatis:</b> ${_escRestore(r.recoveredIds.join(', '))}<br>` : ''}
         ${hasPadded ? `<b>📐 Sebagian surat diperluas jumlah segmennya</b> agar seluruh indeks nilai tetap tampil.<br>` : ''}
         Anda bisa mengubah nama surat sementara (<i>"Surat Pulihan (...)"</i>) kapan saja di <b>Setelan → Target Surah</b>.
       </div>`
    : '';

  const rowsHTML = r.surahReport.length === 0
    ? '<div style="font-size:12px; color:var(--muted); padding:8px 0;">Tidak ada entri surat atau nilai di file ini.</div>'
    : r.surahReport.map(item => {
        let badgeStyle = 'background:#dcfce7; color:#166534;';
        let badgeText = 'AKTIF';
        if (item.status === 'recovered') {
          badgeStyle = 'background:#fef3c7; color:#92400e; border:1px solid #f59e0b;';
          badgeText = 'DIPULIHKAN OTOMATIS';
        } else if (item.status === 'padded') {
          badgeStyle = 'background:#fef3c7; color:#92400e; border:1px solid #f59e0b;';
          badgeText = 'SEGMEN DIPERLUAS';
        } else if (item.status === 'archive') {
          badgeStyle = 'background:#dbeafe; color:#1e40af;';
          badgeText = 'ARSIP';
        }
        const idxInfo = item.maxIdx >= 0
          ? `indeks 0–${item.maxIdx} (${item.segmentsCount} segmen)`
          : `${item.segmentsCount} segmen`;

        return `
          <div style="padding:8px 10px; border:1px solid ${item.isRecovered ? '#f59e0b' : 'var(--line)'}; border-radius:10px; margin-bottom:6px; background:${item.isRecovered ? '#fffbeb' : 'var(--card)'};">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
              <div style="min-width:0;">
                <b style="font-size:12.5px; color:var(--ink); display:block; word-break:break-word;">${_escRestore(item.name)}</b>
                <span style="font-size:10.5px; color:var(--muted); font-family:monospace; word-break:break-all;">ID: ${_escRestore(item.surahId)}</span>
              </div>
              <span style="font-size:9.5px; font-weight:900; padding:2px 7px; border-radius:99px; white-space:nowrap; flex-shrink:0; ${badgeStyle}">${badgeText}</span>
            </div>
            <div style="font-size:11px; color:var(--ink); margin-top:4px; line-height:1.45;">
              <b>${item.studentCount}</b> murid punya nilai • <b>${item.markCount}</b> nilai • ${_escRestore(idxInfo)}
              <div style="font-size:10px; color:var(--muted); margin-top:2px;">Lokasi: ${_escRestore(item.lokasi)}</div>
            </div>
          </div>
        `;
      }).join('');

  const extraDetail = r.extraSetoranArchive > 0
    ? `${r.extraSetoranActive} aktif (+${r.extraSetoranArchive} di arsip)`
    : `${r.extraSetoranActive}`;

  const actionsHTML = sudahDisimpan
    ? `<div style="display:flex; gap:8px; margin-top:10px;">
         ${hasRecovered ? `<button type="button" class="btn gold" style="margin:0; flex:1; font-size:12px;" onclick="if(typeof bukaSetelanSurah==='function') bukaSetelanSurah(); else tutupModal();">✏️ Ubah Nama Surat Pulihan</button>` : ''}
         <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="tutupModal()">📋 Buka Jurnal</button>
       </div>`
    : `<div style="display:flex; gap:8px; margin-top:10px;">
         <button type="button" class="btn alt" style="margin:0; flex:0.8; font-size:12px;" onclick="batalRestoreJSON()">✕ Batal</button>
         <button type="button" class="btn" style="margin:0; flex:1.4; font-size:12px;" onclick="konfirmasiRestoreJSON()">✅ Konfirmasi &amp; Pulihkan</button>
       </div>`;

  const bodyHTML = `
    ${bannerHTML}
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
      <div class="card" style="margin:0; padding:9px; text-align:center;">
        <b style="font-size:18px; color:var(--green); display:block;">${r.studentCount}</b>
        <span style="font-size:10.5px; color:var(--muted); font-weight:700;">Murid Terbaca</span>
      </div>
      <div class="card" style="margin:0; padding:9px; text-align:center;">
        <b style="font-size:18px; color:var(--green); display:block;">${r.historyDatesCount}</b>
        <span style="font-size:10.5px; color:var(--muted); font-weight:700;">Tanggal History</span>
      </div>
      <div class="card" style="margin:0; padding:9px; text-align:center;">
        <b style="font-size:18px; color:var(--green); display:block;">${r.archiveCount}</b>
        <span style="font-size:10.5px; color:var(--muted); font-weight:700;">Arsip Semester (${r.archiveDatesCount} tgl)</span>
      </div>
      <div class="card" style="margin:0; padding:9px; text-align:center;">
        <b style="font-size:18px; color:var(--green); display:block;">${_escRestore(extraDetail)}</b>
        <span style="font-size:10.5px; color:var(--muted); font-weight:700;">Extra Setoran</span>
      </div>
    </div>
    ${recoveredNoticeHTML}
    <div class="card" style="padding:10px;">
      <b style="font-size:12.5px; color:var(--green); display:block; margin-bottom:6px;">
        📚 Daftar Semua ID Surat (${r.surahReport.length}) — Total ${r.totalMarksCount} Nilai
      </b>
      <div style="max-height:42vh; overflow-y:auto; padding-right:2px;">
        ${rowsHTML}
      </div>
    </div>
    ${actionsHTML}
  `;

  if (typeof showModal === 'function') {
    showModal(
      sudahDisimpan ? '✅ Laporan Diagnostik Restore (Tersimpan)' : '📋 Laporan Diagnostik Restore',
      bodyHTML
    );
  }
}

async function prosesImportJSON(event) {
  const inputEl = event && event.target ? event.target : null;
  const file = inputEl && inputEl.files ? inputEl.files[0] : null;
  if (!file) return;

  if (typeof showLoading === 'function') {
    showLoading('Membaca & menganalisis file cadangan...');
  }

  try {
    // Beri jeda 1 frame agar indikator loading sempat tampil pada file besar (45.000+ baris)
    await new Promise(resolve => setTimeout(resolve, 20));
    const rawText = await bacaTeksFileAman(file);
    if (!rawText || !rawText.trim()) {
      throw new Error('File kosong atau tidak berisi teks JSON.');
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (parseErr) {
      throw new Error('Format JSON rusak atau terpotong (' + parseErr.message + '). Pastikan file cadangan .json utuh dan belum terubah.');
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Isi file cadangan tidak berupa objek JSON yang valid.');
    }

    const importedState = (parsed.state && typeof parsed.state === 'object') ? parsed.state : parsed;
    const importedMedia = (parsed.media && typeof parsed.media === 'object') ? parsed.media : null;

    if (!importedState || !Array.isArray(importedState.students)) {
      throw new Error('Format file cadangan Jurnal Hafalan tidak valid (daftar murid tidak ditemukan).');
    }

    const report = analisisDanPulihkanBackupJSON(importedState);
    window._pendingRestoreJSON = {
      fileName: file.name || 'backup.json',
      fileSize: file.size || rawText.length,
      backupVersion: parsed.version || '',
      importedState,
      importedMedia,
      report
    };

    if (typeof hideLoading === 'function') hideLoading();
    tampilkanLaporanDiagnostikRestore(window._pendingRestoreJSON, false);
  } catch (err) {
    if (typeof hideLoading === 'function') hideLoading();
    const msg = (err && err.message) ? err.message : 'Terjadi kesalahan saat membaca file cadangan.';
    if (typeof showModal === 'function') {
      showModal('⚠️ Gagal Membaca File Cadangan', `
        <div class="card" style="background:#fef2f2; border-color:#fca5a5; color:#991b1b; font-size:12.5px; line-height:1.5;">
          <b>File tidak dapat dipulihkan:</b><br>
          ${_escRestore(msg)}
        </div>
        <p style="font-size:11.5px; color:var(--muted); margin:6px 0 12px;">Pastikan Anda memilih file cadangan berakhiran <b>.json</b> yang diunduh dari Jurnal Hafalan Al-Qur'an Pro. Data Anda saat ini tidak diubah.</p>
        <button type="button" class="btn alt" style="margin:0;" onclick="tutupModal()">Tutup</button>
      `);
    } else {
      alert('Gagal membaca file cadangan: ' + msg);
    }
  } finally {
    if (inputEl) inputEl.value = '';
  }
}

async function konfirmasiRestoreJSON() {
  const pending = window._pendingRestoreJSON;
  if (!pending || !pending.importedState) {
    if (typeof tutupModal === 'function') tutupModal();
    return;
  }

  if (typeof showLoading === 'function') showLoading('Menyimpan & memulihkan seluruh data jurnal...');
  try {
    await new Promise(resolve => setTimeout(resolve, 20));
    if (window._cloudSyncBerjalan || sedangMenarik) throw new Error('Tunggu sinkronisasi selesai.');
    if (!isPeerReadOnlyMode) await cadangkanLokal();
    clearTimeout(syncDebounceTimer);
    revisiLokal++;
    isPeerReadOnlyMode = false;
    window._lastCloudHash = null;
    const imp = pending.importedState;
    state = {
      ...state,
      ...imp,
      surahs: Array.isArray(imp.surahs) ? imp.surahs : [],
      students: Array.isArray(imp.students) ? imp.students : [],
      history: (imp.history && typeof imp.history === 'object') ? imp.history : {},
      arsipSemester: Array.isArray(imp.arsipSemester) ? imp.arsipSemester : [],
      setupDone: true,
      deviceId: DEVICE_ID
    };

    // Migrasi semester aman (melindungi surat pulihan & arsipSemester)
    if (window.V295Semester && typeof window.V295Semester.migrasi === 'function') {
      window.V295Semester.migrasi(state);
    }
    // v3.0.0: sinkronkan otomatis extraSetoran ke surah target yang cocok (aturan cakupan penuh)
    if (typeof window.syncExtraToSurahs === 'function') {
      window.syncExtraToSurahs(state);
    }

    if (pending.importedMedia) {
      localMedia = { ...localMedia, ...pending.importedMedia };
      if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
      mediaSyncKotor = true; // v2.9.11: media pulihan dianggap berubah → re-encode pada sinkron berikutnya
      await JurnalDB.set('app_media_v21', localMedia);
    }
    await hydrateLocalMediaFromState(state);
    tandaiAntrean(state.syncId, false);
    state.updatedAt = Date.now();
    await JurnalDB.set('app_state_v21', state);

    // Set tanggal aktif ke tanggal terbaru di history bila hari ini belum ada datanya
    try {
      if (typeof currentDate !== 'undefined' && state.history && !state.history[currentDate]) {
        const tgls = Object.keys(state.history).sort();
        if (tgls.length > 0) currentDate = tgls[tgls.length - 1];
      }
    } catch (e) {}

    if (typeof terapkanTemaDanUkuran === 'function') terapkanTemaDanUkuran();
    if (typeof masukKeAplikasi === 'function') masukKeAplikasi();
    if (typeof hideLoading === 'function') hideLoading();

    const finalPending = pending;
    window._pendingRestoreJSON = null;
    tampilkanLaporanDiagnostikRestore(finalPending, true);

    if (typeof showToast === 'function') {
      const recNote = finalPending.report.recoveredIds.length > 0
        ? ` (${finalPending.report.recoveredIds.length} surat dipulihkan otomatis)`
        : '';
      showToast('✅ Data berhasil dipulihkan!' + recNote, 'online');
    }
  } catch (err) {
    if (typeof hideLoading === 'function') hideLoading();
    alert('Gagal menyimpan hasil pemulihan: ' + ((err && err.message) || err));
  }
}

function batalRestoreJSON() {
  window._pendingRestoreJSON = null;
  if (typeof tutupModal === 'function') tutupModal();
  if (typeof showToast === 'function') showToast('Pemulihan file cadangan dibatalkan.');
}

window.parseMarkKeyRestore = parseMarkKeyRestore;
window.analisisDanPulihkanBackupJSON = analisisDanPulihkanBackupJSON;
window.prosesImportJSON = prosesImportJSON;
window.konfirmasiRestoreJSON = konfirmasiRestoreJSON;
window.batalRestoreJSON = batalRestoreJSON;
window.tampilkanLaporanDiagnostikRestore = tampilkanLaporanDiagnostikRestore;
