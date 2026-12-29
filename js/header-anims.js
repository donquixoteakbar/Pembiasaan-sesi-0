/* =========================================================
   LOADER MODULAR ANIMASI HEADER (v3.0.5)
   Satu-satunya sumber animasi header (tanpa Three.js legacy).
   Membaca assets/header-anims/index.json (key "options")
   dan menyimpan pilihan pengguna di localStorage.
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'jhp_header_anim';
  const BASE_PATH = 'assets/header-anims';
  const ASSET_VER = '3.0.5';
  const MANIFEST_URL = BASE_PATH + '/index.json?v=' + ASSET_VER;
  const CSS_LINK_ATTR = 'data-header-anim-css';
  const DEFAULT_ID = 'fajar-emas-masjidil-haram';

  const THEME_META = {
    'fajar-emas-masjidil-haram': {
      label: 'Fajar Emas Masjidil Haram',
      desc: 'Panorama udara fajar emas, sinar matahari, awan, kabut & merpati.',
      folder: 'fajar-emas-masjidil-haram',
      css: 'anim.css',
      renderer: 'fajar-masjidil-haram',
      icon: '🕌'
    },
    'header-8-split-flap-clock': {
      label: 'Papan Jadwal Mekanik Split-Flap',
      desc: 'Papan jam mekanik flip-clock 3D real-time (mode penuh tanpa teks sekolah).',
      folder: 'header-8-split-flap-clock',
      css: 'anim.css',
      script: 'splitflap.js',
      renderer: 'split-flap-clock',
      hideBrandText: true,
      icon: '🕰️'
    },
    'malam-ramadhan-lampion': {
      label: 'Malam Ramadhan & Lentera Emas',
      desc: 'Langit safir berbintang berkelip pelan dengan 3 lentera emas berayun.',
      folder: 'malam-ramadhan-lampion',
      css: 'anim.css',
      renderer: 'ramadhan-lanterns',
      icon: '🌙'
    },
    'pemandangan-realistis': {
      aliasIds: ['pemandangan-relistis'],
      label: 'Pemandangan & Awan Di Belakang Gunung (v2)',
      desc: 'Parallax awan asap bergerak lembut di belakang puncak gunung.',
      folder: 'pemandangan-realistis',
      css: 'anim.css',
      renderer: 'mountain-parallax',
      icon: '🏔️'
    },
    'taman-sakura': {
      label: 'Taman Sakura & Kelopak Melayang',
      desc: 'Langit biru cerah berbingkai sakura dengan 7 kelopak melayang.',
      folder: 'taman-sakura',
      css: 'anim.css',
      renderer: 'sakura-petals',
      icon: '🌸'
    },
    'monyet': {
      label: 'Jungle Walk (Monyet Hutan)',
      desc: 'Monyet berjalan ceria di hutan tropis dengan kupu-kupu & daun melayang.',
      folder: 'monyet',
      css: 'anim.css',
      script: 'jungle.js',
      renderer: 'jungle-monkey',
      icon: '🐒'
    },
    'under-sea': {
      aliasIds: ['terumbu-karang'],
      label: 'Terumbu Karang Tropis (Under Sea)',
      desc: 'Laguna bawah laut penuh ikan karang, penyu, ubur-ubur & gelembung naik.',
      folder: 'under-sea',
      css: 'anim.css',
      script: 'reef.js',
      renderer: 'coral-reef',
      icon: '🐠'
    },
    'waterfall': {
      aliasIds: ['air-terjun-hutan'],
      label: 'Air Terjun Hutan Tropis',
      desc: 'Air terjun dua tingkat fotorealistis, kabut naik, sinar kanopi & daun gugur.',
      folder: 'waterfall',
      css: 'anim.css',
      cacheScript: 'asset-cache.js',
      script: 'waterfall.js',
      renderer: 'waterfall',
      icon: '🏞️'
    },
    'off': {
      label: 'Nonaktif',
      desc: 'Matikan semua animasi header agar tampilan paling ringan & hemat baterai.',
      renderer: 'off',
      icon: '⛔'
    }
  };

  // Daftar tema tambahan bawaan yang otomatis diikutkan bila index.json belum mencantumkannya
  const EXTRA_BUILT_IN_IDS = ['monyet', 'under-sea', 'waterfall'];

  const FALLBACK_MANIFEST = {
    version: 3,
    default: DEFAULT_ID,
    options: [
      { id: 'fajar-emas-masjidil-haram', label: 'Fajar Emas Masjidil Haram', folder: 'fajar-emas-masjidil-haram', type: 'theme' },
      { id: 'header-8-split-flap-clock', label: 'Papan Jadwal Mekanik Split-Flap', folder: 'header-8-split-flap-clock', type: 'theme', hideBrandText: true },
      { id: 'malam-ramadhan-lampion', label: 'Malam Ramadhan & Lentera Emas', folder: 'malam-ramadhan-lampion', type: 'theme' },
      { id: 'pemandangan-realistis', label: 'Pemandangan & Awan Di Belakang Gunung (v2)', folder: 'pemandangan-realistis', type: 'theme' },
      { id: 'taman-sakura', label: 'Taman Sakura & Kelopak Melayang', folder: 'taman-sakura', type: 'theme' },
      { id: 'monyet', label: 'Jungle Walk (Monyet Hutan)', folder: 'monyet', type: 'theme' },
      { id: 'under-sea', label: 'Terumbu Karang Tropis (Under Sea)', folder: 'under-sea', type: 'theme' },
      { id: 'waterfall', label: 'Air Terjun Hutan Tropis', folder: 'waterfall', type: 'theme' },
      { id: 'off', label: 'Nonaktif', type: 'off' }
    ]
  };

  let _manifest = null;
  let _manifestPromise = null;
  let _currentId = DEFAULT_ID;
  let _activeInstance = null;
  let _activeRenderer = '';
  let _activeStars = [];
  let _scriptPromises = {};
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

  function safeSetStorage(val) {
    try {
      localStorage.setItem(STORAGE_KEY, val);
    } catch (e) {
      /* abaikan mode privat / storage penuh */
    }
  }

  function migrateSavedId(raw) {
    const val = String(raw || '').trim();
    if (!val || val === 'hijaiyah-bawaan') return DEFAULT_ID;
    if (val === 'pemandangan-relistis') return 'pemandangan-realistis';
    if (val === 'terumbu-karang') return 'under-sea';
    return val;
  }

  _currentId = migrateSavedId(safeGetStorage());

  function normalizeOption(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const rawId = String(raw.id || raw.folder || '').trim();
    if (!rawId) return null;
    // Animasi legacy Three.js sudah dihapus
    if (rawId === 'hijaiyah-bawaan') return null;

    const id = migrateSavedId(rawId);
    const meta = THEME_META[id] || {};
    const folder = raw.folder === 'pemandangan-relistis'
      ? 'pemandangan-realistis'
      : (raw.folder || meta.folder || (raw.type === 'theme' ? id : ''));

    let renderer = meta.renderer || '';
    if (!renderer) {
      if (id === 'off' || raw.type === 'off') renderer = 'off';
      else if (folder === 'monyet') renderer = 'jungle-monkey';
      else if (folder === 'under-sea') renderer = 'coral-reef';
      else if (folder === 'header-8-split-flap-clock') renderer = 'split-flap-clock';
      else renderer = String(raw.type || '');
    }

    const aliasIds = Array.isArray(raw.aliasIds)
      ? raw.aliasIds.slice()
      : (Array.isArray(meta.aliasIds) ? meta.aliasIds.slice() : []);

    const hideBrandText = typeof raw.hideBrandText === 'boolean'
      ? raw.hideBrandText
      : Boolean(meta.hideBrandText);

    return {
      id: id,
      label: String(raw.label || meta.label || id),
      desc: String(raw.desc || meta.desc || ''),
      icon: String(raw.icon || meta.icon || '🎬'),
      folder: folder,
      css: String(raw.css || meta.css || 'anim.css'),
      script: String(raw.script || meta.script || ''),
      aliasIds: aliasIds,
      hideBrandText: hideBrandText,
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

  function normalizeManifest(data) {
    const rawList = extractRawOptions(data) || FALLBACK_MANIFEST.options;
    const seen = {};
    const normalized = [];

    for (let i = 0; i < rawList.length; i++) {
      const opt = normalizeOption(rawList[i]);
      if (!opt || seen[opt.id]) continue;
      seen[opt.id] = true;
      normalized.push(opt);
    }

    // Pastikan tema folder baru (monyet & under-sea) tetap tersedia walau index.json belum diperbarui
    let offItem = null;
    const offIdx = normalized.findIndex(function (t) { return t.id === 'off'; });
    if (offIdx !== -1) {
      offItem = normalized.splice(offIdx, 1)[0];
    }

    for (let j = 0; j < EXTRA_BUILT_IN_IDS.length; j++) {
      const extraId = EXTRA_BUILT_IN_IDS[j];
      if (!seen[extraId] && THEME_META[extraId]) {
        const extraOpt = normalizeOption({ id: extraId, type: 'theme' });
        if (extraOpt) {
          seen[extraOpt.id] = true;
          normalized.push(extraOpt);
        }
      }
    }

    normalized.push(offItem || normalizeOption({ id: 'off', label: 'Nonaktif', type: 'off' }));

    const rawDefault = migrateSavedId(data && data.default);
    const resolvedDefault = seen[rawDefault] ? rawDefault : (normalized[0] ? normalized[0].id : 'off');

    return {
      version: (data && data.version) || FALLBACK_MANIFEST.version,
      default: resolvedDefault,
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
    const target = migrateSavedId(rawTarget);
    const list = getThemes();
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (t.id === target) return t;
      if (Array.isArray(t.aliasIds) && (t.aliasIds.indexOf(rawTarget) !== -1 || t.aliasIds.indexOf(target) !== -1)) {
        return t;
      }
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
    hdr.insertBefore(mount, hdr.firstChild);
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

  function destroyActiveInstance() {
    if (_activeInstance && typeof _activeInstance.destroy === 'function') {
      try { _activeInstance.destroy(); } catch (e) {}
    }
    _activeInstance = null;
    _activeRenderer = '';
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

  function loadScriptOnce(key, src, isReadyFn) {
    if (typeof isReadyFn === 'function' && isReadyFn()) {
      return Promise.resolve();
    }
    if (_scriptPromises[key]) return _scriptPromises[key];
    _scriptPromises[key] = new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-header-anim-js="' + key + '"]');
      if (existing) {
        if (typeof isReadyFn === 'function' && isReadyFn()) {
          resolve();
          return;
        }
        existing.addEventListener('load', function () { resolve(); }, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.setAttribute('data-header-anim-js', key);
      s.onload = function () { resolve(); };
      s.onerror = function (err) {
        delete _scriptPromises[key];
        reject(err);
      };
      document.head.appendChild(s);
    });
    return _scriptPromises[key];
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
    const stars = document.documentElement.dataset.gerak === '2' ? 9 : 18;
    for (let i = 0; i < stars; i++) {
      const s = document.createElement('span');
      s.className = 'hdr-star';
      const size = (Math.random() * 1.8 + 1.2).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 94 + 2).toFixed(1) + '%';
      s.style.top = (Math.random() * 64 + 6).toFixed(1) + '%';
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

  function buildJungleMarkup(folder) {
    return (
      '<div class="jg-header hdr-no-cushion" id="jungleHeader" aria-hidden="true">' +
        '<canvas></canvas>' +
        '<img data-jg="bg" src="' + resolveAsset(folder, 'bg.jpg') + '" alt="" class="jg-assets" draggable="false">' +
        '<img data-jg="svg" src="' + resolveAsset(folder, '984956_279.svg') + '" alt="" class="jg-assets" draggable="false">' +
      '</div>'
    );
  }

  function buildCoralReefMarkup(folder) {
    const imgs = [
      ['bg', 'bg.jpg'],
      ['fg', 'fg-coral.png'],
      ['clown', 'clownfish.png'],
      ['bluetang', 'blue-tang.png'],
      ['yellowtang', 'yellow-tang.png'],
      ['emperor', 'emperor-angelfish.png'],
      ['moorish', 'moorish-idol.png'],
      ['anthias', 'anthias.png'],
      ['jelly', 'jellyfish.png']
    ].map(function (pair) {
      return '<img data-reef="' + pair[0] + '" src="' + resolveAsset(folder, pair[1]) + '" alt="" draggable="false">';
    }).join('');

    return (
      '<div class="hdr-anim-terumbu hdr-no-cushion" id="reefHeader" aria-hidden="true">' +
        '<div class="hdr-reef-assets" aria-hidden="true">' + imgs + '</div>' +
      '</div>'
    );
  }

  function buildWaterfallMarkup(folder) {
    const bgUrl = resolveAsset(folder, 'bg.jpg');
    return (
      '<div class="hdr-anim-airterjun hdr-no-cushion" id="waterfallHeader" data-bg="' + bgUrl + '" aria-hidden="true">' +
        '<div class="hdr-waterfall-assets" aria-hidden="true">' +
          '<img src="' + bgUrl + '" alt="" draggable="false">' +
        '</div>' +
      '</div>'
    );
  }

  function getSplitFlapMessages() {
    const rawSekolah = (typeof state !== 'undefined' && state && state.sekolah) ? String(state.sekolah).trim() : '';
    let cleanSekolah = rawSekolah.toUpperCase().replace(/[^A-Z0-9 .:/-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanSekolah || cleanSekolah.indexOf('DARUL FALAH') !== -1) {
      cleanSekolah = 'MI PLUS DAFA';
    } else {
      cleanSekolah = cleanSekolah.slice(0, 14);
    }
    const msgs = ['JURNAL HAFALAN', cleanSekolah, null, 'TERUS SEMANGAT'];
    return msgs;
  }

  function cleanupActive() {
    document.body.removeAttribute('data-header-anim-custom');
    document.body.removeAttribute('data-header-anim-hide-brand');
    document.body.removeAttribute('data-header-anim');
    destroyActiveInstance();
    clearStars();
    removeThemeCSS();
    const mount = document.getElementById('headerAnimMount');
    if (mount) mount.innerHTML = '';
  }

  function triggerResizeFallback() {
    if (typeof window.dispatchEvent === 'function' && typeof Event === 'function') {
      setTimeout(function () {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }, 60);
    }
  }

  async function applyTheme(id, persist) {
    const token = ++_applyToken;
    if (J305.light() || document.hidden) {
      if (persist) {safeSetStorage(id); _currentId=id;}
      cleanupActive();
      return;
    }
    await loadManifest();
    if (token !== _applyToken) return;

    const theme = findTheme(id);
    _currentId = theme.id;
    if (persist) safeSetStorage(theme.id);

    cleanupActive();

    const body = document.body;
    if (body) {
      body.setAttribute('data-header-anim', theme.id);
      if (theme.renderer === 'off') {
        body.removeAttribute('data-header-anim-custom');
      } else {
        body.setAttribute('data-header-anim-custom', '1');
      }
      if (theme.hideBrandText) {
        body.setAttribute('data-header-anim-hide-brand', '1');
      } else {
        body.removeAttribute('data-header-anim-hide-brand');
      }
    }

    if (theme.renderer === 'off') {
      return;
    }

    const mount = getMount();
    if (!mount) return;

    const cssFile = theme.css || 'anim.css';
    await loadThemeCSS(resolveAsset(theme.folder, cssFile) + '?v=' + ASSET_VER);
    if (token !== _applyToken) return;

    if (theme.renderer === 'fajar-masjidil-haram') {
      mount.innerHTML = buildFajarMarkup(theme.folder);
    } else if (theme.renderer === 'ramadhan-lanterns') {
      mount.innerHTML = buildRamadhanMarkup(theme.folder);
      startRamadhanStars(mount);
    } else if (theme.renderer === 'mountain-parallax') {
      mount.innerHTML = buildMountainMarkup(theme.folder);
    } else if (theme.renderer === 'sakura-petals') {
      mount.innerHTML = buildSakuraMarkup(theme.folder);
    } else if (theme.renderer === 'split-flap-clock') {
      mount.innerHTML = buildSplitFlapMarkup(theme.folder);
      const sfRoot = mount.querySelector('#splitFlapHeader');
      const scriptFile = theme.script || 'splitflap.js';
      try {
        await loadScriptOnce(
          'splitflap',
          resolveAsset(theme.folder, scriptFile) + '?v=' + ASSET_VER,
          function () { return Boolean(window.SplitFlapHeader && typeof window.SplitFlapHeader.init === 'function'); }
        );
        if (token !== _applyToken) return;
        if (sfRoot && window.SplitFlapHeader && typeof window.SplitFlapHeader.init === 'function') {
          _activeInstance = window.SplitFlapHeader.init(sfRoot, {
            bannerLength: 14,
            messages: getSplitFlapMessages(),
            autoRotateSec: 12,
            sound: false
          });
          _activeRenderer = 'split-flap-clock';
          triggerResizeFallback();
        }
      } catch (err) {
        console.warn('[HeaderAnims] Gagal memuat Split-Flap:', err);
      }
    } else if (theme.renderer === 'jungle-monkey') {
      mount.innerHTML = buildJungleMarkup(theme.folder);
      const jgRoot = mount.querySelector('#jungleHeader');
      const scriptFile = theme.script || 'jungle.js';
      try {
        await loadScriptOnce(
          'jungle',
          resolveAsset(theme.folder, scriptFile) + '?v=' + ASSET_VER,
          function () { return Boolean(window.JungleHeader && typeof window.JungleHeader.init === 'function'); }
        );
        if (token !== _applyToken) return;
        if (jgRoot && window.JungleHeader && typeof window.JungleHeader.init === 'function') {
          _activeInstance = window.JungleHeader.init(jgRoot, {
            deferSvg: false
          });
          _activeRenderer = 'jungle-monkey';
          triggerResizeFallback();
        }
      } catch (err) {
        console.warn('[HeaderAnims] Gagal memuat Jungle Walk:', err);
      }
    } else if (theme.renderer === 'coral-reef') {
      mount.innerHTML = buildCoralReefMarkup(theme.folder);
      const reefRoot = mount.querySelector('#reefHeader');
      const scriptFile = theme.script || 'reef.js';
      try {
        await loadScriptOnce(
          'reef',
          resolveAsset(theme.folder, scriptFile) + '?v=' + ASSET_VER,
          function () { return Boolean(window.CoralReefHeader && typeof window.CoralReefHeader.init === 'function'); }
        );
        if (token !== _applyToken) return;
        if (reefRoot && window.CoralReefHeader && typeof window.CoralReefHeader.init === 'function') {
          _activeInstance = window.CoralReefHeader.init(reefRoot, {
            basePath: BASE_PATH + '/' + theme.folder + '/',
            density: 'normal',
            lighting: 'tropis',
            foreground: true,
            cushion: false
          });
          _activeRenderer = 'coral-reef';
          triggerResizeFallback();
        }
      } catch (err) {
        console.warn('[HeaderAnims] Gagal memuat Under Sea:', err);
      }
    } else if (theme.renderer === 'waterfall') {
      mount.innerHTML = buildWaterfallMarkup(theme.folder);
      const wfRoot = mount.querySelector('#waterfallHeader');
      const cacheFile = theme.cacheScript || 'asset-cache.js';
      const scriptFile = theme.script || 'waterfall.js';
      let bgResolved = resolveAsset(theme.folder, 'bg.jpg');
      try {
        try {
          await loadScriptOnce(
            'waterfall-cache',
            resolveAsset(theme.folder, cacheFile) + '?v=' + ASSET_VER,
            function () { return Boolean(window.HeaderAssetCache && typeof window.HeaderAssetCache.loadThemeAssets === 'function'); }
          );
          if (token !== _applyToken) return;
          if (window.HeaderAssetCache && typeof window.HeaderAssetCache.loadThemeAssets === 'function') {
            const cached = await window.HeaderAssetCache.loadThemeAssets({
              themeId: 'air-terjun-hutan',
              version: '1.0.0',
              basePath: BASE_PATH + '/' + theme.folder + '/',
              assets: ['bg.jpg']
            });
            if (token !== _applyToken) return;
            if (cached && cached.urls && cached.urls['bg.jpg']) {
              bgResolved = cached.urls['bg.jpg'];
            }
          }
        } catch (cacheErr) {
          /* fallback ke bg.jpg langsung bila IndexedDB tidak tersedia */
        }

        await loadScriptOnce(
          'waterfall',
          resolveAsset(theme.folder, scriptFile) + '?v=' + ASSET_VER,
          function () { return Boolean(window.WaterfallHeader && typeof window.WaterfallHeader.init === 'function'); }
        );
        if (token !== _applyToken) return;
        if (wfRoot && window.WaterfallHeader && typeof window.WaterfallHeader.init === 'function') {
          _activeInstance = window.WaterfallHeader.init(wfRoot, {
            bg: bgResolved,
            preset: 'hutan',
            wind: 'normal',
            focusX: 0.50,
            focusY: 0.48
          });
          _activeRenderer = 'waterfall';
          triggerResizeFallback();
        }
      } catch (err) {
        console.warn('[HeaderAnims] Gagal memuat Air Terjun:', err);
      }
    }
  }

  function refreshMessages() {
    if (_activeRenderer === 'split-flap-clock' && _activeInstance && typeof _activeInstance.setMessage === 'function') {
      const msgs = getSplitFlapMessages();
      if (msgs[0]) {
        try { _activeInstance.setMessage(msgs[0]); } catch (e) {}
      }
    }
  }

  function getCurrentId() {
    return migrateSavedId(_currentId || safeGetStorage() || DEFAULT_ID);
  }

  function getCurrentLabel() {
    const t = findTheme(getCurrentId());
    return t ? t.label : 'Fajar Emas Masjidil Haram';
  }

  async function init() {
    if (J305.light() || document.hidden) return;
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
      '<p class="ha-picker-intro">Pilih tema animasi header modular dari <code>assets/header-anims/</code>. Pilihan disimpan otomatis di perangkat ini.</p>' +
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
    refreshMessages: refreshMessages,
    openSettings: bukaSetelanAnimasiHeader,
    destroy: function () { ++_applyToken; cleanupActive(); }
  };

  window.bukaSetelanAnimasiHeader = bukaSetelanAnimasiHeader;

  function scheduleInit() {
    const start = () => { if (!_applyToken) init(); };
    if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 800 });
    else setTimeout(start, 0);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleInit, { once: true });
  } else scheduleInit();
})();
