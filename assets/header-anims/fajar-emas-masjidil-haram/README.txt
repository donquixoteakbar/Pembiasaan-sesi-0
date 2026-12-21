HEADER 1 — FAJAR EMAS MASJIDIL HARAM (v3 Realistis)
MI Plus Darul Falah — Jurnal Hafalan
===================================================

ISI PAKET (semua aset sudah di dalam 1 folder, 100% offline):
- preview.html         : Halaman uji responsif (Desktop, Tablet, HP 390px)
- anim.css             : Stylesheet animasi GPU-accelerated (tanpa JS wajib)
- bg.jpg               : Foto udara utama fajar emas Masjidil Haram (1344x756)
- obj-burung-flap.png  : Sprite sheet 12-frame kepakan sayap asli (1152x96)
- obj-sinar.png        : Halo & sinar matahari terbit terkunci di titik matahari bg.jpg
- obj-awan.png         : Awan cirrus putih-ivory tipis seamless (hanya langit atas)
- obj-kabut.png        : Kabut lembah fajar tipis seamless (hanya cakrawala)
- README.txt           : Panduan ini

PERBAIKAN UTAMA DARI v2:
1. Sayap burung benar-benar mengepak: memakai sprite sheet 12-frame asli
   dengan CSS steps(12, end) + translate3d(-100%) (bebas efek karet scaleY).
2. Skala burung realistis: ukuran kecil sesuai perspektif udara di langit atas
   dengan 3 tingkat kedalaman (depan-menengah, menengah, jauh).
3. Tidak ada lagi kolase PNG beda sudut: potongan Ka'bah raksasa (dobel Ka'bah),
   pilar marmer beda kamera, dan masjid klasik dihilangkan seluruhnya.
4. Sinar matahari searah & terkunci 1:1 pada pusat matahari di bg.jpg
   (x=803.6, y=445.5), ikut bergerak menyatu saat kamera melakukan Ken Burns.
5. Awan putih-ivory bersih (bukan asap cokelat keruh) dan berhenti 72px di atas
   puncak menara tertinggi sehingga tidak pernah menutupi bangunan.
6. Tanpa partikel bokeh indoor palsu; jauh lebih ringan (~450 KB total).

CATATAN INTEGRASI:
- Pastikan semua 7 file gambar + anim.css berada di folder yang sama dengan
  halaman HTML Anda (atau sesuaikan path src="..." dan href="anim.css").
- Salin seluruh elemen <header class="jh-header">...</header> dari preview.html
  ke aplikasi Jurnal Hafalan.
- Untuk mode ringkas tambahkan class "jh-compact" pada .jh-header.
- Untuk header layar penuh tanpa sudut bulat tambahkan class "jh-square-edge".
- Semua animasi memakai GPU transform/opacity sehingga halus di HP Android,
  iPhone, Tablet, maupun WebView APK (Sketchware Pro).
