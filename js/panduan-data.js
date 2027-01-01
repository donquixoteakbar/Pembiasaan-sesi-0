// ==========================================
// ISI BUKU PANDUAN LENGKAP — JURNAL HAFALAN AL-QUR'AN PRO
// ==========================================
// Dirancang dengan bahasa santai, hangat, sopan, dan sangat jelas
// agar mudah diikuti ustadz/ustadzah segala usia (termasuk lansia).
//
// Format tiap bab: { ico, title, langkah: [...] }
// - Satu langkah boleh panjang & mendetail supaya pembaca tidak bingung.
// - Nama tombol ditulis tebal dengan <b>...</b>.
// - Hindari istilah teknis asing tanpa penjelasan sehari-hari.
// ==========================================

const PANDUAN_BAB = [
  {
    ico: '🕌',
    title: 'Kenalan Dulu dengan Aplikasi Ini',
    langkah: [
      'Selamat datang di <b>Jurnal Hafalan Al-Qur\'an Pro</b>. Anggap saja aplikasi ini seperti buku setoran hafalan biasa di meja ustadz/ustadzah, bedanya sekarang pindah ke layar HP supaya lebih rapi, tidak gampang hilang, dan bisa dihitung otomatis tanpa perlu kalkulator.',
      'Semua catatan nilai setoran murid, kehadiran, foto/avatar murid, piagam penghargaan, sampai laporan untuk orang tua tersimpan rapi di satu tempat ini. Ustadz/ustadzah tidak perlu lagi menulis ulang dari buku absen ke buku nilai lalu ke kertas rapor.',
      "Jurnal menyimpan perubahan di perangkat dan mencoba mengirimnya ke Cloud. Sebelum berganti HP, pastikan tidak ada pesan tertunda atau gagal. Simpan juga cadangan file jurnal.",
      "Bila jaringan putus, lanjutkan di perangkat yang sama. Setelah tersambung, buka jurnal dan periksa status pengiriman. Jangan menghapus data situs selama masih ada perubahan yang belum terkirim.",
      'Jangan takut salah tekan saat belajar memakai aplikasi ini. Hampir semua perubahan ada tombol <b>Urungkan</b>, ada cadangan otomatis ke HP, dan ada buku panduan ini yang bisa dibuka kapan saja tanpa perlu khawatir merusak data.'
    ]
  },
  {
    ico: '📲',
    title: 'Cara Memasang Aplikasi di HP & Mengatur Tampilan Normal',
    langkah: [
      'Aplikasi ini bisa langsung dipasang di layar utama HP Android maupun iPhone seperti aplikasi biasa, dan ukurannya sangat ringan (tidak bikin memori HP penuh). Cara paling gampang di Android: buka link jurnal lewat browser <b>Google Chrome</b>, tunggu beberapa detik sampai muncul ajakan <b>Instal</b> atau ketuk tanda <b>titik tiga (⋮)</b> di pojok kanan atas Chrome.',
      'Dari menu titik tiga itu, pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b>, lalu ikuti tombol konfirmasi sampai ikon <b>Jurnal Hafalan</b> muncul di layar HP. Untuk iPhone, buka lewat <b>Safari</b>, tekan tombol <b>Bagikan</b> (kotak dengan panah ke atas), lalu pilih <b>Tambahkan ke Layar Utama</b>.',
      'Tidak perlu heran kalau di menu Info Aplikasi Android tertulis <b>versi 1</b>. Itu hal yang sangat wajar karena itu hanya nomor bungkus pemasangan dari Chrome. Isi aplikasi di dalamnya tetap otomatis mengikuti pembaruan terbaru tanpa perlu hapus-pasang ulang.',
      'Kalau tiba-tiba tampilan aplikasi terlihat mengecil jauh seperti layar komputer (semua tulisan dan nama murid jadi kecil sekali), itu artinya Chrome HP sedang berada di mode komputer. Cara memulihkannya: buka <b>Chrome → titik tiga (⋮) → matikan centang Situs desktop</b>. Jika masih kecil di aplikasi yang sudah terpasang, buka <b>Chrome → titik tiga (⋮) → Setelan → Setelan situs → Situs desktop</b> lalu matikan, kemudian tutup dan buka ulang aplikasinya.',
      'Kalau memakai tablet atau laptop, tampilannya otomatis ikut melebar menyesuaikan layar supaya tetap lega dan nyaman dibaca. Jadi satu link bisa dipakai bersama di HP, tablet, maupun laptop.'
    ]
  },
  {
    ico: '🚪',
    title: 'Tombol di Layar Awal, Daftar Baru & Memilih Semester',
    langkah: [
      'Saat pertama kali membuka aplikasi, ada beberapa tombol utama yang langsung terlihat di layar awal. Pilih sesuai kebutuhan ustadz/ustadzah agar tidak bingung.',
      'Ketuk <b>Masuk ke Jurnal Kelas</b> jika kelas sudah pernah dibuat sebelumnya. Cukup ketik <b>Kode Jurnal</b> dan <b>PIN Guru</b> yang dulu dibuat. Jika HP ini sudah pernah dipakai masuk tanpa menekan tombol <b>Keluar</b>, membuka ulang aplikasi akan <b>langsung memuat akun terakhir yang dibuka</b> — baik akun <b>Guru</b> maupun <b>Dasbor Pimpinan</b>.',
      'Ketuk <b>Buat Jurnal Kelas Baru</b> kalau ustadz/ustadzah baru pertama kali membuat jurnal untuk sebuah kelas. Aplikasi akan memandu pelan-pelan dalam beberapa langkah mudah: mengisi nama sekolah & Kode Lembaga, nama guru, daftar nama murid, <b>Tahun Ajaran</b>, pilihan <b>Semester 1 (Ganjil)</b> atau <b>Semester 2 (Genap)</b>, sampai membuat Kode Jurnal dan PIN sendiri.',
      'Kalau kelas tersebut merupakan kelanjutan dari kelas sebelumnya (misalnya murid baru naik kelas dan sekarang dipegang ustadz/ustadzah baru), manfaatkan pilihan <b>Lanjutkan dari Kelas / Semester Sebelumnya</b> di dalam formulir pendaftaran. Cara lengkapnya kami jelaskan khusus di bab Kenaikan Kelas.',
      'Ketuk <b>Pantau Rekan Guru</b> kalau ingin melihat perkembangan kelas rekan sesama guru yang memang membuka izin pantau (sifatnya hanya bisa dilihat, tidak bisa mengubah nilai). Daftarnya muncul berdasarkan Kode Lembaga sekolah yang sama. Jika ingin jurnal sendiri juga bisa dilihat rekan, aktifkan saklar <b>Izinkan Rekan Guru Memantau</b> di menu Setelan Cloud & Keamanan; kalau mau pribadi lagi, tinggal matikan kapan saja.',
      'Ketuk <b>Pulihkan dari File Cadangan</b> kalau suatu saat ingin mengembalikan seluruh data kelas dari file cadangan berakhiran <b>.json</b> yang pernah terunduh di folder Download HP.'
    ]
  },
  {
    ico: '👥',
    title: 'Mengisi Nama Murid, Foto Asli, Avatar & Bingkai',
    langkah: [
      'Setelah masuk ke dalam jurnal, ketuk menu <b>Setelan</b> di paling bawah layar (ikon roda gigi), lalu pilih <b>Kelola Daftar Murid & Pilih Avatar</b>. Di sinilah tempat menambah, mengganti nama, merapikan urutan absen, atau menghapus murid yang pindah.',
      'Untuk menambah murid baru, ketuk <b>Tambah Murid</b>, ketik nama lengkap atau nama panggilan yang mudah dikenali di kelas, lalu simpan. Kalau nama murid ada yang salah ketik, tinggal ketuk nama murid tersebut untuk memperbaikinya — nilai yang sudah terisi tidak akan hilang.',
      'Supaya tampilan lebih hidup dan mudah dikenali saat menyimak, setiap murid bisa diberi wajah berupa <b>foto asli</b> dari galeri HP atau <b>avatar kartun islami/sekolah</b> bawaan aplikasi. Pilihan avatar untuk guru dan murid sudah dipisah rapi supaya tidak tertukar.',
      'Ustadz/ustadzah juga bisa memilih <b>bingkai bergerak</b> di sekitar foto/avatar murid (seperti kelopak bunga, bintang, mutiara, atau nuansa langit) untuk memberi semangat tambahan kepada anak-anak. Kalau di HP terasa agak berat atau ingin layar lebih tenang, efek geraknya bisa dikecilkan kapan saja lewat <b>Mode Hemat Animasi</b>.',
      'Tenang saja: semua foto, avatar, dan bingkai tersimpan aman bersama data murid. Bahkan saat nanti menutup semester atau naik kelas, daftar murid beserta foto, avatar, dan bingkainya akan ikut terbawa secara otomatis.'
    ]
  },
  {
    ico: '🎨',
    title: 'Studio Profil, Kotak Desain dan Kode Murid',
    langkah: [
      'Guru membuka <b>Setelan → Kotak Desain</b>, mengetik PIN Guru lalu memilih <b>Buka Kotak Desain → Kode Murid</b>. Buka <b>Lihat kode pribadi</b> di samping nama murid. Sampaikan enam angka itu hanya kepada anak atau orang tuanya. Jangan mengirim daftar kode atau PIN Guru ke grup.',
      'Bagikan satu tautan <b>lihat.html#hafalan</b> seperti biasa. Saat pertama membuka halaman, pilih Murid dan masukkan Kode Kelas. Kode Kelas dipakai bersama untuk melihat kelas. Kode Studio hanya untuk mengajukan dan memeriksa desain masing-masing.',
      'Murid boleh melihat profil teman dengan mengetuk namanya. Untuk mengajukan, buka <b>namamu sendiri → Studio Profil · Ajukan desain</b>. Pilih Paket, atau padukan Sampul, Bingkai, Foto dan Efek. Ketuk <b>Lihat lainnya</b> untuk melihat lebih banyak pilihan. Semua kategori dapat dicoba.',
      'Hati kecil menandai favorit di perangkat ini. Hati di atas menyaring favorit. Panah silang mengacak paket yang tersedia, panah melingkar mengembalikan desain tersimpan, dan ikon perbesar menampilkan pratinjau.',
      'Ketuk <b>Ajukan desain</b>, masukkan Kode Studio lalu ketuk <b>Kirim permintaan</b>. Paket biasa bisa diajukan kapan saja. Bila ada satu yang menunggu, pilih <b>Cek status → Lihat status → Tarik permintaan</b> sebelum mengirim ulang. Bila dikembalikan, perbaiki lalu ajukan lagi.',
      'Saat jurnal guru aktif dan online, jumlah permintaan muncul di atas tabel. Ketuk pemberitahuan itu atau buka <b>Setelan → Kotak Desain → Permintaan</b>. Tinjau semua anak dari satu layar. Ketuk <b>Setujui</b> atau <b>Kembalikan</b> per kartu. Ketuk <b>Muat ulang</b> untuk memeriksa saat itu juga. Tidak ada pemberitahuan sistem saat aplikasi tertutup.',
      'Guru memastikan sinkronisasi jurnal selesai. Murid dapat memeriksa status lalu memuat ulang halaman kelas untuk melihat desain yang disetujui. Pengajuan tidak mengubah nilai, kehadiran atau data murid lain.',
      'Bila kode murid tersebar, guru membuka <b>Kode Murid → Lihat kode pribadi → Ganti kode</b>. Tindakan ini membatalkan pengajuan yang menunggu untuk anak tersebut. Bila daftar belum lengkap, kirim pembaruan jurnal ke Cloud lalu buka kembali Kode Murid.',
      'Di jurnal guru, ketuk <b>Tabel → nama murid → Studio Profil → Masuk sebagai guru</b> untuk menyimpan sendiri atau memilih <b>Lepas tema Studio</b>. Permintaan lama dari versi 3.0.6 tetap dapat ditinjau pada perangkat dan room semula. Pengajuan baru melalui link murid.',
      'Tautan kelas memakai 24 avatar dan gambar katalog. Upload foto dan sampul hanya dari jurnal guru dengan izin. Foto yang disimpan dapat terlihat di kelas sesudah sinkronisasi. Sampul pribadi hanya di perangkat guru dan file cadangan. Tampilan kelas memakai sampul tema pengganti untuk sampul pribadi.'
    ]
  },
  {
    ico: '🏆',
    title: 'Koleksi Prestasi dan Bingkai yang Berkembang',
    langkah: [
      'Pilih <b>Prestasi</b> untuk melihat syarat di setiap kartu. Pratinjau tetap tersedia. Paket, sampul atau bingkai yang terkunci belum bisa diajukan. Pilih desain biasa pada kedua bagian agar bisa mengajukan tanpa menunggu.',
      'Persentase dihitung dari jumlah seluruh blok tuntas dibagi jumlah blok target yang sudah tersedia. Jika baru satu semester, hanya semester itu yang dihitung. Setelah semester kedua berjalan, blok Sem 1 dan Sem 2 dijumlahkan. Contohnya 12 dari 16 blok dan 8 dari 9 blok menjadi 20 dari 25 blok atau 80%.',
      'Piala Kristal terbuka di 50%, Puncak Juara 55%, Medali Emas 60%, Mahkota Raja 65%, Buku Cahaya 70%, Daun Emas 75%, Permata Rubi 80%, Bintang Perak 85%, Garis Akhir 90%, Tangga Impian 95%, dan Senja Keemasan 100%. <b>Legendary Mumtaz</b> khusus semua blok tuntas di dua semester yang memiliki target.',
      'Bingkai kecil di tabel mengikuti pilihan Studio pada profil dan diam agar ringan. Di <b>Efek</b>, pilih <b>Animasi bingkai</b> atau <b>Tanpa efek</b> pada sampul. Gerakan mengikuti Mode Hemat Animasi dan pengaturan perangkat. Evolusi bingkai menambah ornamen sesuai progres tampilan. Kunci Prestasi memakai progres gabungan, meskipun sedang melihat satu semester.',
      'Bila Prestasi masih terkunci, periksa blok yang belum tuntas dan minta guru memastikan nilai telah tersinkron. Muat ulang link kelas. Hindari menghapus data situs.'
    ]
  },
  {
    ico: '📖',
    title: 'Menentukan Target Surah per Semester',
    langkah: [
      'Setiap kelas dan setiap sekolah biasanya punya target hafalan yang berbeda-beda — tidak harus sama rata. Karena itu, di aplikasi ini ustadz/ustadzah bebas mengatur sendiri surah mana saja yang menjadi target di semester berjalan.',
      'Caranya: buka <b>Setelan → Target Surah, Blok Ayat & Bank Metode Ummi</b>. Di situ tersedia tombol <b>Pilih dari Bank Preset Metode Ummi (Juz 1–30)</b> supaya tidak perlu mengetik satu per satu dari nol.',
      'Pilih juz yang dipakai kelas (contohnya <b>Juz 30</b>), lalu centang surah-surah yang memang jadi target semester ini saja — misalnya untuk Semester 1 cukup <b>Al-Lail sampai Al-Balad</b> (atau sesuai kurikulum sekolah masing-masing). Setelah cocok, ketuk <b>Tambahkan ke Tabel</b>.',
      'Kalau pembagian ayat di sekolah punya aturan sendiri, ustadz/ustadzah juga bisa menulis manual. Ketik nama surahnya lalu tulis potongan ayatnya dipisah koma, misalnya: <b>1-5, 6-11, 12-15</b>. Setiap potongan ayat tersebut akan otomatis menjadi satu kolom kotak penilaian di tabel.',
      'Saran yang nyaman: masukkan dulu <b>target semester yang sedang berjalan saja</b>. Mengapa? Karena persentase ketuntasan dan tanda <b>warna emas (Mumtaz 100%)</b> dihitung dari seluruh kolom yang ada di target semester itu. Kalau surah semester depan belum waktunya ikut dihitung, biarkan terpisah dulu agar murid yang sudah tuntas target semester ini bisa langsung mendapat warna emas 100%.'
    ]
  },
  {
    ico: '📊',
    title: 'Mengenal Tabel Nilai, Sekat Surah & Sekat Semester',
    langkah: [
      'Di halaman utama (menu <b>Tabel</b> di pojok kiri bawah), seluruh nama murid tersusun ke bawah di sebelah kiri, sementara kolom blok ayat tersusun ke kanan. Nama murid tetap terkunci di kiri saat layar digeser ke samping, sehingga tidak mungkin salah baris saat memberi nilai.',
      'Agar jari tidak mudah salah ketuk kolom, setiap pergantian surah diberi <b>sekat antar-surah</b> berupa <b>garis vertikal tipis berwarna abu-abu</b> yang tegas (baik di bagian judul atas maupun di baris murid). Jadi batas akhir satu surah dengan awal surah berikutnya langsung kelihatan jelas.',
      'Kalau kelas sudah pernah menutup minimal satu semester, tombol pilihan <b>Room: Sem 1 | Sem 2 | Semua (Sem 1 | Sem 2)</b> tersedia rapi di dalam <b>menu lipat (≡)</b> di atas tabel supaya layar penilaian di HP tetap lega. Di tombol menu lipat juga tampil penanda singkat room yang sedang aktif (contoh: <b>Sem 2</b>).',
      'Pada tampilan gabungan <b>Semua (Sem 1 | Sem 2)</b>, perbedaan batasnya dibuat sangat mencolok: garis tipis abu-abu artinya <b>pindah surah</b>, sedangkan <b>sekat garis tebal berwarna emas</b> dengan tulisan <b>SEM 1 ▏SEM 2</b> artinya <b>pindah semester</b>. Di ketiga room nilai dapat diketuk langsung dan tersimpan aman ke semester pemiliknya.',
      'Di dalam <b>menu lipat atas (≡)</b> susunannya sudah diringkas agar rapi dan hemat layar: baris pertama berisi <b>Cari nama murid</b> &amp; <b>Pencarian Global (🌐)</b>, baris kedua berisi <b>Urutkan</b>, <b>🎲 Acak</b>, dan <b>📝 Absen</b> dalam satu baris, baris ketiga berisi <b>🚀 Hafalan Ekstra</b> dan <b>📅 Kalender</b> berdampingan, lalu baris <b>Room (Sem 1 | Sem 2 | Semua)</b> dan strip ringkas <b>Hari Libur &amp; Rekap</b>.'
    ]
  },
  {
    ico: '✍️',
    title: 'Menilai Setoran Harian, Isi Cepat, Layar Penuh & Undo/Redo Melayang',
    langkah: [
      'Untuk memberi nilai setoran seorang murid, cukup ketuk kotak kosong pada baris nama murid dan kolom blok ayat yang baru disetorkan. Urutan nilai pada setiap ketukan kini lebih ringkas tanpa simbol <b>X</b>: <b>kosong → ✓ (Lancar) → B (Baik) → -b (Belum lancar) → kosong</b>. Legenda keterangan nilai untuk laporan cetak juga hanya menampilkan <b>✓</b>, <b>B</b>, dan <b>-b</b>.',
      'Perlu diingat: aplikasi hanya menghitung kotak yang berstatus <b>Lancar (✓)</b> atau <b>Baik (B)</b> sebagai blok yang sudah tuntas. Kalau seluruh blok di target semester aktif sudah tuntas semua, baris murid tersebut otomatis berubah jadi <b>warna emas (Mumtaz 100%)</b> lengkap dengan mahkota 👑 (dan tombol pilih <b>Bingkai</b> ikut terbuka untuk room tersebut).',
      'Kalau pada satu blok ayat banyak murid yang hasilnya sama (misalnya hampir sekelas sudah Lancar), gunakan fitur <b>Isi Cepat Satu Kolom</b> dengan mengetuk judul kolom ayat di bagian atas agar tidak perlu mengetuk satu per satu.',
      "<b>Layar penuh</b> diaktifkan secara manual. Ketuk <b>⛶</b> di kanan atas jika browser mendukungnya. Gunakan tombol keluar yang melayang untuk kembali. Mengetuk nilai di Tabel atau Simak tidak mengubah ukuran layar.",
      '<b>Tombol Undo &amp; Redo Melayang:</b> salah tekan nilai? Gunakan tombol <b>↩️ Undo / ↪️ Redo</b> melayang yang tersedia di mode guru. Tombol ini <b>bisa digeser bebas</b> ke sisi layar mana pun dengan jari (posisinya tersimpan di perangkat). Setiap kali menekan Undo/Redo, muncul pemberitahuan aksi mana yang dibatalkan/diulang dan sel tabelnya berkedip sebentar sebagai penanda.'
    ]
  },
  {
    ico: '📖',
    title: 'Melihat Ayat, Tajwid, Audio & Fitur Tutup Kata',
    langkah: [
      'Ketika menyimak setoran murid, ustadz/ustadzah tidak perlu repot berpindah aplikasi atau membuka mushaf kertas secara terpisah. Ketuk nama surah atau ikon mushaf di blok ayat untuk langsung membuka tampilan ayat Al-Qur\'an di dalam layar.',
      'Di tampilan ayat ini tersedia penanda warna <b>tajwid</b> agar mudah mengingatkan murid saat panjang-pendek atau dengungnya belum pas. Tersedia juga tombol putar <b>audio bacaan</b> untuk mencontohkan irama dan makhraj yang benar (membutuhkan koneksi internet saat memutar audio).',
      'Ada fitur seru dan sangat membantu saat ujian atau muroja\'ah, yaitu <b>Tutup Kata</b>. Saat diaktifkan, sebagian kata dalam ayat akan tertutup sehingga guru bisa mengetes apakah murid benar-benar hafal atau hanya membaca layar.',
      'Ketuk tombol tutup/kembali kapan saja untuk pulang lagi ke tabel penilaian dan langsung mencentang hasil setoran murid tersebut.'
    ]
  },
  {
    ico: '📗',
    title: 'Al-Qur\'an Mushaf 15 Baris Offline (Tanpa Aplikasi Tambahan)',
    langkah: [
      "Ketuk <b>📖 Al-Qur'an</b> pada bilah bawah untuk membuka Mushaf 15 Baris. Saat pertama kali mengunduh, gunakan koneksi internet.",
      '<b>Unduh per Juz &amp; Simpan Lokal (Bukan di Cloud):</b> pilih Juz yang ingin dibaca (Juz 1–30), lalu ketuk <b>⬇️ Unduh</b>. Data Al-Qur\'an disimpan langsung di memori HP (<b>IndexedDB lokal</b>) sehingga bisa dibaca offline dan <b>tidak dikirim ke Cloudflare</b>. Jika ganti atau hilang HP, cukup unduh ulang Juz yang dibutuhkan.',
      "<b>Perbesar seluruh halaman.</b> Ketuk <b>+</b> atau <b>−</b> untuk menyesuaikan ukuran semua baris secara seragam. Saat diperbesar, geser untuk membaca bagian di luar layar. Ketuk angka persentase untuk kembali ke <b>100%</b> sebelum menggeser ke halaman lain.",
      '<b>Info Surah &amp; Tampilan Bersih:</b> tiap awal surah menampilkan <b>nomor surah, nama, arti bahasa Indonesia, dan jumlah ayat</b>. Tanda kecil yang kerap menyerupai sukun pada huruf alif awal kata sudah dibersihkan agar lebih nyaman dibaca. Tersedia juga tema <b>Siang</b>, <b>Sepia</b>, dan <b>Malam</b>, serta geser layar untuk berpindah halaman (1–604).'
    ]
  },
  {
    ico: '🎙️',
    title: 'Mode Simak, Penilaian 4 Aspek & Uji Acak (Roda Acak)',
    langkah: [
      'Untuk menyimak murid satu per satu dengan lebih fokus (misalnya saat setoran maju ke depan meja guru), ketuk menu <b>Simak</b> di bagian bawah layar. Tampilannya dibuat lebih besar dan lega khusus untuk satu murid saja sehingga sangat nyaman dipakai sambil mendengarkan bacaan.',
      'Selain status Lancar/Baik di tabel utama, di Mode Simak tersedia <b>Penilaian 4 Aspek</b> yang lebih lengkap: kelancaran, makhraj/tajwid, adab/sikap, dan nada/irama (sesuai pilihan di layar). Nilai ini nantinya dirata-rata otomatis di profil murid dan laporan orang tua.',
      'Kalau di kelas ingin suasana yang lebih hidup dan adil saat memilih siapa yang maju muroja\'ah, ketuk tombol <b>Acak</b> (<b>Roda Acak</b>). Aplikasi akan memutar undian nama murid sekaligus pilihan ayat secara acak.',
      'Saran pemakaian untuk waktu sesi yang singkat (misalnya 15–20 menit): pakai <b>Tabel</b> saat setoran cepat ramai-ramai, dan pakai <b>Mode Simak</b> saat ujian kenaikan atau saat fokus mengevaluasi bacaan satu murid.'
    ]
  },
  {
    ico: '🏅',
    title: 'Profil Murid, Grafik Capaian & Piagam Penghargaan',
    langkah: [
      'Ketuk <b>nama atau foto murid</b> di tabel kapan saja untuk membuka halaman <b>Profil Lengkap Murid</b>. Di sana ustadz/ustadzah bisa melihat rangkuman perkembangan anak tersebut dari awal sampai sekarang.',
      'Di dalam profil terdapat ringkasan capaian per surah dan blok ayat lengkap dengan warna status agar orang tua dan guru langsung paham bagian mana yang sudah kuat, mana yang sedang dihafal, dan mana yang masih kosong.',
      'Tersedia juga <b>grafik capaian</b>, rata-rata 4 aspek, catatan pribadi guru untuk murid tersebut (misalnya: <i>"perhatikan mad wajib di ayat 4"</i>), serta tombol khusus untuk membuka atau membagikan <b>Link Wali</b> khusus anak tersebut.',
      'Untuk murid yang sudah <b>tuntas 100% (Mumtaz Emas 👑)</b>, ustadz/ustadzah bisa langsung mengetuk tombol <b>Cetak Piagam / Rapor Murid (JPG)</b> agar sertifikat apresiasi cantik langsung jadi dan siap dibagikan ke grup wali murid atau dicetak di kertas.'
    ]
  },
  {
    ico: '🚀',
    title: 'Setoran Ekstra (Murid yang Hafalnya Melebihi Target)',
    langkah: [
      'Dalam satu kelas pasti ada murid yang semangatnya luar biasa dan hafalannya melesat melebihi target semester teman-temannya. Jangan sampai semangat mereka tertahan — gunakan fitur <b>Setoran Ekstra</b>.',
      'Ketuk tombol <b>Ekstra</b> di bagian atas tabel, atau buka <b>Profil Murid → Catat Setoran Ekstra</b>. Di sini guru bisa mencatat surah/blok tambahan yang berada di luar target wajib kelas saat ini.',
      'Nilai ekstra akan diberi penanda khusus (ikon roket 🚀) di bawah nama murid dan tampil rapi di profil murid serta laporan orang tua, <b>tanpa mengganggu perhitungan persentase wajib</b> bagi murid-murid lain di kelas. Angka pada badge ekstra dihitung unik per surah yang belum masuk target room aktif.',
      '<b>Promosi Otomatis ke Tabel Utama (Universal):</b> jika guru menambahkan surah baru ke target kelas (berlaku untuk semua kelas &amp; semua surah), catatan murid yang sebelumnya tersimpan di <b>Setoran Ekstra</b> otomatis dicocokkan berdasarkan nomor atau nama surah. Apabila gabungan rentang ayat di Setoran Ekstra sudah mencakup penuh satu kolom blok ayat, nilainya otomatis terisi ke tabel utama tanpa pernah menimpa nilai manual guru.',
      'Catatan penting: jika yang terlanjur disetor adalah <b>surah wajib semester depan</b> (misalnya di kelas 3 surah <b>Al-Fajr</b> sudah disetor murid saat masih Semester 1), gunakan fitur <b>Pindahkan Surah ke Semester Berikutnya</b> di menu Manajemen Semester supaya nanti otomatis berpindah rapi ke kolom Semester 2.'
    ]
  },
  {
    ico: '👑',
    title: 'Perayaan Hafalan, Mahkota Emas 100% & Mode Hemat Animasi',
    langkah: [
      'Setiap kali seorang murid berhasil menuntaskan satu surah utuh (semua bloknya Lancar atau Baik), atau menyelesaikan seluruh target semester sampai <b>100%</b>, aplikasi akan menampilkan perayaan penyemangat dan memberi <b>penanda warna emas beserta mahkota 👑</b> pada baris murid tersebut.',
      'Penanda emas ini berlaku per semester! Jadi ketika nanti target <b>Semester 1</b> sudah dipisah rapi (misalnya berhenti di <b>Al-Balad</b> atau <b>Al-Buruj</b>), semua murid yang sudah menyelesaikan seluruh blok sampai batas itu otomatis langsung tampak <b>warna emas 100%</b> di tampilan Semester 1 — meskipun di Semester 2 mereka belum selesai.',
      'Jika ustadz/ustadzah memakai HP yang agak lama, merasa animasi perayaan bikin gerakan layar terasa lambat, atau sekadar ingin baterai lebih awet, buka <b>Setelan</b> dan nyalakan <b>Mode Hemat Animasi</b>. Dengan mode ini, efek gerak dikurangi sehingga aplikasi terasa ringan dan gesit, sementara warna emas dan mahkotanya tetap tampil rapi.'
    ]
  },
  {
    ico: '📅',
    title: 'Navigasi Bawah, Absensi, Hari Libur, Akhir Pekan & Kunci Penilaian',
    langkah: [
      "Lima tombol bawah adalah <b>📋 Tabel</b>, <b>🎤 Simak</b>, <b>📖 Al-Qur'an</b>, <b>📤 Bagikan</b> dan <b>⚙️ Setelan</b>. Ketuk tanggal di atas tabel atau buka <b>≡ → 📅 Kalender</b>. Untuk mencatat kehadiran, pilih <b>≡ → 📝 Absen</b> atau <b>Buka Absensi Harian</b> di Kalender.",
      'Di halaman <b>Absensi Harian</b>, status awal setiap murid otomatis <b>H (Hadir)</b> sehingga guru cukup menandai murid yang tidak hadir atau dispensasi: <b>H</b> (Hadir), <b>S</b> (Sakit), <b>I</b> (Izin), <b>A</b> (Alpha), dan <b>D</b> (Dispensasi / Tidak Ikut TM) beserta catatan singkat opsional per tanggal.',
      '<b>Kunci Penilaian Otomatis di Hari Tanpa Sesi:</b> pada <b>Hari Libur</b> (Guru maupun Pimpinan), <b>Jam Kosong</b>, <b>Sabtu</b>, <b>Minggu</b>, dan <b>Jum\'at (opsional — bawaannya libur)</b>, penilaian dikunci agar guru tidak salah mengisi nilai. Akan muncul pita pemberitahuan di bawah bilah tanggal. Nilai lama dari tanggal sebelumnya tetap aman dan tetap bisa dilihat.',
      '<b>Cara Mengaktifkan Penilaian Hari Jum\'at / Sesi Pengganti:</b> jika pada hari Jum\'at atau hari libur tertentu ternyata ada sesi setoran, cukup ketuk tombol <b>✅ Aktifkan Jum\'at</b> (atau <b>🔁 Sesi Pengganti</b>) pada pita pemberitahuan atau dari dalam modal <b>Kalender</b>.',
      'Ada dua lapis penanda hari libur: <b>Hari Libur (Madrasah/Lembaga)</b> yang diatur pimpinan untuk seluruh kelas, dan <b>Hari Libur (Guru)</b> / <b>Jam Kosong</b> khusus kelas sendiri. Hari libur tidak mengurangi persentase kehadiran murid dan tidak merusak streak.'
    ]
  },
  {
    ico: '👨‍👩‍👧',
    title: 'Bagikan Tautan untuk Murid, Wali Kelas dan Orang Tua',
    langkah: [
      "Pastikan kelas sudah memiliki <b>Kode Jurnal Cloud</b> dan perubahan terakhir sudah tersinkron. Buka <b>Bagikan → Buat &amp; Bagikan Tautan Murid / Wali Kelas</b>. Ketuk <b>Pratinjau</b> untuk memeriksa hasil, lalu pilih <b>Salin</b> atau <b>Kirim via WhatsApp</b>.",
      "<b>Murid · /m/KODE</b> boleh dibagikan ke grup kelas. Murid dapat melihat nilai dan profil teman serta mengajukan desain lewat Studio Profil. Gunakan <b>/w/KODE</b> khusus untuk wali kelas. Kedua tautan membuka <b>lihat.html</b> dengan nilai yang hanya bisa dibaca.",
      "<b>Orang tua · /o/KODE/ID</b> membuka laporan satu anak di <b>wali.html</b>. Dari <b>Tabel → nama murid → Link Wali</b>, cek nama anak di pratinjau. Kirim secara pribadi ke orang tua yang bersangkutan. Siapa pun yang menerima tautan bisa melihat laporan tanpa login.",
      "<b>Jika tautan pendek tidak terbuka</b>, periksa koneksi internet. Di kartu penerima yang sama, pilih <b>Salin tautan langsung</b> dan kirim ulang. Untuk kode lama tertentu, tombol Salin sudah memberikan tautan langsung. Tautan panjang yang pernah dibagikan tetap berlaku.",
      'Tampilan <b>lihat.html</b> untuk murid kini sudah <b>dirombak ceria, penuh animasi bergerak yang ringan &amp; ramah anak</b> dengan warna cerah, huruf bulat yang nyaman dibaca, efek kilau bintang saat mengetuk menu, sapaan penyemangat (seperti <i>"MasyaAllah, semangat terus menghafal ya!"</i>), lencana pencapaian berwarna, serta <b>Tabel Kelas Lengkap</b> di mana setiap nama murid dapat diketuk langsung untuk membuka profilnya. Fitur cetak disembunyikan khusus untuk murid agar tampilannya lebih ringkas dan menyenangkan (tetap tersedia untuk Wali Kelas).',
      'Di bagian atas halaman murid &amp; orang tua tersedia <b>pilihan Semester</b> berwarna cerah agar mudah berpindah antara Semester Aktif dan arsip semester sebelumnya (misalnya Sem 1 / Sem 2).',
      'Khusus untuk menjaga kenyamanan keluarga di <b>halaman Wali (wali.html)</b>, bagian <b>Perlu Dibimbing Lebih (&lt; 50%)</b> sengaja hanya menampilkan <b>jumlah muridnya saja</b> tanpa membuka daftar nama anak orang lain.'
    ]
  },
  {
    ico: '🖨️',
    title: 'Cetak Laporan JPG/PDF, Tanda Tangan & Kode QR',
    langkah: [
      'Saat pembagian rapor, laporan bulanan, atau rapat dengan kepala madrasah, ustadz/ustadzah tidak perlu menyusun tabel ulang di komputer. Buka menu <b>Bagikan → Cetak / Unduh Laporan</b>.',
      'Tersedia pilihan cetak dalam bentuk <b>gambar JPG</b> (paling praktis kalau mau langsung dikirim lewat WhatsApp) maupun <b>PDF / Cetak Kertas</b> untuk dicetak rapi di kertas A4.',
      'Di bagian Setelan Identitas / <b>Tanda Tangan Laporan Resmi</b>, guru dapat mengisi <b>nama kepala sekolah</b>, <b>nama guru pembimbing</b>, serta menambahkan tanda tangan digital. Kini tersedia juga tombol <b>⬇️ Unduh</b> untuk menyimpan tanda tangan <b>Guru Pembimbing</b> maupun <b>Kepala Sekolah / Mudir</b> dalam format <b>PNG</b> berlatar transparan langsung ke perangkat (kompatibel di Chrome Android &amp; WebView).',
      'Di setiap laporan cetak juga bisa disertakan <b>Kode QR</b> yang apabila dipindai oleh orang tua menggunakan kamera HP akan langsung membuka halaman pantau hafalan anak tersebut secara online.'
    ]
  },
  {
    ico: '🗓️',
    title: 'Manajemen Semester: Pindah Surah (Al-Fajr), Tutup Semester & 3 Mode Tabel',
    langkah: [
      'Ini adalah fitur baru yang sangat penting untuk pergantian semester. Semuanya bisa dibuka lewat menu <b>Setelan → Manajemen Semester & Kenaikan Kelas</b>.',
      '<b>1. Atur Tahun Ajaran & Semester Aktif:</b> Ketik Tahun Ajaran (contoh: <b>2026/2027</b>), pilih <b>Semester 1 (Ganjil)</b> atau <b>Semester 2 (Genap)</b>, lalu ketuk <b>Simpan Semester Aktif</b>.',
      '<b>2. Pindahkan Surah ke Semester Berikutnya:</b> Misalkan di Semester 1 ini murid-murid semangat sekali sampai sudah setor surah <b>Al-Fajr</b> (padahal Al-Fajr seharusnya target Semester 2). Ketuk tombol <b>Pindahkan Surah…</b>, pilih <b>Al-Fajr</b>, lalu konfirmasi. Surah Al-Fajr akan keluar dari hitungan Semester 1 sehingga murid yang sudah tuntas sampai <b>Al-Balad</b> otomatis langsung <b>100% warna emas (Mumtaz 👑)</b>. Sementara nilai Al-Fajr yang sudah masuk <b>sama sekali tidak dihapus</b>, melainkan ditampung aman untuk Semester 2.',
      '<b>3. Tutup Semester & Mulai Semester Baru:</b> Jika semester sudah selesai, ketuk <b>Tutup Semester Ini…</b>. Sebelum apa pun berubah, aplikasi akan <b>mengunduh file cadangan .json otomatis</b> ke folder Download HP sebagai pengaman. Lalu Semester 1 disimpan sebagai arsip permanen (hanya bisa dilihat), sedangkan Semester 2 dibuka baru dengan seluruh <b>daftar murid, foto, avatar, dan bingkai otomatis terbawa</b>.',
      '<b>4. Anti-Duplikat &amp; Hapus Surah di Pembagian Sem 1 / Sem 2:</b> satu surah tidak boleh ganda di Sem 1 dan Sem 2. Sistem otomatis membersihkan duplikat placeholder (misalnya rentang <b>Seg 1..Seg 9</b>) tanpa menghapus surah berrentang ayat asli maupun nilai murid. Di dalam modal <b>Pembagian Surah Sem 1 / Sem 2</b> juga tersedia tombol <b>🗑️ Hapus</b> pada setiap surah lengkap dengan konfirmasi aman.',
      '<b>5. Melihat 3 Room Tabel dari Menu Lipat (≡):</b> kapan pun setelah menutup semester, buka <b>menu lipat (≡)</b> di atas tabel lalu pilih <b>Room</b>: <b>Sem 1</b>, <b>Sem 2</b>, atau <b>Semua (Sem 1 | Sem 2)</b>. Ketiga room bisa diedit langsung dan nilai emas/mahkota/bingkai dihitung ketat per room.'
    ]
  },
  {
    ico: '🎓',
    title: 'Kenaikan Kelas: Lanjutkan Hafalan oleh Ustadz/Ustadzah Baru',
    langkah: [
      'Ketika akhir tahun ajaran tiba dan murid-murid naik kelas, sering kali guru tahfidz yang memegang mereka ikut berganti. Ustadz/ustadzah baru tidak perlu repot mengetik ulang puluhan nama murid dan mengunggah foto satu per satu.',
      'Di layar awal, ustadz/ustadzah baru cukup menekan <b>Buat Jurnal Kelas Baru</b>, mengisi identitas kelas barunya, lalu memilih <b>Tahun Ajaran</b> dan <b>Semester</b> yang akan dimulai.',
      'Pada bagian <b>Lanjutkan dari Kelas / Semester Sebelumnya</b>, ada 2 cara praktis untuk menarik data murid:',
      '<b>Cara pertama (File Cadangan):</b> minta file cadangan <b>.json</b> dari guru kelas lama, lalu unggah file tersebut. Nama murid, foto, avatar, dan bingkainya langsung terbawa otomatis.',
      '<b>Cara kedua (Langsung dari Cloud):</b> masukkan <b>Kode Lembaga</b> sekolah yang sama, lalu ketuk <b>Tarik dari Jurnal Lama</b> dan masukkan <b>PIN Pimpinan Lembaga</b> (Kepala Madrasah) sebagai izin resmi agar data kelas lama tidak sembarangan dibuka orang lain.',
      'Setelah selesai, ustadz/ustadzah baru akan memiliki <b>Kode Jurnal & PIN baru</b> miliknya sendiri, sementara jurnal kelas lama tetap tersimpan utuh sebagai arsip yang tidak berubah.'
    ]
  },
  {
    ico: '💾',
    title: 'Menyimpan Cadangan & Cara Mengembalikan Data Jika Salah Tekan',
    langkah: [
      'Walau aplikasi sudah otomatis menyimpan ke Cloud internet, kebiasaan paling aman bagi guru adalah sesekali menyimpan file cadangan sendiri ke HP (minimal sebulan sekali dan sebelum menutup semester).',
      "Buka <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>. Gulir ke <b>Cadangan File Offline (.JSON) &amp; Arsip Semester</b> dan ketuk <b>Unduh Backup</b>. Simpan file .json di tempat pribadi karena berisi data kelas.",
      "Untuk mengembalikan data, buka bagian yang sama, ketuk <b>Pulihkan File</b> dan pilih file .json. Periksa ringkasan kelas dan murid sebelum menyetujui penggantian.",
      "Setelah pemulihan, periksa nama kelas, tanggal, nilai, foto dan arsip semester. Perubahan setelah waktu pembuatan file tidak ikut di dalamnya. Simpan cadangan terbaru sebelum memulihkan file lama."
    ]
  },
  {
    ico: '🏛️',
    title: 'Portal Pimpinan Lembaga (Khusus Kepala Madrasah)',
    langkah: [
      'Untuk kepala madrasah atau koordinator tahfidz yang perlu memantau banyak kelas sekaligus dalam satu sekolah, tersedia <b>Portal Pimpinan Lembaga</b> yang terpisah dari akun guru biasa.',
      'Di Portal Pimpinan, pimpinan dapat memantau ringkasan capaian semua kelas di bawah <b>Kode Lembaga</b> yang sama, mengatur <b>Hari Libur Madrasah</b> agar seragam untuk seluruh kelas, serta memberi izin saat ada pergantian guru/kenaikan kelas.',
      'Saat mendaftar akun pimpinan baru, tersedia pilihan <b>Jabatan di Lembaga</b>: <b>Kepala Sekolah</b>, <b>Koordinator Ummi</b>, <b>Koordinator Tahfidz</b>, <b>Bendahara Ummi</b>, <b>Bendahara Tahfidz</b>, <b>sekertaris ummi</b>, <b>sekertaris tahfidz</b>, dan <b>Jabatan Lain</b> (jika memilih <b>Jabatan Lain</b>, muncul kolom opsional untuk menulis nama jabatan — bila dikosongkan otomatis tersimpan sebagai "Jabatan Lain").',
      'Jaga kerahasiaan <b>PIN Pimpinan</b> dengan baik — hanya berikan kepada pejabat sekolah yang berwenang. Ustadz/ustadzah pengajar biasa tetap cukup memakai Kode Jurnal dan PIN Guru kelasnya masing-masing.'
    ]
  },
  {
    ico: '🛠️',
    title: 'Solusi Cepat Jika Ada Masalah Sehari-hari',
    langkah: [
      '<b>Muncul pesan "Gagal terhubung ke server: Failed to fetch"?</b> Biasanya bukan aplikasinya yang rusak, melainkan jaringan paket data seluler sedang kurang stabil menuju server Cloud. Coba <b>pindah sementara ke Wi-Fi</b> lalu tekan masuk lagi. Jika memang sedang di luar dengan kuota seluler, nyalakan <b>DNS Pribadi</b> di Setelan HP dengan alamat <b>1dot1dot1dot1.cloudflare-dns.com</b>.',
      '<b>Tampilan di HP tiba-tiba kecil sekali seperti layar komputer?</b> Matikan centang <b>Situs desktop</b> di menu titik tiga (⋮) Google Chrome, lalu muat ulang atau buka ulang aplikasinya.',
      `<b>Masih melihat versi lama?</b> Pastikan jaringan aktif, tutup semua tab jurnal dan buka kembali. Lihat <b>Setelan → Catatan Pembaruan &amp; Versi Aplikasi</b> (kini tampil sebagai <b>daftar versi yang bisa diketuk</b> — 1 versi membuka 1 halaman lengkap dengan navigasi lebih baru/lebih lama). Versi halaman ini <b>v${APP_VERSION}</b>. Hindari menghapus data situs karena cadangan lokal bisa hilang.`,
      '<b>Lupa PIN Guru?</b> Minta bantuan Kepala Sekolah/Pimpinan Lembaga untuk mengecek atau mengatur ulang melalui admin/pengelola, atau masuk kembali dari perangkat yang masih tersimpan sesi loginnya.',
      '<b>Tombol atau tulisan terasa terlalu kecil untuk mata?</b> Di dalam halaman <b>Buku Panduan</b> ini ada tombol <b>A-</b> dan <b>A+</b> di bagian atas untuk mengecilkan atau membesarkan ukuran huruf sesuai kenyamanan mata ustadz/ustadzah. Di halaman murid/orang tua, layar juga sudah bebas di-zoom menggunakan dua jari.'
    ]
  },
  {
    ico: '📅',
    title: 'Membaca riwayat nilai sesuai tanggal',
    langkah: [
      "Pilih tanggal di atas tabel, lalu periksa semester. Contohnya, nilai yang baru dicatat hari Jumat tidak muncul saat membuka hari Kamis. Nilai lama yang masih berlaku dapat terbawa ke hari berikutnya.",
      "Mengubah atau mengosongkan sel berlaku pada tanggal aktif. Periksa kembali lewat tabel, Mode Simak dan profil murid. Perhatikan juga tanggal asal setoran ekstra ketika surah masuk target.",
      "Setelah memeriksa riwayat, kembalikan tanggal ke hari ini sebelum mencatat setoran baru. Gunakan tombol <b>📝 Absen</b> (di menu lipat atas atau Kalender) untuk mencatat kehadiran, terpisah dari nilai hafalan."
    ]
  },
  {
    ico: '☁️',
    title: 'Mengirim nilai, antrean dan koneksi terputus',
    langkah: [
      "Setelah menilai, lihat titik di dekat nama guru dan pesan status. <b>Perubahan lokal menunggu pengiriman</b> berarti salinan Cloud mungkin masih tertinggal. Perubahan berikutnya ikut antrean.",
      "Jika sinyal hilang, tetap gunakan perangkat yang sama. Saat internet kembali, buka jurnal dan tunggu. Percobaan ulang otomatis terbatas. Bila pesan gagal tetap ada, baca keterangannya.",
      "Buka <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>. Ketuk <b>Kirim ke Cloud</b> untuk mengirim isi HP. Tunggu hasilnya dan periksa waktu sinkron terakhir sebelum melanjutkan di HP lain.",
      "Jangan gunakan <b>Tarik dari Cloud</b> untuk mengirim nilai. Tombol itu mengambil salinan dari internet dan dapat mengganti catatan di HP."
    ]
  },
  {
    ico: '⚖️',
    title: 'Memilih versi saat dua perangkat berbeda',
    langkah: [
      "Jika muncul pesan bahwa Cloud berubah di perangkat lain, hentikan pengisian di kedua HP. Di pengaturan sinkronisasi, gunakan <b>Unduh Backup</b> pada masing-masing HP terlebih dahulu.",
      "Ketuk <b>Tarik dari Cloud</b> untuk melihat ringkasan lokal dan Cloud. Bandingkan waktu, jumlah murid dan jumlah hari tercatat. Jumlah yang sama belum tentu berarti nilai setiap murid sama. Pilih <b>Batal</b> bila ragu.",
      "Jika Cloud yang benar, setujui penarikan. Jika catatan di HP yang benar, batalkan penarikan lalu pilih <b>Kirim ke Cloud</b>. Setujui penimpaan hanya setelah memeriksa peringatan konflik.",
      "Jika kedua HP berisi nilai penting yang berbeda, simpan kedua file dan salin kembali nilai yang kurang secara manual. Jurnal tidak menggabungkan dua versi secara otomatis. Hindari mengedit bersamaan."
    ]
  },
  {
    ico: '🗃️',
    title: 'Mengembalikan versi lokal atau versi Cloud',
    langkah: [
      "Di <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>, pilih <b>Unduh cadangan sebelum perubahan</b> untuk mengambil salinan jurnal aktif sebelum penggantian terakhir pada perangkat ini.",
      "Jika pernah mengonfirmasi penimpaan Cloud setelah muncul konflik, pilih <b>Unduh versi Cloud sebelum konflik</b>. Tiap jenis menyimpan satu salinan per kode jurnal. Salinan berikutnya dapat menggantikannya. Jika kode jurnal berganti, cari cadangan dengan kode asal.",
      "Unduhan hanya menyimpan file. Untuk menerapkannya, simpan kondisi sekarang dengan <b>Unduh Backup</b>, lalu pilih <b>Pulihkan File</b> dan periksa ringkasannya. Jika ruang penyimpanan penuh, kosongkan ruang tanpa menghapus data jurnal.",
      "Untuk kembali lebih jauh, buka <b>Riwayat Versi Cloud</b>. Periksa waktu dari maksimal lima slot yang dipakai bergiliran. Perubahan terkirim dapat menghasilkan versi sekitar enam jam sekali. Pemulihan versi ini juga memulai pengiriman ke Cloud.",
      "Cadangan harian dijalankan saat jurnal dibuka dengan koneksi tersedia. Gunakan <b>Backup Sekarang</b> untuk meminta cadangan Cloud. Tetap unduh file pribadi sebelum pindah HP atau menutup semester."
    ]
  },
  {
    ico: '🔐',
    title: 'PIN guru, izin pantau dan arsip',
    langkah: [
      "Buka <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>. Periksa kode lembaga sebelum mengubah PIN. Ketuk <b>Simpan Pengaturan PIN</b> dan simpan PIN secara pribadi.",
      "Aktifkan <b>Izinkan Rekan Guru Memantau</b> hanya jika kelas memang boleh dilihat rekan. Tunggu sinkronisasi dan matikan lagi saat akses tidak diperlukan.",
      "Dari layar awal, pilih <b>Pantau Rekan Guru</b> untuk melihat kelas yang diizinkan. Keluar dari mode pantau dan buka jurnal sendiri untuk mengubah nilai atau melakukan sinkronisasi.",
      "Untuk mengatur arsip, gulir ke <b>Manajemen &amp; Tutup Semester</b>. Unduh cadangan sebelum menutup semester."
    ]
  },
  {
    ico: '🎨',
    title: 'Tema, animasi header dan penggunaan offline',
    langkah: [
      "Buka <b>Setelan → Tema Warna, Khat Arab &amp; Font</b>. Pilih tampilan yang nyaman dan periksa keterbacaan teks Arab serta nama murid. Gunakan dua jari untuk memperbesar halaman atau tombol ukuran huruf di Buku Panduan.",
      "Buka <b>Setelan → Animasi Header</b>, lalu ketuk tema. Pilihan disimpan di perangkat. Tunggu sejenak saat membuka aplikasi karena animasi dimuat setelah tampilan utama.",
      "Sebelum mengajar tanpa internet, buka jurnal saat online dan tunggu halaman selesai dimuat. Di pengaturan sinkronisasi tersedia <b>Unduh Ulang Semua Avatar ke IndexedDB</b> untuk menyimpan avatar di perangkat.",
      "Coba buka ulang saat offline sebelum berangkat. Audio, aset yang belum tersimpan, tautan berbagi dan layanan Cloud mungkin memerlukan internet. Setelah tersambung, periksa antrean pengiriman."
    ]
  }
];
