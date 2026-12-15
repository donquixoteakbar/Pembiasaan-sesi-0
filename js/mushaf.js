// ==========================================
// MUSHAF AL-QUR'AN UTSMANI, TAJWID, AUDIO & TUTUP KATA (CACHE INDEXEDDB)
// ==========================================
let mushafState = {
  surahNum: 78,
  surahName: "An-Naba'",
  startAyat: 1,
  endAyat: 5,
  tajwidOn: true,
  maskOn: false,
  verses: [],
  stId: null,
  surahId: null,
  rIdx: null
};

let currentMushafAudio = null;
let currentPlayingAyat = null;

function stopMushafAudio() {
  if (currentMushafAudio) {
    try {
      currentMushafAudio.pause();
      currentMushafAudio.src = '';
    } catch (e) {}
    currentMushafAudio = null;
  }
  currentPlayingAyat = null;
  document.querySelectorAll('.btn-audio-ayat').forEach(b => {
    b.textContent = '🔊';
  });
}

function cariNomorSurah(surahName) {
  if (!surahName) return 78;
  const clean = surahName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const found = SURAH_META.find(m => m.name.toLowerCase().replace(/[^a-z0-9]/g, '') === clean);
  if (found) return found.n;
  const partial = SURAH_META.find(m => m.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(clean));
  return partial ? partial.n : 78;
}

function parseRentangAyat(rangeStr, maxAyat) {
  if (!rangeStr) return { start: 1, end: Math.min(5, maxAyat) };
  const parts = String(rangeStr).split('-').map(x => parseInt(x.trim(), 10));
  if (parts.length === 1 && !isNaN(parts[0])) {
    const a = Math.max(1, Math.min(maxAyat, parts[0]));
    return { start: a, end: a };
  }
  const s = !isNaN(parts[0]) ? Math.max(1, Math.min(maxAyat, parts[0])) : 1;
  const e = !isNaN(parts[1]) ? Math.max(s, Math.min(maxAyat, parts[1])) : s;
  return { start: s, end: e };
}

function warnaiTajwidSederhana(arabText) {
  const words = arabText.split(/\s+/);
  return words.map((w, wIdx) => {
    let styled = escapeHTML(w);
    styled = styled.replace(/([\u0646\u0645]\u0651[\u064B-\u0650]?)/g, '<span class="tj-ghunnah">$1</span>');
    styled = styled.replace(/([\u0642\u0637\u0628\u062C\u062F]\u0652)/g, '<span class="tj-qalqalah">$1</span>');
    styled = styled.replace(/([^\s]*\u0653[^\s]*)/g, '<span class="tj-mad">$1</span>');

    if (mushafState.maskOn && wIdx > 0) {
      return `<span class="word-masked" onclick="revealMaskedWord(this)">${styled}</span>`;
    }
    return styled;
  }).join(' ');
}

function revealMaskedWord(el) {
  if (el) el.classList.toggle('revealed');
}

async function bukaMushafModal(surahName, rangeStr, stId = null, surahId = null, rIdx = null) {
  stopMushafAudio();
  const surahNum = cariNomorSurah(surahName);
  const meta = SURAH_META.find(m => m.n === surahNum) || { n: 78, name: surahName, ayat: 40 };
  const parsed = parseRentangAyat(rangeStr, meta.ayat);

  mushafState = {
    surahNum,
    surahName: meta.name,
    startAyat: parsed.start,
    endAyat: parsed.end,
    tajwidOn: mushafState.tajwidOn,
    maskOn: false,
    verses: [],
    stId,
    surahId,
    rIdx
  };

  const stObj = stId ? (state.students || []).find(s => s.id === stId) : null;
  const studentBanner = stObj ? `
    <div class="card" style="background:var(--th-surah); border-color:var(--green); padding:10px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <b style="font-size:12px; color:var(--th-surah-ink);">🎙️ Menyimak: ${escapeHTML(stObj.name)}</b>
        ${!isPeerReadOnlyMode && surahId !== null && rIdx !== null ? `
          <div style="display:flex; gap:4px;">
            <button type="button" class="btn-small" style="background:#16a34a; border-color:#16a34a;" onclick="nilaiLangsungDariMushaf(${stId}, '${escapeHTML(surahId)}', ${rIdx}, 'good')">✓ Lancar</button>
            <button type="button" class="btn-small" style="background:#0284c7; border-color:#0284c7;" onclick="nilaiLangsungDariMushaf(${stId}, '${escapeHTML(surahId)}', ${rIdx}, 'mid')">B Baik</button>
            <button type="button" class="btn-small danger" onclick="nilaiLangsungDariMushaf(${stId}, '${escapeHTML(surahId)}', ${rIdx}, 'bad')">-b Ulang</button>
          </div>
        ` : ''}
      </div>
    </div>
  ` : '';

  showModal(`📖 ${meta.name} (${parsed.start}–${parsed.end})`, `
    ${studentBanner}
    <div style="display:flex; gap:6px; margin-bottom:10px; flex-wrap:wrap;">
      <button type="button" id="btnToggleTajwid" class="btn-small ${mushafState.tajwidOn ? '' : 'alt'}" onclick="toggleMushafTajwid()">🎨 Tajwid: ${mushafState.tajwidOn ? 'ON' : 'OFF'}</button>
      <button type="button" id="btnToggleMask" class="btn-small alt" onclick="toggleMushafMask()">🙈 Tutup Kata: OFF</button>
    </div>

    <div style="font-size:10px; color:var(--muted); margin-bottom:8px; display:flex; gap:10px; flex-wrap:wrap;">
      <span><b style="color:#15803d;">■</b> Ghunnah</span>
      <span><b style="color:#0369a1;">■</b> Qalqalah</span>
      <span><b style="color:#b91c1c;">■</b> Mad Panjang</span>
    </div>

    <div id="mushafContentArea" class="ayat-reader-box" style="text-align:center; direction:ltr; font-family:sans-serif; font-size:13px;">
      ⏳ Memuat ayat Al-Qur'an Utsmani &amp; terjemah...
    </div>
  `, { isMushaf: true });

  await muatAyatMushaf();
}

async function muatAyatMushaf() {
  const area = document.getElementById('mushafContentArea');
  if (!area) return;

  try {
    // 1. Cek cache IndexedDB terlebih dahulu (0 egress & langsung muncul walau offline)
    let cachedSurah = (typeof JurnalMushafCache !== 'undefined')
      ? await JurnalMushafCache.getSurah(mushafState.surahNum)
      : null;

    if (!cachedSurah) {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${mushafState.surahNum}/editions/quran-uthmani,id.indonesian`);
      if (!res.ok) throw new Error('Gagal mengambil data ayat');
      const json = await res.json();
      const arabAyahs = json.data[0].ayahs || [];
      const indoAyahs = json.data[1].ayahs || [];

      cachedSurah = arabAyahs.map((a, idx) => ({
        num: a.numberInSurah,
        globalNum: a.number,
        arab: a.text,
        indo: indoAyahs[idx] ? indoAyahs[idx].text : ''
      }));

      if (typeof JurnalMushafCache !== 'undefined') {
        await JurnalMushafCache.setSurah(mushafState.surahNum, cachedSurah);
      }
    }

    const verses = [];
    for (let i = mushafState.startAyat - 1; i < mushafState.endAyat && i < cachedSurah.length; i++) {
      verses.push(cachedSurah[i]);
    }
    mushafState.verses = verses;
    renderIsiAyatMushaf();
  } catch (e) {
    area.innerHTML = `
      <div style="padding:16px; color:#b91c1c;">
        <b>⚠️ Gagal Memuat Teks Mushaf</b>
        <p style="font-size:12px; color:#475569; margin:6px 0 10px 0;">Pastikan perangkat terhubung ke internet untuk mengunduh ayat Al-Qur'an pertama kali (setelah itu tersimpan permanen di perangkat).</p>
        <button type="button" class="btn-small" onclick="muatAyatMushaf()">🔄 Coba Lagi</button>
      </div>
    `;
  }
}

function renderIsiAyatMushaf() {
  const area = document.getElementById('mushafContentArea');
  if (!area) return;

  if (!mushafState.verses || mushafState.verses.length === 0) {
    area.innerHTML = '<div style="direction:ltr; text-align:center; font-family:sans-serif;">Ayat tidak ditemukan.</div>';
    return;
  }

  const bismillah = (mushafState.surahNum !== 1 && mushafState.surahNum !== 9 && mushafState.startAyat === 1)
    ? `<div style="text-align:center; font-size:22px; color:#0369a1; margin-bottom:10px; border-bottom:1px solid #e5dec9; padding-bottom:6px;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`
    : '';

  const itemsHTML = mushafState.verses.map(v => {
    let arabClean = v.arab;
    if (mushafState.surahNum !== 1 && v.num === 1) {
      arabClean = arabClean.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '');
    }

    const arabRendered = mushafState.tajwidOn
      ? warnaiTajwidSederhana(arabClean)
      : (mushafState.maskOn
          ? arabClean.split(/\s+/).map((w, idx) => idx === 0 ? escapeHTML(w) : `<span class="word-masked" onclick="revealMaskedWord(this)">${escapeHTML(w)}</span>`).join(' ')
          : escapeHTML(arabClean));

    return `
      <div class="ayat-verse-item">
        <div style="font-size:25px; line-height:2.25;">
          ${arabRendered}
          <span class="ayat-num-badge">﴿${v.num}﴾</span>
        </div>
        <div style="direction:ltr; text-align:left; font-family:sans-serif; font-size:12px; color:#475569; line-height:1.5; margin-top:4px; display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <span><b>${v.num}.</b> ${escapeHTML(v.indo)}</span>
          <button type="button" id="btnAudio_${v.globalNum}" class="btn-small alt btn-audio-ayat" style="flex-shrink:0; padding:4px 8px;" onclick="playMushafAudio(${v.globalNum})">🔊</button>
        </div>
      </div>
    `;
  }).join('');

  area.innerHTML = bismillah + itemsHTML;
}

function toggleMushafTajwid() {
  mushafState.tajwidOn = !mushafState.tajwidOn;
  const btn = document.getElementById('btnToggleTajwid');
  if (btn) {
    btn.className = 'btn-small ' + (mushafState.tajwidOn ? '' : 'alt');
    btn.textContent = `🎨 Tajwid: ${mushafState.tajwidOn ? 'ON' : 'OFF'}`;
  }
  renderIsiAyatMushaf();
}

function toggleMushafMask() {
  mushafState.maskOn = !mushafState.maskOn;
  const btn = document.getElementById('btnToggleMask');
  if (btn) {
    btn.className = 'btn-small ' + (mushafState.maskOn ? '' : 'alt');
    btn.textContent = `🙈 Tutup Kata: ${mushafState.maskOn ? 'ON' : 'OFF'}`;
  }
  renderIsiAyatMushaf();
  if (mushafState.maskOn) {
    showToast('🙈 Ketuk kotak abu-abu pada kata Arab untuk mengintip sambungan ayat!');
  }
}

function playMushafAudio(globalAyahNum) {
  const btn = document.getElementById(`btnAudio_${globalAyahNum}`);
  if (currentPlayingAyat === globalAyahNum && currentMushafAudio) {
    stopMushafAudio();
    return;
  }
  stopMushafAudio();
  currentPlayingAyat = globalAyahNum;
  if (btn) btn.textContent = '⏸️';

  const audio = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNum}.mp3`);
  currentMushafAudio = audio;
  audio.play().catch(() => {
    showToast('Gagal memutar audio murottal (cek koneksi).', 'error');
    stopMushafAudio();
  });
  audio.onended = () => {
    stopMushafAudio();
  };
}

async function nilaiLangsungDariMushaf(stId, surahId, rIdx, val) {
  if (isPeerReadOnlyMode) return;
  pushUndoSnapshot();
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const oldPct = hitungPersen(stId, dayRec.marks, cols.length);

  dayRec.marks[`${stId}_${surahId}_${rIdx}`] = val;
  dayRec.touched = true;

  const newPct = hitungPersen(stId, dayRec.marks, cols.length);
  tutupModal();
  renderTabel();
  await saveState(false);

  if (cols.length > 0 && oldPct < 100 && newPct === 100) {
    if (typeof triggerConfetti === 'function') triggerConfetti();
    showToast('👑 MasyaAllah! Santri tuntas MUMTAZ 100%!', 'online');
  } else {
    showToast('✅ Nilai setoran berhasil disimpan!');
  }
}
