/* ==========================================================================
   SPLIT-FLAP ENGINE (Vanilla JS • Offline • Real-Time Date() • Zero Libs)
   ========================================================================== */
(function () {
  "use strict";

  const DAYS_ID = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
  const MONTHS_ID = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
  const GLYPH_RING = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatBanner(text, len) {
    const clean = String(text || "").toUpperCase().replace(/[^A-Z0-9 .:/-]/g, " ");
    const trimmed = clean.slice(0, len);
    const padTotal = len - trimmed.length;
    const left = Math.floor(padTotal / 2);
    return " ".repeat(left) + trimmed + " ".repeat(padTotal - left);
  }

  function getGreetingByHour(h) {
    if (h >= 4 && h < 11) return "SELAMAT PAGI";
    if (h >= 11 && h < 15) return "SELAMAT SIANG";
    if (h >= 15 && h < 18) return "SELAMAT SORE";
    return "SELAMAT MALAM";
  }

  /* Web Audio mechanical flip click (subtle synthetic clack, zero audio file) */
  let audioCtx = null;
  function playMechanicalClick(volume) {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { audioCtx = new AC(); } catch (e) { return; }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    try {
      const now = audioCtx.currentTime;
      const len = Math.floor(audioCtx.sampleRate * 0.022);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 3.6);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1850 + Math.random() * 420;
      filter.Q.value = 1.6;

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(volume || 0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start(now);
    } catch (e) {}
  }

  /* Bangun satu kartu Split-Flap */
  function createFlapUnit(initialVal, extraClass) {
    const unit = document.createElement("div");
    unit.className = "sf-unit" + (extraClass ? " " + extraClass : "");
    unit.innerHTML =
      '<div class="sf-slot">' +
        '<div class="sf-half sf-half-top sf-static-top"><span class="sf-glyph"></span></div>' +
        '<div class="sf-half sf-half-bottom sf-static-bottom"><span class="sf-glyph"></span><div class="sf-shade"></div></div>' +
        '<div class="sf-half sf-half-top sf-flap-upper"><span class="sf-glyph"></span><div class="sf-shade"></div></div>' +
        '<div class="sf-half sf-half-bottom sf-flap-lower"><span class="sf-glyph"></span><div class="sf-shade"></div></div>' +
        '<div class="sf-hinge-line"></div>' +
        '<div class="sf-pin-l"></div>' +
        '<div class="sf-pin-r"></div>' +
      '</div>';

    const stTop = unit.querySelector(".sf-static-top .sf-glyph");
    const stBot = unit.querySelector(".sf-static-bottom .sf-glyph");
    const flUp = unit.querySelector(".sf-flap-upper .sf-glyph");
    const flLo = unit.querySelector(".sf-flap-lower .sf-glyph");

    let current = initialVal == null ? " " : String(initialVal);
    let busy = false;
    let queue = [];

    function renderInstant(v) {
      const display = v === " " ? "\u00A0" : v;
      stTop.textContent = display;
      stBot.textContent = display;
      flUp.textContent = display;
      flLo.textContent = display;
      current = v;
    }
    renderInstant(current);

    function runFlip(nextVal, durMs, soundOn) {
      if (nextVal === current) {
        pump();
        return;
      }
      busy = true;
      const oldD = current === " " ? "\u00A0" : current;
      const newD = nextVal === " " ? "\u00A0" : nextVal;

      unit.style.setProperty("--sf-dur", durMs + "ms");
      flUp.textContent = oldD;
      stBot.textContent = oldD;
      stTop.textContent = newD;
      flLo.textContent = newD;

      unit.classList.remove("is-flipping");
      // force reflow
      void unit.offsetWidth;
      unit.classList.add("is-flipping");

      if (soundOn) {
        setTimeout(function () { playMechanicalClick(0.045); }, Math.floor(durMs * 0.48));
      }

      setTimeout(function () {
        renderInstant(nextVal);
        unit.classList.remove("is-flipping");
        busy = false;
        pump();
      }, durMs + 16);
    }

    function pump() {
      if (busy || queue.length === 0) return;
      const job = queue.shift();
      runFlip(job.val, job.dur, job.sound);
    }

    return {
      el: unit,
      getValue: function () { return current; },
      setImmediate: function (v) {
        queue.length = 0;
        busy = false;
        unit.classList.remove("is-flipping");
        renderInstant(String(v));
      },
      flipTo: function (v, opts) {
        const target = String(v);
        if (target === current && queue.length === 0) return;
        const o = opts || {};
        const dur = o.dur || 340;
        const sound = !!o.sound;
        const cascade = o.cascade || 0;

        if (cascade > 0 && target.length === 1 && current.length === 1) {
          queue.length = 0;
          let idx = GLYPH_RING.indexOf(current);
          if (idx < 0) idx = 0;
          for (let i = 1; i <= cascade; i++) {
            const g = GLYPH_RING[(idx + i * 2) % GLYPH_RING.length];
            if (g !== target) {
              queue.push({ val: g, dur: Math.max(95, Math.floor(dur * 0.34)), sound: false });
            }
          }
          queue.push({ val: target, dur: dur, sound: sound });
        } else {
          queue.length = 0;
          queue.push({ val: target, dur: dur, sound: sound });
        }
        pump();
      }
    };
  }

  /* Inisialisasi Header Split-Flap */
  function initSplitFlapHeader(rootEl, userOptions) {
    const opts = Object.assign({
      bannerLength: 14,
      messages: [
        "JURNAL HAFALAN",
        "MI PLUS DAFA",
        null, // dinamis ucapan waktu
        "TARGET HAFALAN",
        "TERUS SEMANGAT"
      ],
      sound: false,
      autoRotateSec: 12,
      cascadeOnMessage: true
    }, userOptions || {});

    const stage = rootEl.querySelector(".sf-stage");
    const chassisImg = rootEl.querySelector(".sf-chassis-img");
    const topRow = rootEl.querySelector(".sf-row-top");
    const bottomRow = rootEl.querySelector(".sf-row-bottom");

    // Pastikan unit proporsional selalu akurat di semua browser Android/iOS/PC lama
    function updateScaleUnit() {
      const w = stage.getBoundingClientRect().width || rootEl.getBoundingClientRect().width || 640;
      stage.style.setProperty("--sf-u", (w / 100).toFixed(3) + "px");
    }
    updateScaleUnit();
    let scaleObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      scaleObserver = new ResizeObserver(updateScaleUnit);
      scaleObserver.observe(stage);
    } else {
      window.addEventListener("resize", updateScaleUnit);
    }

    // State
    let paused = false;
    let soundEnabled = !!opts.sound;
    let msgIdx = 0;
    let lastClockKey = "";
    let customTimeOffsetMin = 0;
    let lastAutoRotateAt = Date.now();

    function nowDate() {
      return new Date(Date.now() + customTimeOffsetMin * 60000);
    }

    // Bangun Baris 1: HH : MM  SS   |  SEN  21  DES
    topRow.innerHTML = "";
    const clockGroup = document.createElement("div");
    clockGroup.className = "sf-group sf-clock-group";

    const h1 = createFlapUnit("0");
    const h2 = createFlapUnit("0");
    const colon1 = document.createElement("div");
    colon1.className = "sf-colon";
    colon1.innerHTML = "<span></span><span></span>";
    const m1 = createFlapUnit("0");
    const m2 = createFlapUnit("0");
    const s1 = createFlapUnit("0", "sf-sec sf-accent");
    const s2 = createFlapUnit("0", "sf-sec sf-accent");

    const colon2 = document.createElement("div");
    colon2.className = "sf-colon";
    colon2.style.width = "1.4%";
    colon2.style.opacity = "0.65";
    colon2.innerHTML = "<span></span><span></span>";

    clockGroup.append(h1.el, h2.el, colon1, m1.el, m2.el, colon2, s1.el, s2.el);

    const dateGroup = document.createElement("div");
    dateGroup.className = "sf-group sf-date-group";
    const dayUnit = createFlapUnit("SEN", "sf-wide-3");
    const numUnit = createFlapUnit("21", "sf-wide-2 sf-accent");
    const monUnit = createFlapUnit("DES", "sf-wide-3");
    dateGroup.append(dayUnit.el, numUnit.el, monUnit.el);

    topRow.append(clockGroup, dateGroup);

    // Bangun Baris 2: 14 flap karakter teks
    bottomRow.innerHTML = "";
    const bannerUnits = [];
    const initStr = formatBanner(resolveMessage(0), opts.bannerLength);
    for (let i = 0; i < opts.bannerLength; i++) {
      const u = createFlapUnit(initStr[i]);
      bannerUnits.push(u);
      bottomRow.appendChild(u.el);
    }

    function resolveMessage(index) {
      const m = opts.messages[index % opts.messages.length];
      if (m === null) return getGreetingByHour(nowDate().getHours());
      return m;
    }

    function syncClock(instant) {
      const d = nowDate();
      const hh = pad2(d.getHours());
      const mm = pad2(d.getMinutes());
      const ss = pad2(d.getSeconds());
      const day = DAYS_ID[d.getDay()];
      const num = pad2(d.getDate());
      const mon = MONTHS_ID[d.getMonth()];

      // Kedip halus titik dua tiap detik
      colon1.classList.toggle("is-dim", d.getSeconds() % 2 === 1);

      const key = hh + mm + ss + day + num + mon;
      if (key === lastClockKey) return;
      lastClockKey = key;

      if (instant) {
        h1.setImmediate(hh[0]); h2.setImmediate(hh[1]);
        m1.setImmediate(mm[0]); m2.setImmediate(mm[1]);
        s1.setImmediate(ss[0]); s2.setImmediate(ss[1]);
        dayUnit.setImmediate(day);
        numUnit.setImmediate(num);
        monUnit.setImmediate(mon);
      } else {
        h1.flipTo(hh[0], { dur: 430, sound: soundEnabled });
        h2.flipTo(hh[1], { dur: 410, sound: soundEnabled });
        m1.flipTo(mm[0], { dur: 380, sound: soundEnabled });
        m2.flipTo(mm[1], { dur: 360, sound: soundEnabled });
        s1.flipTo(ss[0], { dur: 290, sound: false });
        s2.flipTo(ss[1], { dur: 260, sound: soundEnabled });
        dayUnit.flipTo(day, { dur: 440, sound: soundEnabled });
        numUnit.flipTo(num, { dur: 410, sound: false });
        monUnit.flipTo(mon, { dur: 450, sound: false });
      }
    }

    function flipBannerTo(text, useWaveCascade) {
      const target = formatBanner(text, opts.bannerLength);
      bannerUnits.forEach(function (u, i) {
        setTimeout(function () {
          if (destroyed) return;
          u.flipTo(target[i], {
            dur: 320,
            cascade: (useWaveCascade && opts.cascadeOnMessage) ? (2 + (i % 3)) : 0,
            sound: soundEnabled && (i % 3 === 0)
          });
        }, i * 38);
      });
    }

    function nextMessage(forceWave) {
      msgIdx = (msgIdx + 1) % opts.messages.length;
      lastAutoRotateAt = Date.now();
      flipBannerTo(resolveMessage(msgIdx), forceWave !== false);
    }

    function setTheme(themeName) {
      rootEl.setAttribute("data-theme", themeName);
      if (chassisImg) {
        chassisImg.src = themeName === "charcoal" ? "chassis-dark.jpg" : "chassis-bg.jpg";
      }
    }

    // Sentuh/ketuk header: animasi flip-wave pesan tanpa blink kotak biru
    let destroyed = false;
    function onPressDown() {
      rootEl.classList.add("is-pressed");
    }
    function releasePress() {
      rootEl.classList.remove("is-pressed");
    }
    function onPressFlip() {
      nextMessage(true);
    }
    rootEl.addEventListener("pointerdown", onPressDown);
    rootEl.addEventListener("pointerup", releasePress);
    rootEl.addEventListener("pointercancel", releasePress);
    rootEl.addEventListener("pointerleave", releasePress);

    rootEl.addEventListener("click", onPressFlip);

    // Inisialisasi langsung waktu asli
    syncClock(true);

    // Loop sinkronisasi 200ms agar transisi detik tepat waktu
    const timer = setInterval(function () {
      if (paused) return;
      syncClock(false);
      if (opts.autoRotateSec > 0 && (Date.now() - lastAutoRotateAt) >= opts.autoRotateSec * 1000) {
        nextMessage(true);
      }
    }, 200);

    return {
      nextMessage: nextMessage,
      setMessage: function (txt) { flipBannerTo(txt, true); lastAutoRotateAt = Date.now(); },
      setTheme: setTheme,
      setPaused: function (p) { paused = !!p; },
      isPaused: function () { return paused; },
      setSound: function (s) {
        soundEnabled = !!s;
        if (soundEnabled) playMechanicalClick(0.06);
      },
      isSound: function () { return soundEnabled; },
      jumpMinutes: function (mins) {
        customTimeOffsetMin += mins;
        lastClockKey = "";
        syncClock(false);
      },
      resetTime: function () {
        customTimeOffsetMin = 0;
        lastClockKey = "";
        syncClock(false);
      },
      destroy: function () {
        destroyed = true;
        clearInterval(timer);
        if (scaleObserver) {
          scaleObserver.disconnect();
          scaleObserver = null;
        } else {
          window.removeEventListener("resize", updateScaleUnit);
        }
        rootEl.removeEventListener("pointerdown", onPressDown);
        rootEl.removeEventListener("pointerup", releasePress);
        rootEl.removeEventListener("pointercancel", releasePress);
        rootEl.removeEventListener("pointerleave", releasePress);
        rootEl.removeEventListener("click", onPressFlip);
        bannerUnits.forEach(function (u) { u.setImmediate(u.getValue()); });
        if (audioCtx) {
          try { audioCtx.close(); } catch (e) {}
          audioCtx = null;
        }
      }
    };
  }

  window.SplitFlapHeader = { init: initSplitFlapHeader };
})();
