// ==========================================
// KONFIGURASI CLOUDFLARE WORKER + D1 & VERSI APLIKASI
// ==========================================
const CLOUD_API_URL = 'https://jurnal-hafalan-api.donquixoteakbar70.workers.dev';

const APP_VERSION = '2.1';
const APP_RELEASE_DATETIME = '10 Desember 2026 • Pukul 12:30 WIB';

const CHANGELOG_DATA = [
  {
    ver: 'Versi 2.1 (Rilis Terbaru)',
    date: APP_RELEASE_DATETIME,
    added: [
      'Sinkronisasi Cloud mandiri berbasis Cloudflare Workers & D1 Database (tanpa ketergantungan pihak ketiga)',
      'Pintu Masuk Dua Jalur: Dasbor Pimpinan Lembaga (Kepala Sekolah, Ketua Tahfidz, Sekretaris, Bendahara) & Jalur Pantau Rekan Guru (Read-Only sukarela)',
      'Backup Gabungan Seluruh Kelas dari Dasbor Pimpinan dalam 1 file JSON',
      'Layar Pratinjau (Preview) dengan Zoom sebelum mengunduh atau membagikan laporan JPG & PDF (A4/F4)',
      'Pemotongan halaman PDF otomatis tepat di garis antar-baris murid + lebar kolom nama murid fleksibel agar nama tidak terpotong',
      'Unggah foto tanda tangan dari galeri dengan pembersih latar belakang kertas putih otomatis (transparan)',
      'Pemilih warna kustom bebas (Custom Color Picker) selain 7 tema bawaan',
      'Profil Murid Edisi Emas Mumtaz (100%) & Perak (75–99%), foto profil murid dengan cropper lingkaran & zoom layar penuh, serta grafik perkembangan geser horizontal'
    ],
    simplified: [
      'Indikator sinkronisasi cloud diringkas menjadi titik status mungil di sebelah nama guru',
      'Ikon keluar mode layar penuh melayang semi-transparan dan dapat digeser bebas',
      'Seluruh buku panduan diperbarui menjadi 9 bab lengkap'
    ]
  },
  {
    ver: 'Versi 2.0',
    date: '08 Desember 2026',
    added: [
      'Mushaf Al-Qur\'an Utsmani interaktif dengan pewarnaan hukum tajwid, audio murottal per ayat & mode Uji Tutup Kata',
      'Bank Preset Metode Ummi lengkap Juz 1 sampai Juz 30',
      'Mode Simak satu per satu dengan navigasi geser kartu & Roda Uji Acak murid'
    ],
    simplified: [
      'Penyimpanan lokal berbasis IndexedDB berkapasitas besar untuk menampung foto & riwayat harian'
    ]
  }
];

// ==========================================
// METADATA 114 SURAH AL-QUR'AN (UNTUK MUSHAF & AUDIO MUROTTAL)
// ==========================================
const SURAH_META = [
  { n: 1, name: "Al-Fatihah", ayat: 7 }, { n: 2, name: "Al-Baqarah", ayat: 286 }, { n: 3, name: "Ali 'Imran", ayat: 200 },
  { n: 4, name: "An-Nisa'", ayat: 176 }, { n: 5, name: "Al-Ma'idah", ayat: 120 }, { n: 6, name: "Al-An'am", ayat: 165 },
  { n: 7, name: "Al-A'raf", ayat: 206 }, { n: 8, name: "Al-Anfal", ayat: 75 }, { n: 9, name: "At-Taubah", ayat: 129 },
  { n: 10, name: "Yunus", ayat: 109 }, { n: 11, name: "Hud", ayat: 123 }, { n: 12, name: "Yusuf", ayat: 111 },
  { n: 13, name: "Ar-Ra'd", ayat: 43 }, { n: 14, name: "Ibrahim", ayat: 52 }, { n: 15, name: "Al-Hijr", ayat: 99 },
  { n: 16, name: "An-Nahl", ayat: 128 }, { n: 17, name: "Al-Isra'", ayat: 111 }, { n: 18, name: "Al-Kahf", ayat: 110 },
  { n: 19, name: "Maryam", ayat: 98 }, { n: 20, name: "Taha", ayat: 135 }, { n: 21, name: "Al-Anbiya'", ayat: 112 },
  { n: 22, name: "Al-Hajj", ayat: 78 }, { n: 23, name: "Al-Mu'minun", ayat: 118 }, { n: 24, name: "An-Nur", ayat: 64 },
  { n: 25, name: "Al-Furqan", ayat: 77 }, { n: 26, name: "Asy-Syu'ara'", ayat: 227 }, { n: 27, name: "An-Naml", ayat: 93 },
  { n: 28, name: "Al-Qasas", ayat: 88 }, { n: 29, name: "Al-'Ankabut", ayat: 69 }, { n: 30, name: "Ar-Rum", ayat: 60 },
  { n: 31, name: "Luqman", ayat: 34 }, { n: 32, name: "As-Sajdah", ayat: 30 }, { n: 33, name: "Al-Ahzab", ayat: 73 },
  { n: 34, name: "Saba'", ayat: 54 }, { n: 35, name: "Fatir", ayat: 45 }, { n: 36, name: "Yasin", ayat: 83 },
  { n: 37, name: "As-Saffat", ayat: 182 }, { n: 38, name: "Sad", ayat: 88 }, { n: 39, name: "Az-Zumar", ayat: 75 },
  { n: 40, name: "Ghafir", ayat: 85 }, { n: 41, name: "Fussilat", ayat: 54 }, { n: 42, name: "Asy-Syura", ayat: 53 },
  { n: 43, name: "Az-Zukhruf", ayat: 89 }, { n: 44, name: "Ad-Dukhan", ayat: 59 }, { n: 45, name: "Al-Jasiyah", ayat: 37 },
  { n: 46, name: "Al-Ahqaf", ayat: 35 }, { n: 47, name: "Muhammad", ayat: 38 }, { n: 48, name: "Al-Fath", ayat: 29 },
  { n: 49, name: "Al-Hujurat", ayat: 18 }, { n: 50, name: "Qaf", ayat: 45 }, { n: 51, name: "Az-Zariyat", ayat: 60 },
  { n: 52, name: "At-Tur", ayat: 49 }, { n: 53, name: "An-Najm", ayat: 62 }, { n: 54, name: "Al-Qamar", ayat: 55 },
  { n: 55, name: "Ar-Rahman", ayat: 78 }, { n: 56, name: "Al-Waqi'ah", ayat: 96 }, { n: 57, name: "Al-Hadid", ayat: 29 },
  { n: 58, name: "Al-Mujadilah", ayat: 22 }, { n: 59, name: "Al-Hasyr", ayat: 24 }, { n: 60, name: "Al-Mumtahanah", ayat: 13 },
  { n: 61, name: "As-Saff", ayat: 14 }, { n: 62, name: "Al-Jumu'ah", ayat: 11 }, { n: 63, name: "Al-Munafiqun", ayat: 11 },
  { n: 64, name: "At-Taghabun", ayat: 18 }, { n: 65, name: "At-Talaq", ayat: 12 }, { n: 66, name: "At-Tahrim", ayat: 12 },
  { n: 67, name: "Al-Mulk", ayat: 30 }, { n: 68, name: "Al-Qalam", ayat: 52 }, { n: 69, name: "Al-Haqqah", ayat: 52 },
  { n: 70, name: "Al-Ma'arij", ayat: 44 }, { n: 71, name: "Nuh", ayat: 28 }, { n: 72, name: "Al-Jinn", ayat: 28 },
  { n: 73, name: "Al-Muzzammil", ayat: 20 }, { n: 74, name: "Al-Muddassir", ayat: 56 }, { n: 75, name: "Al-Qiyamah", ayat: 40 },
  { n: 76, name: "Al-Insan", ayat: 31 }, { n: 77, name: "Al-Mursalat", ayat: 50 }, { n: 78, name: "An-Naba'", ayat: 40 },
  { n: 79, name: "An-Nazi'at", ayat: 46 }, { n: 80, name: "'Abasa", ayat: 42 }, { n: 81, name: "At-Takwir", ayat: 29 },
  { n: 82, name: "Al-Infitar", ayat: 19 }, { n: 83, name: "Al-Mutaffifin", ayat: 36 }, { n: 84, name: "Al-Insyiqaq", ayat: 25 },
  { n: 85, name: "Al-Buruj", ayat: 22 }, { n: 86, name: "At-Tariq", ayat: 17 }, { n: 87, name: "Al-A'la", ayat: 19 },
  { n: 88, name: "Al-Ghasyiyah", ayat: 26 }, { n: 89, name: "Al-Fajr", ayat: 30 }, { n: 90, name: "Al-Balad", ayat: 20 },
  { n: 91, name: "Asy-Syams", ayat: 15 }, { n: 92, name: "Al-Lail", ayat: 21 }, { n: 93, name: "Ad-Duha", ayat: 11 },
  { n: 94, name: "Asy-Syarh", ayat: 8 }, { n: 95, name: "At-Tin", ayat: 8 }, { n: 96, name: "Al-'Alaq", ayat: 19 },
  { n: 97, name: "Al-Qadr", ayat: 5 }, { n: 98, name: "Al-Bayyinah", ayat: 8 }, { n: 99, name: "Az-Zalzalah", ayat: 8 },
  { n: 100, name: "Al-'Adiyat", ayat: 11 }, { n: 101, name: "Al-Qari'ah", ayat: 11 }, { n: 102, name: "At-Takasur", ayat: 8 },
  { n: 103, name: "Al-'Asr", ayat: 3 }, { n: 104, name: "Al-Humazah", ayat: 9 }, { n: 105, name: "Al-Fil", ayat: 5 },
  { n: 106, name: "Quraisy", ayat: 4 }, { n: 107, name: "Al-Ma'un", ayat: 7 }, { n: 108, name: "Al-Kausar", ayat: 3 },
  { n: 109, name: "Al-Kafirun", ayat: 6 }, { n: 110, name: "An-Nasr", ayat: 3 }, { n: 111, name: "Al-Lahab", ayat: 5 },
  { n: 112, name: "Al-Ikhlas", ayat: 4 }, { n: 113, name: "Al-Falaq", ayat: 5 }, { n: 114, name: "An-Nas", ayat: 6 }
];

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
let lastSyncErrorMsg = '';
let syncDebounceTimer = null;

function isCloudConfigured() {
  return CLOUD_API_URL &&
    CLOUD_API_URL.startsWith('http') &&
    !CLOUD_API_URL.includes('ISI-SUBDOMAIN-KAMU');
}

function getCloudBaseUrl() {
  return CLOUD_API_URL.replace(/\/+$/, '');
}

// ==========================================
// FUNGSI BANTU TANGGAL, TEKS, PIN, MODAL & TEMA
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

function showModal(title, bodyHTML, options = {}) {
  const overlay = document.getElementById('modalOverlay');
  const box = document.getElementById('modalBox');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  const backBtn = document.getElementById('btnModalBack');

  if (!overlay || !box || !titleEl || !bodyEl) return;

  titleEl.textContent = title || '';
  bodyEl.innerHTML = bodyHTML || '';
  bodyEl.scrollTop = 0;

  overlay.classList.toggle('center-modal', !!options.center);
  box.classList.toggle('mushaf-open', !!options.isMushaf);

  if (typeof options.onBack === 'function') {
    backBtn.classList.remove('hidden');
    backBtn.onclick = options.onBack;
  } else {
    backBtn.classList.add('hidden');
    backBtn.onclick = null;
  }

  overlay.classList.add('show');
}

function tutupModal() {
  if (typeof stopMushafAudio === 'function') stopMushafAudio();
  const overlay = document.getElementById('modalOverlay');
  const box = document.getElementById('modalBox');
  if (overlay) overlay.classList.remove('show', 'center-modal');
  if (box) box.classList.remove('mushaf-open');
}

function unduhManualBlob(blob, fileName, toastMsg) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 400);
  if (toastMsg) showToast(toastMsg, 'online');
}

function showLoading(msg = 'Memproses...') {
  const el = document.getElementById('loadingScreen');
  const txt = document.getElementById('loadingText');
  if (txt) txt.textContent = msg;
  if (el) el.style.display = 'flex';
}

function hideLoading() {
  const el = document.getElementById('loadingScreen');
  if (el) el.style.display = 'none';
}
