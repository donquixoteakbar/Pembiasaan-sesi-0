// ==========================================
// V2.9.1 ADD-ON — DIMUAT PALING AKHIR (SETELAH v28-addon.js)
// ==========================================
// Isi modul (permintaan guru, 18 Desember 2026):
//   1. Menu Pengaturan DISEMBUNYIKAN selama Mode Pantau Rekan Guru —
//      tombol ⚙️ Setelan di navigasi bawah disembunyikan dan fungsi
//      bukaPengaturan / bukaSetelanIdentitas dijaga di sini (jaring pengaman).
//   2. PRESET CUSTOM PER GURU: di tab "⭐ Preset Saya" kini ada tombol
//      "✍️ Buat Preset Custom" — guru menyusun sendiri daftar blok (surah + ayat)
//      tanpa harus mengubah tabel hari ini, lalu menyimpannya sebagai preset
//      milik jurnalnya sendiri (state.ekstraPresets — tidak tercampur preset
//      guru lain; Bank Ummi tetap tersedia sebagai preset standar sekolah).
//   3. HAPUS TABEL HAFALAN EKSTRA: tabel Simak Ekstra kini punya tombol
//      "🗑️ Kosongkan Tabel Hari Ini" — menghapus seluruh blok & nilai ekstra
//      pada tanggal aktif sekaligus (dengan konfirmasi).
//   4. HAPUS TANGGAL KALENDER (2 CARA): ketuk tanggal hijau → pilih "Buka"
//      atau "Hapus Catatan", plus daftar "Kelola Tanggal Tercatat".
//   5. TARGET CUSTOM SAAT PENDAFTARAN: wizard langkah 3 punya pilihan
//      "Custom — Susun Sendiri Surah & Ayatnya".
//   6. HAPUS AKUN PIMPINAN: tab 👔 Tim dasbor pimpinan dapat menghapus akun
//      pimpinan lain (oleh Kepala Madrasah) dan akunnya sendiri.
// ==========================================

// ==========================================
// 1. PENJAGA MENU PENGATURAN PADA MODE PANTAU (READ-ONLY)
// ==========================================
['bukaPengaturan', 'bukaSetelanIdentitas'].forEach(namaFungsi => {
  const asli = window[namaFungsi];
  if (typeof asli !== 'function' || asli._v29PenjagaRO) return;
  const berjaga = function () {
    if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
      showToast('👁️ Mode Pantau Rekan: menu Pengaturan disembunyikan. Ketuk tombol "Keluar" di banner atas untuk kembali.');
      return;
    }
    return asli.apply(this, arguments);
  };
  berjaga._v29PenjagaRO = true;
  window[namaFungsi] = berjaga;
});

// ==========================================
// 2. PRESET CUSTOM PER GURU (BANGUN PRESET TANPA MENGUBAH TABEL HARI INI)
// ==========================================
function presetCustomDraft() {
  if (!Array.isArray(window._v29PresetCustomDraft)) window._v29PresetCustomDraft = [];
  return window._v29PresetCustomDraft;
}

function bukaBuatPresetCustom() {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }
  window._v29PresetCustomNama = window._v29PresetCustomNama || '';
  renderBuatPresetCustom();
}

function renderBuatPresetCustom(pesan = '') {
  const draft = presetCustomDraft();
  const opsiSurah = SURAH_META.map(m => `<option value="${m.n}">${m.n}. ${escapeHTML(m.name)} (${m.ayat} ayat)</option>`).join('');

  const listHTML = draft.length === 0
    ? '<div style="font-size:11px; color:var(--muted); border:1.5px dashed var(--line); border-radius:10px; padding:14px 10px; text-align:center;">Belum ada blok. Pilih surah, isi blok ayatnya, lalu ketuk ➕ Tambah.</div>'
    : draft.map((b, i) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid var(--line); border-radius:10px; margin-bottom:5px; background:var(--paper2);">
          <div style="font-size:12px; color:var(--ink); min-width:0;">
            <b>📖 ${escapeHTML(b.surahName)}</b> <span style="color:var(--muted); font-size:10.5px;">${escapeHTML(b.rangeStr)}</span>
          </div>
          <button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px; flex-shrink:0;" onclick="hapusBarisPresetCustom(${i})">✕</button>
        </div>
      `).join('');

  showModal('✍️ Buat Preset Custom', `
    <div class="card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;">
      <b style="font-size:12.5px; color:#b45309;">⭐ Preset milik jurnal Anda sendiri</b>
      <p style="font-size:10.5px; color:#92400e; margin:4px 0 0 0;">
        Susunan ini tersimpan di jurnal kelas Anda (ikut sinkron Cloud) dan <b>tidak tercampur</b> dengan preset guru lain.
        Preset standar sekolah tetap tersedia di tab 📚 Bank Ummi.
      </p>
    </div>
    ${pesan ? `<div class="card" style="background:#fef2f2; border-color:#fca5a5; color:#b91c1c; font-size:11.5px;">${pesan}</div>` : ''}

    <div class="card">
      <div class="form-group" style="margin-bottom:8px;">
        <label>Nama Preset</label>
        <input type="text" id="inV29PresetNama" class="form-control" placeholder="Contoh: Target Juz 30 Babak 2"
          value="${escapeHTML(window._v29PresetCustomNama || '')}" oninput="window._v29PresetCustomNama = this.value">
      </div>

      <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:6px; margin-bottom:6px;">
        <select id="inV29PresetSurah" class="form-control">${opsiSurah}</select>
        <input type="text" id="inV29PresetRange" class="form-control" placeholder="Blok: 1-5">
      </div>
      <small style="font-size:10px; color:var(--muted); display:block; margin-bottom:6px;">
        Kosongkan blok ayat untuk memakai <b>seluruh ayat</b> surah tersebut (otomatis satu blok penuh).
      </small>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-small gold" style="padding:7px 12px;" onclick="tambahBarisPresetCustom()">➕ Tambah Blok</button>
        <button type="button" class="btn-small alt" style="padding:7px 12px;" onclick="salinTabelKePresetCustom()">📄 Salin Blok Tabel Hari Ini</button>
      </div>
    </div>

    <div class="card">
      <b style="font-size:12px; color:var(--ink); display:block; margin-bottom:6px;">Daftar Blok Preset (${draft.length})</b>
      ${listHTML}
    </div>

    <button type="button" class="btn gold" style="margin-bottom:0;" onclick="simpanPresetCustomBaru()">💾 Simpan Sebagai Preset</button>
    <button type="button" class="btn alt" style="margin-bottom:0;" onclick="setTabTambahEkstra('preset')">◀ Kembali ke Preset Saya</button>
  `, { onBack: () => setTabTambahEkstra('preset') });
}

function tambahBarisPresetCustom() {
  const sel = document.getElementById('inV29PresetSurah');
  const inp = document.getElementById('inV29PresetRange');
  const meta = SURAH_META.find(m => m.n === Number(sel ? sel.value : 0));
  if (!meta) { renderBuatPresetCustom('Surah tidak dikenali.'); return; }
  const rRaw = ((inp && inp.value) || '').trim();
  const rangeStr = rRaw || ('1-' + meta.ayat);
  presetCustomDraft().push({ surahNum: meta.n, surahName: meta.name, rangeStr });
  renderBuatPresetCustom();
}

function hapusBarisPresetCustom(idx) {
  presetCustomDraft().splice(idx, 1);
  renderBuatPresetCustom();
}

// Salin kolom blok ekstra yang sudah ada pada tanggal aktif ke dalam draft preset
function salinTabelKePresetCustom() {
  const kolomHariIni = (typeof ekstraKolomHariIni === 'function') ? ekstraKolomHariIni() : [];
  if (kolomHariIni.length === 0) {
    renderBuatPresetCustom('Tabel ekstra pada tanggal ini masih kosong — tidak ada yang bisa disalin.');
    return;
  }
  let n = 0;
  kolomHariIni.forEach(c => {
    const duplikat = presetCustomDraft().some(b =>
      Number(b.surahNum) === Number(c.surahNum) && String(b.rangeStr) === String(c.rangeStr));
    if (!duplikat) {
      presetCustomDraft().push({ surahNum: Number(c.surahNum), surahName: c.surahName, rangeStr: c.rangeStr });
      n++;
    }
  });
  renderBuatPresetCustom(n > 0 ? `📄 ${n} blok dari tabel hari ini disalin ke draft.` : 'Seluruh blok tabel hari ini sudah ada di draft.');
}

async function simpanPresetCustomBaru() {
  const nama = String(window._v29PresetCustomNama || '').trim();
  const draft = presetCustomDraft();
  if (!nama) { renderBuatPresetCustom('Beri nama presetnya dulu, contoh: Target Juz 30 Babak 2'); return; }
  if (draft.length === 0) { renderBuatPresetCustom('Draft masih kosong — tambahkan minimal 1 blok hafalan.'); return; }

  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }

  if (!Array.isArray(state.ekstraPresets)) state.ekstraPresets = [];
  state.ekstraPresets.push({ id: Date.now(), name: nama, bloks: draft.map(b => ({ ...b })) });

  // Bersihkan draft & nama agar sesi berikutnya mulai baru
  window._v29PresetCustomDraft = [];
  window._v29PresetCustomNama = '';

  await saveState(false);
  showToast(`⭐ Preset custom "${nama}" tersimpan (${draft.length} blok).`, 'online');
  setTabTambahEkstra('preset');
}

// Sisipkan tombol "Buat Preset Custom" pada tab ⭐ Preset Saya (modul v28)
const _v29TambahKolomEkstraAsli = window.bukaTambahKolomEkstra;
window.bukaTambahKolomEkstra = function () {
  const hasil = _v29TambahKolomEkstraAsli ? _v29TambahKolomEkstraAsli.apply(this, arguments) : undefined;
  setTimeout(() => {
    if ((window._ekTambahTab || 'ummi') !== 'preset') return;
    const body = document.getElementById('modalBody');
    if (!body || document.getElementById('btnV29PresetCustom')) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <b style="font-size:12px; color:var(--ink); display:block; margin-bottom:4px;">✍️ Ingin menyusun preset dari nol?</b>
      <p style="font-size:10.5px; color:var(--muted); margin:0 0 8px 0;">
        Buat preset custom tanpa mengubah tabel hari ini — pilih surah & blok ayat satu per satu.
      </p>
      <button type="button" id="btnV29PresetCustom" class="btn alt" style="margin-bottom:0;" onclick="bukaBuatPresetCustom()">✍️ Buat Preset Custom</button>
    `;
    // Sisipkan sebelum tombol "Selesai" agar tombol penutup tetap paling bawah
    const tombolSelesai = Array.from(body.querySelectorAll('button.btn')).pop();
    if (tombolSelesai && tombolSelesai.parentNode === body) body.insertBefore(card, tombolSelesai);
    else body.appendChild(card);
  }, 40);
  return hasil;
};

// ==========================================
// 3. HAPUS SELURUH TABEL HAFALAN EKSTRA TANGGAL AKTIF
// ==========================================
async function hapusSeluruhTabelEkstra() {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }
  const kolomList = (typeof ekstraKolomHariIni === 'function') ? ekstraKolomHariIni() : [];
  let jmlNilai = 0;
  (state.students || []).forEach(st => {
    (st.extraSetoran || []).forEach(e => { if ((e.tgl || '') === currentDate) jmlNilai++; });
  });

  if (kolomList.length === 0 && jmlNilai === 0) {
    showToast('Tabel ekstra pada tanggal ini sudah kosong.');
    return;
  }

  const daftarKolom = kolomList.map(c => `• ${c.surahName} (${c.rangeStr})`).join('\n');
  if (!confirm(`Kosongkan SELURUH tabel hafalan ekstra tanggal ${formatTanggalIndo(currentDate)}?\n\nBlok yang terpasang:\n${daftarKolom || '(tidak ada)'}\n\n${jmlNilai} nilai setoran ekstra murid pada tanggal ini juga ikut terhapus.`)) return;

  // 1) Lepas seluruh kolom blok ekstra sesi tanggal aktif
  if (typeof ekstraKolomSesi === 'function') {
    window._ekstraKolomTabel = ekstraKolomSesi().filter(c => (c.tgl || '') !== currentDate);
  }

  // 2) Hapus seluruh nilai setoran ekstra bertanggal aktif
  let n = 0;
  (state.students || []).forEach(st => {
    if (Array.isArray(st.extraSetoran)) {
      const before = st.extraSetoran.length;
      st.extraSetoran = st.extraSetoran.filter(e => (e.tgl || '') !== currentDate);
      n += before - st.extraSetoran.length;
    }
  });

  await saveState(false);
  renderTabel();
  showToast(`🗑️ Tabel ekstra dikosongkan (${n} nilai ikut terhapus).`, 'online');
  if (typeof bukaSimakEkstraTabel === 'function') bukaSimakEkstraTabel();
}

// Sisipkan tombol "Kosongkan Tabel Hari Ini" pada tabel Simak Ekstra (modul v28)
const _v29BukaSimakEkstraAsli = window.bukaSimakEkstraTabel;
window.bukaSimakEkstraTabel = function () {
  const hasil = _v29BukaSimakEkstraAsli ? _v29BukaSimakEkstraAsli.apply(this, arguments) : undefined;
  setTimeout(() => {
    const body = document.getElementById('modalBody');
    if (!body || document.getElementById('btnV29KosongkanEkstra')) return;
    // Hanya pada modal tabel ekstra (ditandai tombol kembali ke Mode Simak)
    const tombolKembali = Array.from(body.querySelectorAll('button')).find(b =>
      (b.textContent || '').indexOf('Kembali ke Mode Simak') !== -1);
    if (!tombolKembali) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnV29KosongkanEkstra';
    btn.className = 'btn danger';
    btn.style.marginBottom = '0';
    btn.innerHTML = '🗑️ Kosongkan Tabel Ekstra Hari Ini';
    btn.addEventListener('click', hapusSeluruhTabelEkstra);
    tombolKembali.parentNode.insertBefore(btn, tombolKembali);
  }, 40);
  return hasil;
};

// ==========================================
// 4. TOMBOL ⚙️ SETELAN DISEMBUNYIKAN SAAT MODE PANTAU (nav bawah)
// ==========================================
(function sembunyikanSetelanSaatPantau() {
  const banner = document.getElementById('readOnlyBanner');
  const navSetelan = document.getElementById('navSetelan');
  if (!banner || !navSetelan || banner._v29PengamatSetelan) return;
  banner._v29PengamatSetelan = true;
  const terapkan = () => {
    const bannerTampil = !banner.classList.contains('hidden');
    navSetelan.classList.toggle('hidden', bannerTampil && !!isPeerReadOnlyMode);
  };
  terapkan();
  new MutationObserver(terapkan).observe(banner, { attributes: true, attributeFilter: ['class'] });
})();

// ==========================================
// 5. KALENDER: HAPUS TANGGAL (2 CARA) — KETUK TANGGAL HIJAU & KELOLA TANGGAL
// ==========================================
window.bukaKalenderRekap = function (y, m) {
  if (typeof y === 'number') calViewYear = y;
  else {
    const p = currentDate.split('-');
    calViewYear = parseInt(p[0], 10);
    calViewMonth = parseInt(p[1], 10) - 1;
  }
  if (typeof m === 'number') calViewMonth = m;

  if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
  if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }

  const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
  const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

  const dayHeaders = ['Min','Sen','Sel','Rab','Kam','Jum','Sab']
    .map(d => `<div class="cal-day-name">${d}</div>`).join('');

  let cellsHTML = '';
  for (let i = 0; i < firstDay; i++) {
    cellsHTML += `<div class="cal-cell empty"></div>`;
  }
  const bolehHapus = typeof isPeerReadOnlyMode !== 'undefined' && !isPeerReadOnlyMode;
  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isFilled = apakahTanggalTerisi(ymd);
    const isActive = (ymd === currentDate);

    // v2.9.1: tanggal yang SUDAH tercatat dibuka lewat dialog opsi (pilih / hapus);
    // tanggal kosong tetap langsung dipilih. Di mode pantau semua langsung dipilih.
    const aksi = (isFilled && bolehHapus)
      ? `bukaOpsiTanggalKalender('${ymd}')`
      : `pilihTanggalKalender('${ymd}')`;

    cellsHTML += `
      <div class="cal-cell ${isFilled ? 'filled' : ''} ${isActive ? 'active-date' : ''}"
        onclick="${aksi}">${day}</div>
    `;
  }

  // v2.9.1: daftar tanggal tercatat pada bulan ini (untuk penghapusan cepat)
  const tercatatBulanIni = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (apakahTanggalTerisi(ymd)) tercatatBulanIni.push(ymd);
  }
  const kelolaHTML = (!bolehHapus || tercatatBulanIni.length === 0) ? '' : `
    <div class="card" style="margin-top:10px;">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">🗑️ Kelola Tanggal Tercatat (${monthNames[calViewMonth]} ${calViewYear})</b>
      <p style="font-size:10.5px; color:var(--muted); margin:0 0 8px 0;">
        Salah tekan tanggal? Hapus di sini — nilai, kehadiran &amp; setoran ekstra pada tanggal itu ikut terhapus.
      </p>
      <div style="max-height:150px; overflow-y:auto;">
        ${tercatatBulanIni.slice().reverse().map(ymd => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 2px; border-bottom:1px dashed var(--line);">
            <span style="font-size:12px; font-weight:700; color:var(--ink);">📅 ${formatTanggalIndo(ymd)}${ymd === currentDate ? ' <span style="font-size:9px; color:var(--green);">(aktif)</span>' : ''}</span>
            <button type="button" class="btn-small danger" style="padding:3px 9px; font-size:10px;"
              onclick="hapusTanggalKalender('${ymd}')">🗑️ Hapus</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  showModal('📅 Kalender Pertemuan & Rekap', `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <button type="button" class="btn-small alt" onclick="bukaKalenderRekap(${calViewYear}, ${calViewMonth - 1})">◀ Bulan Lalu</button>
      <b style="font-size:14px; color:var(--green);">${monthNames[calViewMonth]} ${calViewYear}</b>
      <button type="button" class="btn-small alt" onclick="bukaKalenderRekap(${calViewYear}, ${calViewMonth + 1})">Bulan Depan ▶</button>
    </div>

    <div class="card" style="padding:10px;">
      <div class="cal-grid">${dayHeaders}${cellsHTML}</div>
    </div>

    <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--muted); margin-bottom:10px; padding:0 4px;">
      <span>🟢 Hijau: Pertemuan tercatat</span>
      <span>🟡 Bingkai Emas: Tanggal aktif</span>
    </div>

    ${bolehHapus ? '<div style="font-size:10.5px; color:#92400e; background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:6px 9px; margin-bottom:10px;">💡 Ketuk <b>tanggal hijau</b> untuk memilih ulang atau <b>menghapus</b> catatan hari itu (misal salah tekan 31 Desember).</div>' : ''}

    ${kelolaHTML}

    <button type="button" class="btn" onclick="pilihTanggalKalender('${getTodayYMD()}')">📍 Lompat ke Hari Ini (${formatTanggalPendek(getTodayYMD())})</button>
  `);
};

// v2.9.1: dialog opsi ketuk tanggal yang sudah tercatat (pilih ulang / hapus)
function bukaOpsiTanggalKalender(ymd) {
  const rec = (state.history || {})[ymd] || {};
  const jmlNilai = Object.keys(rec.marks || {}).filter(k => !!rec.marks[k]).length;
  const jmlHadir = Object.keys(rec.attendance || {}).length;
  let jmlEkstra = 0;
  (state.students || []).forEach(st => {
    (st.extraSetoran || []).forEach(e => { if ((e.tgl || '') === ymd) jmlEkstra++; });
  });

  showModal(`📅 ${formatTanggalIndo(ymd)}`, `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12.5px; color:var(--th-surah-ink);">Tanggal ini sudah ada catatannya</b>
      <div style="font-size:11.5px; color:var(--ink); margin-top:4px; line-height:1.6;">
        ✓ Nilai tercatat: <b>${jmlNilai}</b> kotak &bull; Kehadiran: <b>${jmlHadir}</b> murid &bull; Setoran ekstra: <b>${jmlEkstra}</b>
      </div>
    </div>
    <button type="button" class="btn" style="margin-bottom:0;" onclick="pilihTanggalKalender('${ymd}')">📋 Buka Tanggal Ini</button>
    <button type="button" class="btn danger" style="margin-bottom:0;" onclick="hapusTanggalKalender('${ymd}')">🗑️ Hapus Catatan Tanggal Ini</button>
    <p style="font-size:10px; color:var(--muted); margin:8px 0 0 0;">
      Menghapus akan mengosongkan tanggal ini dari kalender &amp; rekap — cocok bila tanggal ter-tekan salah
      (contoh: 31 Desember padahal belum tanggal itu).
    </p>
  `);
}

// v2.9.1: hapus seluruh catatan satu tanggal (nilai, kehadiran, setoran ekstra)
async function hapusTanggalKalender(ymd) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only): tanggal tidak dapat dihapus.');
    return;
  }
  const rec = (state.history || {})[ymd];
  const jmlNilai = rec ? Object.keys(rec.marks || {}).filter(k => !!rec.marks[k]).length : 0;
  const jmlHadir = rec ? Object.keys(rec.attendance || {}).length : 0;
  let jmlEkstra = 0;
  (state.students || []).forEach(st => {
    (st.extraSetoran || []).forEach(e => { if ((e.tgl || '') === ymd) jmlEkstra++; });
  });

  if (!rec && jmlEkstra === 0) { showToast('Tanggal ini sudah tidak punya catatan.'); return; }
  if (!confirm(`Hapus catatan ${formatTanggalIndo(ymd)}?\n\nYang ikut terhapus:\n• ${jmlNilai} kotak nilai hari itu\n• ${jmlHadir} data kehadiran\n• ${jmlEkstra} setoran ekstra\n\nTanggal ini akan hilang dari kalender pertemuan & rekap.`)) return;

  // 1) Hapus riwayat hari tsb (marks, kehadiran, aspek, catatan)
  if (state.history) delete state.history[ymd];

  // 2) Hapus setoran ekstra yang ber-tanggal hari tsb
  (state.students || []).forEach(st => {
    if (Array.isArray(st.extraSetoran)) {
      st.extraSetoran = st.extraSetoran.filter(e => (e.tgl || '') !== ymd);
    }
  });

  // 3) Hapus kolom blok ekstra sesi yang ber-tanggal hari tsb (jika modul v28 aktif)
  if (Array.isArray(window._ekstraKolomTabel)) {
    window._ekstraKolomTabel = window._ekstraKolomTabel.filter(c => (c.tgl || '') !== ymd);
  }

  // 4) Bila tanggal aktif sama dengan yang dihapus, kembali ke hari ini
  if (currentDate === ymd) {
    currentDate = getTodayYMD();
    ensureDayHistory(currentDate);
    perbaruiHeaderUI();
  }

  await saveState(false);
  renderTabel();
  tutupModal();
  showToast(`🗑️ Catatan ${formatTanggalIndo(ymd)} dihapus dari kalender.`, 'online');
  bukaKalenderRekap();
}

// ==========================================
// 6. WIZARD PENDAFTARAN: TARGET CUSTOM (SUSUN SENDIRI SURAH & AYAT)
// ==========================================
const _v29MulaiWizardAsli = window.mulaiWizardDaftarGuru;
window.mulaiWizardDaftarGuru = function () {
  const hasil = _v29MulaiWizardAsli ? _v29MulaiWizardAsli.apply(this, arguments) : undefined;
  if (!Array.isArray(wizardDraft.customSurahs)) wizardDraft.customSurahs = [];
  // v2.9.5: default Tahun Ajaran & Semester untuk jurnal baru (saran dari tanggal hari ini)
  try {
    const saran = (window.V295Semester && window.V295Semester.saranTA) ? window.V295Semester.saranTA() : { ta: '', semester: 1 };
    if (!wizardDraft.tahunAjaran) wizardDraft.tahunAjaran = saran.ta;
    if (!wizardDraft.semester) wizardDraft.semester = saran.semester;
  } catch (e) {}
  if (!wizardDraft.v295Lanjut) wizardDraft.v295Lanjut = null;
  return hasil;
};

// v2.9.5: simpan isian Tahun Ajaran & Semester dari langkah 2 wizard
const _v29SimpanDraftStep2Asli = window.simpanDraftStep2;
window.simpanDraftStep2 = function () {
  const hasil = _v29SimpanDraftStep2Asli ? _v29SimpanDraftStep2Asli.apply(this, arguments) : undefined;
  try {
    if (document.getElementById('wizTahunAjaran')) wizardDraft.tahunAjaran = document.getElementById('wizTahunAjaran').value.trim();
    if (document.getElementById('wizSemester')) wizardDraft.semester = Number(document.getElementById('wizSemester').value) || 1;
  } catch (e) {}
  return hasil;
};

window.renderWizardDaftarGuru = function () {
  const step = wizardDraft.step;
  const pct = step * 25;

  const progressHeader = `
    <div style="margin-bottom:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:800; color:var(--green); margin-bottom:5px;">
        <span>Langkah ${step} dari 4</span>
        <span>${pct}% Selesai</span>
      </div>
      <div style="height:7px; background:var(--paper2); border-radius:99px; overflow:hidden;">
        <div style="height:100%; width:${pct}%; background:linear-gradient(90deg, var(--green), var(--gold)); transition:width 0.25s;"></div>
      </div>
    </div>
  `;

  if (step === 1) {
    const avSrc = wizardDraft.guruFotoData || getAvatarDataUrl(wizardDraft.guruAvatar) ||
      "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

    showModal('📝 Daftar Jurnal Baru (1/4)', `
      ${progressHeader}
      <div class="card" style="text-align:center;">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:10px;">Identitas Ustadz / Ustadzah</b>
        <img src="${avSrc}" alt="Avatar Guru" style="width:76px; height:76px; border-radius:50%; object-fit:cover; border:3px solid var(--gold); background:#fff;">
        <div style="margin-top:8px; display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-small alt" onclick="simpanDraftStep1(); bukaPemilihAvatar('wizard_guru')">
            🎭 Avatar Guru
          </button>
          <button type="button" class="btn-small alt" onclick="unggahFotoDariPemilihAvatar('wizard_guru')">
            📷 Unggah Foto
          </button>
        </div>
        <div class="form-group" style="text-align:left; margin-top:12px; margin-bottom:0;">
          <label>Nama Lengkap &amp; Gelar Guru *</label>
          <input type="text" id="wizGuru" class="form-control" value="${escapeHTML(wizardDraft.guru)}" placeholder="Contoh: Ustadz Ali Akbar, S.Pd">
        </div>
      </div>

      <button type="button" class="btn" style="margin-bottom:0;" onclick="lanjutWizardStep1()">Selanjutnya →</button>
    `);
    return;
  }

  if (step === 2) {
    const tingkatOpts = KELAS_TINGKAT_LIST.map(t =>
      `<option value="${t}" ${wizardDraft.tingkat === t ? 'selected' : ''}>Kelas ${t}</option>`
    ).join('');

    const rombelOpts = KELAS_ROMBEL_LIST.map(r =>
      `<option value="${r.num}" ${wizardDraft.rombelNum === r.num ? 'selected' : ''}>${r.num} — ${r.code} (${r.full})</option>`
    ).join('');

    const previewKelas = parseKelasInfo(buildKelasValue(wizardDraft.tingkat, wizardDraft.rombelNum));

    showModal('📝 Daftar Jurnal Baru (2/4)', `
      ${progressHeader}
      <div class="card">
        <div class="form-group">
          <label>Kode Lembaga Sekolah *</label>
          <div style="display:flex; gap:6px;">
            <input type="text" id="wizKodeLembaga" class="form-control" style="text-transform:uppercase; font-weight:800;"
              value="${escapeHTML(wizardDraft.kodeLembaga)}" placeholder="Contoh: MIPDF">
            <button type="button" class="btn-small alt" style="flex-shrink:0;" onclick="cekKodeLembagaWizard()">🔍 Cek Kode</button>
          </div>
          <small style="font-size:10px; color:var(--muted);">Gunakan kode yang sama se-sekolah agar terhubung ke Dasbor Pimpinan.</small>
        </div>

        <div class="form-group">
          <label>Nama Sekolah / Madrasah *</label>
          <input type="text" id="wizSekolah" class="form-control" value="${escapeHTML(wizardDraft.sekolah)}" placeholder="Contoh: MI Plus Darul Falah">
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="form-group">
            <label>Kota / Kabupaten</label>
            <input type="text" id="wizKota" class="form-control" value="${escapeHTML(wizardDraft.kota)}" placeholder="Contoh: Jombang">
          </div>
          <div class="form-group">
            <label>Kepala Madrasah</label>
            <input type="text" id="wizKepsek" class="form-control" value="${escapeHTML(wizardDraft.kepsek)}" placeholder="Nama Kepsek">
          </div>
        </div>

        <div style="border-top:1px dashed var(--line); padding-top:10px; margin-top:4px;">
          <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:6px;">
            🏫 Pilih Tingkat &amp; Rombel Kelas *
          </label>
          <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
            <div>
              <small style="font-size:10px; color:var(--muted); font-weight:700;">Tingkat (1–6)</small>
              <select id="wizTingkat" class="form-control" onchange="updatePreviewKelasWizard()">${tingkatOpts}</select>
            </div>
            <div>
              <small style="font-size:10px; color:var(--muted); font-weight:700;">Rombel (1–5)</small>
              <select id="wizRombel" class="form-control" onchange="updatePreviewKelasWizard()">${rombelOpts}</select>
            </div>
          </div>

          <div id="wizKelasPreviewBox" style="margin-top:8px; background:var(--th-surah); border:1.5px solid var(--green); border-radius:12px; padding:9px 12px;">
            <div style="font-size:14px; font-weight:900; color:var(--th-surah-ink);">
              Kelas Terpilih: ${escapeHTML(previewKelas.shortLabel)}
            </div>
            <div style="font-size:11px; color:var(--ink); margin-top:2px;">
              Kode lama: <b>${escapeHTML(previewKelas.legacyLabel)}</b> &bull; Rombel <b>${escapeHTML(previewKelas.full)}</b>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">📅 Semester &amp; Tahun Ajaran (v2.9.5)</b>
        <div style="display:grid; grid-template-columns:1.4fr 1fr; gap:8px;">
          <div class="form-group" style="margin-bottom:6px;">
            <label>Tahun Ajaran</label>
            <input type="text" id="wizTahunAjaran" class="form-control" placeholder="Contoh: 2026/2027" value="${escapeHTML(wizardDraft.tahunAjaran || '')}">
          </div>
          <div class="form-group" style="margin-bottom:6px;">
            <label>Semester</label>
            <select id="wizSemester" class="form-control">
              <option value="1" ${Number(wizardDraft.semester) === 1 ? 'selected' : ''}>Semester 1 (Ganjil)</option>
              <option value="2" ${Number(wizardDraft.semester) === 2 ? 'selected' : ''}>Semester 2 (Genap)</option>
            </select>
          </div>
        </div>

        <div style="border-top:1px dashed var(--line); padding-top:10px; margin-top:6px;">
          <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:4px;">🔁 Lanjutkan dari Kelas / Semester Sebelumnya (opsional)</label>
          <small style="font-size:10.5px; color:var(--muted); display:block; margin-bottom:8px;">
            Bawa daftar murid (nama, foto, avatar &amp; bingkai) + rangkuman hafalan terakhir ke jurnal baru. Jurnal lama tetap utuh sebagai arsip; guru baru tetap mendapat Kode Jurnal &amp; PIN sendiri.
          </small>
          ${(window.V295Semester && window.V295Semester.rangkumanLanjutHTML) ? window.V295Semester.rangkumanLanjutHTML() : ''}
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <label class="btn-small alt" style="padding:7px 12px; cursor:pointer; display:inline-flex; align-items:center; gap:5px; margin:0;">📁 Dari File Backup JSON
              <input type="file" accept=".json,.JSON" style="display:none;" onchange="v295LanjutkanJSONChange(event)">
            </label>
            <button type="button" class="btn-small alt" style="padding:7px 12px;" onclick="v295LanjutkanTarikCloud()">☁️ Tarik dari Jurnal Lama (Cloud)</button>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0;" onclick="simpanDraftStep2(); wizardDraft.step = 1; renderWizardDaftarGuru();">← Kembali</button>
        <button type="button" class="btn" style="margin:0;" onclick="lanjutWizardStep2()">Selanjutnya →</button>
      </div>
    `);
    return;
  }

  if (step === 3) {
    const countLines = (wizardDraft.muridRaw || '').split('\n').map(x => x.trim()).filter(Boolean).length;
    const isCustom = wizardDraft.presetKey === 'custom';

    // v2.9.1: pembangun target CUSTOM (surah + blok ayat diatur sendiri)
    const customBoxHTML = !isCustom ? '' : `
      <div class="form-group" style="margin-bottom:0; border-top:1px dashed var(--line); padding-top:10px;">
        <label style="margin-bottom:6px;">✍️ Susun Target Sendiri (Surah &amp; Blok Ayat)</label>
        <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:6px; margin-bottom:6px;">
          <select id="wizCusSurah" class="form-control">
            ${SURAH_META.map(m => `<option value="${m.n}">${m.n}. ${escapeHTML(m.name)} (${m.ayat} ayat)</option>`).join('')}
          </select>
          <input type="text" id="wizCusRange" class="form-control" placeholder="Blok: 1-5, 6-11">
        </div>
        <small style="font-size:10px; color:var(--muted); display:block; margin-bottom:6px;">
          Tulis blok ayat dipisah koma, contoh: <b>1-5, 6-11, 12-19</b>. Kosongkan untuk memakai <b>seluruh ayat</b> surah tersebut (otomatis satu blok penuh).
        </small>
        <button type="button" class="btn-small gold" style="padding:7px 12px;" onclick="tambahSurahCustomWizard()">➕ Tambah Surah ke Target</button>

        <div id="wizCusList" style="margin-top:9px;">
          ${(wizardDraft.customSurahs || []).length === 0
            ? '<div style="font-size:11px; color:var(--muted); border:1.5px dashed var(--line); border-radius:10px; padding:12px; text-align:center;">Belum ada surah. Pilih surah di atas, isi blok ayatnya, lalu ketuk Tambah.</div>'
            : (wizardDraft.customSurahs || []).map((cs, i) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px solid var(--line); border-radius:10px; margin-bottom:5px; background:var(--paper2);">
                <div style="min-width:0;">
                  <b style="font-size:12px; color:var(--ink);">📖 ${escapeHTML(cs.name)}</b>
                  <div style="font-size:10px; color:var(--muted);">${(cs.ranges || []).map(r => escapeHTML(r)).join(' • ')}</div>
                </div>
                <div style="display:flex; gap:4px; flex-shrink:0;">
                  <button type="button" class="btn-small alt" style="padding:3px 8px; font-size:10px;" onclick="geserSurahCustomWizard(${i}, -1)">▲</button>
                  <button type="button" class="btn-small alt" style="padding:3px 8px; font-size:10px;" onclick="geserSurahCustomWizard(${i}, 1)">▼</button>
                  <button type="button" class="btn-small danger" style="padding:3px 8px; font-size:10px;" onclick="hapusSurahCustomWizard(${i})">✕</button>
                </div>
              </div>
            `).join('')}
        </div>
      </div>
    `;

    showModal('📝 Daftar Jurnal Baru (3/4)', `
      ${progressHeader}
      <div class="card">
        <div class="form-group">
          <label>Target Hafalan Awal</label>
          <select id="wizPreset" class="form-control" onchange="simpanDraftStep3(); renderWizardDaftarGuru();">
            <option value="juz30_ummi" ${wizardDraft.presetKey === 'juz30_ummi' ? 'selected' : ''}>Juz 30 Lengkap (An-Naba' – An-Nas) — Metode Ummi</option>
            <option value="juz30_pendek" ${wizardDraft.presetKey === 'juz30_pendek' ? 'selected' : ''}>Juz 30 Surah Pilihan (Pemula)</option>
            <option value="juz29_ummi" ${wizardDraft.presetKey === 'juz29_ummi' ? 'selected' : ''}>Juz 29 Lengkap (Al-Mulk – Al-Mursalat)</option>
            <option value="juz1_ummi" ${wizardDraft.presetKey === 'juz1_ummi' ? 'selected' : ''}>Juz 1 (Al-Fatihah &amp; Al-Baqarah 1-141)</option>
            <option value="custom" ${isCustom ? 'selected' : ''}>✍️ Custom — Susun Sendiri Surah &amp; Ayatnya (v2.9.1)</option>
          </select>
          <small style="font-size:10px; color:var(--muted);">Preset sekolah (Ummi) siap pakai; pilih Custom bila target kelas Anda berbeda.</small>
        </div>

        ${customBoxHTML}

        <div class="form-group" style="margin-bottom:0; ${isCustom ? 'border-top:1px dashed var(--line); padding-top:10px; margin-top:10px;' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <label style="margin:0;">Daftar Nama Murid (1 Nama per Baris) *</label>
            <span id="wizMuridCountBadge" style="font-size:11px; font-weight:800; color:var(--green);">${countLines} Murid</span>
          </div>
          <textarea id="wizMurid" class="form-control" style="min-height:135px; line-height:1.5;"
            placeholder="Tempel daftar nama dari WhatsApp atau ketik ke bawah:&#10;Ahmad Zaki&#10;A'isyah Humaira&#10;Muhammad Rayyan"
            oninput="updateHitunganMuridWizard(this.value)">${escapeHTML(wizardDraft.muridRaw)}</textarea>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0;" onclick="simpanDraftStep3(); wizardDraft.step = 2; renderWizardDaftarGuru();">← Kembali</button>
        <button type="button" class="btn" style="margin:0;" onclick="lanjutWizardStep3()">Selanjutnya →</button>
      </div>
    `);
    return;
  }

  if (step === 4) {
    const infoKelas = parseKelasInfo(buildKelasValue(wizardDraft.tingkat, wizardDraft.rombelNum));
    const jmlMurid = (wizardDraft.muridRaw || '').split('\n').map(x => x.trim()).filter(Boolean).length;
    // v2.9.1: ringkasan target custom
    const targetLabel = wizardDraft.presetKey === 'custom'
      ? `✍️ Custom — ${(wizardDraft.customSurahs || []).length} surah, ${(wizardDraft.customSurahs || []).reduce((a, cs) => a + (cs.ranges || []).length, 0)} blok ayat`
      : ({ juz30_ummi: 'Juz 30 Lengkap (Ummi)', juz30_pendek: 'Juz 30 Surah Pilihan', juz29_ummi: 'Juz 29 Lengkap (Ummi)', juz1_ummi: 'Juz 1 (Ummi)' }[wizardDraft.presetKey] || wizardDraft.presetKey);

    showModal('📝 Daftar Jurnal Baru (4/4)', `
      ${progressHeader}
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🔐 Buat PIN Keamanan Guru</b>
        <div class="form-group" style="margin-bottom:0;">
          <label>PIN Guru (4–6 Digit Angka) *</label>
          <div class="pin-input-wrap">
            <input type="password" inputmode="numeric" maxlength="6" id="wizPin" class="form-control"
              value="${escapeHTML(wizardDraft.pin)}" placeholder="Contoh: 123456">
            <button type="button" class="btn-eye-pin" onclick="togglePinEye('wizPin', this)">👁️</button>
          </div>
          <small style="font-size:10px; color:var(--muted);">PIN ini digunakan saat Anda masuk ulang atau membuka jurnal di HP lain.</small>
        </div>
      </div>

      <div class="card" style="background:var(--paper2);">
        <b style="font-size:12px; color:var(--ink); display:block; margin-bottom:6px;">📋 Ringkasan Pendaftaran:</b>
        <div style="font-size:12px; line-height:1.65; color:var(--ink);">
          <div>• Guru: <b>${escapeHTML(wizardDraft.guru)}</b></div>
          <div>• Sekolah: <b>${escapeHTML(wizardDraft.sekolah)}</b> (${escapeHTML(wizardDraft.kodeLembaga)})</div>
          <div>• Kelas: <b>${escapeHTML(infoKelas.shortLabel)}</b> <span style="color:var(--muted);">(Kode lama: ${escapeHTML(infoKelas.legacyLabel)})</span></div>
          <div>• Target Hafalan: <b>${escapeHTML(targetLabel)}</b></div>
          <div>• Jumlah Murid: <b>${jmlMurid} Murid</b></div>
          <div>• Semester: <b>${escapeHTML('Semester ' + (Number(wizardDraft.semester) || 1) + (wizardDraft.tahunAjaran ? ' • TA ' + wizardDraft.tahunAjaran : ''))}</b></div>
          ${(window.V295Semester && window.V295Semester.rangkumanLanjutHTML) ? window.V295Semester.rangkumanLanjutHTML() : ''}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.8fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0;" onclick="wizardDraft.pin = (document.getElementById('wizPin').value || '').trim(); wizardDraft.step = 3; renderWizardDaftarGuru();">← Kembali</button>
        <button type="button" class="btn gold" style="margin:0;" onclick="eksekusiSelesaiWizardGuru()">✅ Selesai &amp; Masuk Jurnal</button>
      </div>
    `);
  }
};

window.lanjutWizardStep3 = function () {
  simpanDraftStep3();
  if (wizardDraft.presetKey === 'custom' && (wizardDraft.customSurahs || []).length === 0) {
    alert('Target Custom masih kosong. Susun minimal 1 surah beserta blok ayatnya terlebih dahulu.');
    return;
  }
  const names = (wizardDraft.muridRaw || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (names.length === 0) {
    alert('Masukkan minimal 1 nama murid (satu nama per baris).');
    return;
  }
  wizardDraft.step = 4;
  renderWizardDaftarGuru();
};

// ============ v2.9.1: TARGET CUSTOM SAAT PENDAFTARAN ============
// Surah & blok ayat disusun sendiri — hasilnya dipakai sebagai target semester jurnal baru.
function tambahSurahCustomWizard() {
  simpanDraftStep3(); // jaga isian nama murid tetap tersimpan saat layar dirender ulang
  const sel = document.getElementById('wizCusSurah');
  const inp = document.getElementById('wizCusRange');
  const meta = SURAH_META.find(m => m.n === Number(sel ? sel.value : 0));
  const rRaw = ((inp && inp.value) || '').trim();
  if (!meta) { alert('Pilih surahnya terlebih dahulu.'); return; }
  if (!rRaw) {
    // Kosong = satu blok penuh seluruh ayat surah ini
    wizardDraft.customSurahs.push({ name: meta.name, ranges: ['1-' + meta.ayat] });
  } else {
    const ranges = rRaw.split(',').map(x => x.trim()).filter(Boolean);
    if (ranges.length === 0) { alert('Contoh blok ayat: 1-5, 6-11'); return; }
    wizardDraft.customSurahs.push({ name: meta.name, ranges });
  }
  renderWizardDaftarGuru();
}

function hapusSurahCustomWizard(idx) {
  simpanDraftStep3();
  wizardDraft.customSurahs.splice(idx, 1);
  renderWizardDaftarGuru();
}

function geserSurahCustomWizard(idx, dir) {
  simpanDraftStep3();
  const target = idx + dir;
  if (target < 0 || target >= wizardDraft.customSurahs.length) return;
  const tmp = wizardDraft.customSurahs[idx];
  wizardDraft.customSurahs[idx] = wizardDraft.customSurahs[target];
  wizardDraft.customSurahs[target] = tmp;
  renderWizardDaftarGuru();
}

window.eksekusiSelesaiWizardGuru = async function () {
  const pin = (document.getElementById('wizPin').value || '').trim();
  if (!/^\d{4,6}$/.test(pin)) {
    alert('PIN Guru wajib diisi 4 sampai 6 digit angka.');
    return;
  }
  wizardDraft.pin = pin;

  const studentNames = wizardDraft.muridRaw.split('\n').map(n => n.trim()).filter(Boolean);
  const students = studentNames.map((name, idx) => ({
    id: Date.now() + idx,
    name,
    nickname: '',
    notes: '',
    avatar: ''
  }));

  // v2.9.5: bila memilih "Lanjutkan dari Kelas/Semester Sebelumnya", gunakan daftar murid
  // UTUH dari jurnal asal (id sama → foto, avatar & bingkai otomatis terbawa)
  const lanjutV295 = (wizardDraft.v295Lanjut && wizardDraft.v295Lanjut.sumber) ? wizardDraft.v295Lanjut : null;
  const studentsFinal = (lanjutV295 && Array.isArray(lanjutV295.sumber.students) && lanjutV295.sumber.students.length)
    ? JSON.parse(JSON.stringify(lanjutV295.sumber.students))
    : students;

  let surahSrc = UMMI_JUZ_DATA[30];
  if (wizardDraft.presetKey === 'juz30_pendek') {
    surahSrc = [
      { name: "An-Naba'", ranges: ["1-5", "6-16", "17-20", "21-30", "31-36", "37-40"] },
      { name: "Al-A'la", ranges: ["1-5", "6-10", "11-15", "16-19"] },
      { name: "Al-Ikhlas", ranges: ["1-4"] },
      { name: "Al-Falaq", ranges: ["1-5"] },
      { name: "An-Nas", ranges: ["1-6"] }
    ];
  } else if (wizardDraft.presetKey === 'juz29_ummi') {
    surahSrc = UMMI_JUZ_DATA[29];
  } else if (wizardDraft.presetKey === 'juz1_ummi') {
    surahSrc = UMMI_JUZ_DATA[1];
  } else if (wizardDraft.presetKey === 'custom') {
    // v2.9.1: target disusun sendiri guru saat pendaftaran
    surahSrc = (wizardDraft.customSurahs || []).map(cs => ({ name: cs.name, ranges: [...(cs.ranges || [])] }));
  }

  const surahs = surahSrc.map((s, idx) => ({
    id: 's_' + Date.now().toString(36) + '_' + idx,
    name: s.name,
    ranges: [...s.ranges]
  }));

  const kelasFormatted = buildKelasValue(wizardDraft.tingkat, wizardDraft.rombelNum);
  const cleanKelasCode = kelasFormatted.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const randSuffix = Math.floor(100 + Math.random() * 899);
  const generatedSyncId = `${wizardDraft.kodeLembaga.slice(0, 6)}_${cleanKelasCode}_${randSuffix}`;

  isPeerReadOnlyMode = false;
  isPimpinanMode = false;
  currentDate = getTodayYMD();

  state = {
    ...state,
    setupDone: true,
    guru: wizardDraft.guru,
    guruAvatar: wizardDraft.guruAvatar || '',
    sekolah: wizardDraft.sekolah,
    kota: wizardDraft.kota,
    kepsek: wizardDraft.kepsek,
    kodeLembaga: wizardDraft.kodeLembaga,
    kelas: kelasFormatted,
    syncId: generatedSyncId,
    pin: wizardDraft.pin,
    allowPeerView: false,
    students: studentsFinal,
    surahs,
    history: {
      [currentDate]: { marks: {}, attendance: {}, touched: true }
    },
    // v2.9.5: struktur semester jurnal baru
    metaSemester: {
      tahunAjaran: (wizardDraft.tahunAjaran || '').trim(),
      semesterAktif: Number(wizardDraft.semester) || 1,
      label: 'Semester ' + (Number(wizardDraft.semester) || 1)
    },
    arsipSemester: [],
    carryOverSemester: { surahs: [], marksByDate: {}, dariLabel: '' },
    updatedAt: Date.now(),
    deviceId: DEVICE_ID
  };

  // v2.9.5: foto & bingkai murid ikut dari jurnal asal (id murid dipertahankan)
  if (lanjutV295) {
    state.customMediaSync = state.customMediaSync || {};
    const cmsAsal = lanjutV295.sumber.customMediaSync || {};
    state.customMediaSync.studentPhotos = Object.assign({}, cmsAsal.studentPhotos || {});
  }

  if (state.guruAvatar) {
    localMedia.photo = getAvatarDataUrl(state.guruAvatar);
  } else if (wizardDraft.guruFotoData) {
    // Foto unggahan guru saat wizard — simpan versi kecil & versi zoom besar
    localMedia.photo = wizardDraft.guruFotoData;
    localMedia.photoZoom = wizardDraft.guruFotoZoom || '';
    state.customMediaSync = state.customMediaSync || {};
    state.customMediaSync.photo = wizardDraft.guruFotoData;
  }
  await hydrateLocalMediaFromState(state);

  // v2.9.5: versi foto kualitas penuh dari file backup menang di atas versi terkompresi cloud
  if (lanjutV295 && lanjutV295.media) {
    if (lanjutV295.media.studentPhotos) {
      localMedia.studentPhotos = Object.assign({}, localMedia.studentPhotos || {}, lanjutV295.media.studentPhotos);
    }
    if (lanjutV295.media.studentPhotosZoom) {
      localMedia.studentPhotosZoom = Object.assign({}, localMedia.studentPhotosZoom || {}, lanjutV295.media.studentPhotosZoom);
    }
    try { await JurnalDB.set('app_media_v21', localMedia); } catch (e) {}
  }
  await saveState(false);

  // Tampilkan kartu Kode Jurnal agar mudah dicatat/disalin guru
  showModal('🎉 Pendaftaran Berhasil!', `
    <div class="card" style="text-align:center; background:var(--th-surah); border-color:var(--green);">
      <div style="font-size:34px; margin-bottom:6px;">✅</div>
      <b style="font-size:15px; color:var(--th-surah-ink);">Jurnal Kelas ${escapeHTML(kelasFormatted)} Siap Digunakan!</b>
      <p style="font-size:11px; color:var(--ink); margin:6px 0 10px 0;">
        Simpan <b>Kode Jurnal</b> di bawah ini untuk masuk kembali atau membuka jurnal di perangkat lain:
      </p>
      <div style="background:#fff; border:2px dashed var(--green); border-radius:12px; padding:10px; font-size:16px; font-weight:900; color:#0f172a; letter-spacing:0.5px;">
        ${escapeHTML(generatedSyncId)}
      </div>
      <button type="button" class="btn-small alt" style="margin-top:8px;" onclick="salinKodeJurnal('${escapeHTML(generatedSyncId)}')">
        📋 Salin Kode Jurnal
      </button>
    </div>
    <button type="button" class="btn" style="margin-bottom:0;" onclick="tutupModal(); masukKeAplikasi();">🚀 Buka Tabel Setoran Sekarang</button>
  `);
};

// ==========================================
// 7. DASBOR PIMPINAN: HAPUS AKUN PIMPINAN (AKUN UJI-COBA)
// Akun dihapus dari daftar Tim Pimpinan pada metadata lembaga. Akun Kepala Madrasah
// dapat menghapus akun siapa pun; setiap pimpinan dapat menghapus akunnya sendiri.
// ==========================================
const _v29RenderDasborPimpinanAsli = window.renderDasborPimpinan;
window.renderDasborPimpinan = function () {
  const hasil = _v29RenderDasborPimpinanAsli ? _v29RenderDasborPimpinanAsli.apply(this, arguments) : undefined;
  setTimeout(injeksiHapusAkunPimpinan, 60);
  return hasil;
};

function injeksiHapusAkunPimpinan() {
  if (typeof activePimpinanTab === 'undefined' || activePimpinanTab !== 'tim') return;
  const body = document.getElementById('pimpinanBody');
  if (!body) return;

  // a) Tombol 🗑️ Hapus di setiap baris pimpinan yang punya tombol Nonaktifkan/Aktifkan
  //    (tombol Nonaktifkan hanya tampil untuk pimpinan atas & bukan diri sendiri,
  //     jadi kondisi isinya otomatis sama dengan rencana v2.9.1)
  body.querySelectorAll('button[onclick*="toggleStatusAkunPimpinan("]').forEach(btn => {
    if (btn.nextElementSibling && btn.nextElementSibling.getAttribute &&
        String(btn.nextElementSibling.getAttribute('onclick') || '').indexOf('hapusAkunPimpinan(') !== -1) return;
    const onclickAttr = btn.getAttribute('onclick') || '';
    const m = onclickAttr.match(/toggleStatusAkunPimpinan\('([^']+)'\)/);
    if (!m) return;
    const btnHapus = document.createElement('button');
    btnHapus.type = 'button';
    btnHapus.className = 'btn-small danger';
    btnHapus.style.cssText = 'font-size:10px; padding:5px 8px; background:#fef2f2; margin-top:4px;';
    btnHapus.setAttribute('onclick', `hapusAkunPimpinan('${m[1]}')`);
    btnHapus.textContent = '🗑️ Hapus';
    btn.insertAdjacentElement('afterend', btnHapus);
  });

  // b) Kartu "Hapus Akun Saya" di bawah daftar Tim (setiap pimpinan bisa hapus akunnya sendiri)
  if (document.getElementById('v29CardHapusAkunSaya')) return;
  const akun = (typeof currentPimpinanAccount !== 'undefined' && currentPimpinanAccount) ? currentPimpinanAccount : null;
  if (!akun) return;
  const kartu = document.createElement('div');
  kartu.id = 'v29CardHapusAkunSaya';
  kartu.className = 'card';
  kartu.style.cssText = 'border-color:#fca5a5; background:#fef2f2; margin-top:10px;';
  kartu.innerHTML = `
    <b style="font-size:12px; color:#b91c1c; display:block; margin-bottom:4px;">🗑️ Hapus Akun Saya</b>
    <p style="font-size:10.5px; color:#7f1d1d; margin:0 0 8px 0;">
      Akun <b>${escapeHTML(akun.name || '')}${akun.role ? ' (' + escapeHTML(akun.role) + ')' : ''}</b> akan dihapus dari Tim Pimpinan lembaga ini dan Anda langsung keluar dari dasbor. Data jurnal kelas para guru TIDAK terpengaruh.
    </p>
    <button type="button" class="btn danger" style="margin-bottom:0;" onclick="hapusAkunSayaPimpinan()">🗑️ Hapus Akun Saya &amp; Keluar</button>
  `;
  body.appendChild(kartu);
}

// ==========================================
// v2.9.1: HAPUS AKUN PIMPINAN (permintaan guru: akun kepala sekolah uji-coba ikut dihapus)
// ==========================================
async function hapusAkunPimpinan(leaderId) {
  if (!(currentPimpinanAccount && currentPimpinanAccount.role === 'Kepala Madrasah / Mudir')) {
    showToast('Hanya Kepala Madrasah yang dapat menghapus akun pimpinan lain.');
    return;
  }
  const meta = lembagaMetaCache || {};
  const target = (meta.leaders || []).find(l => l.id === leaderId);
  const nama = target ? target.name : 'akun ini';
  if (!confirm(`Hapus akun pimpinan "${nama}"?\n\nAkun ini tidak akan bisa lagi masuk dasbor lembaga.\nData jurnal kelas para guru TIDAK terpengaruh.`)) return;

  showLoading('Menghapus akun pimpinan...');
  try {
    const metaBaru = await muatMetadataLembaga(currentPimpinanKode, true);
    if (metaBaru && Array.isArray(metaBaru.leaders)) {
      metaBaru.leaders = metaBaru.leaders.filter(l => l.id !== leaderId);
      await simpanMetadataLembaga(currentPimpinanKode, metaBaru);
    }
    hideLoading();
    renderDasborPimpinan();
    showToast('🗑️ Akun pimpinan dihapus dari Tim.', 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal menghapus akun: ' + e.message);
  }
}

async function hapusAkunSayaPimpinan() {
  if (!currentPimpinanAccount) return;
  if (!confirm(`Hapus akun Anda (${currentPimpinanAccount.name}) dari Tim Pimpinan?\n\nAnda akan langsung keluar dari dasbor pimpinan.\nData jurnal kelas para guru TIDAK terpengaruh.`)) return;

  showLoading('Menghapus akun Anda...');
  try {
    const meta = await muatMetadataLembaga(currentPimpinanKode, true);
    if (meta && Array.isArray(meta.leaders)) {
      meta.leaders = meta.leaders.filter(l => l.id !== currentPimpinanAccount.id);
      await simpanMetadataLembaga(currentPimpinanKode, meta);
    }
    hideLoading();
    keluarDariPimpinan();
    showToast('🗑️ Akun Anda dihapus dari Tim Pimpinan lembaga ini.', 'online');
  } catch (e) {
    hideLoading();
    alert('Gagal menghapus akun: ' + e.message);
  }
}
