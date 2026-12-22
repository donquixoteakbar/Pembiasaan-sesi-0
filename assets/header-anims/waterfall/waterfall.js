/*!
 * Air Terjun Hutan Tropis — Header Animasi Canvas 2D (v4.0 Full)
 * Dual-Phase Curved Photo Flow (Atas & Bawah) + Sungai Mengalir + Pohon Bergoyang
 * + 3-POV Daun 6 Warna Berespon Sinar Matahari & Hanyut Arus Sungai.
 * 100% offline, ringan (DPR maks 2x), aman di file://, localhost, Chrome Android & WebView APK.
 */
(function (global) {
  'use strict';

  var BASE_W = 1493;
  var BASE_H = 640;

  // 1. Area Pohon & Pakis (batu tebing 100% di luar poligon agar diam)
  var TREE_PATCHES = [
    {
      id: 'leftTopCanopy',
      poly: [[0, 0], [548, 0], [556, 86], [420, 146], [268, 130], [116, 178], [0, 168]],
      pivot: [0, 20], ampX: 4.8, ampY: 1.5, rot: 0.0080, freq: 0.62, phase: 0.0
    },
    {
      id: 'leftMidFern',
      poly: [[0, 162], [160, 168], [262, 240], [276, 304], [202, 342], [0, 348]],
      pivot: [12, 310], ampX: 3.8, ampY: 1.6, rot: 0.0100, freq: 0.78, phase: 1.3
    },
    {
      id: 'leftLowBush',
      poly: [[0, 344], [204, 344], [276, 428], [266, 540], [160, 578], [0, 588]],
      pivot: [0, 540], ampX: 2.8, ampY: 1.1, rot: 0.0065, freq: 0.85, phase: 2.4
    },
    {
      id: 'rightTopCanopy',
      poly: [[930, 0], [1493, 0], [1493, 212], [1230, 180], [1048, 198], [946, 118]],
      pivot: [1493, 24], ampX: 5.2, ampY: 1.7, rot: 0.0085, freq: 0.58, phase: 0.8
    },
    {
      id: 'rightMidFern',
      poly: [[1076, 208], [1236, 212], [1246, 326], [1162, 388], [1062, 358], [1054, 276]],
      pivot: [1202, 358], ampX: 4.0, ampY: 1.5, rot: 0.0110, freq: 0.74, phase: 1.9
    },
    {
      id: 'rightMidBush',
      poly: [[1236, 182], [1493, 182], [1493, 478], [1346, 478], [1240, 412]],
      pivot: [1488, 390], ampX: 3.6, ampY: 1.3, rot: 0.0075, freq: 0.68, phase: 3.1
    }
  ];

  // 2. Jalur Air Terjun Atas & Bawah (Dual-Phase Curved Photo Flow)
  var WATERFALL_FLOWS = [
    {
      id: 'upperMain',
      nodes: [[800, 92, 19], [792, 128, 22], [784, 165, 24], [777, 204, 25], [773, 244, 26]],
      sampleY0: 106, sampleY1: 230, uMin: -0.66, uMax: 0.66,
      lumLo: 96, lumHi: 165, minWaterBias: 0.22,
      tw: 48, th: 112, slices: 10, shiftFrac: 0.80, speed: 0.62,
      blendMax: 0.88, uFeather: 0.28, vTopFade: 0.12, vBotFade: 0.10, texScale: 0.94,
      puffs: 7, puffMin: 12, puffMax: 24, puffAlpha: 0.14, puffSpeed: 0.66
    },
    {
      id: 'upperLeft',
      nodes: [[733, 102, 14], [728, 136, 16], [724, 174, 17], [721, 214, 17], [720, 246, 18]],
      sampleY0: 116, sampleY1: 230, uMin: -0.72, uMax: 0.72,
      lumLo: 95, lumHi: 162, minWaterBias: 0.20,
      tw: 32, th: 112, slices: 8, shiftFrac: 0.78, speed: 0.56,
      blendMax: 0.84, uFeather: 0.30, vTopFade: 0.12, vBotFade: 0.10, texScale: 0.95,
      puffs: 5, puffMin: 10, puffMax: 18, puffAlpha: 0.12, puffSpeed: 0.60
    },
    {
      id: 'upperMid',
      nodes: [[757, 98, 7], [755, 142, 7], [752, 192, 8], [750, 236, 9]],
      sampleY0: 110, sampleY1: 222, uMin: -0.72, uMax: 0.72,
      lumLo: 96, lumHi: 160, minWaterBias: 0.18,
      tw: 16, th: 96, slices: 6, shiftFrac: 0.76, speed: 0.60,
      blendMax: 0.80, uFeather: 0.32, vTopFade: 0.12, vBotFade: 0.12, texScale: 0.96,
      puffs: 3, puffMin: 7, puffMax: 12, puffAlpha: 0.10, puffSpeed: 0.64
    },
    {
      id: 'lowerMain',
      nodes: [
        [767, 256, 17], [755, 274, 21], [743, 294, 24], [733, 322, 27],
        [725, 360, 31], [720, 400, 34], [715, 440, 38], [712, 466, 46]
      ],
      sampleY0: 294, sampleY1: 424, uMin: -0.62, uMax: 0.72,
      lumLo: 80, lumHi: 148, minWaterBias: 0.26,
      tw: 64, th: 128, slices: 14, shiftFrac: 0.84, speed: 0.70,
      blendMax: 0.90, uFeather: 0.28, vTopFade: 0.13, vBotFade: 0.08, texScale: 0.92,
      puffs: 14, puffMin: 18, puffMax: 48, puffAlpha: 0.20, puffSpeed: 0.76
    },
    {
      id: 'lowerLeft',
      nodes: [[666, 246, 10], [667, 276, 12], [664, 335, 12], [663, 395, 12], [662, 452, 14]],
      sampleY0: 260, sampleY1: 428, uMin: -0.78, uMax: 0.78,
      lumLo: 68, lumHi: 130, minWaterBias: 0.18,
      tw: 28, th: 128, slices: 6, shiftFrac: 0.80, speed: 0.62,
      blendMax: 0.86, uFeather: 0.30, vTopFade: 0.10, vBotFade: 0.10, texScale: 0.96,
      puffs: 6, puffMin: 9, puffMax: 15, puffAlpha: 0.16, puffSpeed: 0.66
    },
    {
      id: 'lowerRightTrickle',
      nodes: [[781, 266, 6], [776, 305, 6], [772, 355, 7], [768, 405, 8]],
      sampleY0: 278, sampleY1: 396, uMin: -0.72, uMax: 0.72,
      lumLo: 70, lumHi: 132, minWaterBias: 0.16,
      tw: 16, th: 96, slices: 4, shiftFrac: 0.76, speed: 0.68,
      blendMax: 0.80, uFeather: 0.32, vTopFade: 0.12, vBotFade: 0.12, texScale: 0.95,
      puffs: 3, puffMin: 6, puffMax: 10, puffAlpha: 0.13, puffSpeed: 0.70
    }
  ];

  // 3. Zona Kolam, Jeram & Alur Arus Sungai
  var WATER_ZONES = [
    {
      id: 'pool',
      poly: [[540, 474], [612, 464], [786, 464], [860, 478], [848, 498], [730, 506], [566, 498]],
      type: 'pool'
    },
    {
      id: 'midRapid',
      poly: [[624, 506], [830, 506], [964, 540], [932, 566], [748, 558], [620, 534]],
      type: 'rapid', speed: 0.36
    },
    {
      id: 'frontRapid',
      poly: [[664, 568], [888, 558], [1038, 588], [1396, 616], [1396, 640], [648, 640]],
      type: 'rapid', speed: 0.44
    }
  ];

  var RIVER_STREAMS = [
    [[628, 512], [715, 526], [764, 548], [802, 585], [854, 638]],
    [[692, 510], [758, 526], [810, 552], [862, 594], [938, 638]],
    [[750, 512], [822, 530], [878, 558], [942, 596], [1026, 638]],
    [[812, 518], [884, 538], [946, 568], [1018, 602], [1122, 638]],
    [[984, 592], [1088, 608], [1205, 624], [1328, 639]]
  ];

  // 4. Palet 6 Warna Daun Tropis + Preset Waktu & Angin
  var LEAF_PALETTE = [
    { rgb: [44, 86, 36],   weight: 0.26 },
    { rgb: [60, 106, 42],  weight: 0.22 },
    { rgb: [92, 120, 46],  weight: 0.18 },
    { rgb: [140, 156, 56], weight: 0.16 },
    { rgb: [182, 148, 50], weight: 0.11 },
    { rgb: [138, 98, 48],  weight: 0.07 }
  ];

  var PRESETS = {
    hutan: { sunScale: 1.00, beamRgb: [255, 242, 198], beamMul: 0.18, mistAlpha: 0.26, puffMul: 1.00, tint: null,                       scrim: 0.28 },
    pagi:  { sunScale: 1.12, beamRgb: [255, 248, 214], beamMul: 0.24, mistAlpha: 0.34, puffMul: 1.06, tint: 'rgba(195,232,255,0.12)', scrim: 0.26 },
    siang: { sunScale: 1.18, beamRgb: [255, 252, 232], beamMul: 0.20, mistAlpha: 0.20, puffMul: 1.08, tint: 'rgba(255,250,230,0.08)', scrim: 0.26 },
    senja: { sunScale: 0.90, beamRgb: [255, 192, 122], beamMul: 0.24, mistAlpha: 0.28, puffMul: 0.80, tint: 'rgba(196,92,42,0.22)',   scrim: 0.30 },
    malam: { sunScale: 0.14, beamRgb: [162, 200, 255], beamMul: 0.13, mistAlpha: 0.22, puffMul: 0.50, tint: 'rgba(10,22,48,0.58)',    scrim: 0.38 }
  };

  var WINDS = {
    tenang:   { swayMul: 0.45, speedMul: 0.72, leafCounts: [3, 4, 3], driftMul: 0.60 },
    normal:   { swayMul: 1.00, speedMul: 1.00, leafCounts: [5, 5, 4], driftMul: 1.00 },
    berangin: { swayMul: 1.95, speedMul: 1.48, leafCounts: [7, 8, 7], driftMul: 1.65 }
  };

  // 5. Utilitas
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function hash01(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function interpNodes(nodes, y) {
    if (y <= nodes[0][1]) return [nodes[0][0], nodes[0][2]];
    var last = nodes[nodes.length - 1];
    if (y >= last[1]) return [last[0], last[2]];
    for (var i = 1; i < nodes.length; i++) {
      if (nodes[i][1] >= y) {
        var a = nodes[i - 1], b = nodes[i];
        var f = (y - a[1]) / Math.max(0.001, b[1] - a[1]);
        return [a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f];
      }
    }
    return [last[0], last[2]];
  }

  function samplePolyline(pts, u) {
    var n = pts.length - 1;
    if (n <= 0) return { x: pts[0][0], y: pts[0][1], ang: 0 };
    var f = clamp(u, 0, 1) * n;
    var i = Math.min(n - 1, Math.floor(f));
    var t = f - i;
    var a = pts[i], b = pts[i + 1];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  function findNearestStream(x, y) {
    var bestDist = Infinity, bestIdx = -1, bestU = 0;
    for (var si = 0; si < RIVER_STREAMS.length; si++) {
      var pts = RIVER_STREAMS[si];
      for (var step = 0; step <= 16; step++) {
        var u = step / 16;
        var p = samplePolyline(pts, u);
        var d = Math.hypot(p.x - x, p.y - y);
        if (d < bestDist) { bestDist = d; bestIdx = si; bestU = u; }
      }
    }
    return { idx: bestIdx, u: bestU, dist: bestDist };
  }

  function polyBounds(poly, pad) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i < poly.length; i++) {
      if (poly[i][0] < minX) minX = poly[i][0];
      if (poly[i][1] < minY) minY = poly[i][1];
      if (poly[i][0] > maxX) maxX = poly[i][0];
      if (poly[i][1] > maxY) maxY = poly[i][1];
    }
    var x0 = Math.max(0, Math.floor(minX - pad));
    var y0 = Math.max(0, Math.floor(minY - pad));
    var x1 = Math.min(BASE_W, Math.ceil(maxX + pad));
    var y1 = Math.min(BASE_H, Math.ceil(maxY + pad));
    return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  }

  function tracePoly(ctx, poly, ox, oy) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0] - ox, poly[0][1] - oy);
    for (var i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0] - ox, poly[i][1] - oy);
    ctx.closePath();
  }

  function pickLeafColor() {
    var r = Math.random();
    for (var i = 0; i < LEAF_PALETTE.length; i++) {
      r -= LEAF_PALETTE[i].weight;
      if (r <= 0) return LEAF_PALETTE[i].rgb;
    }
    return LEAF_PALETTE[0].rgb;
  }

  function getSunlightFactor(x, y, presetKey) {
    var x0 = x - 0.48 * y;
    var b1 = Math.exp(-Math.pow((x0 - 335) / 72, 2)) * 0.90;
    var b2 = Math.exp(-Math.pow((x0 - 455) / 86, 2)) * 1.00;
    var b3 = Math.exp(-Math.pow((x0 - 595) / 68, 2)) * 0.78;
    var skyGap = Math.exp(-Math.pow((x - 775) / 95, 2)) * Math.exp(-Math.pow((y - 60) / 140, 2)) * 0.85;
    var rightPatch = Math.exp(-Math.pow((x - 1190) / 130, 2)) * Math.exp(-Math.pow((y - 165) / 170, 2)) * 0.56;
    var poolSky = Math.exp(-Math.pow((x - 780) / 210, 2)) * Math.exp(-Math.pow((y - 540) / 95, 2)) * 0.52;
    var vert = clamp(1.05 - (y / 780) * 0.35, 0.55, 1.0);
    var raw = clamp(Math.max(b1, b2, b3, skyGap, rightPatch, poolSky) * vert, 0, 1);
    return clamp(raw * (PRESETS[presetKey] || PRESETS.hutan).sunScale, 0, 1);
  }

  function buildFoamPuffSprite() {
    var c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    var g = c.getContext('2d');
    var lobes = [[48, 48, 34, 0.55], [36, 42, 26, 0.42], [60, 44, 24, 0.38], [44, 60, 25, 0.36], [56, 58, 22, 0.30]];
    for (var i = 0; i < lobes.length; i++) {
      var l = lobes[i];
      var grad = g.createRadialGradient(l[0], l[1], l[2] * 0.08, l[0], l[1], l[2]);
      grad.addColorStop(0.0, 'rgba(232,244,248,' + l[3] + ')');
      grad.addColorStop(0.55, 'rgba(202,222,232,' + (l[3] * 0.46) + ')');
      grad.addColorStop(1.0, 'rgba(180,204,218,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(l[0], l[1], l[2], 0, Math.PI * 2);
      g.fill();
    }
    return c;
  }

  function buildSeamlessNoiseStrip() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    var g = c.getContext('2d');
    for (var i = 0; i < 42; i++) {
      var rx = hash01(i * 3.1 + 1) * 256;
      var ry = hash01(i * 7.3 + 4) * 64;
      var rw = 24 + hash01(i * 2.9 + 9) * 52;
      var rh = 2.5 + hash01(i * 5.7 + 2) * 5.5;
      var a = 0.06 + hash01(i * 11.1 + 6) * 0.14;
      for (var ox = -256; ox <= 256; ox += 256) {
        var grad = g.createRadialGradient(rx + ox, ry, 1, rx + ox, ry, rw * 0.5);
        grad.addColorStop(0, 'rgba(235,246,252,' + a + ')');
        grad.addColorStop(1, 'rgba(210,232,240,0)');
        g.save();
        g.translate(rx + ox, ry);
        g.scale(1, rh / Math.max(1, rw * 0.5));
        g.fillStyle = grad;
        g.beginPath();
        g.arc(0, 0, rw * 0.5, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
    return c;
  }

  // 6. Engine Utama
  function createEngine(container, opts) {
    if (!container) return null;
    opts = opts || {};
    if (container._waterfallInstance && typeof container._waterfallInstance.destroy === 'function') {
      container._waterfallInstance.destroy();
    }

    var bgSrc = opts.bg || container.getAttribute('data-bg') || './bg.jpg';
    var presetAttr = opts.preset || container.getAttribute('data-preset');
    var windAttr = opts.wind || container.getAttribute('data-wind');
    var presetKey = PRESETS[presetAttr] ? presetAttr : 'hutan';
    var windKey = WINDS[windAttr] ? windAttr : 'normal';
    var focusX = opts.focusX !== undefined ? clamp(opts.focusX, 0, 1) : 0.50;
    var focusY = opts.focusY !== undefined ? clamp(opts.focusY, 0, 1) : 0.48;
    var onFps = typeof opts.onFps === 'function' ? opts.onFps : null;

    var canvas = container.querySelector('canvas.wf-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'wf-canvas';
      canvas.style.position = 'absolute';
      canvas.style.inset = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.pointerEvents = 'none';
      container.insertBefore(canvas, container.firstChild);
    }

    var ctx = canvas.getContext('2d');
    var bgCache = document.createElement('canvas');
    bgCache.width = BASE_W; bgCache.height = BASE_H;
    var bgCtx = bgCache.getContext('2d');

    var sceneCanvas = document.createElement('canvas');
    sceneCanvas.width = BASE_W; sceneCanvas.height = BASE_H;
    var sctx = sceneCanvas.getContext('2d');

    var foamPuff = buildFoamPuffSprite();
    var noiseStrip = buildSeamlessNoiseStrip();

    var treeSprites = [], waterSprites = [], wfFlows = [], leaves = [], ripples = [];
    var glints = [], fireflies = [], streamFoam = [];

    var state = {
      w: 0, h: 0, dpr: 1, ready: false, paused: false, destroyed: false,
      t: 0, lastTs: 0, rafId: 0, fpsAcc: 0, fpsFrames: 0, fps: 0, lastFpsEmit: 0
    };

    for (var gi = 0; gi < 26; gi++) {
      glints.push({
        x: 560 + hash01(gi * 3.7 + 2) * 760,
        y: 472 + hash01(gi * 8.1 + 5) * 155,
        phase: hash01(gi * 4.3 + 1) * Math.PI * 2,
        speed: 1.6 + hash01(gi * 2.1 + 9) * 2.6,
        size: 1.0 + hash01(gi * 6.5 + 3) * 1.8
      });
    }
    for (var fi = 0; fi < 16; fi++) {
      fireflies.push({
        x: 60 + hash01(fi * 5.9 + 1) * 1360,
        y: 120 + hash01(fi * 9.3 + 7) * 440,
        ampX: 16 + hash01(fi * 2.7 + 3) * 28,
        ampY: 10 + hash01(fi * 4.1 + 8) * 18,
        freq: 0.4 + hash01(fi * 3.3 + 2) * 0.55,
        phase: hash01(fi * 7.1 + 4) * Math.PI * 2,
        size: 1.4 + hash01(fi * 1.9 + 6) * 1.5
      });
    }
    for (var si = 0; si < 18; si++) {
      streamFoam.push({
        streamIdx: si % RIVER_STREAMS.length,
        u: hash01(si * 6.3 + 2),
        lat: (hash01(si * 4.9 + 5) - 0.5) * 26,
        speed: 0.14 + hash01(si * 8.3 + 1) * 0.11,
        len: 20 + hash01(si * 3.1 + 4) * 28,
        alpha: 0.10 + hash01(si * 5.5 + 7) * 0.14
      });
    }

    // Bake Offscreen Sekali Saat Gambar Siap
    function bakeTrees() {
      treeSprites = [];
      for (var i = 0; i < TREE_PATCHES.length; i++) {
        var tp = TREE_PATCHES[i];
        var b = polyBounds(tp.poly, 6);
        var c = document.createElement('canvas');
        c.width = b.w; c.height = b.h;
        var g = c.getContext('2d');
        g.save();
        tracePoly(g, tp.poly, b.x, b.y);
        g.clip();
        g.drawImage(bgCache, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
        g.restore();
        g.save();
        g.globalCompositeOperation = 'destination-out';
        g.lineWidth = 6;
        g.strokeStyle = 'rgba(0,0,0,0.48)';
        tracePoly(g, tp.poly, b.x, b.y);
        g.stroke();
        g.restore();
        treeSprites.push({ cfg: tp, canvas: c, bx: b.x, by: b.y });
      }
    }

    function bakeWaterZones() {
      waterSprites = [];
      for (var i = 0; i < WATER_ZONES.length; i++) {
        var wz = WATER_ZONES[i];
        var b = polyBounds(wz.poly, 4);
        var c = document.createElement('canvas');
        c.width = b.w; c.height = b.h;
        var g = c.getContext('2d');
        tracePoly(g, wz.poly, b.x, b.y);
        g.clip();
        g.drawImage(bgCache, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
        var buf = document.createElement('canvas');
        buf.width = b.w; buf.height = b.h;
        waterSprites.push({ cfg: wz, src: c, buf: buf, bctx: buf.getContext('2d'), bx: b.x, by: b.y, bw: b.w, bh: b.h });
      }
    }

    function bakeWaterfalls() {
      wfFlows = [];
      var imgData = null;
      try { imgData = bgCtx.getImageData(0, 0, BASE_W, BASE_H).data; } catch (_) { imgData = null; }

      function sampleRGB(x, y) {
        var fx = clamp(x, 0, BASE_W - 1.001), fy = clamp(y, 0, BASE_H - 1.001);
        var ix = Math.floor(fx), iy = Math.floor(fy);
        var tx = fx - ix, ty = fy - iy;
        var i00 = (iy * BASE_W + ix) * 4, i10 = (iy * BASE_W + ix + 1) * 4;
        var i01 = ((iy + 1) * BASE_W + ix) * 4, i11 = ((iy + 1) * BASE_W + ix + 1) * 4;
        var w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        return [
          imgData[i00] * w00 + imgData[i10] * w10 + imgData[i01] * w01 + imgData[i11] * w11,
          imgData[i00 + 1] * w00 + imgData[i10 + 1] * w10 + imgData[i01 + 1] * w01 + imgData[i11 + 1] * w11,
          imgData[i00 + 2] * w00 + imgData[i10 + 2] * w10 + imgData[i01 + 2] * w01 + imgData[i11 + 2] * w11
        ];
      }

      for (var ci = 0; ci < WATERFALL_FLOWS.length; ci++) {
        var cfg = WATERFALL_FLOWS[ci];
        var tw = cfg.tw, th = cfg.th;
        var y0 = cfg.nodes[0][1], y1 = cfg.nodes[cfg.nodes.length - 1][1];
        var minX = Infinity, maxX = -Infinity;
        for (var nk = 0; nk < cfg.nodes.length; nk++) {
          var nn = cfg.nodes[nk];
          if (nn[0] - nn[2] < minX) minX = nn[0] - nn[2];
          if (nn[0] + nn[2] > maxX) maxX = nn[0] + nn[2];
        }
        var bx0 = Math.max(0, Math.floor(minX) - 2);
        var by0 = Math.max(0, Math.floor(y0) - 2);
        var bw = Math.ceil(maxX - bx0) + 4;
        var bh = Math.ceil(y1 - by0) + 4;

        var texC = document.createElement('canvas');
        texC.width = tw; texC.height = th * 2;
        var tctx = texC.getContext('2d');

        if (imgData) {
          var raw = new Float32Array(tw * th * 3);
          for (var row = 0; row < th; row++) {
            var sy = cfg.sampleY0 + (cfg.sampleY1 - cfg.sampleY0) * (row / Math.max(1, th - 1));
            var pr = interpNodes(cfg.nodes, sy);
            for (var col = 0; col < tw; col++) {
              var u = cfg.uMin + (cfg.uMax - cfg.uMin) * (col / Math.max(1, tw - 1));
              var rgb = sampleRGB(pr[0] + u * pr[1], sy);
              var idx = (row * tw + col) * 3;
              raw[idx] = rgb[0]; raw[idx + 1] = rgb[1]; raw[idx + 2] = rgb[2];
            }
          }
          var tImg = tctx.createImageData(tw, th * 2);
          var td = tImg.data, half = th >> 1;
          for (var r = 0; r < th; r++) {
            var r2 = (r + half) % th;
            var w1 = 0.5 - 0.5 * Math.cos((2 * Math.PI * r) / th), w2 = 1 - w1;
            for (var c2 = 0; c2 < tw; c2++) {
              var i1 = (r * tw + c2) * 3, i2 = (r2 * tw + c2) * 3;
              var o1 = (r * tw + c2) * 4, o2 = ((r + th) * tw + c2) * 4;
              td[o1] = td[o2] = raw[i1] * w1 + raw[i2] * w2;
              td[o1 + 1] = td[o2 + 1] = raw[i1 + 1] * w1 + raw[i2 + 1] * w2;
              td[o1 + 2] = td[o2 + 2] = raw[i1 + 2] * w1 + raw[i2 + 2] * w2;
              td[o1 + 3] = td[o2 + 3] = 255;
            }
          }
          tctx.putImageData(tImg, 0, 0);
        } else {
          for (var sr = 0; sr < th; sr += 2) {
            var sy2 = cfg.sampleY0 + (cfg.sampleY1 - cfg.sampleY0) * (sr / th);
            var pr2 = interpNodes(cfg.nodes, sy2);
            var sx0 = pr2[0] + cfg.uMin * pr2[1];
            var sw0 = Math.max(2, (cfg.uMax - cfg.uMin) * pr2[1]);
            tctx.drawImage(bgCache, sx0, sy2, sw0, 2.5, 0, sr, tw, 2.5);
          }
          tctx.drawImage(texC, 0, 0, tw, th, 0, th, tw, th);
        }

        var maskC = document.createElement('canvas');
        maskC.width = bw; maskC.height = bh;
        var mctx = maskC.getContext('2d');

        if (imgData) {
          var mImg = mctx.createImageData(bw, bh), md = mImg.data;
          for (var py = 0; py < bh; py++) {
            var wy = by0 + py;
            var vNorm = (wy - y0) / Math.max(1, y1 - y0);
            if (vNorm < 0 || vNorm > 1) continue;
            var vFade = clamp(vNorm / cfg.vTopFade, 0, 1) * clamp((1 - vNorm) / cfg.vBotFade, 0, 1);
            var mp = interpNodes(cfg.nodes, wy);
            for (var px = 0; px < bw; px++) {
              var wx = bx0 + px;
              var uu = (wx - mp[0]) / Math.max(1, mp[1]);
              if (uu <= -1 || uu >= 1) continue;
              var uFade = clamp((1 - Math.abs(uu)) / cfg.uFeather, 0, 1);
              var cRgb = sampleRGB(wx, wy);
              var lum = 0.299 * cRgb[0] + 0.587 * cRgb[1] + 0.114 * cRgb[2];
              var wm = clamp((lum - cfg.lumLo) / Math.max(1, cfg.lumHi - cfg.lumLo), 0, 1);
              var a = cfg.blendMax * vFade * uFade * (cfg.minWaterBias + (1 - cfg.minWaterBias) * wm);
              var oo = (py * bw + px) * 4;
              md[oo] = 255; md[oo + 1] = 255; md[oo + 2] = 255; md[oo + 3] = Math.round(a * 255);
            }
          }
          mctx.putImageData(mImg, 0, 0);
        } else {
          var vg = mctx.createLinearGradient(0, 0, 0, bh);
          vg.addColorStop(0, 'rgba(255,255,255,0)');
          vg.addColorStop(cfg.vTopFade, 'rgba(255,255,255,' + cfg.blendMax + ')');
          vg.addColorStop(1 - cfg.vBotFade, 'rgba(255,255,255,' + cfg.blendMax + ')');
          vg.addColorStop(1, 'rgba(255,255,255,0)');
          mctx.fillStyle = vg;
          mctx.beginPath();
          for (var iL = 0; iL < cfg.nodes.length; iL++) {
            var nl = cfg.nodes[iL];
            if (iL === 0) mctx.moveTo(nl[0] - nl[2] * 0.85 - bx0, nl[1] - by0);
            else mctx.lineTo(nl[0] - nl[2] * 0.85 - bx0, nl[1] - by0);
          }
          for (var iR = cfg.nodes.length - 1; iR >= 0; iR--) {
            var nr = cfg.nodes[iR];
            mctx.lineTo(nr[0] + nr[2] * 0.85 - bx0, nr[1] - by0);
          }
          mctx.closePath();
          mctx.fill();
        }

        var bufC = document.createElement('canvas');
        bufC.width = bw; bufC.height = bh;
        var seeds = [];
        for (var k = 0; k < cfg.puffs; k++) {
          var r1 = hash01((ci + 1) * 91.7 + k * 41.3);
          var r2 = hash01((ci + 3) * 37.1 + k * 73.9);
          seeds.push({
            phase: (k / cfg.puffs + r1 * 0.08) % 1,
            uOff: (r2 - 0.5) * 1.12,
            sizeMul: 0.78 + r1 * 0.44,
            rot: r2 * Math.PI * 2,
            wobbleFreq: 1.5 + r1 * 1.6
          });
        }
        wfFlows.push({ cfg: cfg, tex2x: texC, maskC: maskC, bufC: bufC, bctx: bufC.getContext('2d'), bx0: bx0, by0: by0, bw: bw, bh: bh, y0: y0, y1: y1, seeds: seeds });
      }
    }

    // Sistem Daun v4 (3 POV + 6 Warna + Sinar Matahari + Hanyut Sungai)
    function spawnLeaf(depth, randomY) {
      var color = pickLeafColor();
      var x, y, size, vy, swayAmp, swayFreq, baseAlpha;
      if (depth === 0) {
        x = 240 + Math.random() * 980;
        y = randomY ? (-10 + Math.random() * 440) : (-10 - Math.random() * 70);
        size = 2.6 + Math.random() * 1.4; vy = 13 + Math.random() * 10;
        swayAmp = 10 + Math.random() * 14; swayFreq = 0.55 + Math.random() * 0.45;
        baseAlpha = 0.54 + Math.random() * 0.18;
      } else if (depth === 1) {
        x = 120 + Math.random() * 1240;
        y = randomY ? (-15 + Math.random() * 485) : (-15 - Math.random() * 90);
        size = 5.0 + Math.random() * 2.4; vy = 22 + Math.random() * 13;
        swayAmp = 18 + Math.random() * 16; swayFreq = 0.75 + Math.random() * 0.55;
        baseAlpha = 0.84 + Math.random() * 0.14;
      } else {
        x = Math.random() < 0.72 ? (Math.random() < 0.5 ? (30 + Math.random() * 430) : (930 + Math.random() * 520)) : (460 + Math.random() * 470);
        y = randomY ? (-20 + Math.random() * 520) : (-20 - Math.random() * 100);
        size = 8.4 + Math.random() * 3.8; vy = 32 + Math.random() * 18;
        swayAmp = 24 + Math.random() * 22; swayFreq = 0.85 + Math.random() * 0.65;
        baseAlpha = 0.92 + Math.random() * 0.08;
      }
      return {
        depth: depth, state: 'falling', x: x, y: y,
        vxDrift: (Math.random() - 0.40) * (depth === 0 ? 7 : 13),
        vy: vy, size: size, color: color, swayAmp: swayAmp, swayFreq: swayFreq,
        phase: Math.random() * Math.PI * 2, angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * (depth === 0 ? 1.1 : 2.1),
        curlPhase: Math.random() * Math.PI * 2, baseAlpha: baseAlpha, fade: 1,
        streamIdx: -1, streamU: 0, latOff: 0, floatSpeed: 0.16 + Math.random() * 0.07,
        targetX: 0, targetY: 0
      };
    }

    function syncLeafPopulation(randomY) {
      var counts = (WINDS[windKey] || WINDS.normal).leafCounts;
      var byDepth = [[], [], []];
      for (var i = 0; i < leaves.length; i++) byDepth[leaves[i].depth].push(leaves[i]);
      var next = [];
      for (var d = 0; d < 3; d++) {
        var list = byDepth[d];
        while (list.length < counts[d]) list.push(spawnLeaf(d, randomY));
        for (var j = 0; j < counts[d]; j++) next.push(list[j]);
      }
      leaves = next;
    }

    function spawnRipple(x, y, strength) {
      if (ripples.length > 18) ripples.shift();
      var s = clamp(strength || 1, 0.35, 1.5);
      ripples.push({ x: x, y: y, age: 0, maxAge: 1.55 + s * 0.55, strength: s, maxR: 28 + s * 44 });
    }

    // Update Fisika
    function update(dt) {
      var wCfg = WINDS[windKey] || WINDS.normal;
      state.t += dt;
      var t = state.t;

      for (var i = 0; i < leaves.length; i++) {
        var lf = leaves[i];
        if (lf.state === 'falling') {
          var sway = Math.sin(t * lf.swayFreq + lf.phase) * lf.swayAmp;
          lf.x += (lf.vxDrift * wCfg.driftMul + sway * 0.42 * wCfg.swayMul * 0.72) * dt;
          lf.y += lf.vy * dt;
          lf.angle += lf.spin * dt;
          lf.curlPhase += dt * (1.8 + lf.depth * 0.6);

          if (lf.depth === 0) {
            if (lf.y > 462 || lf.x < -30 || lf.x > BASE_W + 30) leaves[i] = spawnLeaf(0, false);
            continue;
          }
          if (lf.depth === 1 && lf.y >= 478 && lf.y <= 516) {
            if (lf.x >= 565 && lf.x <= 828) {
              spawnRipple(lf.x, lf.y, 0.45);
              var near = findNearestStream(lf.x, lf.y);
              if (near.idx >= 0 && near.dist < 42) {
                lf.state = 'floating'; lf.streamIdx = near.idx; lf.streamU = near.u;
                lf.latOff = (Math.random() - 0.5) * 14;
              } else {
                lf.state = 'driftingPool';
                var pick = Math.floor(Math.random() * 4);
                lf.streamIdx = pick; lf.targetX = RIVER_STREAMS[pick][0][0]; lf.targetY = RIVER_STREAMS[pick][0][1];
                lf.latOff = (Math.random() - 0.5) * 10;
              }
              lf.spin *= 0.25; continue;
            }
            if (lf.y > 512) lf.state = 'fading';
          }
          if (lf.depth === 2 && lf.y >= 522 && lf.y <= 620) {
            var nearF = findNearestStream(lf.x, lf.y);
            if (nearF.idx >= 0 && nearF.dist < 38) {
              spawnRipple(lf.x, lf.y, 0.72);
              lf.state = 'floating'; lf.streamIdx = nearF.idx; lf.streamU = nearF.u;
              lf.latOff = (Math.random() - 0.5) * 12; lf.spin *= 0.22; continue;
            }
            if (lf.y > 600) lf.state = 'fading';
          }
          if (lf.y > BASE_H + 22 || lf.x < -40 || lf.x > BASE_W + 40) leaves[i] = spawnLeaf(lf.depth, false);
        } else if (lf.state === 'driftingPool') {
          var dx = lf.targetX - lf.x, dy = lf.targetY - lf.y, dist = Math.hypot(dx, dy);
          if (dist < 10) { lf.state = 'floating'; lf.streamU = 0; }
          else {
            lf.x += (dx / dist) * 24 * dt;
            lf.y += (dy / dist) * 24 * dt + Math.sin(t * 2.4 + lf.phase) * 2 * dt;
            lf.angle += lf.spin * dt;
          }
        } else if (lf.state === 'floating') {
          var st = RIVER_STREAMS[lf.streamIdx] || RIVER_STREAMS[0];
          var speedMul = lf.streamIdx === 4 ? 0.58 : (0.85 + lf.streamU * 0.65);
          lf.streamU += lf.floatSpeed * speedMul * dt;
          if (lf.streamU >= 1.02) { leaves[i] = spawnLeaf(lf.depth, false); continue; }
          var p = samplePolyline(st, lf.streamU);
          lf.x = p.x - Math.sin(p.ang) * lf.latOff;
          lf.y = p.y + Math.cos(p.ang) * lf.latOff + Math.sin(t * 3.1 + lf.phase) * 1.8;
          lf.angle = p.ang + Math.sin(t * 1.7 + lf.phase) * 0.55;
        } else if (lf.state === 'fading') {
          lf.fade -= dt * 1.35;
          if (lf.fade <= 0) leaves[i] = spawnLeaf(lf.depth, false);
        }
      }

      for (var ri = ripples.length - 1; ri >= 0; ri--) {
        ripples[ri].age += dt;
        if (ripples[ri].age >= ripples[ri].maxAge) ripples.splice(ri, 1);
      }
      for (var sf = 0; sf < streamFoam.length; sf++) {
        var f = streamFoam[sf];
        f.u += f.speed * (f.streamIdx === 4 ? 0.62 : 1.0) * dt;
        if (f.u > 1.04) f.u = -0.04;
      }
    }

    // Render Lapisan
    function drawTrees(t, wCfg) {
      for (var i = 0; i < treeSprites.length; i++) {
        var sp = treeSprites[i], tp = sp.cfg;
        var wave = Math.sin(t * tp.freq * wCfg.speedMul + tp.phase) * 0.72 +
                   Math.sin(t * tp.freq * 1.73 * wCfg.speedMul + tp.phase * 1.4) * 0.28;
        sctx.save();
        sctx.translate(tp.pivot[0] + wave * tp.ampX * wCfg.swayMul, tp.pivot[1] + Math.cos(t * tp.freq * 0.9 * wCfg.speedMul + tp.phase) * tp.ampY * wCfg.swayMul);
        sctx.rotate(wave * tp.rot * wCfg.swayMul);
        sctx.drawImage(sp.canvas, sp.bx - tp.pivot[0], sp.by - tp.pivot[1]);
        sctx.restore();
      }
    }

    function drawRivers(t, pCfg) {
      for (var i = 0; i < waterSprites.length; i++) {
        var ws = waterSprites[i], wz = ws.cfg, bctx = ws.bctx;
        bctx.clearRect(0, 0, ws.bw, ws.bh);

        if (wz.type === 'pool') {
          var rows = 14, sh = ws.bh / rows;
          for (var r = 0; r < rows; r++) {
            bctx.drawImage(ws.src, 0, r * sh, ws.bw, sh + 0.6, Math.sin(t * 1.45 + r * 0.65) * 3.0, r * sh, ws.bw, sh + 0.6);
          }
          sctx.save();
          tracePoly(sctx, wz.poly, 0, 0);
          sctx.clip();
          sctx.drawImage(ws.buf, ws.bx, ws.by);
          sctx.globalCompositeOperation = 'screen';
          sctx.globalAlpha = presetKey === 'malam' ? 0.14 : 0.22;
          var ox = (t * 18) % 256;
          for (var tx = -256 + ox; tx < ws.bw; tx += 256) {
            sctx.drawImage(noiseStrip, ws.bx + tx, ws.by + 8, 256, ws.bh - 10);
          }
          sctx.restore();
        } else {
          var slices = 16, sH = ws.bh / slices;
          for (var s = 0; s < slices; s++) {
            var wv = Math.sin(t * 3.2 - s * 0.72) * 3.6 + Math.cos(t * 1.9 + s * 1.1) * 1.6;
            bctx.drawImage(ws.src, 0, s * sH, ws.bw, sH + 0.8, wv, s * sH, ws.bw, sH + 0.8);
          }
          sctx.save();
          tracePoly(sctx, wz.poly, 0, 0);
          sctx.clip();
          sctx.drawImage(ws.buf, ws.bx, ws.by);
          sctx.globalCompositeOperation = 'screen';
          sctx.globalAlpha = presetKey === 'malam' ? 0.16 : 0.26;
          var move = (t * 95 * wz.speed * 2.2) % 256;
          for (var rx = -256 + move; rx < ws.bw; rx += 256) {
            sctx.drawImage(noiseStrip, ws.bx + rx, ws.by, 256, ws.bh);
          }
          sctx.restore();
        }
      }

      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      var foamMul = presetKey === 'malam' ? 0.45 : 1.0;
      for (var sf = 0; sf < streamFoam.length; sf++) {
        var f = streamFoam[sf];
        if (f.u < 0 || f.u > 1) continue;
        var p = samplePolyline(RIVER_STREAMS[f.streamIdx], f.u);
        sctx.save();
        sctx.translate(p.x - Math.sin(p.ang) * f.lat, p.y + Math.cos(p.ang) * f.lat);
        sctx.rotate(p.ang);
        sctx.globalAlpha = f.alpha * foamMul * Math.sin(f.u * Math.PI);
        sctx.drawImage(foamPuff, -f.len * 0.6, -5.5, f.len * 1.2, 11);
        sctx.restore();
      }
      if (presetKey !== 'malam') {
        for (var gi = 0; gi < glints.length; gi++) {
          var gl = glints[gi], pulse = Math.max(0, Math.sin(t * gl.speed + gl.phase));
          if (pulse < 0.72) continue;
          sctx.globalAlpha = ((pulse - 0.72) / 0.28) * 0.45 * pCfg.sunScale;
          sctx.fillStyle = '#fff9df';
          sctx.beginPath();
          sctx.ellipse(gl.x, gl.y, gl.size * 2.2, gl.size * 0.75, 0.14, 0, Math.PI * 2);
          sctx.fill();
        }
      }
      sctx.restore();
    }

    function drawWaterfalls(t, pCfg) {
      for (var i = 0; i < wfFlows.length; i++) {
        var fw = wfFlows[i], cfg = fw.cfg, bctx = fw.bctx;
        var th = cfg.th, tw = cfg.tw, shift = th * cfg.shiftFrac;
        var p1 = (t * cfg.speed) % 1, p2 = (p1 + 0.5) % 1;
        var w1 = 1 - Math.abs(2 * p1 - 1), w2 = 1 - w1;
        var dy1 = p1 * shift, dy2 = p2 * shift;
        var spanY = fw.y1 - fw.y0, slices = cfg.slices;

        bctx.clearRect(0, 0, fw.bw, fw.bh);
        bctx.globalCompositeOperation = 'source-over';
        bctx.globalAlpha = 1;

        for (var s = 0; s < slices; s++) {
          var yTop = fw.y0 + spanY * (s / slices), yBot = fw.y0 + spanY * ((s + 1) / slices) + 0.6;
          var yMid = (yTop + yBot) * 0.5, pr = interpNodes(cfg.nodes, yMid);
          var srcH = th * ((yBot - yTop) / spanY) * cfg.texScale;
          var srcY1 = ((((yMid - fw.y0) / spanY) * th * cfg.texScale - dy1) % th + th) % th;
          bctx.drawImage(fw.tex2x, 0, srcY1, tw, srcH, (pr[0] - pr[1]) - fw.bx0, yTop - fw.by0, pr[1] * 2, yBot - yTop);
        }
        if (w2 > 0.005) {
          bctx.globalAlpha = w2;
          for (var s2 = 0; s2 < slices; s2++) {
            var yTop2 = fw.y0 + spanY * (s2 / slices), yBot2 = fw.y0 + spanY * ((s2 + 1) / slices) + 0.6;
            var yMid2 = (yTop2 + yBot2) * 0.5, pr2 = interpNodes(cfg.nodes, yMid2);
            var srcH2 = th * ((yBot2 - yTop2) / spanY) * cfg.texScale;
            var srcY2 = ((((yMid2 - fw.y0) / spanY) * th * cfg.texScale - dy2) % th + th) % th;
            bctx.drawImage(fw.tex2x, 0, srcY2, tw, srcH2, (pr2[0] - pr2[1]) - fw.bx0, yTop2 - fw.by0, pr2[1] * 2, yBot2 - yTop2);
          }
        }
        bctx.globalAlpha = 1;
        bctx.globalCompositeOperation = 'destination-in';
        bctx.drawImage(fw.maskC, 0, 0);
        bctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(fw.bufC, fw.bx0, fw.by0);
      }

      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      for (var fi = 0; fi < wfFlows.length; fi++) {
        var fw2 = wfFlows[fi], cf = fw2.cfg;
        var yy0 = cf.nodes[0][1] + 5, yy1 = cf.nodes[cf.nodes.length - 1][1] - 4;
        for (var k = 0; k < fw2.seeds.length; k++) {
          var sd = fw2.seeds[k], u = (sd.phase + t * cf.puffSpeed) % 1;
          var easeU = u * (0.68 + 0.32 * u), y = yy0 + (yy1 - yy0) * easeU;
          var prP = interpNodes(cf.nodes, y);
          var x = prP[0] + sd.uOff * (prP[1] * 0.54) + Math.sin(t * sd.wobbleFreq + sd.rot) * (prP[1] * 0.14);
          var sz = (cf.puffMin + (cf.puffMax - cf.puffMin) * easeU) * sd.sizeMul;
          sctx.globalAlpha = cf.puffAlpha * pCfg.puffMul * Math.sin(u * Math.PI);
          sctx.drawImage(foamPuff, x - sz * 0.5, y - sz * 0.5, sz, sz);
        }
      }
      for (var m = 0; m < 4; m++) {
        var mp = (t * 0.36 + m / 4) % 1, ms = 36 + mp * 26;
        sctx.globalAlpha = (pCfg.mistAlpha * 0.52) * Math.sin(mp * Math.PI);
        sctx.drawImage(foamPuff, 720 + m * 22 + Math.sin(t * 1.2 + m) * 6 - ms * 0.5, 246 - mp * 8 - ms * 0.42, ms, ms * 0.84);
      }
      for (var b = 0; b < 6; b++) {
        var bp = (t * 0.34 + b / 6) % 1, bs = 46 + bp * 34;
        sctx.globalAlpha = (pCfg.mistAlpha * 0.88) * Math.sin(bp * Math.PI);
        sctx.drawImage(foamPuff, 656 + b * 20 + Math.sin(t * 1.4 + b * 2.1) * 8 - bs * 0.5, 456 + Math.cos(t * 1.8 + b * 1.7) * 5 - bp * 12 - bs * 0.44, bs, bs * 0.88);
      }
      sctx.restore();
    }

    function drawMistAndSunbeams(t, pCfg) {
      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < 4; i++) {
        var phase = (t * 0.09 + i * 0.25) % 1;
        var x = 520 + phase * 340 + Math.sin(t * 0.3 + i) * 30;
        var y = 418 + (i % 2) * 32 - Math.sin(phase * Math.PI) * 26;
        var sz = 190 + i * 35;
        sctx.globalAlpha = pCfg.mistAlpha * 0.46 * Math.sin(phase * Math.PI);
        sctx.drawImage(foamPuff, x - sz * 0.5, y - sz * 0.28, sz, sz * 0.56);
      }
      var br = pCfg.beamRgb[0], bg = pCfg.beamRgb[1], bb = pCfg.beamRgb[2];
      var beams = [[330, 88, 0.85, 0.31], [455, 118, 1.00, 0.24], [590, 92, 0.72, 0.37]];
      for (var bi = 0; bi < beams.length; bi++) {
        var bm = beams[bi], breathe = 0.76 + 0.24 * Math.sin(t * bm[3] + bi * 1.9);
        var xTop = bm[0], wTop = bm[1] * 0.42, xBot = bm[0] + 0.48 * 540, wBot = bm[1] * 1.28;
        var grad = sctx.createLinearGradient(xTop, 0, xBot, 540);
        var a0 = pCfg.beamMul * bm[2] * breathe;
        grad.addColorStop(0.0, 'rgba(' + br + ',' + bg + ',' + bb + ',' + (a0 * 1.15) + ')');
        grad.addColorStop(0.55, 'rgba(' + br + ',' + bg + ',' + bb + ',' + (a0 * 0.65) + ')');
        grad.addColorStop(1.0, 'rgba(' + br + ',' + bg + ',' + bb + ',0)');
        sctx.fillStyle = grad;
        sctx.beginPath();
        sctx.moveTo(xTop - wTop, 0); sctx.lineTo(xTop + wTop, 0);
        sctx.lineTo(xBot + wBot, 540); sctx.lineTo(xBot - wBot, 540);
        sctx.closePath();
        sctx.fill();
      }
      sctx.restore();
    }

    function drawRipples() {
      if (ripples.length === 0) return;
      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < ripples.length; i++) {
        var rp = ripples[i], p = rp.age / rp.maxAge;
        var r = 4 + (1 - Math.pow(1 - p, 2)) * rp.maxR;
        var a = (1 - p) * 0.52 * rp.strength;
        sctx.strokeStyle = 'rgba(232,248,255,' + a + ')';
        sctx.lineWidth = 2.0 - p * 1.1;
        sctx.beginPath();
        sctx.ellipse(rp.x, rp.y, r, r * 0.30, 0, 0, Math.PI * 2);
        sctx.stroke();
        if (p > 0.16) {
          sctx.strokeStyle = 'rgba(218,240,250,' + (a * 0.62) + ')';
          sctx.lineWidth = 1.2;
          sctx.beginPath();
          sctx.ellipse(rp.x, rp.y, r * 0.62, r * 0.62 * 0.30, 0, 0, Math.PI * 2);
          sctx.stroke();
        }
      }
      sctx.restore();
    }

    function litLeafColor(rgb, sun, isWet, isFar) {
      var r = rgb[0], g = rgb[1], b = rgb[2];
      if (presetKey === 'malam') {
        var mm = 0.42 + sun * 0.45;
        r = r * mm * 0.68; g = g * mm * 0.86; b = b * mm * 1.08 + 10;
      } else if (presetKey === 'senja') {
        var ms = 0.60 + sun * 0.58;
        r = r * ms + sun * 34 - (1 - sun) * 8; g = g * ms + sun * 12 - (1 - sun) * 6; b = b * ms + (1 - sun) * 10 - sun * 12;
      } else {
        var md = 0.60 + sun * 0.56;
        r = r * md + sun * 24 - (1 - sun) * 8; g = g * md + sun * 18 - (1 - sun) * 2; b = b * md + (1 - sun) * 7 - sun * 8;
      }
      if (isWet) { r *= 0.84; g *= 0.88; b *= 0.90; }
      if (isFar) { r = r * 0.72 + 128 * 0.28; g = g * 0.72 + 144 * 0.28; b = b * 0.72 + 132 * 0.28; }
      return 'rgb(' + Math.round(clamp(r, 0, 255)) + ',' + Math.round(clamp(g, 0, 255)) + ',' + Math.round(clamp(b, 0, 255)) + ')';
    }

    function drawLeaves(layer) {
      sctx.save();
      for (var i = 0; i < leaves.length; i++) {
        var lf = leaves[i], isFar = lf.depth === 0;
        if (layer === 'far' && !isFar) continue;
        if (layer === 'nearMid' && isFar) continue;
        var isWater = lf.state === 'floating' || lf.state === 'driftingPool';
        var sun = getSunlightFactor(lf.x, lf.y, presetKey);
        var alpha = lf.baseAlpha * lf.fade;
        if (isFar && lf.y > 410) alpha *= clamp((462 - lf.y) / 52, 0, 1);
        if (alpha <= 0.01) continue;
        var s = isWater ? lf.size * (0.86 + lf.streamU * 0.48) : lf.size;

        sctx.save();
        sctx.translate(lf.x, lf.y);
        sctx.rotate(lf.angle);
        if (isWater) {
          sctx.scale(1.0, 0.38);
          sctx.fillStyle = 'rgba(10,24,20,' + (0.28 * alpha) + ')';
          sctx.beginPath();
          sctx.ellipse(0.6, 2.8, s * 0.96, s * 0.56, 0, 0, Math.PI * 2);
          sctx.fill();
        } else if (!isFar) {
          sctx.scale(1.0, 0.52 + 0.48 * Math.abs(Math.cos(lf.curlPhase)));
        }
        sctx.globalAlpha = alpha;
        sctx.fillStyle = litLeafColor(lf.color, sun, isWater, isFar);
        sctx.beginPath();
        sctx.moveTo(-s, 0);
        sctx.quadraticCurveTo(-s * 0.15, -s * 0.62, s, 0);
        sctx.quadraticCurveTo(-s * 0.15, s * 0.62, -s, 0);
        sctx.closePath();
        sctx.fill();
        if (lf.depth >= 1) {
          if (sun > 0.42 && presetKey !== 'malam') {
            sctx.strokeStyle = 'rgba(255,244,185,' + (0.34 * sun) + ')';
            sctx.lineWidth = lf.depth === 2 ? 0.9 : 0.65;
            sctx.beginPath();
            sctx.moveTo(-s * 0.85, -s * 0.05);
            sctx.quadraticCurveTo(-s * 0.05, -s * 0.50, s * 0.82, -s * 0.02);
            sctx.stroke();
          }
          if (lf.depth === 2) {
            sctx.strokeStyle = 'rgba(20,38,16,' + (0.32 + (1 - sun) * 0.18) + ')';
            sctx.lineWidth = 0.7;
            sctx.beginPath();
            sctx.moveTo(-s * 1.18, 0); sctx.lineTo(s * 0.78, 0);
            sctx.stroke();
          }
        }
        sctx.restore();
      }
      sctx.restore();
    }

    function drawFireflies(t) {
      if (presetKey !== 'malam') return;
      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < fireflies.length; i++) {
        var f = fireflies[i];
        var x = f.x + Math.sin(t * f.freq + f.phase) * f.ampX;
        var y = f.y + Math.cos(t * f.freq * 0.82 + f.phase * 1.3) * f.ampY;
        var glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * (1.8 + f.freq) + f.phase), 2);
        var grad = sctx.createRadialGradient(x, y, 0.2, x, y, f.size * 5.2);
        grad.addColorStop(0, 'rgba(255,244,160,' + (0.85 * glow) + ')');
        grad.addColorStop(0.35, 'rgba(182,238,118,' + (0.36 * glow) + ')');
        grad.addColorStop(1, 'rgba(120,210,80,0)');
        sctx.fillStyle = grad;
        sctx.beginPath();
        sctx.arc(x, y, f.size * 5.2, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.restore();
    }

    function getCoverCrop() {
      var srcR = BASE_W / BASE_H, dstR = Math.max(0.01, state.w / Math.max(1, state.h));
      if (dstR > srcR) {
        var sh = BASE_W / dstR;
        return { sx: 0, sy: (BASE_H - sh) * focusY, sw: BASE_W, sh: sh };
      }
      var sw = BASE_H * dstR;
      return { sx: (BASE_W - sw) * focusX, sy: 0, sw: sw, sh: BASE_H };
    }

    function render() {
      if (!state.ready || state.w <= 0 || state.h <= 0) return;
      var pCfg = PRESETS[presetKey] || PRESETS.hutan;
      var wCfg = WINDS[windKey] || WINDS.normal;
      var t = state.t;

      sctx.globalAlpha = 1;
      sctx.drawImage(bgCache, 0, 0);
      drawTrees(t, wCfg);
      drawRivers(t, pCfg);
      drawWaterfalls(t, pCfg);
      drawLeaves('far');
      drawMistAndSunbeams(t, pCfg);
      drawRipples();
      drawLeaves('nearMid');
      drawFireflies(t);

      if (pCfg.tint) { sctx.fillStyle = pCfg.tint; sctx.fillRect(0, 0, BASE_W, BASE_H); }

      var crop = getCoverCrop();
      ctx.clearRect(0, 0, state.w, state.h);
      ctx.drawImage(sceneCanvas, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, state.w, state.h);

      var sg = ctx.createLinearGradient(0, 0, state.w * 0.72, 0);
      sg.addColorStop(0, 'rgba(6,16,12,' + pCfg.scrim + ')');
      sg.addColorStop(1, 'rgba(6,16,12,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, state.w, state.h);
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      state.w = Math.max(1, Math.round(rect.width));
      state.h = Math.max(1, Math.round(rect.height));
      state.dpr = Math.min(2, global.devicePixelRatio || 1);
      canvas.width = Math.round(state.w * state.dpr);
      canvas.height = Math.round(state.h * state.dpr);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      if (state.ready) render();
    }

    function loop(ts) {
      if (state.destroyed) return;
      state.rafId = global.requestAnimationFrame(loop);
      if (state.paused) { state.lastTs = ts; return; }
      if (!state.lastTs) state.lastTs = ts;
      var dt = clamp((ts - state.lastTs) * 0.001, 0.001, 0.05);
      state.lastTs = ts;
      update(dt);
      render();
      state.fpsAcc += dt;
      state.fpsFrames += 1;
      if (state.fpsAcc >= 0.6) {
        state.fps = Math.round(state.fpsFrames / state.fpsAcc);
        state.fpsAcc = 0; state.fpsFrames = 0;
        if (onFps && ts - state.lastFpsEmit > 500) { state.lastFpsEmit = ts; onFps(state.fps); }
      }
    }

    function onContainerClick(ev) {
      if (!state.ready) return;
      var rect = container.getBoundingClientRect();
      api.tapWater((ev.clientX - rect.left) / Math.max(1, rect.width), (ev.clientY - rect.top) / Math.max(1, rect.height));
    }

    function onVisChange() {
      state.paused = document.hidden;
      if (!state.paused) state.lastTs = 0;
    }

    // Muat foto latar tanpa crossOrigin agar aman di file:// Android Chrome & WebView
    var img = new Image();
    img.onload = function () {
      if (state.destroyed) return;
      bgCtx.clearRect(0, 0, BASE_W, BASE_H);
      bgCtx.drawImage(img, 0, 0, BASE_W, BASE_H);
      bakeTrees();
      bakeWaterZones();
      bakeWaterfalls();
      syncLeafPopulation(true);
      state.ready = true;
      resize();
      state.lastTs = 0;
      state.rafId = global.requestAnimationFrame(loop);
    };
    img.onerror = function () {
      var fg = bgCtx.createLinearGradient(0, 0, 0, BASE_H);
      fg.addColorStop(0, '#1e3a2c'); fg.addColorStop(1, '#0d2018');
      bgCtx.fillStyle = fg; bgCtx.fillRect(0, 0, BASE_W, BASE_H);
      bgCtx.fillStyle = 'rgba(255,255,255,0.85)'; bgCtx.font = 'bold 28px sans-serif'; bgCtx.textAlign = 'center';
      bgCtx.fillText('bg.jpg tidak ditemukan di folder ini', BASE_W / 2, BASE_H / 2);
      state.ready = true;
      resize();
    };
    img.src = bgSrc;

    global.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisChange);
    container.addEventListener('click', onContainerClick);

    var api = {
      setPreset: function (key) {
        if (PRESETS[key]) { presetKey = key; if (state.ready) render(); }
        return presetKey;
      },
      setWind: function (key) {
        if (WINDS[key]) { windKey = key; syncLeafPopulation(false); }
        return windKey;
      },
      setFocus: function (fx, fy) {
        if (fx !== undefined) focusX = clamp(fx, 0, 1);
        if (fy !== undefined) focusY = clamp(fy, 0, 1);
        if (state.ready) render();
      },
      tapWater: function (xNorm, yNorm) {
        var crop = getCoverCrop(), wx, wy;
        if (xNorm !== undefined && yNorm !== undefined) {
          wx = crop.sx + xNorm * crop.sw; wy = crop.sy + yNorm * crop.sh;
          if (wy < 466) { wx = 640 + Math.random() * 200; wy = 478 + Math.random() * 26; }
        } else {
          wx = 650 + Math.random() * 320; wy = 482 + Math.random() * 110;
        }
        spawnRipple(wx, wy, 1.25);
        spawnRipple(wx + (Math.random() - 0.5) * 28, wy + (Math.random() - 0.5) * 10, 0.72);
      },
      triggerRipple: function (xNorm, yNorm) { api.tapWater(xNorm, yNorm); },
      getFps: function () { return state.fps; },
      resize: resize,
      pause: function () { state.paused = true; },
      resume: function () { state.paused = false; state.lastTs = 0; },
      destroy: function () {
        state.destroyed = true;
        global.cancelAnimationFrame(state.rafId);
        global.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisChange);
        container.removeEventListener('click', onContainerClick);
        if (container._waterfallInstance === api) container._waterfallInstance = null;
      }
    };

    container._waterfallInstance = api;
    return api;
  }

  global.WaterfallHeader = { init: createEngine };

  function autoBoot() {
    var nodes = document.querySelectorAll('[data-waterfall-auto="true"]');
    for (var i = 0; i < nodes.length; i++) createEngine(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoBoot);
  else autoBoot();
})(window);
