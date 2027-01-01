// ==========================================
// V2.7.0 ADD-ON — DIMUAT PALING AKHIR (SETELAH v26-addon.js)
// Isi modul (v2.9.0):
//   1. KARTU SETORAN EKSTRA pada profil murid — tampilan tabel rapi.
//   2. Tautan Hasil untuk Murid & Wali Kelas (halaman lihat.html baca-saja).
//   3. Menu Bagikan dengan kartu tautan murid & wali kelas.
//
// CATATAN v2.9.0: seluruh pemblokiran fitur "Pantau Rekan Guru" yang dibuat
// pada v2.7.0 telah DIBUANG dari modul ini. Fungsi aslinya kembali aktif dari
// auth-portals.js (bukaModalLoginRekan, muatDaftarRekan, pilihRekanDariDaftar)
// dan settings-guide.js (saklar "Izinkan Rekan Guru Memantau", menu Pengaturan,
// Setelan Cloud & Keamanan) — atas permintaan guru (mode intip guru lain kembali).
// ==========================================

// ==========================================
// 1. OVERRIDE: KARTU SETORAN EKSTRA — TAMPILAN TABEL (permintaan guru)
// ==========================================
function renderKartuSetoranEkstra(st, dis = false) {
  const list = ambilEkstraMurid(st);

  const listHTML = list.map((ex, idx) => `
    <tr style="border-bottom:1px dashed #fde68a;">
      <td style="padding:5px 4px; font-size:10.5px; color:#92400e; white-space:nowrap;">${escapeHTML(ex.tgl || '-')}</td>
      <td style="padding:5px 4px; font-size:11.5px;"><b>🚀 ${escapeHTML(ex.surahName)}</b> <span style="color:#92400e; font-size:10.5px;">${escapeHTML(ex.rangeStr)}</span></td>
      <td style="padding:5px 4px; font-size:10.5px; font-weight:800; color:#b45309; white-space:nowrap;">${EKSTRA_LABEL[ex.status] || ''}</td>
      <td style="padding:5px 4px; font-size:10px; color:var(--muted); min-width:90px; max-width:130px;">${ex.catatan ? escapeHTML(ex.catatan) : '-'}</td>
      ${!dis ? `<td style="padding:5px 4px; text-align:center;"><button type="button" class="btn-small danger" style="padding:3px 8px;" onclick="hapusSetoranEkstra(${st.id}, ${idx})">✕</button></td>` : ''}
    </tr>
  `).join('');

  const jmlUnik = (typeof hitungJumlahEkstra === 'function') ? hitungJumlahEkstra(st) : list.length;
  return `
    <div class="card" style="border-color:#f59e0b;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; flex-wrap:wrap;">
        <b style="font-size:12px; color:#b45309;">🚀 Setoran Ekstra (Luar Target Semester)</b>
        ${list.length > 0 ? `<span class="chip-ekstra">${jmlUnik > 0 ? `${jmlUnik} surah ekstra` : 'Tersinkron'} • ${list.length} catatan</span>` : ''}
      </div>
      <p style="font-size:10.5px; color:var(--muted); margin:0 0 8px 0;">
        Tempat mencatat hafalan murid yang <b>melebihi target semester</b> (misal: berlatih di rumah bersama orang tua). Tidak mengubah persen target kelas.
      </p>
      ${list.length > 0 ? `
        <div style="overflow-x:auto; border:1px solid #fde68a; border-radius:9px; margin-bottom:8px;">
          <table style="width:100%; border-collapse:collapse; min-width:300px;">
            <thead>
              <tr style="background:#fef3c7;">
                <th style="padding:5px 6px; font-size:9.5px; color:#92400e; text-align:left; border-bottom:1.5px solid #f59e0b;">TANGGAL</th>
                <th style="padding:5px 6px; font-size:9.5px; color:#92400e; text-align:left; border-bottom:1.5px solid #f59e0b;">SURAH &amp; BLOK</th>
                <th style="padding:5px 6px; font-size:9.5px; color:#92400e; text-align:left; border-bottom:1.5px solid #f59e0b;">NILAI</th>
                <th style="padding:5px 6px; font-size:9.5px; color:#92400e; text-align:left; border-bottom:1.5px solid #f59e0b;">CATATAN</th>
                ${!dis ? '<th style="padding:5px 6px; border-bottom:1.5px solid #f59e0b;"></th>' : ''}
              </tr>
            </thead>
            <tbody>${listHTML}</tbody>
          </table>
        </div>
      ` : '<div style="font-size:11px; color:var(--muted); margin-bottom:8px;">Belum ada setoran ekstra.</div>'}
      ${!dis ? `<button type="button" class="btn gold" style="margin-bottom:0;" onclick="bukaFormSetoranEkstra(${st.id})">➕ Catat Setoran Ekstra</button>` : ''}
    </div>
  `;
}

// ==========================================
// 2. FUNGSI TAUTAN HASIL UNTUK MURID & WALI KELAS (halaman lihat.html)
// ==========================================
// Format singkat mengikuti worker/murid-link.mjs. Pertahankan kode lama
// yang tidak diterima Worker dengan membuka halaman tujuan secara langsung.
function tautanHasil(syncId, role, muridId, langsung) {
  const kode = String(syncId || '').trim().toUpperCase();
  const id = String(muridId ?? '');
  const ortu = role === 'ortu';
  const waliKelas = role === 'walikelas';
  if (!langsung && /^[A-Z0-9][A-Z0-9-]{0,31}$/.test(kode) &&
      (!ortu || /^[A-Za-z0-9_-]{1,64}$/.test(id))) {
    const awalan = ortu ? '/o/' : waliKelas ? '/w/' : '/m/';
    return 'https://murid.donquixoteakbar70.workers.dev' + awalan + kode + (ortu ? '/' + id : '');
  }
  const dasar = new URL('./', location.href).href;
  return ortu
    ? dasar + 'wali.html#w=' + encodeURIComponent(kode) + '&m=' + encodeURIComponent(id)
    : dasar + 'lihat.html#k=' + encodeURIComponent(kode) + '&r=' + (waliKelas ? 'walikelas' : 'murid');
}

function bangunUrlLihat(syncId, role, langsung = false) {
  return tautanHasil(syncId, role === 'walikelas' ? role : 'murid', null, langsung);
}

function tombolTautanLangsung(inputId, url, langsung) {
  if (url === langsung) return '';
  return `<input type="hidden" id="${inputId}" value="${escapeHTML(langsung)}">
    <button type="button" class="btn-small alt" onclick="salinDariInput('${inputId}')">Salin tautan langsung</button>`;
}

function salinDariInput(inputId) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const teks = inp.value;
  const selesai = () => showToast('📋 Tautan tersalin!', 'online');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(teks).then(selesai).catch(() => salinFallback(teks, selesai));
  } else {
    salinFallback(teks, selesai);
  }
}

function bukaTautanMuridWaliKelas() {
  if (!state.syncId) { showToast('Kelas ini belum punya Kode Jurnal Cloud.'); return; }

  const urlMurid = bangunUrlLihat(state.syncId, 'murid');
  const urlWaliKelas = bangunUrlLihat(state.syncId, 'walikelas');
  const teksWAMurid = `Assalamu'alaikum. Berikut halaman HASIL HAFALAN kelas ${state.kelas || ''} — tabel capaian lengkap dengan avatar, boleh melihat profil teman untuk saling memotivasi. Buka kapan saja dari rumah: ${urlMurid}`;
  const teksWAWaliKelas = `Assalamu'alaikum. Berikut halaman PERKEMBANGAN KELAS ${state.kelas || ''} (read-only) untuk wali kelas: ${urlWaliKelas}`;

  showModal('👤 Tautan Hasil — Murid & Wali Kelas', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Nilai hanya bisa dilihat</b>
      <div style="font-size:10.5px; color:var(--ink); margin-top:3px;">
        Data diambil langsung dari Cloudflare (Kode Jurnal ${escapeHTML(String(state.syncId).toUpperCase())}) setiap halaman dibuka.
        Tampilannya kini <b>tabel penuh seperti aplikasi utama</b> — lengkap dengan kop surat, avatar murid,
        kotak nilai berwarna &amp; bar capaian. Murid bisa melihat seluruh tabel &amp; profil siapa saja;
        wali kelas bisa memantau perkembangan kelas. <b>Tidak ada tombol edit</b> — aman untuk dibagikan.
      </div>
    </div>

    <div class="card">
      <label style="font-size:11px; font-weight:800; color:var(--green); display:block; margin-bottom:4px;">👤 Tautan untuk MURID (tabel penuh + profil teman):</label>
      <input type="text" class="form-control selectable-text" id="inpLihatMurid" readonly value="${escapeHTML(urlMurid)}" style="font-size:10.5px; margin-bottom:8px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-small" style="padding:6px 10px;" onclick="salinDariInput('inpLihatMurid')">📋 Salin</button>
        <button type="button" class="btn-small alt" style="padding:6px 10px;" onclick="window.open(document.getElementById('inpLihatMurid').value, '_blank')">👁️ Pratinjau</button>
        <button type="button" class="btn-small success" style="padding:6px 10px; background:#dcfce7; color:#166534;"
          onclick="window.open('https://wa.me/?text=' + encodeURIComponent(document.getElementById('waTeksMurid').value), '_blank')">💬 Kirim via WhatsApp</button>
        ${tombolTautanLangsung('langsungMurid', urlMurid, bangunUrlLihat(state.syncId, 'murid', true))}
      </div>
      <textarea id="waTeksMurid" class="hidden">${escapeHTML(teksWAMurid)}</textarea>
    </div>

    <div class="card">
      <label style="font-size:11px; font-weight:800; color:var(--green); display:block; margin-bottom:4px;">🧑‍🏫 Tautan untuk WALI KELAS (perkembangan kelas):</label>
      <input type="text" class="form-control selectable-text" id="inpLihatWali" readonly value="${escapeHTML(urlWaliKelas)}" style="font-size:10.5px; margin-bottom:8px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-small" style="padding:6px 10px;" onclick="salinDariInput('inpLihatWali')">📋 Salin</button>
        <button type="button" class="btn-small alt" style="padding:6px 10px;" onclick="window.open(document.getElementById('inpLihatWali').value, '_blank')">👁️ Pratinjau</button>
        <button type="button" class="btn-small success" style="padding:6px 10px; background:#dcfce7; color:#166534;"
          onclick="window.open('https://wa.me/?text=' + encodeURIComponent(document.getElementById('waTeksWali').value), '_blank')">💬 Kirim via WhatsApp</button>
        ${tombolTautanLangsung('langsungWali', urlWaliKelas, bangunUrlLihat(state.syncId, 'walikelas', true))}
      </div>
      <textarea id="waTeksWali" class="hidden">${escapeHTML(teksWAWaliKelas)}</textarea>
    </div>

    <p style="font-size:10px; color:#b45309; background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:7px 9px; margin:8px 0 0 0;">
      ⚠️ Perhatian: siapa pun yang memegang tautan ini dapat melihat capaian seluruh murid di kelas ini
      (nilai tanpa nama orang tua/alamat). Bagikan hanya ke murid &amp; wali kelas Anda.
    </p>
  `);
}

// ==========================================
// 3. OVERRIDE: MENU BAGIKAN (tambah kartu tautan murid & wali kelas)
// ==========================================
function bukaMenuBagikan() {
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const mumtazCount = (state.students || []).filter(st => cols.length > 0 && hitungPersen(st.id, dayRec.marks, cols.length) === 100).length;

  showModal('📤 Bagikan & Cetak Laporan', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">🖼️ Pratinjau &amp; Simpan Gambar (JPG)</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">
        Lihat pratinjau kop surat, tabel penilaian &amp; tanda tangan sebelum diunduh atau dikirim ke grup wali murid:
      </p>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="bukaPratinjauDokumen('jpg', 'auto')">👁️ Pratinjau Gambar (JPG)</button>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">📄 Pratinjau &amp; Cetak Dokumen PDF Resmi</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">
        Otomatis memotong halaman tepat di garis antar-baris murid agar nama murid tidak terbelah:
      </p>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="bukaPratinjauDokumen('pdf', 'a4')">📄 PDF Kertas A4</button>
        <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="bukaPratinjauDokumen('pdf', 'f4')">📄 PDF Kertas F4</button>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--gold); display:block; margin-bottom:4px;">👑 Piagam Penghargaan Murid Mumtaz (100%)</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">
        Terdapat <b>${mumtazCount} murid</b> yang tuntas 100% pada tanggal ini. Cetak sertifikat apresiasi resmi:
      </p>
      <button type="button" class="btn gold" style="margin-bottom:0;" onclick="bukaModalPiagamMumtaz()">🏅 Pilih &amp; Cetak Piagam Mumtaz</button>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">👤 Tautan Hasil untuk Murid &amp; Wali Kelas</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">
        Murid bisa melihat hasil hafalan dari rumah (tabel penuh + profil, boleh profil teman) dan
        wali kelas bisa memantau perkembangan kelas — semua baca-saja, tanpa login:
      </p>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="bukaTautanMuridWaliKelas()">🔗 Buat &amp; Bagikan Tautan Murid / Wali Kelas</button>
    </div>

    <button type="button" class="btn success" style="margin-bottom:0;" onclick="bagikanRingkasanWA()">💬 Kirim Rekap Teks via WhatsApp</button>
  `);
}
