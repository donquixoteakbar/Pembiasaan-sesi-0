// ==========================================
// V2.6 ADD-ON — MODUL PELUAS YANG DIMUAT PALING AKHIR
// ==========================================
// Modul ini menambahkan fitur v2.6 TANPA mengubah file inti:
//   1. 🚀 Setoran Ekstra (luar target semester) di profil murid & tabel & Peta Juz
//   2. 📥 Unduh awal ayat target semester ke IndexedDB (buka ayat tanpa loading)
//   3. ⭐ Perayaan saat 1 surah tuntas utuh (bintang emas + konfeti + getar)
//   4. 📘 Buku panduan baru (17 bab) dari js/panduan-data.js + daftar isi klik
//
// Cara kerja: beberapa fungsi inti dideklarasikan ulang di sini (versi terbaru
// menang karena dimuat paling akhir), sisanya dibungkus (wrapper) agar perilaku
// lama tetap utuh. Jika kelak fungsi-fungsi ini sudah terintegrasi langsung ke
// file sumbernya, bagian override di bawah bisa diringkas.
//
// Urutan muat di index.html: SETELAH app.js, SEBELUM nav-guard.js.
// ==========================================

// ==========================================
// A. PERAYAAN "SURAH SELESAI" & PENGHITUNG BLOK PER SURAH (PERMINTAAN 3)
// ==========================================
function hitungSurahSelesai(stId, marks, surahId) {
  const s = (state.surahs || []).find(x => x.id === surahId);
  if (!s) return { done: 0, total: 0 };
  const rList = s.ranges || [];
  let done = 0;
  rList.forEach((_, rIdx) => {
    const v = marks[`${stId}_${surahId}_${rIdx}`];
    if (v === 'good' || v === 'mid') done++;
  });
  return { done, total: rList.length };
}

function rayakanSurahSelesai(namaSurah, namaMurid) {
  if (J305.light()) return;
  if (typeof triggerConfetti === 'function') triggerConfetti();
  if (navigator.vibrate) navigator.vibrate([60, 40, 60]);

  const overlay = document.createElement('div');
  overlay.className = 'surah-celebrate';
  overlay.innerHTML = `
    <div class="sc-ring"></div>
    <div class="sc-core">
      <div class="sc-star">⭐</div>
      <div class="sc-title">Surah Selesai!</div>
      <div class="sc-name">${escapeHTML(namaSurah)}</div>
      ${namaMurid ? `<div class="sc-sub">${escapeHTML(namaMurid)} • MasyaAllah 🎉</div>` : ''}
    </div>
  `;
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 2400);
}

// ==========================================
// B. UNDUH AWAL AYAT TARGET SEMESTER (PERMINTAAN 5)
// ==========================================
let prefetchAyatSedangJalan = false;

async function ambilSurahUtsmaniDariNet(surahNum) {
  const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,id.indonesian`);
  if (!res.ok) throw new Error('Gagal mengambil data ayat');
  const json = await res.json();
  const arabAyahs = json.data[0].ayahs || [];
  const indoAyahs = json.data[1].ayahs || [];

  return arabAyahs.map((a, idx) => ({
    num: a.numberInSurah,
    globalNum: a.number,
    arab: a.text,
    indo: indoAyahs[idx] ? indoAyahs[idx].text : ''
  }));
}

async function prefetchAyatTargetTerjadwal() {
  if (prefetchAyatSedangJalan || J305.value('data') || navigator.connection?.saveData) return;
  if (!navigator.onLine) return;
  if (typeof JurnalMushafCache === 'undefined' || typeof state === 'undefined') return;

  const nums = [...new Set((state.surahs || [])
    .map(s => cariNomorSurah(s.name))
    .filter(n => n && n >= 1 && n <= 114))];
  if (nums.length === 0) return;

  const store = await JurnalMushafCache._load();
  const belumAda = nums.filter(n => !store[String(n)]);
  if (belumAda.length === 0) return; // semua surah target sudah tersimpan -> senyap

  prefetchAyatSedangJalan = true;
  const chip = buatChipProgresPrefetch(belumAda.length);
  let sukses = 0;

  for (const n of belumAda) {
    try {
      const data = await ambilSurahUtsmaniDariNet(n);
      await JurnalMushafCache.setSurah(n, data);
      sukses++;
      perbaruiChipProgresPrefetch(chip, sukses, belumAda.length, SURAH_META.find(m => m.n === n)?.name || '');
    } catch (e) {
      if (!navigator.onLine) break; // internet putus -> lanjut otomatis kapan pun nanti
    }
  }

  hapusChipProgresPrefetch(chip, sukses > 0);
  prefetchAyatSedangJalan = false;
}

function buatChipProgresPrefetch(total) {
  const lama = document.getElementById('chipPrefetchAyat');
  if (lama) lama.remove();
  const chip = document.createElement('div');
  chip.id = 'chipPrefetchAyat';
  chip.innerHTML = `
    <div class="pf-chip-ico">📥</div>
    <div class="pf-chip-txt">
      <b>Mengunduh ayat target semester...</b>
      <span>0/${total} surah • selesai otomatis, tidak perlu ditunggu</span>
    </div>
  `;
  document.body.appendChild(chip);
  return chip;
}

function perbaruiChipProgresPrefetch(chip, done, total, nama) {
  if (!chip) return;
  const t = chip.querySelector('.pf-chip-txt');
  if (t) t.innerHTML = `<b>Mengunduh ayat target semester...</b><span>${done}/${total} surah ${nama ? '• ' + escapeHTML(nama) : ''}</span>`;
}

function hapusChipProgresPrefetch(chip, selesai) {
  if (!chip) return;
  const t = chip.querySelector('.pf-chip-txt');
  if (t && selesai) {
    t.innerHTML = `<b>✅ Ayat target tersimpan di HP</b><span>Membuka ayat kini tanpa loading, bahkan offline</span>`;
    chip.classList.add('pf-done');
    setTimeout(() => chip.remove(), 3400);
  } else {
    chip.remove();
  }
}

// ==========================================
// C. SETORAN EKSTRA — LUAR TARGET SEMESTER (PERMINTAAN 2)
// ==========================================
function hitungJumlahEkstra(st) {
  if (!st || !Array.isArray(st.extraSetoran) || !st.extraSetoran.length) return 0;
  if (typeof window.hitungSurahEkstraBelumMasuk === 'function') {
    return window.hitungSurahEkstraBelumMasuk(st);
  }
  const unik = new Set();
  st.extraSetoran.forEach(ex => {
    if (!ex) return;
    const key = ex.surahNum
      ? ('n:' + Number(ex.surahNum))
      : ('s:' + String(ex.surahName || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (key && key !== 's:') unik.add(key);
  });
  return unik.size;
}

const EKSTRA_LABEL = { good: '✓ Lancar', mid: 'B Baik', bad: '-b Belum lancar' };

function ambilEkstraMurid(st) {
  return (st && Array.isArray(st.extraSetoran)) ? st.extraSetoran : [];
}

function cariJuzSurahName(namaSurah) {
  const normTarget = (typeof window.normSurahNameSafe === 'function')
    ? window.normSurahNameSafe(namaSurah)
    : String(namaSurah || '').trim().toLowerCase().replace(/^(qs\.?|surah|surat)\s+/i, '').replace(/[^a-z0-9]/g, '');
  if (!normTarget) return null;
  for (const juzStr of Object.keys(UMMI_JUZ_DATA)) {
    if ((UMMI_JUZ_DATA[juzStr] || []).some(item => {
      const n = (typeof window.normSurahNameSafe === 'function')
        ? window.normSurahNameSafe(item.name)
        : String(item.name || '').trim().toLowerCase().replace(/^(qs\.?|surah|surat)\s+/i, '').replace(/[^a-z0-9]/g, '');
      return n === normTarget;
    })) return Number(juzStr);
  }
  return null;
}

function renderKartuSetoranEkstra(st, dis = false) {
  const list = ambilEkstraMurid(st);

  const listHTML = list.map((ex, idx) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border:1px dashed #f59e0b; border-radius:9px; margin-bottom:6px; background:#fffbeb;">
      <div style="min-width:0; font-size:11.5px;">
        <b>🚀 ${escapeHTML(ex.surahName)} ${escapeHTML(ex.rangeStr)}</b>
        <div style="color:#92400e; font-size:10.5px;">${EKSTRA_LABEL[ex.status] || ''} • ${escapeHTML(ex.tgl)}${ex.catatan ? ' • ' + escapeHTML(ex.catatan) : ''}</div>
      </div>
      ${!dis ? `<button type="button" class="btn-small danger" style="padding:3px 8px; flex-shrink:0;" onclick="hapusSetoranEkstra(${st.id}, ${idx})">✕</button>` : ''}
    </div>
  `).join('');

  const jmlUnik = hitungJumlahEkstra(st);
  return `
    <div class="card" style="border-color:#f59e0b;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; flex-wrap:wrap;">
        <b style="font-size:12px; color:#b45309;">🚀 Setoran Ekstra (Luar Target Semester)</b>
        ${list.length > 0 ? `<span class="chip-ekstra">${jmlUnik > 0 ? `${jmlUnik} surah ekstra` : 'Tersinkron'} • ${list.length} catatan</span>` : ''}
      </div>
      <p style="font-size:10.5px; color:var(--muted); margin:0 0 8px 0;">
        Tempat mencatat hafalan murid yang <b>melebihi target semester</b> (misal: berlatih di rumah bersama orang tua). Tidak mengubah persen target kelas.
      </p>
      ${listHTML || '<div style="font-size:11px; color:var(--muted); margin-bottom:8px;">Belum ada setoran ekstra.</div>'}
      ${!dis ? `<button type="button" class="btn gold" style="margin-bottom:0;" onclick="bukaFormSetoranEkstra(${st.id})">➕ Catat Setoran Ekstra</button>` : ''}
    </div>
  `;
}

function bukaFormSetoranEkstra(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st || isPeerReadOnlyMode) return;

  const opsiSurah = SURAH_META.map(m => `<option value="${m.n}">${m.n}. ${escapeHTML(m.name)}</option>`).join('');
  const opsiNilai = `
    <option value="good">✓ Lancar (tuntas)</option>
    <option value="mid">B Baik (tuntas)</option>
    <option value="bad">-b Belum lancar</option>
  `;

  showModal('🚀 Catat Setoran Ekstra', `
    <div class="card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;">
      <b style="font-size:12.5px; color:#b45309;">${escapeHTML(st.name)}</b>
      <p style="font-size:10.5px; color:#92400e; margin:4px 0 0 0;">Untuk hafalan <b>di luar daftar target kelas</b>. Contoh: murid sudah selesai target semester ini, lalu di rumah lanjut menghafal surah lain bersama orang tua.</p>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Surah yang disetor</label>
        <select id="inEkstraSurah" class="form-control">${opsiSurah}</select>
      </div>
      <div class="form-group">
        <label>Blok ayat (contoh: 1-5, atau 6-16)</label>
        <input type="text" id="inEkstraRange" class="form-control" placeholder="1-5" value="1-5">
      </div>
      <div class="form-group">
        <label>Nilai setoran</label>
        <select id="inEkstraNilai" class="form-control">${opsiNilai}</select>
      </div>
      <div class="form-group">
        <label>Tanggal setoran</label>
        <input type="date" id="inEkstraTgl" class="form-control" value="${currentDate}">
      </div>
      <div class="form-group" style="margin-bottom:8px;">
        <label>Catatan singkat (opsional)</label>
        <input type="text" id="inEkstraCatatan" class="form-control" placeholder="Misal: didampingi orang tua di rumah">
      </div>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="simpanSetoranEkstra(${stId})">💾 Simpan Setoran Ekstra</button>
    </div>
  `, { onBack: () => bukaProfilLengkapMurid(stId), center: true });
}

async function simpanSetoranEkstra(stId) {
  if (isPeerReadOnlyMode) return;
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;

  const selSurah = document.getElementById('inEkstraSurah');
  const inpRange = document.getElementById('inEkstraRange');
  const selNilai = document.getElementById('inEkstraNilai');
  const inpTgl = document.getElementById('inEkstraTgl');
  const inpCatatan = document.getElementById('inEkstraCatatan');

  const surahNum = selSurah ? Number(selSurah.value) : 0;
  const meta = SURAH_META.find(m => m.n === surahNum);
  const rangeStr = ((inpRange && inpRange.value) || '').trim();
  if (!meta || !rangeStr) { alert('Isi blok ayatnya terlebih dahulu, contoh: 1-5'); return; }

  if (!Array.isArray(st.extraSetoran)) st.extraSetoran = [];
  st.extraSetoran.push({
    surahNum,
    surahName: meta.name,
    rangeStr,
    status: selNilai ? selNilai.value : 'good',
    tgl: inpTgl && inpTgl.value ? inpTgl.value : currentDate,
    catatan: inpCatatan ? inpCatatan.value.trim() : ''
  });

  const syncRes = (typeof window.syncExtraToSurahs === 'function') ? window.syncExtraToSurahs(state) : null;
  await saveState(false);
  tutupModal();
  renderTabel();
  bukaProfilLengkapMurid(stId);

  if (typeof triggerConfetti === 'function') triggerConfetti();
  const extraInfo = syncRes && syncRes.promoted > 0 ? ` (${syncRes.promoted} sel tabel tersinkron)` : '';
  showToast(`🚀 MasyaAllah! Setoran ekstra ${meta.name} tercatat!${extraInfo}`, 'online');
}

async function hapusSetoranEkstra(stId, idx) {
  if (isPeerReadOnlyMode) return;
  const st = (state.students || []).find(s => s.id === stId);
  if (!st || !Array.isArray(st.extraSetoran) || !st.extraSetoran[idx]) return;
  const ex = st.extraSetoran[idx];
  if (!confirm(`Hapus catatan ekstra ${ex.surahName} ${ex.rangeStr}?`)) return;
  st.extraSetoran.splice(idx, 1);
  await saveState(false);
  renderTabel();
  bukaProfilLengkapMurid(stId);
  showToast('🗑️ Catatan ekstra dihapus.');
}

// ==========================================
// D. OVERRIDE: PROFIL MURID (tambah kartu Setoran Ekstra)
// ==========================================
function bukaProfilLengkapMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;

  window._profilMuridAktifId = st.id;
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const marks = (typeof window.getAllMarksMerged === 'function') ? window.getAllMarksMerged(state, currentDate) : (dayRec.marks || {});
  const att = (dayRec.attendance || {})[st.id] || 'H';

  // Aturan ketat per-room (v2.9.10): bingkai, mahkota, emas & tombol Bingkai mengikuti room aktif
  const roomStat = (typeof window.hitungStatusTuntasRoomMurid === 'function')
    ? window.hitungStatusTuntasRoomMurid(st.id)
    : (() => {
        const d = hitungTuntasCount(st.id, marks);
        const t = cols.length;
        return {
          mode: 'aktif',
          label: 'Semester Aktif',
          tuntas: d,
          total: t,
          pct: t > 0 ? Math.round((d / t) * 100) : 0,
          isMumtaz: t > 0 && d === t,
          surahs: state.surahs || []
        };
      })();

  const done = roomStat.tuntas;
  const totalBlok = roomStat.total;
  const pct = roomStat.pct;
  const isMumtaz = roomStat.isMumtaz === true;
  const roomSurahs = roomStat.surahs || state.surahs || [];
  const photoSrc = getStudentPhotoSrc(st);
  const dis = isPeerReadOnlyMode ? 'disabled' : '';
  const bingkaiTerkunci = !isMumtaz;

  const rawAvatarEl = photoSrc
    ? `<img src="${photoSrc}" alt="Foto Murid" loading="lazy" decoding="async" onclick="perbesarFotoMurid(${st.id})"
        style="width:72px; height:72px; border-radius:50%; object-fit:cover; border:3px solid ${isMumtaz ? '#f59e0b' : 'var(--green)'}; cursor:pointer;">`
    : `<div onclick="void(0)" style="width:72px; height:72px; border-radius:50%; background:var(--th-surah); color:var(--th-surah-ink); font-size:26px; font-weight:900; display:flex; align-items:center; justify-content:center; margin:0 auto;">
        ${escapeHTML((st.name || '?')[0].toUpperCase())}
      </div>`;
  const avatarEl = (isMumtaz && st.bingkai && typeof bungkusAvatarBingkai === 'function')
    ? bungkusAvatarBingkai(rawAvatarEl, st.bingkai, 72)
    : rawAvatarEl;

  const surahSummaryHTML = roomSurahs.map(s => {
    const rList = s.ranges || [];
    let sDone = 0;
    rList.forEach((_, rIdx) => {
      const v = marks[`${st.id}_${s.id}_${rIdx}`];
      if (v === 'good' || v === 'mid') sDone++;
    });
    const sPct = rList.length > 0 ? Math.round((sDone / rList.length) * 100) : 0;
    const isSurahDone = rList.length > 0 && sDone === rList.length;
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px dashed var(--line); font-size:12px;">
        <span>${isSurahDone?'<strong class="jgold">✓</strong> ':''}<b>${escapeHTML(s.name)}</b> <small style="color:var(--muted);">(${sDone}/${rList.length})</small></span>
        <b style="color:${isSurahDone ? '#15803d' : 'var(--green)'};">${sPct}%</b>
      </div>
    `;
  }).join('');

  showModal(`👤 Profil Rapor Murid`, `
    ${J305.profile(st,pct)}
    <div class="card" style="text-align:center; ${isMumtaz ? 'background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b;' : ''}">
      ${avatarEl}
      ${photoSrc ? `<div style="font-size:11px; color:var(--muted); margin-top:4px;">(Ketuk foto untuk memperbesar)</div>` : ''}
      <h3 style="margin:6px 0 2px 0; font-size:16px; color:var(--ink);">${isMumtaz ? '👑 ' : ''}${escapeHTML(st.name)}</h3>
      <div style="font-size:11px; font-weight:700; color:var(--muted); margin-bottom:2px;">Room aktif: <b>${escapeHTML(roomStat.label || 'Semester Aktif')}</b></div>
      <div style="font-size:12.5px; font-weight:800; color:${isMumtaz ? '#b45309' : 'var(--green)'};">
        Capaian: ${pct}% (${done}/${totalBlok} blok tuntas)
      </div>

      ${!isPeerReadOnlyMode ? `
        <div style="display:flex; gap:6px; justify-content:center; margin-top:10px; flex-wrap:wrap;">
          <button type="button" class="btn-small" style="min-height:40px;" onclick="bukaPemilihAvatar('student', ${st.id}, () => bukaProfilLengkapMurid(${st.id}))">🎭 Pilih Avatar</button>
          <button type="button" class="btn-small${bingkaiTerkunci ? ' alt' : ''}" style="min-height:40px; ${bingkaiTerkunci ? 'opacity:0.65; cursor:not-allowed; border-style:dashed;' : ''}" ${bingkaiTerkunci ? 'disabled aria-disabled="true" title="Tuntaskan 100% di room ini untuk membuka bingkai"' : `onclick="bukaPemilihBingkai('murid', ${st.id}, () => bukaProfilLengkapMurid(${st.id}))"`}>${bingkaiTerkunci ? '🔒 Bingkai' : '🎀 Bingkai'}</button>
          <button type="button" class="btn-small alt" style="min-height:40px;" onclick="document.getElementById('inpFotoMurid_${st.id}').click()">📷 Unggah Foto</button>
          <input type="file" id="inpFotoMurid_${st.id}" accept="image/*" class="hidden" onchange="prosesUploadFotoMurid(event, ${st.id})">
        </div>
        ${bingkaiTerkunci ? `<div style="font-size:11px; color:#92400e; background:#fef3c7; border:1px solid #fcd34d; border-radius:8px; padding:6px 9px; margin-top:8px;">🔒 Bingkai, mahkota &amp; warna emas terbuka setelah <b>${escapeHTML(roomStat.label || 'room ini')}</b> tuntas 100% (${done}/${totalBlok} blok).</div>` : ''}
      ` : ''}
    </div>

    <div style="display:flex; gap:6px; margin-top:10px; flex-wrap:wrap;">
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaPetaJuzMuridDari(state, ${st.id}, 'Kelas ${escapeHTML((typeof parseKelasInfo === 'function' ? parseKelasInfo(state.kelas).shortLabel : state.kelas) || '')}')">🗺️ Peta Juz 30</button>
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaGrafikMuridDari(state, ${st.id}, 'Kelas ${escapeHTML((typeof parseKelasInfo === 'function' ? parseKelasInfo(state.kelas).shortLabel : state.kelas) || '')}')">📈 Grafik Perkembangan</button>
      <button type="button" class="btn alt" style="margin:0; flex:1; font-size:11.5px; min-width:104px;" onclick="bukaLinkWaliMurid(${st.id})">🔗 Link Wali</button>
    </div>

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:6px;">📋 Kehadiran (${formatTanggalPendek(currentDate)})</b>
      <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:4px;">
        ${[
          { c: 'H', lbl: 'Hadir' },
          { c: 'S', lbl: 'Sakit' },
          { c: 'I', lbl: 'Izin' },
          { c: 'A', lbl: 'Alpha' },
          { c: 'D', lbl: 'Dispen' }
        ].map(item => `
          <button type="button" class="btn-small ${att === item.c ? '' : 'alt'}" style="padding:8px 2px; min-height:40px; font-size:10px;"
            title="${item.c === 'D' ? 'Dispensasi / Tidak Ikut TM' : item.lbl}"
            onclick="ubahKehadiranMurid(${st.id}, '${item.c}')" ${dis}>${item.c}<br><span style="font-size:9px; font-weight:700;">${item.lbl}</span></button>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Nama Panggilan di Tabel (Opsional)</label>
        <input type="text" id="profNickname_${st.id}" class="form-control" value="${escapeHTML(st.nickname || '')}" placeholder="Kosongkan untuk tampil nama lengkap" ${dis}>
      </div>
      <div class="form-group" style="margin-bottom:8px;">
        <label>Catatan Perkembangan / Tajwid Murid</label>
        <textarea id="profNotes_${st.id}" class="form-control" style="min-height:60px;" placeholder="Catatan khusus guru untuk wali murid..." ${dis}>${escapeHTML(st.notes || '')}</textarea>
      </div>
      ${!isPeerReadOnlyMode ? `
        <button type="button" class="btn" style="margin-bottom:0;" onclick="simpanCatatanProfilMurid(${st.id})">💾 Simpan Profil &amp; Catatan</button>
      ` : ''}
    </div>

    ${chipsRerataAspek(rerataAspekMurid(state, st.id))}

    <button type="button" class="btn gold" onclick="cetakPiagamMurid(${st.id})">🏅 Cetak Piagam / Rapor Murid (JPG)</button>

    <div class="card">
      <b style="font-size:12px; color:var(--green); display:block; margin-bottom:4px;">📖 Rincian Capaian Per Surah</b>
      ${surahSummaryHTML || '<small style="color:var(--muted);">Belum ada surah target.</small>'}
    </div>

    ${renderKartuSetoranEkstra(st, isPeerReadOnlyMode)}
  `);
}

// ==========================================
// E. OVERRIDE: KETUK SEL NILAI (perayaan surah selesai)
// ==========================================
async function onCellTap(pointEvt, tdEl, stId, surahId, rIdx) {
  if (isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau Rekan (Read-Only): Nilai tidak dapat diubah.');
    return;
  }

  tambahRipple(tdEl, pointEvt);
  pushUndoSnapshot();

  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const mergedBefore = (typeof window.getAllMarksMerged === 'function') ? window.getAllMarksMerged(state, currentDate) : (dayRec.marks || {});
  const oldPct = hitungPersen(stId, mergedBefore, cols.length);
  const oldSurah = hitungSurahSelesai(stId, mergedBefore, surahId);

  const key = `${stId}_${surahId}_${rIdx}`;
  const curVal = mergedBefore[key] || '';
  const nextIdx = (MARK_CYCLE.indexOf(curVal) + 1) % MARK_CYCLE.length;
  const nextVal = MARK_CYCLE[nextIdx];

  // Simpan hanya pada tanggal aktif tanpa menghapus/mengubah riwayat tanggal lama
  dayRec.marks[key] = nextVal || '';
  dayRec.touched = true;

  const mergedAfter = (typeof window.getAllMarksMerged === 'function') ? window.getAllMarksMerged(state, currentDate) : (dayRec.marks || {});
  const newPct = hitungPersen(stId, mergedAfter, cols.length);
  const newSurah = hitungSurahSelesai(stId, mergedAfter, surahId);
  renderTabel();
  await saveState(false);

  const st = state.students.find(s => s.id === stId);

  if (cols.length > 0 && oldPct < 100 && newPct === 100) {
    if (typeof triggerConfetti === 'function') triggerConfetti();
    showToast(`👑 MasyaAllah! ${st ? st.name : 'Murid'} tuntas MUMTAZ 100%!`, 'online');
  } else if (newSurah.total > 0 && oldSurah.done < newSurah.total && newSurah.done === newSurah.total) {
    const surahObj = (state.surahs || []).find(x => x.id === surahId);
    rayakanSurahSelesai(surahObj ? surahObj.name : 'Surah', st ? st.name : '');
    showToast(`⭐ MasyaAllah! Surah ${surahObj ? surahObj.name : ''} selesai!`, 'online');
  }
  const reached = [75,50,25].find(n => oldPct < n && newPct >= n);
  if (reached && newPct < 100) showToast('✦ Pencapaian ' + reached + '% · ' + (st?.name || 'Murid'), 'online');
}

// ==========================================
// F. OVERRIDE: NILAI LANGSUNG DARI MUSHAF (perayaan surah selesai)
// ==========================================
async function nilaiLangsungDariMushaf(stId, surahId, rIdx, val) {
  if (isPeerReadOnlyMode) return;
  pushUndoSnapshot();
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const oldPct = hitungPersen(stId, dayRec.marks, cols.length);
  const oldSurah = hitungSurahSelesai(stId, dayRec.marks, surahId);

  dayRec.marks[`${stId}_${surahId}_${rIdx}`] = val;
  dayRec.touched = true;

  const newPct = hitungPersen(stId, dayRec.marks, cols.length);
  const newSurah = hitungSurahSelesai(stId, dayRec.marks, surahId);
  const stObj = (state.students || []).find(s => s.id === stId);
  const surahObj = (state.surahs || []).find(x => x.id === surahId);
  tutupModal();
  renderTabel();
  await saveState(false);

  if (cols.length > 0 && oldPct < 100 && newPct === 100) {
    if (typeof triggerConfetti === 'function') triggerConfetti();
    showToast('👑 MasyaAllah! Murid tuntas MUMTAZ 100%!', 'online');
  } else if (newSurah.total > 0 && oldSurah.done < newSurah.total && newSurah.done === newSurah.total) {
    rayakanSurahSelesai(surahObj ? surahObj.name : 'Surah', stObj ? stObj.name : '');
    showToast(`⭐ MasyaAllah! Surah ${surahObj ? surahObj.name : ''} selesai!`, 'online');
  } else {
    showToast('✅ Nilai setoran berhasil disimpan!');
  }
}

// ==========================================
// G. OVERRIDE: PETA JUZ 30 (setoran ekstra + juz 100% bercahaya)
// ==========================================
function bukaPetaJuzMuridDari(cls, stId, subJudul = '') {
  const st = (cls.students || []).find(x => x.id === stId);
  if (!st) { showToast('Murid tidak ditemukan.'); return; }
  window._petaJuzSrcCls = cls;
  window._petaJuzSrcSub = subJudul;
  const peta = hitungPetaJuzDari(cls, stId);

  const gridHTML = [];
  for (let j = 1; j <= 30; j++) {
    const p = peta.perJuz[j];
    const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    const warna = pct === 100 ? '#f59e0b' : pct >= 60 ? '#22c55e' : pct >= 30 ? '#facc15' : pct > 0 ? '#fb923c' : '#e2e8f0';
    const ink = pct >= 30 ? '#fff' : '#475569';
    gridHTML.push(`
      <button type="button" style="border:none; border-radius:10px; background:${warna}; color:${ink};
        font-family:inherit; font-weight:900; font-size:11px; padding:9px 0; cursor:pointer; position:relative;"
        class="${pct === 100 ? 'juz-gold-anim' : ''}"
        onclick="bukaPetaJuzDetail(${j}, ${stId})">
        ${j}
        <span style="display:block; font-size:9px; font-weight:800;">${pct}%</span>
        ${peta.coveredJuz[j] ? '<span style="position:absolute; top:2px; right:4px; font-size:7px;">🎯</span>' : ''}
      </button>
    `);
  }

  const ekstra = (typeof window.kumpulkanEkstraMuridGabungan === 'function')
    ? window.kumpulkanEkstraMuridGabungan(cls, stId)
    : ambilEkstraMurid(st);
  const ekstraHTML = ekstra.length > 0 ? `
    <div class="card" style="border-color:#f59e0b;">
      <b style="font-size:12px; color:#b45309; display:block; margin-bottom:4px;">🚀 Setoran Ekstra Luar Target (${ekstra.length})</b>
      ${ekstra.map(ex => `<div style="font-size:11px; color:#92400e; padding:2px 0;">
        ${escapeHTML(ex.surahName)} ${escapeHTML(ex.rangeStr)} — ${EKSTRA_LABEL[ex.status] || ''}
        <small style="color:var(--muted);">• ${escapeHTML(ex.tgl || '')}</small>
      </div>`).join('')}
      <div style="font-size:9.5px; color:var(--muted); margin-top:4px;">Hafalan di luar target semester — dilampaui murid, Alhamdulillah ✨</div>
    </div>
  ` : '';

  const customList = Array.isArray(peta.customSurahs) ? peta.customSurahs : [];
  const customHTML = customList.length > 0 ? `
    <div class="card" style="border-color:#60a5fa; background:#eff6ff;">
      <b style="font-size:12px; color:#1e40af; display:block; margin-bottom:6px;">📌 Surah Target / Pulihan Lainnya (${customList.length})</b>
      ${customList.map(cs => {
        const cpct = cs.total ? Math.round((cs.done / cs.total) * 100) : 0;
        const chips = cs.blocks.map(b => {
          const w = warnaPetaJuz(b.val);
          return `<span style="display:inline-flex; align-items:center; gap:3px; padding:3px 6px; border-radius:6px; font-size:9.5px; font-weight:800; background:${w.bg}; color:${w.ink};">${escapeHTML(b.range)} ${w.lbl || '—'}</span>`;
        }).join('');
        return `
          <div style="padding:6px 0; border-bottom:1px dashed #bfdbfe;">
            <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; color:#1e3a8a; margin-bottom:4px;">
              <span>${escapeHTML(cs.name)}${cs.pulihan ? ' <small style="color:#b45309;">(Pulihan)</small>' : ''}</span>
              <span>${cs.done}/${cs.total} (${cpct}%)</span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:4px;">${chips}</div>
          </div>`;
      }).join('')}
      <div style="font-size:9.5px; color:#1e40af; margin-top:4px;">Ubah nama surat pulihan di Setelan → Target Surah agar otomatis terpetakan ke Juz.</div>
    </div>
  ` : '';

  showModal(`🗺️ Peta Juz 30 — ${escapeHTML(st.name)}`, `
    ${subJudul ? `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">${escapeHTML(subJudul)}</div>` : ''}
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:12px; color:var(--th-surah-ink);">📖 Capaian Keseluruhan 30 Juz</b>
      <div style="font-size:11px; color:var(--ink); margin-top:3px;">
        <b>${peta.totalDone}</b> dari <b>${peta.totalCells}</b> blok UMMI tersebar di seluruh juz
        (${peta.totalCells ? Math.round((peta.totalDone / peta.totalCells) * 100) : 0}%)
      </div>
      <div style="font-size:11px; color:var(--ink); margin-top:2px;">
        Target kelas (gabungan semester): <b>${peta.coveredDone}</b> dari <b>${peta.coveredTotal}</b> blok tuntas
        (${peta.coveredTotal ? Math.round((peta.coveredDone / peta.coveredTotal) * 100) : 0}%)
      </div>
      <div style="font-size:9.5px; color:var(--muted); margin-top:4px;">🎯 = juz yang ada di target kelas &bull; Warna: 🟡 ≥30% &bull; 🟢 ≥60% &bull; 👑 100%</div>
    </div>
    ${customHTML}
    ${ekstraHTML}
    <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; margin-top:8px;">${gridHTML.join('')}</div>
    <p style="font-size:10px; color:var(--muted); margin:10px 0 0 0;">Ketuk salah satu juz untuk melihat rincian blok per surah.</p>
  `);
}

function bukaPetaJuzDetail(juz, stId) {
  let cls = window._petaJuzSrcCls || null;
  let subJudul = window._petaJuzSrcSub || '';
  if (!cls && Array.isArray(window.pimpinanClassesCache)) {
    cls = window.pimpinanClassesCache.find(c => (c.students || []).some(x => x.id === stId)) || null;
  }
  if (!cls) cls = state;
  const st = (cls.students || []).find(x => x.id === stId);
  if (!st) return;
  const peta = hitungPetaJuzDari(cls, stId);
  const p = peta.perJuz[juz];
  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;

  const chipsHTML = p.cells.map(c => {
    const w = warnaPetaJuz(c.val);
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; border-radius:9px;
        background:${w.bg}; color:${w.ink}; font-size:11px; font-weight:800;">
        <span>${escapeHTML(c.name)} ${escapeHTML(c.range)} ${c.covered ? '🎯' : ''}</span>
        <b>${w.lbl || '—'}</b>
      </div>
    `;
  }).join('');

  const ekstraSemua = (typeof window.kumpulkanEkstraMuridGabungan === 'function')
    ? window.kumpulkanEkstraMuridGabungan(cls, stId)
    : ambilEkstraMurid(st);
  const ekstraJuz = ekstraSemua.filter(ex => cariJuzSurahName(ex.surahName) === juz);
  const ekstraChipsHTML = ekstraJuz.map(ex => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; border-radius:9px;
      background:#fde68a; color:#92400e; font-size:11px; font-weight:800; border:1px dashed #f59e0b;">
      <span>🚀 ${escapeHTML(ex.surahName)} ${escapeHTML(ex.rangeStr)}</span>
      <b>${ex.status === 'good' ? '✓' : ex.status === 'mid' ? 'B' : '-b'}</b>
    </div>
  `).join('');

  showModal(`🗺️ Juz ${juz} — ${escapeHTML(st.name)} (${pct}%)`, `
    ${subJudul ? `<div style="font-size:11px; color:var(--muted); margin-bottom:6px;">${escapeHTML(subJudul)}</div>` : ''}
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">${chipsHTML}</div>
    ${ekstraChipsHTML ? `
      <div style="margin-top:10px;">
        <b style="font-size:11px; color:#b45309; display:block; margin-bottom:4px;">🚀 Setoran Ekstra di Juz Ini</b>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">${ekstraChipsHTML}</div>
      </div>
    ` : ''}
    <p style="font-size:10px; color:var(--muted); margin:10px 0 0 0;">🎯 = blok ini ada di target tabel kelas &bull; ✓ Lancar &bull; B Baik &bull; -b Belum lancar</p>
  `, { onBack: () => bukaPetaJuzMuridDari(cls, stId, subJudul) });
}

// ==========================================
// H. OVERRIDE: BUKU PANDUAN — 1 BAB = 1 HALAMAN (v2.9.7)
// ==========================================
let _panduanBabAktif = null;

function _ambilDaftarBabPanduan() {
  return (typeof PANDUAN_BAB !== 'undefined' && Array.isArray(PANDUAN_BAB) && PANDUAN_BAB.length > 0)
    ? PANDUAN_BAB
    : [{ ico: '📘', title: 'Panduan belum termuat', langkah: ['Tutup lalu buka kembali aplikasi, atau periksa koneksi internet Anda.'] }];
}

function bukaBukuPanduan(babKe = null) {
  const babList = _ambilDaftarBabPanduan();
  const jmlBab = babList.length;

  // Jika indeks bab valid diberikan, langsung buka halaman bab tersebut
  if (typeof babKe === 'number' && babKe >= 0 && babKe < jmlBab) {
    _panduanBabAktif = babKe;
    renderHalamanBabPanduan(babKe);
    return;
  }

  _panduanBabAktif = null;
  const cardsHTML = babList.map((ch, i) => `
    <button type="button" class="guide-index-card" onclick="bukaBabPanduan(${i})">
      <span class="guide-index-ico">${escapeHTML(ch.ico || '📘')}</span>
      <span class="guide-index-txt">
        <span class="guide-index-num">Bab ${i + 1} dari ${jmlBab}</span>
        <span class="guide-index-title">${escapeHTML(ch.title)}</span>
      </span>
      <span class="guide-index-arrow">›</span>
    </button>
  `).join('');

  showModal(`📘 Buku Panduan (${jmlBab} Bab)`, `
    <p style="font-size:12px; color:var(--muted); margin:0 0 10px 0;">Pilih salah satu bab di bawah untuk membacanya satu per satu dengan nyaman:</p>
    <div class="guide-index-list">${cardsHTML}</div>
  `, { onBack: () => bukaPengaturan() });
}

function bukaBabPanduan(idx) {
  const babList = _ambilDaftarBabPanduan();
  const clamped = Math.max(0, Math.min(babList.length - 1, Number(idx) || 0));
  _panduanBabAktif = clamped;
  renderHalamanBabPanduan(clamped);
}

function renderHalamanBabPanduan(idx) {
  const fs = Number(state.guideFontSize) || 13;
  const babList = _ambilDaftarBabPanduan();
  const jmlBab = babList.length;
  const ch = babList[idx];
  if (!ch) { bukaBukuPanduan(null); return; }

  const langkahHTML = (ch.langkah || []).map((l, j) => `
    <div class="guide-step">
      <span class="guide-step-num">${j + 1}</span>
      <span class="guide-step-txt">${l}</span>
    </div>
  `).join('');

  const adaPrev = idx > 0;
  const adaNext = idx < jmlBab - 1;

  showModal(`📘 Bab ${idx + 1}: ${ch.title}`, `
    <div class="guide-chapter-topbar">
      <button type="button" class="btn-small alt" onclick="bukaBukuPanduan(null)">← Daftar Bab</button>
      <span class="guide-page-indicator">Bab ${idx + 1} dari ${jmlBab}</span>
      <div style="display:flex; gap:6px; flex-shrink:0;">
        <button type="button" class="btn-small alt" onclick="ubahFontPanduan(-1)">A-</button>
        <button type="button" class="btn-small alt" onclick="ubahFontPanduan(1)">A+</button>
      </div>
    </div>
    <div class="guide-chapter" id="babPanduan_${idx}" style="font-size:${fs}px;">
      <h4><span class="guide-ch-ico">${escapeHTML(ch.ico || '📘')}</span> Bab ${idx + 1}: ${escapeHTML(ch.title)}</h4>
      ${langkahHTML}
    </div>
    <div class="guide-page-nav">
      <button type="button" class="btn-small alt" ${adaPrev ? `onclick="bukaBabPanduan(${idx - 1})"` : 'disabled'}>‹ Bab Sebelumnya</button>
      <button type="button" class="btn-small" ${adaNext ? `onclick="bukaBabPanduan(${idx + 1})"` : 'disabled'}>Bab Berikutnya ›</button>
    </div>
  `, { onBack: () => bukaBukuPanduan(null) });
}

function pindahKeBabPanduan(idx) {
  bukaBabPanduan(idx);
}

// Override ubahFontPanduan agar tetap di bab yang sedang dibuka
async function ubahFontPanduan(delta) {
  state.guideFontSize = Math.min(20, Math.max(11, (Number(state.guideFontSize) || 13) + delta));
  await saveState(true);
  if (_panduanBabAktif !== null) {
    renderHalamanBabPanduan(_panduanBabAktif);
  } else {
    bukaBukuPanduan(null);
  }
}

// ==========================================
// I. OVERRIDE: MENU PENGATURAN (label panduan dinamis)
// ==========================================
function bukaPengaturan() {
  const roNotice = isPeerReadOnlyMode ? `
    <div class="card" style="background:#fef3c7; border-color:#f59e0b; color:#92400e; font-size:12px;">
      <b>👁️ Anda sedang dalam Mode Pantau Rekan (Read-Only).</b>
      Perubahan data dinonaktifkan. Ketuk tombol keluar di bagian paling bawah untuk kembali ke layar awal.
    </div>
  ` : '';

  const infoKelas = parseKelasInfo(state.kelas);
  setTimeout(J305.capacity,0);
  showModal('⚙️ Pengaturan & Manajemen Jurnal', `
    ${roNotice}
    ${J305.tools()}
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

    <div class="app-watermark" style="margin-top:14px; padding-top:10px; border-top:1px dashed var(--line);">
      Jurnal Hafalan Pro &bull; Dikembangkan oleh <b>Ali Akbar</b>
    </div>
  `);
}

// ==========================================
// J. PEMBUNGKUS (WRAPPER) — PERILAKU LAMA TETAP UTUH + TAMBAHAN V2.6
// ==========================================

// 1) Setelah tabel dirender: mahkota berdenyut + chip setoran ekstra
const dekorasiTabel = new Set();
const renderDasar = window.renderTabel;
window.renderTabel = function (...args) {
  const hasil = renderDasar.apply(this, args);
  for (const dekorasi of dekorasiTabel) dekorasi();
  return hasil;
};

dekorasiTabel.add(function () {
  try {
    document.querySelectorAll('#dataTable tr.mumtaz-row td.name-cell').forEach(td => {
      // Mahkota 👑 dibungkus agar bisa berdenyut (hanya tampilan, teks ekspor tetap polos).
      // Catatan: .student-name bisa berisi beberapa <span> (bingkai avatar avb + nama),
      // jadi cari span yang isinya memang diawali 👑.
      const kandidatSpan = td.querySelectorAll('.student-name > span');
      for (const sp of kandidatSpan) {
        if (sp.innerHTML.indexOf('👑') === 0) {
          sp.innerHTML = sp.innerHTML.replace(/^👑\s*/, '<span class="crown-gold">👑</span> ');
          break;
        }
      }
      // Chip 🚀 jumlah setoran ekstra
      const stId = Number(td.getAttribute('data-stid'));
      const st = (state.students || []).find(s => s.id === stId);
      const jml = hitungJumlahEkstra(st);
      if (jml > 0) {
        const sub = td.querySelector('.subtext');
        if (sub && !sub.querySelector('.chip-ekstra')) {
          const chip = document.createElement('span');
          chip.className = 'chip-ekstra';
          chip.textContent = `🚀 ${jml} ekstra`;
          sub.appendChild(chip);
        }
      }
    });
  } catch (e) { /* dekorasi tabel tidak boleh mengganggu render utama */ }
});

// 2) Setelah masuk aplikasi: jadwalkan unduh awal ayat target semester
const _v26MasukAplikasiAsli = window.masukKeAplikasi;
window.masukKeAplikasi = function () {
  const hasil = _v26MasukAplikasiAsli.apply(this, arguments);
  setTimeout(() => { if (!J305.value('data') && typeof prefetchAyatTargetTerjadwal === 'function') prefetchAyatTargetTerjadwal(); }, 2200);
  return hasil;
};

// 3) Setelah guru mengubah target surah (Bank Ummi / manual / edit blok): unduh ayat baru
['terapkanPresetUmmi', 'tambahSurahManual', 'editBlokSurah'].forEach(namaFungsi => {
  const asli = window[namaFungsi];
  if (typeof asli === 'function') {
    window[namaFungsi] = async function () {
      const hasil = await asli.apply(this, arguments);
      setTimeout(() => { if (typeof prefetchAyatTargetTerjadwal === 'function') prefetchAyatTargetTerjadwal(); }, 800);
      return hasil;
    };
  }
});
