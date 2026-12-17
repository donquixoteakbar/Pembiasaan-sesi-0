// ==========================================
// ISI BUKU PANDUAN (FILE TERPISAH — MUDAH DIUBAH TANPA MENYENTUH KODE LAIN)
// ==========================================
// Cara mengubah isi panduan:
//   1. Setiap "bab" adalah satu blok { ico, title, langkah }.
//   2. Tulis langkah dengan kalimat pendek, satu langkah = satu kegiatan.
//   3. Huruf tebal ditulis dengan <b>...</b>. Nama tombol ditulis di dalamnya.
//   4. Tambah/urutkan bab dengan bebas. Nomor bab dan daftar isi dibuat otomatis.
// ==========================================

const PANDUAN_BAB = [
  {
    ico: '🕌',
    title: 'Mengenal Aplikasi Ini',
    langkah: [
      'Aplikasi ini adalah <b>buku jurnal hafalan Al-Qur\'an</b> yang tersimpan di HP.',
      'Semua nilai setoran murid, foto, laporan, dan cadangan data ada di dalam sini.',
      'Data juga otomatis dikirim ke Cloud (internet), jadi <b>tidak hilang walaupun HP berganti</b>.',
      'Aplikasi ini bisa dipakai tanpa internet setelah data pertama kali dimuat.'
    ]
  },
  {
    ico: '🚪',
    title: 'Tombol di Layar Awal',
    langkah: [
      'Ketuk <b>Masuk ke Jurnal Kelas</b> bila kelas Anda sudah pernah dibuat. Masukkan Kode Jurnal dan PIN Guru.',
      'Ketuk <b>Buat Jurnal Kelas Baru</b> bila ini pertama kali. Wizard akan memandu 4 langkah mudah: identitas sekolah, guru, murid, lalu kode jurnal.',
      'Ketuk <b>Pantau Rekan Guru</b> untuk mengintip jurnal rekan sejawat yang membuka akses (baca-saja, tanpa PIN). Daftar rekan dimuat per <b>Kode Lembaga</b> sekolah.',
      'Sebagai gantinya, jurnal Anda pun bisa dipantau rekan bila saklar <b>Izinkan Rekan Guru Memantau</b> di Setelan Cloud &amp; Keamanan Anda nyalakan ke ON. Matikan kapan saja bila ingin privat.',
      'Ketuk <b>Pulihkan dari File Cadangan</b> untuk memuat ulang data dari file .json yang pernah diunduh.',
      'Kalau aplikasi di HP ini sudah pernah dipakai, akan muncul kartu <b>Lanjut</b> di layar awal. Ketuk sekali, langsung masuk.'
    ]
  },
  {
    ico: '👥',
    title: 'Mengisi Nama Murid, Foto & Bingkai',
    langkah: [
      'Buka menu <b>Setelan</b> di paling bawah layar.',
      'Ketuk <b>Kelola Daftar Murid & Pilih Avatar</b>.',
      'Ketuk <b>Tambah Murid</b>, lalu tulis nama murid satu per satu.',
      'Untuk wajah murid, boleh pakai <b>Foto asli</b> atau <b>Avatar</b>.',
      'Avatar kini <b>terpisah menurut peran</b>: guru hanya memakai avatar guru (laki-laki & perempuan), murid hanya memakai avatar murid — atau unggah <b>foto sendiri</b>.',
      'Ada <b>40 avatar baru</b> resolusi tinggi (10 guru cowok, 10 guru cewek, 10 murid cowok, 10 murid cewek): seragam sekolah, pramuka, paskibra, sains, seni, dan lain-lain.',
      'Setiap avatar punya <b>bingkai bergerak</b> yang bisa dipilih: kelopak sakura, sayap peri, mutiara, petir, api naga, dan lain-lain. Cewek dan cowok punya desain yang berbeda.',
      'Semua foto dan avatar tersimpan aman, tidak hilang saat aplikasi ditutup.'
    ]
  },
  {
    ico: '📖',
    title: 'Menentukan Target Surah per Semester',
    langkah: [
      'Buka <b>Setelan → Target Surah, Blok Ayat & Bank Metode Ummi</b>.',
      'Ketuk <b>Pilih dari Bank Preset Metode Ummi (Juz 1–30)</b>.',
      'Pilih juz yang menjadi target semester ini, contoh: <b>Juz 30</b>.',
      'Centang surah yang menjadi target (bisa satu surah sampai surah lainnya), lalu ketuk <b>Tambahkan ke Tabel</b>.',
      'Bisa juga menulis sendiri: ketik nama surah dan bagiannya, contoh blok: <b>1-5, 6-11, 12-15</b>.',
      'Setiap blok ayat menjadi satu kolom penilaian di tabel jurnal.',
      'Target semester boleh diganti kapan saja di semester berikutnya. Nilai lama tidak hilang, malah tetap tercatat di Peta Juz 30.'
    ]
  },
  {
    ico: '✏️',
    title: 'Menilai Setoran Harian di Tabel',
    langkah: [
      'Ketuk <b>sel kecil</b> di perpotongan nama murid dan blok ayat. Nilai akan berpindah setiap ketukan:',
      '<b>✓ (hijau)</b> = Lancar/tuntas. <b>B (biru)</b> = Baik/tuntas. <b>-b (merah)</b> = Belum lancar, perlu diulang. <b>✕ (abu-abu)</b> = Absen.',
      'Selesai satu murid? Lanjut murid berikutnya. Cukup ketuk-ketuk saja.',
      'Salah menekan? Ketuk tombol kuning <b>Urungkan</b> di pojok kanan bawah.',
      'Nilai otomatis tersimpan dan otomatis terkirim ke Cloud.',
      'Geser tanggal di atas tabel untuk menilai hari sebelumnya. Riwayat tiap hari tersimpan rapi.'
    ]
  },
  {
    ico: '⚡',
    title: 'Isi Cepat Satu Kolom & Mode Layar Penuh',
    langkah: [
      'Ketuk <b>kepala kolom</b> (tulisan blok ayat di atas, misalnya 1-5) sekali ketuk saja.',
      'Akan muncul pilihan: <b>Semua Lancar</b>, <b>Semua Baik</b>, <b>Belum Lancar</b>, atau <b>Kosongkan Kolom</b>. Cocok saat satu blok disetor serentak.',
      'Ketuk ikon <b>⛶</b> di pojok kanan atas untuk <b>Mode Layar Penuh</b> — tabel jadi besar dan jelas.',
      'Tombol ✕ kecil untuk keluar layar penuh bisa <b>digeser ke tempat lain</b> supaya tidak menutupi angka.'
    ]
  },
  {
    ico: '📖',
    title: 'Melihat Ayat, Tajwid, Audio & Tutup Kata',
    langkah: [
      '<b>Tekan dan tahan</b> sel nilai atau kepala kolom selama 0,5 detik. Ayat Al-Qur\'an akan terbuka.',
      'Ayat tampil lengkap dengan <b>warna tajwid</b>, terjemah Indonesia, dan tombol 🔊 untuk audio murottal per ayat.',
      'Fitur <b>Tutup Kata</b> menyembunyikan sebagian kata Arab — bagus untuk menguji sambung ayat murid.',
      '<b>Penting:</b> saat aplikasi pertama kali dibuka, semua ayat dari target semester diunduh otomatis ke HP dan disimpan.',
      'Setelah itu, membuka ayat <b>tidak loading lagi</b> — langsung muncul, bahkan tanpa internet.'
    ]
  },
  {
    ico: '🎙️',
    title: 'Mode Simak & Penilaian 4 Aspek',
    langkah: [
      'Ketuk menu <b>Simak</b> di navigasi bawah.',
      'Muncul kartu satu murid satu layar. Geser ke kiri/kanan untuk pindah murid.',
      'Ketuk kotak blok ayat pada kartu untuk memberi nilai sama seperti di tabel.',
      'Ketuk <b>Penilaian 4 Aspek</b> untuk menilai <b>Tajwid, Makhraj, Kelancaran, dan Hafalan</b> dengan skala 1–5.',
      'Rata-rata keempat aspek dihitung otomatis dan tampil di profil murid beserta tren perkembangannya.'
    ]
  },
  {
    ico: '🎲',
    title: 'Uji Acak (Roda Acak)',
    langkah: [
      'Ketuk tombol <b>🎲 Acak</b> di atas tabel.',
      'Aplikasi mengundi <b>nama murid dan potongan ayat</b> secara acak.',
      'Sangat cocok untuk sesi muraja\'ah bersama di awal atau akhir pembelajaran.'
    ]
  },
  {
    ico: '👤',
    title: 'Profil Murid: Peta Juz 30, Grafik & Link Wali',
    langkah: [
      'Ketuk <b>nama murid</b> di tabel. Kartu rapor lengkap murid akan terbuka.',
      '<b>Peta Juz 30</b> menampilkan kotak berwarna: hijau/gold berarti sudah tuntas, abu-abu belum. Kotak dengan 🎯 adalah target kelas.',
      '<b>Grafik Perkembangan</b> menunjukkan naik-turunnya capaian murid dari hari ke hari.',
      'Ada tempat <b>Catatan Perkembangan/Tajwid</b> yang bisa dibaca wali murid.',
      '<b>Link Wali</b> membuat tautan yang bisa dibagikan lewat WhatsApp. Wali murid bisa melihat rapor anaknya tanpa perlu login.',
      'Lebih lengkap: buka menu <b>Bagikan</b> lalu <b>Tautan Hasil untuk Murid & Wali Kelas</b> — murid bisa melihat seluruh tabel capaian kelas & profil teman dari rumah, dan wali kelas bisa memantau perkembangan kelas. Tampilannya sama persis seperti tabel di aplikasi utama, lengkap dengan avatar & border, namun tetap baca-saja.'
    ]
  },
  {
    ico: '🚀',
    title: 'Setoran Ekstra: Murid yang Hafalnya Melebihi Target',
    langkah: [
      'Kadang ada murid yang pintar — di rumah dia menyetor lagi bersama orang tua, jadi hafalannya lewat target semester.',
      'Sekarang <b>tidak perlu mencatat di aplikasi catatan HP lagi</b>. Semua bisa langsung di aplikasi ini.',
      'Caranya: ketuk <b>Simak</b> di menu bawah lalu pilih <b>Simak Hafalan Ekstra — Tabel Kotak</b>, atau dari profil murid ketuk <b>Simak Ekstra (Tabel)</b>.',
      'Tabelnya seperti penilaian utama: satu baris murid, satu kolom blok ekstra. <b>Ketuk kotak</b> untuk ganti nilai ✓ → B → -b → kosong.',
      'Tambah blok dengan tombol <b>➕ Blok</b>: pilih dari <b>Bank Ummi</b> (blok juz 1–30 siap pakai), <b>Preset Saya</b> (gabungan blok yang Anda simpan sendiri), atau isi manual.',
      'Simpan susunan blok sebagai <b>Preset Saya</b> agar sesi menyimak berikutnya tinggal satu ketuk tanpa memilih ulang.',
      'Tanda <b>🚀</b> akan muncul di tabel dan di Peta Juz — bukti murid ini bersemangat sekali.',
      'Catatan ekstra ini <b>tidak mengubah persen target kelas</b>, jadi rata-rata kelas tetap adil.'
    ]
  },
  {
    ico: '🎉',
    title: 'Perayaan Hafalan: Animasi & Mahkota Emas',
    langkah: [
      'Setiap kali satu murid <b>menyelesaikan satu surah utuh</b>, muncul animasi bintang dan pita perayaan. Ada suara getar halus sebagai penanda.',
      'Murid yang mencapai <b>100% target semester</b> mendapat mahkota 👑 dan namanya bersinar dengan <b>cahaya emas bergerak</b> di tabel.',
      'Persentase 100% juga bergaya emas berkilau.',
      'Untuk merayakan lebih resmi, buka profil murid lalu ketuk <b>Cetak Piagam / Rapor Murid (JPG)</b> — piagam ber-KOP sekolah siap dibagikan ke wali.'
    ]
  },
  {
    ico: '🖨️',
    title: 'Cetak Laporan JPG/PDF, Tanda Tangan & QR',
    langkah: [
      'Ketuk menu <b>Bagikan</b> di navigasi bawah.',
      'Pilih bentuk laporan: gambar <b>JPG</b> atau dokumen <b>PDF (A4/F4)</b>.',
      'Laporan memuat <b>KOP sekolah, logo, tabel nilai, tanda tangan, dan QR Code validasi</b>.',
      'Tanda tangan diatur di <b>Setelan → Tanda Tangan Digital</b>: bisa menggambar langsung di layar atau mengunggah foto tanda tangan.',
      'Sebelum membagikan ke WhatsApp, perbesar pratinjau dengan tombol <b>➕ / ➖</b> untuk memastikan tulisan terbaca.'
    ]
  },
  {
    ico: '📅',
    title: 'Kalender Riwayat & Arsip Semester',
    langkah: [
      'Ketuk menu <b>Kalender</b> di navigasi bawah.',
      'Tanggal yang berwarna berarti sudah ada penilaian. Ketuk tanggalnya untuk melihat isi hari itu.',
      'Di akhir semester, buka <b>Setelan → Sinkronisasi Cloud, PIN & Arsip</b>.',
      'Ketuk <b>Arsip Semester</b> untuk menyimpan seluruh rekap kelas sebagai kenangan/laporan resmi.'
    ]
  },
  {
    ico: '☁️',
    title: 'Data Aman: Cloud, Backup Otomatis & Riwayat Versi',
    langkah: [
      'Titik kecil di sebelah nama guru menunjukkan status Cloud: <b>hijau</b> tersinkron, <b>kuning</b> sedang mengirim, <b>merah</b> menunggu internet.',
      'Setiap malam aplikasi <b>membuat cadangan otomatis</b> ke Cloud. Tidak perlu diingat sendiri.',
      'Di <b>Setelan → Sinkronisasi Cloud</b> bisa mengunduh file cadangan <b>.json</b> untuk disimpan manual di HP atau laptop.',
      'Menu <b>Riwayat Versi</b> menyimpan beberapa versi data terakhir. Jika ada kesalahan besar, data bisa <b>dikembalikan (pulihkan)</b> ke versi sebelumnya.',
      'Jadi: HP rusak, hilang, atau terganti — data murid tetap selamat.'
    ]
  },
  {
    ico: '🏛️',
    title: 'Portal Pimpinan Lembaga (Rahasia)',
    langkah: [
      'Di layar awal, <b>ketuk logo buku 5 kali berturut-turut</b>.',
      'Akan terbuka Portal Pimpinan Lembaga.',
      'Pimpinan dapat melihat semua kelas, mencari murid, memasang pengumuman, dan mengelola tim guru.',
      'Portal ini hanya untuk kepala madrasah/sekolah dan tim yang diberi izin.'
    ]
  },
  {
    ico: '❓',
    title: 'Pertanyaan yang Sering Diajukan',
    langkah: [
      '<b>Data hilang kalau HP mati?</b> Tidak. Data tersimpan di HP dan otomatis di Cloud.',
      '<b>Ganti HP baru?</b> Instal aplikasi, ketuk Masuk ke Jurnal Kelas, isi Kode Jurnal & PIN yang sama. Semua data turun sendiri.',
      '<b>Lupa PIN?</b> Minta bantuan Pimpinan Lembaga lewat Portal Pimpinan.',
      '<b>Tanpa internet bisa dipakai?</b> Bisa. Nilai disimpan dulu di HP, lalu terkirim sendiri saat internet kembali.',
      '<b>Buka ayat masih loading?</b> Sekali saja di awal: aplikasi mengunduh ayat target semester. Setelah itu langsung muncul tanpa loading.',
      '<b>Murid sudah melebihi target?</b> Catat lewat 🚀 Setoran Ekstra di profil murid — lihat Bab 11.'
    ]
  }
];
