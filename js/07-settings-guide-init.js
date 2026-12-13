// ==========================================
// MENU SETELAN UTAMA & SUB-HALAMAN PENGATURAN
// ==========================================
function bukaPengaturan() {
  const readOnlyNotice = isPeerReadOnlyMode ? `
    <div class="card" style="background:#fef3c7; border-color:#f59e0b; color:#78350f;">
      <b>👁️ Anda Sedang Memantau Jurnal Rekan (${escapeHTML(state.guru)})</b>
      <p style="font-size:11px; margin:4px 0 8px 0;">Perubahan dinonaktifkan pada mode ini agar data rekan guru tetap aman.</p>
      <button type="button" class="btn danger" style="margin:0;" onclick="kembaliKeHalamanAwal()">🚪 Keluar dari Mode Pantau Rekan</button>
    </div>
  ` : '';

  showModal(`⚙️ Setelan & Administrasi (v${APP_VERSION})`, `
    ${readOnlyNotice}

    ${!isPeerReadOnlyMode ? `
    <button type="button" class="settings-list-item" onclick="bukaSetelanProfil()">
      <div class="settings-ico">🏫</div>
      <div class="settings-txt">
        <b>Profil Sekolah, Guru &amp; Hak Akses</b>
        <small>Kode Jurnal: ${escapeHTML(state.syncId || '-')} &bull; Saklar Pantau Rekan: ${state.allowPeerView ? 'ON 🟢' : 'OFF 🔒'}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanTandaTangan()">
      <div class="settings-ico">✍️</div>
      <div class="settings-txt">
        <b>Tanda Tangan Digital &amp; Foto TTD</b>
        <small>Gores langsung di layar atau unggah foto tanda tangan transparan</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanMurid()">
      <div class="settings-ico">👨‍🎓</div>
      <div class="settings-txt">
        <b>Kelola Daftar Murid (${(state.students || []).length} Murid)</b>
        <small>Tambah murid baru (satuan/massal), ubah nama atau hapus</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanSurah()">
      <div class="settings-ico">📖</div>
      <div class="settings-txt">
        <b>Target Surah &amp; Bank Ummi Juz 1–30</b>
        <small>${(state.surahs || []).length} Surah aktif di tabel penilaian</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaSetelanTarget()">
      <div class="settings-ico">🎯</div>
      <div class="settings-txt">
        <b>Target Khatam &amp; Jadwal Pertemuan</b>
        <small>${state.targetDate ? formatTanggalIndo(state.targetDate) : 'Belum diatur'}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>
    ` : ''}

    <button type="button" class="settings-list-item" onclick="bukaSetelanTampilan()">
      <div class="settings-ico">🎨</div>
      <div class="settings-txt">
        <b>Tema Warna, Warna Kustom &amp; Ukuran Tabel</b>
        <small>7 tema islami, pemilih warna bebas, objek 3D &amp; ukuran sel</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    ${!isPeerReadOnlyMode ? `
    <button type="button" class="settings-list-item" onclick="bukaSetelanBackup()">
      <div class="settings-ico">☁️</div>
      <div class="settings-txt">
        <b>Sinkronisasi Cloud &amp; Cadangan Data (.json)</b>
        <small>Sinkron terakhir: ${lastSyncTimeStr}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>
    ` : ''}

    <button type="button" class="settings-list-item" onclick="bukaBukuPanduan()">
      <div class="settings-ico">📘</div>
      <div class="settings-txt">
        <b>Buku Panduan Lengkap (9 Bab)</b>
        <small>Panduan lengkap penggunaan semua fitur Jurnal Hafalan Pro</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="settings-list-item" onclick="bukaChangelog()">
      <div class="settings-ico">🆕</div>
      <div class="settings-txt">
        <b>Catatan Rilis &amp; Pembaruan v${APP_VERSION}</b>
        <small>${APP_RELEASE_DATETIME}</small>
      </div>
      <span class="settings-arrow">›</span>
    </button>

    <button type="button" class="btn alt" style="margin-top:8px; margin-bottom:0;" onclick="kembaliKeHalamanAwal()">🚪 Ganti Kelas / Kembali ke Pintu Masuk</button>
  `);
}

// ==========================================
// 1. SETELAN PROFIL, KODE LEMBAGA & SAKLAR PANTAU REKAN
// ==========================================
function bukaSetelanProfil() {
  showModal('🏫 Profil Sekolah, Guru & Hak Akses', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <div style="font-size:11px; color:var(--th-surah-ink);">Kode Jurnal Kelas (Bagikan untuk login perangkat lain):</div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
        <b class="selectable-text" style="font-size:15px; color:var(--ink);">${escapeHTML(state.syncId)}</b>
        <button type="button" class="btn-small" onclick="salinTeksKeClipboard('${escapeHTML(state.syncId)}', '📋 Kode Jurnal disalin!')">Salin Kode</button>
      </div>
    </div>

    <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div>
        <b style="font-size:13px; color:var(--ink);">🤝 Izinkan Rekan Guru Memantau</b>
        <small style="display:block; font-size:11px; color:var(--muted); margin-top:2px;">
          Jika ON, rekan guru dapat melihat jurnal Anda (Read-Only). Pimpinan Lembaga tetap dapat memantau meskipun OFF.
        </small>
      </div>
      <label class="ios-switch">
        <input type="checkbox" id="chkAllowPeer" ${state.allowPeerView ? 'checked' : ''}>
        <span class="ios-slider"></span>
      </label>
    </div>

    <div style="display:flex; gap:8px; margin-bottom:10px;">
      <button type="button" class="btn-small alt" style="flex:1;" onclick="document.getElementById('inpSetLogo').click()">🖼️ Ganti Logo Sekolah</button>
      <input type="file" id="inpSetLogo" accept="image/*" class="hidden" onchange="prosesGambar(event, 'logo')">
      <button type="button" class="btn-small alt" style="flex:1;" onclick="document.getElementById('inpSetFoto').click()">📷 Ganti Foto Guru</button>
      <input type="file" id="inpSetFoto" accept="image/*" class="hidden" onchange="prosesGambar(event, 'photo')">
    </div>

    <div class="form-group"><label>Nama Guru Pembimbing</label><input type="text" id="setGuru" class="form-control" value="${escapeHTML(state.guru)}"></div>
    <div class="form-group"><label>Nama Sekolah / Lembaga</label><input type="text" id="setSekolah" class="form-control" value="${escapeHTML(state.sekolah)}"></div>
    <div class="form-group"><label>Alamat Sekolah (Untuk Kop Surat)</label><input type="text" id="setAlamat" class="form-control" value="${escapeHTML(state.alamat || '')}" placeholder="Contoh: Jl. Pendidikan No. 12, Jombang"></div>
    <div style="display:flex; gap:8px;">
      <div class="form-group" style="flex:1;"><label>Kode Lembaga</label><input type="text" id="setKodeLembaga" class="form-control" style="text-transform:uppercase;" value="${escapeHTML(state.kodeLembaga || '')}"></div>
      <div class="form-group" style="flex:1;"><label>Nama Kelas</label><input type="text" id="setKelas" class="form-control" value="${escapeHTML(state.kelas)}"></div>
    </div>
    <div style="display:flex; gap:8px;">
      <div class="form-group" style="flex:1;"><label>Kota/Kabupaten (TTD)</label><input type="text" id="setKota" class="form-control" value="${escapeHTML(state.kota || '')}" placeholder="Jombang"></div>
      <div class="form-group" style="flex:1;"><label>Nama Kepala Sekolah</label><input type="text" id="setKepsek" class="form-control" value="${escapeHTML(state.kepsek || '')}"></div>
    </div>
    <div style="display:flex; gap:8px;">
      <div class="form-group" style="flex:1;">
        <label>PIN Guru (4–6 Angka)</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="setPinGuru" class="form-control" value="${escapeHTML(state.pin || '')}">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('setPinGuru', this)">👁️</button>
        </div>
      </div>
      <div class="form-group" style="flex:1;">
        <label>PIN Pimpinan Lembaga</label>
        <div class="pin-input-wrap">
          <input type="password" inputmode="numeric" maxlength="6" id="setPinPimpinan" class="form-control" value="${escapeHTML(state.lembagaPin || '')}">
          <button type="button" class="btn-eye-pin" onclick="togglePinEye('setPinPimpinan', this)">👁️</button>
        </div>
      </div>
    </div>

    <button type="button" class="btn" onclick="simpanSetelanProfil()">💾 Simpan Perubahan Profil</button>
  `, { onBack: bukaPengaturan });
}

function simpanSetelanProfil() {
  const guru = (document.getElementById('setGuru').value || '').trim();
  const sekolah = (document.getElementById('setSekolah').value || '').trim();
  const alamat = (document.getElementById('setAlamat').value || '').trim();
  const kodeLembaga = (document.getElementById('setKodeLembaga').value || '').trim().toUpperCase();
  const kelas = (document.getElementById('setKelas').value || '').trim();
  const kota = (document.getElementById('setKota').value || '').trim();
  const kepsek = (document.getElementById('setKepsek').value || '').trim();
  const pin = (document.getElementById('setPinGuru').value || '').trim();
  const lembagaPin = (document.getElementById('setPinPimpinan').value || '').trim();
  const allowPeerView = !!document.getElementById('chkAllowPeer').checked;

  if (!guru || !sekolah || !kelas) { alert('Nama Guru, Sekolah, dan Kelas wajib diisi.'); return; }
  if (!/^\d{4,6}$/.test(pin)) { alert('PIN Guru wajib 4–6 angka.'); return; }
  if (lembagaPin && !/^\d{4,6}$/.test(lembagaPin)) { alert('PIN Pimpinan harus 4–6 angka.'); return; }

  state.guru = guru;
  state.sekolah = sekolah;
  state.alamat = alamat;
  state.kodeLembaga = kodeLembaga;
  state.kelas = kelas;
  state.kota = kota;
  state.kepsek = kepsek;
  state.pin = pin;
  state.lembagaPin = lembagaPin;
  state.allowPeerView = allowPeerView;

  perbaruiHeaderUI();
  saveState();
  bukaPengaturan();
  showToast('✅ Profil & pengaturan akses berhasil disimpan!', 'online');
}

// ==========================================
// 2. SETELAN TANDA TANGAN DIGITAL & UPLOAD TTD TRANSPARAN
// ==========================================
function bukaSetelanTandaTangan() {
  showModal('✍️ Tanda Tangan Digital Laporan', `
    <div class="card">
      <b style="font-size:13px; color:var(--green);">1. Tanda Tangan Guru Pembimbing</b>
      ${localMedia.ttdGuru ? `<div style="text-align:center; background:#f8fafc; padding:6px; border-radius:8px; margin:6px 0;"><img src="${localMedia.ttdGuru}" style="max-height:54px;"></div>` : ''}
      <canvas id="sigCanvasGuru" class="sig-pad-canvas" width="320" height="130"></canvas>
      <div style="display:flex; gap:6px; margin-top:7px;">
        <button type="button" class="btn-small alt" onclick="bersihkanCanvasTTD('sigCanvasGuru')">Bersihkan</button>
        <button type="button" class="btn-small" onclick="simpanCanvasTTD('sigCanvasGuru', 'ttdGuru')">💾 Simpan Goresan</button>
        <button type="button" class="btn-small edit" onclick="document.getElementById('inpUploadTtdGuru').click()">📷 Foto TTD</button>
        <input type="file" id="inpUploadTtdGuru" accept="image/*" class="hidden" onchange="prosesGambarTandaTangan(event, 'ttdGuru', bukaSetelanTandaTangan)">
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green);">2. Tanda Tangan Kepala Sekolah</b>
      ${localMedia.ttdKepsek ? `<div style="text-align:center; background:#f8fafc; padding:6px; border-radius:8px; margin:6px 0;"><img src="${localMedia.ttdKepsek}" style="max-height:54px;"></div>` : ''}
      <canvas id="sigCanvasKepsek" class="sig-pad-canvas" width="320" height="130"></canvas>
      <div style="display:flex; gap:6px; margin-top:7px;">
        <button type="button" class="btn-small alt" onclick="bersihkanCanvasTTD('sigCanvasKepsek')">Bersihkan</button>
        <button type="button" class="btn-small" onclick="simpanCanvasTTD('sigCanvasKepsek', 'ttdKepsek')">💾 Simpan Goresan</button>
        <button type="button" class="btn-small edit" onclick="document.getElementById('inpUploadTtdKepsek').click()">📷 Foto TTD</button>
        <input type="file" id="inpUploadTtdKepsek" accept="image/*" class="hidden" onchange="prosesGambarTandaTangan(event, 'ttdKepsek', bukaSetelanTandaTangan)">
      </div>
    </div>
  `, { onBack: bukaPengaturan });

  setTimeout(() => {
    pasangPadTandaTangan('sigCanvasGuru');
    pasangPadTandaTangan('sigCanvasKepsek');
  }, 40);
}

function pasangPadTandaTangan(canvasId) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let drawing = false;
  const getPos = (e) => {
    const rect = c.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (c.width / rect.width),
      y: (clientY - rect.top) * (c.height / rect.height)
    };
  };

  c.addEventListener('touchstart', (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); }, { passive: true });
  c.addEventListener('touchmove', (e) => { if (!drawing) return; if (e.cancelable) e.preventDefault(); const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); }, { passive: false });
  c.addEventListener('touchend', () => { drawing = false; });

  c.addEventListener('mousedown', (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
  c.addEventListener('mousemove', (e) => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
  c.addEventListener('mouseup', () => { drawing = false; });
}

function bersihkanCanvasTTD(canvasId) {
  const c = document.getElementById(canvasId);
  if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
}

async function simpanCanvasTTD(canvasId, mediaKey) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  await saveMedia(mediaKey, c.toDataURL('image/png'));
  bukaSetelanTandaTangan();
  showToast('✅ Tanda tangan digital disimpan!');
}

// ==========================================
// 3. SETELAN DAFTAR MURID
// ==========================================
function bukaSetelanMurid() {
  const listHTML = (state.students || []).map((st, idx) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:7px 0; border-bottom:1px solid var(--line);">
      <span style="font-size:13px; font-weight:700; flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${idx + 1}. ${escapeHTML(st.name)}</span>
      <div style="display:flex; gap:4px;">
        <button type="button" class="btn-small edit" onclick="ubahNamaMuridPrompt(${st.id})">✏️</button>
        <button type="button" class="btn-small danger" onclick="hapusMurid(${st.id})">🗑️</button>
      </div>
    </div>
  `).join('');

  showModal('👨‍🎓 Kelola Daftar Murid', `
    <div class="card">
      <label style="display:block; font-size:12px; font-weight:800; color:var(--green); margin-bottom:5px;">Tambah Murid Baru (Bisa copy-paste banyak nama per baris):</label>
      <textarea id="inpTambahMuridMassal" class="form-control" style="min-height:80px;" placeholder="Nama Murid 1&#10;Nama Murid 2"></textarea>
      <button type="button" class="btn" style="margin-top:8px; margin-bottom:0;" onclick="tambahMuridMassal()">➕ Tambahkan ke Daftar</button>
    </div>
    <div class="card">${listHTML || '<p style="font-size:12px;">Belum ada murid.</p>'}</div>
  `, { onBack: bukaPengaturan });
}

function tambahMuridMassal() {
  const raw = (document.getElementById('inpTambahMuridMassal')?.value || '').trim();
  if (!raw) return;
  const names = raw.split('\n').map(n => n.trim()).filter(Boolean);
  names.forEach((name, idx) => {
    state.students.push({ id: Date.now() + idx, name, nickname: '', notes: '' });
  });
  renderTabel();
  saveState();
  bukaSetelanMurid();
  showToast(`✅ ${names.length} murid berhasil ditambahkan!`);
}

function ubahNamaMuridPrompt(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;
  const baru = prompt('Ubah nama lengkap murid:', st.name);
  if (baru && baru.trim()) {
    st.name = baru.trim();
    renderTabel();
    saveState();
    bukaSetelanMurid();
  }
}

function hapusMurid(stId) {
  if (!confirm('Hapus murid ini beserta data nilainya?')) return;
  state.students = (state.students || []).filter(s => s.id !== stId);
  renderTabel();
  saveState();
  bukaSetelanMurid();
}

// ==========================================
// 4. SETELAN TARGET SURAH & BANK PRESET UMMI JUZ 1–30
// ==========================================
let selectedBankJuz = 30;

function bukaSetelanSurah() {
  const activeHTML = (state.surahs || []).map((s, idx) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:7px 0; border-bottom:1px solid var(--line);">
      <div style="min-width:0; flex:1;">
        <b style="font-size:13px;">${idx + 1}. ${escapeHTML(s.name)}</b>
        <div style="font-size:11px; color:var(--muted);">Kolom: ${(s.ranges || []).join(', ')}</div>
      </div>
      <div style="display:flex; gap:4px;">
        ${idx > 0 ? `<button type="button" class="btn-small alt" onclick="geserSurah(${idx}, -1)">↑</button>` : ''}
        ${idx < state.surahs.length - 1 ? `<button type="button" class="btn-small alt" onclick="geserSurah(${idx}, 1)">↓</button>` : ''}
        <button type="button" class="btn-small danger" onclick="hapusSurahTarget('${s.id}')">🗑️</button>
      </div>
    </div>
  `).join('');

  const juzPills = Array.from({ length: 30 }, (_, i) => 30 - i).map(j => `
    <button type="button" class="juz-pill ${j === selectedBankJuz ? 'active' : ''}" onclick="selectedBankJuz=${j}; bukaSetelanSurah();">Juz ${j}</button>
  `).join('');

  const bankList = (UMMI_JUZ_DATA[selectedBankJuz] || []).map((item, idx) => `
    <label class="preset-chk">
      <input type="checkbox" class="chk-ummi-surah" value="${idx}" checked>
      <div><b>${escapeHTML(item.name)}</b><br><small style="color:var(--muted);">${item.ranges.join(', ')}</small></div>
    </label>
  `).join('');

  showModal('📖 Kelola Target Surah & Bank Ummi', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">📚 Tambah dari Bank Metode Ummi (Juz 1–30):</b>
      <div class="juz-scroll-tabs">${juzPills}</div>
      <div class="preset-grid">${bankList}</div>
      <button type="button" class="btn" style="margin-top:8px; margin-bottom:0;" onclick="tambahkanSurahDariBankUmmi()">➕ Masukkan Surah Tercentang</button>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">✍️ Tambah Surah Kustom Manual:</b>
      <div style="display:flex; gap:6px; margin-bottom:7px;">
        <input type="text" id="inCustomSurahName" class="form-control" style="flex:1;" placeholder="Nama Surah (misal: Al-Kahfi)">
        <input type="text" id="inCustomSurahRanges" class="form-control" style="flex:1.2;" placeholder="Ayat: 1-10, 11-20">
      </div>
      <button type="button" class="btn alt" style="margin:0;" onclick="tambahSurahKustom()">➕ Tambah Surah Kustom</button>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">📋 Daftar Surah Aktif di Tabel (${(state.surahs || []).length}):</b>
      ${activeHTML || '<p style="font-size:12px;">Belum ada surah aktif.</p>'}
    </div>
  `, { onBack: bukaPengaturan });
}

function tambahkanSurahDariBankUmmi() {
  const list = UMMI_JUZ_DATA[selectedBankJuz] || [];
  const checked = Array.from(document.querySelectorAll('.chk-ummi-surah:checked')).map(el => Number(el.value));
  if (checked.length === 0) { alert('Pilih minimal 1 surah.'); return; }

  checked.forEach((idx, i) => {
    const item = list[idx];
    if (item) {
      state.surahs.push({
        id: 's_' + Date.now().toString(36) + '_' + i + '_' + idx,
        name: item.name,
        ranges: [...item.ranges]
      });
    }
  });
  renderTabel();
  saveState();
  bukaSetelanSurah();
  showToast(`✅ ${checked.length} surah Juz ${selectedBankJuz} ditambahkan!`);
}

function tambahSurahKustom() {
  const name = (document.getElementById('inCustomSurahName')?.value || '').trim();
  const rngRaw = (document.getElementById('inCustomSurahRanges')?.value || '').trim();
  if (!name || !rngRaw) { alert('Isi nama surah dan pembagian ayatnya (pisahkan dengan koma).'); return; }
  const ranges = rngRaw.split(',').map(r => r.trim()).filter(Boolean);
  state.surahs.push({ id: 's_' + Date.now().toString(36), name, ranges });
  renderTabel();
  saveState();
  bukaSetelanSurah();
  showToast(`✅ Surah ${name} ditambahkan!`);
}

function geserSurah(idx, delta) {
  const target = idx + delta;
  if (target < 0 || target >= state.surahs.length) return;
  const temp = state.surahs[idx];
  state.surahs[idx] = state.surahs[target];
  state.surahs[target] = temp;
  renderTabel();
  saveState();
  bukaSetelanSurah();
}

function hapusSurahTarget(surahId) {
  if (!confirm('Hapus surah ini dari tabel penilaian?')) return;
  state.surahs = (state.surahs || []).filter(s => s.id !== surahId);
  renderTabel();
  saveState();
  bukaSetelanSurah();
}

// ==========================================
// 5. SETELAN TEMA WARNA, WARNA KUSTOM BEBAS & UKURAN TABEL
// ==========================================
function bukaSetelanTampilan() {
  const themes = [
    { id: 'daylight', name: 'Biru Langit Cerah' },
    { id: 'toska', name: 'Toska Madinah' },
    { id: 'zamrud', name: 'Zamrud Klasik' },
    { id: 'safir', name: 'Biru Safir' },
    { id: 'pesantren', name: 'Krem Pesantren' },
    { id: 'rose', name: 'Merah Marun' },
    { id: 'malam', name: 'Mode Malam Gelap' },
    { id: 'custom', name: '🎨 Warna Kustom Bebas' }
  ];

  const themeBtns = themes.map(t => `
    <button type="button" class="btn-small ${state.uiTheme === t.id ? '' : 'alt'}" style="text-align:left;" onclick="pilihTemaUI('${t.id}')">
      ${state.uiTheme === t.id ? '✓ ' : ''}${t.name}
    </button>
  `).join('');

  showModal('🎨 Tema Warna & Tampilan Tabel', `
    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:8px;">Pilih Tema Warna Aplikasi:</b>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">${themeBtns}</div>

      <div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--line); display:flex; gap:10px; align-items:center;">
        <div style="flex:1;">
          <label style="font-size:11px; font-weight:700; display:block;">Warna Utama Kustom:</label>
          <input type="color" value="${state.customPrimary || '#0284c7'}" style="width:100%; height:36px; border:none; background:none;" onchange="ubahWarnaKustom('primary', this.value)">
        </div>
        <div style="flex:1;">
          <label style="font-size:11px; font-weight:700; display:block;">Warna Aksen Kustom:</label>
          <input type="color" value="${state.customAccent || '#f59e0b'}" style="width:100%; height:36px; border:none; background:none;" onchange="ubahWarnaKustom('accent', this.value)">
        </div>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:6px;">Objek Animasi 3D Header:</b>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
        <button type="button" class="btn-small ${(state.bgHeader || 3) == 3 ? '' : 'alt'}" onclick="ubahObjek3D(3)">📖 Mushaf &amp; Rehal</button>
        <button type="button" class="btn-small ${(state.bgHeader || 3) == 1 ? '' : 'alt'}" onclick="ubahObjek3D(1)">✴️ Bintang Rub el Hizb</button>
        <button type="button" class="btn-small ${(state.bgHeader || 3) == 2 ? '' : 'alt'}" onclick="ubahObjek3D(2)">🏮 Lentera Ramadhan</button>
        <button type="button" class="btn-small ${(state.bgHeader || 3) == 4 ? '' : 'alt'}" onclick="ubahObjek3D(4)">🕌 Kubah Masjid</button>
      </div>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Ukuran Huruf Tabel (${state.tblFontSize || 13}px)</label>
        <input type="range" min="11" max="17" value="${state.tblFontSize || 13}" style="width:100%;" oninput="ubahUkuranTabel('font', this.value)">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Lebar Kolom Ayat (${state.cellWidth || 44}px)</label>
        <input type="range" min="36" max="68" value="${state.cellWidth || 44}" style="width:100%;" oninput="ubahUkuranTabel('width', this.value)">
      </div>
    </div>
  `, { onBack: bukaPengaturan });
}

function pilihTemaUI(themeId) {
  state.uiTheme = themeId;
  terapkanTemaDanUkuran();
  if (!isPeerReadOnlyMode) saveState();
  bukaSetelanTampilan();
}

function ubahWarnaKustom(which, hex) {
  state.uiTheme = 'custom';
  if (which === 'primary') state.customPrimary = hex;
  else state.customAccent = hex;
  terapkanTemaDanUkuran();
  if (!isPeerReadOnlyMode) saveState();
}

function ubahObjek3D(mode) {
  state.bgHeader = mode;
  initThreeBg(mode);
  if (!isPeerReadOnlyMode) saveState();
  bukaSetelanTampilan();
}

function ubahUkuranTabel(type, val) {
  if (type === 'font') state.tblFontSize = Number(val);
  else state.cellWidth = Number(val);
  terapkanTemaDanUkuran();
  if (!isPeerReadOnlyMode) saveState();
}

// ==========================================
// 6. SETELAN TARGET KHATAM & JADWAL
// ==========================================
function bukaSetelanTarget() {
  showModal('🎯 Target Khatam & Jadwal Pertemuan', `
    <div class="card">
      <div class="form-group">
        <label>Tanggal Target Khatam / Ujian Munaqasyah</label>
        <input type="date" id="setTargetDate" class="form-control" value="${escapeHTML(state.targetDate || '')}">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Jumlah Pertemuan Setoran per Pekan</label>
        <select id="setMeetingsPerWeek" class="form-control">
          ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${(Number(state.meetingsPerWeek) || 3) === n ? 'selected' : ''}>${n} kali per pekan</option>`).join('')}
        </select>
      </div>
    </div>
    <button type="button" class="btn" onclick="simpanSetelanTarget()">💾 Simpan Target Khatam</button>
  `, { onBack: bukaPengaturan });
}

function simpanSetelanTarget() {
  state.targetDate = document.getElementById('setTargetDate')?.value || '';
  state.meetingsPerWeek = Number(document.getElementById('setMeetingsPerWeek')?.value || 3);
  saveState();
  bukaPengaturan();
  showToast('✅ Target khatam diperbarui!');
}

// ==========================================
// 7. SINKRONISASI CLOUD & CADANGAN DATA (.JSON)
// ==========================================
function bukaSetelanBackup() {
  showModal('☁️ Sinkronisasi Cloud & Cadangan Data', `
    <div class="card">
      <b style="font-size:13px; color:var(--green);">Sinkronisasi Server Cloud</b>
      <p style="font-size:11px; color:var(--muted); margin:4px 0 10px 0;">
        Kode Jurnal: <b>${escapeHTML(state.syncId)}</b> &bull; Terakhir sinkron: <b>${lastSyncTimeStr}</b>
      </p>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn" style="margin:0;" onclick="kirimKeOnlineOtomatis(); showToast('☁️ Mengirim data ke server...');">⬆️ Kirim ke Cloud</button>
        <button type="button" class="btn alt" style="margin:0;" onclick="cekUpdateDariServer(false)">⬇️ Tarik dari Cloud</button>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green);">Cadangan File Lokal (.json)</b>
      <p style="font-size:11px; color:var(--muted); margin:4px 0 10px 0;">
        Simpan seluruh data nilai, daftar murid, dan riwayat harian ke memori HP agar aman permanen.
      </p>
      <button type="button" class="btn success" onclick="eksporBackupJSON()">📤 Unduh File Cadangan (.json)</button>
      <button type="button" class="btn alt" style="margin-bottom:0;" onclick="document.getElementById('inpImportJSONSet').click()">📥 Pulihkan dari File Cadangan (.json)</button>
      <input type="file" id="inpImportJSONSet" accept=".json" class="hidden" onchange="prosesImportJSON(event)">
    </div>
  `, { onBack: bukaPengaturan });
}

function eksporBackupJSON() {
  const backupObj = {
    type: 'BACKUP_JURNAL_HAFALAN',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    state,
    media: localMedia
  };
  const cleanKelas = (state.kelas || 'Kelas').replace(/[^a-zA-Z0-9]/g, '_');
  const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
  unduhManualBlob(blob, `Backup_Jurnal_${cleanKelas}_${getTodayYMD()}.json`, '✅ File cadangan .json berhasil diunduh!');
}

function prosesImportJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async function(ev) {
    try {
      const data = JSON.parse(ev.target.result);
      let importedState = null;
      let importedMedia = null;

      if (data.type === 'BACKUP_GABUNGAN_LEMBAGA' && Array.isArray(data.classes) && data.classes.length > 0) {
        const names = data.classes.map((c, i) => `${i + 1}. ${c.kelas} (${c.guru})`).join('\n');
        const pick = prompt(`File ini berisi ${data.classes.length} kelas gabungan:\n${names}\n\nMasukkan nomor urut kelas yang ingin dipulihkan:`, '1');
        const idx = (parseInt(pick, 10) || 1) - 1;
        importedState = data.classes[idx] || data.classes[0];
      } else if (data.state) {
        importedState = data.state;
        importedMedia = data.media || null;
      } else if (data.setupDone && data.students) {
        importedState = data;
      }

      if (!importedState || !importedState.students) {
        alert('Format file cadangan tidak dikenali.');
        return;
      }

      isPeerReadOnlyMode = false;
      isPimpinanMode = false;
      state = { ...state, ...importedState, setupDone: true };
      await JurnalDB.set('app_state_v21', state);

      if (importedMedia) {
        localMedia = { ...localMedia, ...importedMedia };
        await JurnalDB.set('app_media_v21', localMedia);
      }

      currentDate = getTodayYMD();
      terapkanTemaDanUkuran();
      tutupModal();
      masukKeAplikasi();
      showToast('✅ Data jurnal berhasil dipulihkan dari cadangan!', 'online');
    } catch (err) {
      alert('Gagal membaca file JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ==========================================
// 8. BUKU PANDUAN LENGKAP (9 BAB) & CATATAN RILIS
// ==========================================
function bukaBukuPanduan() {
  const fs = state.guideFontSize || 14;
  showModal('📘 Buku Panduan Lengkap (9 Bab)', `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <span style="font-size:12px; color:var(--muted);">Ukuran Huruf Panduan:</span>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn-small alt" onclick="state.guideFontSize=Math.max(12,(state.guideFontSize||14)-2); bukaBukuPanduan();">A-</button>
        <button type="button" class="btn-small alt" onclick="state.guideFontSize=Math.min(20,(state.guideFontSize||14)+2); bukaBukuPanduan();">A+</button>
      </div>
    </div>

    <div style="font-size:${fs}px;">
      <div class="guide-chapter">
        <h4>Bab 1: Pintu Masuk Tiga Jalur &amp; Keamanan PIN</h4>
        <ul>
          <li><b>Jalur Guru Pembimbing:</b> Masuk memakai <i>Kode Jurnal</i> dan <i>PIN Guru</i> untuk mencatat nilai, mengelola murid, dan mencetak rapor.</li>
          <li><b>Dasbor Pimpinan Lembaga:</b> Khusus Kepala Sekolah, Ketua Tahfidz, Sekretaris, dan Bendahara. Memakai <i>Kode Lembaga</i> dan <i>PIN Pimpinan</i> untuk memantau seluruh kelas secara <i>Read-Only</i> mutlak serta mengunduh Backup Gabungan.</li>
          <li><b>Jalur Pantau Rekan Guru:</b> Rekan sejawat dapat melihat jurnal guru lain yang menyalakan saklar izin pantau (<i>Read-Only</i> tanpa PIN).</li>
        </ul>
      </div>

      <div class="guide-chapter">
        <h4>Bab 2: Penilaian Cepat di Tabel Utama</h4>
        <p>Ketuk sel pada perpotongan nama murid dan kolom ayat untuk mengubah status nilai secara berurutan:</p>
        <ul>
          <li><b>✓ (Hijau):</b> Lancar / Mumtaz (dihitung tuntas).</li>
          <li><b>B (Biru):</b> Baik / Cukup lancar (dihitung tuntas).</li>
          <li><b>-b (Merah):</b> Belum lancar / Perlu mengulang.</li>
          <li><b>✕ (Abu-abu):</b> Tidak menyetor / Absen.</li>
        </ul>
      </div>

      <div class="guide-chapter">
        <h4>Bab 3: Mode Simak Satu per Satu &amp; Roda Uji Acak</h4>
        <p>Ketuk menu <b>🎙️ Simak</b> di navigasi bawah untuk menyimak hafalan per murid dengan tombol besar, pilihan surah, dan pencatatan presensi (Hadir, Sakit, Izin, Alpa). Gunakan tombol <b>🎲 Uji Acak</b> di atas tabel untuk mengundi giliran maju secara adil.</p>
      </div>

      <div class="guide-chapter">
        <h4>Bab 4: Mushaf Al-Qur'an Utsmani, Tajwid &amp; Uji Tutup Kata</h4>
        <p>Ketuk angka rentang ayat pada kepala tabel (misal <b>1-5</b>) atau tombol <b>📖 Buka Mushaf</b> di Mode Simak untuk menampilkan ayat Utsmani lengkap dengan pewarnaan hukum tajwid, audio murottal per ayat, dan tombol <b>🙈 Uji Tutup Kata</b> untuk menguji kelancaran hafalan murid.</p>
      </div>

      <div class="guide-chapter">
        <h4>Bab 5: Kalender Riwayat Harian &amp; Tombol Urungkan</h4>
        <p>Ketuk tombol tanggal di pojok kanan atas untuk melihat kalender pertemuan atau meninjau catatan tanggal sebelumnya. Jika salah menekan sel nilai, tekan tombol mengambang <b>↩️ Urungkan</b> di kanan bawah.</p>
      </div>

      <div class="guide-chapter">
        <h4>Bab 6: Profil Murid Edisi Emas/Perak &amp; Rapor WhatsApp</h4>
        <p>Ketuk nama murid pada tabel untuk membuka profil lengkap, mengunggah &amp; memotong foto profil lingkaran, melihat grafik perkembangan, menulis catatan pembimbing, serta menyalin rapor siap kirim ke WhatsApp orang tua.</p>
      </div>

      <div class="guide-chapter">
        <h4>Bab 7: Cetak Laporan Resmi JPG &amp; PDF (A4/F4) dengan Pratinjau</h4>
        <p>Buka menu <b>📤 Bagikan</b> untuk membuat laporan resmi berkop sekolah, tanda tangan digital transparan, dan QR validasi. Anda dapat memeriksa tampilan terlebih dahulu pada <b>Layar Pratinjau (Zoom)</b>. Pemotongan halaman PDF otomatis pas di garis antar-baris murid.</p>
      </div>

      <div class="guide-chapter">
        <h4>Bab 8: Bank Preset Metode Ummi (Juz 1–30)</h4>
        <p>Buka <b>⚙️ Setelan → Target Surah &amp; Bank Ummi</b> untuk menambahkan pembagian ayat standar Metode Ummi dari Juz 1 hingga Juz 30 hanya dalam sekali sentuh.</p>
      </div>

      <div class="guide-chapter">
        <h4>Bab 9: Mode Layar Penuh &amp; Cadangan Data Permanen</h4>
        <p>Ketuk ikon <b>⛶</b> di kanan atas untuk memperluas area tabel. Untuk keluar dari layar penuh, ketuk atau geser tombol melayang <b>✕</b>. Lakukan unduh cadangan <b>.json</b> secara berkala di menu Setelan.</p>
      </div>
    </div>
  `, { onBack: bukaPengaturan });
}

function bukaChangelog() {
  const itemsHTML = CHANGELOG_DATA.map(ch => `
    <div class="card">
      <b style="font-size:14px; color:var(--green);">${escapeHTML(ch.ver)}</b>
      <div style="font-size:11px; color:var(--muted); margin-bottom:8px;">Rilis: ${escapeHTML(ch.date)}</div>
      <b style="font-size:12px;">✨ Fitur Baru:</b>
      <ul style="font-size:12px; padding-left:18px; margin:4px 0 8px 0;">
        ${ch.added.map(a => `<li style="margin-bottom:3px;">${escapeHTML(a)}</li>`).join('')}
      </ul>
      <b style="font-size:12px;">⚡ Penyempurnaan:</b>
      <ul style="font-size:12px; padding-left:18px; margin:4px 0 0 0;">
        ${ch.simplified.map(s => `<li style="margin-bottom:3px;">${escapeHTML(s)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  showModal(`🆕 Catatan Rilis v${APP_VERSION}`, itemsHTML, { onBack: bukaPengaturan });
}

// ==========================================
// 9. KONTROL MODAL UMUM, LOADING & NAVIGASI BACK ANDROID
// ==========================================
function showModal(title, bodyHTML, opts = {}) {
  const overlay = document.getElementById('modalOverlay');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  const backBtn = document.getElementById('btnModalBack');

  if (titleEl) titleEl.textContent = title;
  if (bodyEl) {
    bodyEl.innerHTML = bodyHTML;
    bodyEl.scrollTop = 0;
  }

  if (backBtn) {
    if (typeof opts.onBack === 'function') {
      backBtn.classList.remove('hidden');
      backBtn.onclick = opts.onBack;
    } else {
      backBtn.classList.add('hidden');
      backBtn.onclick = null;
    }
  }

  overlay.classList.remove('center-modal');
  if (opts.center) overlay.classList.add('center-modal');
  overlay.classList.add('show');
}

function tutupModal() {
  const overlay = document.getElementById('modalOverlay');
  const box = document.getElementById('modalBox');
  if (overlay) overlay.classList.remove('show');
  if (box) box.classList.remove('mushaf-open');
}

function showLoading(msg = 'Memproses...') {
  const el = document.getElementById('loadingScreen');
  const txt = document.getElementById('loadingText');
  if (txt) txt.textContent = msg;
  if (el) el.style.display = 'flex';
}

function hideLoading() {
  const el = document.getElementById('loadingScreen');
  if (el) el.style.display = 'none';
}

// Jalankan aplikasi saat dokumen selesai dimuat
window.addEventListener('DOMContentLoaded', () => {
  initAppStorage();
});
