/* =========================================================
   LOADER MODULAR ANIMASI HEADER (v2.9.8)
   Membaca assets/header-anims/index.json & menyimpan pilihan
   pengguna di localStorage ('jhp_header_anim').
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'jhp_header_anim';
  const BASE_PATH = 'assets/header-anims';
  const MANIFEST_URL = BASE_PATH + '/index.json?v=2.9.8.1';
  const CSS_LINK_ATTR = 'data-header-anim-css';
  const DEFAULT_ID = 'hijaiyah-bawaan';
  const ASSET_VER = '2.9.8.1';

  const THEME_META = {
    'hijaiyah-bawaan': {
      desc: 'Animasi 3D Three.js bawaan aplikasi.',
      renderer: 'builtin',
      icon: '✨'
    },
    'fajar-emas-masjidil-haram': {
      desc: 'Panorama udara fajar emas, sinar matahari, awan, kabut & merpati.',
      folder: 'fajar-emas-masjidil-haram',
      css: 'anim.css',
      renderer: 'fajar-masjidil-haram',
      icon: '🕌'
    },
    'malam-ramadhan-lampion': {
      desc: 'Langit safir berbintang berkelip pelan dengan 3 lentera emas berayun.',
      folder: 'malam-ramadhan-lampion',
      css: 'anim.css',
      renderer: 'ramadhan-lanterns',
      icon: '🌙'
    },
    'pemandangan-realistis': {
      aliasIds: ['pemandangan-relistis'],
      desc: 'Parallax awan asap bergerak lembut di belakang puncak gunung.',
      folder: 'pemandangan-realistis',
      css: 'anim.css',
      renderer: 'mountain-parallax',
      icon: '🏔️'
    },
    'taman-sakura': {
      desc: 'Langit biru cerah berbingkai sakura dengan 7 kelopak melayang.',
      folder: 'taman-sakura',
      css: 'anim.css',
      renderer: 'sakura-petals',
      icon: '🌸'
    },
    'header-8-split-flap-clock': {
      desc: 'Papan jadwal & jam mekanik flip-clock 3D real-time.',
      folder: 'header-8-split-flap-clock',
      css: 'anim.css',
      script: 'splitflap.js',
      renderer: 'split-flap-clock',
      icon: '🕰️'
    },
    'off': {
      desc: 'Matikan semua animasi header agar ringan & hemat baterai.',
      renderer: 'off',
      icon: '⛔'
    }
  };

  const FALLBACK_MANIFEST = {
    version: 1,
    default: DEFAULT_ID,
    options: [
      { id: 'hijaiyah-bawaan', label: 'Hijaiyah (Bawaan)', type: 'builtin' },
      { id: 'fajar-emas-masjidil-haram', label: 'Fajar Emas Masjidil Haram', folder: 'fajar-emas-masjidil-haram', type: 'theme' },
      { id: 'header-8-split-flap-clock', label: 'Papan Jadwal Mekanik Split-Flap', folder: 'header-8-split-flap-clock', type: 'theme' },
      { id: 'malam-ramadhan-lampion', label: 'Malam Ramadhan & Lentera Emas', folder: 'malam-ramadhan-lampion', type: 'theme' },
      { id: 'pemandangan-realistis', label: 'Pemandangan & Awan Di Belakang Gunung (v2)', folder: 'pemandangan-realistis', type: 'theme' },
      { id: 'taman-sakura', label: 'Taman Sakura & Kelopak Melayang', folder: 'taman-sakura', type: 'theme' },
      { id: 'off', label: 'Nonaktif', type: 'builtin' }
    ]
  };

  function normalizeOption(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const rawId = String(raw.id || raw.folder || '').trim();
    if (!rawId) return null;
    const id = rawId === 'pemandangan-relistis' ? 'pemandangan-realistis' : rawId;
    const meta = THEME_META[id] || {};
    const folder = raw.folder === 'pemandangan-relistis'
      ? 'pemandangan-realistis'
      : (raw.folder || meta.folder || (raw.type === 'theme' ? id : ''));

    let renderer = meta.renderer || '';
    if (!renderer) {
      if (id === 'off' || raw.type === 'off') renderer = 'off';
      else if (id === 'hijaiyah-bawaan' || raw.type === 'builtin') renderer = 'builtin';
      else renderer = String(raw.type || '');
    }

    const aliasIds = Array.isArray(raw.aliasIds)
      ? raw.aliasIds.slice()
      : (Array.isArray(meta.aliasIds) ? meta.aliasIds.slice() : []);

    return {
      id: id,
      label: String(raw.label || id),
      desc: String(raw.desc || meta.desc || ''),
      icon: String(raw.icon || meta.icon || '🎬'),
      folder: folder,
      css: String(raw.css || meta.css || 'anim.css'),
      script: String(raw.script || meta.script || ''),
      aliasIds: aliasIds,
      type: renderer,
      renderer: renderer
    };
  }

  function extractRawOptions(data) {
    if (!data || typeof data !== 'object') return null;
    if (Array.isArray(data.options) && data.options.length) return data.options;
    if (Array.isArray(data.themes) && data.themes.length) return data.themes;
    return null;
  }

  let _manifest = null;
  let _manifestPromise = null;
  let _currentId = DEFAULT_ID;
  let _splitFlapHandle = null;
  let _splitFlapScriptPromise = null;
  let _activeStars = [];
  let _applyToken = 0;

  function esc(str) {
    if (typeof window.escapeHTML === 'function') return window.escapeHTML(String(str == null ? '' : str));
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeGetStorage() {
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  _currentId = safeGetStorage() || DEFAULT_ID;

  function safeSetStorage(val) {
    try {
      localStorage.setItem(STORAGE_KEY, val);
    } catch (e) {
      /* abaikan mode privat / storage penuh */
    }
  }

  function normalizeManifest(data) {
    const rawList = extractRawOptions(data) || FALLBACK_MANIFEST.options;
    const normalized = rawList.map(normalizeOption).filter(Boolean);
    return {
      version: (data && data.version) || FALLBACK_MANIFEST.version,
      default: (data && data.default) || DEFAULT_ID,
      options: normalized,
      themes: normalized
    };
  }

  function loadManifest() {
    if (_manifest) return Promise.resolve(_manifest);
    if (_manifestPromise) return _manifestPromise;
    _manifestPromise = (typeof fetch === 'function'
      ? fetch(MANIFEST_URL, { cache: 'no-cache' })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function (data) {
            const rawList = extractRawOptions(data);
            _manifest = normalizeManifest(rawList ? data : FALLBACK_MANIFEST);
            return _manifest;
          })
          .catch(function () {
            _manifest = normalizeManifest(FALLBACK_MANIFEST);
            return _manifest;
          })
      : Promise.resolve(FALLBACK_MANIFEST).then(function (m) {
          _manifest = normalizeManifest(m);
          return _manifest;
        }));
    return _manifestPromise;
  }

  function getThemes() {
    if (_manifest && Array.isArray(_manifest.options)) return _manifest.options;
    return normalizeManifest(FALLBACK_MANIFEST).options;
  }

  function findTheme(id) {
    const rawTarget = String(id || '').trim();
    const target = rawTarget === 'pemandangan-relistis' ? 'pemandangan-realistis' : rawTarget;
    const list = getThemes();
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (t.id === target) return t;
      if (Array.isArray(t.aliasIds) && t.aliasIds.indexOf(rawTarget) !== -1) return t;
    }
    return list.find(function (t) { return t.id === DEFAULT_ID; }) || list[0];
  }

  function getMount() {
    let mount = document.getElementById('headerAnimMount');
    if (mount) return mount;
    const hdr = document.querySelector('.app-header');
    if (!hdr) return null;
    mount = document.createElement('div');
    mount.id = 'headerAnimMount';
    mount.className = 'header-anim-mount';
    mount.setAttribute('aria-hidden', 'true');
    const canvas = document.getElementById('threeBgCanvas');
    if (canvas && canvas.parentNode === hdr && canvas.nextSibling) {
      hdr.insertBefore(mount, canvas.nextSibling);
    } else {
      hdr.insertBefore(mount, hdr.firstChild);
    }
    return mount;
  }

  function clearStars() {
    if (_activeStars.length) {
      for (let i = 0; i < _activeStars.length; i++) {
        const entry = _activeStars[i];
        if (entry && entry.el && entry.handler) {
          try { entry.el.removeEventListener('animationiteration', entry.handler); } catch (e) {}
        }
        if (entry && entry.el && entry.el.parentNode) {
          entry.el.parentNode.removeChild(entry.el);
        }
      }
      _activeStars = [];
    }
    const mount = document.getElementById('headerAnimMount');
    if (mount) {
      mount.querySelectorAll('.hdr-star').forEach(function (el) { el.remove(); });
    }
  }

  function destroySplitFlap() {
    if (_splitFlapHandle && typeof _splitFlapHandle.destroy === 'function') {
      try { _splitFlapHandle.destroy(); } catch (e) {}
    }
    _splitFlapHandle = null;
  }

  function removeThemeCSS() {
    document.querySelectorAll('link[' + CSS_LINK_ATTR + ']').forEach(function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  }

  function loadThemeCSS(href) {
    removeThemeCSS();
    return new Promise(function (resolve) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute(CSS_LINK_ATTR, '1');
      let done = false;
      const finish = function () {
        if (done) return;
        done = true;
        resolve();
      };
      link.onload = finish;
      link.onerror = finish;
      document.head.appendChild(link);
      setTimeout(finish, 900);
    });
  }

  function loadScriptOnce(src) {
    if (window.SplitFlapHeader && typeof window.SplitFlapHeader.init === 'function') {
      return Promise.resolve();
    }
    if (_splitFlapScriptPromise) return _splitFlapScriptPromise;
    _splitFlapScriptPromise = new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-header-anim-js="splitflap"]');
      if (existing) {
        if (window.SplitFlapHeader && typeof window.SplitFlapHeader.init === 'function') {
          resolve();
          return;
        }
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.setAttribute('data-header-anim-js', 'splitflap');
      s.onload = function () { resolve(); };
      s.onerror = function (err) {
        _splitFlapScriptPromise = null;
        reject(err);
      };
      document.head.appendChild(s);
    });
    return _splitFlapScriptPromise;
  }

  function resolveAsset(folder, file) {
    return BASE_PATH + '/' + folder + '/' + file;
  }

  function buildFajarMarkup(folder) {
    const birdFrames = resolveAsset(folder, 'obj-burung-flap.png');
    const birdClasses = [
      'jh-bird jh-b1',
      'jh-bird jh-b2',
      'jh-bird jh-b3',
      'jh-bird jh-b4',
      'jh-bird jh-b5 jh-to-left',
      'jh-bird jh-b6',
      'jh-bird jh-b7',
      'jh-bird jh-b8 jh-to-left'
    ];
    const birdsHTML = birdClasses.map(function (cls) {
      return '<div class="' + cls + '"><div class="jh-bird-bob"><div class="jh-bird-dir"><div class="jh-bird-box">' +
        '<img class="jh-bird-sprite" src="' + birdFrames + '" alt="" draggable="false">' +
        '</div></div></div></div>';
    }).join('');

    return (
      '<div class="jh-header" aria-hidden="true">' +
        '<div class="jh-camera">' +
          '<img class="jh-bg" src="' + resolveAsset(folder, 'bg.jpg') + '" alt="" draggable="false">' +
          '<div class="jh-tile-layer jh-clouds" aria-hidden="true">' +
            '<div class="jh-tile-track">' +
              '<img src="' + resolveAsset(folder, 'obj-awan.png') + '" alt="" draggable="false">' +
              '<img src="' + resolveAsset(folder, 'obj-awan.png') + '" alt="" draggable="false">' +
            '</div>' +
          '</div>' +
          '<div class="jh-tile-layer jh-mist" aria-hidden="true">' +
            '<div class="jh-tile-track">' +
              '<img src="' + resolveAsset(folder, 'obj-kabut.png') + '" alt="" draggable="false">' +
              '<img src="' + resolveAsset(folder, 'obj-kabut.png') + '" alt="" draggable="false">' +
            '</div>' +
          '</div>' +
          '<img class="jh-sun" src="' + resolveAsset(folder, 'obj-sinar.png') + '" alt="" draggable="false">' +
        '</div>' +
        '<div class="jh-birds" aria-hidden="true">' + birdsHTML + '</div>' +
        '<div class="jh-vignette" aria-hidden="true"></div>' +
      '</div>'
    );
  }

  function buildRamadhanMarkup(folder) {
    const lantern = resolveAsset(folder, 'lentera.png');
    return (
      '<div class="hdr-anim-ramadhan" aria-hidden="true">' +
        '<div class="hdr-ramadhan-layer" aria-hidden="true">' +
          '<img class="hdr-lantern hdr-lantern-1" src="' + lantern + '" alt="" draggable="false">' +
          '<img class="hdr-lantern hdr-lantern-2" src="' + lantern + '" alt="" draggable="false">' +
          '<img class="hdr-lantern hdr-lantern-3" src="' + lantern + '" alt="" draggable="false">' +
        '</div>' +
      '</div>'
    );
  }

  function startRamadhanStars(mount) {
    clearStars();
    const layer = mount ? mount.querySelector('.hdr-ramadhan-layer') : null;
    if (!layer) return;

    layer.querySelectorAll('.hdr-star').forEach(function (el) { el.remove(); });
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'hdr-star';
      const size = (Math.random() * 1.8 + 1.2).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 94 + 2).toFixed(1) + '%';
      s.style.top = (Math.random() * 64 + 6).toFixed(1) + '%';
      // Durasi CSS tetap lambat (4.5s - 8.5s), tidak diubah saat animasi berjalan
      s.style.animationDuration = (Math.random() * 4.0 + 4.5).toFixed(2) + 's';
      s.style.animationDelay = (-Math.random() * 8.0).toFixed(2) + 's';
      const onIter = function () {
        s.style.left = (Math.random() * 94 + 2).toFixed(1) + '%';
        s.style.top = (Math.random() * 64 + 6).toFixed(1) + '%';
      };
      s.addEventListener('animationiteration', onIter);
      _activeStars.push({ el: s, handler: onIter });
      layer.appendChild(s);
    }
  }

  function buildMountainMarkup(folder) {
    const smoke1 = resolveAsset(folder, 'asap-1.png');
    const smoke2 = resolveAsset(folder, 'asap-2.png');
    return (
      '<div class="hdr-anim-pemandangan" aria-hidden="true">' +
        '<div class="hdr-smoke-layer" aria-hidden="true">' +
          '<img class="hdr-smoke-1" src="' + smoke1 + '" alt="" draggable="false">' +
          '<img class="hdr-smoke-2" src="' + smoke2 + '" alt="" draggable="false">' +
          '<img class="hdr-smoke-3" src="' + smoke1 + '" alt="" draggable="false">' +
        '</div>' +
        '<div class="hdr-fg-mountain" aria-hidden="true"></div>' +
      '</div>'
    );
  }

  function buildSakuraMarkup(folder) {
    const petal = resolveAsset(folder, 'kelopak.png');
    let petalsHTML = '';
    for (let i = 1; i <= 7; i++) {
      petalsHTML += '<img class="hdr-petal p' + i + '" src="' + petal + '" alt="" draggable="false">';
    }
    return (
      '<div class="hdr-anim-sakura" aria-hidden="true">' +
        '<div class="hdr-sakura-layer" aria-hidden="true">' + petalsHTML + '</div>' +
      '</div>'
    );
  }

  function buildSplitFlapMarkup(folder) {
    return (
      '<div class="jh-header" id="splitFlapHeader" data-theme="ivory" aria-hidden="true">' +
        '<div class="sf-stage">' +
          '<img class="sf-chassis-img" src="' + resolveAsset(folder, 'chassis-bg.jpg') + '" alt="" draggable="false">' +
          '<div class="sf-cavity">' +
            '<div class="sf-row-top"></div>' +
            '<div class="sf-row-divider"></div>' +
            '<div class="sf-row-bottom"></div>' +
          '</div>' +
          '<img class="sf-glass-glare" src="' + resolveAsset(folder, 'glass-glare.png') + '" alt="" draggable="false">' +
        '</div>' +
      '</div>'
    );
  }

  function getSplitFlapMessages() {
    const rawSekolah = (typeof state !== 'undefined' && state && state.sekolah) ? String(state.sekolah).trim() : '';
    const cleanSekolah = rawSekolah.toUpperCase().replace(/[^A-Z0-9 .:/-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 14);
    const msgs = ['JURNAL HAFALAN'];
    if (cleanSekolah) msgs.push(cleanSekolah);
    msgs.push(null); // Sapaan otomatis sesuai jam perangkat
    msgs.push('TERUS SEMANGAT');
    return msgs;
  }

  function cleanupActive() {
    destroySplitFlap();
    clearStars();
    removeThemeCSS();
    const mount = document.getElementById('headerAnimMount');
    if (mount) mount.innerHTML = '';
  }

  function pauseBuiltInCanvas() {
    if (typeof window.stopThreeBg === 'function') {
      try { window.stopThreeBg(); } catch (e) {}
    }
    const canvas = document.getElementById('threeBgCanvas');
    if (canvas) {
      canvas.style.display = 'none';
    }
  }

  function resumeBuiltInCanvas() {
    const canvas = document.getElementById('threeBgCanvas');
    if (canvas) {
      canvas.style.display = '';
    }
    if (typeof window.initThreeBg === 'function') {
      const mode = (typeof state !== 'undefined' && state && state.bgHeader) ? state.bgHeader : 2;
      try { window.initThreeBg(mode); } catch (e) {}
    }
  }

  async function applyTheme(id, persist) {
    const token = ++_applyToken;
    await loadManifest();
    if (token !== _applyToken) return;

    const theme = findTheme(id);
    _currentId = theme.id;
    if (persist) safeSetStorage(theme.id);

    cleanupActive();

    const body = document.body;
    if (body) {
      body.setAttribute('data-header-anim', theme.id);
      if (theme.type === 'builtin' || theme.type === 'off') {
        body.removeAttribute('data-header-anim-custom');
      } else {
        body.setAttribute('data-header-anim-custom', '1');
      }
    }

    if (theme.type === 'builtin') {
      resumeBuiltInCanvas();
      return;
    }

    pauseBuiltInCanvas();

    if (theme.type === 'off') {
      return;
    }

    const mount = getMount();
    if (!mount) return;

    const cssFile = theme.css || 'anim.css';
    await loadThemeCSS(resolveAsset(theme.folder, cssFile) + '?v=' + ASSET_VER);
    if (token !== _applyToken) return;

    if (theme.type === 'fajar-masjidil-haram') {
      mount.innerHTML = buildFajarMarkup(theme.folder);
    } else if (theme.type === 'ramadhan-lanterns') {
      mount.innerHTML = buildRamadhanMarkup(theme.folder);
      startRamadhanStars(mount);
    } else if (theme.type === 'mountain-parallax') {
      mount.innerHTML = buildMountainMarkup(theme.folder);
    } else if (theme.type === 'sakura-petals') {
      mount.innerHTML = buildSakuraMarkup(theme.folder);
    } else if (theme.type === 'split-flap-clock') {
      mount.innerHTML = buildSplitFlapMarkup(theme.folder);
      const sfRoot = mount.querySelector('#splitFlapHeader');
      const scriptFile = theme.script || 'splitflap.js';
      try {
        await loadScriptOnce(resolveAsset(theme.folder, scriptFile) + '?v=' + ASSET_VER);
        if (token !== _applyToken) return;
        if (sfRoot && window.SplitFlapHeader && typeof window.SplitFlapHeader.init === 'function') {
          _splitFlapHandle = window.SplitFlapHeader.init(sfRoot, {
            bannerLength: 14,
            messages: getSplitFlapMessages(),
            autoRotateSec: 12,
            sound: false
          });
          if (typeof window.dispatchEvent === 'function' && typeof Event === 'function') {
            setTimeout(function () {
              try { window.dispatchEvent(new Event('resize')); } catch (e) {}
            }, 60);
          }
        }
      } catch (err) {
        console.warn('[HeaderAnims] Gagal memuat Split-Flap:', err);
      }
    }
  }

  function getCurrentId() {
    return _currentId || safeGetStorage() || DEFAULT_ID;
  }

  function getCurrentLabel() {
    const t = findTheme(getCurrentId());
    return t ? t.label : 'Hijaiyah (Bawaan)';
  }

  function isBuiltInActive() {
    return findTheme(getCurrentId()).type === 'builtin';
  }

  async function init() {
    await loadManifest();
    const saved = safeGetStorage();
    const targetId = saved ? findTheme(saved).id : (_manifest.default || DEFAULT_ID);
    await applyTheme(targetId, false);
  }

  async function bukaSetelanAnimasiHeader() {
    await loadManifest();
    const activeId = getCurrentId();
    const listHTML = getThemes().map(function (t) {
      const isActive = t.id === activeId;
      return (
        '<button type="button" class="ha-option-card' + (isActive ? ' active' : '') + '" ' +
          'onclick="window.HeaderAnims.selectTheme(\'' + esc(t.id) + '\')">' +
          '<div class="ha-option-ico">' + esc(t.icon || '🎬') + '</div>' +
          '<div class="ha-option-info">' +
            '<span class="ha-option-title">' + esc(t.label) + '</span>' +
            '<span class="ha-option-desc">' + esc(t.desc || '') + '</span>' +
          '</div>' +
          (isActive ? '<span class="ha-option-badge">Aktif</span>' : '<span class="settings-arrow">›</span>') +
        '</button>'
      );
    }).join('');

    const html =
      '<p class="ha-picker-intro">Pilih tema latar animasi pada header utama aplikasi. Pilihan disimpan otomatis di perangkat ini dan langsung diterapkan.</p>' +
      '<div class="ha-picker-list">' + listHTML + '</div>';

    if (typeof window.showModal === 'function') {
      window.showModal('🎬 Animasi Header', html, {
        onBack: function () {
          if (typeof window.bukaPengaturan === 'function') window.bukaPengaturan();
        }
      });
    }
  }

  async function selectTheme(id) {
    await applyTheme(id, true);
    const chosen = findTheme(id);
    if (typeof window.showToast === 'function') {
      window.showToast('Animasi Header: ' + (chosen ? chosen.label : id));
    }
    if (typeof window.bukaSetelanAnimasiHeader === 'function') {
      bukaSetelanAnimasiHeader();
    }
  }

  window.HeaderAnims = {
    STORAGE_KEY: STORAGE_KEY,
    init: init,
    apply: function (id) { return applyTheme(id, true); },
    selectTheme: selectTheme,
    loadManifest: loadManifest,
    getThemes: getThemes,
    getCurrentId: getCurrentId,
    getCurrentLabel: getCurrentLabel,
    isBuiltInActive: isBuiltInActive,
    openSettings: bukaSetelanAnimasiHeader,
    destroy: cleanupActive
  };

  window.bukaSetelanAnimasiHeader = bukaSetelanAnimasiHeader;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init();
    });
  } else {
    init();
  }
})();
