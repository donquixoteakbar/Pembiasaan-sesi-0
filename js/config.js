// ==========================================
// KONFIGURASI CLOUDFLARE WORKER + D1 & VERSI APLIKASI
// ==========================================
const CLOUD_API_URL = 'https://jurnal-hafalan-api.donquixoteakbar70.workers.dev';

const APP_VERSION = '2.4';
const APP_RELEASE_DATETIME = '14 Desember 2026 • Pukul 20:30 WIB';

const CHANGELOG_DATA = [
  {
    ver: 'Versi 2.4 (Rilis Terbaru)',
    date: APP_RELEASE_DATETIME,
    added: [
      'Layar Awal Minimalis dengan 3 tombol utama (Masuk Guru, Daftar Baru, Pantau Rekan) dan alur Pendaftaran Bertahap (Step-by-Step Wizard) per halaman lengkap dengan tombol Selanjutnya & Kembali',
      'Pilihan Kelas Terstruktur & Ramah Guru Lansia: dropdown Tingkat (1–6) dan Rombel yang menampilkan kode baru sekaligus angka lama & kepanjangannya (H = Hasyim Asy\'ari [1], WB = Wahab Hasbullah [2], B = Bisri Samsuri [3], WD = Wahid Hasyim [4], G = Gus Dur [5])',
      'Cache Offline Otomatis di IndexedDB (Hemat Egress Server): seluruh 20 gambar avatar bawaan dan teks Mushaf Al-Qur\'an diunduh sekali di awal lalu disimpan permanen di memori HP',
      'Sinkronisasi Identitas Avatar, Foto Profil & Tanda Tangan ke Cloud D1 agar otomatis pulih saat keluar/masuk ulang atau berganti perangkat',
      'Pintu Rahasia Portal Pimpinan Lembaga: ketuk Logo/Judul Aplikasi di layar awal sebanyak 5 kali untuk membuka akses Masuk & Pendaftaran Akun Pimpinan',
      'Manajemen Tim Pimpinan Lembaga: melihat daftar seluruh pimpinan terdaftar beserta jabatan dan waktu pantau terakhir, serta kontrol akses oleh Kepala Madrasah',
      'Klasemen & Perbandingan Antar-Kelas (1 H – 6 G) di Dasbor Pimpinan berdasarkan rata-rata persentase hafalan dan jumlah santri Mumtaz',
      'Radar Keaktifan Jurnal Kelas (Hijau = aktif hari ini/kemarin, Kuning = 3–6 hari lalu, Merah = >7 hari belum diperbarui)',
      'Pencarian Santri Lintas Kelas (Global Search) di Dasbor Pimpinan untuk melihat kelas, pembimbing, dan persentase hafalan santri secara instan',
      'Papan Pengumuman Pimpinan yang otomatis tampil di layar utama jurnal seluruh guru dalam satu lembaga',
      'Kop Sekolah & TTD Kepala Madrasah Terpusat: cukup diunggah sekali di akun pimpinan dan otomatis terpasang di laporan cetak semua guru',
      'Ekspor Rekap Gabungan Se-Sekolah (CSV/Excel & Backup JSON) langsung dari Dasbor Pimpinan'
    ],
    simplified: [
      'Perbaikan zoom pratinjau Laporan JPG (60%–300%) agar memperbesar ukuran asli gambar dan dapat digeser 2 arah (atas-bawah & kiri-kanan)',
      'Perbaikan Piagam Mumtaz agar menunggu pemuatan gambar tanda tangan Guru dan Kepala Madrasah hingga siap sebelum dicetak ke kanvas',
      'Perbaikan perbesaran foto/avatar murid yang namanya mengandung tanda petik satu/apostrof agar 100% dapat diklik dan diperbesar'
    ]
  },
  {
    ver: 'Versi 2.3',
    date: '14 Desember 2026 • Pukul 18:30 WIB',
    added: [
      'Galeri Pemilih 20 Avatar 3D Bawaan (10 Pasang Couple Cowok & Cewek) untuk profil Guru dan Santri',
      'Filter kategori avatar berdasarkan Pasangan (Couple 1–10), Cowok, dan Cewek dengan penyimpanan otomatis ke memori offline'
    ],
    simplified: [
      'Pratinjau foto profil guru dan santri langsung terlihat di menu Identitas & Kelola Murid'
    ]
  },
  {
    ver: 'Versi 2.2',
    date: '14 Desember 2026',
    added: [
      'Animasi Header 3D Full-Width (4 Adegan): Pemandangan 3D Bergerak, Ka\'bah & Tawaf 3D, Masjid 3D Bergerak, serta Huruf Hijaiyah, Nomor Arab & Harakat Berterbangan 3D',
      'Pengaturan Custom Khat Arab (Mushaf) & Font Huruf Utama dengan pilihan preset maupun upload file font sendiri (.ttf, .otf, .woff, .woff2)'
    ],
    simplified: [
      'Penyesuaian otomatis lebar panggung 3D terhadap ukuran layar HP'
    ]
  }
];

// ==========================================
// MASTER DATA KELAS (TINGKAT 1-6 & ROMBEL H/WB/B/WD/G)
// ==========================================
const KELAS_TINGKAT_LIST = ['1', '2', '3', '4', '5', '6'];

const KELAS_ROMBEL_LIST = [
  { num: '1', code: 'H', name: "Hasyim Asy'ari" },
  { num: '2', code: 'WB', name: 'Wahab Hasbullah' },
  { num: '3', code: 'B', name: 'Bisri Samsuri' },
  { num: '4', code: 'WD', name: 'Wahid Hasyim' },
  { num: '5', code: 'G', name: 'Gus Dur' }
];

const JABATAN_PIMPINAN_LIST = [
  'Kepala Madrasah / Mudir',
  'Koordinator Tahfidz',
  'Waka Kurikulum',
  'Sekretaris Lembaga',
  'Bendahara Lembaga'
];

function formatKelasLengkap(tingkat, rombelCode) {
  const t = String(tingkat || '1').trim();
  const c = String(rombelCode || 'H').trim().toUpperCase();
  const rObj = KELAS_ROMBEL_LIST.find(r => r.code === c) || KELAS_ROMBEL_LIST[0];
  return {
    short: `${t} ${rObj.code}`,
    legacy: `${t}.${rObj.num}`,
    fullName: rObj.name,
    labelLansia: `Kelas ${t} ${rObj.code} (kode lama: ${t}.${rObj.num} • ${rObj.name})`
  };
}

function parseKelasValue(kelasStr) {
  const raw = String(kelasStr || '').trim().toUpperCase();
  const mDot = raw.match(/([1-6])\s*[.\-]\s*([1-5])/);
  if (mDot) {
    const rObj = KELAS_ROMBEL_LIST.find(r => r.num === mDot[2]) || KELAS_ROMBEL_LIST[0];
    return { tingkat: mDot[1], rombel: rObj.code };
  }
  const mCode = raw.match(/([1-6])\s*(WB|WD|H|B|G)\b/);
  if (mCode) {
    return { tingkat: mCode[1], rombel: mCode[2] };
  }
  return { tingkat: '1', rombel: 'H' };
}

function getUrutanKelasScore(kelasStr) {
  const p = parseKelasValue(kelasStr);
  const tNum = parseInt(p.tingkat, 10) || 9;
  const rObj = KELAS_ROMBEL_LIST.find(r => r.code === p.rombel);
  const rNum = rObj ? parseInt(rObj.num, 10) : 9;
  return tNum * 10 + rNum;
}

function buatHtmlPilihKelas(prefixId, currentKelasStr = '1 H', isDisabled = false) {
  const parsed = parseKelasValue(currentKelasStr);
  const disAttr = isDisabled ? 'disabled' : '';
  const info = formatKelasLengkap(parsed.tingkat, parsed.rombel);

  const tingkatOpts = KELAS_TINGKAT_LIST.map(t =>
    `<option value="${t}" ${parsed.tingkat === t ? 'selected' : ''}>Kelas ${t}</option>`
  ).join('');

  const rombelOpts = KELAS_ROMBEL_LIST.map(r =>
    `<option value="${r.code}" ${parsed.rombel === r.code ? 'selected' : ''}>${r.num} — ${r.code} (${r.name})</option>`
  ).join('');

  return `
    <div style="display:flex; gap:8px;">
      <div style="flex:0.85;">
        <select id="${prefixId}_tingkat" class="form-control" onchange="updatePreviewPilihKelas('${prefixId}')" ${disAttr}>
          ${tingkatOpts}
        </select>
      </div>
      <div style="flex:1.45;">
        <select id="${prefixId}_rombel" class="form-control" onchange="updatePreviewPilihKelas('${prefixId}')" ${disAttr}>
          ${rombelOpts}
        </select>
      </div>
    </div>
    <div id="${prefixId}_preview" style="margin-top:6px; padding:7px 10px; border-radius:9px; background:var(--th-surah); border:1px solid var(--green); font-size:11px; color:var(--th-surah-ink); font-weight:700;">
      ✅ Terpilih: <b>${escapeHTML(info.labelLansia)}</b>
    </div>
  `;
}

function updatePreviewPilihKelas(prefixId) {
  const tEl = document.getElementById(`${prefixId}_tingkat`);
  const rEl = document.getElementById(`${prefixId}_rombel`);
  const pEl = document.getElementById(`${prefixId}_preview`);
  if (!tEl || !rEl || !pEl) return;
  const info = formatKelasLengkap(tEl.value, rEl.value);
  pEl.innerHTML = `✅ Terpilih: <b>${escapeHTML(info.labelLansia)}</b>`;
}

function ambilNilaiPilihKelas(prefixId) {
  const tEl = document.getElementById(`${prefixId}_tingkat`);
  const rEl = document.getElementById(`${prefixId}_rombel`);
  if (!tEl || !rEl) return '1 H';
  return formatKelasLengkap(tEl.value, rEl.value).short;
}

// ==========================================
// DAFTAR 20 AVATAR BAWAAN (10 PASANG COUPLE COWOK & CEWEK)
// ==========================================
const DEFAULT_AVATARS = [
  { pair: 1, gender: 'cowok', theme: 'Couple 01 • Rajut Krem', file: 'cowok/couple_01_cowok_rajut_krem.png' },
  { pair: 1, gender: 'cewek', theme: 'Couple 01 • Rajut Krem', file: 'cewek/couple_01_cewek_rajut_krem.png' },
  { pair: 2, gender: 'cowok', theme: 'Couple 02 • Muslim Putih Emas', file: 'cowok/couple_02_cowok_koko_putih_peci_hitam.png' },
  { pair: 2, gender: 'cewek', theme: 'Couple 02 • Muslim Putih Emas', file: 'cewek/couple_02_cewek_hijab_putih_emas.png' },
  { pair: 3, gender: 'cowok', theme: 'Couple 03 • Batik Navy Emas', file: 'cowok/couple_03_cowok_batik_navy_emas.png' },
  { pair: 3, gender: 'cewek', theme: 'Couple 03 • Batik Navy Emas', file: 'cewek/couple_03_cewek_batik_navy_emas.png' },
  { pair: 4, gender: 'cowok', theme: 'Couple 04 • Varsity Hijau', file: 'cowok/couple_04_cowok_varsity_hijau.png' },
  { pair: 4, gender: 'cewek', theme: 'Couple 04 • Varsity Hijau', file: 'cewek/couple_04_cewek_varsity_hijau.png' },
  { pair: 5, gender: 'cowok', theme: 'Couple 05 • Hoodie Biru', file: 'cowok/couple_05_cowok_hoodie_biru_headphone.png' },
  { pair: 5, gender: 'cewek', theme: 'Couple 05 • Hoodie Biru', file: 'cewek/couple_05_cewek_hoodie_biru_headphone.png' },
  { pair: 6, gender: 'cowok', theme: 'Couple 06 • Kardigan Terakota', file: 'cowok/couple_06_cowok_kardigan_terakota.png' },
  { pair: 6, gender: 'cewek', theme: 'Couple 06 • Kardigan Terakota', file: 'cewek/couple_06_cewek_kardigan_terakota_baret.png' },
  { pair: 7, gender: 'cowok', theme: 'Couple 07 • Wisuda Tahfidz', file: 'cowok/couple_07_cowok_toga_wisuda.png' },
  { pair: 7, gender: 'cewek', theme: 'Couple 07 • Wisuda Tahfidz', file: 'cewek/couple_07_cewek_hijab_toga_wisuda.png' },
  { pair: 8, gender: 'cowok', theme: 'Couple 08 • Denim Mustard', file: 'cowok/couple_08_cowok_jaket_denim_mustard.png' },
  { pair: 8, gender: 'cewek', theme: 'Couple 08 • Denim Mustard', file: 'cewek/couple_08_cewek_jaket_denim_mustard.png' },
  { pair: 9, gender: 'cowok', theme: 'Couple 09 • Blazer Marun', file: 'cowok/couple_09_cowok_blazer_marun.png' },
  { pair: 9, gender: 'cewek', theme: 'Couple 09 • Blazer Marun', file: 'cewek/couple_09_cewek_blazer_marun.png' },
  { pair: 10, gender: 'cowok', theme: 'Couple 10 • Muslim Toska', file: 'cowok/couple_10_cowok_kurta_toska_peci_putih.png' },
  { pair: 10, gender: 'cewek', theme: 'Couple 10 • Muslim Toska', file: 'cewek/couple_10_cewek_hijab_toska.png' }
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
  guruAvatarCode: '',
  sekolah: '',
  alamat: '',
  kelas: '1 H',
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
  uiFont: 'default',
  arabFont: 'default',
  tblFontSize: 13,
  cellWidth: 44,
  guideFontSize: 14,
  bgHeader: 2,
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
  cloudMedia: {
    logo: '',
    photo: '',
    ttdGuru: '',
    ttdKepsek: '',
    studentCustomPhotos: {}
  },
  updatedAt: 0,
  deviceId: DEVICE_ID
};

let localMedia = {
  logo: '',
  photo: '',
  ttdGuru: '',
  ttdKepsek: '',
  studentPhotos: {},
  customUiFontData: '',
  customUiFontName: '',
  customArabFontData: '',
  customArabFontName: ''
};

// Cache Offline di Memori + IndexedDB (Hemat Egress Server)
let avatarBlobCache = {};
let mushafSurahCache = {};
let institutionMetaCache = null;

let currentDate = getTodayYMD();
let undoStack = [];
let isPeerReadOnlyMode = false;
let isPimpinanMode = false;
let pimpinanClassesCache = [];
let currentLeaderAccount = null;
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

function getAvatarImageSrc(relFile) {
  if (!relFile) return '';
  if (avatarBlobCache && avatarBlobCache[relFile]) {
    return avatarBlobCache[relFile];
  }
  return 'assets/avatars/' + relFile;
}

function getStudentPhotoSrc(st) {
  if (!st) return '';
  if (localMedia.studentPhotos && localMedia.studentPhotos[st.id]) {
    return localMedia.studentPhotos[st.id];
  }
  if (st.avatarCode) {
    return getAvatarImageSrc(st.avatarCode);
  }
  return '';
}

function getGuruPhotoSrc() {
  if (localMedia.photo) return localMedia.photo;
  if (state.guruAvatarCode) return getAvatarImageSrc(state.guruAvatarCode);
  return '';
}

// ==========================================
// FUNGSI BANTU TANGGAL, TEKS, PIN, MODAL, TEMA & FONT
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

function terapkanFontKustom() {
  const uiChoice = state.uiFont || 'default';
  const arabChoice = state.arabFont || 'default';

  const webFonts = [];
  if (['Poppins', 'Nunito', 'Merriweather'].includes(uiChoice)) {
    webFonts.push(uiChoice.replace(/\s+/g, '+') + ':wght@400;600;700;800');
  }
  if (['Scheherazade New', 'Noto Naskh Arabic', 'Lateef'].includes(arabChoice)) {
    webFonts.push(arabChoice.replace(/\s+/g, '+') + ':wght@400;700');
  }

  let linkEl = document.getElementById('dynamicWebFontLink');
  if (webFonts.length > 0) {
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.id = 'dynamicWebFontLink';
      linkEl.rel = 'stylesheet';
      document.head.appendChild(linkEl);
    }
    linkEl.href = `https://fonts.googleapis.com/css2?${webFonts.map(f => 'family=' + f).join('&')}&display=swap`;
  }

  let fontFaceRules = '';
  let uiFamily = `'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
  let arabFamily = `'Amiri', 'Scheherazade New', 'Traditional Arabic', serif`;

  if (uiChoice === 'custom' && localMedia.customUiFontData) {
    fontFaceRules += `
      @font-face {
        font-family: 'CustomUserUiFont';
        src: url('${localMedia.customUiFontData}');
        font-display: swap;
      }
    `;
    uiFamily = `'CustomUserUiFont', 'Segoe UI', Roboto, sans-serif`;
  } else if (uiChoice !== 'default' && uiChoice !== 'custom') {
    uiFamily = `'${uiChoice}', 'Segoe UI', Roboto, sans-serif`;
  }

  if (arabChoice === 'custom' && localMedia.customArabFontData) {
    fontFaceRules += `
      @font-face {
        font-family: 'CustomUserArabFont';
        src: url('${localMedia.customArabFontData}');
        font-display: swap;
      }
    `;
    arabFamily = `'CustomUserArabFont', 'Amiri', serif`;
  } else if (arabChoice !== 'default' && arabChoice !== 'custom') {
    arabFamily = `'${arabChoice}', 'Amiri', serif`;
  }

  let styleEl = document.getElementById('dynamicCustomFontStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamicCustomFontStyle';
    document.head.appendChild(styleEl);
  }

  styleEl.textContent = `
    ${fontFaceRules}
    body, button, input, select, textarea, .modal-box, .sheet-wrap {
      font-family: ${uiFamily} !important;
    }
    .ayat-reader-box, .ayat-verse-item, .khat-arab-preview {
      font-family: ${arabFamily} !important;
    }
  `;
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

  terapkanFontKustom();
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
