// ==========================================
// AL-QUR'AN MUSHAF 15 BARIS OFFLINE (v3.0.5)
// Penyimpanan: IndexedDB lokal khusus (JurnalQuran15DB) — 0% ke Cloudflare.
// Jika HP hilang / ganti perangkat, silakan unduh ulang Juz yang dibutuhkan.
// ==========================================
(function initQuranMushaf15Module() {
  const DB_NAME = 'JurnalQuran15DB';
  const DB_STORE = 'juz_store';
  const PREF_KEY = 'jhp_quran15_prefs';
  const LAST_KEY = 'jhp_quran15_last';

  // Rentang halaman Mushaf standar 604 halaman per Juz (1..30)
  const JUZ_START_PAGE = [
    1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
    201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
    402, 422, 442, 462, 482, 502, 522, 542, 562, 582
  ];

  // Halaman awal ringkas tiap Juz untuk label navigasi
  const FONT_OPTIONS = {
    cordoba: { label: 'Cordoba', css: "'Scheherazade New', 'Amiri', 'Noto Naskh Arabic', serif" },
    utsmani: { label: 'Utsmani', css: "'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', serif" },
    naskh: { label: 'Naskh', css: "'Noto Naskh Arabic', 'Amiri', serif" }
  };

  // Bismillah dengan Alif biasa (tanpa tanda kepala shad Alef Wasla yang kerap disangka sukun)
  const BISMILLAH_TXT = '\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u0651\u064E\u0647\u0650 \u0627\u0644\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0670\u0646\u0650 \u0627\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650';
  const ARABIC_DIGITS = ['\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669'];

  // Ringkasan 114 surah: [arti bahasa Indonesia, jumlah ayat]
  const SURAH_INFO_ID = {
    1:['Pembukaan',7],2:['Sapi Betina',286],3:['Keluarga Imran',200],4:['Wanita',176],5:['Hidangan',120],6:['Binatang Ternak',165],
    7:['Tempat Tertinggi',206],8:['Rampasan Perang',75],9:['Pengampunan',129],10:['Nabi Yunus',109],11:['Nabi Hud',123],12:['Nabi Yusuf',111],
    13:['Guruh',43],14:['Nabi Ibrahim',52],15:['Gunung Al-Hijr',99],16:['Lebah',128],17:['Memperjalankan Malam',111],18:['Penghuni Gua',110],
    19:['Maryam',98],20:['Taha',135],21:['Para Nabi',112],22:['Haji',78],23:['Orang-orang Mukmin',118],24:['Cahaya',64],
    25:['Pembeda',77],26:['Para Penyair',227],27:['Semut',93],28:['Kisah-kisah',88],29:['Laba-laba',69],30:['Bangsa Romawi',60],
    31:['Luqman',34],32:['Sujud',30],33:['Golongan yang Bersekutu',73],34:['Kaum Saba\'',54],35:['Pencipta',45],36:['Yasin',83],
    37:['Barisan-barisan',182],38:['Sad',88],39:['Rombongan',75],40:['Maha Pengampun',85],41:['Yang Dijelaskan',54],42:['Musyawarah',53],
    43:['Perhiasan',89],44:['Kabut',59],45:['Yang Berlutut',37],46:['Bukit-bukit Pasir',35],47:['Nabi Muhammad',38],48:['Kemenangan',29],
    49:['Kamar-kamar',18],50:['Qaf',45],51:['Angin yang Menerbangkan',60],52:['Bukit',49],53:['Bintang',62],54:['Bulan',55],
    55:['Yang Maha Pemurah',78],56:['Hari Kiamat',96],57:['Besi',29],58:['Wanita yang Mengajukan Gugatan',22],59:['Pengusiran',24],60:['Wanita yang Diuji',13],
    61:['Satu Barisan',14],62:['Hari Jum\'at',11],63:['Orang-orang Munafik',11],64:['Hari Dinampakkan Kesalahan',18],65:['Talak',12],66:['Mengharamkan',12],
    67:['Kerajaan',30],68:['Pena',52],69:['Hari Kiamat',52],70:['Tempat Naik',44],71:['Nabi Nuh',28],72:['Jin',28],
    73:['Orang yang Berselimut',20],74:['Orang yang Berkemul',56],75:['Hari Kiamat',40],76:['Manusia',31],77:['Malaikat yang Diutus',50],78:['Berita Besar',40],
    79:['Malaikat yang Mencabut',46],80:['Ia Bermuka Masam',42],81:['Menggulung',29],82:['Terbelah',19],83:['Orang-orang yang Curang',36],84:['Terbelah',25],
    85:['Gugusan Bintang',22],86:['Yang Datang di Malam Hari',17],87:['Yang Paling Tinggi',19],88:['Hari Pembalasan',26],89:['Fajar',30],90:['Negeri',20],
    91:['Matahari',15],92:['Malam',21],93:['Waktu Dhuha',11],94:['Melapangkan',8],95:['Buah Tin',8],96:['Segumpal Darah',19],
    97:['Kemuliaan',5],98:['Pembuktian',8],99:['Kegoncangan',8],100:['Berlari Kencang',11],101:['Hari Kiamat',11],102:['Bermegah-megahan',8],
    103:['Masa',3],104:['Pengumpat',9],105:['Gajah',5],106:['Suku Quraisy',4],107:['Barang-barang Berguna',7],108:['Nikmat yang Berlimpah',3],
    109:['Orang-orang Kafir',6],110:['Pertolongan',3],111:['Gejolak Api',5],112:['Ikhlas',4],113:['Waktu Subuh',5],114:['Manusia',6]
  };

  let _db = null;
  let _overlayEl = null;
  let _view = 'reader'; // 'reader' | 'manager'
  let _currentPage = 1;
  let _downloadingJuz = null;
  let _savedIndex = {}; // { [juzNum]: { savedAt, bytes, pages } }
  let _prefs = _loadPrefs();
  let _touchStartX = 0;

  function _toArabicNum(n) {
    return String(n).replace(/\d/g, d => ARABIC_DIGITS[Number(d)] || d);
  }

  function _esc(s) {
    if (typeof escapeHTML === 'function') return escapeHTML(String(s || ''));
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function _getJuzBounds(juzNum) {
    const j = Math.max(1, Math.min(30, Number(juzNum) || 1));
    const start = JUZ_START_PAGE[j - 1];
    const end = j < 30 ? JUZ_START_PAGE[j] - 1 : 604;
    return { juz: j, start, end };
  }

  function _findJuzByPage(pageNum) {
    const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
    for (let i = JUZ_START_PAGE.length - 1; i >= 0; i--) {
      if (p >= JUZ_START_PAGE[i]) return i + 1;
    }
    return 1;
  }

  function _getSurahName(surahNum) {
    if (typeof SURAH_META !== 'undefined' && Array.isArray(SURAH_META)) {
      const m = SURAH_META.find(x => Number(x.n) === Number(surahNum));
      if (m) return m.name;
    }
    return 'Surah ' + surahNum;
  }

  // Hilangkan tanda Alef Wasla (ٱ) yang kerap menyerupai sukun agar tidak membingungkan pembaca
  function _cleanQuranText(txt) {
    return String(txt || '').replace(/\u0671/g, '\u0627');
  }

  function _surahBannerHTML(surahNum) {
    const n = Number(surahNum) || 1;
    const name = _getSurahName(n);
    const info = SURAH_INFO_ID[n] || ['', 0];
    const metaAyat = (typeof SURAH_META !== 'undefined' && Array.isArray(SURAH_META))
      ? ((SURAH_META.find(x => Number(x.n) === n) || {}).ayat || 0)
      : 0;
    const ayatCount = info[1] || metaAyat;
    const meaning = info[0] || '';
    const subParts = [];
    if (meaning) subParts.push(meaning);
    if (ayatCount) subParts.push(ayatCount + ' Ayat');
    return `<div class="q15-surah-head" dir="ltr">
      <span class="q15-surah-title">Surah ke-${n} &bull; ${_esc(name)}</span>
      ${subParts.length ? `<span class="q15-surah-meta">${_esc(subParts.join(' • '))}</span>` : ''}
    </div>`;
  }

  // Samakan & kunci SATU ukuran khat untuk seluruh 15 baris agar serasi dan tidak terpotong.
  // Pembesaran/pengecilan memakai zoom halaman menyeluruh (proporsional).
  function _applyZoomTransform() {
    if (!_overlayEl) return;
    const viewport = _overlayEl.querySelector('.q15-zoom-viewport');
    const sizer = _overlayEl.querySelector('.q15-zoom-sizer');
    const frame = _overlayEl.querySelector('.q15-page-frame');
    if (!viewport || !sizer || !frame) return;

    const zoom = Math.max(0.8, Math.min(2.2, Number(_prefs.zoom) || 1));
    const baseW = Math.min(540, Math.max(260, viewport.clientWidth - 2));
    frame.style.width = baseW + 'px';
    frame.style.transformOrigin = 'top left';
    frame.style.transform = zoom === 1 ? 'none' : `scale(${zoom})`;

    const baseH = frame.offsetHeight || 560;
    sizer.style.width = Math.ceil(baseW * zoom) + 'px';
    sizer.style.height = Math.ceil(baseH * zoom) + 'px';
  }

  function _autoFitMushafLines() {
    if (!_overlayEl) return;
    const apply = () => {
      if (!_overlayEl) return;
      const linesWrap = _overlayEl.querySelector('.q15-lines');
      const lines = _overlayEl.querySelectorAll('.q15-line:not(.q15-line-wrap)');
      if (!linesWrap || !lines.length) {
        _applyZoomTransform();
        return;
      }

      // Reset dulu agar pengukuran lebar asli seragam
      const basePx = 22;
      linesWrap.style.setProperty('--q15-locked-size', basePx + 'px');
      lines.forEach(line => {
        line.classList.remove('q15-line-autofit-wrap');
        line.style.fontSize = '';
      });

      const boxW = linesWrap.clientWidth;
      if (boxW && boxW >= 40) {
        let minRatio = 1;
        lines.forEach(line => {
          const sw = line.scrollWidth;
          if (sw > boxW + 1) {
            const r = (boxW - 6) / sw;
            if (r < minRatio) minRatio = r;
          }
        });
        // Kunci SATU ukuran font untuk SEMUA baris di halaman ini
        const lockedPx = Math.max(13, Math.floor(basePx * minRatio * 10) / 10);
        linesWrap.style.setProperty('--q15-locked-size', lockedPx + 'px');

        // Jika font Arab tetap sedikit melebihi batas pada layar sangat sempit, lakukan pass ke-2 seragam
        let minRatio2 = 1;
        lines.forEach(line => {
          const sw = line.scrollWidth;
          if (sw > boxW + 1) {
            const r = (boxW - 6) / sw;
            if (r < minRatio2) minRatio2 = r;
          }
        });
        if (minRatio2 < 0.995) {
          const lockedPx2 = Math.max(12, Math.floor(lockedPx * minRatio2 * 10) / 10);
          linesWrap.style.setProperty('--q15-locked-size', lockedPx2 + 'px');
        }
      }
      _applyZoomTransform();
    };
    requestAnimationFrame(() => {
      apply();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(apply).catch(() => {});
      }
    });
  }

  function _loadPrefs() {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const zoomNum = Number(parsed.zoom);
      return {
        font: FONT_OPTIONS[parsed.font] ? parsed.font : 'cordoba',
        size: 22,
        zoom: Number.isFinite(zoomNum) ? Math.max(0.8, Math.min(2.2, zoomNum)) : 1,
        theme: ['day', 'sepia', 'night'].includes(parsed.theme) ? parsed.theme : 'day'
      };
    } catch (e) {
      return { font: 'cordoba', size: 22, zoom: 1, theme: 'day' };
    }
  }

  function _savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(_prefs)); } catch (e) {}
  }

  function _loadLastPage() {
    try {
      const n = Number(localStorage.getItem(LAST_KEY));
      if (n >= 1 && n <= 604) return n;
    } catch (e) {}
    return 582; // Default Juz 30 (sering dipakai untuk Tahfidz sekolah)
  }

  function _saveLastPage(pageNum) {
    try { localStorage.setItem(LAST_KEY, String(pageNum)); } catch (e) {}
  }

  function _openDB() {
    if (_db) return Promise.resolve(_db);
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('Browser tidak mendukung IndexedDB')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: 'juz' });
        }
      };
      req.onsuccess = (e) => { _db = e.target.result; resolve(_db); };
      req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB Al-Qur\'an'));
    });
  }

  async function _dbPutJuz(record) {
    const db = await _openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan Juz'));
    });
  }

  async function _dbGetJuz(juzNum) {
    const db = await _openDB();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get(Number(juzNum));
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  async function _dbDeleteJuz(juzNum) {
    const db = await _openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(Number(juzNum));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Gagal menghapus Juz'));
    });
  }

  async function _refreshSavedIndex() {
    _savedIndex = {};
    try {
      const db = await _openDB();
      await new Promise((resolve) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).getAll();
        req.onsuccess = () => {
          (req.result || []).forEach(rec => {
            if (rec && rec.juz) {
              _savedIndex[rec.juz] = {
                savedAt: rec.savedAt || Date.now(),
                bytes: rec.bytes || 0,
                pageCount: Object.keys(rec.pages || {}).length,
                mode: rec.mode || 'line15'
              };
            }
          });
          resolve();
        };
        req.onerror = () => resolve();
      });
    } catch (e) {}
  }

  // Jalur utama: data per kata & line_number asli Mushaf 15 baris (pages 1..604)
  async function _fetchJuzLineByLine(juzNum) {
    const pages = {};
    let pageIdx = 1;
    let totalPages = 1;

    while (pageIdx <= totalPages) {
      const url = `https://api.quran.com/api/v4/verses/by_juz/${juzNum}?words=true&mushaf=4&word_fields=text_uthmani,line_number,page_number&per_page=300&page=${pageIdx}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const verses = Array.isArray(data.verses) ? data.verses : [];
      if (verses.length === 0 && pageIdx === 1) throw new Error('Data ayat kosong');

      verses.forEach(v => {
        const verseKey = String(v.verse_key || '');
        const kp = verseKey.split(':');
        const surahNum = Number(kp[0]) || 1;
        const ayahNum = Number(kp[1]) || 1;
        const words = Array.isArray(v.words) ? v.words : [];

        words.forEach(w => {
          const pNum = Number(w.page_number) || Number(v.page_number) || 1;
          const lNum = Math.max(1, Math.min(15, Number(w.line_number) || 1));
          if (!pages[pNum]) pages[pNum] = { lines: {}, surahs: [] };
          if (!pages[pNum].surahs.includes(surahNum)) pages[pNum].surahs.push(surahNum);
          if (!pages[pNum].lines[lNum]) pages[pNum].lines[lNum] = [];

          const isEnd = w.char_type_name === 'end';
          if (isEnd) {
            pages[pNum].lines[lNum].push({ t: 'end', n: ayahNum, s: surahNum });
          } else {
            pages[pNum].lines[lNum].push({
              t: 'w',
              x: String(w.text_uthmani || w.text || ''),
              s: surahNum,
              a: ayahNum
            });
          }
        });

        // Penanda awal surah baru pada halaman tempat ayat 1 berada
        if (ayahNum === 1) {
          const firstWord = words[0];
          const pNum = Number((firstWord && firstWord.page_number) || v.page_number) || 1;
          if (!pages[pNum]) pages[pNum] = { lines: {}, surahs: [] };
          if (!Array.isArray(pages[pNum].starts)) pages[pNum].starts = [];
          if (!pages[pNum].starts.some(st => st.s === surahNum)) {
            const firstLine = Number((firstWord && firstWord.line_number) || 1);
            pages[pNum].starts.push({ s: surahNum, beforeLine: firstLine });
          }
        }
      });

      const pag = data.pagination || {};
      totalPages = Number(pag.total_pages) || 1;
      pageIdx++;
    }

    return { mode: 'line15', pages };
  }

  // Jalur cadangan: api.alquran.cloud dikelompokkan berdasarkan nomor halaman 1..604 asli
  async function _fetchJuzFallback(juzNum) {
    const res = await fetch(`https://api.alquran.cloud/v1/juz/${juzNum}/quran-uthmani`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    const ayahs = (json && json.data && Array.isArray(json.data.ayahs)) ? json.data.ayahs : [];
    if (!ayahs.length) throw new Error('Data cadangan kosong');

    const pages = {};
    ayahs.forEach(a => {
      const pNum = Number(a.page) || 1;
      const sNum = Number(a.surah && a.surah.number) || 1;
      const ayNum = Number(a.numberInSurah) || 1;
      if (!pages[pNum]) pages[pNum] = { ayahs: [], surahs: [] };
      if (!pages[pNum].surahs.includes(sNum)) pages[pNum].surahs.push(sNum);
      pages[pNum].ayahs.push({ s: sNum, a: ayNum, text: String(a.text || '') });
    });

    return { mode: 'page_flow', pages };
  }

  async function downloadJuz(juzNum) {
    const j = Math.max(1, Math.min(30, Number(juzNum) || 1));
    if (_downloadingJuz !== null) {
      if (typeof showToast === 'function') showToast('⏳ Sedang mengunduh Juz ' + _downloadingJuz + ', tunggu sebentar...');
      return;
    }
    _downloadingJuz = j;
    _render();

    try {
      let payload;
      try {
        payload = await _fetchJuzLineByLine(j);
      } catch (ePrimary) {
        payload = await _fetchJuzFallback(j);
      }

      const rawStr = JSON.stringify(payload.pages);
      const record = {
        juz: j,
        mode: payload.mode,
        pages: payload.pages,
        bytes: rawStr.length,
        savedAt: Date.now()
      };
      await _dbPutJuz(record);
      await _refreshSavedIndex();
      if (typeof showToast === 'function') {
        showToast(`✅ Juz ${j} tersimpan offline di perangkat (${Math.round(record.bytes / 1024)} KB).`, 'online');
      }
    } catch (e) {
      if (typeof showToast === 'function') {
        showToast(`⚠️ Gagal mengunduh Juz ${j}. Periksa koneksi internet.`, 'error');
      }
    } finally {
      _downloadingJuz = null;
      _render();
    }
  }

  async function deleteJuz(juzNum) {
    const j = Math.max(1, Math.min(30, Number(juzNum) || 1));
    if (!confirm(`Hapus data offline Juz ${j} dari perangkat ini?\n\nAnda dapat mengunduhnya kembali kapan saja saat ada internet.`)) return;
    try {
      await _dbDeleteJuz(j);
      await _refreshSavedIndex();
      if (typeof showToast === 'function') showToast(`🗑️ Juz ${j} dihapus dari perangkat.`);
      _render();
    } catch (e) {
      if (typeof showToast === 'function') showToast('Gagal menghapus Juz.');
    }
  }

  function _ensureOverlay() {
    if (_overlayEl && document.body.contains(_overlayEl)) return _overlayEl;
    _overlayEl = document.createElement('div');
    _overlayEl.id = 'quranMushaf15Overlay';
    _overlayEl.className = 'q15-overlay';
    document.body.appendChild(_overlayEl);
    return _overlayEl;
  }

  function _applyPrefsToOverlay() {
    if (!_overlayEl) return;
    _overlayEl.className = 'q15-overlay q15-theme-' + _prefs.theme;
    _overlayEl.style.setProperty('--q15-font', (FONT_OPTIONS[_prefs.font] || FONT_OPTIONS.cordoba).css);
    _overlayEl.style.setProperty('--q15-size', _prefs.size + 'px');
  }

  function _renderPageContent(juzRec, pageNum) {
    const pData = juzRec && juzRec.pages ? juzRec.pages[pageNum] : null;
    if (!pData) return null;
    const surahNames = (pData.surahs || []).map(_getSurahName).join(' • ');
    const juzNum = _findJuzByPage(pageNum);

    if (juzRec.mode === 'line15' && pData.lines) {
      const starts = Array.isArray(pData.starts) ? pData.starts : [];
      const rows = [];

      for (let ln = 1; ln <= 15; ln++) {
        const startHere = starts.find(st => Number(st.beforeLine) === ln);
        if (startHere) {
          rows.push(_surahBannerHTML(startHere.s));
          if (startHere.s !== 1 && startHere.s !== 9) {
            rows.push(`<div class="q15-bismillah">${BISMILLAH_TXT}</div>`);
          }
        }
        const toks = pData.lines[ln] || [];
        if (toks.length === 0) continue;
        const inner = toks.map(tk => {
          if (tk.t === 'end') return `<span class="q15-ayah-end">\uFD3F${_toArabicNum(tk.n)}\uFD3E</span>`;
          return `<span>${_esc(_cleanQuranText(tk.x))}</span>`;
        }).join(' ');
        const lineCls = toks.length <= 5 ? 'q15-line q15-line-center' : 'q15-line';
        rows.push(`<div class="${lineCls}">${inner}</div>`);
      }

      return `
        <div class="q15-zoom-viewport" id="q15PageSwipe">
          <div class="q15-zoom-sizer">
            <div class="q15-page-frame">
              <div class="q15-page-head">
                <span>${_esc(surahNames)}</span>
                <span>Juz ${juzNum}</span>
              </div>
              <div class="q15-lines">${rows.join('')}</div>
              <div class="q15-page-foot">${pageNum} / 604</div>
            </div>
          </div>
        </div>
      `;
    }

    // Fallback tampilan halaman per ayat (data cadangan)
    const ayahs = Array.isArray(pData.ayahs) ? pData.ayahs : [];
    const blocks = [];
    let lastSurah = 0;
    ayahs.forEach(a => {
      if (a.a === 1 && a.s !== lastSurah) {
        blocks.push(_surahBannerHTML(a.s));
        if (a.s !== 1 && a.s !== 9) {
          blocks.push(`<div class="q15-bismillah">${BISMILLAH_TXT}</div>`);
        }
      }
      lastSurah = a.s;
      blocks.push(`<span>${_esc(_cleanQuranText(a.text))} <span class="q15-ayah-end">\uFD3F${_toArabicNum(a.a)}\uFD3E</span></span>`);
    });

    return `
      <div class="q15-zoom-viewport" id="q15PageSwipe">
        <div class="q15-zoom-sizer">
          <div class="q15-page-frame">
            <div class="q15-page-head">
              <span>${_esc(surahNames)}</span>
              <span>Juz ${juzNum}</span>
            </div>
            <div class="q15-lines">
              <div class="q15-line q15-line-wrap">${blocks.join(' ')}</div>
            </div>
            <div class="q15-page-foot">${pageNum} / 604</div>
          </div>
        </div>
      </div>
    `;
  }

  async function _render() {
    const el = _ensureOverlay();
    _applyPrefsToOverlay();
    const curJuz = _findJuzByPage(_currentPage);
    const savedCount = Object.keys(_savedIndex).length;

    const topTitle = _view === 'manager'
      ? `<b>Unduh Al-Qur'an per Juz</b><small>${savedCount}/30 Juz tersimpan lokal</small>`
      : `<b>Mushaf 15 Baris • Hal. ${_currentPage}</b><small>Juz ${curJuz} • Offline Lokal</small>`;

    const topbar = `
      <div class="q15-topbar">
        <button type="button" class="q15-top-btn" onclick="tutupQuranMushaf15()" aria-label="Tutup Al-Qur'an">✕</button>
        <div class="q15-top-title">${topTitle}</div>
        <button type="button" class="q15-top-btn" onclick="q15ToggleView()">${_view === 'manager' ? '📖 Baca' : '⬇️ Juz'}</button>
      </div>
    `;

    if (_view === 'manager') {
      const cards = [];
      for (let j = 1; j <= 30; j++) {
        const b = _getJuzBounds(j);
        const info = _savedIndex[j];
        const isBusy = _downloadingJuz === j;
        const sizeLabel = info ? `${Math.max(1, Math.round(info.bytes / 1024))} KB • Tersimpan` : `Hal. ${b.start}–${b.end}`;
        cards.push(`
          <div class="q15-juz-card ${info ? 'is-saved' : ''}">
            <div class="q15-juz-head">
              <b>Juz ${j}</b>
              <span>${info ? 'Offline' : 'Belum'}</span>
            </div>
            <div class="q15-juz-meta">${_esc(sizeLabel)}</div>
            <div class="q15-juz-actions">
              ${info
                ? `<button type="button" class="btn-open" onclick="q15BukaHalaman(${b.start})">📖 Buka</button>
                   <button type="button" class="btn-del" onclick="q15HapusJuz(${j})" title="Hapus Juz ${j}" aria-label="Hapus Juz ${j}">🗑️</button>`
                : `<button type="button" ${isBusy ? 'disabled' : ''} onclick="q15UnduhJuz(${j})">${isBusy ? '⏳ Unduh...' : '⬇️ Unduh'}</button>`}
            </div>
          </div>
        `);
      }

      const surahOpts = (typeof SURAH_META !== 'undefined' && Array.isArray(SURAH_META))
        ? SURAH_META.map(m => `<option value="${m.n}">${m.n}. ${_esc(m.name)}</option>`).join('')
        : '';

      el.innerHTML = `
        ${topbar}
        <div class="q15-body">
          <div class="q15-info-note">
            <b>Penyimpanan Lokal Saja:</b> Al-Qur'an disimpan per Juz di memori perangkat (IndexedDB <code>${DB_NAME}</code>) dan <b>tidak dikirim ke Cloudflare</b>. Jika ganti atau hilang HP, cukup unduh ulang Juz di menu ini.
          </div>
          <div class="q15-toolbar-row">
            <input type="number" id="q15JumpPageInp" min="1" max="604" value="${_currentPage}" class="quick-search-inp" style="max-width:110px; height:38px;" placeholder="Hal 1-604" aria-label="Loncat ke halaman">
            <button type="button" class="btn-small" style="min-height:38px;" onclick="q15LoncatHalamanInput()">Ke Hal.</button>
            <select id="q15FontSel" class="quick-sort-sel" style="height:38px; flex:1;" aria-label="Pilih khat" onchange="q15SetFont(this.value)">
              <option value="cordoba" ${_prefs.font === 'cordoba' ? 'selected' : ''}>Khat Cordoba (Scheherazade)</option>
              <option value="utsmani" ${_prefs.font === 'utsmani' ? 'selected' : ''}>Khat Utsmani (Amiri)</option>
              <option value="naskh" ${_prefs.font === 'naskh' ? 'selected' : ''}>Khat Naskh (Noto)</option>
            </select>
          </div>
          ${surahOpts ? `
          <div class="q15-toolbar-row">
            <select id="q15ThemeSel" class="quick-sort-sel" style="height:38px; flex:1;" aria-label="Mode baca" onchange="q15SetTheme(this.value)">
              <option value="day" ${_prefs.theme === 'day' ? 'selected' : ''}>☀️ Kertas Krem (Siang)</option>
              <option value="sepia" ${_prefs.theme === 'sepia' ? 'selected' : ''}>📜 Kertas Sepia</option>
              <option value="night" ${_prefs.theme === 'night' ? 'selected' : ''}>🌙 Mode Malam</option>
            </select>
            <button type="button" class="btn-small alt" style="min-height:38px;" onclick="q15UbahUkuran(-1)" aria-label="Zoom keluar">🔍−</button>
            <button type="button" class="btn-small alt" style="min-height:38px;" onclick="q15ResetZoom()">${Math.round((_prefs.zoom || 1) * 100)}%</button>
            <button type="button" class="btn-small alt" style="min-height:38px;" onclick="q15UbahUkuran(1)" aria-label="Zoom masuk">🔍+</button>
          </div>` : ''}
          <div class="q15-juz-grid">${cards.join('')}</div>
        </div>
      `;
      return;
    }

    // Mode Baca Halaman 15 Baris
    const juzRec = await _dbGetJuz(curJuz);
    let bodyHTML = '';
    if (!juzRec) {
      const b = _getJuzBounds(curJuz);
      const isBusy = _downloadingJuz === curJuz;
      bodyHTML = `
        <div class="q15-empty-box">
          <div style="font-size:36px; margin-bottom:6px;">📖</div>
          <h3 style="margin:0 0 6px; font-size:16px;">Juz ${curJuz} Belum Diunduh</h3>
          <p style="font-size:12px; color:#475569; margin:0 0 14px; line-height:1.5;">
            Halaman ${b.start}–${b.end} disimpan offline di perangkat Anda (IndexedDB), bukan di Cloudflare. Unduh sekali untuk membaca tanpa internet.
          </p>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button type="button" class="btn" style="margin:0;" ${isBusy ? 'disabled' : ''} onclick="q15UnduhJuz(${curJuz})">${isBusy ? '⏳ Mengunduh Juz ' + curJuz + '...' : '⬇️ Unduh Juz ' + curJuz + ' Sekarang'}</button>
            <button type="button" class="btn alt" style="margin:0;" onclick="q15ToggleView()">Daftar Semua Juz (1–30)</button>
          </div>
        </div>
      `;
    } else {
      bodyHTML = _renderPageContent(juzRec, _currentPage) || `
        <div class="q15-empty-box">
          <p style="margin:0 0 10px; font-size:13px;">Halaman ${_currentPage} tidak ditemukan di cache Juz ${curJuz}.</p>
          <button type="button" class="btn" style="margin:0;" onclick="q15UnduhJuz(${curJuz})">🔄 Unduh Ulang Juz ${curJuz}</button>
        </div>
      `;
    }

    el.innerHTML = `
      ${topbar}
      <div class="q15-body">
        <div class="q15-toolbar-row" style="margin-bottom:6px;">
          <button type="button" class="btn-small alt" style="min-height:36px;" onclick="q15UbahUkuran(-1)" aria-label="Perkecil zoom">🔍−</button>
          <button type="button" id="q15ZoomPctBtn" class="btn-small alt" style="min-height:36px; min-width:54px;" onclick="q15ResetZoom()" title="Ketuk untuk kembalikan ke 100%">${Math.round((_prefs.zoom || 1) * 100)}%</button>
          <button type="button" class="btn-small alt" style="min-height:36px;" onclick="q15UbahUkuran(1)" aria-label="Perbesar zoom">🔍+</button>
          <button type="button" class="btn-small alt" style="min-height:36px;" onclick="q15CycleFont()">Khat: ${_esc(FONT_OPTIONS[_prefs.font].label)}</button>
          <button type="button" class="btn-small alt" style="min-height:36px; margin-left:auto;" onclick="q15CycleTheme()">${_prefs.theme === 'night' ? '🌙' : (_prefs.theme === 'sepia' ? '📜' : '☀️')}</button>
        </div>
        ${bodyHTML}
      </div>
      <div class="q15-bottombar">
        <button type="button" class="q15-nav-btn" ${_currentPage >= 604 ? 'disabled' : ''} onclick="q15GeserHalaman(1)">◀ Hal. Berikut</button>
        <div class="q15-nav-center">Hal. ${_currentPage} • Juz ${curJuz}</div>
        <button type="button" class="q15-nav-btn" ${_currentPage <= 1 ? 'disabled' : ''} onclick="q15GeserHalaman(-1)">Hal. Sebelum ▶</button>
      </div>
    `;

    // Geser halaman dengan sentuhan hanya saat zoom normal (agar saat zoom in tidak salah pindah halaman)
    const swipeBox = document.getElementById('q15PageSwipe');
    if (swipeBox) {
      swipeBox.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) _touchStartX = e.touches[0].clientX;
      }, { passive: true });
      swipeBox.addEventListener('touchend', (e) => {
        if ((_prefs.zoom || 1) > 1.05) return;
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - _touchStartX;
        if (dx > 60 && _currentPage < 604) q15GeserHalaman(1);
        else if (dx < -60 && _currentPage > 1) q15GeserHalaman(-1);
      }, { passive: true });
    }
    _autoFitMushafLines();
  }

  async function bukaQuranMushaf15(pageOrJuz = null) {
    await _refreshSavedIndex();
    if (typeof pageOrJuz === 'number' && pageOrJuz >= 1 && pageOrJuz <= 604) {
      _currentPage = Math.round(pageOrJuz);
      _view = 'reader';
    } else {
      _currentPage = _loadLastPage();
      const curJuz = _findJuzByPage(_currentPage);
      _view = _savedIndex[curJuz] ? 'reader' : 'manager';
    }
    _ensureOverlay().style.display = 'flex';
    await _render();
  }

  function tutupQuranMushaf15() {
    if (_overlayEl) {
      _overlayEl.remove();
      _overlayEl = null;
    }
  }

  function q15ToggleView() {
    _view = _view === 'manager' ? 'reader' : 'manager';
    _render();
  }

  function q15BukaHalaman(pageNum) {
    _currentPage = Math.max(1, Math.min(604, Number(pageNum) || 1));
    _saveLastPage(_currentPage);
    _view = 'reader';
    _render();
  }

  function q15GeserHalaman(delta) {
    q15BukaHalaman(_currentPage + delta);
  }

  function q15LoncatHalamanInput() {
    const inp = document.getElementById('q15JumpPageInp');
    const n = inp ? Number(inp.value) : _currentPage;
    if (!n || n < 1 || n > 604) {
      if (typeof showToast === 'function') showToast('Masukkan nomor halaman 1–604.');
      return;
    }
    q15BukaHalaman(n);
  }

  function q15SetFont(key) {
    if (!FONT_OPTIONS[key]) return;
    _prefs.font = key;
    _savePrefs();
    _render();
  }

  function q15CycleFont() {
    const keys = Object.keys(FONT_OPTIONS);
    const next = keys[(keys.indexOf(_prefs.font) + 1) % keys.length];
    q15SetFont(next);
  }

  function q15SetTheme(theme) {
    if (!['day', 'sepia', 'night'].includes(theme)) return;
    _prefs.theme = theme;
    _savePrefs();
    _render();
  }

  function q15CycleTheme() {
    const list = ['day', 'sepia', 'night'];
    q15SetTheme(list[(list.indexOf(_prefs.theme) + 1) % list.length]);
  }

  function q15UbahUkuran(delta) {
    const cur = Number(_prefs.zoom) || 1;
    const step = delta > 0 ? 0.15 : -0.15;
    _prefs.zoom = Math.round(Math.max(0.8, Math.min(2.2, cur + step)) * 100) / 100;
    _savePrefs();
    const pctBtn = document.getElementById('q15ZoomPctBtn');
    if (pctBtn) pctBtn.textContent = Math.round(_prefs.zoom * 100) + '%';
    _applyZoomTransform();
  }

  function q15ResetZoom() {
    _prefs.zoom = 1;
    _savePrefs();
    const pctBtn = document.getElementById('q15ZoomPctBtn');
    if (pctBtn) pctBtn.textContent = '100%';
    _applyZoomTransform();
  }

  let _resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!_overlayEl) return;
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(_autoFitMushafLines, 120);
  });

  window.bukaQuranMushaf15 = bukaQuranMushaf15;
  window.tutupQuranMushaf15 = tutupQuranMushaf15;
  window.q15ToggleView = q15ToggleView;
  window.q15BukaHalaman = q15BukaHalaman;
  window.q15GeserHalaman = q15GeserHalaman;
  window.q15LoncatHalamanInput = q15LoncatHalamanInput;
  window.q15UnduhJuz = downloadJuz;
  window.q15HapusJuz = deleteJuz;
  window.q15SetFont = q15SetFont;
  window.q15CycleFont = q15CycleFont;
  window.q15SetTheme = q15SetTheme;
  window.q15CycleTheme = q15CycleTheme;
  window.q15UbahUkuran = q15UbahUkuran;
  window.q15ResetZoom = q15ResetZoom;
})();
