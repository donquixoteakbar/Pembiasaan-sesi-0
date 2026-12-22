TERUMBU KARANG TROPIS (UNDER SEA) — PEMBIASAAN SESI 0
======================================================

Isi folder under-sea/:
- bg.jpg                : Latar laguna terumbu karang tropis 21:9 (1493x640, ~204 KB)
- fg-coral.png          : Karang depan transparan (1280x323, ~703 KB)
- clownfish.png         : Ikan badut ocellaris (340x189)
- blue-tang.png         : Regal blue tang (380x179)
- yellow-tang.png       : Yellow tang (360x253)
- emperor-angelfish.png : Emperor angelfish (400x245)
- moorish-idol.png      : Moorish idol (400x302)
- anthias.png           : Lyretail anthias (280x151, untuk gerombolan)
- turtle.png            : Penyu hijau (520x264)
- jellyfish.png         : Ubur-ubur bening (208x400)
- anim.css              : CSS full-bleed + anti-blink Android (TANPA overlay gelap — warna & kecerahan asli foto tampil terang)
- reef.js               : Engine Canvas 2D 60 FPS (spine-wave, god rays, caustics, gelembung, tap, destroy())
- config.json           : Metadata tema (id: under-sea)
- preview.html          : Uji coba langsung (HP 420px / Desktop, tinggi 126-280px)

Integrasi cepat ke Pembiasaan Sesi 0 (assets/header-anims/):
1. Salin seluruh folder ke assets/header-anims/under-sea/.
2. Entri index.json sudah terdaftar:
   { "id": "under-sea", "label": "Terumbu Karang Tropis (Under Sea)", "folder": "under-sea" }
3. Muat CSS & JS:
   <link rel="stylesheet" href="./assets/header-anims/under-sea/anim.css" />
   <script src="./assets/header-anims/under-sea/reef.js"></script>
4. Pasang ke elemen header:
   var anim = window.CoralReefHeader.init(document.getElementById('appHeader'), {
     basePath: './assets/header-anims/under-sea/',
     density: 'normal',     // 'tenang' | 'normal' | 'ramai'
     lighting: 'tropis',    // 'tropis' | 'pagi' | 'siang' | 'senja' | 'malam'
     foreground: true
   });

Kontrol API:
- anim.setLighting('pagi' | 'siang' | 'senja' | 'malam' | 'tropis')
- anim.setDensity('tenang' | 'normal' | 'ramai')
- anim.setForeground(true | false)
- anim.triggerTurtle()
- anim.burstBubbles(0.6, 0.5)
- anim.togglePause() / anim.destroy()

Catatan:
- Aman dibuka langsung via file:// (preview.html sudah menyertakan preload <img> DOM).
- reef.js otomatis fallback memuat gambar dari basePath / lokasi script jika <img> belum ditulis di HTML.
- Semua ikan & penyu selalu bergerak searah hadap gambarnya (flip otomatis scale(dir, 1)); ikan jauh lebih kecil,
  lebih pelan, dan diberi tint biru agar terasa dalam; fg-coral.png menjadi framing alami terdepan.
- destroy() menghentikan requestAnimationFrame + melepas semua listener saat tema diganti.
- Setiap layer animasi: pointer-events: none; user-select: none; -webkit-user-drag: none.
