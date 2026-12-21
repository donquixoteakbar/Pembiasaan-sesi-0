HEADER #8 — PAPAN JADWAL MEKANIK SPLIT-FLAP (FLIP-CLOCK)
========================================================
Isi Paket (100% Offline, bebas CORS di file:// & WebView APK):
- preview.html     : Halaman pratinjau lengkap (Desktop / Tablet / HP 390px / 21:7)
- anim.css         : Gaya & animasi 3D gravity flip + zero blue tap blink
- splitflap.js     : Mesin real-time Date() + cascade flip + suara klik Web Audio
- chassis-bg.jpg   : Casing aluminium sikat terang (Studio Putih & Sage Matte)
- chassis-dark.jpg : Casing aluminium anodized gelap (Klasik Charcoal)
- glass-glare.png  : Lapisan pantulan kaca mineral studio (terkunci ke frame)
- hinge-pin.png    : Engsel & rivet logam supersampled tiap kartu flap

Catatan Anti-Blink Biru:
- Semua elemen di dalam .jh-header sudah memakai:
  -webkit-tap-highlight-color: transparent !important;
  -webkit-touch-callout: none !important;
  user-select: none !important;
  outline: none !important;

Cara Pasang di Aplikasi:
1. Salin anim.css, splitflap.js, dan keempat file gambar ke folder yang sama.
2. Tempel blok <header class="jh-header" id="splitFlapHeader" ...> dari preview.html.
3. Panggil SplitFlapHeader.init(document.getElementById("splitFlapHeader"), { ... }).
   Ubah array `messages` sesuai judul / slogan aplikasi (maksimal 14 karakter).
