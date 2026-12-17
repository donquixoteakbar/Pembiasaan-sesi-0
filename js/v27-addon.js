// ==========================================
// V2.7.0 ADD-ON — DIMUAT PALING AKHIR (SETELAH v26-addon.js)
// Berisi seluruh perubahan perilaku v2.7.0 sebagai OVERRIDE:
//   1. KUNCI PRIVASI: fitur "Pantau Rekan Guru" (intip data ustadz/ustadzah
//      lain) dikunci permanen — semua pintu masuknya dinetralkan.
//   2. Setelan Cloud & Keamanan: saklar "Izinkan Rekan Memantau" diganti
//      papan informasi terkunci.
//   3. Menu Pengaturan: label tanpa kata "Pantau Rekan".
//   4. Menu Bagikan: kartu baru "Tautan Hasil untuk Murid & Wali Kelas"
//      (halaman lihat.html baca-saja).
//   5. Saat masuk aplikasi: akses pantau selalu dipaksa OFF (privasi).
// ==========================================

// ==========================================
// 1. KUNCI PRIVASI — PANTAU REKAN GURU DIKUNCI
// ==========================================
async function bukaModalLoginRekan() {
  showModal('🔒 Fitur Pantau Rekan Dikunci', `
    <div class="card" style="text-align:center; padding:18px 12px;">
      <div style="font-size:30px; margin-bottom:6px;">🔒</div>
      <b style="font-size:13.5px; color:var(--ink);">Privasi Data Telah Dikunci</b>
      <p style="font-size:11.5px; color:var(--muted); margin:8px 0 0 0; line-height:1.6;">
        Sejak <b>v2.7.0</b>, fitur melihat jurnal ustadz/ustadzah lain (Pantau Rekan)
        dikunci secara permanen demi menjaga privasi data guru &amp; murid.
      </p>
      <p style="font-size:11.5px; color:var(--muted); margin:8px 0 0 0; line-height:1.6;">
        Data kelas Anda hanya dapat diakses oleh:
        <b>Anda</b> (Kode Jurnal + PIN), <b>akun Pimpinan Lembaga</b> sekolah,
        serta <b>tautan laporan baca-saja</b> yang Anda bagikan sendiri
        (wali murid, murid &amp; wali kelas).
      </p>
    </div>
  `);
}

async function muatDaftarRekan(kode) {
  // Dikunci demi privasi — daftar jurnal rekan tidak dimuat lagi dari server.
  return;
}

async function pilihRekanDariDaftar(origIdx) {
  // Dikunci demi privasi — pembukaan jurnal rekan guru tidak diizinkan lagi.
  showToast('🔒 Fitur Pantau Rekan telah dikunci demi menjaga privasi data.');
  return;
}

async function toggleSaklarRekan(val) {
  // Dikunci demi privasi — saklar selalu dipaksa OFF.
  if (isPeerReadOnlyMode) return;
  state.allowPeerView = false;
  await saveState(false);
  showToast('🔒 Fitur Pantau Rekan telah dikunci demi menjaga privasi data.');
}

// ==========================================
// 2. OVERRIDE: SETELAN CLOUD & KEAMANAN (saklar diganti papan terkunci)
// ==========================================
function bukaSetelanCloudKeamanan() {
  const errBanner = lastSyncErrorMsg
    ? `<div style="margin-top:6px; padding:6px 8px; background:#fee2e2; color:#991b1b; border-radius:7px; font-size:10px;">⚠️ Info Server: ${escapeHTML(lastSyncErrorMsg)}</div>`
    : '';

  const cachedAvatarCount = Object.keys(cachedDefaultAvatars || {}).length;

  showModal('☁️ Cloud, Keamanan & Cadangan', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <span style="font-size:10px; font-weight:800; color:var(--th-surah-ink);">KODE JURNAL KELAS ANDA:</span>
          <div class="selectable-text" style="font-size:16px; font-weight:900; color:var(--ink);">${escapeHTML(state.syncId || '-')}</div>
        </div>
        <button type="button" class="btn-small" onclick="salinKodeJurnal(state.syncId)">📋 Salin</button>
      </div>
      <div style="font-size:11px; color:var(--ink); margin-top:4px;">
        Kode Lembaga: <b>${escapeHTML(state.kodeLembaga || '-')}</b> &bull; Sinkron terakhir: <b>${escapeHTML(lastSyncTimeStr)}</b>
      </div>
      ${errBanner}
      <div style="display:flex; gap:8px; margin-top:9px;">
        <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="kirimKeOnlineOtomatis(); showToast('⏳ Mengirim data ke cloud...')">☁️ Kirim ke Cloud</button>
        <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="cekUpdateDariServer(false)">🔄 Tarik dari Cloud</button>
      </div>
    </div>

    ${!isPeerReadOnlyMode ? `
      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">🗃️ Riwayat Versi &amp; Backup Otomatis (v2.5)</b>
        <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">
          Versi data otomatis tersimpan tiap ±6 jam saat ada perubahan terkirim (5 slot berputar, bisa dipulihkan).
          Backup harian ke Cloud berjalan otomatis 1× sehari saat aplikasi dibuka.
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="bukaRiwayatVersiCloud()">🗃️ Riwayat Versi Cloud</button>
          <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="backupHarianSekarang(true)">💾 Backup Sekarang</button>
        </div>
      </div>
    ` : ''}

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">⚡ Penyimpanan Offline IndexedDB (Hemat Kuota)</b>
      <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">
        Avatar 3D tersimpan di HP: <b>${cachedAvatarCount} / 20 avatar</b>. Teks Mushaf Al-Qur'an juga otomatis dikunci ke perangkat saat dibuka.
      </div>
      <button type="button" class="btn alt" style="margin-bottom:0; font-size:12px;" onclick="segarkanCacheOfflineIDB()">📥 Unduh Ulang Semua Avatar ke IndexedDB</button>
    </div>

    ${!isPeerReadOnlyMode ? `
      <div class="card" style="border-color:#94a3b8; background:linear-gradient(135deg,#f8fafc,#e2e8f0);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <b style="font-size:13px; color:var(--ink);">🔒 Fitur Pantau Rekan — DIKUNCI</b>
            <small style="display:block; font-size:11px; color:var(--muted); margin-top:3px;">
              Demi menjaga privasi data guru &amp; murid, fitur "intip data ustadz/ustadzah lain"
              telah dikunci secara permanen sejak v2.7.0. Tidak ada rekan yang dapat melihat
              jurnal Anda, dan Anda pun tidak bisa membuka jurnal rekan. Data kelas hanya dapat
              diakses oleh Anda, akun Pimpinan Lembaga, dan tautan laporan baca-saja yang Anda
              bagikan sendiri (wali murid &amp; murid).
            </small>
          </div>
          <span style="font-size:22px; flex-shrink:0;" title="Dikunci">🔒</span>
        </div>
      </div>

      <div class="card">
        <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🔐 Ubah Kode Lembaga &amp; PIN Akses</b>
        <div class="form-group">
          <label>Kode Lembaga Sekolah</label>
          <input type="text" id="secKodeLembaga" class="form-control" style="text-transform:uppercase;" value="${escapeHTML(state.kodeLembaga || '')}">
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <label>PIN Guru (4–6 Angka)</label>
          <div class="pin-input-wrap">
            <input type="password" inputmode="numeric" maxlength="6" id="secPinGuru" class="form-control" value="${escapeHTML(state.pin || '')}">
            <button type="button" class="btn-eye-pin" onclick="togglePinEye('secPinGuru', this)">👁️</button>
          </div>
        </div>
        <button type="button" class="btn alt" style="margin-bottom:0;" onclick="simpanKeamananPIN()">💾 Simpan Pengaturan PIN</button>
      </div>
    ` : ''}

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">💾 Cadangan File Offline (.JSON) &amp; Arsip Semester</b>
      <div style="display:flex; gap:8px; margin-bottom:8px;">
        <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="eksporBackupJSON()">⬇️ Unduh Backup</button>
        ${!isPeerReadOnlyMode ? `<button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="document.getElementById('inpImportJSONSet').click()">📥 Pulihkan File</button>` : ''}
        <input type="file" id="inpImportJSONSet" accept=".json" class="hidden" onchange="prosesImportJSON(event)">
      </div>
      ${!isPeerReadOnlyMode ? `
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn gold" style="margin:0; flex:1; font-size:12px;" onclick="simpanArsipSemester()">📦 Tutup &amp; Arsipkan Semester</button>
          <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="lihatArsipSemester()">📂 Lihat Arsip (${(state.archives || []).length})</button>
        </div>
      ` : ''}
    </div>

    ${!isPeerReadOnlyMode ? `
      <button type="button" class="btn danger" style="margin-bottom:0;" onclick="resetDataLokalPerangkat()">⚠️ Hapus Data Jurnal di HP Ini</button>
    ` : ''}
  `);
}

// ==========================================
// 3. OVERRIDE: MENU PENGATURAN (label tanpa "Pantau Rekan")
// ==========================================
function bukaPengaturan() {
  const roNotice = isPeerReadOnlyMode ? `
    <div class="card" style="background:#fef3c7; border-color:#f59e0b; color:#92400e; font-size:12px;">
      <b>👁️ Anda sedang dalam Mode Pantau (Read-Only).</b>
      Perubahan data dinonaktifkan. Ketuk tombol keluar di bagian paling bawah untuk kembali ke layar awal.
    </div>
  ` : '';

  const infoKelas = parseKelasInfo(state.kelas);

  showModal('⚙️ Pengaturan & Manajemen Jurnal', `
    ${roNotice}
    <button type="button" class="settings-list-item" onclick="bukaSetelanIdentitas()">
      <div class="settings-ico">🏫</div>
      <div class="settings-txt">
        <b>Identitas Sekolah, Guru &amp; Target Khatam</b>
        <small>${escapeHTML(state.sekolah || '-')} • Kelas ${escapeHTML(infoKelas.shortLabel || '-')}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanMurid()">
      <div class="settings-ico">👥</div>
      <div class="settings-txt">
        <b>Kelola Daftar Murid &amp; Pilih Avatar</b>
        <small>${(state.students || []).length} murid terdaftar • Atur foto atau avatar 3D couple</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanSurah()">
      <div class="settings-ico">📖</div>
      <div class="settings-txt">
        <b>Target Surah, Blok Ayat &amp; Bank Metode Ummi</b>
        <small>${(state.surahs || []).length} surah (${getAllCols().length} kolom penilaian)</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanTampilan()">
      <div class="settings-ico">🎨</div>
      <div class="settings-txt">
        <b>Tema Warna, Latar 3D, Khat Arab &amp; Font</b>
        <small>4 adegan 3D layar penuh, upload khat Arab &amp; tema warna</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanTandaTangan()">
      <div class="settings-ico">✍️</div>
      <div class="settings-txt">
        <b>Tanda Tangan Digital &amp; Unggah Foto TTD</b>
        <small>TTD Guru Pembimbing &amp; Kepala Sekolah untuk laporan &amp; piagam</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanCloudKeamanan()">
      <div class="settings-ico">☁️</div>
      <div class="settings-txt">
        <b>Sinkronisasi Cloud, PIN &amp; Arsip</b>
        <small>Kode Jurnal: ${escapeHTML(state.syncId || '-')} • Cache IndexedDB</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaBukuPanduan()">
      <div class="settings-ico">📘</div>
      <div class="settings-txt">
        <b>Buku Panduan Lengkap (${(typeof PANDUAN_BAB !== 'undefined' ? PANDUAN_BAB.length : 17)} Bab)</b>
        <small>Bahasa mudah, langkah bernomor, huruf bisa dibesarkan • v${APP_VERSION}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaRiwayatVersi()">
      <div class="settings-ico">✨</div>
      <div class="settings-txt">
        <b>Catatan Pembaruan &amp; Versi Aplikasi</b>
        <small>Versi ${APP_VERSION} (${APP_RELEASE_DATETIME})</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="btn alt" style="margin-top:6px; margin-bottom:0;" onclick="kembaliKeHalamanAwal()">🚪 Ganti Kelas / Keluar ke Layar Awal</button>
  `);
}

// ==========================================
// 4b. OVERRIDE: KARTU SETORAN EKSTRA — TAMPILAN TABEL (permintaan guru)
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

  return `
    <div class="card" style="border-color:#f59e0b;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px;">
        <b style="font-size:12px; color:#b45309;">🚀 Setoran Ekstra (Luar Target Semester)</b>
        ${list.length > 0 ? `<span class="chip-ekstra">${list.length} catatan</span>` : ''}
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
// 4. FUNGSI TAUTAN HASIL UNTUK MURID & WALI KELAS (halaman lihat.html)
// ==========================================
function bangunUrlLihat(syncId, role) {
  const dasar = (location.origin + location.pathname).replace(/[^/]*$/, '');
  return dasar + 'lihat.html#k=' + encodeURIComponent(String(syncId || '').toUpperCase()) + '&r=' + encodeURIComponent(role);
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
  const teksWAMurid = `Assalamu'alaikum. Berikut halaman HASIL HAFALAN kelas ${state.kelas || ''} — bisa melihat seluruh tabel capaian dan profil (boleh profil teman, untuk saling memotivasi). Buka kapan saja dari rumah: ${urlMurid}`;
  const teksWAWaliKelas = `Assalamu'alaikum. Berikut halaman PERKEMBANGAN KELAS ${state.kelas || ''} (read-only) untuk wali kelas: ${urlWaliKelas}`;

  showModal('👤 Tautan Hasil — Murid & Wali Kelas', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">Halaman baca-saja baru (v2.7.0)</b>
      <div style="font-size:10.5px; color:var(--ink); margin-top:3px;">
        Data diambil langsung dari Cloudflare (Kode Jurnal ${escapeHTML(String(state.syncId).toUpperCase())}) setiap halaman dibuka.
        Murid bisa melihat seluruh tabel &amp; profil siapa saja; wali kelas bisa memantau perkembangan kelas.
        <b>Tidak ada tombol edit</b> — aman untuk dibagikan.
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
      </div>
      <textarea id="waTeksWali" class="hidden">${escapeHTML(teksWAWaliKelas)}</textarea>
    </div>

    <p style="font-size:10px; color:#b45309; background:#fffbeb; border:1px solid #fde68a; border-radius:9px; padding:7px 9px; margin:8px 0 0 0;">
      ⚠️ Perhatian: siapa pun yang memegang tautan ini dapat melihat capaian seluruh murid di kelas ini
      (nilai tanpa nama orang tua/alamat). Bagikan hanya ke murid &amp; wali kelas kelas Anda.
    </p>
  `);
}

// ==========================================
// 5. OVERRIDE: MENU BAGIKAN (tambah kartu tautan murid & wali kelas)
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
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">👤 Tautan Hasil untuk Murid &amp; Wali Kelas (v2.7.0)</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">
        Murid bisa melihat hasil hafalan dari rumah (tabel penuh + profil, boleh profil teman) dan
        wali kelas bisa memantau perkembangan kelas — semua baca-saja, tanpa login:
      </p>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="bukaTautanMuridWaliKelas()">🔗 Buat &amp; Bagikan Tautan Murid / Wali Kelas</button>
    </div>

    <button type="button" class="btn success" style="margin-bottom:0;" onclick="bagikanRingkasanWA()">💬 Kirim Rekap Teks via WhatsApp</button>
  `);
}

// ==========================================
// 6. SAAT MASUK APLIKASI: PAKSA AKSES PANTAU OFF (PRIVASI)
// (dibungkus DI ATAS wrapper v26 — prefetch ayat tetap berjalan)
// ==========================================
const _v27MasukAplikasiAsli = window.masukKeAplikasi;
window.masukKeAplikasi = function () {
  const hasil = _v27MasukAplikasiAsli.apply(this, arguments);
  try {
    if (!isPeerReadOnlyMode && typeof state !== 'undefined' && state && state.allowPeerView) {
      state.allowPeerView = false; // ikut tersimpan pada sinkronisasi berikutnya
    }
  } catch (e) { /* aman */ }
  return hasil;
};
