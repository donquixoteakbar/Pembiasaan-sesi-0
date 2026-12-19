// ==========================================
// V2.8 ADD-ON — SIMAK HAFALAN EKSTRA BENTUK TABEL (DIMUAT PALING AKHIR)
// ==========================================
// Permintaan guru: saat menyimak hafalan ekstra (setoran di luar target
// semester), tampilannya berbentuk TABEL seperti penilaian di layar utama —
// tinggal menekan kotak-kotak nilai (✓ → B → -b → kosong), tanpa mengisi
// form satu per satu.
//
// Isi modul:
//   1. bukaSimakEkstraTabel() — tabel seluruh kelas: baris = murid,
//      kolom = blok hafalan ekstra pada tanggal aktif.
//        • Ketuk kotak   : ganti nilai ✓ → B → -b → kosong (tersimpan otomatis)
//        • Tahan 0,5 dtk : buka Mushaf Tajwid murid tersebut
//        • Ketuk kepala kolom : Mushaf / Kosongkan kolom / Hapus blok
//        • ➕ Blok : menambah kolom dari 📚 Bank Ummi (juz 1–30), ⭐ Preset Saya
//          (gabungan blok tersimpan di state.ekstraPresets — ikut sinkron Cloud)
//          atau ✍️ Manual (v2.9.0).
//   2. Wrapper bukaModeSimak(): menambah tombol masuk di Mode Simak
//      (tombol Simak pada navigasi bawah).
//   3. Wrapper renderKartuSetoranEkstra(): menambah tombol "Simak Ekstra
//      (Tabel)" di kartu Setoran Ekstra pada profil murid.
//
// Nilai tetap disimpan pada struktur lama (st.extraSetoran: surahNum,
// surahName, rangeStr, status, tgl, catatan), sehingga otomatis tampil di
// profil murid, Peta Juz, lihat.html & wali.html tanpa perubahan lain.
// Catatan: penilaian ekstra tidak masuk tumpukan Undo (undo hanya untuk
// tabel penilaian target kelas).
// ==========================================

const EKSTRA_CYCLE = ['', 'good', 'mid', 'bad'];
const EKSTRA_SYM = { good: '✓', mid: 'B', bad: '-b' };
const EKSTRA_CLS = { good: 'good', mid: 'mid', bad: 'bad' };

function ekstraKolomSesi() {
  if (!Array.isArray(window._ekstraKolomTabel)) window._ekstraKolomTabel = [];
  return window._ekstraKolomTabel;
}

function ekstraKolomHariIni() {
  const map = new Map();
  const kunci = (n, r) => String(Number(n)) + '|' + String(r);
  // Kolom yang dibuat guru pada sesi ini ditampilkan lebih dulu
  ekstraKolomSesi().forEach(c => {
    if ((c.tgl || '') !== currentDate) return;
    map.set(kunci(c.surahNum, c.rangeStr), { surahNum: Number(c.surahNum), surahName: c.surahName, rangeStr: c.rangeStr });
  });
  // Ditambah blok yang sudah punya catatan pada tanggal aktif
  (state.students || []).forEach(st => {
    (st.extraSetoran || []).forEach(ex => {
      if ((ex.tgl || '') !== currentDate) return;
      const k = kunci(ex.surahNum, ex.rangeStr);
      if (!map.has(k)) map.set(k, { surahNum: Number(ex.surahNum), surahName: ex.surahName, rangeStr: ex.rangeStr });
    });
  });
  return Array.from(map.values());
}

function ekstraIdxSetoran(st, kolom) {
  if (!Array.isArray(st.extraSetoran)) return -1;
  return st.extraSetoran.findIndex(e =>
    (e.tgl || '') === currentDate &&
    Number(e.surahNum) === Number(kolom.surahNum) &&
    String(e.rangeStr) === String(kolom.rangeStr)
  );
}

function ekstraJumlahHariIni(st) {
  return (st.extraSetoran || []).filter(e => (e.tgl || '') === currentDate).length;
}

// ---------- TABEL SIMAK EKSTRA ----------
function bukaSimakEkstraTabel() {
  if ((state.students || []).length === 0) {
    alert('Belum ada daftar murid di kelas ini.');
    return;
  }
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only): simak ekstra tidak dapat diubah.');
    return;
  }

  const kolomList = ekstraKolomHariIni();

  const thHTML = kolomList.map(c => `
    <th class="ek-head" data-snum="${Number(c.surahNum)}" data-range="${escapeHTML(c.rangeStr)}"
      onclick="bukaOpsiKolomEkstra(${Number(c.surahNum)}, this.getAttribute('data-range'))" title="Ketuk untuk opsi kolom">
      <span class="ek-head-nama">${escapeHTML(c.surahName)}</span>
      <span class="ek-head-range">${escapeHTML(c.rangeStr)}</span>
    </th>
  `).join('');

  const rowsHTML = (state.students || []).map((st, i) => {
    const jml = ekstraJumlahHariIni(st);
    const cellsHTML = kolomList.map(c => {
      const idxSetor = ekstraIdxSetoran(st, c);
      const val = idxSetor >= 0 ? st.extraSetoran[idxSetor].status : '';
      const cls = val ? ' ' + (EKSTRA_CLS[val] || '') : '';
      return `
        <td class="ek-cell${cls}" data-stid="${st.id}" data-snum="${Number(c.surahNum)}"
          data-sname="${escapeHTML(c.surahName)}" data-range="${escapeHTML(c.rangeStr)}">
          <span class="ek-sym">${val ? (EKSTRA_SYM[val] || '') : '&middot;'}</span>
        </td>
      `;
    }).join('');
    return `
      <tr>
        <td class="ek-nama-col"><span class="ek-no">${i + 1}</span> ${escapeHTML(st.nickname || st.name)}</td>
        ${cellsHTML}
        <td class="ek-jml" id="ekJml_${st.id}">${jml > 0 ? '🚀 ' + jml : '—'}</td>
      </tr>
    `;
  }).join('');

  showModal('🚀 Simak Hafalan Ekstra (Tabel)', `
    <div class="card" style="border-color:#f59e0b; background:#fffbeb; padding:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div style="font-size:11px; color:#92400e; line-height:1.5;">
          <b>📅 ${formatTanggalIndo(currentDate)}</b> &bull; Ketuk kotak: <b>✓</b> → <b>B</b> → <b>-b</b> → kosong<br>
          Tahan 0,5 detik pada kotak untuk membuka Mushaf murid tersebut.
        </div>
        <button type="button" class="btn-small gold" style="flex-shrink:0;" onclick="bukaTambahKolomEkstra()">➕ Blok</button>
      </div>
    </div>

    ${kolomList.length === 0 ? `
      <div class="card" style="text-align:center; padding:20px 12px;">
        <div style="font-size:26px; margin-bottom:4px;">🚀</div>
        <b style="font-size:12.5px;">Belum ada blok ekstra pada tanggal ini</b>
        <p style="font-size:11px; color:var(--muted); margin:6px 0 10px 0;">
          Tambah kolom dari <b>📚 Bank Ummi</b> / <b>⭐ Preset Saya</b>, lalu nilai setiap murid
          cukup dengan menekan kotak-kotak di tabel.
        </p>
        <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-small gold" style="padding:8px 12px;" onclick="bukaTambahKolomEkstra()">➕ Blok dari Preset</button>
          <button type="button" class="btn-small alt" style="padding:8px 12px;" onclick="setTabTambahEkstra('preset')">⭐ Preset Saya</button>
        </div>
      </div>
    ` : `
      <div class="ek-tbl-wrap" id="ekstraTableWrap">
        <table class="ek-tbl">
          <thead>
            <tr>
              <th class="ek-head ek-head-nama-col">Murid</th>
              ${thHTML}
              <th class="ek-head ek-head-jml">Ekstra</th>
            </tr>
          </thead>
          <tbody>${rowsHTML}</tbody>
        </table>
      </div>
      <div style="font-size:10px; color:var(--muted); margin-top:7px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
        <span><span class="ek-leg" style="background:#22c55e; color:#fff;">✓</span> Lancar</span>
        <span><span class="ek-leg" style="background:#facc15; color:#713f12;">B</span> Baik</span>
        <span><span class="ek-leg" style="background:#fca5a5; color:#7f1d1d;">-b</span> Belum lancar</span>
        <span>🚀 n = jumlah ekstra hari ini &bull; Ketuk kepala kolom: opsi (Mushaf / Kosongkan / Hapus)</span>
      </div>
    `}

    <button type="button" class="btn alt" style="margin-bottom:0;" onclick="bukaModeSimak(0)">🎙️ Kembali ke Mode Simak Satu Per Satu</button>
  `);

  pasangGesturTabelEkstra();
}

// Gestur kotak nilai: ketuk singkat = ganti nilai | tahan 0,5 dtk = buka Mushaf murid
function pasangGesturTabelEkstra() {
  const wrap = document.getElementById('ekstraTableWrap');
  if (!wrap) return;

  wrap.querySelectorAll('td.ek-cell').forEach(td => {
    let pressTimer = null;
    let moved = false;
    let longFired = false;
    let lastTouchEnd = 0;
    let sx = 0, sy = 0;

    const startPress = (cx, cy) => {
      moved = false;
      longFired = false;
      sx = cx; sy = cy;
      td.classList.add('pressing');
      pressTimer = setTimeout(() => {
        if (!moved) {
          longFired = true;
          td.classList.remove('pressing');
          if (navigator.vibrate) navigator.vibrate(25);
          bukaMushafModal(td.getAttribute('data-sname'), td.getAttribute('data-range'), Number(td.getAttribute('data-stid')), null, null);
        }
      }, 480);
    };
    const cancelPress = () => { clearTimeout(pressTimer); td.classList.remove('pressing'); };

    td.addEventListener('touchstart', e => {
      const t = e.touches[0];
      startPress(t.clientX, t.clientY);
    }, { passive: true });

    td.addEventListener('touchmove', e => {
      const t = e.touches[0];
      if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) {
        moved = true;
        cancelPress();
      }
    }, { passive: true });

    td.addEventListener('touchend', e => {
      cancelPress();
      lastTouchEnd = Date.now();
      if (!moved && !longFired) {
        if (e.cancelable) e.preventDefault();
        ketukEkstraSel(td);
      }
    });

    td.addEventListener('click', () => {
      if (Date.now() - lastTouchEnd < 400) return;
      if (!longFired) ketukEkstraSel(td);
    });
  });
}

async function ketukEkstraSel(td) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }
  const stId = Number(td.getAttribute('data-stid'));
  const kolom = {
    surahNum: Number(td.getAttribute('data-snum')),
    surahName: td.getAttribute('data-sname') || '',
    rangeStr: td.getAttribute('data-range') || ''
  };
  const st = (state.students || []).find(s => s.id === stId);
  if (!st || !kolom.surahNum) return;

  if (!Array.isArray(st.extraSetoran)) st.extraSetoran = [];

  // Pastikan kolom tercatat pada sesi agar urutan kolom stabil selama menyimak
  const sesi = ekstraKolomSesi();
  if (!sesi.some(c => (c.tgl || '') === currentDate && Number(c.surahNum) === kolom.surahNum && String(c.rangeStr) === kolom.rangeStr)) {
    sesi.push({ surahNum: kolom.surahNum, surahName: kolom.surahName, rangeStr: kolom.rangeStr, tgl: currentDate });
  }

  const idx = ekstraIdxSetoran(st, kolom);
  const cur = idx >= 0 ? st.extraSetoran[idx].status : '';
  const next = EKSTRA_CYCLE[(EKSTRA_CYCLE.indexOf(cur) + 1) % EKSTRA_CYCLE.length];

  if (!next) {
    if (idx >= 0) st.extraSetoran.splice(idx, 1);
  } else if (idx >= 0) {
    st.extraSetoran[idx].status = next;
  } else {
    st.extraSetoran.push({
      surahNum: kolom.surahNum,
      surahName: kolom.surahName,
      rangeStr: kolom.rangeStr,
      status: next,
      tgl: currentDate,
      catatan: ''
    });
  }

  // Perbarui kotak di tempat — modal tidak ditutup, urutan tetap terjaga
  td.className = 'ek-cell' + (next ? ' ' + (EKSTRA_CLS[next] || '') : '');
  const symEl = td.querySelector('.ek-sym');
  if (symEl) symEl.innerHTML = next ? (EKSTRA_SYM[next] || '') : '&middot;';

  const jmlEl = document.getElementById('ekJml_' + stId);
  if (jmlEl) {
    const jml = ekstraJumlahHariIni(st);
    jmlEl.textContent = jml > 0 ? '🚀 ' + jml : '—';
  }

  if (typeof tambahRipple === 'function') tambahRipple(td);
  renderTabel();
  await saveState(false);
  if (navigator.vibrate && next) navigator.vibrate(12);
}

// ---------- TAMBAH KOLOM BLOK EKSTRA (v2.9.0: DENGAN PRESET) ----------
// Tab 1 📚 Bank Ummi : pilih juz 1–30, ketuk chip blok ayat siap pakai (bisa banyak sekaligus).
// Tab 2 ⭐ Preset Saya: gabungan blok yang pernah disimpan guru — sekali ketuk langsung diisi.
//                       Preset tersimpan di state.ekstraPresets & ikut tersinkron Cloud.
// Tab 3 ✍️ Manual    : isi surah + blok ayat bebas (perilaku lama).
function ekstraPresets() {
  if (!Array.isArray(state.ekstraPresets)) state.ekstraPresets = [];
  return state.ekstraPresets;
}

function ekstraSurahMetaByName(name) {
  const n = String(name || '').trim().toLowerCase();
  return SURAH_META.find(m => m.name.toLowerCase() === n) ||
         SURAH_META.find(m => m.name.toLowerCase().replace(/['\-]/g, '') === n.replace(/['\-]/g, '')) || null;
}

function ekstraKolomSudahAda(surahNum, rangeStr) {
  return ekstraKolomHariIni().some(c => Number(c.surahNum) === Number(surahNum) && String(c.rangeStr) === String(rangeStr));
}

// Inti penambahan kolom dari semua sumber (chip Ummi, preset, manual)
async function tambahKolomEkstraDari(surahNum, surahName, rangeStr) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return false;
  }
  const meta = SURAH_META.find(m => Number(m.n) === Number(surahNum));
  const nama = meta ? meta.name : (surahName || ('Surah ' + surahNum));
  if (!Number(surahNum) || !rangeStr) return false;

  const sesi = ekstraKolomSesi();
  if (!ekstraKolomSudahAda(surahNum, rangeStr)) {
    sesi.push({ surahNum: Number(surahNum), surahName: nama, rangeStr: String(rangeStr), tgl: currentDate });
    await saveState(false);
    return true;
  }
  return false;
}

function setTabTambahEkstra(tab) {
  window._ekTambahTab = tab;
  bukaTambahKolomEkstra();
}

function pilihJuzEkstra(jz) {
  window._ekTambahJuz = Number(jz) || 30;
  bukaTambahKolomEkstra();
}

function bukaTambahKolomEkstra() {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }
  const tab = window._ekTambahTab || 'ummi';
  const jzAktif = window._ekTambahJuz || 30;

  const tabsHTML = `
    <div class="sub-tabs" style="margin-bottom:10px;">
      <button type="button" class="sub-tab-btn ${tab === 'ummi' ? 'active' : ''}" onclick="setTabTambahEkstra('ummi')">📚 Bank Ummi</button>
      <button type="button" class="sub-tab-btn ${tab === 'preset' ? 'active' : ''}" onclick="setTabTambahEkstra('preset')">⭐ Preset Saya (${ekstraPresets().length})</button>
      <button type="button" class="sub-tab-btn ${tab === 'manual' ? 'active' : ''}" onclick="setTabTambahEkstra('manual')">✍️ Manual</button>
    </div>
  `;

  let bodyHTML = '';

  if (tab === 'ummi') {
    // Pilih juz 1-30
    const juzChips = Array.from({ length: 30 }, (_, i) => 30 - i).map(j =>
      `<button type="button" class="btn-small ${j === jzAktif ? '' : 'alt'}" style="padding:5px 9px; font-size:11px; margin:2px;"
        onclick="pilihJuzEkstra(${j})">${j === jzAktif ? '⬤ ' : ''}Juz ${j}</button>`
    ).join('');

    // Chip blok ayat per surah pada juz aktif
    const daftar = (typeof UMMI_JUZ_DATA !== 'undefined' ? UMMI_JUZ_DATA[jzAktif] : []) || [];
    const surahHTML = daftar.length ? daftar.map(item => {
      const meta = ekstraSurahMetaByName(item.name);
      const chips = (item.ranges || []).map(r => {
        const sudah = meta && ekstraKolomSudahAda(meta.n, r);
        // v2.9.3: nama & rentang dikirim lewat atribut data-* (pola table-simak.js).
        // Menyisipkan escapeHTML(nama).replace(/'/g,"\\'") ke string onclick memicu
        // "Uncaught SyntaxError: missing ) after argument list" pada 17 surah
        // bertanda petik (Al-A'la, Ali 'Imran, An-Nisa', dll): escapeHTML mengubah '
        // menjadi entitas &#39;, lalu parser atribut mendekodenya kembali menjadi '
        // mentah sehingga literal string JS di dalam onclick terpotong. this.dataset
        // selalu memberi nilai mentah yang benar tanpa perlu meng-escape petik.
        return `<button type="button" class="btn-small ${sudah ? '' : 'gold'}" style="padding:5px 9px; font-size:11px; margin:2px; ${sudah ? 'background:#dcfce7; color:#166534;' : ''}"
          data-n="${meta ? meta.n : 0}" data-nama="${escapeHTML(item.name)}" data-range="${escapeHTML(r)}"
          onclick="chipEkstraDitekan(this, Number(this.dataset.n), this.dataset.nama, this.dataset.range)">
          ${sudah ? '✓ ' : '＋ '}${escapeHTML(r)}</button>`;
      }).join('');
      const semuaBlok = meta ? `<button type="button" class="btn-small" style="padding:5px 9px; font-size:10.5px; margin:2px;"
        data-n="${meta.n}" data-nama="${escapeHTML(item.name)}"
        onclick="tambahSeluruhBlokSurahEkstra(Number(this.dataset.n), this.dataset.nama)">⏩ Semua blok</button>` : '';
      return `
        <div style="border:1px solid var(--line); border-radius:12px; padding:8px 9px; margin-bottom:7px; background:var(--paper2);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <b style="font-size:12px; color:var(--ink);">📖 ${escapeHTML(item.name)}${meta ? ` <span style="color:var(--muted); font-weight:600;">(no. ${meta.n})</span>` : ''}</b>
            ${semuaBlok}
          </div>
          <div style="margin-top:5px; display:flex; flex-wrap:wrap;">${chips || '<small style="color:var(--muted);">Tidak ada blok preset.</small>'}</div>
        </div>
      `;
    }).join('') : '<div class="card" style="text-align:center;">Belum ada data preset untuk juz ini.</div>';

    bodyHTML = `
      <div class="card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;">
        <b style="font-size:12.5px; color:#b45309;">📚 Bank Preset Metode Ummi (Juz 1–30)</b>
        <p style="font-size:10.5px; color:#92400e; margin:4px 0 0 0;">
          Pilih juz, lalu <b>ketuk chip blok ayat</b> untuk menambahkan kolom ke tabel simak ekstra hari ini.
          Satu ketukan = satu kolom. Chip berhijau <b>✓</b> berarti sudah ada di tabel.
        </p>
      </div>
      <div style="max-height:190px; overflow-y:auto; border:1px solid var(--line); border-radius:12px; padding:7px; margin-bottom:8px;">${juzChips}</div>
      <div style="max-height:46vh; overflow-y:auto;">${surahHTML}</div>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="bukaSimakEkstraTabel()">✅ Selesai — Lihat Tabel Ekstra</button>
    `;
  } else if (tab === 'preset') {
    const presets = ekstraPresets();
    const listHTML = presets.map(p => {
      const preview = (p.bloks || []).slice(0, 4).map(b => `${escapeHTML(b.surahName)} ${escapeHTML(b.rangeStr)}`).join(' • ');
      const sisa = (p.bloks || []).length > 4 ? ` +${p.bloks.length - 4} lagi` : '';
      return `
        <div class="card" style="padding:9px 10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <div style="min-width:0;">
              <b style="font-size:12.5px; color:var(--ink);">⭐ ${escapeHTML(p.name)}</b>
              <div style="font-size:10px; color:var(--muted); margin-top:2px;">${(p.bloks || []).length} blok • ${preview}${sisa}</div>
            </div>
            <div style="display:flex; gap:5px; flex-shrink:0;">
              <button type="button" class="btn-small" style="padding:6px 9px;" onclick="terapkanPresetEkstra(${p.id})">📥 Terapkan</button>
              <button type="button" class="btn-small danger" style="padding:6px 9px;" onclick="hapusPresetEkstra(${p.id})">🗑️</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    bodyHTML = `
      <div class="card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;">
        <b style="font-size:12.5px; color:#b45309;">⭐ Preset Saya</b>
        <p style="font-size:10.5px; color:#92400e; margin:4px 0 0 0;">
          Simpan susunan blok hafalan ekstra yang biasa dipakai. Sesi berikutnya tinggal satu ketuk
          <b>Terapkan</b> — seluruh blok langsung menjadi kolom tabel tanpa memilih satu per satu.
        </p>
      </div>
      ${presets.length ? listHTML : `
        <div class="card" style="text-align:center; padding:16px 10px;">
          <div style="font-size:24px; margin-bottom:4px;">⭐</div>
          <b style="font-size:12px;">Belum ada preset tersimpan</b>
          <p style="font-size:10.5px; color:var(--muted); margin:5px 0 0 0;">
            Tambahkan dulu beberapa blok lewat tab <b>📚 Bank Ummi</b> atau <b>✍️ Manual</b>,
            lalu kembali ke sini dan gunakan kotak simpan di bawah.
          </p>
        </div>
      `}
      <div class="card">
        <div class="form-group" style="margin-bottom:6px;">
          <label>Simpan blok tanggal ini (${formatTanggalIndo(currentDate)}) sebagai preset baru</label>
          <input type="text" id="inEkPresetNama" class="form-control" placeholder="Nama preset, misal: Juz 30 Babak 1">
        </div>
        <button type="button" class="btn gold" style="margin-bottom:0;" onclick="simpanPresetEkstra()">💾 Simpan Sebagai Preset</button>
      </div>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="bukaSimakEkstraTabel()">✅ Selesai — Lihat Tabel Ekstra</button>
    `;
  } else {
    const opsiSurah = SURAH_META.map(m => `<option value="${m.n}">${m.n}. ${escapeHTML(m.name)}</option>`).join('');
    bodyHTML = `
      <div class="card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;">
        <b style="font-size:12.5px; color:#b45309;">Kolom baru untuk ${formatTanggalIndo(currentDate)}</b>
        <p style="font-size:10.5px; color:#92400e; margin:4px 0 0 0;">
          Contoh: target semester sudah tuntas, malam ini kelas disimak hafalan tambahan
          <b>An-Naba' 1-10</b>. Blok ini di luar target, jadi tidak mengubah persen capaian kelas.
        </p>
      </div>
      <div class="card">
        <div class="form-group">
          <label>Surah yang disetor</label>
          <select id="inEkKolomSurah" class="form-control">${opsiSurah}</select>
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <label>Blok ayat (contoh: 1-5, atau 6-16)</label>
          <input type="text" id="inEkKolomRange" class="form-control" placeholder="1-5" value="1-5">
        </div>
        <button type="button" class="btn gold" style="margin-bottom:0;" onclick="tambahKolomEkstra()">➕ Tambahkan ke Tabel</button>
      </div>
    `;
  }

  showModal('➕ Tambah Blok Hafalan Ekstra', tabsHTML + bodyHTML, { center: true, onBack: () => bukaSimakEkstraTabel() });
}

// Chip blok Ummi ditekan — tambah kolom & tandai chipnya tanpa menutup modal
async function chipEkstraDitekan(btn, surahNum, surahName, rangeStr) {
  if (!surahNum) { alert('Surah ini tidak dikenali di daftar 114 surah.'); return; }
  const baru = await tambahKolomEkstraDari(surahNum, surahName, rangeStr);
  if (baru) {
    btn.className = 'btn-small';
    btn.style.background = '#dcfce7';
    btn.style.color = '#166534';
    btn.innerHTML = '✓ ' + escapeHTML(rangeStr);
    showToast('➕ Kolom ' + surahName + ' ' + rangeStr + ' ditambahkan.');
    if (navigator.vibrate) navigator.vibrate(12);
  } else {
    showToast('Blok ini sudah ada di tabel hari ini.');
  }
}

// Tambah SEMUA blok satu surah dari bank Ummi
async function tambahSeluruhBlokSurahEkstra(surahNum, surahName) {
  const meta = SURAH_META.find(m => Number(m.n) === Number(surahNum));
  if (!meta) return;
  // Cari blok preset Ummi untuk surah ini pada juz aktif
  let bloks = null;
  if (typeof UMMI_JUZ_DATA !== 'undefined') {
    const jzAktif = window._ekTambahJuz || 30;
    const item = (UMMI_JUZ_DATA[jzAktif] || []).find(x => x.name === meta.name);
    if (item) bloks = item.ranges;
  }
  if (!bloks) { alert('Tidak ada blok preset untuk surah ini pada juz yang dipilih.'); return; }

  let n = 0;
  for (const r of bloks) {
    const baru = await tambahKolomEkstraDari(surahNum, meta.name, r);
    if (baru) n++;
  }
  showToast(n > 0 ? `➕ ${n} blok ${meta.name} ditambahkan.` : `Semua blok ${meta.name} sudah ada di tabel.`);
  pilihJuzEkstra(window._ekTambahJuz || 30);
}

// ---------- PRESET SAYA (SIMPAN / TERAPKAN / HAPUS) ----------
async function simpanPresetEkstra() {
  const inp = document.getElementById('inEkPresetNama');
  const nama = ((inp && inp.value) || '').trim();
  if (!nama) { alert('Beri nama presetnya dulu, contoh: Juz 30 Babak 1'); return; }

  const bloks = ekstraKolomSesi()
    .filter(c => (c.tgl || '') === currentDate)
    .map(c => ({ surahNum: Number(c.surahNum), surahName: c.surahName, rangeStr: c.rangeStr }));
  if (bloks.length === 0) { alert('Belum ada blok pada tanggal ini yang bisa disimpan.'); return; }

  ekstraPresets().push({ id: Date.now(), name: nama, bloks });
  await saveState(false);
  showToast(`⭐ Preset "${nama}" tersimpan (${bloks.length} blok).`, 'online');
  setTabTambahEkstra('preset');
}

async function terapkanPresetEkstra(id) {
  const p = ekstraPresets().find(x => Number(x.id) === Number(id));
  if (!p) return;
  let n = 0;
  for (const b of (p.bloks || [])) {
    const baru = await tambahKolomEkstraDari(b.surahNum, b.surahName, b.rangeStr);
    if (baru) n++;
  }
  showToast(n > 0 ? `📥 ${n} blok dari "${p.name}" ditambahkan ke tabel.` : `Seluruh blok "${p.name}" sudah ada di tabel.`, 'online');
}

async function hapusPresetEkstra(id) {
  const p = ekstraPresets().find(x => Number(x.id) === Number(id));
  if (!p) return;
  if (!confirm(`Hapus preset "${p.name}"?\n\nNilai yang sudah tercatat di tabel TIDAK ikut terhapus.`)) return;
  state.ekstraPresets = ekstraPresets().filter(x => Number(x.id) !== Number(id));
  await saveState(false);
  showToast('🗑️ Preset dihapus.');
  setTabTambahEkstra('preset');
}

// Jalur manual lama (tab ✍️ Manual)
async function tambahKolomEkstra() {
  const sel = document.getElementById('inEkKolomSurah');
  const inp = document.getElementById('inEkKolomRange');
  const surahNum = sel ? Number(sel.value) : 0;
  const meta = SURAH_META.find(m => m.n === surahNum);
  const rangeStr = ((inp && inp.value) || '').trim();
  if (!meta || !rangeStr) { alert('Isi blok ayatnya terlebih dahulu, contoh: 1-5'); return; }

  const baru = await tambahKolomEkstraDari(surahNum, meta.name, rangeStr);
  if (baru) showToast('➕ Kolom ' + meta.name + ' ' + rangeStr + ' ditambahkan.');
  bukaSimakEkstraTabel();
}

// ---------- OPSI KOLOM (KETUK KEPALA KOLOM) ----------
function bukaOpsiKolomEkstra(surahNum, rangeStr) {
  const kolom = ekstraKolomHariIni().find(c => Number(c.surahNum) === Number(surahNum) && String(c.rangeStr) === String(rangeStr));
  if (!kolom) return;

  let terisi = 0;
  (state.students || []).forEach(st => { if (ekstraIdxSetoran(st, kolom) >= 0) terisi++; });

  showModal(`🚀 Blok Ekstra: ${escapeHTML(kolom.surahName)} (${escapeHTML(kolom.rangeStr)})`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Tanggal: ${formatTanggalIndo(currentDate)}</b>
      <div style="font-size:11px; color:var(--ink); margin-top:3px;">${terisi} murid sudah dinilai pada blok ini hari ini.</div>
    </div>
    <button type="button" class="btn" style="margin-bottom:0;"
      data-sname="${escapeHTML(kolom.surahName)}" data-range="${escapeHTML(kolom.rangeStr)}"
      onclick="bukaMushafModal(this.getAttribute('data-sname'), this.getAttribute('data-range'), null, null, null)">📖 Buka Mushaf Tajwid</button>
    <button type="button" class="btn alt" style="margin-bottom:0;"
      data-snum="${Number(kolom.surahNum)}" data-range="${escapeHTML(kolom.rangeStr)}"
      onclick="kosongkanKolomEkstra(Number(this.getAttribute('data-snum')), this.getAttribute('data-range'))">🧹 Kosongkan Nilai Kolom Ini</button>
    <button type="button" class="btn danger" style="margin-bottom:0;"
      data-snum="${Number(kolom.surahNum)}" data-range="${escapeHTML(kolom.rangeStr)}"
      onclick="hapusKolomEkstra(Number(this.getAttribute('data-snum')), this.getAttribute('data-range'))">🗑️ Hapus Blok dari Sesi</button>
    <p style="font-size:10px; color:var(--muted); margin:8px 0 0 0;">
      Menghapus blok juga menghapus nilai seluruh murid pada blok ini untuk tanggal ${formatTanggalPendek(currentDate)}.
    </p>
  `);
}

async function kosongkanKolomEkstra(surahNum, rangeStr) {
  if (!confirm('Kosongkan nilai SELURUH murid pada blok ini untuk tanggal hari ini?')) return;
  let n = 0;
  (state.students || []).forEach(st => {
    if (!Array.isArray(st.extraSetoran)) return;
    const before = st.extraSetoran.length;
    st.extraSetoran = st.extraSetoran.filter(e =>
      !((e.tgl || '') === currentDate && Number(e.surahNum) === Number(surahNum) && String(e.rangeStr) === String(rangeStr)));
    n += before - st.extraSetoran.length;
  });
  await saveState(false);
  renderTabel();
  tutupModal();
  if (n > 0) showToast('🧹 ' + n + ' nilai blok dikosongkan.');
  bukaSimakEkstraTabel();
}

async function hapusKolomEkstra(surahNum, rangeStr) {
  if (!confirm('Hapus blok ini dari tabel sesi?\n\nNilai seluruh murid pada blok ini (tanggal hari ini) juga akan dihapus.')) return;
  window._ekstraKolomTabel = ekstraKolomSesi().filter(c =>
    !((c.tgl || '') === currentDate && Number(c.surahNum) === Number(surahNum) && String(c.rangeStr) === String(rangeStr)));
  let n = 0;
  (state.students || []).forEach(st => {
    if (!Array.isArray(st.extraSetoran)) return;
    const before = st.extraSetoran.length;
    st.extraSetoran = st.extraSetoran.filter(e =>
      !((e.tgl || '') === currentDate && Number(e.surahNum) === Number(surahNum) && String(e.rangeStr) === String(rangeStr)));
    n += before - st.extraSetoran.length;
  });
  await saveState(false);
  renderTabel();
  tutupModal();
  if (n > 0) showToast('🗑️ Blok ekstra dihapus (' + n + ' nilai ikut terhapus).');
  bukaSimakEkstraTabel();
}

// ---------- TOMBOL MASUK: MODE SIMAK (SATU PER SATU) ----------
const _v28BukaModeSimakAsli = window.bukaModeSimak;
window.bukaModeSimak = function (idx = 0) {
  const hasil = _v28BukaModeSimakAsli.apply(this, arguments);
  setTimeout(() => {
    const nav = document.querySelector('#modalBody .simak-nav');
    if (!nav || document.getElementById('btnSimakEkstraV28')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnSimakEkstraV28';
    btn.className = 'btn gold';
    btn.style.margin = '0 0 10px 0';
    btn.innerHTML = '🚀 Simak Hafalan Ekstra — Tabel Kotak';
    btn.addEventListener('click', bukaSimakEkstraTabel);
    nav.insertAdjacentElement('afterend', btn);
  }, 30);
  return hasil;
};

// ---------- TOMBOL MASUK: KARTU SETORAN EKSTRA DI PROFIL MURID ----------
const _v28KartuEkstraAsli = window.renderKartuSetoranEkstra;
window.renderKartuSetoranEkstra = function (st, dis = false) {
  let html = _v28KartuEkstraAsli.apply(this, arguments);
  if (!dis) {
    const tombolLama = `<button type="button" class="btn gold" style="margin-bottom:0;" onclick="bukaFormSetoranEkstra(${st.id})">➕ Catat Setoran Ekstra</button>`;
    const tombolBaru = `
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn gold" style="margin-bottom:0; flex:1; font-size:11.5px;" onclick="bukaSimakEkstraTabel()">🎙️ Simak Ekstra (Tabel)</button>
        <button type="button" class="btn alt" style="margin-bottom:0; flex:1; font-size:11.5px;" onclick="bukaFormSetoranEkstra(${st.id})">➕ Catat Manual</button>
      </div>`;
    if (html.indexOf(tombolLama) !== -1) html = html.replace(tombolLama, tombolBaru);
  }
  return html;
};
