// ==========================================
// PANGGUNG 3D HEADER (THREE.JS RINGAN 60 FPS)
// ==========================================
let threeAnimId = null;
let threeRenderer = null;

function initThreeBg(mode = 3) {
  const container = document.getElementById('canvas-container');
  if (!container || typeof THREE === 'undefined') return;

  if (threeAnimId) {
    cancelAnimationFrame(threeAnimId);
    threeAnimId = null;
  }
  if (threeRenderer) {
    try { threeRenderer.dispose(); } catch (e) {}
    threeRenderer = null;
  }
  container.innerHTML = '';

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || 84;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);
  threeRenderer = renderer;

  const objects = [];
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true, transparent: true, opacity: 0.28 });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.18 });

  if (mode === 1) {
    // Bulan sabit & bintang geometris
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.22, 10, 28, Math.PI * 1.45), goldMat);
    torus.position.set(2.8, 0.1, 0);
    scene.add(torus);
    objects.push({ mesh: torus, rx: 0.004, ry: 0.01 });

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), lightMat);
    star.position.set(3.4, 0.4, 0.3);
    scene.add(star);
    objects.push({ mesh: star, rx: 0.015, ry: 0.02 });
  } else if (mode === 2) {
    // Gelombang cincin cahaya
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.8 + i * 0.55, 0.85 + i * 0.55, 32), i % 2 === 0 ? goldMat : lightMat);
      ring.position.set(2.2, 0, -i * 0.4);
      scene.add(ring);
      objects.push({ mesh: ring, rx: 0.005 * (i + 1), ry: 0.007 });
    }
  } else if (mode === 4) {
    // Partikel lembut melayang
    const geo = new THREE.BufferGeometry();
    const count = 45;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 14;
      pos[i + 1] = (Math.random() - 0.5) * 3;
      pos[i + 2] = (Math.random() - 0.5) * 4;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.12, transparent: true, opacity: 0.6 }));
    scene.add(pts);
    objects.push({ mesh: pts, rx: 0.001, ry: 0.003 });
  } else {
    // Default (3): Geometris Islami Rub el Hizb (2 kubus bersilang)
    const box1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), goldMat);
    const box2 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), lightMat);
    box2.rotation.z = Math.PI / 4;
    box2.rotation.x = Math.PI / 4;
    const group = new THREE.Group();
    group.add(box1);
    group.add(box2);
    group.position.set(2.6, 0, 0);
    scene.add(group);
    objects.push({ mesh: group, rx: 0.006, ry: 0.011 });
  }

  const animate = () => {
    threeAnimId = requestAnimationFrame(animate);
    objects.forEach(o => {
      o.mesh.rotation.x += o.rx;
      o.mesh.rotation.y += o.ry;
    });
    renderer.render(scene, camera);
  };
  animate();
}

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
