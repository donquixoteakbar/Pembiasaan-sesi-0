// ==========================================
// HELPER PEMUATAN GAMBAR AMAN (TUNGGU HINGGA SIAP SEBELUM RENDER)
// ==========================================
function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

// ==========================================
// MENU UTAMA EKSPOR & LAPORAN RESMI
// ==========================================
function bukaMenuEkspor() {
  showModal('📤 Cetak & Bagikan Laporan', `
    <div class="card" style="background:var(--th-surah); border-color:var(--green);">
      <b style="font-size:13px; color:var(--th-surah-ink);">🖼️ Pratinjau Laporan Gambar (JPG HD)</b>
      <p style="font-size:11px; color:var(--ink); margin:4px 0 9px 0;">
        Tampilkan laporan lengkap dengan Kop Madrasah, QR validasi, serta TTD Guru &amp; Kepala Madrasah. Dilengkapi Zoom 60%–300% siap kirim ke WhatsApp!
      </p>
      <button type="button" class="btn" style="margin-bottom:0;" onclick="bukaPratinjauLaporanJPG()">🖼️ Buka Pratinjau &amp; Zoom JPG</button>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">📄 Cetak Dokumen PDF Resmi (Anti-Terpotong)</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 9px 0;">
        Otomatis memotong halaman tepat di antara baris nama santri agar rapi saat dicetak ke kertas:
      </p>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="eksporLaporanPDF('a4', 'landscape')">📄 PDF A4 Mendatar</button>
        <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="eksporLaporanPDF('a4', 'portrait')">📄 PDF A4 Tegak</button>
        <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="eksporLaporanPDF('f4', 'landscape')">📄 PDF F4 Mendatar</button>
        <button type="button" class="btn alt" style="margin:0; font-size:12px;" onclick="eksporLaporanPDF('f4', 'portrait')">📄 PDF F4 Tegak</button>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13px; color:var(--green); display:block; margin-bottom:4px;">📊 Rekap Excel / CSV &amp; Teks WhatsApp</b>
      <div style="display:flex; gap:8px; margin-top:8px;">
        <button type="button" class="btn alt" style="margin:0; flex:1; font-size:12px;" onclick="eksporRekapCsvKelas()">📊 Unduh Excel/CSV</button>
        <button type="button" class="btn success" style="margin:0; flex:1; font-size:12px;" onclick="salinRingkasanWhatsApp()">💬 Salin Teks WA</button>
      </div>
    </div>
  `);
}

// ==========================================
// BANGUN HTML LEMBAR LAPORAN RESMI UNTUK RENDER JPG / PDF
// ==========================================
function bangunHtmlLembarLaporan() {
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const attMap = dayRec.attendance || {};
  const cols = getAllCols();
  const totalCols = cols.length;

  const pKelas = parseKelasValue(state.kelas);
  const infoKelas = formatKelasLengkap(pKelas.tingkat, pKelas.rombel);
  const leg = state.legend || { good: 'Lancar', mid: 'Baik', bad: 'Belum lancar', note: 'Absen' };

  const symMap = { '': '', good: '✓', mid: 'B', bad: '-b', note: '✕' };
  const bgMap = { '': '#ffffff', good: '#dcfce7', mid: '#dbeafe', bad: '#fee2e2', note: '#f1f5f9' };
  const colorMap = { '': '#0f172a', good: '#15803d', mid: '#1d4ed8', bad: '#b91c1c', note: '#475569' };

  let surahHeaders = '';
  let rangeHeaders = '';
  (state.surahs || []).forEach(s => {
    const span = (s.ranges || []).length || 1;
    surahHeaders += `<th colspan="${span}" style="background:#e0f2fe; color:#0369a1; border:1px solid #94a3b8; padding:5px 4px; font-size:11px;">${escapeHTML(s.name)}</th>`;
    (s.ranges || []).forEach(r => {
      rangeHeaders += `<th style="background:#f8fafc; color:#0f172a; border:1px solid #94a3b8; padding:4px 3px; font-size:10px; min-width:34px;">${escapeHTML(r)}</th>`;
    });
  });

  const rowsHTML = (state.students || []).map((st, idx) => {
    const pct = hitungPersen(st.id, marks, totalCols);
    const done = hitungTuntasCount(st.id, marks);
    const att = attMap[st.id] || 'H';
    const isMumtaz = totalCols > 0 && pct === 100;

    let cells = '';
    cols.forEach(c => {
      const val = marks[`${st.id}_${c.surahId}_${c.rIdx}`] || '';
      cells += `<td style="border:1px solid #94a3b8; text-align:center; font-weight:800; font-size:11px; background:${bgMap[val]}; color:${colorMap[val]}; padding:5px 2px;">${symMap[val]}</td>`;
    });

    return `
      <tr class="rep-student-row" style="background:${isMumtaz ? '#fffbeb' : '#ffffff'};">
        <td style="border:1px solid #94a3b8; text-align:center; padding:5px 4px; font-size:11px;">${idx + 1}</td>
        <td style="border:1px solid #94a3b8; text-align:left; padding:5px 7px; font-size:11.5px; font-weight:700; white-space:nowrap;">
          ${isMumtaz ? '👑 ' : ''}${escapeHTML(st.name)}
        </td>
        <td style="border:1px solid #94a3b8; text-align:center; padding:5px 3px; font-size:10px; font-weight:800;">${att}</td>
        ${cells}
        <td style="border:1px solid #94a3b8; text-align:center; padding:5px 4px; font-size:11px; font-weight:900; color:${isMumtaz ? '#b45309' : '#0369a1'};">
          ${pct}% <span style="font-weight:600; color:#64748b; font-size:9.5px;">(${done}/${totalCols})</span>
        </td>
      </tr>
    `;
  }).join('');

  const kotaTgl = `${state.kota ? escapeHTML(state.kota) + ', ' : ''}${formatTanggalIndo(currentDate)}`;

  return `
    <div id="printableReportSheet" style="width:860px; background:#ffffff; color:#0f172a; padding:24px 28px; font-family:'Segoe UI', Roboto, Arial, sans-serif; box-sizing:border-box;">
      <!-- KOP SURAT LEMBAGA -->
      <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:3px double #0f172a; padding-bottom:12px; margin-bottom:14px; gap:14px;">
        <div style="width:68px; text-align:center;">
          ${localMedia.logo ? `<img src="${localMedia.logo}" style="width:62px; height:62px; object-fit:contain;">` : '<div style="font-size:34px;">📖</div>'}
        </div>
        <div style="flex:1; text-align:center;">
          <div style="font-size:18px; font-weight:900; text-transform:uppercase; letter-spacing:0.4px; color:#0f172a;">
            ${escapeHTML(state.sekolah || 'LEMBAGA PENDIDIKAN AL-QUR\'AN')}
          </div>
          ${state.alamat ? `<div style="font-size:11.5px; color:#334155; margin-top:2px;">${escapeHTML(state.alamat)}</div>` : ''}
          <div style="font-size:13px; font-weight:800; color:#0369a1; margin-top:5px;">
            LAPORAN PERKEMBANGAN HAFALAN &amp; TILAWAH AL-QUR'AN
          </div>
        </div>
        <div id="reportQrHolder" style="width:64px; height:64px; display:flex; align-items:center; justify-content:center;"></div>
      </div>

      <!-- IDENTITAS KELAS -->
      <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:12px; background:#f8fafc; padding:9px 12px; border-radius:8px; border:1px solid #cbd5e1;">
        <div>
          <div>Kelas / Halaqah: <b>${escapeHTML(infoKelas.labelLansia)}</b></div>
          <div style="margin-top:2px;">Guru Pembimbing: <b>${escapeHTML(state.guru || '-')}</b></div>
        </div>
        <div style="text-align:right;">
          <div>Tanggal Laporan: <b>${formatTanggalIndo(currentDate)}</b></div>
          <div style="margin-top:2px;">Jumlah Santri: <b>${(state.students || []).length} Santri</b></div>
        </div>
      </div>

      <!-- TABEL NILAI -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:12px;">
        <thead>
          <tr>
            <th rowspan="2" style="background:#e0f2fe; color:#0369a1; border:1px solid #94a3b8; padding:6px 4px; font-size:11px; width:30px;">No</th>
            <th rowspan="2" style="background:#e0f2fe; color:#0369a1; border:1px solid #94a3b8; padding:6px 8px; font-size:11px; text-align:left;">Nama Santri</th>
            <th rowspan="2" style="background:#e0f2fe; color:#0369a1; border:1px solid #94a3b8; padding:6px 4px; font-size:10px; width:32px;">Abs</th>
            ${surahHeaders}
            <th rowspan="2" style="background:#e0f2fe; color:#0369a1; border:1px solid #94a3b8; padding:6px 5px; font-size:11px; width:76px;">Capaian</th>
          </tr>
          <tr>${rangeHeaders}</tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>

      <!-- KETERANGAN SIMBOL -->
      <div style="font-size:11px; color:#334155; margin-bottom:18px; display:flex; gap:14px; flex-wrap:wrap;">
        <span><b>Keterangan Nilai:</b></span>
        <span><b style="color:#15803d;">✓</b> = ${escapeHTML(leg.good)}</span>
        <span><b style="color:#1d4ed8;">B</b> = ${escapeHTML(leg.mid)}</span>
        <span><b style="color:#b91c1c;">-b</b> = ${escapeHTML(leg.bad)}</span>
        <span><b style="color:#475569;">✕</b> = ${escapeHTML(leg.note)}</span>
        <span>| <b>Absensi:</b> H=Hadir, S=Sakit, I=Izin, A=Alpa</span>
      </div>

      <!-- TANDA TANGAN RESMI -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:14px; padding:0 16px; font-size:12px;">
        <div style="text-align:center; width:230px;">
          <div>Mengetahui,</div>
          <div style="font-weight:700;">Kepala Sekolah / Mudir</div>
          <div style="height:64px; display:flex; align-items:center; justify-content:center; margin:4px 0;">
            ${localMedia.ttdKepsek ? `<img src="${localMedia.ttdKepsek}" style="max-height:60px; max-width:180px; object-fit:contain;">` : ''}
          </div>
          <div style="font-weight:800; text-decoration:underline;">${escapeHTML(state.kepsek || '........................................')}</div>
        </div>

        <div style="text-align:center; width:230px;">
          <div>${kotaTgl}</div>
          <div style="font-weight:700;">Guru Pembimbing</div>
          <div style="height:64px; display:flex; align-items:center; justify-content:center; margin:4px 0;">
            ${localMedia.ttdGuru ? `<img src="${localMedia.ttdGuru}" style="max-height:60px; max-width:180px; object-fit:contain;">` : ''}
          </div>
          <div style="font-weight:800; text-decoration:underline;">${escapeHTML(state.guru || '........................................')}</div>
        </div>
      </div>

      <div style="text-align:center; font-size:9.5px; color:#94a3b8; margin-top:16px; border-top:1px dashed #e2e8f0; padding-top:6px;">
        Dicetak melalui Jurnal Hafalan Pro &bull; Dikembangkan oleh Ali Akbar
      </div>
    </div>
  `;
}

// ==========================================
// PRATINJAU LAPORAN JPG DENGAN ZOOM ASLI (60% - 300%) & GESER 2 ARAH
// ==========================================
let reportJpgDataUrl = '';
let reportJpgZoomPct = 100;

async function bukaPratinjauLaporanJPG() {
  showLoading('Menyiapkan pratinjau laporan HD...');
  try {
    const stage = document.getElementById('exportStage');
    stage.innerHTML = bangunHtmlLembarLaporan();

    // Render QR Code validasi
    const qrHolder = document.getElementById('reportQrHolder');
    if (qrHolder && typeof QRCode !== 'undefined') {
      new QRCode(qrHolder, {
        text: `JURNAL-HAFALAN|${state.sekolah || ''}|${state.kelas || ''}|${currentDate}`,
        width: 58,
        height: 58,
        colorDark: '#0f172a',
        colorLight: '#ffffff'
      });
    }

    await new Promise(r => setTimeout(r, 180));
    const targetEl = document.getElementById('printableReportSheet');
    const canvas = await html2canvas(targetEl, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true
    });

    reportJpgDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    reportJpgZoomPct = 100;
    stage.innerHTML = '';
    hideLoading();

    showModal('🖼️ Pratinjau Laporan JPG (Zoom & Geser)', `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; background:var(--card); padding:8px 10px; border-radius:11px; border:1px solid var(--line); margin-bottom:8px;">
        <button type="button" class="btn-small alt" onclick="ubahZoomLaporanJPG(-20)">➖</button>
        <input type="range" id="rngZoomReportJpg" min="60" max="300" step="10" value="100" style="flex:1;"
          oninput="setZoomLaporanJPG(this.value)">
        <button type="button" class="btn-small alt" onclick="ubahZoomLaporanJPG(20)">➕</button>
        <button type="button" class="btn-small" id="btnResetZoomJpg" onclick="setZoomLaporanJPG(100)">100%</button>
      </div>

      <div id="jpgScrollViewport"
        style="width:100%; height:52vh; overflow:auto; background:#cbd5e1; border-radius:12px; border:1.5px solid var(--line); padding:10px; -webkit-overflow-scrolling:touch;">
        <img id="imgPreviewReportJpg" src="${reportJpgDataUrl}" alt="Laporan JPG"
          style="width:340px; max-width:none !important; height:auto; display:block; border-radius:6px; box-shadow:0 4px 16px rgba(0,0,0,0.22);">
      </div>

      <div style="font-size:10.5px; color:var(--muted); text-align:center; margin:6px 0 8px 0;">
        💡 Geser ke atas/bawah &amp; kiri/kanan untuk memeriksa detail tanda tangan dan nilai.
      </div>

      <button type="button" class="btn" style="margin-bottom:0;" onclick="unduhLaporanJPG()">⬇️ Unduh Gambar Laporan (.JPG)</button>
    `, { onBack: () => bukaMenuEkspor() });
  } catch (err) {
    hideLoading();
    alert('Gagal membuat pratinjau JPG: ' + err.message);
  }
}

function setZoomLaporanJPG(pctVal) {
  reportJpgZoomPct = Math.min(300, Math.max(60, Number(pctVal) || 100));
  const img = document.getElementById('imgPreviewReportJpg');
  const rng = document.getElementById('rngZoomReportJpg');
  const btn = document.getElementById('btnResetZoomJpg');

  if (img) {
    const basePx = 340;
    img.style.width = Math.round(basePx * (reportJpgZoomPct / 100)) + 'px';
  }
  if (rng) rng.value = reportJpgZoomPct;
  if (btn) btn.textContent = reportJpgZoomPct + '%';
}

function ubahZoomLaporanJPG(delta) {
  setZoomLaporanJPG(reportJpgZoomPct + delta);
}

function unduhLaporanJPG() {
  if (!reportJpgDataUrl) return;
  fetch(reportJpgDataUrl)
    .then(r => r.blob())
    .then(blob => {
      const cleanKls = (state.kelas || 'Kelas').replace(/[^a-zA-Z0-9]/g, '_');
      unduhManualBlob(blob, `Laporan_Hafalan_${cleanKls}_${currentDate}.jpg`, '🖼️ Laporan JPG berhasil diunduh!');
    });
}

// ==========================================
// EKSPOR PDF RESMI (A4 / F4 ANTI-TERPOTONG BARIS)
// ==========================================
async function eksporLaporanPDF(paperType = 'a4', orientation = 'landscape') {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('Pustaka PDF belum siap. Periksa koneksi internet Anda.');
    return;
  }

  showLoading('Menyusun dokumen PDF anti-terpotong...');
  try {
    const stage = document.getElementById('exportStage');
    stage.innerHTML = bangunHtmlLembarLaporan();

    const qrHolder = document.getElementById('reportQrHolder');
    if (qrHolder && typeof QRCode !== 'undefined') {
      new QRCode(qrHolder, {
        text: `JURNAL-HAFALAN|${state.sekolah || ''}|${state.kelas || ''}|${currentDate}`,
        width: 58,
        height: 58
      });
    }

    await new Promise(r => setTimeout(r, 180));
    const sheetEl = document.getElementById('printableReportSheet');
    const sheetRect = sheetEl.getBoundingClientRect();

    // Kumpulkan posisi Y batas bawah setiap baris santri agar pemotongan halaman tidak membelah teks
    const rowBottoms = Array.from(sheetEl.querySelectorAll('tr.rep-student-row')).map(tr => {
      const r = tr.getBoundingClientRect();
      return (r.bottom - sheetRect.top) * 2; // dikali 2 karena html2canvas scale: 2
    });

    const fullCanvas = await html2canvas(sheetEl, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true
    });
    stage.innerHTML = '';

    const { jsPDF } = window.jspdf;
    const formatSize = paperType === 'f4' ? [215, 330] : 'a4';
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: formatSize
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 8;
    const usableW = pageW - margin * 2;
    const usableH = pageH - margin * 2;

    const pxPerMm = fullCanvas.width / usableW;
    const maxSlicePxH = Math.floor(usableH * pxPerMm);

    let sliceStartY = 0;
    let pageIndex = 0;

    while (sliceStartY < fullCanvas.height) {
      let targetEndY = Math.min(fullCanvas.height, sliceStartY + maxSlicePxH);

      if (targetEndY < fullCanvas.height) {
        const safeBreaks = rowBottoms.filter(y => y > sliceStartY + 120 && y <= targetEndY);
        if (safeBreaks.length > 0) {
          targetEndY = safeBreaks[safeBreaks.length - 1];
        }
      }

      const sliceH = Math.max(10, Math.round(targetEndY - sliceStartY));
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = fullCanvas.width;
      sliceCanvas.height = sliceH;
      const sCtx = sliceCanvas.getContext('2d');
      sCtx.fillStyle = '#ffffff';
      sCtx.fillRect(0, 0, sliceCanvas.width, sliceH);
      sCtx.drawImage(fullCanvas, 0, sliceStartY, fullCanvas.width, sliceH, 0, 0, fullCanvas.width, sliceH);

      const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.92);
      const renderedMmH = sliceH / pxPerMm;

      if (pageIndex > 0) pdf.addPage();
      pdf.addImage(sliceImg, 'JPEG', margin, margin, usableW, renderedMmH);

      sliceStartY = targetEndY;
      pageIndex++;
    }

    const pdfBlob = pdf.output('blob');
    const cleanKls = (state.kelas || 'Kelas').replace(/[^a-zA-Z0-9]/g, '_');
    hideLoading();
    unduhManualBlob(pdfBlob, `Laporan_Hafalan_${cleanKls}_${currentDate}.pdf`, '📄 Dokumen PDF resmi berhasil diunduh!');
  } catch (err) {
    hideLoading();
    alert('Gagal membuat PDF: ' + err.message);
  }
}

// ==========================================
// EKSPOR CSV EXCEL & SALIN RINGKASAN WHATSAPP
// ==========================================
function eksporRekapCsvKelas() {
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const attMap = dayRec.attendance || {};
  const cols = getAllCols();

  const header = ['No', 'Nama Santri', 'Kehadiran', ...cols.map(c => `${c.surahName} (${c.rangeStr})`), 'Capaian (%)'];
  const rows = [header];

  (state.students || []).forEach((st, idx) => {
    const pct = hitungPersen(st.id, marks, cols.length);
    const att = attMap[st.id] || 'H';
    const colVals = cols.map(c => {
      const v = marks[`${st.id}_${c.surahId}_${c.rIdx}`] || '';
      return MARK_SYMBOL[v] || '-';
    });
    rows.push([idx + 1, st.name, att, ...colVals, `${pct}%`]);
  });

  const csvStr = '\uFEFF' + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
  const cleanKls = (state.kelas || 'Kelas').replace(/[^a-zA-Z0-9]/g, '_');
  unduhManualBlob(blob, `Rekap_Kelas_${cleanKls}_${currentDate}.csv`, '📊 File Excel/CSV berhasil diunduh!');
}

function salinRingkasanWhatsApp() {
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const cols = getAllCols();
  const pKelas = parseKelasValue(state.kelas);
  const infoKelas = formatKelasLengkap(pKelas.tingkat, pKelas.rombel);

  const lines = [
    `*LAPORAN HAFALAN AL-QUR'AN*`,
    `🏫 ${state.sekolah || '-'}`,
    `📚 ${infoKelas.labelLansia}`,
    `👨‍🏫 Pembimbing: ${state.guru || '-'}`,
    `📅 Tanggal: ${formatTanggalIndo(currentDate)}`,
    `--------------------------------`
  ];

  (state.students || []).forEach((st, idx) => {
    const pct = hitungPersen(st.id, marks, cols.length);
    const icon = (cols.length > 0 && pct === 100) ? '👑' : pct >= 75 ? '🌟' : '📖';
    lines.push(`${idx + 1}. ${st.name} — *${pct}%* ${icon}`);
  });

  const text = lines.join('\n');
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('💬 Ringkasan laporan disalin! Siap tempel ke WhatsApp.', 'online');
    });
  } else {
    alert(text);
  }
}

// ==========================================
// PIAGAM PENGHARGAAN MUMTAZ / RAPOR SANTRI (MENUNGGU TTD SIAP)
// ==========================================
let piagamDataUrl = '';

async function bukaPratinjauPiagamMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;

  showLoading('Menyiapkan Piagam & memuat tanda tangan...');
  try {
    const cols = getAllCols();
    const dayRec = ensureDayHistory(currentDate);
    const pct = hitungPersen(st.id, dayRec.marks || {}, cols.length);
    const done = hitungTuntasCount(st.id, dayRec.marks || {});
    const isMumtaz = cols.length > 0 && pct === 100;

    const pKelas = parseKelasValue(state.kelas);
    const infoKelas = formatKelasLengkap(pKelas.tingkat, pKelas.rombel);

    // Tunggu pemuatan seluruh gambar (Logo, Foto Santri, TTD Kepsek, TTD Guru) hingga siap
    const [logoImg, studentImg, ttdKepsekImg, ttdGuruImg] = await Promise.all([
      loadImageSafe(localMedia.logo || ''),
      loadImageSafe(getStudentPhotoSrc(st)),
      loadImageSafe(localMedia.ttdKepsek || ''),
      loadImageSafe(localMedia.ttdGuru || '')
    ]);

    const W = 1200;
    const H = 850;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    // Latar belakang krem elegan
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#fffdf7');
    bgGrad.addColorStop(0.5, '#ffffff');
    bgGrad.addColorStop(1, '#fef9e7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Bingkai ganda emas & biru/zamrud
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(44, 44, W - 88, H - 88);

    // Logo sekolah di atas tengah
    let topCursorY = 82;
    if (logoImg) {
      ctx.drawImage(logoImg, W / 2 - 36, topCursorY, 72, 72);
      topCursorY += 86;
    } else {
      topCursorY += 16;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText((state.sekolah || 'LEMBAGA PENDIDIKAN AL-QUR\'AN').toUpperCase(), W / 2, topCursorY + 14);

    topCursorY += 54;
    ctx.fillStyle = isMumtaz ? '#b45309' : '#0369a1';
    ctx.font = '900 38px Georgia, serif';
    ctx.fillText(isMumtaz ? 'PIAGAM KELULUSAN MUMTAZ' : 'SERTIFIKAT CAPAIAN TAHFIDZ', W / 2, topCursorY);

    topCursorY += 34;
    ctx.fillStyle = '#475569';
    ctx.font = '600 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Diberikan sebagai bentuk apresiasi atas ketekunan menghafal Al-Qur\'an kepada:', W / 2, topCursorY);

    // Foto / Avatar Santri jika ada
    topCursorY += 24;
    if (studentImg) {
      const avSize = 96;
      const avX = W / 2 - avSize / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, topCursorY + avSize / 2, avSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(studentImg, avX, topCursorY, avSize, avSize);
      ctx.restore();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(W / 2, topCursorY + avSize / 2, avSize / 2, 0, Math.PI * 2);
      ctx.stroke();

      topCursorY += avSize + 36;
    } else {
      topCursorY += 34;
    }

    // Nama Santri
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(st.name, W / 2, topCursorY);

    // Garis bawah nama
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 260, topCursorY + 12);
    ctx.lineTo(W / 2 + 260, topCursorY + 12);
    ctx.stroke();

    // Keterangan Kelas & Capaian
    topCursorY += 44;
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 20px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${infoKelas.labelLansia}`, W / 2, topCursorY);

    topCursorY += 34;
    const surahNames = (state.surahs || []).map(s => s.name).join(', ');
    const ringkasSurah = surahNames.length > 78 ? surahNames.slice(0, 75) + '...' : (surahNames || 'Target Hafalan Kelas');
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 21px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`Predikat Capaian: ${pct}% (${done} dari ${cols.length} Blok Ayat Tuntas)`, W / 2, topCursorY);

    topCursorY += 28;
    ctx.fillStyle = '#64748b';
    ctx.font = '600 16px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`Materi Target: ${ringkasSurah}`, W / 2, topCursorY);

    // Blok Tanda Tangan Kiri (Kepala Madrasah) & Kanan (Guru Pembimbing)
    const sigBaseY = H - 185;
    const leftX = 290;
    const rightX = W - 290;
    const kotaTgl = `${state.kota ? state.kota + ', ' : ''}${formatTanggalIndo(currentDate)}`;

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 17px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Mengetahui,', leftX, sigBaseY);
    ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Kepala Madrasah / Mudir', leftX, sigBaseY + 24);

    ctx.font = '600 17px "Segoe UI", Arial, sans-serif';
    ctx.fillText(kotaTgl, rightX, sigBaseY);
    ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Guru Pembimbing', rightX, sigBaseY + 24);

    // Gambar TTD Kepala Madrasah jika ada
    if (ttdKepsekImg) {
      const ratio = Math.min(180 / ttdKepsekImg.width, 74 / ttdKepsekImg.height);
      const dw = ttdKepsekImg.width * ratio;
      const dh = ttdKepsekImg.height * ratio;
      ctx.drawImage(ttdKepsekImg, leftX - dw / 2, sigBaseY + 30, dw, dh);
    }

    // Gambar TTD Guru Pembimbing jika ada
    if (ttdGuruImg) {
      const ratio = Math.min(180 / ttdGuruImg.width, 74 / ttdGuruImg.height);
      const dw = ttdGuruImg.width * ratio;
      const dh = ttdGuruImg.height * ratio;
      ctx.drawImage(ttdGuruImg, rightX - dw / 2, sigBaseY + 30, dw, dh);
    }

    // Nama Kepala Madrasah & Guru di bawah TTD
    const nameLineY = sigBaseY + 118;
    ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText(state.kepsek || '........................................', leftX, nameLineY);
    ctx.fillText(state.guru || '........................................', rightX, nameLineY);

    // Watermark halus
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Jurnal Hafalan Pro • Dikembangkan oleh Ali Akbar', W / 2, H - 54);

    piagamDataUrl = c.toDataURL('image/jpeg', 0.94);
    hideLoading();

    showModal(`🏅 Piagam Santri • ${st.name}`, `
      <div style="background:#cbd5e1; padding:8px; border-radius:12px; margin-bottom:10px; text-align:center;">
        <img src="${piagamDataUrl}" alt="Piagam Santri" style="width:100%; height:auto; border-radius:8px; box-shadow:0 4px 16px rgba(0,0,0,0.2);">
      </div>
      <button type="button" class="btn gold" style="margin-bottom:0;" onclick="unduhPiagamMuridJPG(${st.id})">⬇️ Unduh Piagam (.JPG HD)</button>
    `, { onBack: () => bukaProfilLengkapMurid(st.id) });
  } catch (err) {
    hideLoading();
    alert('Gagal membuat piagam: ' + err.message);
  }
}

function unduhPiagamMuridJPG(stId) {
  if (!piagamDataUrl) return;
  const st = (state.students || []).find(s => s.id === stId);
  const cleanName = (st ? st.name : 'Santri').replace(/[^a-zA-Z0-9]/g, '_');
  fetch(piagamDataUrl)
    .then(r => r.blob())
    .then(blob => {
      unduhManualBlob(blob, `Piagam_Tahfidz_${cleanName}.jpg`, '🏅 Piagam santri berhasil diunduh!');
    });
}
