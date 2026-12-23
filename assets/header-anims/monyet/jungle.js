/* Engine Canvas 2D — Header Jungle Walk (SVG-only, Android WebView & file:// safe) */
(function () {
  'use strict';

  var CFG = {
    bgW: 2986,
    bgH: 1280,
    trailYRatio: 0.892,
    focusY: 0.90,
    svgFile: '984956_279.svg',
    svgW: 800,
    svgH: 800,
    sheetScale: 2, // rasterize sekali ke 1600x1600 agar tajam & ringan di HP
    refH: 148,
    frames: 16,
    contactFrames: [0, 8], // F1 dan F9 (indeks 0-based)
    bobTable: [3, 3, 1, 2, 3, 6, 9, 6, 3, 2, 0, 2, 3, 6, 9, 6],
    defaultFps: 16
  };

  // Koordinat crop presisi dari <g id="GORILLA_x5F_*"> (ax = kunci kepala, fy = garis kaki)
  var STANDBY_FRAME = { x: 377, y: 5, w: 102, h: 143, ax: 66.1, fy: 140.1 };

  var WALK_FRAMES = [
    { x:  40, y: 163, w: 139, h: 145, ax: 102.6, fy: 143.7 }, // 1
    { x: 244, y: 164, w: 135, h: 144, ax:  99.4, fy: 142.7 }, // 2
    { x: 455, y: 166, w: 129, h: 143, ax:  93.2, fy: 140.7 }, // 3
    { x: 668, y: 164, w: 105, h: 144, ax:  68.9, fy: 142.7 }, // 4
    { x:  71, y: 326, w: 106, h: 146, ax:  70.2, fy: 143.1 }, // 5
    { x: 260, y: 322, w: 116, h: 149, ax:  80.0, fy: 147.1 }, // 6
    { x: 442, y: 319, w: 136, h: 152, ax: 100.3, fy: 150.1 }, // 7
    { x: 641, y: 323, w: 135, h: 148, ax:  99.3, fy: 146.1 }, // 8
    { x:  46, y: 487, w: 131, h: 146, ax:  95.4, fy: 143.8 }, // 9
    { x: 250, y: 489, w: 126, h: 143, ax:  90.7, fy: 141.8 }, // 10
    { x: 450, y: 490, w: 124, h: 143, ax:  88.8, fy: 140.8 }, // 11
    { x: 660, y: 488, w: 118, h: 145, ax:  82.0, fy: 142.8 }, // 12
    { x:  71, y: 647, w: 105, h: 147, ax:  69.4, fy: 144.0 }, // 13
    { x: 262, y: 644, w: 103, h: 149, ax:  67.6, fy: 147.0 }, // 14
    { x: 469, y: 641, w: 109, h: 152, ax:  73.0, fy: 150.0 }, // 15
    { x: 650, y: 644, w: 123, h: 149, ax:  87.2, fy: 147.0 }  // 16
  ];

  // Area teks pink ("Static Pose" & angka 1-16) untuk dihapus sekali saat bake SVG
  var TEXT_MASKS = [
    [ 27.0, 153.7,  8.9, 20.8], // 1
    [227.6, 153.4, 14.4, 21.1], // 2
    [436.1, 153.4, 14.1, 21.4], // 3
    [638.2, 153.7, 16.0, 20.8], // 4
    [ 21.1, 314.2, 14.1, 21.1], // 5
    [223.0, 313.9, 15.2, 21.4], // 6
    [433.2, 314.2, 14.2, 20.8], // 7
    [638.7, 313.9, 15.0, 21.4], // 8
    [ 26.3, 474.6, 15.0, 21.4], // 9
    [227.8, 474.6, 27.2, 21.4], // 10
    [428.2, 474.9, 23.0, 20.8], // 11
    [631.1, 474.6, 26.8, 21.1], // 12
    [ 26.7, 635.8, 26.5, 21.4], // 13
    [225.4, 636.1, 27.6, 20.8], // 14
    [427.6, 636.1, 26.4, 21.1], // 15
    [631.0, 635.8, 27.3, 21.4], // 16
    [300.6,   6.9, 94.6, 17.5]  // Static Pose
  ];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function coverRect(srcW, srcH, dstW, dstH, focusY) {
    var srcR = srcW / srcH;
    var dstR = dstW / dstH;
    var w, h, x, y;
    if (dstR > srcR) {
      w = dstW;
      h = dstW / srcR;
      x = 0;
      y = (dstH - h) * focusY;
    } else {
      h = dstH;
      w = dstH * srcR;
      x = (dstW - w) * 0.5;
      y = 0;
    }
    return { x: x, y: y, w: w, h: h };
  }

  function createEngine(container, opts) {
    opts = opts || {};

    var canvas = container.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      container.insertBefore(canvas, container.firstChild);
    }
    var ctx = canvas.getContext('2d');

    function grab(role) {
      return container.querySelector('[data-jg="' + role + '"]');
    }

    var imgs = {
      bg: grab('bg'),
      fg: grab('fg'),
      bf: grab('butterfly'),
      leaf1: grab('leaf1'),
      leaf2: grab('leaf2')
    };

    var sheet = document.createElement('canvas');
    var sheetReady = false;
    var sheetFailed = false;
    var svgLoadToken = 0;
    var activeSvgImg = null;
    var svgStatus = { state: 'loading', label: 'init', w: 0, h: 0, reason: '' };

    function reportSvg(stateName, info) {
      svgStatus = {
        state: stateName,
        label: (info && info.label) || '',
        w: (info && info.w) || 0,
        h: (info && info.h) || 0,
        reason: (info && info.reason) || ''
      };
      if (typeof opts.onSvgState === 'function') {
        opts.onSvgState(stateName, svgStatus);
      }
    }

    function bakeFromImage(img, token, label) {
      if (token !== svgLoadToken || state.destroyed) return;
      try {
        var S = CFG.sheetScale;
        sheet.width = CFG.svgW * S;
        sheet.height = CFG.svgH * S;
        var sctx = sheet.getContext('2d');
        sctx.clearRect(0, 0, sheet.width, sheet.height);
        sctx.drawImage(img, 0, 0, sheet.width, sheet.height);
        for (var i = 0; i < TEXT_MASKS.length; i++) {
          var m = TEXT_MASKS[i];
          sctx.clearRect(m[0] * S, m[1] * S, m[2] * S, m[3] * S);
        }
        sheetReady = true;
        sheetFailed = false;
        reportSvg('ok', {
          label: label,
          w: img.naturalWidth || CFG.svgW,
          h: img.naturalHeight || CFG.svgH
        });
        renderNow();
      } catch (e) {
        sheetReady = false;
        sheetFailed = true;
        reportSvg('err', {
          label: label,
          reason: 'drawImage gagal: ' + (e && e.message ? e.message : 'unknown')
        });
      }
    }

    function loadSvg(src, label, loadOpts) {
      loadOpts = loadOpts || {};
      var token = ++svgLoadToken;
      var tag = label || 'direct';

      sheetReady = false;
      sheetFailed = false;
      reportSvg('loading', { label: tag });

      if (activeSvgImg) {
        activeSvgImg.onload = null;
        activeSvgImg.onerror = null;
      }

      var img = new Image();
      activeSvgImg = img;

      img.onload = function () {
        if (token !== svgLoadToken || state.destroyed) return;
        var nw = img.naturalWidth || 0;
        var nh = img.naturalHeight || 0;
        if (nw <= 0 && !loadOpts.allowZeroSize) {
          sheetFailed = true;
          reportSvg('err', {
            label: tag,
            w: nw,
            h: nh,
            reason: 'naturalWidth=0 (SVG tanpa atribut width/height)'
          });
          return;
        }
        bakeFromImage(img, token, tag);
      };

      img.onerror = function () {
        if (token !== svgLoadToken || state.destroyed) return;
        sheetFailed = true;
        reportSvg('err', {
          label: tag,
          reason: 'event error (MIME atau akses file SVG diblokir)'
        });
      };

      img.src = src;
    }

    var width = 393;
    var height = 156;
    var dpr = 1;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var state = {
      paused: false,
      vfxOn: true,
      fps: CFG.defaultFps,
      mode: 'walk', // 'walk' | 'idle'
      xNorm: 0.62,
      dir: 1,       // 1 = kanan, -1 = kiri
      frameFloat: 0,
      lastFrameIdx: -1,
      modeTimer: 8.5,
      hopTime: -1,
      hopDur: 0.56,
      hopPeak: 0,
      boostTimer: 0,
      time: 0,
      rafId: 0,
      lastTs: 0,
      destroyed: false
    };

    // Anak monyet kecil: mengikuti induknya dari belakang dengan jeda halus
    var baby = {
      xNorm: 0.46,
      dir: 1,
      frameFloat: 3.7,
      mode: 'walk',
      hopTime: -1,
      hopDur: 0.50,
      hopPeak: 0,
      hopDelay: -1
    };

    var dust = [];
    var motes = [];
    var leaves = [];
    var butterflies = [];

    function makeLeaf(randomY) {
      return {
        x: Math.random() * 1.15 - 0.1,
        y: randomY ? Math.random() : -0.14 - Math.random() * 0.35,
        vy: 0.12 + Math.random() * 0.11,
        swayAmp: 0.02 + Math.random() * 0.035,
        swayFreq: 1.1 + Math.random() * 1.3,
        ph: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.4,
        sz: 12 + Math.random() * 10,
        kind: Math.random() < 0.55 ? 1 : 2,
        alpha: 0.68 + Math.random() * 0.25
      };
    }

    function initParticles() {
      motes = [];
      for (var i = 0; i < 20; i++) {
        motes.push({
          x: Math.random(),
          y: Math.random() * 0.86,
          r: 1 + Math.random() * 2.1,
          vx: 0.008 + Math.random() * 0.015,
          vy: -0.006 - Math.random() * 0.012,
          ph: Math.random() * Math.PI * 2,
          a: 0.35 + Math.random() * 0.45
        });
      }
      leaves = [];
      for (var j = 0; j < 7; j++) {
        leaves.push(makeLeaf(true));
      }
      butterflies = [
        { x: 0.42, y: 0.38, vx: 0.048, ph: 0.2, wing: 0, sc: 0.96, flee: 0, tint: '#FFE066', tint2: '#FF9F1C' },
        { x: 0.78, y: 0.28, vx: -0.036, ph: 2.1, wing: 1.8, sc: 0.78, flee: 0, tint: '#A8E6FF', tint2: '#4EA8DE' }
      ];
    }

    function spawnDust(px, py, count, burst) {
      if (!state.vfxOn) return;
      for (var i = 0; i < count; i++) {
        var ang = burst ? (-Math.PI * Math.random()) : (-Math.PI * 0.15 - Math.random() * Math.PI * 0.7);
        var spd = burst ? (34 + Math.random() * 58) : (12 + Math.random() * 24);
        dust.push({
          x: px + (Math.random() - 0.5) * (burst ? 22 : 10),
          y: py - Math.random() * 3,
          vx: Math.cos(ang) * spd - (burst ? 0 : state.dir * 18),
          vy: Math.sin(ang) * spd * 0.45 - 8,
          r: (burst ? 4.5 : 2.8) + Math.random() * 3.5,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.32,
          tint: Math.random() < 0.5 ? '#EBD3AE' : '#D5B083'
        });
      }
      if (dust.length > 48) dust.splice(0, dust.length - 48);
    }

    function getBgSize() {
      if (ready(imgs.bg)) {
        return { w: imgs.bg.naturalWidth, h: imgs.bg.naturalHeight };
      }
      return { w: CFG.bgW, h: CFG.bgH };
    }

    function getLayout() {
      var bsz = getBgSize();
      var bgRect = coverRect(bsz.w, bsz.h, width, height, CFG.focusY);
      var trailY = bgRect.y + bgRect.h * CFG.trailYRatio;
      var monkeyH = Math.min(bgRect.h * 0.56, height * 0.76);
      var monkeyW = monkeyH;
      return { bgRect: bgRect, trailY: trailY, monkeyW: monkeyW, monkeyH: monkeyH };
    }

    function renderNow() {
      var L = getLayout();
      var hopOffset = 0;
      if (state.hopTime >= 0) {
        var p = clamp(state.hopTime / state.hopDur, 0, 1);
        hopOffset = Math.sin(p * Math.PI) * state.hopPeak;
      }
      draw(L.bgRect, L.trailY, L.monkeyW, L.monkeyH, hopOffset);
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(80, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      renderNow();
    }

    function triggerHop() {
      if (state.hopTime < 0) {
        state.hopTime = 0;
        state.hopPeak = Math.min(height * 0.24, 34);
        state.boostTimer = 2.0;
        if (state.mode === 'idle') {
          state.mode = 'walk';
          state.modeTimer = 6 + Math.random() * 4;
        }
        baby.hopDelay = 0.20; // anak ikut melompat sesaat setelah induknya
        var L = getLayout();
        spawnDust(state.xNorm * width, L.trailY, 9, true);
        for (var i = 0; i < butterflies.length; i++) {
          butterflies[i].flee = 1.6;
        }
      }
    }

    function update(dt) {
      state.time += dt;
      var parentX0 = state.xNorm;
      if (state.boostTimer > 0) state.boostTimer = Math.max(0, state.boostTimer - dt);

      var L = getLayout();
      var bgRect = L.bgRect;
      var trailY = L.trailY;
      var monkeyW = L.monkeyW;
      var monkeyH = L.monkeyH;

      var hopOffset = 0;
      if (state.hopTime >= 0) {
        state.hopTime += dt;
        var p = state.hopTime / state.hopDur;
        if (p >= 1) {
          state.hopTime = -1;
          spawnDust(state.xNorm * width, trailY, 7, true);
        } else {
          hopOffset = Math.sin(p * Math.PI) * state.hopPeak;
        }
      }

      if (!reduced) {
        state.modeTimer -= dt;
        if (state.modeTimer <= 0 && state.hopTime < 0) {
          if (state.mode === 'walk') {
            state.mode = 'idle';
            state.modeTimer = 2.6 + Math.random() * 1.8;
          } else {
            state.mode = 'walk';
            state.modeTimer = 7.5 + Math.random() * 5.0;
            if (Math.random() < 0.35) state.dir *= -1;
          }
        }
      }

      if (state.mode === 'walk' && !reduced) {
        var speedMult = state.boostTimer > 0 ? 1.45 : 1.0;
        var effFps = state.fps * speedMult;
        state.frameFloat = (state.frameFloat + effFps * dt) % CFG.frames;
        var fIdx = Math.floor(state.frameFloat);

        var pxPerSec = monkeyH * 0.76 * (effFps / 16);
        state.xNorm += (state.dir * pxPerSec * dt) / Math.max(width, 1);

        var pad = (monkeyW * 0.38) / Math.max(width, 1);
        if (state.xNorm > 1 + pad) {
          state.dir = -1;
          state.xNorm = 1 + pad;
        } else if (state.xNorm < -pad) {
          state.dir = 1;
          state.xNorm = -pad;
        }

        if (fIdx !== state.lastFrameIdx) {
          if (state.hopTime < 0 && CFG.contactFrames.indexOf(fIdx) !== -1) {
            spawnDust(state.xNorm * width - state.dir * monkeyW * 0.14, trailY, 3, false);
          }
          state.lastFrameIdx = fIdx;
        }
      }

      var parentDx = state.xNorm - parentX0;

      // — Anak monyet kecil: mengikuti induk dari belakang dengan jeda halus —
      if (baby.hopDelay >= 0) {
        baby.hopDelay -= dt;
        if (baby.hopDelay < 0) {
          baby.hopTime = 0;
          baby.hopPeak = Math.min(height * 0.15, 18);
        }
      }
      if (baby.hopTime >= 0) {
        baby.hopTime += dt;
        if (baby.hopTime >= baby.hopDur) baby.hopTime = -1;
      }

      var gapN = (monkeyW * 0.66) / Math.max(width, 1);
      var babyTargetX = state.xNorm - state.dir * gapN;
      var followDead = (monkeyW * 0.20) / Math.max(width, 1);
      var babyH = monkeyH * 0.56;
      var bNetPx = 0;

      if (reduced) {
        baby.mode = 'idle';
      } else if (state.mode === 'walk') {
        // Induk berjalan: ikut bergerak searah induk + koreksi halus menuju posisi di belakang induk
        var dxpW = babyTargetX - baby.xNorm;
        var corrPx = clamp(dxpW * Math.max(width, 1) * Math.min(1, dt * 2.6), -babyH * 1.5 * dt, babyH * 1.5 * dt);
        bNetPx = (parentDx + corrPx / Math.max(width, 1)) * Math.max(width, 1);
        baby.xNorm += parentDx + corrPx / Math.max(width, 1);
        baby.mode = 'walk';
        baby.frameFloat = (baby.frameFloat + state.fps * 1.22 * dt) % CFG.frames;
      } else {
        // Induk diam: anak menyusul ke posisi di belakang induk lalu berhenti juga
        var dxpI = babyTargetX - baby.xNorm;
        if (Math.abs(dxpI) > followDead) {
          var stepPx = Math.min(babyH * 1.15 * dt, Math.abs(dxpI) * Math.max(width, 1) * Math.min(1, dt * 3.0));
          bNetPx = dxpI > 0 ? stepPx : -stepPx;
          baby.xNorm += bNetPx / Math.max(width, 1);
          baby.mode = 'walk';
          baby.frameFloat = (baby.frameFloat + state.fps * 1.22 * dt) % CFG.frames;
        } else {
          baby.mode = 'idle';
        }
      }
      // Hadap selalu sesuai arah gerak nyata (tidak pernah jalan mundur)
      if (bNetPx > 0.35) baby.dir = 1;
      else if (bNetPx < -0.35) baby.dir = -1;
      else if (baby.mode === 'idle' || state.mode === 'idle') baby.dir = state.dir;
      baby.xNorm = clamp(baby.xNorm, -0.06, 1.06);

      for (var d = dust.length - 1; d >= 0; d--) {
        var pt = dust[d];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          dust.splice(d, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.r += 10 * dt;
      }

      if (state.vfxOn && !reduced) {
        for (var m = 0; m < motes.length; m++) {
          var mt = motes[m];
          mt.x += mt.vx * dt;
          mt.y += mt.vy * dt;
          if (mt.x > 1.04) mt.x = -0.04;
          if (mt.y < -0.04) {
            mt.y = 0.88;
            mt.x = Math.random();
          }
        }
        for (var l = 0; l < leaves.length; l++) {
          var lf = leaves[l];
          lf.y += lf.vy * dt;
          lf.x += 0.035 * dt + Math.sin(state.time * lf.swayFreq + lf.ph) * lf.swayAmp * dt;
          lf.rot += lf.vrot * dt;
          if (lf.y > 1.16 || lf.x > 1.2) leaves[l] = makeLeaf(false);
        }
        for (var b = 0; b < butterflies.length; b++) {
          var bf = butterflies[b];
          var bSpd = bf.flee > 0 ? 2.4 : 1.0;
          if (bf.flee > 0) bf.flee = Math.max(0, bf.flee - dt);
          bf.wing += dt * (bf.flee > 0 ? 18 : 11);
          bf.x += bf.vx * bSpd * dt;
          bf.y += Math.sin(state.time * 2.6 + bf.ph) * 0.06 * dt;
          bf.y = clamp(bf.y, 0.16, 0.72);
          if (bf.x > 1.08) bf.vx = -Math.abs(bf.vx);
          if (bf.x < -0.08) bf.vx = Math.abs(bf.vx);
        }
      }

      draw(bgRect, trailY, monkeyW, monkeyH, hopOffset);
    }

    function drawSunbeams(bgRect) {
      var pulse = 0.82 + 0.18 * Math.sin(state.time * 0.75);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      var beams = [
        [0.14, 0.30, 0.42, 0.64, 0.16],
        [0.32, 0.42, 0.64, 0.80, 0.11]
      ];
      for (var i = 0; i < beams.length; i++) {
        var bm = beams[i];
        var sway = Math.sin(state.time * 0.45 + i * 1.4) * bgRect.w * 0.015;
        var g = ctx.createLinearGradient(
          bgRect.x + bgRect.w * bm[0], bgRect.y,
          bgRect.x + bgRect.w * bm[3], bgRect.y + bgRect.h * 0.86
        );
        g.addColorStop(0, 'rgba(255, 252, 212, ' + (bm[4] * pulse).toFixed(3) + ')');
        g.addColorStop(0.65, 'rgba(235, 250, 200, ' + (bm[4] * 0.35 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(235, 250, 200, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bgRect.x + bgRect.w * bm[0] + sway, bgRect.y);
        ctx.lineTo(bgRect.x + bgRect.w * bm[1] + sway, bgRect.y);
        ctx.lineTo(bgRect.x + bgRect.w * bm[3] + sway * 1.5, bgRect.y + bgRect.h * 0.90);
        ctx.lineTo(bgRect.x + bgRect.w * bm[2] + sway * 1.5, bgRect.y + bgRect.h * 0.90);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function drawProcButterfly(bf) {
      var sz = 11 * bf.sc;
      var flap = 0.25 + 0.75 * Math.abs(Math.sin(bf.wing));
      ctx.save();
      ctx.translate(bf.x * width, bf.y * height);
      ctx.scale(bf.vx >= 0 ? 1 : -1, 1);
      ctx.rotate(Math.sin(bf.wing * 0.5) * 0.12);
      ctx.fillStyle = bf.tint;
      ctx.beginPath();
      ctx.ellipse(-sz * 0.14, -sz * 0.42 * flap, sz * 0.56, sz * 0.46 * flap, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bf.tint2;
      ctx.beginPath();
      ctx.ellipse(-sz * 0.30, -sz * 0.14 * flap, sz * 0.36, sz * 0.30 * flap, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4A2C16';
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 0.40, sz * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawProcLeaf(lf) {
      var s = lf.sz * 0.55;
      ctx.save();
      ctx.globalAlpha = lf.alpha;
      ctx.translate(lf.x * width, lf.y * height);
      ctx.rotate(lf.rot);
      ctx.scale(1, 0.55 + 0.45 * Math.cos(lf.rot * 1.3));
      ctx.fillStyle = lf.kind === 1 ? '#5FAF4B' : '#85C44E';
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.quadraticCurveTo(0, -s * 0.72, s, 0);
      ctx.quadraticCurveTo(0, s * 0.72, -s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = lf.kind === 1 ? '#3B7B2E' : '#5B9632';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, 0);
      ctx.lineTo(s * 0.82, 0);
      ctx.stroke();
      ctx.restore();
    }

    function drawSpriteFrame(frame, monkeyH) {
      var S = CFG.sheetScale;
      var sc = monkeyH / CFG.refH;
      ctx.drawImage(
        sheet,
        frame.x * S, frame.y * S, frame.w * S, frame.h * S,
        -frame.ax * sc, -frame.fy * sc, frame.w * sc, frame.h * sc
      );
    }

    function draw(bgRect, trailY, monkeyW, monkeyH, hopOffset) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Background
      if (ready(imgs.bg)) {
        ctx.drawImage(imgs.bg, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
      } else {
        ctx.fillStyle = '#d7eedb';
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Sunbeams & serbuk cahaya
      if (state.vfxOn) {
        drawSunbeams(bgRect);
        for (var m = 0; m < motes.length; m++) {
          var mt = motes[m];
          var glow = 0.55 + 0.45 * Math.sin(state.time * 2.2 + mt.ph);
          ctx.fillStyle = 'rgba(255, 251, 210, ' + (mt.a * glow).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(mt.x * width, mt.y * height, mt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3a. Anak monyet kecil (digambar dulu agar tampak di belakang induk)
      if (sheetReady) {
        var bHopOffset = 0;
        if (baby.hopTime >= 0) {
          bHopOffset = Math.sin(clamp(baby.hopTime / baby.hopDur, 0, 1) * Math.PI) * baby.hopPeak;
        }
        var bH = monkeyH * 0.56;
        var bx = baby.xNorm * width;
        var bTrailY = trailY - monkeyH * 0.055;
        var bBob = baby.mode === 'walk' ? CFG.bobTable[Math.floor(baby.frameFloat) % 16] : 0;
        var bLift = clamp((bHopOffset + bBob * 0.5) / 42, 0, 0.85);
        ctx.fillStyle = 'rgba(72, 42, 20, ' + (0.20 * (1 - bLift * 0.55)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(bx - baby.dir * bH * 0.04, bTrailY + 1, bH * 0.22 * (1 - bLift * 0.42), Math.max(2.5, bH * 0.05 * (1 - bLift * 0.35)), 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(bx, bTrailY - bHopOffset);
        ctx.scale(baby.dir, 1);
        if (baby.mode === 'idle' && baby.hopTime < 0) {
          var bBreathe = 1 + Math.sin(state.time * 2.6 + 1.3) * 0.02;
          ctx.scale(2 - bBreathe, bBreathe);
          drawSpriteFrame(STANDBY_FRAME, bH);
        } else {
          drawSpriteFrame(WALK_FRAMES[Math.floor(baby.frameFloat) % CFG.frames], bH);
        }
        ctx.restore();
      }

      // 3. Bayangan kontak (muncul ketika SVG siap)
      if (sheetReady) {
        var mx = state.xNorm * width;
        var bob = state.mode === 'walk' ? CFG.bobTable[Math.floor(state.frameFloat) % 16] : 0;
        var liftRatio = clamp((hopOffset + bob * 0.5) / 42, 0, 0.85);
        var shRx = monkeyW * 0.25 * (1 - liftRatio * 0.42);
        var shRy = Math.max(3.5, monkeyH * 0.048 * (1 - liftRatio * 0.35));
        ctx.fillStyle = 'rgba(72, 42, 20, ' + (0.28 * (1 - liftRatio * 0.55)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(mx - state.dir * monkeyW * 0.04, trailY + 1, shRx, shRy, 0, 0, Math.PI * 2);
        ctx.fill();

        // 4. Karakter monyet dari SVG sprite sheet
        var drawY = trailY - hopOffset;
        ctx.save();
        ctx.translate(mx, drawY);
        ctx.scale(state.dir, 1);

        if (state.mode === 'idle' && state.hopTime < 0) {
          var breathe = 1 + Math.sin(state.time * 2.6) * 0.018;
          ctx.scale(2 - breathe, breathe);
          drawSpriteFrame(STANDBY_FRAME, monkeyH);
        } else {
          var fIdx = Math.floor(state.frameFloat) % CFG.frames;
          drawSpriteFrame(WALK_FRAMES[fIdx], monkeyH);
        }
        ctx.restore();
      }

      // 5. Debu langkah kaki
      for (var d = 0; d < dust.length; d++) {
        var pt = dust[d];
        var a = (1 - pt.life / pt.maxLife) * 0.65;
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.tint;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 6. Kupu-kupu & daun jatuh (otomatis procedural tanpa PNG)
      if (state.vfxOn) {
        for (var b = 0; b < butterflies.length; b++) {
          var bf = butterflies[b];
          if (ready(imgs.bf)) {
            var bfFrame = Math.floor(bf.wing) % 4;
            var bfSz = 22 * bf.sc;
            ctx.save();
            ctx.translate(bf.x * width, bf.y * height);
            ctx.scale(bf.vx >= 0 ? 1 : -1, 1);
            ctx.drawImage(imgs.bf, bfFrame * 64, 0, 64, 64, -bfSz / 2, -bfSz / 2, bfSz, bfSz);
            ctx.restore();
          } else {
            drawProcButterfly(bf);
          }
        }
        for (var l = 0; l < leaves.length; l++) {
          var lf = leaves[l];
          var lImg = lf.kind === 1 ? imgs.leaf1 : imgs.leaf2;
          if (ready(lImg)) {
            ctx.save();
            ctx.globalAlpha = lf.alpha;
            ctx.translate(lf.x * width, lf.y * height);
            ctx.rotate(lf.rot);
            ctx.scale(1, 0.55 + 0.45 * Math.cos(lf.rot * 1.3));
            ctx.drawImage(lImg, -lf.sz / 2, -lf.sz / 2, lf.sz, lf.sz);
            ctx.restore();
          } else {
            drawProcLeaf(lf);
          }
        }
        ctx.globalAlpha = 1;
      }

      // 7. Lapisan depan (opsional)
      if (ready(imgs.fg)) {
        var sway = reduced ? 0 : Math.sin(state.time * 1.05) * 2.2;
        ctx.save();
        ctx.translate(sway, 0);
        ctx.drawImage(imgs.fg, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
        ctx.restore();
      }
    }

    function loop(ts) {
      if (state.destroyed) return;
      if (!state.lastTs) state.lastTs = ts;
      var dt = Math.min(0.05, Math.max(0.001, (ts - state.lastTs) / 1000));
      state.lastTs = ts;
      if (!state.paused && !document.hidden) {
        update(dt);
      }
      state.rafId = requestAnimationFrame(loop);
    }

    function onVis() {
      if (document.hidden) state.lastTs = 0;
    }

    function onClick(ev) {
      if (ev.target && ev.target.closest && ev.target.closest('.jg-interactive')) return;
      triggerHop();
    }

    resize();
    initParticles();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    container.addEventListener('click', onClick);
    state.rafId = requestAnimationFrame(loop);

    // Auto-load SVG jika tidak ditangani oleh pemanggil (deferSvg: true)
    if (!opts.deferSvg) {
      var domSvg = grab('svg');
      var domWalk = grab('walk');
      var autoSrc = CFG.svgFile;
      if (domSvg && domSvg.getAttribute('src')) {
        autoSrc = domSvg.getAttribute('src');
      } else if (domWalk && /\.svg(\?.*)?$/i.test(domWalk.getAttribute('src') || '')) {
        autoSrc = domWalk.getAttribute('src');
      }
      loadSvg(autoSrc, 'direct');
    }

    return {
      loadSvg: loadSvg,
      getSvgStatus: function () { return svgStatus; },
      togglePause: function () {
        state.paused = !state.paused;
        state.lastTs = 0;
        return state.paused;
      },
      flipDir: function () {
        state.dir *= -1;
        return state.dir;
      },
      toggleIdle: function () {
        state.mode = state.mode === 'idle' ? 'walk' : 'idle';
        state.modeTimer = 9.0;
        return state.mode;
      },
      hop: triggerHop,
      setFps: function (fps) {
        state.fps = clamp(Number(fps) || 16, 6, 30);
        return state.fps;
      },
      setVfx: function (on) {
        state.vfxOn = !!on;
        return state.vfxOn;
      },
      resize: resize,
      destroy: function () {
        state.destroyed = true;
        cancelAnimationFrame(state.rafId);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVis);
        container.removeEventListener('click', onClick);
        if (activeSvgImg) {
          activeSvgImg.onload = null;
          activeSvgImg.onerror = null;
        }
      }
    };
  }

  window.JungleHeader = { init: createEngine };
})();
