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
// PERBAIKAN LAPISAN POPUP & GAYA SAKLAR PRIVASI
// ==========================================
(function injectLayerFixStyles() {
  const st = document.createElement('style');
  st.textContent = `
    #modalOverlay { z-index: 9999 !important; }
    #photoViewerOverlay { z-index: 10000 !important; }
    #loadingScreen { z-index: 10001 !important; }
    #toast { z-index: 10002 !important; }
    .ios-switch { position: relative; display: inline-block; width: 48px; height: 26px; flex-shrink: 0; }
    .ios-switch input { opacity: 0; width: 0; height: 0; }
    .ios-slider { position: absolute; cursor: pointer; inset: 0; background-color: #cbd5e1; transition: .25s; border-radius: 34px; }
    .ios-slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background-color: white; transition: .25s; border-radius: 50%; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
    .ios-switch input:checked + .ios-slider { background-color: #16a34a; }
    .ios-switch input:checked + .ios-slider:before { transform: translateX(22px); }
  `;
  document.head.appendChild(st);
})();

// ==========================================
// STATE GLOBAL & VARIABEL SESI APLIKASI
// ==========================================
const DEVICE_ID = 'DEV_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);

let state = {
  setupDone: false,
  guru: '',
  sekolah: '',
  alamat: '',
  kelas: '',
  kota: '',
  kepsek: '',
  kodeLembaga: '',
  syncId: '',
  pin: '',
  lembagaPin: '',
  allowPeerView: false,
  uiTheme: 'daylight',
  customPrimary: '#0284c7',
  customAccent: '#f59e0b',
  tblFontSize: 13,
  cellWidth: 44,
  guideFontSize: 14,
  bgHeader: 3,
  targetDate: '',
  meetingsPerWeek: 3,
  legend: {
    good: 'Lancar',
    mid: 'Baik',
    bad: 'Belum lancar',
    note: 'Absen'
  },
  students: [],
  surahs: [],
  history: {},
  archives: [],
  updatedAt: 0,
  deviceId: DEVICE_ID
};

let localMedia = {
  logo: '',
  photo: '',
  ttdGuru: '',
  ttdKepsek: '',
  studentPhotos: {}
};

let currentDate = getTodayYMD();
let undoStack = [];
let isPeerReadOnlyMode = false;
let isPimpinanMode = false;
let pimpinanClassesCache = [];
let peerClassesCache = [];
let currentPimpinanKode = '';
let lastSyncTimeStr = 'Belum pernah';
let syncDebounceTimer = null;

// ==========================================
// FUNGSI BANTU TANGGAL, TEKS, PIN & NOTIFIKASI
// ==========================================
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTodayYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatTanggalIndo(ymd) {
  if (!ymd || ymd.length < 10) return '-';
  const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const p = ymd.split('-');
  const mIdx = parseInt(p[1], 10) - 1;
  return `${parseInt(p[2], 10)} ${bulan[mIdx] || p[1]} ${p[0]}`;
}

function formatTanggalPendek(ymd) {
  if (!ymd || ymd.length < 10) return 'Hari Ini';
  const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const p = ymd.split('-');
  return `${parseInt(p[2], 10)} ${bln[parseInt(p[1], 10) - 1] || p[1]} ${p[0]}`;
}

function togglePinEye(inputId, btnEl) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    if (btnEl) btnEl.textContent = '🙈';
  } else {
    inp.type = 'password';
    if (btnEl) btnEl.textContent = '👁️';
  }
}

let toastTimer = null;
function showToast(msg, type = 'normal') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast show' + (type === 'online' ? ' online-toast' : type === 'error' ? ' error-toast' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 2800);
}

function updateSyncDot(status) {
  const dot = document.getElementById('syncDot');
  if (!dot) return;
  dot.className = 'sync-dot ' + (status || '');
}

// ==========================================
// TEMA WARNA (7 BAWAAN + PEMILIH WARNA BEBAS) & UKURAN TABEL
// ==========================================
function shiftHexColor(hex, amount) {
  try {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16);
    let r = Math.min(255, Math.max(0, (num >> 16) + amount));
    let g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    let b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  } catch (e) {
    return hex;
  }
}

function terapkanTemaDanUkuran() {
  const root = document.documentElement;
  const theme = state.uiTheme || 'daylight';
  root.setAttribute('data-theme', theme);

  if (theme === 'custom') {
    const prim = state.customPrimary || '#0284c7';
    const acc = state.customAccent || '#f59e0b';
    root.style.setProperty('--green', prim);
    root.style.setProperty('--green-dark', shiftHexColor(prim, -38));
    root.style.setProperty('--gold', acc);
    root.style.setProperty('--th-surah', shiftHexColor(prim, 165));
    root.style.setProperty('--th-surah-ink', shiftHexColor(prim, -45));
  } else {
    root.style.removeProperty('--green');
    root.style.removeProperty('--green-dark');
    root.style.removeProperty('--gold');
    root.style.removeProperty('--th-surah');
    root.style.removeProperty('--th-surah-ink');
  }

  const fs = Number(state.tblFontSize) || 13;
  const cw = Number(state.cellWidth) || 44;
  root.style.setProperty('--tbl-font', fs + 'px');
  root.style.setProperty('--cell-w', cw + 'px');
  root.style.setProperty('--cell-h', Math.max(42, fs * 3.4) + 'px');
}
