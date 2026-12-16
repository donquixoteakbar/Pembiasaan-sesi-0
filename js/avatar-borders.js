// ==========================================
// BINGKAI AVATAR ANIMASI (ALA AVATAR BORDER GAME)
// 11 desain berkategori: perempuan / laki-laki / universal.
// Guru & tiap murid bisa memilih bingkai sendiri; tersimpan di
// state.bingkaiGuru (guru) dan student.bingkai (murid) → ikut tersinkron cloud.
// ==========================================

const AVATAR_BORDERS = [
  { id: 'bunga_mekar',    nama: 'Bunga Mekar',     kategori: 'perempuan' },
  { id: 'kupu_rosa',      nama: 'Kupu-Kupu Rosa',  kategori: 'perempuan' },
  { id: 'permata_pink',   nama: 'Permata Pink',    kategori: 'perempuan' },
  { id: 'petir_biru',     nama: 'Petir Biru',      kategori: 'laki-laki' },
  { id: 'api_biru',       nama: 'Api Ungu',        kategori: 'laki-laki' },
  { id: 'baja_emas',      nama: 'Baja Emas',       kategori: 'laki-laki' },
  { id: 'lebah_madu',     nama: 'Lebah Madu',      kategori: 'universal' },
  { id: 'bintang_jatuh',  nama: 'Bintang Jatuh',   kategori: 'universal' },
  { id: 'aurora',         nama: 'Aurora',          kategori: 'universal' },
  { id: 'pelangi_pastel', nama: 'Pelangi Pastel',  kategori: 'universal' },
  { id: 'bulan_kristal',  nama: 'Bulan Kristal',   kategori: 'universal' }
];

// SVG hiasan kecil (tanpa emoji, murni vektor ringan)
function avbSvg(id) {
  const s = {
    flower: '<svg viewBox="0 0 24 24" width="14" height="14"><g fill="#ff8fc7"><ellipse cx="12" cy="6" rx="3.4" ry="4.6"/><ellipse cx="12" cy="18" rx="3.4" ry="4.6"/><ellipse cx="6" cy="12" rx="4.6" ry="3.4"/><ellipse cx="18" cy="12" rx="4.6" ry="3.4"/></g><circle cx="12" cy="12" r="3.4" fill="#ffd54d"/></svg>',
    bee: '<svg viewBox="0 0 24 24" width="13" height="13"><ellipse cx="9" cy="8" rx="3.4" ry="2.4" fill="#bfe3ff" opacity="0.92"/><ellipse cx="15" cy="8" rx="3.4" ry="2.4" fill="#bfe3ff" opacity="0.92"/><ellipse cx="12" cy="14" rx="6" ry="4.6" fill="#ffcf33"/><rect x="8" y="10.5" width="8" height="2" fill="#4a3200" opacity="0.85"/><rect x="7.5" y="14" width="9" height="2" fill="#4a3200" opacity="0.85"/><circle cx="6.4" cy="13" r="1.7" fill="#3a2b00"/></svg>',
    butterfly: '<svg viewBox="0 0 24 24" width="13" height="13"><ellipse cx="7.4" cy="9" rx="5.4" ry="4.4" fill="#ff7fb0"/><ellipse cx="16.6" cy="9" rx="5.4" ry="4.4" fill="#ffb3d9"/><ellipse cx="8.4" cy="15.4" rx="4.2" ry="3.2" fill="#ff9cc4"/><ellipse cx="15.6" cy="15.4" rx="4.2" ry="3.2" fill="#ff7fb0"/><rect x="11.2" y="7" width="1.6" height="10" rx="0.8" fill="#7a3b5c"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="11" height="11"><path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4z" fill="#ffe98a"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="11" height="11"><path d="M13 2L4 14h6l-1.6 8L19 9.6h-6.4z" fill="#7dd3fc"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 2c1 4-3 5.4-3 9a5 5 0 0010 0c0-2-1-3.4-2-4.6-.4 1.4-1.4 2-2.4 2C15.8 6.4 15 4 12 2z" fill="#f97316"/><path d="M12 9c.6 2-1.8 2.8-1.8 5a2.9 2.9 0 005.8 0c0-1.6-1.6-2.6-4-5z" fill="#facc15"/></svg>',
    gem: '<svg viewBox="0 0 24 24" width="11" height="11"><path d="M6 3h12l4 6-10 12L2 9z" fill="#f9a8d4"/><path d="M2 9h20M12 21L8 9l4-6 4 6z" stroke="#fff" stroke-width="1" fill="none" opacity="0.7"/></svg>',
    star5: '<svg viewBox="0 0 24 24" width="11" height="11"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17l-6.1 3.6 1.4-6.8L2.2 9.1l6.9-.8z" fill="#fde68a"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="#cbd5e1"/></svg>'
  };
  return s[id] || s.spark;
}

// Susunan hiasan per bingkai
const AVB_DECO_MAP = {
  bunga_mekar:    ['flower', 'flower', 'flower'],
  kupu_rosa:      ['butterfly', 'butterfly'],
  permata_pink:   ['gem', 'gem', 'gem'],
  petir_biru:     ['bolt', 'bolt', 'spark'],
  api_biru:       ['flame', 'flame'],
  baja_emas:      ['spark', 'spark', 'gem'],
  lebah_madu:     ['bee', 'flower'],
  bintang_jatuh:  ['spark', 'spark', 'star5'],
  aurora:         ['spark', 'spark'],
  pelangi_pastel: ['spark', 'star5', 'spark'],
  bulan_kristal:  ['moon', 'spark', 'spark']
};

function cariBingkai(borderId) {
  return AVATAR_BORDERS.find(b => b.id === borderId) || null;
}

// Membungkus HTML avatar (string <img> atau <div>) dengan bingkai animasi.
// Jika borderId kosong/tidak dikenal, kembalikan HTML asli (tanpa perubahan).
function bungkusAvatarBingkai(innerHtml, borderId, size = 48) {
  const def = cariBingkai(borderId);
  if (!def) return innerHtml;
  const r = Math.round(size / 2) + 8;
  const decos = (AVB_DECO_MAP[def.id] || []).map((svgId, i) => {
    const dur = (2.4 + i * 0.9).toFixed(1);
    return `<span class="avb-deco avb-d${i + 1}" style="animation-duration:${dur}s;">${avbSvg(svgId)}</span>`;
  }).join('');
  return `<span class="avb avb-${def.id}" style="--avb-size:${size}px; --avb-r:${r}px;">` +
    `<span class="avb-ring"></span>${decos}` +
    `<span class="avb-inner">${innerHtml}</span></span>`;
}

// Membungkus elemen <img> yang SUDAH ADA di DOM (idempoten) — untuk avatar guru di header.
function terapkanBingkaiKeElemen(imgEl, borderId, size = 40) {
  if (!imgEl || !imgEl.parentNode) return;
  const parent = imgEl.parentNode;
  const existing = imgEl.closest('.avb');
  const def = cariBingkai(borderId);

  if (!def) {
    // Lepas bingkai bila sebelumnya terpasang
    if (existing) {
      parent.insertBefore(imgEl, existing);
      existing.remove();
    }
    return;
  }

  if (existing) {
    existing.className = 'avb avb-' + def.id;
    return;
  }

  const r = Math.round(size / 2) + 8;
  const wrap = document.createElement('span');
  wrap.className = 'avb avb-' + def.id;
  wrap.style.setProperty('--avb-size', size + 'px');
  wrap.style.setProperty('--avb-r', r + 'px');

  const ring = document.createElement('span');
  ring.className = 'avb-ring';
  wrap.appendChild(ring);

  (AVB_DECO_MAP[def.id] || []).forEach((svgId, i) => {
    const d = document.createElement('span');
    d.className = 'avb-deco avb-d' + (i + 1);
    d.style.animationDuration = (2.4 + i * 0.9).toFixed(1) + 's';
    d.innerHTML = avbSvg(svgId);
    wrap.appendChild(d);
  });

  const inner = document.createElement('span');
  inner.className = 'avb-inner';
  wrap.appendChild(inner);
  parent.insertBefore(wrap, imgEl);
  inner.appendChild(imgEl);
}

// ============ PEMILIH BINGKAI ============

function bukaPemilihBingkai(target, targetId = null, onDone = null) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only): bingkai tidak dapat diubah.');
    return;
  }
  window._avbCtx = { target, targetId, onDone };
  renderPemilihBingkai();
}

function setKategoriBingkai(kat) {
  window._avbKategori = kat;
  const c = window._avbCtx || {};
  renderPemilihBingkai();
}

function renderPemilihBingkai() {
  const c = window._avbCtx || {};
  const kat = window._avbKategori || 'semua';
  const katLabel = { semua: 'Semua', perempuan: '👧 Perempuan', 'laki-laki': '👦 Laki-laki', universal: '🌟 Universal' };

  const pills = ['semua', 'perempuan', 'laki-laki', 'universal'].map(k =>
    `<button type="button" class="btn-small ${kat === k ? '' : 'alt'}" style="padding:4px 10px; font-size:11px;"
      onclick="setKategoriBingkai('${k}')">${katLabel[k]}</button>`
  ).join('');

  const preview = (borderId, letter) => bungkusAvatarBingkai(
    `<span style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#64748b,#334155);color:#fff;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center;">${letter}</span>`,
    borderId, 56
  );

  const list = AVATAR_BORDERS.filter(b => kat === 'semua' || b.kategori === kat);
  const itemsHTML = list.map(b => `
    <button type="button" class="avb-pick" onclick="pilihBingkaiItem('${b.id}')">
      ${preview(b.id, b.nama[0].toUpperCase())}
      <span class="avb-pick-nama">${escapeHTML(b.nama)}</span>
      <span class="avb-pick-kat">${b.kategori === 'perempuan' ? 'Perempuan' : b.kategori === 'laki-laki' ? 'Laki-laki' : 'Universal'}</span>
    </button>
  `).join('');

  const saatIni = c.target === 'guru' ? (state.bingkaiGuru || '') :
    ((state.students || []).find(s => s.id === c.targetId) || {}).bingkai || '';

  showModal('🎀 Pilih Bingkai Avatar', `
    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">${pills}</div>
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(104px, 1fr)); gap:8px;">
      <button type="button" class="avb-pick ${!saatIni ? 'active' : ''}" onclick="pilihBingkaiItem('')"
        style="${!saatIni ? 'border-color:var(--green); border-width:2px;' : ''}">
        <span style="width:56px;height:56px;border-radius:50%;border:2.5px dashed var(--muted);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:var(--muted);">Polos</span>
        <span class="avb-pick-nama">Tanpa Bingkai</span>
        <span class="avb-pick-kat">&nbsp;</span>
      </button>
      ${itemsHTML}
    </div>
    <p style="font-size:10.5px; color:var(--muted); margin:10px 0 0 0; text-align:center;">
      Bingkai tersimpan &amp; ikut tersinkron ke Cloud seperti data lainnya.
    </p>
  `);
}

function pilihBingkaiItem(borderId) {
  const c = window._avbCtx || {};
  if (c.target === 'guru') {
    state.bingkaiGuru = borderId || '';
  } else {
    const st = (state.students || []).find(s => s.id === c.targetId);
    if (!st) return;
    st.bingkai = borderId || '';
  }
  saveState(false);
  if (typeof perbaruiHeaderUI === 'function') perbaruiHeaderUI();
  if (typeof renderTabel === 'function') renderTabel();
  tutupModal();
  showToast(borderId ? '🎀 Bingkai avatar berhasil dipasang!' : 'Bingkai dilepas (kembali polos).', 'online');
  if (typeof c.onDone === 'function') setTimeout(c.onDone, 80);
}
