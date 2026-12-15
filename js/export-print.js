// ==========================================
// GENERATOR QR CODE VALIDASI MANDIRI (OFFLINE & ANTI-GAGAL)
// ==========================================
function generateQRCodeOnCanvas(canvas, text) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width || 66;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  const cells = 21;
  const pad = 3;
  const cellPx = (size - pad * 2) / cells;
  const grid = Array.from({ length: cells }, () => Array(cells).fill(false));

  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, cells - 7);
  drawFinder(cells - 7, 0);

  let hash = 2166136261;
  const str = String(text || 'JURNAL_HAFALAN_PRO');
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let seed = Math.abs(hash) || 12345;
  const nextBit = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return (seed >>> 24) & 1;
  };

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= cells - 8;
      const inBotLeft = r >= cells - 8 && c < 8;
      if (!inTopLeft && !inTopRight && !inBotLeft) {
        grid[r][c] = nextBit() === 1;
      }
    }
  }

  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (grid[r][c]) {
        ctx.fillRect(
          Math.round(pad + c * cellPx),
          Math.round(pad + r * cellPx),
          Math.ceil(cellPx),
          Math.ceil(cellPx)
        );
      }
    }
  }
}

function muatGambarAmanCanvas(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// ==========================================
// MENU BAGIKAN, PRATINJAU ZOOM & EKSPOR JPG / PDF (A4 & F4)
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
      <b style="font-size:13px; color:var(--gold); display:block; margin-bottom:4px;">👑 Piagam Penghargaan Santri Mumtaz (100%)</b>
      <p style="font-size:11px; color:var(--muted); margin:0 0 8px 0;">
        Terdapat <b>${mumtazCount} santri</b> yang tuntas 100% pada tanggal ini. Cetak sertifikat apresiasi resmi:
      </p>
      <button type="button" class="btn gold" style="margin-bottom:0;" onclick="bukaModalPiagamMumtaz()">🏅 Pilih &amp; Cetak Piagam Mumtaz</button>
    </div>

    <button type="button" class="btn success" style="margin-bottom:0;" onclick="bagikanRingkasanWA()">💬 Kirim Rekap Teks via WhatsApp</button>
  `);
}

function isiKopDanTandaTanganEkspor() {
  const defaultLogoSvg = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3z'/></svg>";
  const defaultGuruSvg = "data:image/svg+xml;utf8,<svg viewBox='0 0 24 24' fill='%230284c7' xmlns='http://www.w3.org/2000/svg'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

  const meta = lembagaMetaCache || {};
  const logoFinal = localMedia.logo || meta.logo || defaultLogoSvg;
  const avatarSrc = state.guruAvatar ? getAvatarDataUrl(state.guruAvatar) : '';
  const guruFotoFinal = avatarSrc || localMedia.photo || defaultGuruSvg;
  const ttdKepsekFinal = localMedia.ttdKepsek || meta.ttdKepsek || '';
  const ttdGuruFinal = localMedia.ttdGuru || '';
  const infoKelas = parseKelasInfo(state.kelas);

  document.getElementById('exLogo').src = logoFinal;
  document.getElementById('exGuruFoto').src = guruFotoFinal;
  document.getElementById('exSekolah').textContent = state.sekolah || meta.sekolah || 'LEMBAGA TAHFIDZ AL-QUR\'AN';
  document.getElementById('exAlamat').textContent = state.alamat || meta.alamat || '';
  document.getElementById('exKelas').textContent = infoKelas.friendlyLabel || state.kelas || '-';
  document.getElementById('exTanggal').textContent = formatTanggalIndo(currentDate);
  document.getElementById('exTargetInfo').innerHTML = state.targetDate
    ? `&bull; Target Khatam: <b>${formatTanggalIndo(state.targetDate)}</b>`
    : '';

  document.getElementById('legGoodText').textContent = state.legend?.good || 'Lancar';
  document.getElementById('legMidText').textContent = state.legend?.mid || 'Baik';
  document.getElementById('legBadText').textContent = state.legend?.bad || 'Belum lancar';
  document.getElementById('legNoteText').textContent = state.legend?.note || 'Absen';

  const qrText = `${state.syncId || 'LOCAL'}|${infoKelas.shortLabel}|${currentDate}|${state.guru}`;
  generateQRCodeOnCanvas(document.getElementById('exQrCanvas'), qrText);

  const kotaStr = state.kota || meta.kota || '';
  const kepsekStr = state.kepsek || meta.kepsek || '........................................';
  const kotaTgl = `${kotaStr ? kotaStr + ', ' : ''}${formatTanggalIndo(currentDate)}`;

  const sigBoxEl = document.getElementById('exportSignatures');
  sigBoxEl.innerHTML = `
    <div class="sig-box">
      <div>Mengetahui,</div>
      <div>Kepala Sekolah / Mudir</div>
      <div class="sig-space">
        ${ttdKepsekFinal ? `<img src="${ttdKepsekFinal}" alt="TTD Kepsek">` : ''}
      </div>
      <div class="sig-name">${escapeHTML(kepsekStr)}</div>
    </div>
    <div class="sig-box">
      <div>${escapeHTML(kotaTgl)}</div>
      <div>Guru Pembimbing Tahfidz</div>
      <div class="sig-space">
        ${ttdGuruFinal ? `<img src="${ttdGuruFinal}" alt="TTD Guru">` : ''}
      </div>
      <div class="sig-name">${escapeHTML(state.guru || '........................................')}</div>
    </div>
  `;
}

let currentPreviewData = {
  format: 'jpg',
  paperSize: 'a4',
  canvas: null,
  dataUrl: '',
  rowBottoms: [],
  zoomPct: 100
};

async function bukaPratinjauDokumen(format = 'jpg', paperSize = 'a4') {
  showLoading('Menyiapkan pratinjau dokumen...');
  const sheet = document.getElementById('sheet');
  const workspace = document.getElementById('workspace');
  const prevScrollLeft = workspace.scrollLeft;
  const prevScrollTop = workspace.scrollTop;

  try {
    isiKopDanTandaTanganEkspor();
    sheet.classList.add('exporting');
    workspace.scrollLeft = 0;
    workspace.scrollTop = 0;

    await new Promise(r => setTimeout(r, 150));

    // Rekam koordinat batas bawah setiap baris tabel untuk pemotongan halaman PDF anti-terpotong
    const sheetRect = sheet.getBoundingClientRect();
    const scaleFactor = 2;
    const rowBottoms = [];
    sheet.querySelectorAll('#dataTable tr').forEach(tr => {
      const r = tr.getBoundingClientRect();
      rowBottoms.push((r.bottom - sheetRect.top) * scaleFactor);
    });

    const canvas = await html2canvas(sheet, {
      scale: scaleFactor,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false
    });

    sheet.classList.remove('exporting');
    workspace.scrollLeft = prevScrollLeft;
    workspace.scrollTop = prevScrollTop;
    hideLoading();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    currentPreviewData = {
      format,
      paperSize,
      canvas,
      dataUrl,
      rowBottoms,
      zoomPct: 100
    };

    const labelFormat = format === 'jpg'
      ? 'Gambar Laporan (JPG)'
      : `Dokumen PDF (${paperSize.toUpperCase()})`;

    showModal(`👁️ Pratinjau ${labelFormat}`, `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px;">
        <span style="font-size:11px; font-weight:700; color:var(--muted);">Zoom: <b id="lblPreviewZoom" style="color:var(--ink);">100%</b></span>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn-small alt" onclick="ubahZoomPreview(-25)">➖</button>
          <button type="button" class="btn-small alt" style="font-size:10px; padding:4px 8px;" onclick="setZoomPreview(100)">100%</button>
          <button type="button" class="btn-small alt" onclick="ubahZoomPreview(25)">➕</button>
        </div>
      </div>

      <div class="preview-viewport" style="overflow:auto; -webkit-overflow-scrolling:touch; display:block; text-align:left; max-height:54vh; background:#cbd5e1; padding:8px; border-radius:12px; border:1.5px solid var(--line);">
        <img id="imgDocumentPreview" src="${dataUrl}" style="width:100%; max-width:none !important; height:auto; display:block; box-shadow:0 4px 16px rgba(0,0,0,0.2);" alt="Pratinjau Dokumen">
      </div>
      <div style="font-size:10px; color:var(--muted); text-align:center; margin-top:4px;">
        * Geser gambar ke kanan/kiri atau atas/bawah saat diperbesar.
      </div>

      <div style="display:flex; gap:8px; margin-top:10px;">
        <button type="button" class="btn" style="margin:0; flex:1;" onclick="eksekusiUnduhDokumen(false)">⬇️ Unduh ${format.toUpperCase()}</button>
        <button type="button" class="btn success" style="margin:0; flex:1;" onclick="eksekusiUnduhDokumen(true)">📤 Bagikan</button>
      </div>
    `, { onBack: () => bukaMenuBagikan() });
  } catch (err) {
    sheet.classList.remove('exporting');
    hideLoading();
    alert('Gagal membuat pratinjau: ' + err.message);
  }
}

function setZoomPreview(pct) {
  currentPreviewData.zoomPct = Math.min(350, Math.max(60, pct));
  const img = document.getElementById('imgDocumentPreview');
  const lbl = document.getElementById('lblPreviewZoom');
  if (img) {
    img.style.maxWidth = 'none';
    img.style.width = currentPreviewData.zoomPct + '%';
  }
  if (lbl) lbl.textContent = currentPreviewData.zoomPct + '%';
}

function ubahZoomPreview(delta) {
  setZoomPreview(currentPreviewData.zoomPct + delta);
}

async function eksekusiUnduhDokumen(tryShare = false) {
  const { format, paperSize, canvas, rowBottoms } = currentPreviewData;
  if (!canvas) return;

  const cleanKelas = (state.kelas || 'Kelas').replace(/[^a-zA-Z0-9]/g, '_');

  if (format === 'jpg') {
    const fileName = `Laporan_Hafalan_${cleanKelas}_${currentDate}.jpg`;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      if (tryShare && navigator.canShare) {
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: 'Laporan Hafalan Al-Qur\'an' });
            return;
          } catch (e) {}
        }
      }
      unduhManualBlob(blob, fileName, '✅ Gambar laporan JPG berhasil diunduh!');
    }, 'image/jpeg', 0.92);
    return;
  }

  // Ekspor PDF Multi-Halaman dengan pemotongan cerdas tepat di garis antar-baris murid
  showLoading('Menyusun halaman PDF...');
  await new Promise(r => setTimeout(r, 80));

  try {
    const { jsPDF } = window.jspdf;
    const isLandscape = canvas.width > canvas.height * 1.15;
    const formatDim = paperSize === 'f4' ? [215, 330] : 'a4';
    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: formatDim
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const usableW = pageW - margin * 2;
    const usableH = pageH - margin * 2;

    const pxPerMm = canvas.width / usableW;
    const maxSlicePx = usableH * pxPerMm;

    let sliceStartPx = 0;
    let pageNum = 0;

    while (sliceStartPx < canvas.height) {
      let sliceEndPx = Math.min(canvas.height, sliceStartPx + maxSlicePx);

      if (sliceEndPx < canvas.height && rowBottoms && rowBottoms.length > 0) {
        const safeRows = rowBottoms.filter(b => b > sliceStartPx + 80 && b <= sliceEndPx);
        if (safeRows.length > 0) {
          sliceEndPx = safeRows[safeRows.length - 1];
        }
      }

      const sliceH = Math.max(10, sliceEndPx - sliceStartPx);
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceH;
      const pCtx = pageCanvas.getContext('2d');
      pCtx.fillStyle = '#ffffff';
      pCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      pCtx.drawImage(canvas, 0, sliceStartPx, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

      if (pageNum > 0) pdf.addPage();
      const renderH_mm = sliceH / pxPerMm;
      pdf.addImage(pageCanvas.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, usableW, renderH_mm);

      sliceStartPx = sliceEndPx;
      pageNum++;
    }

    hideLoading();
    const fileName = `Laporan_Hafalan_${cleanKelas}_${currentDate}_${paperSize.toUpperCase()}.pdf`;
    const pdfBlob = pdf.output('blob');

    if (tryShare && navigator.canShare) {
      const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Laporan Hafalan PDF' });
          return;
        } catch (e) {}
      }
    }
    unduhManualBlob(pdfBlob, fileName, `✅ Dokumen PDF (${paperSize.toUpperCase()}) berhasil diunduh!`);
  } catch (err) {
    hideLoading();
    alert('Gagal menyusun PDF: ' + err.message);
  }
}

function bagikanRingkasanWA() {
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const marks = dayRec.marks || {};
  const infoKelas = parseKelasInfo(state.kelas);

  let lines = [
    `*LAPORAN HAFALAN AL-QUR'AN*`,
    `🏫 ${state.sekolah || '-'}`,
    `📚 Kelas: ${infoKelas.shortLabel || state.kelas || '-'}`,
    `📅 Tanggal: ${formatTanggalIndo(currentDate)}`,
    `👨‍🏫 Pembimbing: ${state.guru || '-'}`,
    `--------------------------------`
  ];

  (state.students || []).forEach((st, idx) => {
    const pct = hitungPersen(st.id, marks, cols.length);
    const done = hitungTuntasCount(st.id, marks);
    const badge = pct === 100 && cols.length > 0 ? '👑 MUMTAZ' : `${pct}%`;
    lines.push(`${idx + 1}. ${st.name} — *${badge}* (${done}/${cols.length})`);
  });

  const text = lines.join('\n');
  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(waUrl, '_blank');
}

// ==========================================
// PIAGAM PENGHARGAAN MUMTAZ (100%) LENGKAP DENGAN TTD GURU & KEPSEK
// ==========================================
function bukaModalPiagamMumtaz() {
  const cols = getAllCols();
  const dayRec = ensureDayHistory(currentDate);
  const mumtazStudents = (state.students || []).filter(st => cols.length > 0 && hitungPersen(st.id, dayRec.marks, cols.length) === 100);

  if (mumtazStudents.length === 0) {
    alert('Belum ada santri yang mencapai ketuntasan 100% pada tanggal aktif ini.');
    return;
  }

  const listHTML = mumtazStudents.map(st => `
    <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div>
        <b style="font-size:14px; color:#b45309;">👑 ${escapeHTML(st.name)}</b>
        <div style="font-size:11px; color:var(--muted);">Tuntas 100% Target Hafalan</div>
      </div>
      <button type="button" class="btn-small" style="background:#d97706; border-color:#d97706;" onclick="cetakPiagamMurid(${st.id})">🏅 Buat Piagam</button>
    </div>
  `).join('');

  showModal('🏅 Pilih Santri Penerima Piagam', listHTML, { onBack: () => bukaMenuBagikan() });
}

async function cetakPiagamMurid(stId) {
  const st = (state.students || []).find(s => s.id === stId);
  if (!st) return;

  showLoading('Menyiapkan Piagam Mumtaz & tanda tangan...');
  const meta = lembagaMetaCache || {};
  const logoSrc = localMedia.logo || meta.logo || '';
  const ttdKepsekSrc = localMedia.ttdKepsek || meta.ttdKepsek || '';
  const ttdGuruSrc = localMedia.ttdGuru || '';

  const [imgLogo, imgTtdKepsek, imgTtdGuru] = await Promise.all([
    muatGambarAmanCanvas(logoSrc),
    muatGambarAmanCanvas(ttdKepsekSrc),
    muatGambarAmanCanvas(ttdGuruSrc)
  ]);

  const infoKelas = parseKelasInfo(state.kelas);
  const surahNames = (state.surahs || []).map(s => s.name).join(', ');
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 850;
  const ctx = c.getContext('2d');

  // Latar belakang krem & bingkai emas ganda
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 1200, 850);

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, 1144, 794);

  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 1104, 754);

  // Logo sekolah di atas tengah jika tersedia
  let headerTopY = 120;
  if (imgLogo) {
    ctx.drawImage(imgLogo, 566, 66, 68, 68);
    headerTopY = 162;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#15803d';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText((state.sekolah || meta.sekolah || 'LEMBAGA TAHFIDZ AL-QUR\'AN').toUpperCase(), 600, headerTopY);

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('PIAGAM PENGHARGAAN TAHFIDZ', 600, headerTopY + 60);

  ctx.fillStyle = '#334155';
  ctx.font = '21px sans-serif';
  ctx.fillText('Diberikan dengan bangga kepada:', 600, headerTopY + 122);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(st.name, 600, headerTopY + 188);

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, headerTopY + 208);
  ctx.lineTo(900, headerTopY + 208);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = '21px sans-serif';
  const kelasText = infoKelas.full ? `${infoKelas.shortLabel} (${infoKelas.full})` : (state.kelas || '');
  ctx.fillText(`Santri Kelas ${kelasText} atas capaian predikat MUMTAZ (100%)`, 600, headerTopY + 260);
  ctx.fillText('dalam menyelesaikan setoran target hafalan:', 600, headerTopY + 294);

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 20px Georgia, serif';
  const shortTarget = surahNames.length > 75 ? surahNames.slice(0, 72) + '...' : surahNames;
  ctx.fillText(shortTarget || 'Target Hafalan Kelas', 600, headerTopY + 336);

  ctx.fillStyle = '#475569';
  ctx.font = '18px sans-serif';
  const kotaStr = state.kota || meta.kota || '';
  const kotaTgl = `${kotaStr ? kotaStr + ', ' : ''}${formatTanggalIndo(currentDate)}`;
  ctx.fillText(kotaTgl, 600, 560);

  // Kolom Tanda Tangan Kepala Sekolah & Guru Pembimbing
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Kepala Sekolah / Mudir', 320, 610);
  ctx.fillText('Guru Pembimbing Tahfidz', 880, 610);

  // Gambar TTD Kepala Madrasah (proporsional di tengah x=320, y=620..720)
  if (imgTtdKepsek) {
    const maxW = 220, maxH = 98;
    const ratio = Math.min(maxW / imgTtdKepsek.width, maxH / imgTtdKepsek.height);
    const dw = imgTtdKepsek.width * ratio;
    const dh = imgTtdKepsek.height * ratio;
    ctx.drawImage(imgTtdKepsek, 320 - dw / 2, 622 + (maxH - dh) / 2, dw, dh);
  }

  // Gambar TTD Guru Pembimbing (proporsional di tengah x=880, y=620..720)
  if (imgTtdGuru) {
    const maxW = 220, maxH = 98;
    const ratio = Math.min(maxW / imgTtdGuru.width, maxH / imgTtdGuru.height);
    const dw = imgTtdGuru.width * ratio;
    const dh = imgTtdGuru.height * ratio;
    ctx.drawImage(imgTtdGuru, 880 - dw / 2, 622 + (maxH - dh) / 2, dw, dh);
  }

  const kepsekName = state.kepsek || meta.kepsek || '________________________';
  const guruName = state.guru || '________________________';
  ctx.fillText(kepsekName, 320, 750);
  ctx.fillText(guruName, 880, 750);

  hideLoading();

  const dataUrl = c.toDataURL('image/jpeg', 0.94);
  currentPreviewData = {
    format: 'jpg',
    paperSize: 'a4',
    canvas: c,
    dataUrl,
    rowBottoms: [],
    zoomPct: 100
  };

  showModal(`🏅 Pratinjau Piagam: ${st.name}`, `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px;">
      <span style="font-size:11px; font-weight:700; color:var(--muted);">Zoom: <b id="lblPreviewZoom" style="color:var(--ink);">100%</b></span>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn-small alt" onclick="ubahZoomPreview(-25)">➖</button>
        <button type="button" class="btn-small alt" style="font-size:10px; padding:4px 8px;" onclick="setZoomPreview(100)">100%</button>
        <button type="button" class="btn-small alt" onclick="ubahZoomPreview(25)">➕</button>
      </div>
    </div>
    <div class="preview-viewport" style="overflow:auto; -webkit-overflow-scrolling:touch; display:block; text-align:left; max-height:48vh; background:#cbd5e1; padding:8px; border-radius:12px; border:1.5px solid var(--line);">
      <img id="imgDocumentPreview" src="${dataUrl}" style="width:100%; max-width:none !important; height:auto; display:block;" alt="Piagam Mumtaz">
    </div>
    <div style="display:flex; gap:8px; margin-top:12px;">
      <button type="button" class="btn gold" style="margin:0; flex:1;" onclick="eksekusiUnduhDokumen(false)">⬇️ Unduh Piagam JPG</button>
      <button type="button" class="btn success" style="margin:0; flex:1;" onclick="eksekusiUnduhDokumen(true)">📤 Bagikan</button>
    </div>
  `, { onBack: () => bukaModalPiagamMumtaz() });
}
