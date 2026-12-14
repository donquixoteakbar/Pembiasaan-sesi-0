// ==========================================
// BANK PRESET METODE UMMI LENGKAP (JUZ 1 - 30)
// ==========================================
const UMMI_JUZ_DATA = {
  1: [
    { name: "Al-Fatihah", ranges: ["1-7"] },
    { name: "Al-Baqarah", ranges: ["1-25", "26-43", "44-59", "60-74", "75-91", "92-105", "106-123", "124-141"] }
  ],
  2: [
    { name: "Al-Baqarah", ranges: ["142-157", "158-176", "177-188", "189-202", "203-218", "219-232", "233-242", "243-252"] }
  ],
  3: [
    { name: "Al-Baqarah", ranges: ["253-262", "263-271", "272-286"] },
    { name: "Ali 'Imran", ranges: ["1-14", "15-32", "33-51", "52-74", "75-92"] }
  ],
  4: [
    { name: "Ali 'Imran", ranges: ["93-112", "113-132", "133-152", "153-170", "171-185", "186-200"] },
    { name: "An-Nisa'", ranges: ["1-11", "12-23"] }
  ],
  5: [
    { name: "An-Nisa'", ranges: ["24-35", "36-57", "58-73", "74-87", "88-99", "100-113", "114-134", "135-147"] }
  ],
  6: [
    { name: "An-Nisa'", ranges: ["148-162", "163-176"] },
    { name: "Al-Ma'idah", ranges: ["1-11", "12-26", "27-40", "41-50", "51-66", "67-81"] }
  ],
  7: [
    { name: "Al-Ma'idah", ranges: ["82-96", "97-108", "109-120"] },
    { name: "Al-An'am", ranges: ["1-18", "19-35", "36-58", "59-73", "74-94", "95-110"] }
  ],
  8: [
    { name: "Al-An'am", ranges: ["111-126", "127-140", "141-150", "151-165"] },
    { name: "Al-A'raf", ranges: ["1-30", "31-46", "47-64", "65-87"] }
  ],
  9: [
    { name: "Al-A'raf", ranges: ["88-116", "117-141", "142-155", "156-170", "171-188", "189-206"] },
    { name: "Al-Anfal", ranges: ["1-21", "22-40"] }
  ],
  10: [
    { name: "Al-Anfal", ranges: ["41-60", "61-75"] },
    { name: "At-Taubah", ranges: ["1-18", "19-33", "34-45", "46-59", "60-74", "75-92"] }
  ],
  11: [
    { name: "At-Taubah", ranges: ["93-110", "111-129"] },
    { name: "Yunus", ranges: ["1-25", "26-52", "53-70", "71-89", "90-109"] },
    { name: "Hud", ranges: ["1-5"] }
  ],
  12: [
    { name: "Hud", ranges: ["6-23", "24-40", "41-60", "61-83", "84-107", "108-123"] },
    { name: "Yusuf", ranges: ["1-29", "30-52"] }
  ],
  13: [
    { name: "Yusuf", ranges: ["53-76", "77-100", "101-111"] },
    { name: "Ar-Ra'd", ranges: ["1-18", "19-34", "35-43"] },
    { name: "Ibrahim", ranges: ["1-27", "28-52"] }
  ],
  14: [
    { name: "Al-Hijr", ranges: ["1-49", "50-99"] },
    { name: "An-Nahl", ranges: ["1-29", "30-50", "51-74", "75-89", "90-110", "111-128"] }
  ],
  15: [
    { name: "Al-Isra'", ranges: ["1-22", "23-49", "50-69", "70-98", "99-111"] },
    { name: "Al-Kahf", ranges: ["1-31", "32-59", "60-74"] }
  ],
  16: [
    { name: "Al-Kahf", ranges: ["75-98", "99-110"] },
    { name: "Maryam", ranges: ["1-58", "59-98"] },
    { name: "Taha", ranges: ["1-54", "55-82", "83-113", "114-135"] }
  ],
  17: [
    { name: "Al-Anbiya'", ranges: ["1-28", "29-50", "51-81", "82-112"] },
    { name: "Al-Hajj", ranges: ["1-18", "19-37", "38-59", "60-78"] }
  ],
  18: [
    { name: "Al-Mu'minun", ranges: ["1-35", "36-74", "75-118"] },
    { name: "An-Nur", ranges: ["1-20", "21-34", "35-52", "53-64"] },
    { name: "Al-Furqan", ranges: ["1-20"] }
  ],
  19: [
    { name: "Al-Furqan", ranges: ["21-52", "53-77"] },
    { name: "Asy-Syu'ara'", ranges: ["1-51", "52-110", "111-180", "181-227"] },
    { name: "An-Naml", ranges: ["1-26", "27-55"] }
  ],
  20: [
    { name: "An-Naml", ranges: ["56-81", "82-93"] },
    { name: "Al-Qasas", ranges: ["1-28", "29-50", "51-75", "76-88"] },
    { name: "Al-'Ankabut", ranges: ["1-25", "26-45"] }
  ],
  21: [
    { name: "Al-'Ankabut", ranges: ["46-69"] },
    { name: "Ar-Rum", ranges: ["1-30", "31-60"] },
    { name: "Luqman", ranges: ["1-21", "22-34"] },
    { name: "As-Sajdah", ranges: ["1-14", "15-30"] },
    { name: "Al-Ahzab", ranges: ["1-30"] }
  ],
  22: [
    { name: "Al-Ahzab", ranges: ["31-50", "51-73"] },
    { name: "Saba'", ranges: ["1-23", "24-54"] },
    { name: "Fatir", ranges: ["1-18", "19-45"] },
    { name: "Yasin", ranges: ["1-27"] }
  ],
  23: [
    { name: "Yasin", ranges: ["28-59", "60-83"] },
    { name: "As-Saffat", ranges: ["1-74", "75-144", "145-182"] },
    { name: "Sad", ranges: ["1-40", "41-88"] },
    { name: "Az-Zumar", ranges: ["1-31"] }
  ],
  24: [
    { name: "Az-Zumar", ranges: ["32-52", "53-75"] },
    { name: "Ghafir", ranges: ["1-20", "21-40", "41-65", "66-85"] },
    { name: "Fussilat", ranges: ["1-24", "25-46"] }
  ],
  25: [
    { name: "Fussilat", ranges: ["47-54"] },
    { name: "Asy-Syura", ranges: ["1-26", "27-53"] },
    { name: "Az-Zukhruf", ranges: ["1-35", "36-67", "68-89"] },
    { name: "Ad-Dukhan", ranges: ["1-59"] },
    { name: "Al-Jasiyah", ranges: ["1-37"] }
  ],
  26: [
    { name: "Al-Ahqaf", ranges: ["1-20", "21-35"] },
    { name: "Muhammad", ranges: ["1-19", "20-38"] },
    { name: "Al-Fath", ranges: ["1-17", "18-29"] },
    { name: "Al-Hujurat", ranges: ["1-18"] },
    { name: "Qaf", ranges: ["1-45"] },
    { name: "Az-Zariyat", ranges: ["1-30"] }
  ],
  27: [
    { name: "Az-Zariyat", ranges: ["31-60"] },
    { name: "At-Tur", ranges: ["1-49"] },
    { name: "An-Najm", ranges: ["1-62"] },
    { name: "Al-Qamar", ranges: ["1-55"] },
    { name: "Ar-Rahman", ranges: ["1-36", "37-78"] },
    { name: "Al-Waqi'ah", ranges: ["1-40", "41-96"] },
    { name: "Al-Hadid", ranges: ["1-29"] }
  ],
  28: [
    { name: "Al-Mujadilah", ranges: ["1-11", "12-22"] },
    { name: "Al-Hasyr", ranges: ["1-10", "11-24"] },
    { name: "Al-Mumtahanah", ranges: ["1-13"] },
    { name: "As-Saff", ranges: ["1-14"] },
    { name: "Al-Jumu'ah", ranges: ["1-11"] },
    { name: "Al-Munafiqun", ranges: ["1-11"] },
    { name: "At-Taghabun", ranges: ["1-18"] },
    { name: "At-Talaq", ranges: ["1-12"] },
    { name: "At-Tahrim", ranges: ["1-12"] }
  ],
  29: [
    { name: "Al-Mulk", ranges: ["1-14", "15-30"] },
    { name: "Al-Qalam", ranges: ["1-33", "34-52"] },
    { name: "Al-Haqqah", ranges: ["1-34", "35-52"] },
    { name: "Al-Ma'arij", ranges: ["1-28", "29-44"] },
    { name: "Nuh", ranges: ["1-28"] },
    { name: "Al-Jinn", ranges: ["1-14", "15-28"] },
    { name: "Al-Muzzammil", ranges: ["1-20"] },
    { name: "Al-Muddassir", ranges: ["1-31", "32-56"] },
    { name: "Al-Qiyamah", ranges: ["1-40"] },
    { name: "Al-Insan", ranges: ["1-18", "19-31"] },
    { name: "Al-Mursalat", ranges: ["1-28", "29-50"] }
  ],
  30: [
    { name: "An-Naba'", ranges: ["1-16", "17-30", "31-40"] },
    { name: "An-Nazi'at", ranges: ["1-15", "16-33", "34-46"] },
    { name: "'Abasa", ranges: ["1-16", "17-32", "33-42"] },
    { name: "At-Takwir", ranges: ["1-14", "15-29"] },
    { name: "Al-Infitar", ranges: ["1-19"] },
    { name: "Al-Mutaffifin", ranges: ["1-17", "18-36"] },
    { name: "Al-Insyiqaq", ranges: ["1-25"] },
    { name: "Al-Buruj", ranges: ["1-22"] },
    { name: "At-Tariq", ranges: ["1-17"] },
    { name: "Al-A'la", ranges: ["1-19"] },
    { name: "Al-Ghasyiyah", ranges: ["1-26"] },
    { name: "Al-Fajr", ranges: ["1-14", "15-30"] },
    { name: "Al-Balad", ranges: ["1-20"] },
    { name: "Asy-Syams", ranges: ["1-15"] },
    { name: "Al-Lail", ranges: ["1-21"] },
    { name: "Ad-Duha", ranges: ["1-11"] },
    { name: "Asy-Syarh", ranges: ["1-8"] },
    { name: "At-Tin", ranges: ["1-8"] },
    { name: "Al-'Alaq", ranges: ["1-19"] },
    { name: "Al-Qadr", ranges: ["1-5"] },
    { name: "Al-Bayyinah", ranges: ["1-8"] },
    { name: "Az-Zalzalah", ranges: ["1-8"] },
    { name: "Al-'Adiyat", ranges: ["1-11"] },
    { name: "Al-Qari'ah", ranges: ["1-11"] },
    { name: "At-Takasur", ranges: ["1-8"] },
    { name: "Al-'Asr", ranges: ["1-3"] },
    { name: "Al-Humazah", ranges: ["1-9"] },
    { name: "Al-Fil", ranges: ["1-5"] },
    { name: "Quraisy", ranges: ["1-4"] },
    { name: "Al-Ma'un", ranges: ["1-7"] },
    { name: "Al-Kausar", ranges: ["1-3"] },
    { name: "Al-Kafirun", ranges: ["1-6"] },
    { name: "An-Nasr", ranges: ["1-3"] },
    { name: "Al-Lahab", ranges: ["1-5"] },
    { name: "Al-Ikhlas", ranges: ["1-4"] },
    { name: "Al-Falaq", ranges: ["1-5"] },
    { name: "An-Nas", ranges: ["1-6"] }
  ]
};

// ==========================================
// PENCARIAN NOMOR SURAH & PARSING RENTANG AYAT
// ==========================================
function normalisasiNamaSurah(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/^(qs\.?|surah|surat)\s+/i, '')
    .replace(/[^a-z0-9]/g, '');
}

function cariNomorSurah(surahName) {
  const numDirect = parseInt(surahName, 10);
  if (!isNaN(numDirect) && numDirect >= 1 && numDirect <= 114) return numDirect;

  const target = normalisasiNamaSurah(surahName);
  if (!target) return null;

  const exact = SURAH_META.find(m => normalisasiNamaSurah(m.name) === target);
  if (exact) return exact.n;

  const partial = SURAH_META.find(m =>
    normalisasiNamaSurah(m.name).includes(target) || target.includes(normalisasiNamaSurah(m.name))
  );
  return partial ? partial.n : null;
}

function parseRentangAyat(rangeStr, maxAyat = 286) {
  const clean = String(rangeStr || '').trim();
  const m = clean.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (m) {
    const start = Math.max(1, parseInt(m[1], 10));
    const end = Math.min(maxAyat, Math.max(start, parseInt(m[2], 10)));
    return { start, end };
  }
  const single = parseInt(clean, 10);
  if (!isNaN(single) && single >= 1) {
    const clamped = Math.min(maxAyat, single);
    return { start: clamped, end: clamped };
  }
  return { start: 1, end: Math.min(maxAyat, 10) };
}

// ==========================================
// PEWARNAAN HUKUM TAJWID OTOMATIS PADA TEKS ARAB
// ==========================================
function terapkanWarnaTajwid(arabText) {
  let html = escapeHTML(arabText);

  // 1. Lafadz Allah (Jalalah)
  html = html.replace(/(اللَّهِ|اللَّهُ|اللَّهَ|لِلَّهِ)/g, '<span style="color:#b45309; font-weight:700;">$1</span>');

  // 2. Ghunnah (Nun Tasydid / Mim Tasydid)
  html = html.replace(/([نم]ّ[\u064B-\u0652]*)/g, '<span style="color:#15803d;">$1</span>');

  // 3. Qalqalah (ق ط ب ج د berharakat sukun)
  html = html.replace(/([قطبجد]ْ)/g, '<span style="color:#0284c7; font-weight:700;">$1</span>');

  // 4. Mad Wajib / Jaiz (tanda bendera mad ~ \u0653)
  html = html.replace(/([\u0621-\u064A][\u064B-\u0652]*\u0653)/g, '<span style="color:#dc2626;">$1</span>');

  return html;
}

// ==========================================
// STATE & PEMUTAR AUDIO MUROTTAL PER AYAT
// ==========================================
let mushafState = {
  surahNum: 78,
  surahName: "An-Naba'",
  rangeStr: '1-16',
  stId: null,
  surahId: null,
  rIdx: 0,
  tajwidOn: true,
  hideWordsOn: false,
  showIndo: true,
  fontSize: 24,
  revealedWords: {},
  playingGlobalNum: null,
  queueGlobalNums: []
};

let mushafAudioPlayer = null;

function stopMushafAudio() {
  if (mushafAudioPlayer) {
    try {
      mushafAudioPlayer.pause();
      mushafAudioPlayer.src = '';
    } catch (e) {}
    mushafAudioPlayer = null;
  }
  mushafState.playingGlobalNum = null;
  mushafState.queueGlobalNums = [];
  document.querySelectorAll('.mushaf-play-btn').forEach(btn => {
    btn.textContent = '▶️ Dengar';
  });
}

function putarAudioAyat(globalNum, autoNext = false) {
  if (!globalNum) return;

  if (mushafState.playingGlobalNum === globalNum && mushafAudioPlayer && !mushafAudioPlayer.paused) {
    stopMushafAudio();
    return;
  }

  if (mushafAudioPlayer) {
    try { mushafAudioPlayer.pause(); } catch (e) {}
  }

  mushafState.playingGlobalNum = globalNum;
  document.querySelectorAll('.mushaf-play-btn').forEach(btn => {
    const g = Number(btn.getAttribute('data-gnum'));
    btn.textContent = g === globalNum ? '⏹️ Stop' : '▶️ Dengar';
  });

  const url = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalNum}.mp3`;
  mushafAudioPlayer = new Audio(url);
  mushafAudioPlayer.play().catch(() => {
    showToast('⚠️ Audio murottal membutuhkan koneksi internet.', 'error');
    stopMushafAudio();
  });

  mushafAudioPlayer.onended = () => {
    if (autoNext && mushafState.queueGlobalNums.length > 0) {
      const idx = mushafState.queueGlobalNums.indexOf(globalNum);
      if (idx >= 0 && idx + 1 < mushafState.queueGlobalNums.length) {
        putarAudioAyat(mushafState.queueGlobalNums[idx + 1], true);
        return;
      }
    }
    stopMushafAudio();
  };
}

function putarSemuaAyatRentang() {
  const btns = Array.from(document.querySelectorAll('.mushaf-play-btn'));
  const gNums = btns.map(b => Number(b.getAttribute('data-gnum'))).filter(Boolean);
  if (gNums.length === 0) return;
  mushafState.queueGlobalNums = gNums;
  putarAudioAyat(gNums[0], true);
}

// ==========================================
// MODAL UTAMA MUSHAF UTSMANI (CACHE OFFLINE INDEXEDDB)
// ==========================================
async function bukaMushafModal(surahName, rangeStr = '1-10', stId = null, surahId = null, rIdx = 0) {
  const sNum = cariNomorSurah(surahName) || 78;
  const meta = SURAH_META.find(m => m.n === sNum) || SURAH_META[77];

  mushafState.surahNum = sNum;
  mushafState.surahName = meta.name;
  mushafState.rangeStr = rangeStr || `1-${Math.min(10, meta.ayat)}`;
  mushafState.stId = stId;
  mushafState.surahId = surahId;
  mushafState.rIdx = rIdx;
  mushafState.revealedWords = {};

  renderKerangkaMushafModal();
  await muatIsiAyatMushaf();
}

function renderKerangkaMushafModal() {
  const st = mushafState.stId ? (state.students || []).find(x => x.id === mushafState.stId) : null;
  const surahOpts = SURAH_META.map(m =>
    `<option value="${m.n}" ${m.n === mushafState.surahNum ? 'selected' : ''}>${m.n}. ${escapeHTML(m.name)} (${m.ayat} ayat)</option>`
  ).join('');

  let quickGradeBar = '';
  if (st && mushafState.surahId && !isPeerReadOnlyMode) {
    const dayRec = ensureDayHistory(currentDate);
    const curVal = (dayRec.marks || {})[`${st.id}_${mushafState.surahId}_${mushafState.rIdx}`] || '';
    quickGradeBar = `
      <div class="card" style="background:var(--th-surah); border-color:var(--green); padding:9px; margin-bottom:8px;">
        <div style="font-size:11px; font-weight:800; color:var(--th-surah-ink); margin-bottom:6px;">
          🎙️ Nilai Setoran: <b>${escapeHTML(st.name)}</b> (${escapeHTML(mushafState.surahName)} • ${escapeHTML(mushafState.rangeStr)})
        </div>
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px;">
          <button type="button" class="btn-small ${curVal === 'good' ? '' : 'alt'}" style="padding:6px 2px;" onclick="simpanNilaiDariMushaf('good')">✓ Lancar</button>
          <button type="button" class="btn-small ${curVal === 'mid' ? '' : 'alt'}" style="padding:6px 2px;" onclick="simpanNilaiDariMushaf('mid')">B Baik</button>
          <button type="button" class="btn-small ${curVal === 'bad' ? 'danger' : 'alt'}" style="padding:6px 2px;" onclick="simpanNilaiDariMushaf('bad')">-b Ulang</button>
          <button type="button" class="btn-small alt" style="padding:6px 2px;" onclick="simpanNilaiDariMushaf('')">🧹 Hapus</button>
        </div>
      </div>
    `;
  }

  showModal(`📖 Mushaf Tajwid • ${mushafState.surahName}`, `
    ${quickGradeBar}

    <div class="card" style="padding:9px; margin-bottom:8px;">
      <div style="display:flex; gap:6px; margin-bottom:8px;">
        <select id="mushafSurahSelect" class="form-control" style="flex:1.5; padding:7px 9px; font-size:12px;" onchange="gantiSurahDiMushaf(this.value)">
          ${surahOpts}
        </select>
        <input type="text" id="mushafRangeInput" class="form-control" style="flex:0.8; padding:7px 9px; font-size:12px; text-align:center;"
          value="${escapeHTML(mushafState.rangeStr)}" placeholder="1-10" onchange="gantiRentangDiMushaf(this.value)">
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center; justify-content:space-between;">
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn-small ${mushafState.tajwidOn ? '' : 'alt'}" onclick="toggleOpsiMushaf('tajwidOn')">🎨 Tajwid</button>
          <button type="button" class="btn-small ${mushafState.hideWordsOn ? 'edit' : 'alt'}" onclick="toggleOpsiMushaf('hideWordsOn')">🙈 Tutup Kata</button>
          <button type="button" class="btn-small ${mushafState.showIndo ? '' : 'alt'}" onclick="toggleOpsiMushaf('showIndo')">🇮🇩 Terjemah</button>
        </div>
        <div style="display:flex; gap:4px;">
          <button type="button" class="btn-small alt" onclick="ubahUkuranHurufMushaf(-2)">A-</button>
          <button type="button" class="btn-small alt" onclick="ubahUkuranHurufMushaf(2)">A+</button>
        </div>
      </div>

      ${mushafState.tajwidOn ? `
        <div style="display:flex; gap:8px; flex-wrap:wrap; font-size:10px; margin-top:7px; padding-top:6px; border-top:1px dashed var(--line);">
          <span style="color:#15803d; font-weight:800;">● Ghunnah</span>
          <span style="color:#0284c7; font-weight:800;">● Qalqalah</span>
          <span style="color:#dc2626; font-weight:800;">● Mad Wajib/Jaiz</span>
          <span style="color:#b45309; font-weight:800;">● Lafadz Allah</span>
        </div>
      ` : ''}
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <span id="mushafCacheBadge" style="font-size:10px; font-weight:800; color:var(--muted);">Memuat ayat...</span>
      <button type="button" class="btn-small gold" style="background:#d97706;" onclick="putarSemuaAyatRentang()">🔊 Putar Semua Ayat</button>
    </div>

    <div id="mushafVersesContainer">
      <div style="text-align:center; padding:24px; color:var(--muted); font-size:12px;">⏳ Mengambil teks Utsmani...</div>
    </div>
  `, { isMushaf: true });
}

async function muatIsiAyatMushaf() {
  const cont = document.getElementById('mushafVersesContainer');
  const badge = document.getElementById('mushafCacheBadge');
  if (!cont) return;

  const sNum = mushafState.surahNum;
  const meta = SURAH_META.find(m => m.n === sNum) || { ayat: 286 };
  const { start, end } = parseRentangAyat(mushafState.rangeStr, meta.ayat);

  let allVerses = null;
  let fromOfflineCache = false;

  // 1. Cek Cache Offline IndexedDB terlebih dahulu (0 Egress / Tanpa Kuota Internet)
  if (mushafSurahCache && mushafSurahCache[String(sNum)] && Array.isArray(mushafSurahCache[String(sNum)].verses)) {
    allVerses = mushafSurahCache[String(sNum)].verses;
    fromOfflineCache = true;
  } else {
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${sNum}/editions/quran-uthmani,id.indonesian`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const arabAyahs = (json.data && json.data[0] && json.data[0].ayahs) || [];
      const indoAyahs = (json.data && json.data[1] && json.data[1].ayahs) || [];

      allVerses = arabAyahs.map((a, idx) => ({
        num: a.numberInSurah,
        globalNum: a.number,
        arab: a.text,
        indo: indoAyahs[idx] ? indoAyahs[idx].text : ''
      }));

      // Simpan permanen ke IndexedDB agar berikutnya 100% offline
      if (typeof simpanSurahKeCacheMushaf === 'function') {
        await simpanSurahKeCacheMushaf(sNum, allVerses);
      }
    } catch (err) {
      cont.innerHTML = `
        <div class="card" style="text-align:center; color:#b91c1c; font-size:12px;">
          ⚠️ Gagal memuat ayat (${escapeHTML(err.message)}).<br>
          Pastikan perangkat terhubung internet saat membuka surah ini pertama kali agar tersimpan offline.
        </div>
      `;
      if (badge) badge.textContent = 'Offline (Belum tersimpan)';
      return;
    }
  }

  if (badge) {
    badge.textContent = fromOfflineCache
      ? `⚡ Tersimpan Offline (Hemat Kuota) • Ayat ${start}–${end}`
      : `☁️ Diunduh & Disimpan Offline • Ayat ${start}–${end}`;
  }

  const filtered = allVerses.filter(v => v.num >= start && v.num <= end);
  if (filtered.length === 0) {
    cont.innerHTML = `<div class="card" style="text-align:center; font-size:12px; color:var(--muted);">Rentang ayat tidak ditemukan pada surah ini.</div>`;
    return;
  }

  const basmalahBanner = (sNum !== 1 && sNum !== 9 && start === 1)
    ? `<div class="ayat-reader-box" style="text-align:center; font-size:${mushafState.fontSize}px; color:var(--green-dark); padding:10px; margin-bottom:8px; background:#fffdf7; border:1px solid #e5dec9; border-radius:12px;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`
    : '';

  const versesHTML = filtered.map(v => {
    let arabDisplay = '';
    if (mushafState.hideWordsOn) {
      const words = String(v.arab || '').trim().split(/\s+/);
      arabDisplay = words.map((w, wIdx) => {
        const wKey = `${v.num}_${wIdx}`;
        const isMasked = wIdx > 0 && !mushafState.revealedWords[wKey];
        const renderedWord = mushafState.tajwidOn ? terapkanWarnaTajwid(w) : escapeHTML(w);
        if (isMasked) {
          return `<span onclick="bukaKataMushaf('${wKey}')" style="display:inline-block; background:#e2e8f0; color:transparent; border-radius:6px; padding:0 6px; margin:2px; cursor:pointer; user-select:none; border-bottom:2px dashed #94a3b8;">${renderedWord}</span>`;
        }
        return `<span style="margin:0 2px;">${renderedWord}</span>`;
      }).join(' ');
    } else {
      arabDisplay = mushafState.tajwidOn ? terapkanWarnaTajwid(v.arab) : escapeHTML(v.arab);
    }

    return `
      <div class="card" style="background:#fffdf7; border-color:#e5dec9; padding:12px; margin-bottom:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="background:var(--th-surah); color:var(--th-surah-ink); font-size:11px; font-weight:900; padding:3px 9px; border-radius:99px;">
            Ayat ${v.num}
          </span>
          <button type="button" class="btn-small alt mushaf-play-btn" data-gnum="${v.globalNum}"
            onclick="putarAudioAyat(${v.globalNum}, false)">▶️ Dengar</button>
        </div>

        <div class="ayat-verse-item" dir="rtl"
          style="font-size:${mushafState.fontSize}px; line-height:2.05; text-align:right; color:#0f172a;">
          ${arabDisplay}
          <span style="font-size:${Math.max(16, mushafState.fontSize - 4)}px; color:#b45309; margin-right:6px;">﴿${v.num}﴾</span>
        </div>

        ${mushafState.showIndo ? `
          <div style="margin-top:8px; padding-top:7px; border-top:1px dashed #e2e8f0; font-size:12px; color:#475569; line-height:1.5;">
            ${escapeHTML(v.indo)}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  cont.innerHTML = basmalahBanner + versesHTML;
}

function bukaKataMushaf(wKey) {
  mushafState.revealedWords[wKey] = true;
  muatIsiAyatMushaf();
}

function gantiSurahDiMushaf(newSurahNum) {
  stopMushafAudio();
  const sNum = Number(newSurahNum) || 1;
  const meta = SURAH_META.find(m => m.n === sNum) || SURAH_META[0];
  mushafState.surahNum = sNum;
  mushafState.surahName = meta.name;
  mushafState.rangeStr = `1-${Math.min(10, meta.ayat)}`;
  mushafState.revealedWords = {};
  renderKerangkaMushafModal();
  muatIsiAyatMushaf();
}

function gantiRentangDiMushaf(newRange) {
  stopMushafAudio();
  mushafState.rangeStr = String(newRange || '1-10').trim();
  mushafState.revealedWords = {};
  muatIsiAyatMushaf();
}

function toggleOpsiMushaf(prop) {
  mushafState[prop] = !mushafState[prop];
  if (prop === 'hideWordsOn') mushafState.revealedWords = {};
  renderKerangkaMushafModal();
  muatIsiAyatMushaf();
}

function ubahUkuranHurufMushaf(delta) {
  mushafState.fontSize = Math.min(38, Math.max(18, mushafState.fontSize + delta));
  muatIsiAyatMushaf();
}

async function simpanNilaiDariMushaf(val) {
  if (isPeerReadOnlyMode || !mushafState.stId || !mushafState.surahId) return;
  pushUndoSnapshot();
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const oldPct = hitungPersen(mushafState.stId, dayRec.marks, cols.length);

  const key = `${mushafState.stId}_${mushafState.surahId}_${mushafState.rIdx}`;
  if (val) dayRec.marks[key] = val;
  else delete dayRec.marks[key];
  dayRec.touched = true;

  const newPct = hitungPersen(mushafState.stId, dayRec.marks, cols.length);
  renderTabel();
  await saveState(false);

  if (cols.length > 0 && oldPct < 100 && newPct === 100) {
    if (typeof triggerConfetti === 'function') triggerConfetti();
    showToast('👑 MasyaAllah! Santri tuntas MUMTAZ 100%!', 'online');
  } else {
    showToast('✅ Nilai setoran diperbarui!');
  }
  renderKerangkaMushafModal();
  muatIsiAyatMushaf();
}
