// ==========================================
// PANGGUNG 3D HEADER FULL-WIDTH (THREE.JS 60 FPS - 4 ADEGAN)
// ==========================================
let threeAnimId = null;
let threeRenderer = null;
let threeScene = null;
let threeCamera = null;
let threeResizeTimer = null;

function disposeThreeScene() {
  if (threeAnimId) {
    cancelAnimationFrame(threeAnimId);
    threeAnimId = null;
  }
  if (threeScene) {
    threeScene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        } else {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      }
    });
    threeScene = null;
  }
  if (threeRenderer) {
    try { threeRenderer.dispose(); } catch (e) {}
    threeRenderer = null;
  }
}

function buatTeksturTeks3D(teks, warna = '#fde047', fontSpec = 'bold 58px Amiri, serif') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = warna;
  ctx.font = fontSpec;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(teks, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function buatTeksturKiswahKabah() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Kain hitam Kiswah
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 256);

  // Sabuk kaligrafi emas (Hizam) di sepertiga atas
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 52, 256, 26);
  ctx.fillStyle = '#854d0e';
  ctx.fillRect(0, 56, 256, 18);

  // Ornamen tulisan kaligrafi emas pada sabuk
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 14px Amiri, serif';
  ctx.textAlign = 'center';
  ctx.fillText('لَا إِلَٰهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ', 128, 70);

  // Medali emas di bawah sabuk
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 102, 46, 32);
  ctx.strokeRect(174, 102, 46, 32);

  // Pintu Ka'bah (Multazam) keemasan
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(108, 108, 40, 86);
  ctx.strokeStyle = '#fef08a';
  ctx.strokeRect(112, 112, 32, 78);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function initThreeBg(mode = 2) {
  const container = document.getElementById('canvas-container');
  if (!container || typeof THREE === 'undefined') return;

  disposeThreeScene();
  container.innerHTML = '';
  container.style.opacity = '0.92';

  const parentHdr = container.parentElement;
  const width = (parentHdr && parentHdr.clientWidth) || window.innerWidth;
  const height = (parentHdr && parentHdr.clientHeight) || 88;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 8);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  threeScene = scene;
  threeCamera = camera;
  threeRenderer = renderer;

  // Hitung lebar ruang 3D yang terlihat penuh dari ujung kiri ke ujung kanan layar
  const vFov = (camera.fov * Math.PI) / 180;
  const visHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
  const visWidth = visHeight * (width / height);
  const halfW = visWidth / 2;

  // Pencahayaan lembut agar objek 3D berdimensi penuh
  const ambLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambLight);
  const dirLight = new THREE.DirectionalLight(0xfef08a, 0.9);
  dirLight.position.set(4, 6, 5);
  scene.add(dirLight);

  let clock = 0;

  // ==========================================================
  // MODE 1: PEMANDANGAN 3D BERGERAK (BUKIT, AWAN, MENTARI, BURUNG)
  // ==========================================================
  if (mode === 1) {
    const hills = [];
    const clouds = [];
    const birds = [];

    // Matahari / rembulan bercahaya di langit
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72 })
    );
    sun.position.set(halfW * 0.58, 1.05, -2.5);
    scene.add(sun);

    const sunHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.08, 32),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
    );
    sunHalo.position.copy(sun.position);
    scene.add(sunHalo);

    // 2 Lapis bukit bergelombang membentang penuh selebar layar
    const hillColors = [0x0f766e, 0x15803d];
    hillColors.forEach((col, layer) => {
      const segs = 48;
      const hillW = visWidth * 2.2;
      const geo = new THREE.PlaneGeometry(hillW, 2.4, segs, 4);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        if (vy > 0) {
          const wave = Math.sin(vx * (0.7 + layer * 0.35) + layer) * 0.45 + Math.cos(vx * 0.35) * 0.25;
          pos.setY(i, vy + wave);
        }
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: layer === 0 ? 0.42 : 0.55 })
      );
      mesh.position.set(0, -1.35 - layer * 0.22, -1.8 + layer * 0.9);
      scene.add(mesh);
      hills.push({ mesh, speed: 0.008 + layer * 0.007, span: visWidth * 0.55 });
    });

    // Awan 3D melintas dari kiri ke kanan selebar layar
    const cloudCount = 6;
    for (let i = 0; i < cloudCount; i++) {
      const grp = new THREE.Group();
      const cMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 });
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), cMat);
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), cMat);
      const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), cMat);
      b2.position.set(0.28, -0.05, 0);
      b3.position.set(-0.26, -0.06, 0);
      grp.add(b1, b2, b3);
      grp.position.set(-halfW + (i / cloudCount) * visWidth * 1.2, 0.55 + (i % 3) * 0.32, -1.2 + (i % 2) * 0.6);
      scene.add(grp);
      clouds.push({ grp, speed: 0.012 + (i % 3) * 0.004 });
    }

    // Kawanan burung terbang melintasi langit
    for (let i = 0; i < 5; i++) {
      const wingL = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.03, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.65 })
      );
      const wingR = wingL.clone();
      wingL.position.x = -0.08;
      wingR.position.x = 0.08;
      const bird = new THREE.Group();
      bird.add(wingL, wingR);
      bird.position.set(-halfW * 0.8 + i * 1.1, 0.45 + (i % 2) * 0.35, 0.4);
      scene.add(bird);
      birds.push({ bird, wingL, wingR, phase: i * 1.3, speed: 0.022 });
    }

    const animate1 = () => {
      threeAnimId = requestAnimationFrame(animate1);
      clock += 0.04;
      sunHalo.scale.setScalar(1 + Math.sin(clock * 0.6) * 0.06);

      hills.forEach(h => {
        h.mesh.position.x -= h.speed;
        if (h.mesh.position.x < -h.span) h.mesh.position.x = 0;
      });

      clouds.forEach(c => {
        c.grp.position.x += c.speed;
        if (c.grp.position.x > halfW + 1.2) c.grp.position.x = -halfW - 1.2;
      });

      birds.forEach(b => {
        b.bird.position.x += b.speed;
        b.bird.position.y += Math.sin(clock + b.phase) * 0.004;
        const flap = Math.sin(clock * 3.2 + b.phase) * 0.45;
        b.wingL.rotation.z = flap;
        b.wingR.rotation.z = -flap;
        if (b.bird.position.x > halfW + 1) b.bird.position.x = -halfW - 1;
      });

      renderer.render(scene, camera);
    };
    animate1();
    return;
  }

  // ==========================================================
  // MODE 2: KA'BAH & SEKELILINGNYA BERGERAK (TAWAF FULL HEADER)
  // ==========================================================
  if (mode === 2) {
    const kabahGroup = new THREE.Group();
    kabahGroup.position.set(halfW * 0.15, -0.35, 0.3);
    kabahGroup.rotation.x = 0.26;
    scene.add(kabahGroup);

    // Pelataran marmer putih Mataf membentang luas
    const mataf = new THREE.Mesh(
      new THREE.CylinderGeometry(visWidth * 0.52, visWidth * 0.55, 0.12, 48),
      new THREE.MeshLambertMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.36 })
    );
    mataf.position.y = -0.82;
    kabahGroup.add(mataf);

    // Cincin garis marmer melingkari Ka'bah
    for (let r = 1.6; r <= 3.6; r += 0.65) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.04, 48),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.26, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.74;
      kabahGroup.add(ring);
    }

    // Kubus Ka'bah dengan tekstur Kiswah & sabuk kaligrafi emas
    const kiswahTex = buatTeksturKiswahKabah();
    const kabahBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 1.48, 1.32),
      new THREE.MeshLambertMaterial({ map: kiswahTex })
    );
    kabahGroup.add(kabahBox);

    // Hijr Ismail (dinding setengah lingkaran di sisi Ka'bah)
    const hijr = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.07, 10, 28, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.85 })
    );
    hijr.rotation.x = Math.PI / 2;
    hijr.rotation.z = -Math.PI / 2;
    hijr.position.set(-0.78, -0.68, 0);
    kabahGroup.add(hijr);

    // Jamaah Tawaf (titik cahaya emas-putih berputar mengelilingi Ka'bah)
    const pilgrims = [];
    const totalPilgrims = 68;
    const pGeo = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < totalPilgrims; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xfef08a : 0xffffff,
        transparent: true,
        opacity: 0.78
      });
      const dot = new THREE.Mesh(pGeo, mat);
      const radius = 1.35 + (i % 5) * 0.34 + Math.random() * 0.14;
      const angle = (i / totalPilgrims) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 0.014 - (i % 5) * 0.0014;
      kabahGroup.add(dot);
      pilgrims.push({ dot, radius, angle, speed });
    }

    // Pilar lengkung Masjidil Haram di latar belakang selebar layar
    const archCount = Math.max(7, Math.floor(visWidth / 1.4));
    for (let i = 0; i < archCount; i++) {
      const ax = -halfW + (i + 0.5) * (visWidth / archCount);
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.8, 0.14),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.22 })
      );
      pillar.position.set(ax, 0.1, -2.4);
      scene.add(pillar);
    }

    const animate2 = () => {
      threeAnimId = requestAnimationFrame(animate2);
      clock += 0.015;
      kabahGroup.rotation.y += 0.0045;
      kabahGroup.position.x = Math.sin(clock * 0.5) * (halfW * 0.25);

      pilgrims.forEach(p => {
        p.angle += p.speed; // Tawaf berlawanan arah jarum jam
        p.dot.position.set(
          Math.cos(p.angle) * p.radius,
          -0.68,
          Math.sin(p.angle) * p.radius
        );
      });

      renderer.render(scene, camera);
    };
    animate2();
    return;
  }

  // ==========================================================
  // MODE 3: MASJID 3D BERGERAK (KUBAH EMAS, MENARA & GERBANG FULL HEADER)
  // ==========================================================
  if (mode === 3) {
    const mosqueGroup = new THREE.Group();
    mosqueGroup.position.set(0, -0.55, -0.4);
    scene.add(mosqueGroup);

    const wallMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.34 });
    const domeMat = new THREE.MeshLambertMaterial({ color: 0xfacc15, transparent: true, opacity: 0.62 });
    const trimMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55 });

    // Bangunan utama masjid membentang selebar layar
    const mainHallW = Math.min(visWidth * 0.92, 13);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(mainHallW, 1.35, 1.8), wallMat);
    mosqueGroup.add(hall);

    // Kubah utama besar di tengah
    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
      domeMat
    );
    mainDome.position.set(0, 0.62, 0);
    mosqueGroup.add(mainDome);

    // Ujung bulan sabit emas di atas kubah utama
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.45, 8), trimMat);
    finial.position.set(0, 1.92, 0);
    mosqueGroup.add(finial);

    // 2 Kubah pendamping kiri & kanan
    [-mainHallW * 0.25, mainHallW * 0.25].forEach(dx => {
      const subDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
        domeMat
      );
      subDome.position.set(dx, 0.65, 0.1);
      mosqueGroup.add(subDome);
    });

    // 2 Menara tinggi di sisi kiri & kanan layar
    [-mainHallW * 0.45, mainHallW * 0.45].forEach(mx => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.75, 16), wallMat);
      tower.position.set(mx, 0.72, 0.2);
      mosqueGroup.add(tower);

      const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 16), trimMat);
      balcony.position.set(mx, 1.45, 0.2);
      mosqueGroup.add(balcony);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 16), domeMat);
      cap.position.set(mx, 2.38, 0.2);
      mosqueGroup.add(cap);
    });

    // Deretan pintu lengkung serambi masjid
    const doorCount = Math.max(5, Math.floor(mainHallW / 1.3));
    for (let i = 0; i < doorCount; i++) {
      const px = -mainHallW * 0.38 + (i / (doorCount - 1)) * (mainHallW * 0.76);
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.75, 14),
        new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28 })
      );
      arch.position.set(px, -0.28, 0.92);
      mosqueGroup.add(arch);
    }

    // Cahaya bintang bertaburan di atas masjid selebar layar
    const starsGeo = new THREE.BufferGeometry();
    const sCount = 55;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount * 3; i += 3) {
      sPos[i] = (Math.random() - 0.5) * visWidth * 1.2;
      sPos[i + 1] = Math.random() * 2.4;
      sPos[i + 2] = -2 + Math.random() * 2;
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const stars = new THREE.Points(
      starsGeo,
      new THREE.PointsMaterial({ color: 0xfef08a, size: 0.11, transparent: true, opacity: 0.65 })
    );
    scene.add(stars);

    const animate3 = () => {
      threeAnimId = requestAnimationFrame(animate3);
      clock += 0.012;
      mosqueGroup.position.x = Math.sin(clock * 0.6) * (halfW * 0.18);
      mosqueGroup.rotation.y = Math.sin(clock * 0.45) * 0.16;
      stars.rotation.y += 0.0012;
      renderer.render(scene, camera);
    };
    animate3();
    return;
  }

  // ==========================================================
  // MODE 4: HURUF HIJAIYAH (SAMBUNG & TERPISAH), NOMOR ARAB & HARAKAT 3D
  // ==========================================================
  const arabicTokens = [
    // Huruf hijaiyah terpisah (tunggal)
    'ا', 'ب', 'ت', 'ج', 'ح', 'ر', 'س', 'ص', 'ع', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'ي',
    // Huruf hijaiyah nyambung (kata/potongan sambung)
    'بِسْمِ', 'نُورٌ', 'قُرْآن', 'حَمْد', 'سَلَام', 'رَحْمَة', 'عِلْم', 'فَلَاح', 'كَرِيم',
    // Nomor / Angka Arab
    '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠',
    // Harakat / Tanda baca Arab
    'ـَ', 'ـِ', 'ـُ', 'ـً', 'ـّ', 'ـْ'
  ];

  const palette = ['#fef08a', '#ffffff', '#bae6fd', '#fde047', '#bbf7d0'];
  const textures = arabicTokens.map((tok, idx) =>
    buatTeksturTeks3D(tok, palette[idx % palette.length], 'bold 62px Amiri, serif')
  );

  const floatingItems = [];
  const totalItems = 34;

  for (let i = 0; i < totalItems; i++) {
    const tex = textures[i % textures.length];
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72 + (i % 3) * 0.09,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.58), mat);

    plane.position.set(
      (Math.random() - 0.5) * visWidth * 1.15,
      (Math.random() - 0.5) * visHeight * 1.4,
      -2.2 + Math.random() * 3.8
    );
    plane.rotation.set(
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 0.7,
      (Math.random() - 0.5) * 0.35
    );

    scene.add(plane);
    floatingItems.push({
      mesh: plane,
      vx: (Math.random() - 0.5) * 0.014,
      vy: 0.007 + Math.random() * 0.011,
      vrx: (Math.random() - 0.5) * 0.014,
      vry: (Math.random() - 0.5) * 0.022,
      vrz: (Math.random() - 0.5) * 0.008
    });
  }

  const animate4 = () => {
    threeAnimId = requestAnimationFrame(animate4);
    floatingItems.forEach(item => {
      const m = item.mesh;
      m.position.x += item.vx;
      m.position.y += item.vy;
      m.rotation.x += item.vrx;
      m.rotation.y += item.vry;
      m.rotation.z += item.vrz;

      if (m.position.y > visHeight * 0.85) {
        m.position.y = -visHeight * 0.85;
        m.position.x = (Math.random() - 0.5) * visWidth * 1.1;
      }
      if (m.position.x > halfW + 0.9) m.position.x = -halfW - 0.9;
      if (m.position.x < -halfW - 0.9) m.position.x = halfW + 0.9;
    });
    renderer.render(scene, camera);
  };
  animate4();
}

// Sesuaikan ulang lebar panggung 3D saat layar diputar (portrait / landscape)
window.addEventListener('resize', () => {
  clearTimeout(threeResizeTimer);
  threeResizeTimer = setTimeout(() => {
    const mainApp = document.getElementById('mainApp');
    if (mainApp && !mainApp.classList.contains('hidden')) {
      initThreeBg(state.bgHeader || 2);
    }
  }, 250);
});

// ==========================================
// MODE LAYAR PENUH & TOMBOL KELUAR MELAYANG BISA DIGESER
// ==========================================
function toggleFocusMode() {
  const app = document.getElementById('mainApp');
  if (!app) return;
  const active = app.classList.toggle('focus-mode');
  if (active) {
    showToast('⛶ Mode Layar Penuh aktif. Ketuk tombol ✕ melayang untuk kembali.');
  }
}

function initDraggableFocusExit() {
  const btn = document.getElementById('btnExitFocusFloat');
  if (!btn) return;

  let isDragging = false;
  let hasMoved = false;
  let startX = 0, startY = 0;
  let origLeft = 0, origTop = 0;

  const onStart = (clientX, clientY) => {
    isDragging = true;
    hasMoved = false;
    const rect = btn.getBoundingClientRect();
    startX = clientX;
    startY = clientY;
    origLeft = rect.left;
    origTop = rect.top;
  };

  const onMove = (clientX, clientY) => {
    if (!isDragging) return;
    const dx = clientX - startX;
    const dy = clientY - startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) hasMoved = true;
    if (hasMoved) {
      const maxX = window.innerWidth - btn.offsetWidth - 6;
      const maxY = window.innerHeight - btn.offsetHeight - 6;
      const nextX = Math.max(6, Math.min(maxX, origLeft + dx));
      const nextY = Math.max(6, Math.min(maxY, origTop + dy));
      btn.style.left = nextX + 'px';
      btn.style.top = nextY + 'px';
      btn.style.right = 'auto';
    }
  };

  const onEnd = () => {
    if (isDragging && !hasMoved) {
      toggleFocusMode();
    }
    isDragging = false;
  };

  btn.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    onStart(t.clientX, t.clientY);
  }, { passive: true });

  btn.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    onMove(t.clientX, t.clientY);
  }, { passive: true });

  btn.addEventListener('touchend', onEnd);
  btn.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY));
  window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', () => { if (isDragging) onEnd(); });
}

// ==========================================
// EFEK KONFETI PERAYAAN MUMTAZ 100%
// ==========================================
function triggerConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#facc15', '#f59e0b', '#22c55e', '#0284c7', '#ef4444'];
  const pieces = Array.from({ length: 75 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 4,
    vy: 3 + Math.random() * 4,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  let frame = 0;
  const loop = () => {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (frame < 135) requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  loop();
}

// ==========================================
// JALANKAN APLIKASI SAAT HALAMAN SELESAI DIMUAT
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  initAppStorage();
});
