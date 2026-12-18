// ==========================================
// V2.9.1 ADD-ON — DIMUAT PALING AKHIR (SETELAH v28-addon.js)
// ==========================================
// Isi modul (permintaan guru, 18 Desember 2026):
//   1. Menu Pengaturan DISEMBUNYIKAN selama Mode Pantau Rekan Guru —
//      tombol ⚙️ Setelan di navigasi bawah disembunyikan (app.js) dan fungsi
//      bukaPengaturan / bukaSetelanIdentitas dijaga di sini (jaring pengaman).
//   2. PRESET CUSTOM PER GURU: di tab "⭐ Preset Saya" kini ada tombol
//      "✍️ Buat Preset Custom" — guru menyusun sendiri daftar blok (surah + ayat)
//      tanpa harus mengubah tabel hari ini, lalu menyimpannya sebagai preset
//      milik jurnalnya sendiri (state.ekstraPresets — tidak tercampur preset
//      guru lain; Bank Ummi tetap tersedia sebagai preset standar sekolah).
//   3. HAPUS TABEL HAFALAN EKSTRA: tabel Simak Ekstra kini punya tombol
//      "🗑️ Kosongkan Tabel Hari Ini" — menghapus seluruh blok & nilai ekstra
//      pada tanggal aktif sekaligus (dengan konfirmasi).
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
