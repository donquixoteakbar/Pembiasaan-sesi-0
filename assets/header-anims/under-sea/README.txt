TERUMBU KARANG TROPIS (FULL REALISTIS) — PEMBIASAAN SESI 0
==========================================================

Isi folder terumbu-karang/:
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
- anim.css              : CSS full-bleed + bantalan kontras teks terang + anti-blink Android
- reef.js               : Engine Canvas 2D 60 FPS (spine-wave, god rays, caustics, gelembung, tap)
- config.json           : Metadata tema
- preview.html          : Uji coba langsung (HP 420px / Desktop, tinggi 126-280px)

Integrasi cepat ke Pembiasaan Sesi 0 (assets/header-anims/):
1. Salin seluruh folder `terumbu-karang/` ke dalam `assets/header-anims/terumbu-karang/`.
2. Tambahkan entri ke `assets/header-anims/index.json`:
   {
     "id": "terumbu-karang",
     "label": "Terumbu Karang Tropis",
     "folder": "terumbu-karang",
     "textTheme": "light"
   }
3. Muat CSS & JS:
   <link rel="stylesheet" href="./assets/header-anims/terumbu-karang/anim.css" />
   <script src="./assets/header-anims/terumbu-karang/reef.js"></script>
4. Pasang ke elemen header:
   var anim = window.CoralReefHeader.init(document.getElementById('appHeader'), {
     basePath: './assets/header-anims/terumbu-karang/',
     density: 'normal',     // 'tenang' | 'normal' | 'ramai'
     lighting: 'tropis',    // 'tropis' | 'pagi' | 'siang' | 'senja' | 'malam'
     foreground: true,
     cushion: true
   });

Kontrol API:
- anim.setLighting('pagi' | 'siang' | 'senja' | 'malam' | 'tropis')
- anim.setDensity('tenang' | 'normal' | 'ramai')
- anim.setForeground(true | false)
- anim.setCushion(true | false)
- anim.triggerTurtle()
- anim.burstBubbles(0.6, 0.5)
- anim.togglePause() / anim.destroy()

Catatan:
- Aman dibuka langsung via file:// (preview.html sudah menyertakan preload <img> DOM).
- reef.js otomatis fallback memuat gambar dari basePath / lokasi script jika <img> belum ditulis di HTML.
- Gerakan ikan memakai deformasi gelombang tulang belakang (spine-wave 10-15 irisan) & payung ubur-ubur berdenyut elastis; DPR dibatasi maks 2 agar tetap mulus 60 FPS di Android.
