// ==========================================
// MENU SETELAN UTAMA & HALAMAN ANAK
// ==========================================
function bukaPengaturan() {
  const roNotice = isPeerReadOnlyMode ? `
    <div class="card" style="background:#fef3c7; border-color:#f59e0b; color:#92400e; font-size:12px;">
      <b>👁️ Anda sedang dalam Mode Pantau Rekan (Read-Only).</b>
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
        <small>${(state.students || []).length} murid terdaftar • Atur foto atau avatar khusus murid</small>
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

    <button type="button" class="settings-list-item" onclick="bukaManajemenSemester()">
      <div class="settings-ico">📅</div>
      <div class="settings-txt">
        <b>Manajemen Semester &amp; Kenaikan Kelas</b>
        <small>${escapeHTML((state.metaSemester && state.metaSemester.label) || 'Semester 1')} • ${(state.arsipSemester || []).length} arsip tersimpan • Tutup semester &amp; carry-over surah</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanTampilan()">
      <div class="settings-ico">🎨</div>
      <div class="settings-txt">
        <b>Tema Warna, Khat Arab &amp; Font</b>
        <small>Preset tema warna, upload khat Arab &amp; ukuran font</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanAnimasiHeader()">
      <div class="settings-ico">🎬</div>
      <div class="settings-txt">
        <b>Animasi Header</b>
        <small>Aktif: ${escapeHTML((window.HeaderAnims && typeof window.HeaderAnims.getCurrentLabel === 'function') ? window.HeaderAnims.getCurrentLabel() : 'Fajar Emas Masjidil Haram')}</small>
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
        <b>Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>
        <small>Kode Jurnal: ${escapeHTML(state.syncId || '-')} • Cache IndexedDB</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaQuranMushaf15()">
      <div class="settings-ico">📖</div>
      <div class="settings-txt">
        <b>Al-Qur'an Mushaf 15 Baris (Offline)</b>
        <small>Unduh per Juz ke memori perangkat (tidak dikirim ke Cloudflare)</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaBukuPanduan()">
      <div class="settings-ico">📘</div>
      <div class="settings-txt">
        <b>Buku Panduan Lengkap (9 Bab)</b>
        <small>Petunjuk penggunaan seluruh fitur aplikasi v${APP_VERSION}</small>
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

    <div class="app-watermark" style="margin-top:14px; padding-top:10px; border-top:1px dashed var(--line);">
      Jurnal Hafalan Pro &bull; Dikembangkan oleh <b>Ali Akbar</b>
    </div>
  `);
}

// ==========================================
// 1. SETELAN IDENTITAS & TARGET KHATAM (PILIHAN KELAS TERSTRUKTUR)
// ==========================================
function bukaSetelanIdentitas() {
  const dis = isPeerReadOnlyMode ? 'disabled' : '';
  const avatarSrc = state.guruAvatar ? getAvatarDataUrl(state.guruAvatar) : '';
  const fotoGuruSrc = avatarSrc || localMedia.photo || getAvatarDataUrl(AVATAR_GURU_DEFAULT);
  const logoSrc = localMedia.logo || (lembagaMetaCache && lembagaMetaCache.logo) || '';

  const infoKelas = parseKelasInfo(state.kelas);
  const tingkatOpts = KELAS_TINGKAT_LIST.map(t =>
    `<option value="${t}" ${infoKelas.tingkat === t ? 'selected' : ''}>Kelas ${t}</option>`
  ).join('');
  const rombelOpts = KELAS_ROMBEL_LIST.map(r =>
    `<option value="${r.num}" ${infoKelas.rombelNum === r.num ? 'selected' : ''}>${r.num} — ${r.code} (${r.full})</option>`
  ).join('');

  showModal('🏫 Identitas & Target Khatam', `
    <div class="card">
      <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin-bottom:10px;">
        <div style="text-align:center;">
          <img id="prevFoto" src="${fotoGuruSrc}" alt="Foto Guru"
            style="width:58px; height:58px; border-radius:50%; object-fit:cover; border:2.5px solid var(--green); background:#f8fafc;">
          <div style="font-size:10px; font-weight:700; color:var(--muted); margin-top:2px;">Foto / Avatar Guru</div>
        </div>
        ${logoSrc ? `
          <div style="text-align:center;">
            <img id="prevLogo" src="${logoSrc}" alt="Logo Sekolah"
              style="width:58px; height:58px; border-radius:12px; object-fit:contain; border:1.5px solid var(--line); background:#fff; padding:3px;">
            <div style="font-size:10px; font-weight:700; color:var(--muted); margin-top:2px;">Logo Lembaga</div>
          </div>
        ` : ''}
      </div>

      <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center; margin-bottom:12px;">
        <button type="button" class="btn-small" onclick="bukaPemilihAvatar('guru', null, bukaSetelanIdentitas)" ${dis}>🎭 Pilih Avatar Guru</button>
        <button type="button" class="btn-small" onclick="bukaPemilihBingkai('guru', null, bukaSetelanIdentitas)" ${dis}>🎀 Bingkai Avatar</button>
        <button type="button" class="btn-small alt" onclick="document.getElementById('inpFotoSet').click()" ${dis}>📷 Unggah Foto</button>
        <button type="button" class="btn-small alt" onclick="document.getElementById('inpLogoSet').click()" ${dis}>🖼️ Logo Sekolah</button>
        <input type="file" id="inpLogoSet" accept="image/*" class="hidden" onchange="prosesGambar(event, 'logo')">
        <input type="file" id="inpFotoSet" accept="image/*" class="hidden" onchange="prosesGambar(event, 'photo')">
      </div>

      <div class="form-group">
        <label>Nama Guru Pembimbing</label>
        <input type="text" id="setGuru" class="form-control" value="${escapeHTML(state.guru || '')}" ${dis}>
      </div>
      <div class="form-group">
        <label>Nama Sekolah / Lembaga</label>
        <input type="text" id="setSekolah" class="form-control" value="${escapeHTML(state.sekolah || '')}" ${dis}>
      </div>
      <div class="form-group">
        <label>Alamat Lengkap Sekolah (Untuk Kop Surat)</label>
        <input type="text" id="setAlamat" class="form-control" value="${escapeHTML(state.alamat || '')}" placeholder="Contoh: Jl. Raya Pesantren No. 12" ${dis}>
      </div>

      <div class="form-group">
        <label>Tingkat &amp; Rombel Kelas</label>
        <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:8px;">
          <select id="setTingkat" class="form-control" onchange="updatePreviewKelasSetelan()" ${dis}>${tingkatOpts}</select>
          <select id="setRombel" class="form-control" onchange="updatePreviewKelasSetelan()" ${dis}>${rombelOpts}</select>
        </div>
        <div id="setKelasPreviewBox" style="margin-top:6px; background:var(--th-surah); border:1px solid var(--green); border-radius:10px; padding:7px 10px; font-size:11px;">
          <b style="color:var(--th-surah-ink);">Kelas ${escapeHTML(infoKelas.shortLabel)}</b>
          <span style="color:var(--ink);"> • Kode lama: <b>${escapeHTML(infoKelas.legacyLabel)}</b> (${escapeHTML(infoKelas.full)})</span>
        </div>
      </div>

      <div style="display:flex; gap:8px;">
        <div class="form-group" style="flex:1; margin-bottom:0;">
          <label>Kota / Kabupaten</label>
          <input type="text" id="setKota" class="form-control" value="${escapeHTML(state.kota || '')}" placeholder="Contoh: Jombang" ${dis}>
        </div>
        <div class="form-group" style="flex:1.2; margin-bottom:0;">
          <label>Nama Kepala Sekolah / Mudir</label>
          <input type="text" id="setKepsek" class="form-control" value="${escapeHTML(state.kepsek || '')}" placeholder="Nama & gelar kepala sekolah" ${dis}>
        </div>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🎯 Target Khatam &amp; Jadwal Pertemuan</b>
      <div style="display:flex; gap:8px;">
        <div class="form-group" style="flex:1.3; margin-bottom:0;">
          <label>Tanggal Target Khatam</label>
          <input type="date" id="setTargetDate" class="form-control" value="${escapeHTML(state.targetDate || '')}" ${dis}>
        </div>
        <div class="form-group" style="flex:1; margin-bottom:0;">
          <label>Pertemuan / Minggu</label>
          <input type="number" id="setMeetWeek" min="1" max="7" class="form-control" value="${Number(state.meetingsPerWeek) || 3}" ${dis}>
        </div>
      </div>
    </div>

    ${!isPeerReadOnlyMode ? `<button type="button" class="btn" style="margin-bottom:0;" onclick="simpanSetelanIdentitas()">💾 Simpan Identitas</button>` : ''}
  `, { onBack: () => bukaPengaturan() });
}

function updatePreviewKelasSetelan() {
  const tEl = document.getElementById('setTingkat');
  const rEl = document.getElementById('setRombel');
  const box = document.getElementById('setKelasPreviewBox');
  if (!tEl || !rEl || !box) return;
  const info = parseKelasInfo(buildKelasValue(tEl.value, rEl.value));
  box.innerHTML = `
    <b style="color:var(--th-surah-ink);">Kelas ${escapeHTML(info.shortLabel)}</b>
    <span style="color:var(--ink);"> • Kode lama: <b>${escapeHTML(info.legacyLabel)}</b> (${escapeHTML(info.full)})</span>
  `;
}

async function simpanSetelanIdentitas() {
  if (isPeerReadOnlyMode) return;
  const tingkat = document.getElementById('setTingkat').value;
  const rombelNum = document.getElementById('setRombel').value;

  state.guru = (document.getElementById('setGuru').value || '').trim();
  state.sekolah = (document.getElementById('setSekolah').value || '').trim();
  state.alamat = (document.getElementById('setAlamat').value || '').trim();
  state.kelas = buildKelasValue(tingkat, rombelNum);
  state.kota = (document.getElementById('setKota').value || '').trim();
  state.kepsek = (document.getElementById('setKepsek').value || '').trim();
  state.targetDate = document.getElementById('setTargetDate').value || '';
  state.meetingsPerWeek = Math.max(1, Math.min(7, parseInt(document.getElementById('setMeetWeek').value, 10) || 3));

  perbaruiHeaderUI();
  await saveState(false);
  showToast('✅ Identitas & target berhasil disimpan!');
  bukaPengaturan();
}

// ==========================================
// 2. SETELAN DAFTAR MURID & AVATAR MURID
// ==========================================
function bukaSetelanMurid() {
  const sts = state.students || [];
  const photos = localMedia.studentPhotos || {};
  const rowsHTML = sts.map((st, idx) => {
    const avatarSrc = st.avatar ? getAvatarDataUrl(st.avatar) : '';
    const pUrl = avatarSrc || photos[st.id];
    const thumbHTML = pUrl
      ? `<img src="${pUrl}" style="width:28px; height:28px; border-radius:50%; object-fit:cover; border:1.5px solid var(--green); flex-shrink:0;">`
      : `<div style="width:28px; height:28px; border-radius:50%; background:var(--th-surah); color:var(--th-surah-ink); font-size:11px; font-weight:800; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${escapeHTML((st.name || '?')[0].toUpperCase())}</div>`;

    return `
      <div style="display:flex; align-items:center; gap:6px; padding:7px 0; border-bottom:1px dashed var(--line);">
        <span style="font-size:11px; font-weight:800; color:var(--muted); width:20px;">${idx + 1}.</span>
        ${thumbHTML}
        <span style="flex:1; font-size:13px; font-weight:700; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHTML(st.name)}</span>
        ${!isPeerReadOnlyMode ? `
          <button type="button" class="btn-small" style="padding:4px 7px;" title="Pilih Avatar" onclick="bukaPemilihAvatar('student', ${st.id}, bukaSetelanMurid)">🎭</button>
          <button type="button" class="btn-small" style="padding:4px 7px;" title="Pilih Bingkai Avatar Animasi" onclick="bukaPemilihBingkai('murid', ${st.id}, bukaSetelanMurid)">🎀</button>
          <button type="button" class="btn-small alt" style="padding:4px 6px;" onclick="geserUrutanMurid(${idx}, -1)">↑</button>
          <button type="button" class="btn-small alt" style="padding:4px 6px;" onclick="geserUrutanMurid(${idx}, 1)">↓</button>
          <button type="button" class="btn-small edit" style="padding:4px 6px;" onclick="editNamaMurid(${st.id})">✏️</button>
          <button type="button" class="btn-small danger" style="padding:4px 6px;" onclick="hapusMurid(${st.id})">✕</button>
        ` : ''}
      </div>
    `;
  }).join('');

  showModal('👥 Kelola Murid & Avatar', `
    ${!isPeerReadOnlyMode ? `
      <div class="card">
        <label style="font-size:12px; font-weight:800; color:var(--green); display:block; margin-bottom:5px;">+ Tambah Murid Baru (Bisa banyak baris sekaligus)</label>
        <textarea id="inpTambahMuridBaru" class="form-control" style="min-height:72px; margin-bottom:8px;" placeholder="Ketik nama murid baru (satu nama per baris)..."></textarea>
        <button type="button" class="btn" style="margin-bottom:0;" onclick="tambahMuridBaru()">➕ Tambahkan ke Kelas</button>
      </div>
    ` : ''}

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">Daftar Murid (${sts.length}) • Ketuk 🎭 untuk Pilih Avatar</b>
      ${rowsHTML || '<small style="color:var(--muted);">Belum ada murid.</small>'}
    </div>
  `, { onBack: () => bukaPengaturan() });
}

async function tambahMuridBaru() {
  if (isPeerReadOnlyMode) return;
  const raw = (document.getElementById('inpTambahMuridBaru').value || '').trim();
  if (!raw) return;
  const names = raw.split('\n').map(n => n.trim()).filter(n => n !== '');
  names.forEach((name, i) => {
    state.students.push({
      id: Date.now() + i + Math.floor(Math.random() * 500),
      name,
      nickname: '',
      notes: '',
      avatar: ''
    });
  });
  renderTabel();
  await saveState(false);
  bukaSetelanMurid();
  showToast(`✅ ${names.length} murid berhasil ditambahkan!`);
}

async function editNamaMurid(stId) {
  if (isPeerReadOnlyMode) return;
  const st = state.students.find(s => s.id === stId);
  if (!st) return;
  const baru = prompt('Ubah nama lengkap murid:', st.name);
  if (baru && baru.trim()) {
    st.name = baru.trim();
    renderTabel();
    await saveState(false);
    bukaSetelanMurid();
    showToast('✅ Nama murid diperbarui.');
  }
}

async function geserUrutanMurid(idx, dir) {
  if (isPeerReadOnlyMode) return;
  const target = idx + dir;
  if (target < 0 || target >= state.students.length) return;
  const tmp = state.students[idx];
  state.students[idx] = state.students[target];
  state.students[target] = tmp;
  renderTabel();
  await saveState(false);
  bukaSetelanMurid();
}

async function hapusMurid(stId) {
  if (isPeerReadOnlyMode) return;
  const st = state.students.find(s => s.id === stId);
  if (!st) return;
  if (!confirm(`Hapus murid "${st.name}" dari daftar kelas?`)) return;
  state.students = state.students.filter(s => s.id !== stId);
  if (localMedia.studentPhotos && localMedia.studentPhotos[stId]) {
    delete localMedia.studentPhotos[stId];
    await JurnalDB.set('app_media_v21', localMedia);
  }
  renderTabel();
  await saveState(false);
  bukaSetelanMurid();
  showToast('🗑️ Murid dihapus.');
}

// ==========================================
// 3. SETELAN SURAH & BANK PRESET METODE UMMI (JUZ 1 - 30)
// ==========================================
function bukaSetelanSurah() {
  const surahs = state.surahs || [];
  const listHTML = surahs.map((s, idx) => `
    <div class="card" style="padding:10px; margin-bottom:8px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <div>
          <b style="font-size:13px; color:var(--green);">${idx + 1}. ${escapeHTML(s.name)} ${s.pulihan ? '<span style="font-size:9.5px; background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:1px 6px; border-radius:99px; font-weight:800; vertical-align:middle;">Pulihan</span>' : ''}</b>
          <div style="font-size:11px; color:var(--muted); margin-top:2px;">Blok Ayat: <b>${escapeHTML((s.ranges || []).join(', '))}</b></div>
          ${s.pulihan ? `<div style="font-size:10px; color:#92400e; margin-top:1px;">ID: <code>${escapeHTML(s.id)}</code> — ketuk ✏️ untuk mengganti nama</div>` : ''}
        </div>
        ${!isPeerReadOnlyMode ? `
          <div style="display:flex; gap:4px;">
            <button type="button" class="btn-small alt" style="padding:4px 7px;" onclick="geserSurah(${idx}, -1)">↑</button>
            <button type="button" class="btn-small alt" style="padding:4px 7px;" onclick="geserSurah(${idx}, 1)">↓</button>
            <button type="button" class="btn-small edit" style="padding:4px 7px;" onclick="editBlokSurah('${escapeHTML(s.id)}')">✏️</button>
            <button type="button" class="btn-small danger" style="padding:4px 7px;" onclick="hapusSurah('${escapeHTML(s.id)}')">✕</button>
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');

  showModal('📖 Target Surah & Bank Metode Ummi', `
    ${!isPeerReadOnlyMode ? `
      <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
        <button type="button" class="btn gold" style="flex:1; margin-bottom:0;" onclick="bukaBankPresetUmmi(30)">📚 Bank Preset Metode Ummi (Juz 1–30)</button>
        ${(Array.isArray(state.arsipSemester) && state.arsipSemester.length > 0 && typeof v295AturPembagianSurah === 'function')
          ? '<button type="button" class="btn alt" style="flex:1; margin-bottom:0;" onclick="v295AturPembagianSurah()">🔀 Atur Sem 1 / Sem 2</button>'
          : ''}
      </div>

      <div class="card">
        <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">+ Tambah Surah Manual</b>
        <div style="display:flex; gap:6px; margin-bottom:8px;">
          <input type="text" id="inManualSurahName" class="form-control" style="flex:1;" placeholder="Nama Surah (mis: Al-Mulk)">
          <input type="text" id="inManualSurahRanges" class="form-control" style="flex:1.2;" placeholder="Blok: 1-5, 6-11, 12-15">
        </div>
        <button type="button" class="btn alt" style="margin-bottom:0;" onclick="tambahSurahManual()">➕ Tambah Surah</button>
      </div>
    ` : ''}

    <div style="font-size:12px; font-weight:800; color:var(--green); margin-bottom:6px;">SURAH TARGET AKTIF (${surahs.length}):</div>
    ${listHTML || '<p style="font-size:12px; color:var(--muted);">Belum ada surah target.</p>'}
  `, { onBack: () => bukaPengaturan() });
}

async function tambahSurahManual() {
  if (isPeerReadOnlyMode) return;
  const name = (document.getElementById('inManualSurahName').value || '').trim();
  const rRaw = (document.getElementById('inManualSurahRanges').value || '').trim();
  if (!name || !rRaw) { alert('Isi nama surah dan blok ayatnya.'); return; }
  // v2.9.7: cegah duplikat surah di Sem 1 dan Sem 2
  if (window.V295Semester && typeof window.V295Semester.cekDuplikatSurah === 'function') {
    const cek = window.V295Semester.cekDuplikatSurah(name, null, 2);
    if (cek.duplikat) {
      alert(`Surah "${cek.surahName}" sudah terdaftar di ${cek.semester}.\n\nSatu surah tidak boleh ada di dua semester sekaligus. Gunakan tombol "🔀 Atur Sem 1 / Sem 2" jika ingin memindahkannya.`);
      return;
    }
  }
  const ranges = rRaw.split(',').map(x => x.trim()).filter(x => x !== '');
  state.surahs.push({
    id: 's_' + Date.now().toString(36),
    name,
    ranges
  });
  const syncRes = (typeof window.syncExtraToSurahs === 'function') ? window.syncExtraToSurahs(state) : null;
  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
  const extraInfo = syncRes && syncRes.promoted > 0 ? ` (${syncRes.promoted} nilai ekstra tersinkron)` : '';
  showToast(`✅ Surah ${name} ditambahkan!${extraInfo}`);
}

function editBlokSurah(surahId) {
  if (isPeerReadOnlyMode) return;
  const s = state.surahs.find(x => String(x.id) === String(surahId));
  if (!s) return;
  showModal('✏️ Edit Nama & Blok Surah', `
    <div class="card">
      <div class="form-group">
        <label>Nama Surah</label>
        <input type="text" id="inEditSurahName" class="form-control" value="${escapeHTML(s.name || '')}" placeholder="Contoh: An-Naba'">
      </div>
      <div class="form-group" style="margin-bottom:4px;">
        <label>Blok Ayat (pisahkan dengan koma)</label>
        <input type="text" id="inEditSurahRanges" class="form-control" value="${escapeHTML((s.ranges || []).join(', '))}" placeholder="Contoh: 1-5, 6-10, 11-15">
      </div>
      <div style="font-size:10.5px; color:var(--muted); margin-top:4px;">ID Surah: <code>${escapeHTML(s.id)}</code> (tidak berubah agar seluruh nilai murid tetap terhubung)</div>
    </div>
    <button type="button" class="btn" style="margin-bottom:0;" onclick="simpanEditSurah('${escapeHTML(s.id)}')">💾 Simpan Perubahan</button>
  `, { onBack: () => bukaSetelanSurah() });
}

async function simpanEditSurah(surahId) {
  if (isPeerReadOnlyMode) return;
  const s = state.surahs.find(x => String(x.id) === String(surahId));
  if (!s) return;
  const namaBaru = ((document.getElementById('inEditSurahName') || {}).value || '').trim();
  const rangesRaw = ((document.getElementById('inEditSurahRanges') || {}).value || '').trim();
  if (!namaBaru) { alert('Nama surah tidak boleh kosong.'); return; }
  const ranges = rangesRaw.split(',').map(x => x.trim()).filter(x => x !== '');
  if (ranges.length === 0) { alert('Isi minimal satu blok ayat.'); return; }
  s.name = namaBaru;
  s.ranges = ranges;
  if (s.pulihan && !/^Surat Pulihan\s*\(/.test(namaBaru)) {
    delete s.pulihan;
  }
  const syncRes = (typeof window.syncExtraToSurahs === 'function') ? window.syncExtraToSurahs(state) : null;
  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
  const extraInfo = syncRes && syncRes.promoted > 0 ? ` (${syncRes.promoted} nilai ekstra tersinkron)` : '';
  showToast(`✅ Surah "${namaBaru}" berhasil diperbarui.${extraInfo}`, 'online');
}

async function geserSurah(idx, dir) {
  if (isPeerReadOnlyMode) return;
  const target = idx + dir;
  if (target < 0 || target >= state.surahs.length) return;
  const tmp = state.surahs[idx];
  state.surahs[idx] = state.surahs[target];
  state.surahs[target] = tmp;
  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
}

async function hapusSurah(surahId) {
  if (isPeerReadOnlyMode) return;
  const s = state.surahs.find(x => x.id === surahId);
  if (!s) return;
  if (!confirm(`Hapus surah "${s.name}" beserta kolom penilaiannya?`)) return;
  state.surahs = state.surahs.filter(x => x.id !== surahId);
  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
  showToast('🗑️ Surah dihapus.');
}

function bukaBankPresetUmmi(juzNum = 30) {
  let pillsHTML = '';
  for (let j = 30; j >= 1; j--) {
    pillsHTML += `<button type="button" class="juz-pill ${j === juzNum ? 'active' : ''}" onclick="bukaBankPresetUmmi(${j})">Juz ${j}</button>`;
  }

  const list = UMMI_JUZ_DATA[juzNum] || [];
  const checksHTML = list.map((item, idx) => `
    <label class="preset-chk">
      <input type="checkbox" class="chk-ummi-surah" value="${idx}" checked>
      <div>
        <b>${escapeHTML(item.name)}</b>
        <div style="font-size:10px; color:var(--muted);">${escapeHTML(item.ranges.join(', '))}</div>
      </div>
    </label>
  `).join('');

  showModal(`📚 Bank Preset Metode Ummi (Juz ${juzNum})`, `
    <div class="juz-scroll-tabs">${pillsHTML}</div>

    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
      <span style="font-size:11px; font-weight:700; color:var(--muted);">Centang surah yang ingin dimasukkan:</span>
      <button type="button" class="btn-small alt" style="padding:3px 8px; font-size:10px;" onclick="toggleAllUmmiCheck()">Pilih / Batal Semua</button>
    </div>

    <div class="preset-grid" id="ummiPresetGrid">${checksHTML}</div>

    <div style="display:flex; gap:8px; margin-top:12px;">
      <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="terapkanPresetUmmi(${juzNum}, 'append')">➕ Tambahkan ke Tabel</button>
      <button type="button" class="btn danger" style="margin:0; flex:1; font-size:12px;" onclick="terapkanPresetUmmi(${juzNum}, 'replace')">🔄 Ganti Total</button>
    </div>
  `, { onBack: () => bukaSetelanSurah() });
}

function toggleAllUmmiCheck() {
  const chks = document.querySelectorAll('.chk-ummi-surah');
  const allChecked = Array.from(chks).every(c => c.checked);
  chks.forEach(c => { c.checked = !allChecked; });
}

async function terapkanPresetUmmi(juzNum, mode) {
  if (isPeerReadOnlyMode) return;
  const list = UMMI_JUZ_DATA[juzNum] || [];
  const selected = [];
  document.querySelectorAll('.chk-ummi-surah:checked').forEach(c => {
    const item = list[Number(c.value)];
    if (item) {
      selected.push({
        id: 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        name: item.name,
        ranges: [...item.ranges]
      });
    }
  });

  if (selected.length === 0) {
    alert('Pilih minimal 1 surah terlebih dahulu.');
    return;
  }

  // v2.9.7: cegah duplikat dengan surah di Sem 1 (arsip)
  let dilewati = [];
  let bersih = selected;
  if (window.V295Semester && typeof window.V295Semester.cekDuplikatSurah === 'function') {
    bersih = [];
    selected.forEach(item => {
      const cek = window.V295Semester.cekDuplikatSurah(item.name, null, 2);
      const adaDiSem1 = cek.duplikat && cek.semester === 'Sem 1';
      const adaDiSem2 = mode === 'append' && cek.duplikat && cek.semester === 'Sem 2';
      if (adaDiSem1 || adaDiSem2) {
        dilewati.push(`${item.name} (${cek.semester})`);
      } else {
        bersih.push(item);
      }
    });
    if (bersih.length === 0) {
      alert(`Semua surah yang dipilih sudah terdaftar di semester lain/aktif:\n• ${dilewati.join('\n• ')}\n\nSatu surah tidak boleh ganda antar semester.`);
      return;
    }
  }

  if (mode === 'replace') {
    if (!confirm('Ganti seluruh daftar surah saat ini dengan surah pilihan dari Juz ' + juzNum + '?')) return;
    state.surahs = bersih;
  } else {
    state.surahs = [...(state.surahs || []), ...bersih];
  }

  const syncRes = (typeof window.syncExtraToSurahs === 'function') ? window.syncExtraToSurahs(state) : null;
  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
  const extraInfo = syncRes && syncRes.promoted > 0 ? ` • ${syncRes.promoted} nilai ekstra tersinkron` : '';
  if (dilewati.length > 0) {
    showToast(`✅ ${bersih.length} surah dimuat (${dilewati.length} dilewati agar tidak duplikat).${extraInfo}`, 'online');
  } else {
    showToast(`✅ ${bersih.length} surah Juz ${juzNum} berhasil dimuat!${extraInfo}`);
  }
}

// ==========================================
// 4. SETELAN TAMPILAN, TEMA WARNA, 3D FULL-WIDTH, KHAT ARAB & FONT
// ==========================================
function bukaSetelanTampilan() {
  const themes = [
    { id: 'daylight', name: '☀️ Daylight (Biru Langit)' },
    { id: 'toska', name: '🌿 Toska Segar' },
    { id: 'zamrud', name: '🕌 Zamrud Klasik' },
    { id: 'safir', name: '💎 Safir Formal' },
    { id: 'pesantren', name: '📜 Pesantren Hangat' },
    { id: 'rose', name: '🌸 Rose Lembut' },
    { id: 'malam', name: '🌙 Mode Malam (Gelap)' },
    { id: 'custom', name: '🎨 Warna Kustom Bebas' }
  ];

  const themeBtns = themes.map(t => `
    <button type="button" class="btn-small ${state.uiTheme === t.id ? '' : 'alt'}" style="text-align:left; padding:9px 10px;"
      onclick="pilihTemaAplikasi('${t.id}')">${t.name}</button>
  `).join('');

  const curUiFont = state.uiFont || 'default';
  const curArabFont = state.arabFont || 'default';

  showModal('🎨 Tema Warna, Khat & Font', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">🎬 Animasi Header Modular</b>
      <p style="font-size:11.5px; color:var(--muted); margin:0 0 8px 0;">Pilih tema animasi header atau matikan untuk tampilan paling ringan.</p>
      <button type="button" class="btn-small" onclick="bukaSetelanAnimasiHeader()">Buka Pilihan Animasi Header ›</button>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🔤 Custom Khat Arab &amp; Font Huruf</b>

      <div class="form-group">
        <label>1. Khat Arab (Teks Mushaf Utsmani)</label>
        <select id="selArabFont" class="form-control" onchange="ubahPresetFont('arab', this.value)">
          <option value="default" ${curArabFont === 'default' ? 'selected' : ''}>Amiri (Khat Naskh Utsmani Bawaan)</option>
          <option value="Scheherazade New" ${curArabFont === 'Scheherazade New' ? 'selected' : ''}>Scheherazade New (Khat Mushaf Jelas)</option>
          <option value="Noto Naskh Arabic" ${curArabFont === 'Noto Naskh Arabic' ? 'selected' : ''}>Noto Naskh Arabic (Modern Rapi)</option>
          <option value="Lateef" ${curArabFont === 'Lateef' ? 'selected' : ''}>Lateef (Khat Lembut Mudah Dibaca)</option>
          ${localMedia.customArabFontData ? `<option value="custom" ${curArabFont === 'custom' ? 'selected' : ''}>📁 Upload: ${escapeHTML(localMedia.customArabFontName || 'Khat Kustom')}</option>` : ''}
        </select>
        <div style="display:flex; gap:6px; margin-top:6px;">
          <button type="button" class="btn-small alt" style="flex:1;" onclick="document.getElementById('inpFontArab').click()">📤 Upload File Khat (.ttf/.otf/.woff)</button>
          ${localMedia.customArabFontData ? `<button type="button" class="btn-small danger" onclick="hapusFontKustom('arab')">🗑️</button>` : ''}
          <input type="file" id="inpFontArab" accept=".ttf,.otf,.woff,.woff2" class="hidden" onchange="prosesUploadFont(event, 'arab', bukaSetelanTampilan)">
        </div>
        <div class="khat-arab-preview" style="margin-top:8px; padding:8px; background:#fffdf7; border:1px solid #e5dec9; border-radius:8px; text-align:center; font-size:21px; color:#1e293b; direction:rtl;">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿١﴾
        </div>
      </div>

      <div class="form-group" style="margin-bottom:0;">
        <label>2. Font Huruf Utama (Aplikasi &amp; Tabel)</label>
        <select id="selUiFont" class="form-control" onchange="ubahPresetFont('ui', this.value)">
          <option value="default" ${curUiFont === 'default' ? 'selected' : ''}>Bawaan Sistem (Cepat &amp; Ringan)</option>
          <option value="Poppins" ${curUiFont === 'Poppins' ? 'selected' : ''}>Poppins (Modern &amp; Tegas)</option>
          <option value="Nunito" ${curUiFont === 'Nunito' ? 'selected' : ''}>Nunito (Bulat &amp; Ramah Anak)</option>
          <option value="Merriweather" ${curUiFont === 'Merriweather' ? 'selected' : ''}>Merriweather (Klasik Formal)</option>
          ${localMedia.customUiFontData ? `<option value="custom" ${curUiFont === 'custom' ? 'selected' : ''}>📁 Upload: ${escapeHTML(localMedia.customUiFontName || 'Font Kustom')}</option>` : ''}
        </select>
        <div style="display:flex; gap:6px; margin-top:6px;">
          <button type="button" class="btn-small alt" style="flex:1;" onclick="document.getElementById('inpFontUi').click()">📤 Upload File Font (.ttf/.otf/.woff)</button>
          ${localMedia.customUiFontData ? `<button type="button" class="btn-small danger" onclick="hapusFontKustom('ui')">🗑️</button>` : ''}
          <input type="file" id="inpFontUi" accept=".ttf,.otf,.woff,.woff2" class="hidden" onchange="prosesUploadFont(event, 'ui', bukaSetelanTampilan)">
        </div>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🎨 Pilih Tema Warna Aplikasi</b>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">${themeBtns}</div>

      <div id="customColorBox" class="${state.uiTheme === 'custom' ? '' : 'hidden'}" style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--line); display:flex; gap:10px;">
        <div style="flex:1;">
          <label style="font-size:11px; font-weight:700; display:block; margin-bottom:4px;">Warna Utama</label>
          <input type="color" id="inpCustomPrimary" value="${escapeHTML(state.customPrimary || '#0284c7')}" style="width:100%; height:36px; border:none; border-radius:8px;" onchange="ubahWarnaKustom()">
        </div>
        <div style="flex:1;">
          <label style="font-size:11px; font-weight:700; display:block; margin-bottom:4px;">Warna Aksen</label>
          <input type="color" id="inpCustomAccent" value="${escapeHTML(state.customAccent || '#f59e0b')}" style="width:100%; height:36px; border:none; border-radius:8px;" onchange="ubahWarnaKustom()">
        </div>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">📏 Ukuran Huruf &amp; Lebar Kolom Tabel</b>
      <div class="form-group">
        <label>Ukuran Teks Tabel: <b id="lblTblFont">${state.tblFontSize || 13}px</b></label>
        <input type="range" min="11" max="17" value="${state.tblFontSize || 13}" style="width:100%;" oninput="ubahUkuranTabel(this.value, null)">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Lebar Kotak Ayat: <b id="lblCellW">${state.cellWidth || 44}px</b></label>
        <input type="range" min="36" max="64" value="${state.cellWidth || 44}" style="width:100%;" oninput="ubahUkuranTabel(null, this.value)">
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">🏷️ Label Keterangan Nilai (Untuk Laporan Cetak)</b>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:8px;">
        <div><label style="font-size:11px;">Simbol <b>✓</b></label><input type="text" id="legInGood" class="form-control" value="${escapeHTML(state.legend?.good || 'Lancar')}"></div>
        <div><label style="font-size:11px;">Simbol <b>B</b></label><input type="text" id="legInMid" class="form-control" value="${escapeHTML(state.legend?.mid || 'Baik')}"></div>
        <div><label style="font-size:11px;">Simbol <b>-b</b></label><input type="text" id="legInBad" class="form-control" value="${escapeHTML(state.legend?.bad || 'Belum lancar')}"></div>
      </div>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="simpanLabelLegenda()">💾 Simpan Keterangan Nilai</button>
    </div>
  `, { onBack: () => bukaPengaturan() });
}

async function ubahPresetFont(targetType, val) {
  if (targetType === 'arab') {
    state.arabFont = val;
  } else {
    state.uiFont = val;
  }
  terapkanFontKustom();
  await saveState(true);
  showToast('✅ Gaya huruf berhasil diperbarui!');
}

async function hapusFontKustom(targetType) {
  if (targetType === 'arab') {
    localMedia.customArabFontData = '';
    localMedia.customArabFontName = '';
    state.arabFont = 'default';
  } else {
    localMedia.customUiFontData = '';
    localMedia.customUiFontName = '';
    state.uiFont = 'default';
  }
  await JurnalDB.set('app_media_v21', localMedia);
  terapkanFontKustom();
  await saveState(true);
  bukaSetelanTampilan();
  showToast('🗑️ File font kustom dihapus.');
}

async function pilihTemaAplikasi(themeId) {
  state.uiTheme = themeId;
  terapkanTemaDanUkuran();
  await saveState(true);
  bukaSetelanTampilan();
}

async function ubahWarnaKustom() {
  state.uiTheme = 'custom';
  state.customPrimary = document.getElementById('inpCustomPrimary').value;
  state.customAccent = document.getElementById('inpCustomAccent').value;
  terapkanTemaDanUkuran();
  await saveState(true);
}

function gantiBgHeader3D() {
  if (typeof bukaSetelanAnimasiHeader === 'function') bukaSetelanAnimasiHeader();
}

async function ubahUkuranTabel(fs, cw) {
  if (fs !== null) {
    state.tblFontSize = Number(fs);
    const lbl = document.getElementById('lblTblFont');
    if (lbl) lbl.textContent = fs + 'px';
  }
  if (cw !== null) {
    state.cellWidth = Number(cw);
    const lbl = document.getElementById('lblCellW');
    if (lbl) lbl.textContent = cw + 'px';
  }
  terapkanTemaDanUkuran();
  renderTabel();
  await saveState(true);
}

async function simpanLabelLegenda() {
  state.legend = {
    good: (document.getElementById('legInGood').value || 'Lancar').trim(),
    mid: (document.getElementById('legInMid').value || 'Baik').trim(),
    bad: (document.getElementById('legInBad').value || 'Belum lancar').trim()
  };
  await saveState(false);
  showToast('✅ Keterangan nilai disimpan!');
}

// ==========================================
// 5. SETELAN TANDA TANGAN DIGITAL & FOTO TTD TRANSPARAN
// ==========================================
function bukaSetelanTandaTangan() {
  const ttdGuruActive = localMedia.ttdGuru || '';
  const ttdKepsekActive = localMedia.ttdKepsek || (lembagaMetaCache && lembagaMetaCache.ttdKepsek) || '';
  showModal('✍️ Tanda Tangan Laporan Resmi', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">1. Tanda Tangan Guru Pembimbing</b>
      <div style="text-align:center; background:#fff; border:1px solid var(--line); border-radius:8px; padding:8px; margin-bottom:8px; min-height:60px;">
        ${ttdGuruActive ? `<img src="${ttdGuruActive}" style="max-height:56px;" alt="TTD Guru">` : '<small style="color:#94a3b8;">Belum ada tanda tangan guru</small>'}
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="btn-small" style="flex:1 1 115px; min-height:40px;" onclick="bukaKanvasTTD('ttdGuru', 'Tanda Tangan Guru')">✍️ Gambar di Layar</button>
        <button type="button" class="btn-small alt" style="flex:1 1 115px; min-height:40px;" onclick="document.getElementById('inpTtdGuruFile').click()">🖼️ Unggah Foto TTD</button>
        <button type="button" class="btn-small alt" style="min-height:40px; padding:0 10px;${ttdGuruActive ? '' : ' opacity:0.52; cursor:not-allowed;'}" aria-disabled="${ttdGuruActive ? 'false' : 'true'}" title="Unduh Tanda Tangan Guru (PNG)" onclick="unduhGambarTTD('ttdGuru')">⬇️ Unduh</button>
        ${ttdGuruActive ? `<button type="button" class="btn-small danger" style="min-height:40px; padding:0 10px;" title="Hapus TTD Guru" onclick="hapusTTD('ttdGuru')">🗑️</button>` : ''}
        <input type="file" id="inpTtdGuruFile" accept="image/*" class="hidden" onchange="prosesGambarTandaTangan(event, 'ttdGuru', bukaSetelanTandaTangan)">
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">2. Tanda Tangan Kepala Sekolah / Mudir</b>
      <div style="text-align:center; background:#fff; border:1px solid var(--line); border-radius:8px; padding:8px; margin-bottom:8px; min-height:60px;">
        ${ttdKepsekActive ? `<img src="${ttdKepsekActive}" style="max-height:56px;" alt="TTD Kepsek">` : '<small style="color:#94a3b8;">Belum ada tanda tangan kepala sekolah</small>'}
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="btn-small" style="flex:1 1 115px; min-height:40px;" onclick="bukaKanvasTTD('ttdKepsek', 'Tanda Tangan Kepala Sekolah')">✍️ Gambar di Layar</button>
        <button type="button" class="btn-small alt" style="flex:1 1 115px; min-height:40px;" onclick="document.getElementById('inpTtdKepsekFile').click()">🖼️ Unggah Foto TTD</button>
        <button type="button" class="btn-small alt" style="min-height:40px; padding:0 10px;${ttdKepsekActive ? '' : ' opacity:0.52; cursor:not-allowed;'}" aria-disabled="${ttdKepsekActive ? 'false' : 'true'}" title="Unduh Tanda Tangan Kepala Sekolah (PNG)" onclick="unduhGambarTTD('ttdKepsek')">⬇️ Unduh</button>
        ${localMedia.ttdKepsek ? `<button type="button" class="btn-small danger" style="min-height:40px; padding:0 10px;" title="Hapus TTD Kepala Sekolah" onclick="hapusTTD('ttdKepsek')">🗑️</button>` : ''}
        <input type="file" id="inpTtdKepsekFile" accept="image/*" class="hidden" onchange="prosesGambarTandaTangan(event, 'ttdKepsek', bukaSetelanTandaTangan)">
      </div>
    </div>
    <p style="font-size:11px; color:var(--muted); margin:0;">
      * Tanda tangan otomatis tersinkron ke Cloud &amp; tampil pada Laporan JPG/PDF maupun Piagam Mumtaz. Tombol Unduh menyimpan file PNG asli/transparan.
    </p>
  `, { onBack: () => bukaPengaturan() });
}

function sanitasiNamaFileTTD(teks, fallback) {
  const bersih = String(teks || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return bersih || fallback;
}

function dataUrlKeBlobPNG(dataUrl) {
  return new Promise((resolve, reject) => {
    try {
      const s = String(dataUrl || '');
      if (/^data:image\/png;base64,/i.test(s)) {
        const b64 = s.split(',')[1] || '';
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        resolve(new Blob([bytes], { type: 'image/png' }));
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth || img.width || 340;
          c.height = img.naturalHeight || img.height || 140;
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0);
          if (typeof c.toBlob === 'function') {
            c.toBlob(blob => {
              if (blob) resolve(blob);
              else reject(new Error('Gagal mengonversi tanda tangan ke PNG.'));
            }, 'image/png');
          } else {
            const pngUrl = c.toDataURL('image/png');
            const b64 = pngUrl.split(',')[1] || '';
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            resolve(new Blob([bytes], { type: 'image/png' }));
          }
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = function () { reject(new Error('Gambar tanda tangan gagal dimuat.')); };
      img.src = s;
    } catch (err) {
      reject(err);
    }
  });
}

async function unduhGambarTTD(mediaKey) {
  const isGuru = mediaKey === 'ttdGuru';
  const src = isGuru
    ? (localMedia.ttdGuru || '')
    : (localMedia.ttdKepsek || (lembagaMetaCache && lembagaMetaCache.ttdKepsek) || '');
  if (!src) {
    showToast(isGuru
      ? '⚠️ Tanda tangan guru belum tersedia.'
      : '⚠️ Tanda tangan kepala sekolah belum tersedia.');
    return;
  }

  const labelRaw = isGuru
    ? (state.guru || state.kelas || 'Guru')
    : (state.kelas || state.sekolah || 'Kepsek');
  const fileName = (isGuru ? 'TTD_Guru_' : 'TTD_Kepsek_') + sanitasiNamaFileTTD(labelRaw, isGuru ? 'Guru' : 'Kepsek') + '.png';

  try {
    const blob = await dataUrlKeBlobPNG(src);
    if (window.navigator && typeof window.navigator.msSaveOrOpenBlob === 'function') {
      window.navigator.msSaveOrOpenBlob(blob, fileName);
    } else if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode) a.parentNode.removeChild(a);
        try { URL.revokeObjectURL(blobUrl); } catch (e) {}
      }, 1500);
    } else {
      const a = document.createElement('a');
      a.href = src;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { if (a.parentNode) a.parentNode.removeChild(a); }, 500);
    }
    showToast(`⬇️ Tanda tangan diunduh (${fileName}).`, 'online');
  } catch (err) {
    // Fallback langsung dari data URL (Chrome Android / WebView tertentu)
    try {
      const a = document.createElement('a');
      a.href = src;
      a.download = fileName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { if (a.parentNode) a.parentNode.removeChild(a); }, 500);
      showToast(`⬇️ Mengunduh tanda tangan (${fileName})...`, 'online');
    } catch (e2) {
      showToast('⚠️ Gagal mengunduh tanda tangan. Coba lagi.', 'error');
    }
  }
}
window.unduhGambarTTD = unduhGambarTTD;

function bukaKanvasTTD(mediaKey, title) {
  showModal(`✍️ ${title}`, `
    <p style="font-size:11px; color:var(--muted); margin-top:0;">Goreskan tanda tangan Anda pada kotak putih di bawah ini:</p>
    <canvas id="sigCanvasPad" class="sig-pad-canvas" width="340" height="140"></canvas>
    <div style="display:flex; gap:8px; margin-top:10px;">
      <button type="button" class="btn alt" style="margin:0; flex:1;" onclick="bersihkanKanvasTTD()">🧹 Ulangi</button>
      <button type="button" class="btn" style="margin:0; flex:1.5;" onclick="simpanKanvasTTD('${mediaKey}')">✅ Simpan Tanda Tangan</button>
    </div>
  `, { center: true, onBack: () => bukaSetelanTandaTangan() });

  setTimeout(() => {
    const c = document.getElementById('sigCanvasPad');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let drawing = false;
    const getPos = (e) => {
      const r = c.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - r.left) * (c.width / r.width),
        y: (clientY - r.top) * (c.height / r.height)
      };
    };

    const start = (e) => {
      drawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };
    const move = (e) => {
      if (!drawing) return;
      if (e.cancelable) e.preventDefault();
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    const end = () => { drawing = false; };

    c.addEventListener('touchstart', start, { passive: false });
    c.addEventListener('touchmove', move, { passive: false });
    c.addEventListener('touchend', end);
    c.addEventListener('mousedown', start);
    c.addEventListener('mousemove', move);
    c.addEventListener('mouseup', end);
  }, 40);
}

function bersihkanKanvasTTD() {
  const c = document.getElementById('sigCanvasPad');
  if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
}

async function simpanKanvasTTD(mediaKey) {
  const c = document.getElementById('sigCanvasPad');
  if (!c) return;
  const pngUrl = c.toDataURL('image/png');
  await saveMedia(mediaKey, pngUrl);
  await saveState(false);
  bukaSetelanTandaTangan();
  showToast('✅ Tanda tangan berhasil disimpan & disinkronkan!');
}

async function hapusTTD(mediaKey) {
  await saveMedia(mediaKey, '');
  await saveState(false);
  bukaSetelanTandaTangan();
  showToast('🗑️ Tanda tangan dihapus.');
}

// ==========================================
// 6. SETELAN SINKRONISASI CLOUD, PIN, PANTAU REKAN & CACHE INDEXEDDB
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
        Kode Lembaga: <b>${escapeHTML(state.kodeLembaga || '-')}</b> &bull; Sinkron terakhir: <b id="jSyncTime">${escapeHTML(lastSyncTimeStr)}</b>
      </div>
      ${errBanner}
      <div style="display:flex; gap:8px; margin-top:9px;">
        <button type="button" class="btn" style="margin:0; flex:1; font-size:12px;" onclick="kirimKeOnlineOtomatis()">☁️ Kirim ke Cloud</button>
        <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="cekUpdateDariServer(false)">🔄 Tarik dari Cloud</button>
      </div>
      ${isPeerReadOnlyMode ? '' : `<button class="btn alt" style="min-height:44px" onclick="unduhSebelumGanti()">Unduh cadangan sebelum perubahan</button>
      <button class="btn alt" style="min-height:44px" onclick="unduhSebelumGanti(true)">Unduh versi Cloud sebelum konflik</button>`}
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
        Avatar tersimpan di HP: <b>${cachedAvatarCount} / ${DEFAULT_AVATARS.length} avatar</b>. Teks Mushaf Al-Qur'an juga otomatis dikunci ke perangkat saat dibuka.
      </div>
      <button type="button" class="btn alt" style="margin-bottom:0; font-size:12px;" onclick="segarkanCacheOfflineIDB()">📥 Unduh Ulang Semua Avatar ke IndexedDB</button>
    </div>

    ${!isPeerReadOnlyMode ? `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <b style="font-size:13px; color:var(--ink);">🤝 Izinkan Rekan Guru Memantau</b>
            <small style="display:block; font-size:11px; color:var(--muted);">Jika ON, rekan sejawat dapat melihat progres kelas Anda secara Read-Only.</small>
          </div>
          <label class="ios-switch">
            <input type="checkbox" id="chkAllowPeer" ${state.allowPeerView ? 'checked' : ''} onchange="toggleSaklarRekan(this.checked)">
            <span class="ios-slider"></span>
          </label>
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
          <button type="button" class="btn gold" style="margin:0; flex:1; font-size:12px;" onclick="bukaManajemenSemester()">📅 Manajemen &amp; Tutup Semester</button>
          <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="v295LihatArsipSemester()">📂 Lihat Arsip (${(state.arsipSemester || []).length})</button>
        </div>
      ` : ''}
    </div>

    ${!isPeerReadOnlyMode ? `
      <button type="button" class="btn danger" style="margin-bottom:0;" onclick="resetDataLokalPerangkat()">⚠️ Hapus Data Jurnal di HP Ini</button>
    ` : ''}
  `, { onBack: () => bukaPengaturan() });
}

async function segarkanCacheOfflineIDB() {
  showLoading("Mengunduh & mengunci " + DEFAULT_AVATARS.length + " avatar ke IndexedDB...");
  await preloadDefaultAvatarsToIDB(true);
  await hydrateLocalMediaFromState(state);
  hideLoading();
  bukaSetelanCloudKeamanan();
  showToast("✅ Seluruh " + DEFAULT_AVATARS.length + " avatar berhasil dikunci ke perangkat!", "online");
}

async function toggleSaklarRekan(val) {
  if (isPeerReadOnlyMode) return;
  state.allowPeerView = !!val;
  await saveState(false);
  showToast(val ? '🤝 Akses Pantau Rekan dinyalakan (ON)' : '🔒 Akses Pantau Rekan dimatikan (OFF)');
}

async function simpanKeamananPIN() {
  if (isPeerReadOnlyMode) return;
  const kode = (document.getElementById('secKodeLembaga').value || '').trim().toUpperCase();
  const pinGuru = (document.getElementById('secPinGuru').value || '').trim();

  if (!kode || !/^\d{4,6}$/.test(pinGuru)) {
    alert('Kode Lembaga wajib diisi dan PIN Guru harus 4–6 digit angka.');
    return;
  }

  state.kodeLembaga = kode;
  state.pin = pinGuru;
  await saveState(false);
  showToast('✅ Kode Lembaga & PIN berhasil diperbarui!', 'online');
}

// v2.9.5: simpanArsipSemester & lihatArsipSemester yang lama digantikan modul
// js/v295-semester.js (panel "📅 Manajemen Semester": arsip read-only + backup
// otomatis + carry-over surah + migrasi state.archives lama yang aman).

async function resetDataLokalPerangkat() {
  if (!confirm('Yakin ingin menghapus seluruh data jurnal yang tersimpan di HP ini? Pastikan Anda sudah mencatat Kode Jurnal atau mengunduh file cadangan JSON.')) return;
  await JurnalDB.set('app_state_v21', null);
  await JurnalDB.set('app_media_v21', null);
  location.reload();
}

// ==========================================
// 7. BUKU PANDUAN LENGKAP (9 BAB) & RIWAYAT VERSI
// ==========================================
function bukaBukuPanduan() {
  const fs = Number(state.guideFontSize) || 13;
  const chapters = [
    {
      title: 'Bab 1: Memulai Jurnal & Pendaftaran Bertahap',
      body: `<p>Layar awal menampilkan 3 pintu masuk utama: <b>Masuk Jurnal Guru</b>, <b>Daftar Jurnal Baru</b> (wizard 4 langkah), dan <b>Pantau Rekan Guru</b>.</p>
      <ul>
        <li><b>Pilihan Kelas Terstruktur:</b> Pilih Tingkat (1–6) dan Rombel (<code>1 H</code> Hasyim Asy'ari, <code>2 WB</code> Wahab Hasbullah, <code>3 B</code> Bisri Samsuri, <code>4 WD</code> Wahid Hasyim, <code>5 G</code> Gus Dur) lengkap dengan keterangan kode lama seperti <code>3.2</code>.</li>
        <li><b>Portal Pimpinan Rahasia:</b> Ketuk Logo atau Judul Aplikasi <b>5 kali berturut-turut</b> di layar awal untuk membuka Portal Pimpinan Lembaga.</li>
      </ul>`
    },
    {
      title: 'Bab 2: Cara Menilai Setoran di Tabel Utama',
      body: `<p>Ketuk kotak sel pada perpotongan nama murid dan blok ayat untuk mengubah status nilai secara berurutan:</p>
      <ul>
        <li><b>✓ (Hijau):</b> Lancar / Mutqin (dihitung tuntas).</li>
        <li><b>B (Biru):</b> Baik / Lulus dengan catatan ringan (dihitung tuntas).</li>
        <li><b>-b (Merah):</b> Belum lancar / perlu mengulang.</li>
        <li><b>✕ (Abu-abu):</b> Absen / belum menyetor.</li>
      </ul>
      <p>Gunakan tombol kuning <b>Urungkan (Undo)</b> di pojok kanan bawah jika salah mengetuk sel.</p>`
    },
    {
      title: 'Bab 3: Nilai Massal Satu Kolom & Mode Layar Penuh',
      body: `<p>Ketuk <b>kepala kolom blok ayat</b> (misalnya tulisan <code>1-5</code>) untuk mengisi nilai yang sama sekaligus kepada seluruh murid yang hadir, atau membuka Mushaf Tajwid.</p>
      <p>Ketuk ikon <b>⛶</b> di pojok kanan atas untuk masuk ke <b>Mode Layar Penuh</b>. Tombol keluar layar penuh berbentuk lingkaran transparan dapat digeser bebas agar tidak menutupi angka tabel.</p>`
    },
    {
      title: 'Bab 4: Mushaf Utsmani, Pewarnaan Tajwid & Tutup Kata',
      body: `<p><b>Tekan &amp; tahan selama 0,5 detik</b> pada sel nilai murid atau kepala kolom ayat untuk membuka ayat Al-Qur'an Utsmani beserta terjemah Indonesia dan audio murottal per ayat. Teks surah otomatis tersimpan di <code>IndexedDB</code> agar hemat kuota saat dibuka ulang.</p>
      <p>Aktifkan fitur <b>Tutup Kata</b> untuk menyembunyikan potongan kata Arab sebagai media uji sambung ayat langsung di depan murid.</p>`
    },
    {
      title: 'Bab 5: Mode Simak Kartu & Roda Uji Acak',
      body: `<p>Buka menu <b>Simak</b> di navigasi bawah untuk menyimak hafalan satu per satu murid. Geser kartu ke kiri atau kanan untuk berpindah ke murid berikutnya.</p>
      <p>Gunakan tombol <b>🎲 Uji Acak</b> di atas tabel untuk mengundi nama murid dan potongan ayat secara acak saat sesi muraja'ah bersama.</p>`
    },
    {
      title: 'Bab 6: Bank Preset Metode Ummi (Juz 1–30)',
      body: `<p>Masuk ke <b>Setelan &rarr; Target Surah &amp; Bank Metode Ummi</b> untuk memuat pembagian blok ayat standar Metode Ummi dari Juz 1 sampai Juz 30 dalam sekali ketuk.</p>`
    },
    {
      title: 'Bab 7: Profil Murid Edisi Emas, Avatar 3D & Kalender Riwayat',
      body: `<p>Ketuk <b>nama murid</b> di tabel untuk membuka kartu rapor murid, atau masuk ke <b>Setelan &rarr; Kelola Murid &amp; Pilih Avatar</b> untuk memasang foto maupun 40 avatar khusus murid & guru bawaan.</p>
      <p>Seluruh avatar dan foto otomatis tersimpan ke <code>IndexedDB</code> dan tersinkron ke Cloud sehingga langsung muncul kembali saat login ulang.</p>`
    },
    {
      title: 'Bab 8: Mencetak Laporan JPG, PDF (A4/F4) & Piagam Mumtaz',
      body: `<p>Buka menu <b>Bagikan</b> untuk melihat pratinjau laporan lengkap dengan Kop Sekolah, QR Code validasi, serta tanda tangan Guru dan Kepala Sekolah. Gunakan tombol <b>➕ / ➖</b> pada pratinjau untuk memperbesar hingga 350% dan menggeser gambar.</p>`
    },
    {
      title: 'Bab 9: Sinkronisasi Cloud & Cadangan File JSON',
      body: `<p>Titik warna kecil di sebelah nama guru menandakan status sinkronisasi cloud (<b>Hijau</b>: tersinkron, <b>Kuning</b>: sedang mengirim, <b>Merah</b>: offline/gangguan). Anda juga dapat mengunduh file cadangan <code>.json</code> kapan saja di menu Setelan.</p>`
    }
  ];

  const html = chapters.map(ch => `
    <div class="guide-chapter" style="font-size:${fs}px;">
      <h4>${ch.title}</h4>
      ${ch.body}
    </div>
  `).join('');

  showModal('📘 Buku Panduan Lengkap (9 Bab)', `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <span style="font-size:11px; font-weight:700; color:var(--muted);">Ukuran Huruf Panduan:</span>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn-small alt" onclick="ubahFontPanduan(-1)">A-</button>
        <button type="button" class="btn-small alt" onclick="ubahFontPanduan(1)">A+</button>
      </div>
    </div>
    ${html}
  `, { onBack: () => bukaPengaturan() });
}

async function ubahFontPanduan(delta) {
  state.guideFontSize = Math.min(18, Math.max(11, (Number(state.guideFontSize) || 13) + delta));
  await saveState(true);
  bukaBukuPanduan();
}

function bukaRiwayatVersi() {
  const list = Array.isArray(CHANGELOG_DATA) ? CHANGELOG_DATA : [];
  const rowsHTML = list.map((item, idx) => {
    const isLatest = idx === 0;
    const addCount = (item.added || []).length;
    const fixCount = (item.simplified || item.fixed || []).length;
    return `
      <button type="button" class="ver-list-item ${isLatest ? 'is-latest' : ''}" onclick="bukaDetailVersi(${idx})">
        <div class="ver-list-main">
          <div class="ver-list-title">
            <b>${escapeHTML(item.ver)}</b>
            ${isLatest ? '<span class="ver-badge-latest">Terbaru</span>' : ''}
          </div>
          <div class="ver-list-date">Dirilis: ${escapeHTML(item.date || '-')}</div>
          <div class="ver-list-counts">✨ ${addCount} fitur baru &bull; 🔧 ${fixCount} penyempurnaan</div>
        </div>
        <span class="ver-list-arrow" aria-hidden="true">›</span>
      </button>
    `;
  }).join('');

  showModal('✨ Riwayat Versi Aplikasi', `
    <button type="button" class="btn alt" style="min-height:44px; margin-bottom:10px;" onclick="bukaBukuPanduan()">📘 Buka Buku Panduan</button>
    <p style="font-size:11.5px; color:var(--muted); margin:0 0 10px 0;">Ketuk salah satu versi untuk membuka catatan pembaruan lengkap (1 versi = 1 halaman).</p>
    <div class="ver-list-wrap">${rowsHTML}</div>
  `, { onBack: () => bukaPengaturan() });
}

function bukaDetailVersi(idx) {
  const list = Array.isArray(CHANGELOG_DATA) ? CHANGELOG_DATA : [];
  const i = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
  const item = list[i];
  if (!item) { bukaRiwayatVersi(); return; }
  const added = item.added || [];
  const simplified = item.simplified || item.fixed || [];
  const hasNewer = i > 0;
  const hasOlder = i < list.length - 1;

  showModal(`📌 ${item.ver}`, `
    <div class="card" style="margin-top:0;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
        <b style="font-size:15px; color:var(--green);">${escapeHTML(item.ver)}</b>
        <span style="font-size:11px; font-weight:700; color:var(--muted); background:var(--bg); padding:3px 8px; border-radius:999px;">Versi ${i + 1} dari ${list.length}</span>
      </div>
      <div style="font-size:11.5px; color:var(--muted); margin-bottom:12px;">Dirilis: ${escapeHTML(item.date || '-')}</div>

      <div style="font-size:12.5px; font-weight:800; color:var(--green); margin-bottom:6px;">✨ Fitur Baru (${added.length})</div>
      <ul style="margin:0 0 14px 0; padding-left:18px; font-size:12.5px; line-height:1.58;">
        ${added.length ? added.map(a => `<li style="margin-bottom:4px;">${escapeHTML(a)}</li>`).join('') : '<li style="color:var(--muted);">Tidak ada penambahan fitur baru.</li>'}
      </ul>

      <div style="font-size:12.5px; font-weight:800; color:#0284c7; margin-bottom:6px;">🔧 Penyempurnaan (${simplified.length})</div>
      <ul style="margin:0; padding-left:18px; font-size:12.5px; line-height:1.58;">
        ${simplified.length ? simplified.map(s => `<li style="margin-bottom:4px;">${escapeHTML(s)}</li>`).join('') : '<li style="color:var(--muted);">Tidak ada catatan penyempurnaan.</li>'}
      </ul>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
      <button type="button" class="btn alt" style="margin:0; min-height:44px; ${hasNewer ? '' : 'opacity:0.45;'}" ${hasNewer ? `onclick="bukaDetailVersi(${i - 1})"` : 'disabled'}>‹ Lebih Baru</button>
      <button type="button" class="btn alt" style="margin:0; min-height:44px; ${hasOlder ? '' : 'opacity:0.45;'}" ${hasOlder ? `onclick="bukaDetailVersi(${i + 1})"` : 'disabled'}>Lebih Lama ›</button>
    </div>
    <button type="button" class="btn" style="margin-top:8px; min-height:44px;" onclick="bukaRiwayatVersi()">◀ Daftar Versi</button>
  `, { onBack: () => bukaRiwayatVersi() });
}

