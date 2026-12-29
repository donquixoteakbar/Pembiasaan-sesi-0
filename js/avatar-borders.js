// ==========================================
// BINGKAI AVATAR ANIMASI v2 — EDISI ROMBAK TOTAL
// 10 desain, TIAP BINGKAI punya mekanik gerak BERBEDA:
//   Cewek : Sakura Haru (kelopak berjatuhan), Sayap Peri (sayap berkedip),
//           Mutiara Rosa (mutiara mengorbit), Bulan Lavender (bintang berkelip + bob)
//   Cowok : Petir Badai (kilat menyambar + denyut listrik), Api Naga (bara memuncak),
//           Baja Perang (cincin baja ganda berlawanan arah), Matahari Emas (sinar matahari)
//   Couple: Langit   → Matahari Emas (cowok) + Bulan Lavender (cewek)
//           Istana   → Mahkota Raja (cowok) + Mahkota Ratu (cewek)
// Guru & tiap murid bisa memilih bingkai sendiri; tersimpan di
// state.bingkaiGuru (guru) dan student.bingkai (murid) → ikut tersinkron cloud.
// ID bingkai lama (v2.5.0) otomatis dipetakan ke desain baru setara.
// ==========================================

const AVATAR_BORDERS = [
  // ---- CEWEK ----
  { id: 'sakura_haru',    nama: 'Sakura Haru',    kategori: 'perempuan' },
  { id: 'peri_ungu',      nama: 'Sayap Peri',     kategori: 'perempuan' },
  { id: 'mutiara_rosa',   nama: 'Mutiara Rosa',   kategori: 'perempuan' },
  { id: 'bulan_lavender', nama: 'Bulan Lavender', kategori: 'couple', gender: 'cewek', setCouple: 'Langit' },
  { id: 'ratu_anggun',    nama: 'Mahkota Ratu',   kategori: 'couple', gender: 'cewek', setCouple: 'Istana' },
  // ---- COWOK ----
  { id: 'petir_storm',    nama: 'Petir Badai',    kategori: 'laki-laki' },
  { id: 'api_naga',       nama: 'Api Naga',       kategori: 'laki-laki' },
  { id: 'baja_perang',    nama: 'Baja Perang',    kategori: 'laki-laki' },
  { id: 'matahari_emas',  nama: 'Matahari Emas',  kategori: 'couple', gender: 'cowok', setCouple: 'Langit' },
  { id: 'raja_karisma',   nama: 'Mahkota Raja',   kategori: 'couple', gender: 'cowok', setCouple: 'Istana' }
];

// Pasangan couple (untuk info di pemilih)
const AVB_PASANGAN = {
  matahari_emas: { partner: 'bulan_lavender', label: 'Langit: Matahari \u2665 Bulan' },
  bulan_lavender: { partner: 'matahari_emas', label: 'Langit: Bulan \u2665 Matahari' },
  raja_karisma: { partner: 'ratu_anggun', label: 'Istana: Raja \u2665 Ratu' },
  ratu_anggun: { partner: 'raja_karisma', label: 'Istana: Ratu \u2665 Raja' }
};

// Pemetaan ID bingkai LAMA (v2.5.0) → desain baru setara (kompatibilitas data lama)
const AVB_MIGRASI = {
  bunga_mekar:    'sakura_haru',
  kupu_rosa:      'peri_ungu',
  permata_pink:   'mutiara_rosa',
  bulan_kristal:  'bulan_lavender',
  bintang_jatuh:  'bulan_lavender',
  aurora:         'peri_ungu',
  pelangi_pastel: 'sakura_haru',
  petir_biru:     'petir_storm',
  api_biru:       'api_naga',
  baja_emas:      'baja_perang',
  lebah_madu:     'matahari_emas'
};

// SVG hiasan kecil (tanpa emoji, murni vektor ringan)
function avbSvg(id) {
  const s = {
    petal: '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M12 3c3.2 2.4 4.6 5.6 4.6 9 0 4.4-2.6 8-4.6 9-2-1-4.6-4.6-4.6-9 0-3.4 1.4-6.6 4.6-9z" fill="#f9a8d4" opacity="0.95"/><path d="M12 5c2 1.8 3 4.2 3 7 0 3.2-1.6 6-3 7" stroke="#f472b6" stroke-width="1.2" fill="none" opacity="0.7"/></svg>',
    wing: '<svg viewBox="0 0 24 24" width="18" height="18"><ellipse cx="10" cy="8" rx="8" ry="5.5" fill="#c4b5fd" opacity="0.85"/><ellipse cx="9" cy="16.5" rx="6" ry="4.2" fill="#a78bfa" opacity="0.8"/><circle cx="7" cy="8" r="1.6" fill="#f5f3ff"/><circle cx="6.4" cy="16.5" r="1.2" fill="#f5f3ff"/></svg>',
    pearl: '<svg viewBox="0 0 24 24" width="12" height="12"><circle cx="12" cy="12" r="9" fill="#fff7fb"/><circle cx="12" cy="12" r="9" fill="none" stroke="#f9a8d4" stroke-width="1.6"/><circle cx="8.6" cy="8.4" r="2.4" fill="#ffffff"/></svg>',
    star4: '<svg viewBox="0 0 24 24" width="10" height="10"><path d="M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z" fill="#e0e7ff"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M13.6 1.6L3.8 13.4h6.2L8.4 22.6l11.8-13.2h-6.6z" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1"/></svg>',
    ember: '<svg viewBox="0 0 24 24" width="7" height="7"><circle cx="12" cy="12" r="7" fill="#fb923c"/><circle cx="12" cy="12" r="3.4" fill="#fde047"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 2c1.4 4.6-3.4 6.2-3.4 10.6a6.4 6.4 0 0012.8 0c0-2.6-1.2-4.4-2.4-6-.5 1.8-1.6 2.6-2.8 2.6C16 6.6 15 4.2 12 2z" fill="#f97316"/><path d="M12 10c.8 2.4-2.2 3.4-2.2 6a4.2 4.2 0 008.4 0c0-2.2-2-3.4-6.2-6z" fill="#facc15"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="11" height="11"><path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4z" fill="#ffe98a"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="15" height="15"><circle cx="12" cy="12" r="5" fill="#fbbf24"/><g stroke="#f59e0b" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></g></svg>',
    moon: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="#c4b5fd"/><circle cx="15.5" cy="9.5" r="1.3" fill="#ede9fe"/></svg>',
    crown: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 18h18l-1.5-9-4.5 3.5L12 6l-3 6.5L4.5 9z" fill="#fbbf24" stroke="#b45309" stroke-width="1"/><circle cx="12" cy="5" r="1.4" fill="#fde047"/><circle cx="4.5" cy="8" r="1.1" fill="#ef4444"/><circle cx="19.5" cy="8" r="1.1" fill="#ef4444"/></svg>',
    tiara: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 17h18l-1-7-3.5 2.5L12 6.5 7.5 12.5 4 10z" fill="#f9a8d4" stroke="#db2777" stroke-width="1"/><circle cx="12" cy="5.5" r="1.4" fill="#fbcfe8"/><circle cx="5" cy="9.5" r="1" fill="#e879f9"/><circle cx="19" cy="9.5" r="1" fill="#e879f9"/></svg>',
    gem_pink: '<svg viewBox="0 0 24 24" width="10" height="10"><path d="M6 3h12l4 6-10 12L2 9z" fill="#f9a8d4"/><path d="M2 9h20" stroke="#fff" stroke-width="1" opacity="0.75"/></svg>',
    gem_rosa: '<svg viewBox="0 0 24 24" width="10" height="10"><path d="M6 3h12l4 6-10 12L2 9z" fill="#e879f9"/><path d="M2 9h20" stroke="#fff" stroke-width="1" opacity="0.75"/></svg>',
    gem_ruby: '<svg viewBox="0 0 24 24" width="10" height="10"><path d="M6 3h12l4 6-10 12L2 9z" fill="#ef4444"/><path d="M2 9h20" stroke="#fecaca" stroke-width="1" opacity="0.8"/></svg>',
    gem_safir: '<svg viewBox="0 0 24 24" width="10" height="10"><path d="M6 3h12l4 6-10 12L2 9z" fill="#3b82f6"/><path d="M2 9h20" stroke="#dbeafe" stroke-width="1" opacity="0.8"/></svg>'
  };
  return s[id] || s.spark;
}

// Susunan hiasan per bingkai (posisi & geraknya diatur di css/borders.css)
const AVB_DECO_MAP = {
  sakura_haru:    ['petal', 'petal', 'petal', 'petal'],
  peri_ungu:      ['wing', 'wing', 'spark', 'spark'],
  mutiara_rosa:   ['pearl', 'pearl', 'pearl', 'gem_pink'],
  bulan_lavender: ['moon', 'star4', 'star4'],
  petir_storm:    ['bolt', 'bolt', 'spark'],
  api_naga:       ['flame', 'ember', 'ember', 'ember', 'ember'],
  baja_perang:    ['spark', 'spark'],
  matahari_emas:  ['sun', 'spark', 'spark'],
  raja_karisma:   ['crown', 'gem_safir'],
  ratu_anggun:    ['tiara', 'gem_rosa']
};

function cariBingkai(borderId) {
  if (!borderId) return null;
  if (AVB_MIGRASI[borderId]) borderId = AVB_MIGRASI[borderId];
  return AVATAR_BORDERS.find(b => b.id === borderId) || null;
}

// Membungkus HTML avatar (string <img> atau <div>) dengan bingkai animasi.
// Jika borderId kosong/tidak dikenal, kembalikan HTML asli (tanpa perubahan).
function bungkusAvatarBingkai(innerHtml, borderId, size = 48) {
  const def = cariBingkai(borderId);
  if (!def) return innerHtml;
  const r = Math.round(size / 2) + 8;
  const decos = (AVB_DECO_MAP[def.id] || []).map((svgId, i) =>
    `<span class="avb-deco avb-d${i + 1}">${avbSvg(svgId)}</span>`
  ).join('');
  return `<span class="avb avb-${def.id}" style="--avb-size:${size}px; --avb-r:${r}px;">` +
    `<span class="avb-glow"></span>` +
    `<span class="avb-ring"></span>${decos}` +
    `<span class="avb-inner">${innerHtml}</span></span>`;
}

// Membungkus elemen <img> yang SUDAH ADA di DOM (idempoten) — untuk avatar guru di header.
function terapkanBingkaiKeElemen(imgEl, borderId, size = 40) {
  if (!imgEl) return;
  const existing = imgEl.closest('.avb');
  const def = cariBingkai(borderId);

  if (!def) {
    // Lepas bingkai bila sebelumnya terpasang
    if (existing) {
      existing.parentNode.insertBefore(imgEl, existing);
      existing.remove();
    }
    return;
  }

  // Bingkai lama dilepas dulu secara utuh (hiasan tiap desain berbeda)
  if (existing) {
    existing.parentNode.insertBefore(imgEl, existing);
    existing.remove();
  }

  const parent = imgEl.parentNode;
  if (!parent) return;

  const r = Math.round(size / 2) + 8;
  const wrap = document.createElement('span');
  wrap.className = 'avb avb-' + def.id;
  wrap.style.setProperty('--avb-size', size + 'px');
  wrap.style.setProperty('--avb-r', r + 'px');

  const glow = document.createElement('span');
  glow.className = 'avb-glow';
  wrap.appendChild(glow);

  const ring = document.createElement('span');
  ring.className = 'avb-ring';
  wrap.appendChild(ring);

  (AVB_DECO_MAP[def.id] || []).forEach((svgId, i) => {
    const d = document.createElement('span');
    d.className = 'avb-deco avb-d' + (i + 1);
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

function cekKelayakanBingkaiMurid(stId) {
  if (typeof window.hitungStatusTuntasRoomMurid === 'function') {
    return window.hitungStatusTuntasRoomMurid(stId);
  }
  const cols = (typeof getAllCols === 'function') ? getAllCols() : [];
  const marks = (typeof window.getAllMarksMerged === 'function')
    ? window.getAllMarksMerged(state, (typeof currentDate !== 'undefined' ? currentDate : null))
    : ((typeof ensureDayHistory === 'function' && typeof currentDate !== 'undefined') ? (ensureDayHistory(currentDate).marks || {}) : {});
  const done = (typeof hitungTuntasCount === 'function') ? hitungTuntasCount(stId, marks) : 0;
  return {
    label: 'Semester Aktif',
    tuntas: done,
    total: cols.length,
    isMumtaz: cols.length > 0 && done === cols.length
  };
}

function bukaPemilihBingkai(target, targetId = null, onDone = null) {
  if (typeof isPeerReadOnlyMode !== 'undefined' && isPeerReadOnlyMode) {
    showToast('👁️ Mode Pantau (Read-Only): bingkai tidak dapat diubah.');
    return;
  }
  if (target === 'murid' && targetId != null) {
    const stat = cekKelayakanBingkaiMurid(targetId);
    if (!stat.isMumtaz) {
      showToast('🔒 Bingkai terkunci — tuntaskan ' + (stat.label || 'room ini') + ' 100% dulu (' + stat.tuntas + '/' + stat.total + ' blok).');
      return;
    }
  }
  window._avbCtx = { target, targetId, onDone };
  window._avbKategori = 'semua';
  renderPemilihBingkai();
}

function setKategoriBingkai(kat) {
  window._avbKategori = kat;
  renderPemilihBingkai();
}

function renderPemilihBingkai() {
  const c = window._avbCtx || {};
  const kat = window._avbKategori || 'semua';
  const katLabel = { semua: 'Semua', perempuan: '👧 Cewek', 'laki-laki': '👦 Cowok', couple: '💑 Couple' };
  const katInfo = {
    semua: 'Cewek \u2022 Cowok \u2022 Couple — tiap desain punya gerak berbeda',
    perempuan: 'Desain khusus cewek: lembut & manis',
    'laki-laki': 'Desain khusus cowok: gagah & berani',
    couple: 'Pasangan Couple: satu tema untuk berdua (guru & murid, atau dua murid)'
  };

  const pills = ['semua', 'perempuan', 'laki-laki', 'couple'].map(k =>
    `<button type="button" class="btn-small ${kat === k ? '' : 'alt'}" style="padding:4px 10px; font-size:11px;"
      onclick="setKategoriBingkai('${k}')">${katLabel[k]}</button>`
  ).join('');

  const preview = (borderId, letter) => bungkusAvatarBingkai(
    `<span style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#64748b,#334155);color:#fff;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center;">${letter}</span>`,
    borderId, 56
  );

  const subLabel = (b) => {
    if (b.kategori === 'couple') return `\u{1F491} Couple ${b.setCouple} \u2022 ${b.gender === 'cewek' ? 'Cewek' : 'Cowok'}`;
    return b.kategori === 'perempuan' ? 'Cewek' : 'Cowok';
  };

  const list = AVATAR_BORDERS.filter(b =>
    kat === 'semua' ||
    b.kategori === kat ||
    (kat === 'perempuan' && b.gender === 'cewek') ||
    (kat === 'laki-laki' && b.gender === 'cowok')
  );
  const itemsHTML = list.map(b => {
    const pas = AVB_PASANGAN[b.id];
    const pasTxt = (b.kategori === 'couple' && pas) ? `<span style="font-size:8.5px; color:#db2777; font-weight:800;">${escapeHTML(pas.label)}</span>` : '';
    return `
    <button type="button" class="avb-pick" onclick="pilihBingkaiItem('${b.id}')">
      ${preview(b.id, b.nama[0].toUpperCase())}
      <span class="avb-pick-nama">${escapeHTML(b.nama)}</span>
      <span class="avb-pick-kat">${subLabel(b)}</span>
      ${pasTxt}
    </button>`;
  }).join('');

  const saatIni = c.target === 'guru' ? (state.bingkaiGuru || '') :
    ((state.students || []).find(s => s.id === c.targetId) || {}).bingkai || '';
  const saatIniDef = cariBingkai(saatIni);

  showModal('🎀 Pilih Bingkai Avatar', `
    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:4px;">${pills}</div>
    <p style="font-size:10px; color:var(--muted); margin:0 0 10px 0;">${katInfo[kat] || ''}</p>
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(104px, 1fr)); gap:8px;">
      <button type="button" class="avb-pick ${!saatIniDef ? 'active' : ''}" onclick="pilihBingkaiItem('')"
        style="${!saatIniDef ? 'border-color:var(--green); border-width:2px;' : ''}">
        <span style="width:56px;height:56px;border-radius:50%;border:2.5px dashed var(--muted);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:var(--muted);">Polos</span>
        <span class="avb-pick-nama">Tanpa Bingkai</span>
        <span class="avb-pick-kat">&nbsp;</span>
      </button>
      ${itemsHTML}
    </div>
    <p style="font-size:10.5px; color:var(--muted); margin:10px 0 0 0; text-align:center;">
      Bingkai tersimpan &amp; ikut tersinkron ke Cloud seperti data lainnya.<br>
      Bingkai lama otomatis berubah ke desain baru yang setara.
    </p>
  `);
}

function pilihBingkaiItem(borderId) {
  const c = window._avbCtx || {};
  if (c.target === 'guru') {
    state.bingkaiGuru = borderId || '';
  } else {
    const stat = cekKelayakanBingkaiMurid(c.targetId);
    if (!stat.isMumtaz) {
      showToast('🔒 Bingkai terkunci — murid belum tuntas 100% di ' + (stat.label || 'room ini') + '.');
      return;
    }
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
