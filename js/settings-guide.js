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

  showModal('⚙️ Pengaturan & Manajemen Jurnal', `
    ${roNotice}
    <button type="button" class="settings-list-item" onclick="bukaSetelanIdentitas()">
      <div class="settings-ico">🏫</div>
      <div class="settings-txt">
        <b>Identitas Sekolah, Guru &amp; Target Khatam</b>
        <small>${escapeHTML(state.sekolah || '-')} • ${escapeHTML(state.kelas || '-')}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanMurid()">
      <div class="settings-ico">👥</div>
      <div class="settings-txt">
        <b>Kelola Daftar Santri &amp; Pilih Avatar</b>
        <small>${(state.students || []).length} murid terdaftar • Atur foto atau avatar couple</small>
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
        <small>TTD Guru Pembimbing &amp; Kepala Sekolah untuk laporan cetak</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanCloudKeamanan()">
      <div class="settings-ico">☁️</div>
      <div class="settings-txt">
        <b>Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>
        <small>Kode Jurnal: ${escapeHTML(state.syncId || '-')} • Cadangan JSON</small>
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
  `);
}

// ==========================================
// GALERI PEMILIH AVATAR BAWAAN (10 PASANG COUPLE COWOK & CEWEK)
// ==========================================
let avatarPickerState = {
  targetType: 'guru',
  studentId: null,
  filter: 'all',
  onBackFn: null
};

function bukaPemilihAvatar(targetType = 'guru', studentId = null, onBackFn = null, filterMode = 'all') {
  avatarPickerState = {
    targetType,
    studentId,
    filter: filterMode,
    onBackFn
  };

  const list = (typeof DEFAULT_AVATARS !== 'undefined' ? DEFAULT_AVATARS : []).filter(item => {
    if (filterMode === 'cowok') return item.gender === 'cowok';
    if (filterMode === 'cewek') return item.gender === 'cewek';
    return true;
  });

  let targetName = state.guru || 'Guru Pembimbing';
  if (targetType === 'student' && studentId) {
    const st = (state.students || []).find(s => s.id === studentId);
    if (st) targetName = st.name;
  }

  const cardsHTML = list.map(av => {
    const badgeColor = av.gender === 'cowok' ? '#0284c7' : '#db2777';
    const badgeLabel = av.gender === 'cowok' ? '♂ Cowok' : '♀ Cewek';
    return `
      <button type="button" onclick="terapkanAvatarBawaan('${av.file}')"
        style="background:#fff; border:1.5px solid var(--line); border-radius:12px; padding:8px 6px; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:5px; box-shadow:0 2px 6px rgba(15,23,42,0.05);">
        <div style="width:74px; height:74px; border-radius:50%; overflow:hidden; border:2.5px solid ${badgeColor}; background:#f8fafc; display:flex; align-items:center; justify-content:center;">
          <img src="assets/avatars/${av.file}" alt="${escapeHTML(av.theme)}"
            style="width:100%; height:100%; object-fit:cover;"
            onerror="this.style.display='none'; this.parentElement.innerHTML='<span style=\\'font-size:10px;color:#ef4444;padding:4px;\\'>Unggah ZIP dulu</span>';">
        </div>
        <span style="font-size:9px; font-weight:800; color:#fff; background:${badgeColor}; padding:2px 7px; border-radius:99px;">${badgeLabel}</span>
        <div style="font-size:10px; font-weight:700; color:#1e293b; line-height:1.25;">${escapeHTML(av.theme)}</div>
      </button>
    `;
  }).join('');

  showModal('🎭 Pilih Avatar 3D Bawaan', `
    <div style="font-size:12px; color:var(--muted); margin-bottom:8px;">
      Memasang avatar untuk: <b style="color:var(--ink);">${escapeHTML(targetName)}</b>
    </div>

    <div style="display:flex; gap:6px; margin-bottom:10px;">
      <button type="button" class="btn-small ${filterMode === 'all' ? '' : 'alt'}" style="flex:1;" onclick="bukaPemilihAvatar('${targetType}', ${studentId || 'null'}, avatarPickerState.onBackFn, 'all')">💑 Semua (20)</button>
      <button type="button" class="btn-small ${filterMode === 'cowok' ? '' : 'alt'}" style="flex:1;" onclick="bukaPemilihAvatar('${targetType}', ${studentId || 'null'}, avatarPickerState.onBackFn, 'cowok')">👦 Cowok (10)</button>
      <button type="button" class="btn-small ${filterMode === 'cewek' ? '' : 'alt'}" style="flex:1;" onclick="bukaPemilihAvatar('${targetType}', ${studentId || 'null'}, avatarPickerState.onBackFn, 'cewek')">👧 Cewek (10)</button>
    </div>

    <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">
      ${cardsHTML}
    </div>
  `, {
    onBack: typeof onBackFn === 'function' ? onBackFn : () => bukaPengaturan()
  });
}

function terapkanAvatarBawaan(relPath) {
  const fullPath = 'assets/avatars/' + relPath;
  const img = new Image();
  img.onload = async function() {
    const size = 320;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    const dataUrl = c.toDataURL('image/jpeg', 0.88);

    const { targetType, studentId, onBackFn } = avatarPickerState;
    if (targetType === 'student' && studentId) {
      if (!localMedia.studentPhotos) localMedia.studentPhotos = {};
      localMedia.studentPhotos[studentId] = dataUrl;
      await JurnalDB.set('app_media_v21', localMedia);
      if (typeof renderTabel === 'function') renderTabel();
    } else {
      await saveMedia('photo', dataUrl);
      if (document.getElementById('prevFoto')) document.getElementById('prevFoto').src = dataUrl;
      if (document.getElementById('hdrFoto')) document.getElementById('hdrFoto').src = dataUrl;
    }

    showToast('✅ Avatar 3D berhasil diterapkan!', 'online');
    if (typeof onBackFn === 'function') onBackFn();
    else tutupModal();
  };
  img.onerror = function() {
    alert('Gambar avatar belum ditemukan di "' + fullPath + '".\nPastikan folder cowok/ dan cewek/ dari paket ZIP sudah diunggah ke folder assets/avatars/ di GitHub.');
  };
  img.src = fullPath;
}

// ==========================================
// 1. SETELAN IDENTITAS & TARGET KHATAM
// ==========================================
function bukaSetelanIdentitas() {
  const dis = isPeerReadOnlyMode ? 'disabled' : '';
  const fotoGuruSrc = localMedia.photo || 'assets/avatars/cowok/couple_02_cowok_koko_putih_peci_hitam.png';
  const logoSrc = localMedia.logo || '';

  showModal('🏫 Identitas & Target Khatam', `
    <div class="card">
      <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin-bottom:10px;">
        <div style="text-align:center;">
          <img id="prevFoto" src="${fotoGuruSrc}" alt="Foto Guru"
            style="width:58px; height:58px; border-radius:50%; object-fit:cover; border:2.5px solid var(--green); background:#f8fafc;">
          <div style="font-size:10px; font-weight:700; color:var(--muted); margin-top:2px;">Foto Guru</div>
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
      <div style="display:flex; gap:8px;">
        <div class="form-group" style="flex:1;">
          <label>Nama Kelas / Halaqah</label>
          <input type="text" id="setKelas" class="form-control" value="${escapeHTML(state.kelas || '')}" ${dis}>
        </div>
        <div class="form-group" style="flex:1;">
          <label>Kota / Kabupaten</label>
          <input type="text" id="setKota" class="form-control" value="${escapeHTML(state.kota || '')}" placeholder="Contoh: Jombang" ${dis}>
        </div>
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Nama Kepala Sekolah / Mudir</label>
        <input type="text" id="setKepsek" class="form-control" value="${escapeHTML(state.kepsek || '')}" placeholder="Nama & gelar kepala sekolah" ${dis}>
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

async function simpanSetelanIdentitas() {
  if (isPeerReadOnlyMode) return;
  state.guru = (document.getElementById('setGuru').value || '').trim();
  state.sekolah = (document.getElementById('setSekolah').value || '').trim();
  state.alamat = (document.getElementById('setAlamat').value || '').trim();
  state.kelas = (document.getElementById('setKelas').value || '').trim();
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
// 2. SETELAN DAFTAR SANTRI / MURID & AVATAR SANTRI
// ==========================================
function bukaSetelanMurid() {
  const sts = state.students || [];
  const photos = localMedia.studentPhotos || {};
  const rowsHTML = sts.map((st, idx) => {
    const pUrl = photos[st.id];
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
          <button type="button" class="btn-small alt" style="padding:4px 6px;" onclick="geserUrutanMurid(${idx}, -1)">↑</button>
          <button type="button" class="btn-small alt" style="padding:4px 6px;" onclick="geserUrutanMurid(${idx}, 1)">↓</button>
          <button type="button" class="btn-small edit" style="padding:4px 6px;" onclick="editNamaMurid(${st.id})">✏️</button>
          <button type="button" class="btn-small danger" style="padding:4px 6px;" onclick="hapusMurid(${st.id})">✕</button>
        ` : ''}
      </div>
    `;
  }).join('');

  showModal('👥 Kelola Santri & Avatar', `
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
      notes: ''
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
          <b style="font-size:13px; color:var(--green);">${idx + 1}. ${escapeHTML(s.name)}</b>
          <div style="font-size:11px; color:var(--muted); margin-top:2px;">Blok Ayat: <b>${escapeHTML((s.ranges || []).join(', '))}</b></div>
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
      <button type="button" class="btn gold" onclick="bukaBankPresetUmmi(30)">📚 Pilih dari Bank Preset Metode Ummi (Juz 1–30)</button>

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
  const ranges = rRaw.split(',').map(x => x.trim()).filter(x => x !== '');
  state.surahs.push({
    id: 's_' + Date.now().toString(36),
    name,
    ranges
  });
  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
  showToast(`✅ Surah ${name} ditambahkan!`);
}

async function editBlokSurah(surahId) {
  if (isPeerReadOnlyMode) return;
  const s = state.surahs.find(x => x.id === surahId);
  if (!s) return;
  const baru = prompt(`Edit blok ayat untuk ${s.name} (pisahkan dengan koma):`, (s.ranges || []).join(', '));
  if (baru && baru.trim()) {
    s.ranges = baru.split(',').map(x => x.trim()).filter(x => x !== '');
    renderTabel();
    await saveState(false);
    bukaSetelanSurah();
    showToast('✅ Blok ayat diperbarui.');
  }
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

  if (mode === 'replace') {
    if (!confirm('Ganti seluruh daftar surah saat ini dengan surah pilihan dari Juz ' + juzNum + '?')) return;
    state.surahs = selected;
  } else {
    state.surahs = [...(state.surahs || []), ...selected];
  }

  renderTabel();
  await saveState(false);
  bukaSetelanSurah();
  showToast(`✅ ${selected.length} surah Juz ${juzNum} berhasil dimuat!`);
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

  showModal('🎨 Tema, 3D Full-Width, Khat & Font', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">✨ Animasi Latar 3D Header (Layar Penuh)</b>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
        ${[
          { id: 1, label: '🏞️ Pemandangan 3D' },
          { id: 2, label: '🕋 Ka\'bah & Tawaf 3D' },
          { id: 3, label: '🕌 Masjid 3D' },
          { id: 4, label: '✈️ Hijaiyah & Harakat 3D' }
        ].map(bg => `
          <button type="button" class="btn-small ${(state.bgHeader || 2) === bg.id ? '' : 'alt'}" style="padding:9px 6px;" onclick="gantiBgHeader3D(${bg.id})">${bg.label}</button>
        `).join('')}
      </div>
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
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
        <div><label style="font-size:11px;">Simbol <b>✓</b></label><input type="text" id="legInGood" class="form-control" value="${escapeHTML(state.legend?.good || 'Lancar')}"></div>
        <div><label style="font-size:11px;">Simbol <b>B</b></label><input type="text" id="legInMid" class="form-control" value="${escapeHTML(state.legend?.mid || 'Baik')}"></div>
        <div><label style="font-size:11px;">Simbol <b>-b</b></label><input type="text" id="legInBad" class="form-control" value="${escapeHTML(state.legend?.bad || 'Belum lancar')}"></div>
        <div><label style="font-size:11px;">Simbol <b>✕</b></label><input type="text" id="legInNote" class="form-control" value="${escapeHTML(state.legend?.note || 'Absen')}"></div>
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

async function gantiBgHeader3D(bgId) {
  state.bgHeader = bgId;
  if (typeof initThreeBg === 'function') initThreeBg(bgId);
  await saveState(true);
  bukaSetelanTampilan();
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
    bad: (document.getElementById('legInBad').value || 'Belum lancar').trim(),
    note: (document.getElementById('legInNote').value || 'Absen').trim()
  };
  await saveState(false);
  showToast('✅ Keterangan nilai disimpan!');
}

// ==========================================
// 5. SETELAN TANDA TANGAN DIGITAL & FOTO TTD TRANSPARAN
// ==========================================
function bukaSetelanTandaTangan() {
  showModal('✍️ Tanda Tangan Laporan Resmi', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">1. Tanda Tangan Guru Pembimbing</b>
      <div style="text-align:center; background:#fff; border:1px solid var(--line); border-radius:8px; padding:8px; margin-bottom:8px; min-height:60px;">
        ${localMedia.ttdGuru ? `<img src="${localMedia.ttdGuru}" style="max-height:56px;" alt="TTD Guru">` : '<small style="color:#94a3b8;">Belum ada tanda tangan guru</small>'}
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-small" style="flex:1;" onclick="bukaKanvasTTD('ttdGuru', 'Tanda Tangan Guru')">✍️ Gambar di Layar</button>
        <button type="button" class="btn-small alt" style="flex:1;" onclick="document.getElementById('inpTtdGuruFile').click()">🖼️ Unggah Foto TTD</button>
        ${localMedia.ttdGuru ? `<button type="button" class="btn-small danger" onclick="hapusTTD('ttdGuru')">🗑️</button>` : ''}
        <input type="file" id="inpTtdGuruFile" accept="image/*" class="hidden" onchange="prosesGambarTandaTangan(event, 'ttdGuru', bukaSetelanTandaTangan)">
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">2. Tanda Tangan Kepala Sekolah / Mudir</b>
      <div style="text-align:center; background:#fff; border:1px solid var(--line); border-radius:8px; padding:8px; margin-bottom:8px; min-height:60px;">
        ${localMedia.ttdKepsek ? `<img src="${localMedia.ttdKepsek}" style="max-height:56px;" alt="TTD Kepsek">` : '<small style="color:#94a3b8;">Belum ada tanda tangan kepala sekolah</small>'}
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn-small" style="flex:1;" onclick="bukaKanvasTTD('ttdKepsek', 'Tanda Tangan Kepala Sekolah')">✍️ Gambar di Layar</button>
        <button type="button" class="btn-small alt" style="flex:1;" onclick="document.getElementById('inpTtdKepsekFile').click()">🖼️ Unggah Foto TTD</button>
        ${localMedia.ttdKepsek ? `<button type="button" class="btn-small danger" onclick="hapusTTD('ttdKepsek')">🗑️</button>` : ''}
        <input type="file" id="inpTtdKepsekFile" accept="image/*" class="hidden" onchange="prosesGambarTandaTangan(event, 'ttdKepsek', bukaSetelanTandaTangan)">
      </div>
    </div>
    <p style="font-size:11px; color:var(--muted); margin:0;">
      * Tips: Jika mengunggah foto tanda tangan di atas kertas putih, sistem otomatis menghapus latar putihnya menjadi transparan.
    </p>
  `, { onBack: () => bukaPengaturan() });
}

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
  bukaSetelanTandaTangan();
  showToast('✅ Tanda tangan berhasil disimpan!');
}

async function hapusTTD(mediaKey) {
  await saveMedia(mediaKey, '');
  bukaSetelanTandaTangan();
  showToast('🗑️ Tanda tangan dihapus.');
}

// ==========================================
// 6. SETELAN SINKRONISASI CLOUD, PIN, PANTAU REKAN & ARSIP SEMESTER
// ==========================================
function bukaSetelanCloudKeamanan() {
  const errBanner = lastSyncErrorMsg
    ? `<div style="margin-top:6px; padding:6px 8px; background:#fee2e2; color:#991b1b; border-radius:7px; font-size:10px;">⚠️ Info Server: ${escapeHTML(lastSyncErrorMsg)}</div>`
    : '';

  showModal('☁️ Cloud, Keamanan & Cadangan', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <span style="font-size:10px; font-weight:800; color:var(--th-surah-ink);">KODE JURNAL KELAS ANDA:</span>
          <div class="selectable-text" style="font-size:16px; font-weight:900; color:var(--ink);">${escapeHTML(state.syncId || '-')}</div>
        </div>
        <button type="button" class="btn-small" onclick="salinKodeJurnal()">📋 Salin</button>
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
        <div style="display:flex; gap:8px; margin-bottom:8px;">
          <div style="flex:1;">
            <label style="font-size:11px; font-weight:700;">PIN Guru (4–6 Angka)</label>
            <div class="pin-input-wrap">
              <input type="password" inputmode="numeric" maxlength="6" id="secPinGuru" class="form-control" value="${escapeHTML(state.pin || '')}">
              <button type="button" class="btn-eye-pin" onclick="togglePinEye('secPinGuru', this)">👁️</button>
            </div>
          </div>
          <div style="flex:1;">
            <label style="font-size:11px; font-weight:700;">PIN Pimpinan</label>
            <div class="pin-input-wrap">
              <input type="password" inputmode="numeric" maxlength="6" id="secPinPim" class="form-control" value="${escapeHTML(state.lembagaPin || '')}">
              <button type="button" class="btn-eye-pin" onclick="togglePinEye('secPinPim', this)">👁️</button>
            </div>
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
  `, { onBack: () => bukaPengaturan() });
}

function salinKodeJurnal() {
  if (!state.syncId) return;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(state.syncId).then(() => showToast('📋 Kode Jurnal berhasil disalin!'));
  } else {
    showToast('Kode Jurnal: ' + state.syncId);
  }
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
  const pinPim = (document.getElementById('secPinPim').value || '').trim();

  if (!kode || !/^\d{4,6}$/.test(pinGuru)) {
    alert('Kode Lembaga wajib diisi dan PIN Guru harus 4–6 digit angka.');
    return;
  }
  if (pinPim && !/^\d{4,6}$/.test(pinPim)) {
    alert('PIN Pimpinan harus 4–6 digit angka (atau kosongkan).');
    return;
  }

  state.kodeLembaga = kode;
  state.pin = pinGuru;
  state.lembagaPin = pinPim;
  await saveState(false);
  showToast('✅ Kode Lembaga & PIN berhasil diperbarui!', 'online');
}

async function simpanArsipSemester() {
  if (isPeerReadOnlyMode) return;
  const label = prompt('Masukkan nama arsip semester (contoh: Semester Ganjil 2026/2027):');
  if (!label || !label.trim()) return;

  if (!state.archives) state.archives = [];
  state.archives.unshift({
    id: 'arc_' + Date.now(),
    title: label.trim(),
    archivedAt: getTodayYMD(),
    surahs: JSON.parse(JSON.stringify(state.surahs || [])),
    history: JSON.parse(JSON.stringify(state.history || {}))
  });

  if (confirm('Arsip berhasil disimpan! Apakah Anda ingin mereset nilai tabel saat ini menjadi 0% untuk memulai semester baru?')) {
    currentDate = getTodayYMD();
    state.history = { [currentDate]: { marks: {}, attendance: {}, touched: true } };
  }

  perbaruiHeaderUI();
  renderTabel();
  await saveState(false);
  bukaSetelanCloudKeamanan();
  showToast('📦 Arsip semester berhasil disimpan!', 'online');
}

function lihatArsipSemester() {
  const arcs = state.archives || [];
  const html = arcs.length === 0
    ? '<p style="font-size:12px; color:var(--muted);">Belum ada arsip semester yang disimpan.</p>'
    : arcs.map(a => `
        <div class="card">
          <b style="font-size:13px; color:var(--green);">${escapeHTML(a.title)}</b>
          <div style="font-size:11px; color:var(--muted); margin-top:2px;">
            Diarsipkan: ${formatTanggalIndo(a.archivedAt)} &bull; ${(a.surahs || []).length} Surah Target
          </div>
        </div>
      `).join('');

  showModal('📂 Daftar Arsip Semester', html, { onBack: () => bukaSetelanCloudKeamanan() });
}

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
      title: 'Bab 1: Memulai Jurnal & Memahami 3 Pintu Masuk',
      body: `<p>Aplikasi menyediakan 3 jalur masuk sesuai peran di sekolah:</p>
      <ul>
        <li><b>Jurnal Guru:</b> Membuat kelas baru atau masuk memakai <i>Kode Jurnal &amp; PIN Guru</i> untuk mengelola nilai harian.</li>
        <li><b>Dasbor Pimpinan Lembaga:</b> Khusus Kepala Sekolah, Ketua Tahfidz, Sekretaris &amp; Bendahara memakai <i>Kode Lembaga &amp; PIN Pimpinan</i> untuk memantau seluruh kelas secara <i>Read-Only</i> serta mengunduh Backup Gabungan.</li>
        <li><b>Pantau Rekan Guru:</b> Melihat progres kelas rekan sejawat yang menyalakan saklar izin pantau secara sukarela.</li>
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
      body: `<p><b>Tekan &amp; tahan selama 0,5 detik</b> pada sel nilai murid atau kepala kolom ayat untuk membuka ayat Al-Qur'an Utsmani beserta terjemah Indonesia dan audio murottal Syekh Mishary Rashid Alafasy per ayat.</p>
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
      title: 'Bab 7: Profil Santri Edisi Emas, Avatar 3D & Kalender Riwayat',
      body: `<p>Ketuk <b>nama murid</b> di tabel untuk membuka kartu rapor santri, atau masuk ke <b>Setelan &rarr; Kelola Santri &amp; Pilih Avatar</b> untuk memasang foto maupun avatar 3D couple bawaan.</p>
      <p>Santri yang mencapai ketuntasan <b>100%</b> otomatis mendapatkan bingkai <b>Edisi Emas Mumtaz</b> beserta animasi konfeti perayaan.</p>`
    },
    {
      title: 'Bab 8: Mencetak Laporan JPG, PDF (A4/F4) & Piagam Mumtaz',
      body: `<p>Buka menu <b>Bagikan</b> untuk melihat pratinjau laporan lengkap dengan Kop Sekolah, QR Code validasi, serta tanda tangan Guru dan Kepala Sekolah.</p>
      <p>Sistem PDF otomatis memotong halaman tepat di garis antar-baris murid sehingga nama dan nilai murid tidak terpotong di pergantian halaman.</p>`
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
  const html = CHANGELOG_DATA.map(item => `
    <div class="card">
      <b style="font-size:14px; color:var(--green);">${escapeHTML(item.ver)}</b>
      <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">Dirilis: ${escapeHTML(item.date)}</div>
      <div style="font-size:12px; font-weight:800; margin-bottom:4px;">Fitur Baru:</div>
      <ul style="margin:0 0 8px 0; padding-left:18px; font-size:12px; line-height:1.5;">
        ${item.added.map(a => `<li>${escapeHTML(a)}</li>`).join('')}
      </ul>
      <div style="font-size:12px; font-weight:800; margin-bottom:4px;">Penyempurnaan:</div>
      <ul style="margin:0; padding-left:18px; font-size:12px; line-height:1.5;">
        ${item.simplified.map(s => `<li>${escapeHTML(s)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  showModal('✨ Riwayat Versi Aplikasi', html, { onBack: () => bukaPengaturan() });
}
