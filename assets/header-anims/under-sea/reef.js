/*!
 * Terumbu Karang Tropis — Header Animasi Canvas 2D (v1.0.0)
 * Dirancang untuk Pembiasaan Sesi 0 / Jurnal Hafalan Al-Qur'an Pro (MI Plus Darul Falah)
 * 100% offline, aman di file://, Android Chrome, dan WebView APK (DPR maks 2x).
 */
(function (global) {
  'use strict';

  var SCRIPT_BASE = (function () {
    try {
      var s = document.currentScript;
      if (s && s.src) {
        return s.src.replace(/[^\/?#]+([?#].*)?$/, '');
      }
    } catch (_) {}
    return './';
  })();

  var ASSET_MAP = {
    bg: 'bg.jpg',
    fg: 'fg-coral.png',
    clown: 'clownfish.png',
    bluetang: 'blue-tang.png',
    yellowtang: 'yellow-tang.png',
    emperor: 'emperor-angelfish.png',
    moorish: 'moorish-idol.png',
    anthias: 'anthias.png',
    turtle: 'turtle.png',
    jelly: 'jellyfish.png'
  };

  var SPECIES = {
    clown:      { key: 'clown',      baseScale: 0.22, speed: [18, 28], waveFreq: 6.2, waveAmp: 0.085, slices: 12, hover: true },
    anthias:    { key: 'anthias',    baseScale: 0.17, speed: [26, 44], waveFreq: 7.4, waveAmp: 0.075, slices: 10 },
    bluetang:   { key: 'bluetang',   baseScale: 0.25, speed: [28, 46], waveFreq: 5.5, waveAmp: 0.068, slices: 14 },
    yellowtang: { key: 'yellowtang', baseScale: 0.25, speed: [22, 36], waveFreq: 5.2, waveAmp: 0.062, slices: 14 },
    emperor:    { key: 'emperor',    baseScale: 0.30, speed: [18, 30], waveFreq: 4.5, waveAmp: 0.056, slices: 14 },
    moorish:    { key: 'moorish',    baseScale: 0.29, speed: [20, 34], waveFreq: 4.8, waveAmp: 0.072, slices: 15 }
  };

  var LIGHTING_CFG = {
    tropis: { rayAlpha: 0.145, rayColor: '232, 255, 252', causticAlpha: 0.16, tintRgb: [22, 136, 158], tintMix: 0.42, bgShade: null },
    pagi:   { rayAlpha: 0.185, rayColor: '255, 244, 210', causticAlpha: 0.17, tintRgb: [46, 156, 168], tintMix: 0.36, bgShade: 'rgba(255, 226, 168, 0.09)' },
    siang:  { rayAlpha: 0.20,  rayColor: '240, 255, 255', causticAlpha: 0.22, tintRgb: [24, 152, 176], tintMix: 0.38, bgShade: 'rgba(180, 250, 255, 0.06)' },
    senja:  { rayAlpha: 0.125, rayColor: '255, 198, 136', causticAlpha: 0.11, tintRgb: [62, 92, 128],  tintMix: 0.48, bgShade: 'rgba(255, 126, 78, 0.11)' },
    malam:  { rayAlpha: 0.075, rayColor: '148, 218, 255', causticAlpha: 0.07, tintRgb: [8, 42, 74],    tintMix: 0.62, bgShade: 'rgba(4, 22, 48, 0.38)' }
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function rand(lo, hi) {
    return lo + Math.random() * (hi - lo);
  }

  function imgReady(img) {
    return !!(img && img.complete && img.naturalWidth > 0);
  }

  function coverRect(srcW, srcH, dstW, dstH, focusX, focusY) {
    var srcR = srcW / srcH;
    var dstR = dstW / dstH;
    var w, h, x, y;
    if (dstR > srcR) {
      w = dstW;
      h = dstW / srcR;
      x = (dstW - w) * focusX;
      y = (dstH - h) * focusY;
    } else {
      h = dstH;
      w = dstH * srcR;
      x = (dstW - w) * focusX;
      y = (dstH - h) * focusY;
    }
    return { x: x, y: y, w: w, h: h };
  }

  function resolveBasePath(container, opts) {
    if (opts && opts.basePath) {
      return opts.basePath.replace(/\/?$/, '/');
    }
    var attr = container.getAttribute('data-base-path');
    if (attr) {
      return attr.replace(/\/?$/, '/');
    }
    return SCRIPT_BASE || './';
  }

  function createEngine(container, options) {
    if (!container) return null;
    if (container._coralReefInstance) {
      container._coralReefInstance.destroy();
    }

    var opts = options || {};
    var basePath = resolveBasePath(container, opts);

    container.classList.add('hdr-anim-terumbu');
    if (opts.cushion === false) container.classList.add('hdr-no-cushion');

    var canvas = container.querySelector('.hdr-reef-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'hdr-reef-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      container.insertBefore(canvas, container.firstChild);
    }
    var ctx = canvas.getContext('2d', { alpha: true });

    // Scratch canvas tunggal kecil untuk atmospheric underwater tint ikan jauh (super cepat @60FPS)
    var scratch = document.createElement('canvas');
    scratch.width = 256;
    scratch.height = 176;
    var sctx = scratch.getContext('2d');

    // Muat gambar: prioritaskan <img data-reef="..."> yang sudah ada di DOM (file:// & WebView APK super aman)
    var imgs = {};
    var assetWrap = container.querySelector('.hdr-reef-assets');
    var keys = Object.keys(ASSET_MAP);
    keys.forEach(function (k) {
      var domImg = container.querySelector('[data-reef="' + k + '"]');
      if (domImg) {
        imgs[k] = domImg;
      } else {
        if (!assetWrap) {
          assetWrap = document.createElement('div');
          assetWrap.className = 'hdr-reef-assets';
          assetWrap.setAttribute('aria-hidden', 'true');
          container.insertBefore(assetWrap, canvas.nextSibling);
        }
        var im = document.createElement('img');
        im.decoding = 'async';
        im.alt = '';
        im.setAttribute('data-reef', k);
        im.src = basePath + ASSET_MAP[k];
        assetWrap.appendChild(im);
        imgs[k] = im;
      }
    });

    var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var state = {
      w: 393,
      h: 156,
      dpr: 1,
      paused: false,
      pageHidden: document.hidden,
      showFg: opts.foreground !== false,
      density: opts.density || 'normal', // 'tenang' | 'normal' | 'ramai'
      lighting: opts.lighting || 'tropis',
      stopped: false,
      elapsed: rand(0, 18),
      rafId: 0,
      lastTs: 0,
      fpsSmooth: 60,
      onFps: typeof opts.onFps === 'function' ? opts.onFps : null,
      fpsTimer: 0
    };

    // Entitas laut
    var fishes = [];
    var jellies = [];
    var turtle = null;
    var bubbles = [];
    var motes = [];
    var ripples = [];

    function applyLightingClass(mode) {
      var list = ['pagi', 'siang', 'senja', 'malam'];
      list.forEach(function (m) { container.classList.remove('hdr-light-' + m); });
      if (list.indexOf(mode) >= 0) {
        container.classList.add('hdr-light-' + mode);
      }
      state.lighting = LIGHTING_CFG[mode] ? mode : 'tropis';
    }
    applyLightingClass(state.lighting);

    function resize() {
      var rect = container.getBoundingClientRect();
      var w = Math.max(120, Math.round(rect.width || container.clientWidth || 393));
      var h = Math.max(88, Math.round(rect.height || container.clientHeight || 156));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = w;
      state.h = h;
      state.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function densityFactor() {
      if (state.density === 'tenang') return 0.62;
      if (state.density === 'ramai') return 1.38;
      return 1.0;
    }

    function spawnFish(speciesKey, optsFish) {
      var sp = SPECIES[speciesKey];
      var o = optsFish || {};
      var plane = o.plane || 'mid'; // 'far' | 'mid' | 'near'
      var depth = o.depth !== undefined ? o.depth : (plane === 'far' ? rand(0.36, 0.50) : (plane === 'near' ? rand(0.95, 1.06) : rand(0.64, 0.88)));
      var dir = o.dir !== undefined ? o.dir : (Math.random() < 0.5 ? 1 : -1);
      var speedBase = rand(sp.speed[0], sp.speed[1]) * (0.65 + depth * 0.52);
      var yMin = plane === 'far' ? 0.24 : (sp.hover ? 0.58 : 0.28);
      var yMax = plane === 'far' ? 0.58 : (sp.hover ? 0.84 : 0.72);
      var homeX = o.homeX !== undefined ? o.homeX : rand(0.14, 0.88);
      var startX = o.xNorm !== undefined ? o.xNorm : rand(0.06, 0.94);

      return {
        species: speciesKey,
        plane: plane,
        depth: depth,
        dir: dir,
        xNorm: startX,
        yNorm: o.yNorm !== undefined ? o.yNorm : rand(yMin, yMax),
        yBase: o.yNorm !== undefined ? o.yNorm : rand(yMin, yMax),
        yMin: yMin,
        yMax: yMax,
        homeX: homeX,
        baseSpeed: speedBase,
        vx: dir * speedBase,
        vy: rand(-5, 5),
        fleeTimer: 0,
        fleeVx: 0,
        fleeVy: 0,
        wavePhase: rand(0, Math.PI * 2),
        bobPhase: rand(0, Math.PI * 2),
        bobAmp: rand(0.015, 0.04),
        bobFreq: rand(0.55, 1.05),
        sizeMul: o.sizeMul !== undefined ? o.sizeMul : rand(0.90, 1.12),
        turnCooldown: 0,
        schoolGroup: o.schoolGroup || null
      };
    }

    function initEcosystem() {
      fishes = [];
      jellies = [];
      bubbles = [];
      motes = [];

      var compact = state.h < 160;
      var df = densityFactor();

      // 1. Sekolah Anthias di kejauhan (parallax far, nuansa biru-turquoise alami)
      var farAnthiasCount = Math.max(3, Math.round(5 * df));
      for (var i = 0; i < farAnthiasCount; i++) {
        fishes.push(spawnFish('anthias', {
          plane: 'far',
          depth: rand(0.36, 0.48),
          dir: 1,
          xNorm: 0.48 + i * 0.045 + rand(-0.02, 0.02),
          yNorm: 0.34 + rand(-0.08, 0.12),
          sizeMul: rand(0.72, 0.90),
          schoolGroup: 'farA'
        }));
      }

      // Tang jauh
      fishes.push(spawnFish('bluetang', { plane: 'far', depth: 0.46, dir: -1, xNorm: 0.72, yNorm: 0.46, sizeMul: 0.78 }));
      if (state.density !== 'tenang') {
        fishes.push(spawnFish('yellowtang', { plane: 'far', depth: 0.44, dir: 1, xNorm: 0.28, yNorm: 0.50, sizeMul: 0.72 }));
      }

      // 2. Hero Midground Fishes (ditempatkan agar kaya tapi tidak menutupi teks kiri header!)
      fishes.push(spawnFish('emperor', { plane: 'mid', depth: 0.80, dir: -1, xNorm: 0.78, yNorm: 0.56, sizeMul: compact ? 0.92 : 1.0 }));
      fishes.push(spawnFish('moorish', { plane: 'mid', depth: 0.84, dir: 1, xNorm: 0.54, yNorm: 0.44, sizeMul: compact ? 0.88 : 1.0 }));
      fishes.push(spawnFish('bluetang', { plane: 'mid', depth: 0.78, dir: 1, xNorm: 0.38, yNorm: 0.52, sizeMul: 0.96 }));
      fishes.push(spawnFish('yellowtang', { plane: 'mid', depth: 0.86, dir: -1, xNorm: 0.68, yNorm: 0.66, sizeMul: 0.92 }));

      // Pasangan ikan badut (clownfish) di dekat anemon kanan & kiri-bawah
      fishes.push(spawnFish('clown', { plane: 'mid', depth: 0.88, dir: -1, xNorm: 0.82, yNorm: 0.73, homeX: 0.82, sizeMul: 0.95 }));
      fishes.push(spawnFish('clown', { plane: 'near', depth: 0.98, dir: 1, xNorm: 0.88, yNorm: 0.79, homeX: 0.87, sizeMul: 1.04 }));
      if (state.density !== 'tenang') {
        fishes.push(spawnFish('clown', { plane: 'mid', depth: 0.82, dir: 1, xNorm: 0.17, yNorm: 0.76, homeX: 0.18, sizeMul: 0.90 }));
      }

      // Gerombolan Anthias ceria di kanan-tengah
      var midAnthias = state.density === 'tenang' ? 2 : (state.density === 'ramai' ? 5 : 3);
      for (var k = 0; k < midAnthias; k++) {
        fishes.push(spawnFish('anthias', {
          plane: 'mid',
          depth: rand(0.68, 0.82),
          dir: -1,
          xNorm: 0.62 + k * 0.055 + rand(-0.02, 0.02),
          yNorm: 0.36 + rand(-0.06, 0.10),
          sizeMul: rand(0.84, 1.02)
        }));
      }

      if (state.density === 'ramai') {
        fishes.push(spawnFish('bluetang', { plane: 'mid', depth: 0.72, dir: -1, xNorm: 0.50, yNorm: 0.62, sizeMul: 0.82 }));
        fishes.push(spawnFish('yellowtang', { plane: 'mid', depth: 0.76, dir: 1, xNorm: 0.24, yNorm: 0.42, sizeMul: 0.80 }));
        fishes.push(spawnFish('moorish', { plane: 'far', depth: 0.48, dir: -1, xNorm: 0.86, yNorm: 0.38, sizeMul: 0.76 }));
      }

      // 3. Ubur-ubur translucent (berdenyut elegan di sisi kanan & tengah-kanan)
      jellies.push({
        xNorm: 0.90,
        yNorm: 0.38,
        yBase: 0.38,
        phase: rand(0, Math.PI * 2),
        pulseFreq: 1.55,
        driftSpeed: 0.008,
        dir: -1,
        scale: compact ? 0.27 : 0.33,
        alpha: 0.86
      });
      if (state.density !== 'tenang') {
        jellies.push({
          xNorm: 0.46,
          yNorm: 0.30,
          yBase: 0.30,
          phase: rand(0, Math.PI * 2),
          pulseFreq: 1.32,
          driftSpeed: 0.006,
          dir: 1,
          scale: compact ? 0.20 : 0.24,
          alpha: 0.58
        });
      }

      // 4. Penyu Hijau (hero glider yang anggun melintasi laguna atas-tengah)
      turtle = {
        active: true,
        xNorm: 0.62,
        yNorm: 0.30,
        dir: 1,
        speed: rand(14, 21),
        phase: rand(0, Math.PI * 2),
        cooldown: 0,
        scale: compact ? 0.46 : 0.52
      };

      // 5. Gelembung air naik (kristal realistis)
      var bubbleCount = Math.round((compact ? 18 : 26) * df);
      for (var b = 0; b < bubbleCount; b++) {
        bubbles.push(makeBubble(rand(0.03, 0.97), rand(0.05, 1.05), false));
      }

      // 6. Partikel plankton / marine snow sunlit motes
      var moteCount = Math.round((compact ? 22 : 34) * df);
      for (var m = 0; m < moteCount; m++) {
        motes.push({
          x: rand(0, 1),
          y: rand(0.04, 0.92),
          r: rand(0.55, 1.65),
          vx: rand(-0.008, 0.012),
          vy: rand(-0.004, 0.004),
          alpha: rand(0.18, 0.52),
          phase: rand(0, Math.PI * 2)
        });
      }
    }

    function makeBubble(xNorm, yNorm, burst) {
      return {
        x: xNorm * state.w,
        y: yNorm * state.h,
        r: burst ? rand(1.4, 4.4) : rand(1.1, 3.6),
        vy: burst ? rand(46, 95) : rand(18, 42),
        vx: burst ? rand(-24, 24) : 0,
        wobbleAmp: rand(0.4, 1.4),
        wobbleFreq: rand(2.2, 4.2),
        phase: rand(0, Math.PI * 2),
        alpha: burst ? rand(0.55, 0.9) : rand(0.28, 0.68),
        burst: !!burst,
        life: burst ? rand(1.4, 2.8) : 999
      };
    }

    function burstBubblesAt(px, py, count) {
      var n = count || 12;
      for (var i = 0; i < n; i++) {
        var b = makeBubble(clamp(px / state.w, 0.02, 0.98), clamp(py / state.h, 0.05, 0.98), true);
        b.x = px + rand(-8, 8);
        b.y = py + rand(-6, 6);
        bubbles.push(b);
      }
      if (bubbles.length > 90) bubbles.splice(0, bubbles.length - 90);
      ripples.push({ x: px, y: py, r: 4, maxR: Math.min(state.w, state.h) * 0.62, alpha: 0.58 });
      if (ripples.length > 6) ripples.shift();
    }

    function startleFishNear(px, py) {
      var radius = Math.max(120, Math.min(state.w, state.h) * 0.95);
      fishes.forEach(function (f) {
        var fx = f.xNorm * state.w;
        var fy = f.yNorm * state.h;
        var dx = fx - px;
        var dy = fy - py;
        var dist = Math.hypot(dx, dy);
        if (dist < radius) {
          var strength = (1 - dist / radius);
          var nx = dist > 1 ? dx / dist : (Math.random() < 0.5 ? -1 : 1);
          var ny = dist > 1 ? dy / dist : -0.25;
          f.dir = nx >= 0 ? 1 : -1;
          f.fleeVx = nx * (95 + strength * 80);
          f.fleeVy = ny * (42 + strength * 35);
          f.fleeTimer = rand(0.9, 1.6);
        }
      });
    }

    function triggerTurtle() {
      if (!turtle) return;
      turtle.active = true;
      turtle.cooldown = 0;
      turtle.dir = Math.random() < 0.55 ? 1 : -1;
      turtle.xNorm = turtle.dir === 1 ? -0.14 : 1.14;
      turtle.yNorm = rand(0.24, 0.44);
      turtle.speed = rand(18, 25);
    }

    function onPointerDown(ev) {
      var rect = container.getBoundingClientRect();
      var px = ev.clientX - rect.left;
      var py = ev.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;
      burstBubblesAt(px, py, 14);
      startleFishNear(px, py);
    }

    function drawBackground(t, light) {
      var w = state.w, h = state.h;
      if (!imgReady(imgs.bg)) {
        var grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0d88a8');
        grad.addColorStop(1, '#084c66');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        return { x: 0, y: 0, w: w, h: h };
      }

      // Sedikit zoom agar drift kamera air sangat halus tanpa pernah membuka tepi hitam
      var padScale = 1.028;
      var base = coverRect(imgs.bg.naturalWidth, imgs.bg.naturalHeight, w, h, 0.52, 0.62);
      var dw = base.w * padScale;
      var dh = base.h * padScale;
      var driftX = Math.sin(t * 0.16) * Math.min(8, (dw - w) * 0.35);
      var driftY = Math.cos(t * 0.12) * Math.min(3, (dh - h) * 0.35);
      var dx = base.x - (dw - base.w) * 0.5 + driftX;
      var dy = base.y - (dh - base.h) * 0.5 + driftY;

      ctx.drawImage(imgs.bg, dx, dy, dw, dh);

      if (light.bgShade) {
        ctx.fillStyle = light.bgShade;
        ctx.fillRect(0, 0, w, h);
      }

      return { x: dx, y: dy, w: dw, h: dh };
    }

    function drawSurfaceShimmer(t, light) {
      var w = state.w, h = state.h;
      var bandH = Math.min(h * 0.24, 52);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < 6; i++) {
        var cx = ((0.12 + i * 0.16) + Math.sin(t * (0.42 + i * 0.08) + i * 1.9) * 0.05) * w;
        var cy = bandH * (0.18 + (i % 2) * 0.22);
        var rx = w * (0.07 + 0.03 * Math.sin(t * 0.7 + i));
        var ry = bandH * 0.28;
        var a = (0.06 + 0.05 * Math.sin(t * 1.1 + i * 1.7)) * (light.rayAlpha / 0.145);
        var g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
        g.addColorStop(0, 'rgba(' + light.rayColor + ', ' + clamp(a, 0, 0.26).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + light.rayColor + ', 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawGodRays(t, light) {
      var w = state.w, h = state.h;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      var origins = [0.34, 0.45, 0.54, 0.62, 0.70, 0.80];
      for (var i = 0; i < origins.length; i++) {
        var ox = (origins[i] + Math.sin(t * 0.18 + i * 1.3) * 0.025) * w;
        var sway = Math.sin(t * 0.25 + i * 0.9) * w * 0.03;
        var topW = w * (0.018 + (i % 3) * 0.010);
        var botW = w * (0.085 + (i % 2) * 0.045);
        var shiftX = (origins[i] - 0.58) * w * 0.42 + sway;
        var pulse = 0.55 + 0.45 * Math.sin(t * (0.48 + i * 0.11) + i * 2.1);
        var alpha = light.rayAlpha * pulse * (i === 0 ? 0.55 : 1.0);

        var grad = ctx.createLinearGradient(ox, -8, ox + shiftX, h * 0.94);
        grad.addColorStop(0, 'rgba(' + light.rayColor + ', ' + alpha.toFixed(3) + ')');
        grad.addColorStop(0.55, 'rgba(' + light.rayColor + ', ' + (alpha * 0.42).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(' + light.rayColor + ', 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox - topW * 0.5, -6);
        ctx.lineTo(ox + topW * 0.5, -6);
        ctx.lineTo(ox + shiftX + botW * 0.5, h * 1.02);
        ctx.lineTo(ox + shiftX - botW * 0.5, h * 1.02);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function drawCaustics(t, light) {
      var w = state.w, h = state.h;
      var yStart = h * 0.56;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.lineCap = 'round';
      for (var r = 0; r < 5; r++) {
        var baseY = yStart + (r / 4) * (h * 0.40);
        var a = light.causticAlpha * (0.38 + 0.35 * Math.sin(t * 0.9 + r * 1.5)) * (0.5 + (r / 4) * 0.5);
        ctx.strokeStyle = 'rgba(' + light.rayColor + ', ' + a.toFixed(3) + ')';
        ctx.lineWidth = 1.4 + r * 0.45;
        ctx.beginPath();
        var steps = 18;
        for (var s = 0; s <= steps; s++) {
          var u = s / steps;
          var x = u * w;
          var y = baseY + Math.sin(u * 14 + t * (1.2 + r * 0.22) + r * 1.8) * (3.2 + r * 1.1)
                        + Math.cos(u * 23 - t * 0.85 + r) * 1.8;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Gambar ikan dengan deformasi spine-wave realistis (kepala diam/tajam, ekor mengayun mulus!)
    function drawFish(f, t, light) {
      var sp = SPECIES[f.species];
      var im = imgs[sp.key];
      if (!imgReady(im)) return;

      var drawH = clamp(state.h * sp.baseScale * f.depth * f.sizeMul, 16, 118);
      var drawW = drawH * (im.naturalWidth / im.naturalHeight);
      var x = f.xNorm * state.w;
      var y = f.yNorm * state.h;

      var curVx = f.vx + f.fleeVx;
      var curVy = f.vy + f.fleeVy;
      var speedMag = Math.hypot(curVx, curVy);
      var pitch = clamp(Math.atan2(curVy, Math.max(18, Math.abs(curVx))) * 0.55, -0.28, 0.28);
      var waveBoost = f.fleeTimer > 0 ? 1.65 : clamp(speedMag / 34, 0.72, 1.38);
      var amp = drawH * sp.waveAmp * waveBoost;
      var slices = sp.slices;
      var sw = im.naturalWidth;
      var sh = im.naturalHeight;

      // Untuk ikan latar jauh (plane === 'far'), tint biru-turquoise via scratch canvas agar terasa dalam air!
      var useTint = f.plane === 'far';

      function renderSliced(targetCtx, ox, oy, scaleX) {
        targetCtx.save();
        targetCtx.translate(ox, oy);
        targetCtx.scale(scaleX, 1);
        targetCtx.rotate(pitch);

        var sliceSrcW = sw / slices;
        var sliceDstW = drawW / slices;
        var overlap = 0.85; // cegah celah hairline subpixel di Android

        for (var i = 0; i < slices; i++) {
          // i = 0 ekor (kiri gambar), i = slices-1 moncong/kepala (kanan gambar)
          var fromHead = 1 - (i + 0.5) / slices; // 0 di kepala -> 1 di ujung ekor
          var flex = Math.pow(fromHead, 1.85);
          var dyOff = Math.sin(f.wavePhase - fromHead * 3.15) * amp * flex;

          var sx = i * sliceSrcW;
          var dx = -drawW * 0.5 + i * sliceDstW;
          targetCtx.drawImage(
            im,
            sx, 0, sliceSrcW, sh,
            dx - (i > 0 ? overlap * 0.5 : 0), -drawH * 0.5 + dyOff,
            sliceDstW + overlap, drawH
          );
        }
        targetCtx.restore();
      }

      ctx.save();
      if (useTint) {
        var pad = Math.ceil(amp * 2 + 12);
        var bw = Math.min(scratch.width, Math.ceil(drawW + pad * 2));
        var bh = Math.min(scratch.height, Math.ceil(drawH + pad * 2));
        sctx.clearRect(0, 0, bw, bh);
        sctx.globalCompositeOperation = 'source-over';
        renderSliced(sctx, bw * 0.5, bh * 0.5, f.dir);
        sctx.globalCompositeOperation = 'source-atop';
        var tr = light.tintRgb;
        sctx.fillStyle = 'rgba(' + tr[0] + ',' + tr[1] + ',' + tr[2] + ',' + light.tintMix.toFixed(2) + ')';
        sctx.fillRect(0, 0, bw, bh);
        sctx.globalCompositeOperation = 'source-over';

        ctx.globalAlpha = 0.72;
        ctx.drawImage(scratch, 0, 0, bw, bh, x - bw * 0.5, y - bh * 0.5, bw, bh);
      } else {
        ctx.globalAlpha = f.plane === 'near' ? 0.99 : 0.94;
        renderSliced(ctx, x, y, f.dir);
      }
      ctx.restore();
    }

    function drawTurtle(t, light) {
      if (!turtle || !turtle.active || !imgReady(imgs.turtle)) return;
      var im = imgs.turtle;
      var drawH = clamp(state.h * turtle.scale, 36, 138);
      var drawW = drawH * (im.naturalWidth / im.naturalHeight);
      var x = turtle.xNorm * state.w;
      var y = (turtle.yNorm + Math.sin(turtle.phase * 0.65) * 0.035) * state.h;

      // Gerak napas/kayuhan halus sirip depan & sedikit pitch naik-turun
      var stroke = Math.sin(turtle.phase * 1.15);
      var sy = 1 + stroke * 0.035;
      var sx = 1 - stroke * 0.015;
      var pitch = Math.cos(turtle.phase * 0.65) * 0.055;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(turtle.dir * sx, sy);
      ctx.rotate(pitch);

      // Sedikit atmosfer laut agar menyatu dengan kedalaman sinar atas
      var bw = Math.min(scratch.width, Math.ceil(drawW + 18));
      var bh = Math.min(scratch.height, Math.ceil(drawH + 18));
      if (drawW + 18 <= scratch.width && drawH + 18 <= scratch.height) {
        ctx.restore();
        sctx.clearRect(0, 0, bw, bh);
        sctx.globalCompositeOperation = 'source-over';
        sctx.save();
        sctx.translate(bw * 0.5, bh * 0.5);
        sctx.scale(turtle.dir * sx, sy);
        sctx.rotate(pitch);
        sctx.drawImage(im, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        sctx.restore();
        sctx.globalCompositeOperation = 'source-atop';
        var tr = light.tintRgb;
        sctx.fillStyle = 'rgba(' + tr[0] + ',' + tr[1] + ',' + tr[2] + ',' + (light.tintMix * 0.45).toFixed(2) + ')';
        sctx.fillRect(0, 0, bw, bh);
        sctx.globalCompositeOperation = 'source-over';

        ctx.save();
        ctx.globalAlpha = 0.90;
        ctx.drawImage(scratch, 0, 0, bw, bh, x - bw * 0.5, y - bh * 0.5, bw, bh);
        ctx.restore();
      } else {
        ctx.globalAlpha = 0.90;
        ctx.drawImage(im, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }
    }

    function drawJellyfish(j) {
      var im = imgs.jelly;
      if (!imgReady(im)) return;

      var drawH = clamp(state.h * j.scale, 30, 118);
      var drawW = drawH * (im.naturalWidth / im.naturalHeight);
      var x = j.xNorm * state.w;
      var pulse = Math.sin(j.phase);
      var lift = Math.cos(j.phase) * drawH * 0.06;
      var y = j.yNorm * state.h + lift;

      var sw = im.naturalWidth;
      var sh = im.naturalHeight;
      var bellRatio = 0.34;
      var bellSrcH = sh * bellRatio;
      var bellDstH = drawH * bellRatio;
      var bellScaleX = 1 + pulse * 0.095;
      var bellScaleY = 1 - pulse * 0.075;

      ctx.save();
      ctx.globalAlpha = j.alpha;
      ctx.translate(x, y);
      ctx.rotate(Math.sin(j.phase * 0.45) * 0.065);

      // 1. Payung (bell) berdenyut elastis
      ctx.save();
      ctx.scale(bellScaleX, bellScaleY);
      ctx.drawImage(im, 0, 0, sw, bellSrcH, -drawW * 0.5, -drawH * 0.5, drawW, bellDstH + 1);
      ctx.restore();

      // 2. Tentakel & oral arms melambai dalam strip horizontal
      var strips = 12;
      var tentSrcH = sh - bellSrcH;
      var tentDstH = drawH - bellDstH;
      var sStripH = tentSrcH / strips;
      var dStripH = tentDstH / strips;
      var baseTopY = -drawH * 0.5 + bellDstH * bellScaleY - 1;

      for (var i = 0; i < strips; i++) {
        var u = (i + 0.5) / strips;
        var swayX = Math.sin(j.phase * 0.9 - u * 3.4) * (drawW * 0.14 * Math.pow(u, 1.15));
        ctx.drawImage(
          im,
          0, bellSrcH + i * sStripH, sw, sStripH,
          -drawW * 0.5 + swayX, baseTopY + i * dStripH,
          drawW, dStripH + 0.9
        );
      }
      ctx.restore();
    }

    function drawForegroundCoral(t) {
      if (!state.showFg || !imgReady(imgs.fg)) return;
      var w = state.w, h = state.h;
      var im = imgs.fg;
      var ratio = im.naturalHeight / im.naturalWidth;
      var fgW = w * 1.02;
      var fgH = fgW * ratio;

      // Adaptif untuk header ringkas (126-156px): tenggelamkan sedikit dasar karang
      // agar ujung karang kiri tidak naik menumpuk teks/logo Pembiasaan Sesi 0
      var sinkFactor = clamp((230 - h) / 140, 0, 1) * 0.28;
      var maxDrawH = h * 0.92;
      if (fgH * (1 - sinkFactor) > maxDrawH) {
        fgH = maxDrawH / (1 - sinkFactor);
      }
      var swayX = Math.sin(t * 0.42) * 2.2;
      var drawX = (w - fgW) * 0.5 + swayX;
      var drawY = h - fgH + fgH * sinkFactor;

      ctx.save();
      ctx.drawImage(im, drawX, drawY, fgW, fgH);
      ctx.restore();
    }

    function drawBubblesAndMotes(t) {
      var w = state.w, h = state.h;

      // Marine snow / plankton berkilau di sorot matahari
      ctx.save();
      for (var m = 0; m < motes.length; m++) {
        var mt = motes[m];
        var flicker = 0.55 + 0.45 * Math.sin(t * 1.8 + mt.phase);
        ctx.fillStyle = 'rgba(228, 252, 255, ' + (mt.alpha * flicker).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(mt.x * w, mt.y * h, mt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Gelembung transparan dengan kilau sabit
      ctx.save();
      for (var i = 0; i < bubbles.length; i++) {
        var b = bubbles[i];
        var fade = b.burst ? clamp(b.life / 0.8, 0, 1) : clamp((b.y / h) * 4, 0, 1);
        var a = b.alpha * fade;
        if (a <= 0.02) continue;
        ctx.strokeStyle = 'rgba(232, 252, 255, ' + (a * 0.85).toFixed(3) + ')';
        ctx.fillStyle = 'rgba(182, 240, 252, ' + (a * 0.16).toFixed(3) + ')';
        ctx.lineWidth = Math.max(0.7, b.r * 0.22);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Highlight pantulan cahaya
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (a * 0.92).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.34, b.y - b.r * 0.34, Math.max(0.5, b.r * 0.26), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Riak air sentuhan
      ctx.save();
      for (var r = 0; r < ripples.length; r++) {
        var rp = ripples[r];
        ctx.strokeStyle = 'rgba(225, 252, 255, ' + rp.alpha.toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function updateEntities(dt) {
      var w = state.w, h = state.h;

      // Update ikan
      for (var i = 0; i < fishes.length; i++) {
        var f = fishes[i];
        var sp = SPECIES[f.species];
        f.bobPhase += dt * f.bobFreq;
        f.turnCooldown = Math.max(0, f.turnCooldown - dt);

        if (f.fleeTimer > 0) {
          f.fleeTimer -= dt;
          f.fleeVx *= Math.pow(0.24, dt);
          f.fleeVy *= Math.pow(0.24, dt);
        } else {
          f.fleeVx *= 0.85;
          f.fleeVy *= 0.85;
        }

        // Gerak jelajah + bobbing halus
        var targetVx = f.dir * f.baseSpeed;
        f.vx += (targetVx - f.vx) * Math.min(1, dt * 2.5);
        var desiredY = f.yBase + Math.sin(f.bobPhase) * f.bobAmp;
        f.vy = (desiredY - f.yNorm) * h * 1.4;

        // Perilaku khusus ikan badut: tetap dekat wilayah anemonnya
        if (sp.hover && f.fleeTimer <= 0 && f.turnCooldown <= 0) {
          var distHome = f.xNorm - f.homeX;
          if (Math.abs(distHome) > 0.11) {
            f.dir = distHome > 0 ? -1 : 1;
            f.turnCooldown = 2.0;
          }
        }

        f.xNorm += ((f.vx + f.fleeVx) * dt) / Math.max(120, w);
        f.yNorm = clamp(f.yNorm + ((f.vy + f.fleeVy) * dt) / Math.max(88, h), f.yMin, f.yMax);

        // Gelombang kibas ekor mengikuti kecepatan
        var spd = Math.hypot(f.vx + f.fleeVx, f.vy + f.fleeVy);
        var wf = sp.waveFreq * (f.fleeTimer > 0 ? 2.1 : clamp(spd / 28, 0.75, 1.4));
        f.wavePhase += dt * wf;

        // Wrapping natural di tepi luar frame
        if (f.xNorm > 1.16) {
          if (f.dir === 1) {
            f.xNorm = -0.15;
            f.yBase = rand(f.yMin, f.yMax);
          } else {
            f.xNorm = 1.14;
          }
        } else if (f.xNorm < -0.16) {
          if (f.dir === -1) {
            f.xNorm = 1.15;
            f.yBase = rand(f.yMin, f.yMax);
          } else {
            f.xNorm = -0.14;
          }
        }
      }

      // Update ubur-ubur
      for (var j = 0; j < jellies.length; j++) {
        var jl = jellies[j];
        jl.phase += dt * jl.pulseFreq;
        jl.xNorm += jl.dir * jl.driftSpeed * dt;
        jl.yNorm = jl.yBase + Math.sin(jl.phase * 0.28) * 0.045;
        if (jl.xNorm < 0.06) jl.dir = 1;
        if (jl.xNorm > 0.94) jl.dir = -1;
      }

      // Update penyu
      if (turtle) {
        if (turtle.active) {
          turtle.phase += dt * 1.4;
          turtle.xNorm += (turtle.dir * turtle.speed * dt) / Math.max(120, w);
          if ((turtle.dir === 1 && turtle.xNorm > 1.24) || (turtle.dir === -1 && turtle.xNorm < -0.24)) {
            turtle.active = false;
            turtle.cooldown = rand(4.5, 9.0);
          }
        } else {
          turtle.cooldown -= dt;
          if (turtle.cooldown <= 0) {
            triggerTurtle();
          }
        }
      }

      // Update gelembung
      for (var b = bubbles.length - 1; b >= 0; b--) {
        var bb = bubbles[b];
        bb.phase += dt * bb.wobbleFreq;
        bb.y -= bb.vy * dt;
        bb.x += (Math.sin(bb.phase) * bb.wobbleAmp * 16 + bb.vx) * dt;
        bb.vx *= Math.pow(0.28, dt);
        if (bb.burst) {
          bb.life -= dt;
          if (bb.life <= 0 || bb.y < -8) {
            bubbles.splice(b, 1);
            continue;
          }
        } else if (bb.y < -6) {
          bb.y = h + rand(4, 22);
          bb.x = rand(0.03, 0.97) * w;
          bb.r = rand(1.1, 3.6);
        }
      }

      // Update marine snow
      for (var m = 0; m < motes.length; m++) {
        var mt = motes[m];
        mt.x += mt.vx * dt;
        mt.y += mt.vy * dt;
        if (mt.x < 0) mt.x = 1;
        if (mt.x > 1) mt.x = 0;
        if (mt.y < 0.02) mt.y = 0.92;
        if (mt.y > 0.94) mt.y = 0.04;
      }

      // Update ripples
      for (var r = ripples.length - 1; r >= 0; r--) {
        var rp = ripples[r];
        rp.r += dt * (state.h * 1.15);
        rp.alpha -= dt * 0.85;
        if (rp.alpha <= 0 || rp.r > rp.maxR) ripples.splice(r, 1);
      }
    }

    function renderFrame(t) {
      var light = LIGHTING_CFG[state.lighting] || LIGHTING_CFG.tropis;
      ctx.clearRect(0, 0, state.w, state.h);

      drawBackground(t, light);
      drawSurfaceShimmer(t, light);
      drawGodRays(t, light);
      drawCaustics(t, light);

      // Lapisan 1: Ikan latar jauh (biru-turquoise mist)
      for (var i = 0; i < fishes.length; i++) {
        if (fishes[i].plane === 'far') drawFish(fishes[i], t, light);
      }

      // Lapisan 2: Penyu & ubur-ubur translucent
      drawTurtle(t, light);
      for (var j = 0; j < jellies.length; j++) {
        drawJellyfish(jellies[j]);
      }

      // Lapisan 3: Ikan midground hero (menyelip di belakang karang depan!)
      for (var m = 0; m < fishes.length; m++) {
        if (fishes[m].plane === 'mid') drawFish(fishes[m], t, light);
      }

      // Lapisan 4: Terumbu karang foreground parallax
      drawForegroundCoral(t);

      // Lapisan 5: Ikan kecil peeking dekat anemon depan + gelembung + plankton + ripple
      for (var n = 0; n < fishes.length; n++) {
        if (fishes[n].plane === 'near') drawFish(fishes[n], t, light);
      }
      drawBubblesAndMotes(t);
    }

    function loop(ts) {
      if (state.stopped) return;
      if (!state.lastTs) state.lastTs = ts;
      var rawDt = (ts - state.lastTs) / 1000;
      state.lastTs = ts;
      var dt = clamp(rawDt, 0.001, 0.05);

      if (!state.paused && !state.pageHidden && !reducedMotion) {
        state.elapsed += dt;
        updateEntities(dt);
        if (rawDt > 0) {
          state.fpsSmooth = state.fpsSmooth * 0.9 + (1 / rawDt) * 0.1;
          state.fpsTimer += rawDt;
          if (state.onFps && state.fpsTimer >= 0.45) {
            state.fpsTimer = 0;
            state.onFps(Math.round(state.fpsSmooth), state.w, state.h);
          }
        }
      }

      renderFrame(state.elapsed);
      if (!reducedMotion) {
        state.rafId = requestAnimationFrame(loop);
      }
    }

    function onVisibility() {
      state.pageHidden = !!document.hidden;
      if (!state.pageHidden) {
        state.lastTs = 0;
      }
    }

    var ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(function () { resize(); });
      ro.observe(container);
    }
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    container.addEventListener('pointerdown', onPointerDown);

    resize();
    initEcosystem();
    renderFrame(state.elapsed);
    if (!reducedMotion) {
      state.rafId = requestAnimationFrame(loop);
    }

    var api = {
      destroy: function () {
        state.stopped = true;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        if (ro) ro.disconnect();
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibility);
        container.removeEventListener('pointerdown', onPointerDown);
        if (container._coralReefInstance === api) {
          delete container._coralReefInstance;
        }
      },
      setPaused: function (val) { state.paused = !!val; if (!state.paused) state.lastTs = 0; return state.paused; },
      togglePause: function () { state.paused = !state.paused; if (!state.paused) state.lastTs = 0; return state.paused; },
      setDensity: function (mode) {
        if (mode === 'tenang' || mode === 'normal' || mode === 'ramai') {
          state.density = mode;
          initEcosystem();
        }
      },
      setForeground: function (show) { state.showFg = !!show; },
      setCushion: function (show) { container.classList.toggle('hdr-no-cushion', !show); },
      setLighting: function (mode) { applyLightingClass(mode); },
      triggerTurtle: triggerTurtle,
      burstBubbles: function (xNorm, yNorm) {
        var px = (xNorm !== undefined ? xNorm : rand(0.25, 0.85)) * state.w;
        var py = (yNorm !== undefined ? yNorm : rand(0.35, 0.82)) * state.h;
        burstBubblesAt(px, py, 18);
        startleFishNear(px, py);
      },
      resize: resize
    };

    container._coralReefInstance = api;
    return api;
  }

  global.CoralReefHeader = {
    init: createEngine
  };

  // Auto-init hanya jika container ditandai data-reef-auto="true"
  function autoBoot() {
    var nodes = document.querySelectorAll('[data-reef-auto="true"]');
    for (var i = 0; i < nodes.length; i++) {
      createEngine(nodes[i]);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot);
  } else {
    autoBoot();
  }
})(window);
