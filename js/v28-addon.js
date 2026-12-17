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
//        • ➕ Blok : menambah kolom (pilih surah + rentang ayat)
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
        <p style="font-size:11px; color:var(--muted); margin:6px 0 0 0;">
          Tekan tombol <b>➕ Blok</b> di atas, pilih surah &amp; blok ayat hafalan tambahan
          (contoh: An-Naba' 1-10), lalu nilai setiap murid cukup dengan menekan kotak-kotak di tabel.
        </p>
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

// ---------- TAMBAH KOLOM BLOK EKSTRA ----------
function bukaTambahKolomEkstra() {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only).');
    return;
  }
  const opsiSurah = SURAH_META.map(m => `<option value="${m.n}">${m.n}. ${escapeHTML(m.name)}</option>`).join('');

  showModal('➕ Tambah Blok Hafalan Ekstra', `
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
  `, { center: true });
}

function tambahKolomEkstra() {
  const sel = document.getElementById('inEkKolomSurah');
  const inp = document.getElementById('inEkKolomRange');
  const surahNum = sel ? Number(sel.value) : 0;
  const meta = SURAH_META.find(m => m.n === surahNum);
  const rangeStr = ((inp && inp.value) || '').trim();
  if (!meta || !rangeStr) { alert('Isi blok ayatnya terlebih dahulu, contoh: 1-5'); return; }

  const sesi = ekstraKolomSesi();
  const sudahAda = sesi.some(c => (c.tgl || '') === currentDate && Number(c.surahNum) === surahNum && String(c.rangeStr) === rangeStr) ||
    ekstraKolomHariIni().some(c => Number(c.surahNum) === surahNum && String(c.rangeStr) === rangeStr);
  if (!sudahAda) sesi.push({ surahNum, surahName: meta.name, rangeStr, tgl: currentDate });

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
